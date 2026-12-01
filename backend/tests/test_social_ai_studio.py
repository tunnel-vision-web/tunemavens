"""Test Suite for Social AI Studio Intermaven Parity Endpoints."""
import os
import sys
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server import app
from config import db
from auth import create_access_token, hash_password

client = TestClient(app)


@pytest.fixture(autouse=True)
def social_ai_test_user():
    email = "social_ai_studio_test@tunemavens.com"
    db.users.delete_many({"email": email})
    res = db.users.insert_one(
        {
            "email": email,
            "password_hash": hash_password("SocialPass123!"),
            "name": "Social AI Tester",
            "role": "creator",
            "roles": ["creator"],
            "credits": 50,
        }
    )
    user_id = str(res.inserted_id)
    token = create_access_token(sub=user_id)
    yield {"user_id": user_id, "token": token, "email": email}
    db.users.delete_many({"email": email})
    db.scheduled_posts.delete_many({"user_id": user_id})
    db.ai_outputs.delete_many({"user_id": user_id})
    db.ai_styles.delete_many({"id": "test_neon_nairobi"})


def test_ai_generate_social_copy(social_ai_test_user):
    res = client.post(
        "/api/ai/generate",
        json={
            "tool_id": "social",
            "inputs": {
                "topic": "Nairobi Midnight Single",
                "goal": "announce_release",
                "tones": ["hype"],
                "platforms": ["instagram", "tiktok"],
                "formats": {"instagram": ["feed_post", "reel"], "tiktok": ["tiktok_video"]},
                "caption_length": "medium",
                "variations": 2,
                "include_hashtags": True,
                "include_timing": True,
                "include_hooks": True,
            },
        },
        cookies={"access_token": social_ai_test_user["token"]},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert len(data["output"]["blocks"]) == 3
    assert data["remaining_credits"] == 49


def test_social_ai_styles_and_recommendations(social_ai_test_user):
    # List styles
    res = client.get("/api/social-ai/styles")
    assert res.status_code == 200
    assert len(res.json()["styles"]) > 0

    # Create & delete custom style
    create_res = client.post(
        "/api/social-ai/styles",
        json={
            "id": "test_neon_nairobi",
            "name": "Test Neon Nairobi",
            "prompt_suffix": "neon Nairobi skyline, 8k",
        },
        cookies={"access_token": social_ai_test_user["token"]},
    )
    assert create_res.status_code == 200
    assert create_res.json()["style"]["name"] == "Test Neon Nairobi"

    del_res = client.delete(
        "/api/social-ai/styles/test_neon_nairobi",
        cookies={"access_token": social_ai_test_user["token"]},
    )
    assert del_res.status_code == 200

    # Persona recommendations
    rec_res = client.post(
        "/api/social-ai/recommendations",
        json={
            "persona": "creator",
            "goal": "announce_release",
            "platforms": ["instagram", "tiktok"],
        },
    )
    assert rec_res.status_code == 200
    recs = rec_res.json()["recommendations"]
    assert len(recs) == 2
    assert recs[0]["platform"] == "instagram"


def test_social_ai_scheduled_calendar_crud(social_ai_test_user):
    cookies = {"access_token": social_ai_test_user["token"]}

    # Create
    create_res = client.post(
        "/api/social-ai/scheduled",
        json={
            "platform": "instagram",
            "format": "reel",
            "title": "Teaser Drop",
            "caption": "Out tomorrow on TuneStream!",
            "scheduled_for": "2026-12-02T18:00",
            "persona": "creator",
        },
        cookies=cookies,
    )
    assert create_res.status_code == 200
    post_id = create_res.json()["post"]["id"]

    # List
    list_res = client.get("/api/social-ai/scheduled", cookies=cookies)
    assert list_res.status_code == 200
    assert any(p["id"] == post_id for p in list_res.json()["posts"])

    # Patch
    patch_res = client.patch(
        f"/api/social-ai/scheduled/{post_id}",
        json={"status": "published"},
        cookies=cookies,
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["post"]["status"] == "published"

    # Delete
    del_res = client.delete(f"/api/social-ai/scheduled/{post_id}", cookies=cookies)
    assert del_res.status_code == 200


def test_social_field_assist_and_suggest_calendar(social_ai_test_user):
    cookies = {"access_token": social_ai_test_user["token"]}

    # Field assist (0 credits deducted)
    assist_res = client.post(
        "/api/ai/generate",
        json={
            "tool_id": "social_field",
            "inputs": {
                "field": "topic",
                "persona": "creator",
                "goal": "announce_release",
                "platforms": ["instagram", "tiktok"],
            },
        },
        cookies=cookies,
    )
    assert assist_res.status_code == 200
    assist_data = assist_res.json()
    assert assist_data["credits_used"] == 0
    assert len(assist_data["output"]["suggestion"]) > 10

    # Suggest 5-day content calendar
    cal_res = client.post(
        "/api/social-ai/suggest-calendar",
        json={
            "persona": "creator",
            "goal": "announce_release",
            "platforms": ["instagram", "tiktok", "youtube"],
            "topic": "Nairobi Midnight",
            "days": 5,
        },
    )
    assert cal_res.status_code == 200
    cal_posts = cal_res.json()["posts"]
    assert len(cal_posts) == 5
    assert cal_posts[0]["day_label"] == "Day 1"
    assert "Nairobi Midnight" in cal_posts[0]["title"]
