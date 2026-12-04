"""End-to-end protocol tests: guest 30s server-side stream cap, login/payment enforcement for
purchase / download / rent, creator payouts, and route-scoped media tokens.

Runs fully against an in-memory mongomock DB (no network)."""
import os
import sys
import tempfile
from datetime import datetime, timezone

import mongomock
from bson import ObjectId

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

_TMP_UPLOADS = tempfile.mkdtemp(prefix="tm_uploads_")
os.environ["LOCAL_UPLOADS_DIR"] = _TMP_UPLOADS
os.makedirs(os.path.join(_TMP_UPLOADS, "audio"), exist_ok=True)
with open(os.path.join(_TMP_UPLOADS, "audio", "e2e_master.mp3"), "wb") as fh:
    fh.write(os.urandom(4_000_000))  # 4 MB master

import config  # noqa: E402

config.db = mongomock.MongoClient()["tm_e2e_protocols"]
db = config.db

from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from auth import create_access_token, create_media_token  # noqa: E402
from routes.stream_router import router as stream_router, GUEST_PREVIEW_SECONDS, _guest_preview_byte_limit  # noqa: E402
from routes.storage_router import router as storage_router  # noqa: E402
from routes.auth_router import router as auth_router  # noqa: E402
import routes.stream_router as sr  # noqa: E402
from services.s3_storage import storage as _storage  # noqa: E402

# SAFETY: tests must NEVER write to real S3/R2 cloud storage, regardless of the developer's .env credentials.
_storage.use_s3 = False
sr_storage_guard = _storage.get_status()
assert sr_storage_guard["mode"] == "local_disk", "tests must run against local-disk storage only"

app = FastAPI()
app.include_router(stream_router)
app.include_router(storage_router)
app.include_router(auth_router)
client = TestClient(app)


def _reg(**kw):
    r = client.post("/api/auth/register", **kw)
    client.cookies.clear()  # keep guest calls truly unauthenticated (TestClient persists Set-Cookie)
    return r


def _login(**kw):
    r = client.post("/api/auth/login", **kw)
    client.cookies.clear()
    return r


def _mk_user(email, role="consumer", credits=0):
    uid = ObjectId()
    db.users.insert_one({"_id": uid, "email": email, "name": email.split("@")[0], "role": role, "credits": credits})
    return uid


def _hdr(uid):
    return {"Authorization": f"Bearer {create_access_token(str(uid))}"}


