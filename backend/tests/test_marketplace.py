from __future__ import annotations

import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from bson import ObjectId
from fastapi.testclient import TestClient

from auth import create_access_token
from config import db
from server import app

client = TestClient(app)


def _create_test_user(persona: str = "creator", email: str = "mkt_tester@tunemavens.test"):
    db.users.delete_many({"email": email})
    uid = ObjectId()
    db.users.insert_one(
        {
            "_id": uid,
            "email": email,
            "name": "Marketplace Tester",
            "role": persona,
            "persona": persona,
            "installed_apps": [],
        }
    )
    db.business_profiles.delete_many({"user_id": uid})
    token = create_access_token(str(uid))
    return uid, {"Authorization": f"Bearer {token}"}


def test_list_marketplace_apps_and_filters():
    uid, headers = _create_test_user(persona="creator", email="mkt_list@tunemavens.test")

    res = client.get("/api/marketplace/apps", headers=headers)
    assert res.status_code == 200, res.text
    data = res.json()
    assert data["total"] == 14
    assert len(data["apps"]) == 14
    assert data["active_persona"] == "creator"
    assert data["active_persona_label"] == "Artists, Songwriters & Producers"
    assert data["categories"] == [
        "Songwriting & AI Studio",
        "Distribution & Rights",
        "Live, Tours & Events",
        "CRM, Fan Growth & Brand",
        "Web & Productivity",
    ]
    assert data["suggested_ids"] == ["lyrichook", "epk", "distro", "royalties", "social", "crm"]

    lyrichook = next(a for a in data["apps"] if a["id"] == "lyrichook")
    assert lyrichook["credits_per_use"] == 8
    assert lyrichook["suggested_for_persona"] is True
    assert lyrichook["suggested_persona_label"] == "Artists, Songwriters & Producers"

    # Search filter
    q_res = client.get("/api/marketplace/apps?q=Royalty", headers=headers)
    assert q_res.status_code == 200
    assert [a["id"] for a in q_res.json()["apps"]] == ["royalties"]

    # Category filter
    cat_res = client.get("/api/marketplace/apps?category=Distribution%20%26%20Rights", headers=headers)
    assert cat_res.status_code == 200
    assert {a["id"] for a in cat_res.json()["apps"]} == {"distro", "royalties", "syncpitch"}

    # Suggested-only filter for DJ persona
    dj_res = client.get("/api/marketplace/apps?persona=dj&suggested_only=true", headers=headers)
    assert dj_res.status_code == 200
    dj_data = dj_res.json()
    assert dj_data["active_persona"] == "dj"
    assert dj_data["active_persona_label"] == "DJs & Curators"
    assert {a["id"] for a in dj_data["apps"]} == {"tours", "epk", "social", "crm", "pos"}

    db.users.delete_one({"_id": uid})


def test_assessment_context_merges_recommended_apps():
    uid, headers = _create_test_user(persona="creator", email="mkt_assess@tunemavens.test")
    db.business_profiles.insert_one(
        {
            "user_id": uid,
            "assessment_completed": True,
            "strategy": {"recommended_apps": ["tours", "syncpitch"]},
        }
    )

    res = client.get("/api/marketplace/apps", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert data["assessment_completed"] is True
    assert "tours" in data["suggested_ids"]
    assert "syncpitch" in data["suggested_ids"]

    db.business_profiles.delete_many({"user_id": uid})
    db.users.delete_one({"_id": uid})


def test_select_toggle_and_select_suggested():
    uid, headers = _create_test_user(persona="creator", email="mkt_select@tunemavens.test")

    # Explicit select
    s1 = client.post("/api/marketplace/apps/lyrichook/select", json={"selected": True}, headers=headers)
    assert s1.status_code == 200
    assert s1.json()["installed"] is True
    assert "lyrichook" in s1.json()["installed_ids"]

    # Toggle off with empty body
    s2 = client.post("/api/marketplace/apps/lyrichook/select", headers=headers)
    assert s2.status_code == 200
    assert s2.json()["installed"] is False
    assert "lyrichook" not in s2.json()["installed_ids"]

    # Unknown app -> 404
    s404 = client.post("/api/marketplace/apps/nonexistent_app/select", json={"selected": True}, headers=headers)
    assert s404.status_code == 404

    # Select all suggested in 1 click
    bulk = client.post("/api/marketplace/apps/select-suggested?persona=creator", headers=headers)
    assert bulk.status_code == 200
    bulk_data = bulk.json()
    assert set(bulk_data["installed_ids"]) == {"lyrichook", "epk", "distro", "royalties", "social", "crm"}

    # selected_only=true returns only those 6
    sel = client.get("/api/marketplace/apps?selected_only=true", headers=headers)
    assert sel.status_code == 200
    assert sel.json()["total"] == 6

    db.users.delete_one({"_id": uid})


def test_ai_recommend_endpoint():
    uid, headers = _create_test_user(persona="creator", email="mkt_ai@tunemavens.test")

    res = client.post(
        "/api/marketplace/ai-recommend",
        json={
            "goal": "Release my EP, plan a 5-city tour, and track royalties",
            "persona": "creator",
        },
        headers=headers,
    )
    assert res.status_code == 200, res.text
    data = res.json()
    assert isinstance(data["stack_summary"], str) and len(data["stack_summary"]) > 0
    assert data["source"] in ("llm", "deterministic")
    assert 3 <= len(data["recommendations"]) <= 5
    rec_ids = {r["id"] for r in data["recommendations"]}
    assert any(aid in rec_ids for aid in ("tours", "royalties", "distro"))
    for r in data["recommendations"]:
        assert "reason" in r and "first_step" in r and "installed" in r

    db.users.delete_one({"_id": uid})
