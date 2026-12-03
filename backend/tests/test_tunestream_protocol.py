import os
import sys
import uuid
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from config import db
from server import app
from auth import create_access_token


@pytest.fixture
def client():
    return TestClient(app)


def _create_test_user(credits: int = 0, role: str = "consumer"):
    uid = uuid.uuid4().hex[:10]
    email = f"ts_proto_{uid}@tunemavens.test"
    doc = {
        "email": email,
        "name": f"TS Test {uid}",
        "role": role,
        "credits": credits,
        "is_active": True,
    }
    res = db.users.insert_one(doc)
    doc["_id"] = res.inserted_id
    token = create_access_token(str(res.inserted_id))
    return doc, {"Authorization": f"Bearer {token}"}


def _create_test_track(sale_locked: bool = False):
    tid = f"TS-TEST-{uuid.uuid4().hex[:8]}"
    # Ensure a real audio file exists on disk so _is_track_audio_available passes
    audio_dir = os.path.join(os.path.dirname(__file__), "..", "uploads", "audio")
    os.makedirs(audio_dir, exist_ok=True)
    fname = f"{tid.lower()}.mp3"
    fpath = os.path.join(audio_dir, fname)
    with open(fpath, "wb") as f:
        f.write(b"ID3\x03\x00\x00\x00\x00\x00\x00" + b"\x00" * 2048)

    doc = {
        "id": tid,
        "isrc": tid,
        "title": f"Protocol Test Track {tid}",
        "artist": "Test Artist",
        "genre": "Afrobeat",
        "audioUrl": f"/uploads/audio/{fname}",
        "priceCredits": 50,
        "priceUsd": 0.50,
        "rental_enabled": True,
        "rentalHourlyCredits": 15,
        "rentalDailyCredits": 40,
        "rentalWeeklyCredits": 100,
        "sale_locked": sale_locked,
        "published_to_tunestream": True,
        "status": "approved",
    }
    res = db.tracks.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc, fpath


def _cleanup(user_ids, track_ids, file_paths):
    if user_ids:
        db.users.delete_many({"_id": {"$in": user_ids}})
        db.track_purchases.delete_many({"buyer_id": {"$in": [str(u) for u in user_ids]}})
        db.track_rentals.delete_many({"renter_id": {"$in": [str(u) for u in user_ids]}})
    if track_ids:
        db.tracks.delete_many({"id": {"$in": track_ids}})
    for fp in file_paths:
        if fp and os.path.exists(fp):
            try:
                os.remove(fp)
            except OSError:
                pass


def test_unauthenticated_guards(client):
    track, fp = _create_test_track(sale_locked=False)
    try:
        tid = track["id"]
        assert client.post(f"/api/stream/purchase/{tid}", json={"payment_method": "wallet"}).status_code == 401
        assert client.post(f"/api/stream/rent/{tid}", json={"duration_unit": "daily", "quantity": 1}).status_code == 401
        assert client.get(f"/api/stream/download/{tid}").status_code == 401
        assert client.post(
            "/api/stream/tip",
            json={"creator_id": "test_creator", "amount_credits": 50, "payment_method": "mpesa"},
        ).status_code == 401
    finally:
        _cleanup([], [track["id"]], [fp])


def test_insufficient_credits_and_purchase_before_download(client):
    poor_user, poor_headers = _create_test_user(credits=10)
    track, fp = _create_test_track(sale_locked=False)
    try:
        tid = track["id"]
        # Cannot download without purchasing first -> 402
        dl_res = client.get(f"/api/stream/download/{tid}", headers=poor_headers)
        assert dl_res.status_code == 402

        # Insufficient credits for purchase (needs 50, has 10) -> 402
        pur_res = client.post(f"/api/stream/purchase/{tid}", json={"payment_method": "wallet"}, headers=poor_headers)
        assert pur_res.status_code == 402

        # Insufficient credits for rental (needs 40 daily, has 10) -> 402
        rnt_res = client.post(f"/api/stream/rent/{tid}", json={"duration_unit": "daily", "quantity": 1}, headers=poor_headers)
        assert rnt_res.status_code == 402

        # Insufficient credits for tip (min 50, has 10) -> 402 (even with payment_method=mpesa)
        tip_res = client.post(
            "/api/stream/tip",
            json={"creator_id": "test_creator", "amount_credits": 50, "payment_method": "mpesa"},
            headers=poor_headers,
        )
        assert tip_res.status_code == 402
    finally:
        _cleanup([poor_user["_id"]], [track["id"]], [fp])


def test_sale_locked_blocks_purchase_and_rental(client):
    rich_user, rich_headers = _create_test_user(credits=500)
    locked_track, fp = _create_test_track(sale_locked=True)
    try:
        tid = locked_track["id"]
        assert client.post(f"/api/stream/purchase/{tid}", json={"payment_method": "wallet"}, headers=rich_headers).status_code == 403
        assert client.post(f"/api/stream/rent/{tid}", json={"duration_unit": "daily", "quantity": 1}, headers=rich_headers).status_code == 403
        assert client.get(f"/api/stream/download/{tid}", headers=rich_headers).status_code == 403
    finally:
        _cleanup([rich_user["_id"]], [locked_track["id"]], [fp])


def test_full_purchase_download_and_rental_flow(client):
    rich_user, rich_headers = _create_test_user(credits=500)
    track, fp = _create_test_track(sale_locked=False)
    try:
        tid = track["id"]
        pur_res = client.post(f"/api/stream/purchase/{tid}", json={"payment_method": "wallet"}, headers=rich_headers)
        assert pur_res.status_code == 200
        pur_data = pur_res.json()
        assert pur_data["credits_charged"] == 50
        assert pur_data["remaining_credits"] == 450

        dl_res = client.get(f"/api/stream/download/{tid}", headers=rich_headers)
        assert dl_res.status_code == 200
        assert "attachment" in dl_res.headers.get("content-disposition", "").lower()

        rnt_res = client.post(f"/api/stream/rent/{tid}", json={"duration_unit": "hourly", "quantity": 2}, headers=rich_headers)
        assert rnt_res.status_code == 200
        rnt_data = rnt_res.json()
        assert rnt_data["credits_charged"] == 30
        assert rnt_data["remaining_credits"] == 420
    finally:
        _cleanup([rich_user["_id"]], [track["id"]], [fp])