def test_full_stream_download_rent_protocols():
    owner = _mk_user("owner_e2e@example.com", "creator", 0)
    rich = _mk_user("rich_e2e@example.com", "consumer", 100000)
    poor = _mk_user("poor_e2e@example.com", "consumer", 3)
    admin = _mk_user("admin_e2e@example.com", "admin", 0)

    db.tracks.insert_one({
        "_id": "trk_e2e_1", "isrc": "KE-E2E-26-00001", "title": "E2E Master", "artist": "E2E Artist",
        "audioUrl": "/uploads/audio/e2e_master.mp3", "priceCredits": 50, "user_id": str(owner),
        "rentalHourlyCredits": 10, "rentalDailyCredits": 30, "rentalWeeklyCredits": 90,
    })
    db.tracks.insert_one({
        "_id": "trk_e2e_locked", "isrc": "KE-E2E-26-00002", "title": "Locked Remix", "artist": "E2E Artist",
        "audioUrl": "/uploads/audio/e2e_master.mp3", "priceCredits": 50, "user_id": str(owner), "sale_locked": True,
    })
    db.tracks.insert_one({
        "_id": "trk_e2e_nofile", "isrc": "KE-E2E-26-00003", "title": "Ghost Track", "artist": "E2E Artist",
        "audioUrl": "/uploads/audio/does_not_exist.mp3", "priceCredits": 50, "user_id": str(owner),
    })

    # ---- STREAM: guests hard-capped to ~30s server-side; authenticated listeners get the full master ----
    guest = client.get("/api/stream/track/trk_e2e_1")
    assert guest.status_code == 200
    assert guest.headers.get("x-preview-limit-seconds") == str(GUEST_PREVIEW_SECONDS)
    assert len(guest.content) == _guest_preview_byte_limit(".mp3") < 4_000_000

    authed_full = client.get("/api/stream/track/trk_e2e_1", headers=_hdr(rich))
    assert authed_full.status_code == 200 and len(authed_full.content) == 4_000_000

    # Scoped media token (for <audio src>) unlocks full stream on stream routes only
    mt = create_media_token(str(rich))
    via_mt = client.get(f"/api/stream/track/trk_e2e_1?mt={mt}")
    assert via_mt.status_code == 200 and len(via_mt.content) == 4_000_000
    # ... and is useless on non-stream routes
    assert client.get(f"/api/stream/rentals?mt={mt}").json() == {"rentals": []}
    assert client.post(f"/api/stream/purchase/trk_e2e_1?mt={mt}", json={"payment_method": "wallet"}).status_code == 401

    # media-token issuance requires login
    assert client.post("/api/stream/media-token").status_code == 401
    issued = client.post("/api/stream/media-token", headers=_hdr(rich))
    assert issued.status_code == 200 and issued.json()["media_token"]

    # ---- LOGIN ENFORCEMENT: guests cannot purchase / download / rent ----
    assert client.post("/api/stream/purchase/trk_e2e_1", json={"payment_method": "wallet"}).status_code == 401
    assert client.get("/api/stream/download/trk_e2e_1").status_code == 401
    assert client.post("/api/stream/rent/trk_e2e_1", json={"duration_unit": "daily", "quantity": 1}).status_code == 401

    # ---- PAYMENT ENFORCEMENT ----
    # Download before purchase -> 402
    assert client.get("/api/stream/download/trk_e2e_1", headers=_hdr(rich)).status_code == 402
    # Non-wallet payment -> 402 (must top up credits first)
    assert client.post("/api/stream/purchase/trk_e2e_1", json={"payment_method": "card"}, headers=_hdr(rich)).status_code == 402
    # Insufficient credits -> 402 (purchase and rent)
    assert client.post("/api/stream/purchase/trk_e2e_1", json={"payment_method": "wallet"}, headers=_hdr(poor)).status_code == 402
    assert client.post("/api/stream/rent/trk_e2e_1", json={"duration_unit": "daily", "quantity": 1}, headers=_hdr(poor)).status_code == 402
    # Clearance-locked track: purchase and rent forbidden for regular buyers
    assert client.post("/api/stream/purchase/trk_e2e_locked", json={"payment_method": "wallet"}, headers=_hdr(rich)).status_code == 403
    assert client.post("/api/stream/rent/trk_e2e_locked", json={"duration_unit": "daily"}, headers=_hdr(rich)).status_code == 403
    assert client.get("/api/stream/download/trk_e2e_locked", headers=_hdr(rich)).status_code == 403
    # Missing master -> 409 for purchase and rent
    assert client.post("/api/stream/purchase/trk_e2e_nofile", json={"payment_method": "wallet"}, headers=_hdr(rich)).status_code == 409
    assert client.post("/api/stream/rent/trk_e2e_nofile", json={"duration_unit": "daily"}, headers=_hdr(rich)).status_code == 409

    # ---- PURCHASE (200) -> credits debited, creator paid 85%, idempotent re-purchase, download unlocked ----
    buy = client.post("/api/stream/purchase/trk_e2e_1", json={"payment_method": "wallet"}, headers=_hdr(rich))
    assert buy.status_code == 200, buy.text
    assert buy.json()["credits_charged"] == 50 and buy.json()["already_owned"] is False
    assert db.users.find_one({"_id": rich})["credits"] == 100000 - 50
    assert db.users.find_one({"_id": owner})["credits"] == round(50 * 0.85)
    again = client.post("/api/stream/purchase/trk_e2e_1", json={"payment_method": "wallet"}, headers=_hdr(rich))
    assert again.json()["already_owned"] is True and again.json()["credits_charged"] == 0
    dl = client.get("/api/stream/download/trk_e2e_1", headers=_hdr(rich))
    assert dl.status_code == 200 and "attachment" in dl.headers.get("content-disposition", "")
    assert len(dl.content) == 4_000_000
    # a different buyer still cannot download without purchasing
    assert client.get("/api/stream/download/trk_e2e_1", headers=_hdr(poor)).status_code == 402

    # ---- RENT (200): hourly / daily / weekly pricing, expiry, 85% creator payout, listed as active ----
    owner_before = db.users.find_one({"_id": owner})["credits"]
    for unit, qty, expected_cost in (("hourly", 2, 20), ("daily", 1, 30), ("weekly", 1, 90)):
        before = db.users.find_one({"_id": rich})["credits"]
        r = client.post("/api/stream/rent/trk_e2e_1", json={"duration_unit": unit, "quantity": qty}, headers=_hdr(rich))
        assert r.status_code == 200, r.text
        body = r.json()
        assert body["credits_charged"] == expected_cost and body["duration_unit"] == unit
        assert db.users.find_one({"_id": rich})["credits"] == before - expected_cost
        assert body["split_cascade"]["creator_payout_credits"] == round(expected_cost * 0.85)
    assert db.users.find_one({"_id": owner})["credits"] == owner_before + round(20 * 0.85) + round(30 * 0.85) + round(90 * 0.85)
    assert client.post("/api/stream/rent/trk_e2e_1", json={"duration_unit": "yearly"}, headers=_hdr(rich)).status_code == 400
    active = client.get("/api/stream/rentals", headers=_hdr(rich)).json()["rentals"]
    assert len(active) == 3
    assert client.get("/api/stream/rentals").json() == {"rentals": []}  # guests see nothing

    # ---- Owner / admin are credit-exempt and never charged ----
    adm_buy = client.post("/api/stream/purchase/trk_e2e_1", json={"payment_method": "wallet"}, headers=_hdr(admin))
    assert adm_buy.status_code == 200 and adm_buy.json()["credits_charged"] == 0
    own_rent = client.post("/api/stream/rent/trk_e2e_1", json={"duration_unit": "daily"}, headers=_hdr(owner))
    assert own_rent.status_code == 200 and own_rent.json()["credits_charged"] == 0


