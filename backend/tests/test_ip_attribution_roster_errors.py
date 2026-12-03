import os
import sys
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from bson import ObjectId
from server import app
from config import db
from auth import get_optional_user

client = TestClient(app)


def _mock_user(subdomain="testcreator_ip", email="main@example.com"):
    return {
        "_id": ObjectId(),
        "username": subdomain,
        "subdomain": subdomain,
        "name": "Test Creator",
        "artist_name": "Test Creator",
        "email": email,
        "role": "creator",
    }


def test_ip_attribution_annexes_contract_negotiate_and_commercial_unlock():
    subdomain = "testcreator_ip"
    isrc = "KE-TM1-26-99001"
    # Clean up prior test state
    db.catalog_tracks.delete_many({"subdomain": subdomain})
    db.epks.delete_many({"subdomain": subdomain})
    db.releases.delete_many({"subdomain": subdomain})
    db.contracts.delete_many({"track_isrc": isrc})

    payload = {
        "subdomain": subdomain,
        "release": {
            "title": "Studio Truth EP",
            "type": "EP",
            "primaryArtist": "Test Creator",
            "year": "2026",
            "genre": "Afro-fusion",
        },
        "tracks": [
            {
                "isrc": isrc,
                "title": "Handwritten Note Anthem",
                "duration": "3:40",
                "writers": [
                    {
                        "name": "Test Creator",
                        "email": "main@example.com",
                        "phone": "+254700000001",
                        "pro": "BMI",
                        "share": 60,
                        "annexes": [{"name": "studio_note.jpg", "url": "/uploads/annexes/studio_note.jpg"}],
                    },
                    {
                        "name": "Co-Writer Jane",
                        "email": "jane.writer@example.com",
                        "phone": "+254700000002",
                        "pro": "ASCAP",
                        "share": 40,
                        "annexes": [{"name": "jane_lyrics.pdf", "url": "/uploads/annexes/jane_lyrics.pdf"}],
                    },
                ],
                "performers": [
                    {
                        "name": "Performer Sam",
                        "email": "sam.performer@example.com",
                        "phone": "+254700000003",
                        "role": "Lead Saxophone",
                        "share": 15,
                    }
                ],
                "composers": [
                    {
                        "name": "Composer Leo",
                        "email": "leo.composer@example.com",
                        "phone": "+254700000004",
                        "pro": "PRS for Music",
                        "share": 25,
                    }
                ],
                "mainUserAnnexes": [
                    {"name": "session_sheet.png", "url": "/uploads/annexes/session_sheet.png"}
                ],
            }
        ],
    }

    app.dependency_overrides[get_optional_user] = lambda: _mock_user(subdomain=subdomain, email="main@example.com")
    try:
        res = client.post("/api/catalog/wizard-ingest", json=payload)
        assert res.status_code == 200, res.text
        data = res.json()
        assert data["status"] == "success"
        assert data["commercial_status"] == "free_until_cleared"

        ingested_track = next(t for t in data["tracks"] if t["isrc"] == isrc)
        assert ingested_track["artist"] == "Test Creator"
        assert ingested_track["sale_locked"] is True
        assert ingested_track["is_commercial"] is False
        assert len(ingested_track["performers"]) == 1
        assert len(ingested_track["composers"]) == 1
        assert len(ingested_track["mainUserAnnexes"]) == 1

        invitations = data["dispatchedInvitations"]
        assert len(invitations) == 3  # 3 external co-creators (main@example.com is the uploader)

        # Test shared contract review, negotiate, and sign for all invitees
        first_token = invitations[0]["share_token"]
        get_c = client.get(f"/api/contracts/shared/{first_token}")
        assert get_c.status_code == 200
        assert get_c.json()["contract"]["track_isrc"] == isrc

        neg_c = client.post(
            f"/api/contracts/shared/{first_token}/negotiate",
            json={
                "clause_id": "attribution_credit",
                "requested_ownership_pct": 45,
                "note": "Requesting 45% split per studio session.",
                "signer_email": invitations[0]["email"],
            },
        )
        assert neg_c.status_code == 200

        # Sign all invitations -> last signature unlocks commercial status
        last_sign_data = None
        for inv in invitations:
            s_res = client.post(
                f"/api/contracts/shared/{inv['share_token']}/sign",
                json={"signer_name": inv["name"], "signer_email": inv["email"]},
            )
            assert s_res.status_code == 200, s_res.text
            last_sign_data = s_res.json()

        assert last_sign_data["commercial_unlocked"] is True

        cat_res = client.get(f"/api/catalog/tracks?subdomain={subdomain}")
        assert cat_res.status_code == 200
        cat_track = next(t for t in cat_res.json()["tracks"] if t["isrc"] == isrc)
        assert cat_track["commercial_status"] == "commercial"
        assert cat_track["sale_locked"] is False
        assert cat_track["is_commercial"] is True
    finally:
        app.dependency_overrides.pop(get_optional_user, None)
        db.catalog_tracks.delete_many({"subdomain": subdomain})
        db.epks.delete_many({"subdomain": subdomain})
        db.releases.delete_many({"subdomain": subdomain})
        db.contracts.delete_many({"track_isrc": isrc})


