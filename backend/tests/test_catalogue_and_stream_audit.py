"""Audit verification tests for catalogue media validity, playback, purchase, and download entitlement."""
import os
import sys
from pathlib import Path
from bson import ObjectId
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from server import app  # noqa: E402
from config import db  # noqa: E402
from auth import create_access_token  # noqa: E402
from routes.catalog_router import _normalize_catalog_track_media  # noqa: E402
from routes.dj_mixes_router import _check_audio_file_available, is_unplayable_media_url  # noqa: E402

client = TestClient(app)


def test_normalize_catalog_track_media_strips_localhost():
    track = {
        "id": 999001,
        "isrc": "KE-TM1-26-99901",
        "title": "Enenda",
        "audioUrl": "http://localhost:8001/uploads/audio/enenda.wav",
        "fileUrl": "http://127.0.0.1:8001/uploads/audio/enenda.wav",
    }
    _normalize_catalog_track_media(track)
    assert track["audioUrl"] == "/api/uploads/audio/enenda.wav"
    assert track["fileUrl"] == "/api/uploads/audio/enenda.wav"


def test_dj_mixes_audio_availability_checks_real_files():
    assert _check_audio_file_available("/api/uploads/audio/pray_tell.wav") is True
    assert _check_audio_file_available("/api/uploads/audio/nonexistent_missing_file_12345.mp3") is False
    assert _check_audio_file_available("blob:http://localhost:5173/1234") is False
    assert _check_audio_file_available("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3") is False
    assert is_unplayable_media_url("https://example.com/audio/sample_track.mp3") is True


def test_download_requires_auth_and_purchase_entitlement():
    # Unauthenticated download of a paid track must be rejected (401)
    r_unauth = client.get("/api/stream/download/KE-TM1-24-00013")
    assert r_unauth.status_code == 401

    # Authenticated user who has NOT purchased must get 402 Payment Required
    buyer_id = ObjectId()
    db.users.insert_one({
        "_id": buyer_id,
        "email": f"buyer_{buyer_id}@test.tunemavens.com",
        "role": "listener",
        "credits": 500,
    })
    try:
        token = create_access_token(str(buyer_id))
        headers = {"Authorization": f"Bearer {token}"}

        r_unpaid = client.get("/api/stream/download/KE-TM1-24-00013", headers=headers)
        assert r_unpaid.status_code == 402

        # Purchase missing audio track must fail with 409 AUDIO_FILE_MISSING before charging credits
        r_missing = client.post("/api/stream/purchase/KE-TM1-26-45820", json={"payment_method": "wallet"}, headers=headers)
        assert r_missing.status_code == 409
        assert r_missing.json()["detail"]["error"] == "AUDIO_FILE_MISSING"

        # Purchase valid track (KE-TM1-24-00013 -> enenda.wav)
        r_buy = client.post("/api/stream/purchase/KE-TM1-24-00013", json={"payment_method": "wallet"}, headers=headers)
        assert r_buy.status_code == 200, r_buy.text
        buy_data = r_buy.json()
        assert buy_data["ok"] is True
        assert buy_data["credits_charged"] > 0
        assert "split_cascade" in buy_data

        # Now download must succeed (200) with attachment header
        r_dl = client.get("/api/stream/download/KE-TM1-24-00013", headers=headers)
        assert r_dl.status_code == 200
        assert "attachment;" in r_dl.headers.get("content-disposition", "")
    finally:
        db.users.delete_one({"_id": buyer_id})
        db.track_purchases.delete_many({"buyer_id": str(buyer_id)})
        db.credit_ledger.delete_many({"user_id": str(buyer_id)})