def test_login_and_upload_to_stream_chain_for_every_persona():
    """register -> login -> /me -> upload (login enforced) -> publish -> guest preview / authed full -> buy -> download,
    exercised for every persona that can upload (creator, producer, dj, label, podcaster)."""
    import io

    # Credential-less login must be impossible: bad password and unknown user are rejected
    _reg(json={"email": "e2e_login@example.com", "password": "StrongPass#123", "role": "creator", "sandbox": True})
    assert _login(json={"email": "e2e_login@example.com", "password": "wrong-password"}).status_code == 401
    assert _login(json={"email": "nobody@example.com", "password": "StrongPass#123"}).status_code == 401
    assert _reg(json={"email": "e2e_login@example.com", "password": "StrongPass#123", "sandbox": True}).status_code == 409
    assert _reg(json={"email": "short@example.com", "password": "short", "sandbox": True}).status_code == 422
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer not-a-real-token"}).status_code == 401
    # Public registration can never mint an admin
    adm = _reg(json={"email": "wannabe_admin@example.com", "password": "StrongPass#123", "role": "admin", "sandbox": True})
    assert adm.status_code == 200 and adm.json()["user"]["role"] != "admin" and adm.json()["user"]["is_admin"] is False

    # Guests cannot upload; ownership is enforced on update/delete
    mp3 = ("master.mp3", io.BytesIO(os.urandom(3_000_000)), "audio/mpeg")
    assert client.post("/api/storage/upload", files={"file": mp3}, data={"folder": "audio", "subdomain": "victim"}).status_code == 401
    assert client.put("/api/storage/assets/anything", json={"title": "x"}).status_code == 401
    assert client.delete("/api/storage/assets/anything").status_code == 401
    assert client.post("/api/storage/assets/bulk-delete", json={"asset_ids": ["a"]}).status_code == 401

    buyer_id = _mk_user("buyer_chain@example.com", "consumer", 5000)
    attacker_id = _mk_user("attacker_chain@example.com", "consumer", 0)

    for persona in ("creator", "producer", "dj", "label", "podcaster"):
        reg = _reg(json={
            "email": f"{persona}_chain@example.com", "password": "StrongPass#123", "role": persona, "name": persona.title(), "sandbox": True,
        })
        assert reg.status_code == 200, (persona, reg.text)
        token = reg.json()["access_token"]
        auth = {"Authorization": f"Bearer {token}"}
        me = client.get("/api/auth/me", headers=auth)
        assert me.status_code == 200 and me.json()["email"] == f"{persona}_chain@example.com"
        login = _login(json={"email": f"{persona}_chain@example.com", "password": "StrongPass#123"})
        assert login.status_code == 200 and login.json()["access_token"]

        # Upload (login enforced) -> asset owned by the caller
        up = client.post(
            "/api/storage/upload",
            files={"file": (f"{persona}_master.mp3", io.BytesIO(os.urandom(3_000_000)), "audio/mpeg")},
            data={"folder": "audio", "subdomain": f"{persona}-chain"},
            headers=auth,
        )
        assert up.status_code == 200, (persona, up.text)
        asset = up.json()["asset"]
        assert asset["user_id"] == me.json()["id"]
        # Another account cannot edit/delete it; the owner can
        att = {"Authorization": f"Bearer {create_access_token(str(attacker_id))}"}
        assert client.put(f"/api/storage/assets/{asset['id']}", json={"title": "hijack"}, headers=att).status_code == 403
        assert client.delete(f"/api/storage/assets/{asset['id']}", headers=att).status_code == 403
        assert client.post("/api/storage/assets/bulk-delete", json={"asset_ids": [asset["id"]]}, headers=att).json()["deleted_count"] == 0
        assert client.put(f"/api/storage/assets/{asset['id']}", json={"title": "My Master"}, headers=auth).status_code == 200

        # Publish a priced track backed by the uploaded master
        track_key = f"trk_chain_{persona}"
        db.tracks.insert_one({
            "_id": track_key, "isrc": f"KE-CHAIN-{persona.upper()}", "title": f"{persona} master", "artist": persona.title(),
            "audioUrl": up.json()["url"], "priceCredits": 100, "user_id": me.json()["id"],
        })

        # Guest preview (server-capped) vs authenticated full stream
        g = client.get(f"/api/stream/track/{track_key}")
        assert g.status_code == 200 and len(g.content) == _guest_preview_byte_limit(".mp3") < 3_000_000, persona
        buyer_h = {"Authorization": f"Bearer {create_access_token(str(buyer_id))}"}
        f = client.get(f"/api/stream/track/{track_key}", headers=buyer_h)
        assert f.status_code == 200 and len(f.content) == 3_000_000, persona

        # Buy (wallet) -> 100 credits, creator earns 85, download unlocked; a stranger still cannot download
        bal_before = db.users.find_one({"_id": buyer_id})["credits"]
        assert client.get(f"/api/stream/download/{track_key}", headers=buyer_h).status_code == 402
        bought = client.post(f"/api/stream/purchase/{track_key}", json={"payment_method": "wallet"}, headers=buyer_h)
        assert bought.status_code == 200 and bought.json()["credits_charged"] == 100, (persona, bought.text)
        assert db.users.find_one({"_id": buyer_id})["credits"] == bal_before - 100
        assert db.users.find_one({"_id": ObjectId(me.json()["id"])})["credits"] >= 85
        dl = client.get(f"/api/stream/download/{track_key}", headers=buyer_h)
        assert dl.status_code == 200 and len(dl.content) == 3_000_000
        assert client.get(f"/api/stream/download/{track_key}", headers=att).status_code == 402

        # Rent from the same persona's catalogue
        rent = client.post(f"/api/stream/rent/{track_key}", json={"duration_unit": "hourly", "quantity": 1}, headers=buyer_h)
        assert rent.status_code == 200 and rent.json()["credits_charged"] == 15, (persona, rent.text)
        # Owner deletes their asset
        assert client.delete(f"/api/storage/assets/{asset['id']}", headers=auth).status_code == 200

    # Logout revokes the session globally
    reg2 = _reg(json={"email": "logout_chain@example.com", "password": "StrongPass#123", "sandbox": True})
    h2 = {"Authorization": f"Bearer {reg2.json()['access_token']}"}
    assert client.get("/api/auth/me", headers=h2).status_code == 200
    assert client.post("/api/auth/logout", headers=h2).status_code == 200
    assert client.get("/api/auth/me", headers=h2).status_code == 401