def test_dj_mix_extract_does_not_fabricate_arbitrary_creators():
    res = client.post(
        "/api/dj-mixes/extract-tracks",
        json={"audio_url": "/uploads/audio/test_mix.wav", "duration_seconds": 1200, "detected_genre": "Afro House"},
    )
    assert res.status_code == 200, res.text
    tracklist = res.json()["tracklist"]
    assert len(tracklist) >= 3
    for seg in tracklist:
        assert seg["artist"] == ""
        assert seg["ip_owner_name"] == ""
        assert seg["requires_manual_attribution"] is True


def test_error_logging_endpoint():
    res = client.post(
        "/api/bugs/error-log",
        json={
            "app_name": "Catalogue Machine",
            "component": "CatalogueWizard",
            "error_type": "TestError",
            "message": "Simulated upload error for verification",
        },
    )
    assert res.status_code == 201, res.text
    assert res.json()["status"] == "logged"
    log_id = res.json()["id"]
    db.error_logs.delete_many({"id": log_id})


def test_artist_roster_crud_upsert_and_avatar():
    sub = "test_roster_artist_99"
    db.artists.delete_many({"subdomain": sub})
    app.dependency_overrides[get_optional_user] = lambda: _mock_user(subdomain=sub, email="roster@example.com")
    try:
        create_res = client.post(
            "/api/catalog/artists",
            json={
                "name": "Test Roster Artist",
                "subdomain": sub,
                "role": "Primary Artist",
                "genre": "Afro-fusion",
                "avatar": "/uploads/avatars/test_avatar.png",
            },
        )
        assert create_res.status_code == 200, create_res.text
        assert create_res.json()["artist"]["avatar"] == "/uploads/avatars/test_avatar.png"

        put_res = client.put(
            f"/api/catalog/artists/art_{sub}",
            json={
                "name": "Test Roster Artist Updated",
                "subdomain": sub,
                "role": "Producer / Composer",
                "genre": "Amapiano",
                "bio": "Updated bio",
                "avatar": "/uploads/avatars/updated_avatar.png",
            },
        )
        assert put_res.status_code == 200, put_res.text
        assert put_res.json()["artist"]["name"] == "Test Roster Artist Updated"
        assert put_res.json()["artist"]["avatar"] == "/uploads/avatars/updated_avatar.png"

        del_res = client.delete(f"/api/catalog/artists/art_{sub}")
        assert del_res.status_code == 200, del_res.text
    finally:
        app.dependency_overrides.pop(get_optional_user, None)
        db.artists.delete_many({"subdomain": sub})


