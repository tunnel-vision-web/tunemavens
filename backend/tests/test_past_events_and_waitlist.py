import os
import sys
import uuid
from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from server import app
from config import db

client = TestClient(app)


def _make_event_payload(title: str, date_iso: str, payment_mode: str = "paid", is_featured: bool = False):
    return {
        "title": title,
        "artist": "Test Artist",
        "status": "upcoming",
        "payment_mode": payment_mode,
        "seating_capacity": 50,
        "standing_capacity": 50,
        "guest_limit_policy": "open",
        "date_display": date_iso,
        "date_iso": date_iso,
        "time": "20:00 EAT",
        "venue": "Test Venue",
        "city": "Nairobi",
        "country": "Kenya",
        "country_code": "KE",
        "genre": "Afro-Electronic",
        "is_featured": is_featured,
        "description": "Automated test event",
    }


def test_past_event_relegation_pagination_and_disabled_booking():
    past_date = (datetime.now(timezone.utc).date() - timedelta(days=10)).isoformat()
    future_date = (datetime.now(timezone.utc).date() + timedelta(days=30)).isoformat()

    created_ids = []
    try:
        # 1. Create a past paid event marked featured and a past free_rsvp event
        r_past_paid = client.post(
            "/api/events",
            json=_make_event_payload(f"Past Paid {uuid.uuid4().hex[:6]}", past_date, "paid", is_featured=True),
        )
        assert r_past_paid.status_code == 201, r_past_paid.text
        past_paid = r_past_paid.json()["event"]
        created_ids.append(past_paid["id"])
        assert past_paid["is_past"] is True
        assert past_paid["status"] == "past"
        assert past_paid["is_featured"] is False

        r_past_free = client.post(
            "/api/events",
            json=_make_event_payload(f"Past Free {uuid.uuid4().hex[:6]}", past_date, "free_rsvp", is_featured=False),
        )
        assert r_past_free.status_code == 201, r_past_free.text
        past_free = r_past_free.json()["event"]
        created_ids.append(past_free["id"])
        assert past_free["is_past"] is True
        assert past_free["status"] == "past"

        # 2. Verify /api/events/past returns paginated past events
        res_past = client.get("/api/events/past?page=1&page_size=1")
        assert res_past.status_code == 200
        past_data = res_past.json()
        assert past_data["total"] >= 2
        assert len(past_data["events"]) == 1
        assert past_data["total_pages"] >= 2
        assert past_data["events"][0]["is_past"] is True

        # 3. Verify RSVP and ticket booking are blocked on past events
        rsvp_block = client.post(
            f"/api/events/{past_free['id']}/rsvp",
            json={
                "event_id": past_free["id"],
                "fan_name": "Late Fan",
                "fan_email": "latefan@example.com",
                "attendance_type": "seating",
                "additional_guests": 0,
            },
        )
        assert rsvp_block.status_code == 400
        assert "passed" in rsvp_block.json()["detail"].lower()

        book_block = client.post(
            "/api/events/tickets/book",
            json={
                "event_id": past_paid["id"],
                "tier_id": "ga",
                "quantity": 1,
                "customer_name": "Late Buyer",
                "customer_email": "latebuyer@example.com",
                "payment_method": "mpesa",
            },
        )
        assert book_block.status_code == 400
        assert "passed" in book_block.json()["detail"].lower()

        # 4. Verify /api/events/featured never returns a past event
        feat_res = client.get("/api/events/featured")
        assert feat_res.status_code == 200
        fe = feat_res.json()["featured_event"]
        if fe is not None:
            assert fe["is_past"] is False
            assert fe["id"] not in (past_paid["id"], past_free["id"])

        # 5. Create a future featured event and verify /api/events/featured returns it
        r_future = client.post(
            "/api/events",
            json=_make_event_payload(f"Future Show {uuid.uuid4().hex[:6]}", future_date, "paid", is_featured=True),
        )
        assert r_future.status_code == 201, r_future.text
        future_ev = r_future.json()["event"]
        created_ids.append(future_ev["id"])
        assert future_ev["is_past"] is False

        feat_res2 = client.get("/api/events/featured")
        assert feat_res2.status_code == 200
        assert feat_res2.json()["featured_event"] is not None
        assert feat_res2.json()["featured_event"]["is_past"] is False
    finally:
        if db is not None and created_ids:
            db.live_events.delete_many({"id": {"$in": created_ids}})


def test_future_events_waitlist_smart_crm():
    test_email = f"waitlist_{uuid.uuid4().hex[:8]}@example.com"
    try:
        res = client.post(
            "/api/events/future-waitlist",
            json={
                "name": "Waitlist Fan",
                "email": test_email,
                "phone": "+254700000000",
                "city": "Nairobi",
            },
        )
        assert res.status_code == 201, res.text
        data = res.json()
        assert data["status"] == "success"
        assert data["email"] == test_email

        if db is not None:
            wl_doc = db.crm_waitlist.find_one({"email": test_email, "list_type": "events_waitlist"})
            assert wl_doc is not None
            grp = db.crm_target_groups.find_one({"system_key": "future_events_waitlist"})
            assert grp is not None
            assert any((e.get("email") or "").lower() == test_email for e in (grp.get("entries") or []))
    finally:
        if db is not None:
            db.future_events_waitlist.delete_many({"email": test_email})
            db.crm_waitlist.delete_many({"email": test_email, "list_type": "events_waitlist"})
            db.crm_target_groups.update_one(
                {"system_key": "future_events_waitlist"},
                {"$pull": {"entries": {"email": test_email}}},
            )