def test_demo_login_removed_and_ghost_token_blocked():
    import config as cfg
    from jose import jwt as jose_jwt

    prev_env = cfg.ENV
    try:
        for env_val in ("development", "production"):
            cfg.ENV = env_val
            # /api/auth/demo endpoint has been removed completely
            assert client.post("/api/auth/demo?role=admin").status_code in (404, 405)
            assert client.post("/api/auth/demo?role=creator").status_code in (404, 405)
            # A validly-signed token for a non-existent user must NEVER fall back to a demo account
            ghost = jose_jwt.encode({"sub": str(ObjectId()), "iat": int(datetime.now(timezone.utc).timestamp()), "exp": datetime.now(timezone.utc).timestamp() + 3600},
                                    cfg.JWT_SECRET, algorithm=cfg.JWT_ALGORITHM)
            assert client.get("/api/auth/me", headers={"Authorization": f"Bearer {ghost}"}).status_code == 401
    finally:
        cfg.ENV = prev_env


def test_dj_epk_mix_play_counts_from_verified_stream_events():
    from routes.epk_router import router as epk_router
    epk_app = FastAPI()
    epk_app.include_router(epk_router)
    epk_app.include_router(stream_router)
    c = TestClient(epk_app)

    mix_id = ObjectId()
    db.dj_mixes.insert_one({
        "_id": mix_id, "title": "A Very Long DJ Mix Title That Used To Be Cut Off Vol 20 Wenyeji Biz Mix 2026",
        "dj_name": "DJ Plays", "subdomain": "djplaystest", "audio_url": "/uploads/audio/e2e_master.mp3",
        "artwork_url": "/uploads/artwork/x.png",
    })
    db.epks.insert_one({"subdomain": "djplaystest", "artist_name": "DJ Plays", "creator_type": "dj"})

    # No plays yet -> real zero (never blank / never a fake 18.4K)
    d0 = c.get("/api/epk/public/djplaystest").json()
    assert d0["dj_mixes"][0]["plays_count"] == 0 and d0["dj_mixes"][0]["streams"] == "0"

    # 3 verified (>=30s) plays from different listeners + 1 partial (<30s) that must NOT count
    for i, secs in enumerate((45, 61, 33, 12)):
        db.stream_events.insert_one({
            "track_id": str(mix_id), "listener_id": f"l{i}", "client_ip": f"10.0.0.{i}",
            "duration_listened_sec": float(secs), "is_qualified_play": secs >= 30, "fraud_flag": None,
            "timestamp": datetime.now(timezone.utc),
        })
    d1 = c.get("/api/epk/public/djplaystest").json()
    mix = d1["dj_mixes"][0]
    assert mix["plays_count"] == 3 and mix["streams"] == "3"
    assert d1["tracks"][0]["streams"] == "3"  # featured cards read this field
    assert "18.4K" not in str(d1["albums"])


