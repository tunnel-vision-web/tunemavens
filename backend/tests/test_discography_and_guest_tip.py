import os
import sys
import uuid

from fastapi.testclient import TestClient

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from server import app
from config import db

client = TestClient(app)


def test_guest_tipping_without_signup():
    res = client.post(
        "/api/stream/tip",
        json={
            "creator_id": "Ndufo",
            "amount_credits": 50,
            "currency": "KES",
            "payment_method": "mpesa",
            "track_id": "KE-TM1-24-00006",
            "fan_name": "Guest Listener",
            "phone_number": "254700000000",
        },
    )
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["ok"] is True
    assert data["guest_tip"] is True
    assert data["amount_credits"] >= 50
    assert data["receipt_token"].startswith("TM-TIP-")
    if db is not None and data.get("tip_id"):
        db.fan_tips.delete_many({"id": data["tip_id"]})


def test_discography_detail_comments_and_contact():
    # 1. Fetch albums to get a real album id
    alb_res = client.get("/api/catalog/albums?subdomain=ndufo")
    assert alb_res.status_code == 200, alb_res.text
    albums = alb_res.json().get("albums") or []
    assert len(albums) >= 1
    alb_id = str(albums[0]["id"])

    # 2. Fetch discography detail
    det_res = client.get(f"/api/catalog/discography/{alb_id}?subdomain=ndufo")
    assert det_res.status_code == 200, det_res.text
    col = det_res.json()["collection"]
    assert col["title"]
    assert "main_artist" in col
    assert "collaborators" in col
    assert "record_label" in col
    assert "publishing" in col
    assert isinstance(col["tracks"], list)

    # 3. Unauthenticated comment is rejected (401)
    unauth_cmt = client.post(
        f"/api/catalog/discography/{alb_id}/comments",
        json={"text": "Amazing album!"},
    )
    assert unauth_cmt.status_code == 401

    # 4. Registered user can post comment & it appears in GET comments
    reg_client = TestClient(app)
    test_email = f"discog_fan_{uuid.uuid4().hex[:8]}@example.com"
    reg_res = reg_client.post(
        "/api/auth/register",
        json={
            "email": test_email,
            "password": "TestPassword123!",
            "name": "Discog Fan",
            "role": "consumer",
        },
    )
    assert reg_res.status_code in (200, 201), reg_res.text

    cmt_res = reg_client.post(
        f"/api/catalog/discography/{alb_id}/comments",
        json={"text": "Love the production and mastering on this collection!"},
    )
    assert cmt_res.status_code == 201, cmt_res.text
    cmt_id = cmt_res.json()["comment"]["id"]

    list_cmt = client.get(f"/api/catalog/discography/{alb_id}/comments")
    assert list_cmt.status_code == 200
    assert any(c["id"] == cmt_id for c in list_cmt.json()["comments"])

    # 5. Contact creator endpoint
    contact_email = f"sync_buyer_{uuid.uuid4().hex[:8]}@example.com"
    contact_res = client.post(
        f"/api/catalog/discography/{alb_id}/contact",
        json={
            "name": "Sync Buyer",
            "email": contact_email,
            "inquiry_type": "Sync Licensing",
            "message": "Interested in licensing track 1 for a documentary.",
        },
    )
    assert contact_res.status_code == 201, contact_res.text
    assert contact_res.json()["ok"] is True

    if db is not None:
        db.discography_comments.delete_many({"id": cmt_id})
        db.discography_inquiries.delete_many({"sender_email": contact_email})
        db.users.delete_many({"email": test_email})