def test_catalog_bulk_delete_tracks_and_dj_mixes_edit_delete():
    sub = "test_bulk_del_sub"
    db.catalog_tracks.delete_many({"subdomain": sub})
    user = _mock_user(subdomain=sub, email="bulk@example.com")
    app.dependency_overrides[get_optional_user] = lambda: user
    try:
        # Ingest 2 tracks then bulk delete
        ingest_res = client.post(
            "/api/catalog/wizard-ingest",
            json={
                "subdomain": sub,
                "release": {"title": "Bulk Del EP", "type": "EP", "primaryArtist": "Bulk Artist", "genre": "Afro-fusion, Amapiano"},
                "tracks": [
                    {"isrc": "KE-TM1-26-77001", "title": "Track One"},
                    {"isrc": "KE-TM1-26-77002", "title": "Track Two"},
                ],
            },
        )
        assert ingest_res.status_code == 200, ingest_res.text

        b_res = client.post(
            "/api/catalog/tracks/bulk-delete",
            json={"subdomain": sub, "isrcs": ["KE-TM1-26-77001", "KE-TM1-26-77002"]},
        )
        assert b_res.status_code == 200, b_res.text
        assert b_res.json()["deletedCount"] >= 2
    finally:
        app.dependency_overrides.pop(get_optional_user, None)
        db.catalog_tracks.delete_many({"subdomain": sub})
        db.epks.delete_many({"subdomain": sub})
        db.releases.delete_many({"subdomain": sub})

    # DJ Mix edit + bulk delete
    from auth import get_current_user
    dj_user = {"_id": ObjectId(), "username": "testdj_bulk", "name": "Test DJ", "role": "dj", "email": "djbulk@example.com"}
    app.dependency_overrides[get_current_user] = lambda: dj_user
    app.dependency_overrides[get_optional_user] = lambda: dj_user
    mix_ids = []
    try:
        for i in range(2):
            m_res = client.post(
                "/api/dj-mixes",
                json={
                    "title": f"Test Mix {i}",
                    "genre": "Afro House",
                    "bpm_avg": 124,
                    "audio_url": "/uploads/audio/enenda.wav",
                    "duration_seconds": 600,
                    "is_original_ip_only": True,
                },
            )
            assert m_res.status_code == 200, m_res.text
            m_data = m_res.json()
            mix_ids.append(m_data.get("mix", {}).get("id") or m_data["id"])

        edit_res = client.put(
            f"/api/dj-mixes/{mix_ids[0]}",
            json={"title": "Edited Test Mix 0", "bpm_avg": 128},
        )
        assert edit_res.status_code == 200, edit_res.text
        assert edit_res.json()["mix"]["title"] == "Edited Test Mix 0"
        assert edit_res.json()["mix"]["bpm_avg"] == 128

        bulk_res = client.post("/api/dj-mixes/bulk-delete", json={"mix_ids": mix_ids})
        assert bulk_res.status_code == 200, bulk_res.text
        assert bulk_res.json()["deleted_count"] == 2
    finally:
        app.dependency_overrides.pop(get_current_user, None)
        app.dependency_overrides.pop(get_optional_user, None)
        for mid in mix_ids:
            if ObjectId.is_valid(mid):
                db.dj_mixes.delete_one({"_id": ObjectId(mid)})


def test_release_rental_recommendations_and_tunestream_checkout():
    # 1. Pricing recommendation includes hourly/daily/weekly rental rates
    rec_res = client.get("/api/catalog/pricing-recommendation?release_type=EP")
    assert rec_res.status_code == 200, rec_res.text
    rec = rec_res.json()
    assert rec["recommended_rental_hourly_credits"] >= 10
    assert rec["recommended_rental_daily_credits"] >= 20
    assert rec["recommended_rental_weekly_credits"] >= 50

    # 2. Ingest a release with custom rental rates
    sub = "test_rental_sub"
    isrc = "KE-TM1-26-88001"
    db.catalog_tracks.delete_many({"subdomain": sub})
    db.epks.delete_many({"subdomain": sub})
    db.releases.delete_many({"subdomain": sub})
    creator = _mock_user(subdomain=sub, email="rental_creator@example.com")
    app.dependency_overrides[get_optional_user] = lambda: creator
    try:
        ing = client.post(
            "/api/catalog/wizard-ingest",
            json={
                "subdomain": sub,
                "release": {
                    "title": "Rental EP",
                    "type": "EP",
                    "primaryArtist": "Rental Creator",
                    "consumptionType": "all",
                    "rentalEnabled": True,
                    "rentalHourlyCredits": 25,
                    "rentalDailyCredits": 60,
                    "rentalWeeklyCredits": 140,
                },
                "tracks": [{"isrc": isrc, "title": "Rentable Track"}],
            },
        )
        assert ing.status_code == 200, ing.text
        tr = next(t for t in ing.json()["tracks"] if t["isrc"] == isrc)
        assert tr["rentalEnabled"] is True
        assert tr["rentalHourlyCredits"] == 25
        assert tr["rentalDailyCredits"] == 60
        assert tr["rentalWeeklyCredits"] == 140

        # 3. Listener rents track on TuneStream (admin/exempt user or funded user)
        renter_id = ObjectId()
        db.users.insert_one({"_id": renter_id, "email": "renter@example.com", "role": "listener", "credits": 500})
        app.dependency_overrides[get_optional_user] = lambda: {"_id": renter_id, "email": "renter@example.com", "role": "listener", "credits": 500}

        rent_res = client.post(f"/api/stream/rent/{isrc}", json={"duration_unit": "hourly", "quantity": 2})
        assert rent_res.status_code == 200, rent_res.text
        r_data = rent_res.json()
        assert r_data["credits_charged"] == 50
        assert r_data["remaining_credits"] == 450

        list_res = client.get("/api/stream/rentals")
        assert list_res.status_code == 200
        assert any(r["track_id"] == isrc for r in list_res.json()["rentals"])
    finally:
        app.dependency_overrides.pop(get_optional_user, None)
        db.catalog_tracks.delete_many({"subdomain": sub})
        db.epks.delete_many({"subdomain": sub})
        db.releases.delete_many({"subdomain": sub})
        db.track_rentals.delete_many({"isrc": isrc})
        db.users.delete_many({"email": "renter@example.com"})