def test_stream_fallback_resolution_and_clean_404_never_500():
    """Regression: the filename-fallback resolver used `re` without importing it, so any track whose primary
    audio URL did not resolve crashed with HTTP 500 (shown to listeners as 'Master Audio Unavailable')."""
    audio_dir = os.path.join(_TMP_UPLOADS, "audio")
    with open(os.path.join(audio_dir, "Chamber 254 Vol 2 (1).mp3"), "wb") as fh:
        fh.write(os.urandom(2_000_000))
    # Track whose stored URL is stale, but a matching file exists on disk (spaces / "(1)" suffix / case)
    db.tracks.insert_one({
        "_id": "trk_fallback", "isrc": "KE-FB-26-00001", "title": "Chamber 254 Vol 2", "artist": "DJ FB",
        "audioUrl": "/uploads/audio/stale_name_that_no_longer_exists.mp3", "priceCredits": 50,
    })
    ok = client.get("/api/stream/track/trk_fallback", headers=_hdr(_mk_user("fb_listener@example.com", "consumer", 10)))
    assert ok.status_code == 200 and len(ok.content) == 2_000_000
    guest = client.get("/api/stream/track/trk_fallback")
    assert guest.status_code == 200 and len(guest.content) == _guest_preview_byte_limit(".mp3")

    # Unknown identifiers must be a clean 404 (with AUDIO_FILE_MISSING), never a 500
    for ident in ("MIX-DJ-d0d547", "totally-unknown-id", "KE-NOPE-00-00000"):
        r = client.get(f"/api/stream/track/{ident}")
        assert r.status_code == 404, (ident, r.status_code)
        assert r.json()["detail"]["error"] == "AUDIO_FILE_MISSING"


