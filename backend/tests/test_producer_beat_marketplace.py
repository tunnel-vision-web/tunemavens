import os
import sys
from bson import ObjectId
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from server import app
from config import db
from auth import get_optional_user
from routes.auth_router import normalize_role, DEFAULT_APPS_BY_ROLE
from routes.support_router import generate_ai_chat_response

client = TestClient(app)


def test_producer_role_normalization_and_defaults():
    assert normalize_role("producer") == "producer"
    assert normalize_role("Beatmaker") == "producer"
    assert "beat-marketplace" in DEFAULT_APPS_BY_ROLE["producer"]


def test_beat_marketplace_auth_payment_epk_sync_and_buyout():
    sub = "test_producer_audit_epk"
    db.producer_beats.delete_many({"producer_subdomain": sub})
    db.beat_purchases.delete_many({"producer_name": "Audit Producer"})
    db.epks.delete_many({"subdomain": sub})
    db.users.delete_many({"email": {"$in": ["audit_prod@example.com", "audit_buyer@example.com"]}})

    prod_id = ObjectId()
    buyer_id = ObjectId()
    db.users.insert_one({
        "_id": prod_id,
        "email": "audit_prod@example.com",
        "name": "Audit Producer",
        "artist_name": "Audit Producer",
        "subdomain": sub,
        "role": "producer",
        "credits": 0,
    })
    db.users.insert_one({
        "_id": buyer_id,
        "email": "audit_buyer@example.com",
        "name": "Audit Buyer",
        "role": "creator",
        "credits": 100000,  # $1,000 worth of credits
    })
    db.epks.insert_one({"subdomain": sub, "artist_name": "Audit Producer", "creator_type": "producer", "user_id": str(prod_id)})

    try:
        # 1. Unauthenticated upload & purchase rejected with 401
        app.dependency_overrides[get_optional_user] = lambda: None
        r_unauth = client.post("/api/beats", json={"title": "Unauth Beat", "audio_url": "/uploads/audio/a.wav"})
        assert r_unauth.status_code == 401

        # 2. Authenticated producer publishes beat with separated artwork + audio/stems
        prod_user = db.users.find_one({"_id": prod_id})
        app.dependency_overrides[get_optional_user] = lambda: prod_user
        r_create = client.post(
            "/api/beats",
            json={
                "title": "Nairobi Audit 808",
                "bpm": 128,
                "musical_key": "F# Minor",
                "genre": "Afro-Tech",
                "artwork_mode": "upload",
                "artwork_url": "/uploads/artwork/test_cover.jpg",
                "audio_url": "/uploads/audio/test_preview.mp3",
                "wav_url": "/uploads/audio/test_master.wav",
                "stems_url": "/uploads/stems/test_stems.zip",
                "lease_usd": 45,
                "stems_usd": 180,
                "buyout_usd": 750,
                "producer_subdomain": sub,
            },
        )
        assert r_create.status_code == 201, r_create.text
        beat = r_create.json()["data"]
        beat_id = beat["id"]
        assert beat["artwork_mode"] == "upload"
        assert beat["artwork_url"] == "/api/uploads/artwork/test_cover.jpg"

        # 3. Verify Producer EPK automatically reconciled with live Beat Marketplace data
        r_epk = client.get(f"/api/epk/{sub}")
        assert r_epk.status_code == 200
        epk_data = r_epk.json()
        assert epk_data.get("creator_type") == "producer"
        assert any(b.get("title") == "Nairobi Audit 808" for b in epk_data.get("beats", []))

        # 4. Unauthenticated purchase rejected with 401
        app.dependency_overrides[get_optional_user] = lambda: None
        r_buy_unauth = client.post(f"/api/beats/{beat_id}/purchase", json={"tier": "stems"})
        assert r_buy_unauth.status_code == 401

        # 5. Buyer purchases 24-Bit WAV + Stems ($180 = 18,000 credits)
        buyer_user = db.users.find_one({"_id": buyer_id})
        app.dependency_overrides[get_optional_user] = lambda: buyer_user
        r_buy = client.post(f"/api/beats/{beat_id}/purchase", json={"tier": "stems", "payment_method": "wallet"})
        assert r_buy.status_code == 200, r_buy.text
        buy_data = r_buy.json()
        assert buy_data["credits_charged"] == 18000
        assert buy_data["signature_hash"].startswith("SIG-SHA256-")
        assert buy_data["download_urls"]["stems"] is not None
        assert buy_data["splits_distributed"]["producer_pool_usd"] == 162.0

        # 6. Idempotent re-purchase of same tier charges 0 credits
        r_rebuy = client.post(f"/api/beats/{beat_id}/purchase", json={"tier": "stems", "payment_method": "wallet"})
        assert r_rebuy.status_code == 200
        assert r_rebuy.json()["already_owned"] is True
        assert r_rebuy.json()["credits_charged"] == 0

        # 7. Exclusive buyout locks beat for other buyers
        r_buyout = client.post(f"/api/beats/{beat_id}/purchase", json={"tier": "buyout", "payment_method": "wallet"})
        assert r_buyout.status_code == 200
        app.dependency_overrides[get_optional_user] = lambda: prod_user
        r_locked = client.post(f"/api/beats/{beat_id}/purchase", json={"tier": "lease", "payment_method": "wallet"})
        assert r_locked.status_code == 403
    finally:
        app.dependency_overrides.clear()
        db.producer_beats.delete_many({"producer_subdomain": sub})
        db.beat_purchases.delete_many({"producer_name": "Audit Producer"})
        db.epks.delete_many({"subdomain": sub})
        db.users.delete_many({"_id": {"$in": [prod_id, buyer_id]}})


def test_support_ai_beat_marketplace_reply():
    reply = generate_ai_chat_response({"id": "T-1"}, "How do I buy stems on the beat marketplace?")
    assert "Beat Marketplace" in reply
    assert "Producer EPK" in reply