def test_admin_catalogue_includes_online_dj_mixes():
    from auth import get_current_user
    dj_user = {"_id": ObjectId(), "username": "dj_cat_sync", "name": "DJ Cat Sync", "role": "dj", "email": "djcatsync@example.com"}
    admin_user = {"_id": ObjectId(), "username": "admin_cat", "name": "Admin", "role": "admin", "is_admin": True, "email": "admincat@example.com"}
    app.dependency_overrides[get_current_user] = lambda: dj_user
    app.dependency_overrides[get_optional_user] = lambda: dj_user
    created_mix_id = None
    try:
        m_res = client.post(
            "/api/dj-mixes",
            json={
                "title": "Catalogue Reconciled Mix",
                "genre": "Afro House",
                "bpm_avg": 124,
                "audio_url": "/uploads/audio/enenda.wav",
                "duration_seconds": 600,
                "is_original_ip_only": True,
            },
        )
        assert m_res.status_code == 200, m_res.text
        m_data = m_res.json()
        created_mix_id = m_data.get("mix", {}).get("id") or m_data["id"]

        app.dependency_overrides[get_optional_user] = lambda: admin_user
        cat_res = client.get("/api/catalog/tracks?all=true&limit=500")
        assert cat_res.status_code == 200, cat_res.text
        tracks = cat_res.json()["tracks"]
        matched = [t for t in tracks if t.get("mix_id") == created_mix_id]
        assert len(matched) == 1
        assert matched[0]["releaseType"] == "DJ Mix"
        assert matched[0]["title"] == "Catalogue Reconciled Mix"
    finally:
        app.dependency_overrides.pop(get_current_user, None)
        app.dependency_overrides.pop(get_optional_user, None)
        if created_mix_id and ObjectId.is_valid(created_mix_id):
            db.dj_mixes.delete_one({"_id": ObjectId(created_mix_id)})


def test_dashboard_live_metrics_and_admin_dj_mixes_list():
    admin_user = {"_id": ObjectId(), "username": "admin_dash", "name": "Admin", "role": "admin", "is_admin": True, "email": "admindash@example.com"}
    app.dependency_overrides[get_optional_user] = lambda: admin_user
    try:
        m_res = client.get("/api/dashboard/metrics?role=admin")
        assert m_res.status_code == 200, m_res.text
        m_data = m_res.json()
        assert m_data["summary"]["total_dj_mixes"] == db.dj_mixes.count_documents({})
        assert m_data["roleCard"]["statValue"]

        for r in ("creator", "dj", "label", "vc", "corporate", "studio", "podcaster", "affiliate", "consumer"):
            r_res = client.get(f"/api/dashboard/metrics?role={r}")
            assert r_res.status_code == 200, r_res.text
            assert r_res.json()["roleCard"]["title"]

        dj_res = client.get("/api/dj/mixes")
        assert dj_res.status_code == 200, dj_res.text
        assert isinstance(dj_res.json(), list)
        assert len(dj_res.json()) > 0
    finally:
        app.dependency_overrides.pop(get_optional_user, None)