def test_producer_epk_live_beats_guarded_preview_licensing_and_payouts():
    from routes.epk_router import router as epk_router
    from routes.beats_router import router as beats_router
    pa = FastAPI()
    pa.include_router(epk_router)
    pa.include_router(beats_router)
    pa.include_router(stream_router)
    c = TestClient(pa)

    producer = _mk_user("producer_epk@example.com", "producer", 0)
    buyer = _mk_user("beat_buyer@example.com", "consumer", 10000)
    # A thin producer EPK cloned from the Ndufo demo template (placeholder tracks + template albums)
    db.epks.insert_one({
        "subdomain": "prodtest", "creator_type": "producer", "user_id": str(producer),
        "tracks": [{"id": 1, "title": "Nairobi Cyberwave (Master)", "audioUrl": "/uploads/audio/enenda.wav", "coverArt": "https://picsum.photos/seed/cyberwave_cover/600/600"}],
        "albums": [{"id": "a1", "title": "Nairobi Cyberwave (Deluxe LP)", "cover": "/x.jpg"}],
    })
    beat_id = db.producer_beats.insert_one({
        "title": "A Really Long Beat Title That Must Never Be Cut Off Vol 7 (Afro-Tech Master)", "bpm": 124, "musical_key": "F# Minor",
        "genre": "Afro-Tech", "audio_url": "/uploads/audio/e2e_master.mp3", "wav_url": "/uploads/audio/e2e_master.mp3",
        "stems_url": "/uploads/audio/e2e_master.mp3", "lease_usd": 45.0, "stems_usd": 180.0, "buyout_usd": 750.0,
        "producer_name": "Prod Test", "producer_subdomain": "prodtest", "producer_email": "producer_epk@example.com",
        "user_id": str(producer), "co_producers": [], "created_at": datetime.now(timezone.utc),
    }).inserted_id
    bid = str(beat_id)

    epk = c.get("/api/epk/public/prodtest").json()
    assert len(epk["beats"]) == 1 and epk["beats"][0]["id"] == bid
    # Public payload exposes ONLY the guarded stream URL, never the raw master file
    assert epk["beats"][0]["audio_url"] == f"/api/stream/track/{bid}"
    assert "e2e_master" not in str(epk["beats"]) and "e2e_master" not in str(epk["tracks"])
    # Template demo tracks / albums removed; the real beat is the featured track with a real play count
    assert [t["title"] for t in epk["tracks"]] == [epk["beats"][0]["title"]]
    assert epk["tracks"][0]["streams"] == "0" and epk["tracks"][0]["is_producer_beat"] is True
    assert all(a["title"] != "Nairobi Cyberwave (Deluxe LP)" for a in epk["albums"])
    assert epk["artist_name"] and epk["headline"] and epk["bio"]  # identity fallbacks

    # Preview streaming obeys the strict protocol: guests capped to 30s, signed-in listeners get the full master
    g = c.get(f"/api/stream/track/{bid}")
    assert g.status_code == 200 and len(g.content) == _guest_preview_byte_limit(".mp3") < 4_000_000
    assert len(c.get(f"/api/stream/track/{bid}", headers=_hdr(buyer)).content) == 4_000_000

    # Beats can NOT be bought / rented / downloaded through the single-track store (must be licensed)
    assert c.post(f"/api/stream/purchase/{bid}", json={"payment_method": "wallet"}, headers=_hdr(buyer)).status_code == 400
    assert c.post(f"/api/stream/rent/{bid}", json={"duration_unit": "daily"}, headers=_hdr(buyer)).status_code == 400
    assert c.get(f"/api/stream/download/{bid}", headers=_hdr(buyer)).status_code == 400

    # Licensing: login required, credits debited, producer actually paid 90% via the ledger
    assert c.post(f"/api/beats/{bid}/purchase", json={"tier": "lease"}).status_code == 401
    lic = c.post(f"/api/beats/{bid}/purchase", json={"tier": "lease", "payment_method": "wallet"}, headers=_hdr(buyer))
    assert lic.status_code == 200, lic.text
    assert db.users.find_one({"_id": buyer})["credits"] == 10000 - 4500
    assert db.users.find_one({"_id": producer})["credits"] == round(45 * 0.90 * 100)
    assert lic.json()["splits_distributed"]["payouts"][0]["status"] == "paid"
    # A verified play now shows on the EPK
    db.stream_events.insert_one({"track_id": bid, "listener_id": "x1", "is_qualified_play": True, "duration_listened_sec": 40.0, "timestamp": datetime.now(timezone.utc)})
    assert c.get("/api/epk/public/prodtest").json()["beats"][0]["streams"] == "1"

    # A seeded/demo producer (no real account) -> payout is held for claim, never silently lost or crashing the sale
    seeded_id = db.producer_beats.insert_one({
        "title": "Seeded Demo Beat", "bpm": 100, "musical_key": "C Minor", "genre": "Afro-Soul", "audio_url": "/uploads/audio/e2e_master.mp3",
        "lease_usd": 40.0, "stems_usd": 160.0, "buyout_usd": 650.0, "producer_name": "Seed", "producer_subdomain": "seedprod",
        "producer_email": "nobody_claimed@example.com", "user_id": "seed_brian_omondi", "created_at": datetime.now(timezone.utc),
    }).inserted_id
    seeded = c.post(f"/api/beats/{seeded_id}/purchase", json={"tier": "lease", "payment_method": "wallet"}, headers=_hdr(buyer))
    assert seeded.status_code == 200 and seeded.json()["splits_distributed"]["payouts"][0]["status"] == "pending_claim"
    assert db.pending_payouts.count_documents({"beat_id": str(seeded_id)}) == 1


def test_label_epk_real_roster_catalogue_and_no_demo_content():
    from routes.epk_router import router as epk_router
    la = FastAPI()
    la.include_router(epk_router)
    c = TestClient(la)

    label_user = _mk_user("label_epk@example.com", "label", 0)
    now = datetime.now(timezone.utc)
    for sub, name, ctype in (("lbl-artist-1", "Signed Artist One", "artist"), ("lbl-dj-2", "Signed DJ Two", "dj")):
        db.artists.insert_one({"id": f"art_{sub}", "subdomain": sub, "name": name, "genre": "Afro-Soul", "creator_type": ctype,
                               "avatar": "/uploads/artwork/x.jpg", "owner_id": str(label_user), "created_at": now})
    db.artists.insert_one({"id": "art_other", "subdomain": "other-label-artist", "name": "Someone Else", "owner_id": "another-owner", "created_at": now})
    db.catalog_tracks.insert_one({"subdomain": "lbl-artist-1", "tracks": [{
        "id": "t1", "isrc": "KE-LBL-26-00001", "title": "Label Hit", "artist": "Signed Artist One",
        "audioUrl": "/uploads/audio/e2e_master.mp3", "coverArt": "/uploads/artwork/hit.jpg", "priceCredits": 50, "streams": "12"}]})
    db.epks.insert_one({
        "subdomain": "labeltest", "creator_type": "label", "user_id": str(label_user), "artist_name": "Label Test Records",
        "tracks": [{"id": 9, "title": "Demo Clone", "audioUrl": "/uploads/audio/running.wav", "coverArt": "https://picsum.photos/seed/x/600/600"}],
        "albums": [{"id": "a1", "title": "Rift Valley Soundscapes", "cover": "/x.jpg"}],
    })
    db.stream_events.insert_one({"track_id": "KE-LBL-26-00001", "listener_id": "l1", "is_qualified_play": True, "duration_listened_sec": 50.0, "timestamp": now})

    epk = c.get("/api/epk/public/labeltest").json()
    roster = epk["roster"]
    assert sorted(r["slug"] for r in roster) == ["lbl-artist-1", "lbl-dj-2"], roster   # own signed artists only
    assert {r["persona"] for r in roster} == {"artist", "dj"}
    assert all(r["slug"] != "other-label-artist" for r in roster)
    titles = [t["title"] for t in epk["tracks"]]
    assert titles == ["Label Hit"], titles                                             # demo clone removed, real catalogue added
    assert epk["tracks"][0]["streams"] == "1" and epk["tracks"][0]["plays_count"] == 1  # verified plays, not a made-up number
    assert all(a["title"] != "Rift Valley Soundscapes" for a in epk["albums"])

    # A label with no linked artists and no owner falls back to the authoritative default roster (never an empty/crashed page)
    db.artists.insert_one({"id": "art_default_1", "subdomain": "default-artist", "name": "Default Artist", "owner_id": "default_owner", "created_at": now})
    db.epks.insert_one({"subdomain": "ownerlesslabel", "creator_type": "label", "artist_name": "Ownerless Label"})
    odr = c.get("/api/epk/public/ownerlesslabel").json()
    assert any(r["slug"] == "default-artist" for r in odr["roster"])


if __name__ == "__main__":
    test_full_stream_download_rent_protocols()
    test_login_and_upload_to_stream_chain_for_every_persona()
    test_demo_login_removed_and_ghost_token_blocked()
    test_dj_epk_mix_play_counts_from_verified_stream_events()
    test_stream_fallback_resolution_and_clean_404_never_500()
    test_producer_epk_live_beats_guarded_preview_licensing_and_payouts()
    test_label_epk_real_roster_catalogue_and_no_demo_content()
    print("ALL_STREAM_COMMERCE_PROTOCOL_ASSERTIONS_PASSED")
