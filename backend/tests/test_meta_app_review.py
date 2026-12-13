"""Test Suite for Meta App Review Readiness (OAuth, Publishing, Insights & Compliance Callbacks)."""
import base64
import hashlib
import hmac
import json
import os
import sys
from unittest.mock import MagicMock, patch
from urllib.parse import parse_qs, urlparse

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server import app
from config import db
from auth import create_access_token, hash_password

client = TestClient(app)


def _make_signed_request(payload: dict, secret: str) -> str:
    encoded_payload = base64.urlsafe_b64encode(json.dumps(payload).encode("utf-8")).decode("utf-8").rstrip("=")
    sig = hmac.new(secret.encode("utf-8"), encoded_payload.encode("utf-8"), hashlib.sha256).digest()
    encoded_sig = base64.urlsafe_b64encode(sig).decode("utf-8").rstrip("=")
    return f"{encoded_sig}.{encoded_payload}"


def _mock_response(status_code=200, json_data=None):
    resp = MagicMock()
    resp.status_code = status_code
    resp.ok = 200 <= status_code < 400
    resp.json.return_value = json_data or {}
    return resp


@pytest.fixture(autouse=True)
def meta_review_test_user(monkeypatch):
    monkeypatch.setenv("META_APP_ID", "test_meta_app_id")
    monkeypatch.setenv("META_APP_SECRET", "test_meta_app_secret")
    monkeypatch.setenv("THREADS_APP_ID", "test_threads_app_id")
    monkeypatch.setenv("THREADS_APP_SECRET", "test_threads_app_secret")
    monkeypatch.setenv("PUBLIC_API_URL", "https://api.tunemavens.com")
    monkeypatch.setenv("FRONTEND_URL", "https://tunemavens.com")

    email = "meta_review_tester@tunemavens.com"
    db.users.delete_many({"email": email})
    res = db.users.insert_one(
        {
            "email": email,
            "password_hash": hash_password("MetaReview123!"),
            "name": "Meta Reviewer",
            "role": "creator",
            "roles": ["creator"],
            "credits": 25,
        }
    )
    user_id = str(res.inserted_id)
    token = create_access_token(sub=user_id)
    yield {"user_id": user_id, "token": token, "email": email}
    db.users.delete_many({"email": email})
    db.social_connections.delete_many({"user_id": user_id})
    db.scheduled_posts.delete_many({"user_id": user_id})
    db.data_deletion_requests.delete_many({"provider_user_id": "meta_uid_123"})


def test_oauth_status_and_connect_urls(meta_review_test_user):
    status_res = client.get("/api/social-oauth/status")
    assert status_res.status_code == 200
    sdata = status_res.json()
    assert sdata["meta"]["configured"] is True
    assert sdata["threads"]["configured"] is True
    assert sdata["meta"]["redirect_uri"] == "https://api.tunemavens.com/api/social-oauth/meta/callback"

    headers = {"Authorization": f"Bearer {meta_review_test_user['token']}"}
    meta_conn = client.get("/api/social-oauth/meta/connect", headers=headers)
    assert meta_conn.status_code == 200
    auth_url = meta_conn.json()["auth_url"]
    assert "facebook.com/v21.0/dialog/oauth" in auth_url
    assert "pages_manage_posts" in auth_url
    assert "instagram_content_publish" in auth_url

    th_conn = client.get("/api/social-oauth/threads/connect", headers=headers)
    assert th_conn.status_code == 200
    assert "threads.net/oauth/authorize" in th_conn.json()["auth_url"]
    assert "threads_content_publish" in th_conn.json()["auth_url"]


def test_meta_oauth_callback_publish_and_insights(meta_review_test_user):
    headers = {"Authorization": f"Bearer {meta_review_test_user['token']}"}
    conn_res = client.get("/api/social-oauth/meta/connect", headers=headers)
    state = parse_qs(urlparse(conn_res.json()["auth_url"]).query)["state"][0]

    def fake_get(url, params=None, timeout=15):
        if "oauth/access_token" in url and params.get("grant_type") == "fb_exchange_token":
            return _mock_response(200, {"access_token": "long_user_tok", "expires_in": 5184000})
        if "oauth/access_token" in url:
            return _mock_response(200, {"access_token": "short_user_tok", "expires_in": 3600})
        if url.endswith("/me"):
            return _mock_response(200, {"id": "meta_uid_123", "name": "TuneMavens Demo Artist"})
        if url.endswith("/me/accounts"):
            return _mock_response(
                200,
                {
                    "data": [
                        {
                            "id": "page_999",
                            "name": "TuneMavens Official Page",
                            "category": "Musician/band",
                            "access_token": "page_tok_secret",
                            "instagram_business_account": {
                                "id": "ig_888",
                                "username": "tunemavens_ig",
                                "profile_picture_url": "https://tunemavens.com/logo.png",
                            },
                        }
                    ]
                },
            )
        if url.endswith("/page_999/posts"):
            return _mock_response(200, {"data": [{"id": "page_999_1", "message": "Hello Meta"}]})
        if url.endswith("/ig_888"):
            return _mock_response(200, {"id": "ig_888", "username": "tunemavens_ig", "followers_count": 1200, "media_count": 42})
        return _mock_response(404, {})

    with patch("routes.social_oauth_router.requests.get", side_effect=fake_get):
        cb_res = client.get(
            f"/api/social-oauth/meta/callback?code=auth_code_abc&state={state}",
            follow_redirects=False,
        )
        assert cb_res.status_code == 302
        assert "oauth_connected=meta" in cb_res.headers["location"]

    # Verify stored token is encrypted in DB and redacted in API response
    raw_doc = db.social_connections.find_one({"user_id": meta_review_test_user["user_id"], "provider": "meta"})
    assert raw_doc is not None
    assert raw_doc["access_token_enc"] != "long_user_tok"

    list_res = client.get("/api/social-oauth/connections", headers=headers)
    assert list_res.status_code == 200
    conns = list_res.json()["connections"]
    assert len(conns) == 1
    assert "access_token_enc" not in conns[0]
    assert conns[0]["pages"][0]["id"] == "page_999"
    assert conns[0]["ig_accounts"][0]["id"] == "ig_888"

    # Create a scheduled post to verify Publish Now updates it
    sched_res = client.post(
        "/api/social-ai/scheduled",
        json={
            "platform": "facebook",
            "format": "fb_post",
            "title": "Meta Review Demo Post",
            "caption": "New single out now on TuneMavens!",
            "scheduled_for": "2026-12-20T12:00",
        },
        headers=headers,
    )
    assert sched_res.status_code == 200
    sched_id = sched_res.json()["post"]["id"]

    def fake_post(url, data=None, timeout=20):
        if url.endswith("/page_999/feed"):
            return _mock_response(200, {"id": "page_999_post_101"})
        if url.endswith("/ig_888/media"):
            return _mock_response(200, {"id": "ig_container_55"})
        if url.endswith("/ig_888/media_publish"):
            return _mock_response(200, {"id": "ig_media_77"})
        return _mock_response(400, {"error": {"message": "Unexpected URL"}})

    with patch("routes.social_oauth_router.requests.post", side_effect=fake_post):
        fb_pub = client.post(
            "/api/social-oauth/meta/publish",
            json={
                "platform": "facebook",
                "caption": "New single out now on TuneMavens!",
                "scheduled_post_id": sched_id,
            },
            headers=headers,
        )
        assert fb_pub.status_code == 200
        assert fb_pub.json()["external_post_id"] == "page_999_post_101"

        ig_pub = client.post(
            "/api/social-oauth/meta/publish",
            json={
                "platform": "instagram",
                "caption": "Cover art reveal!",
                "media_url": "https://tunemavens.com/tunemavens-app-icon-1024.png",
            },
            headers=headers,
        )
        assert ig_pub.status_code == 200
        assert ig_pub.json()["external_post_id"] == "ig_media_77"

    with patch("routes.social_oauth_router.requests.get", side_effect=fake_get):
        ins_res = client.get("/api/social-oauth/meta/insights?page_id=page_999", headers=headers)
        assert ins_res.status_code == 200
        assert ins_res.json()["page"]["id"] == "page_999"
        assert len(ins_res.json()["recent_posts"]) == 1
        assert ins_res.json()["instagram"]["username"] == "tunemavens_ig"

    # Verify Meta Data Deletion Callback deletes connection and returns verifiable status URL
    sr = _make_signed_request({"user_id": "meta_uid_123"}, "test_meta_app_secret")
    del_cb = client.post("/api/social-ai/meta/data-deletion", data={"signed_request": sr})
    assert del_cb.status_code == 200
    del_data = del_cb.json()
    assert del_data["confirmation_code"].startswith("tm_del_")
    assert f"/api/social-ai/meta/data-deletion/status/{del_data['confirmation_code']}" in del_data["url"]

    status_page = client.get(f"/api/social-ai/meta/data-deletion/status/{del_data['confirmation_code']}")
    assert status_page.status_code == 200
    assert del_data["confirmation_code"] in status_page.text

    assert db.social_connections.find_one({"provider_user_id": "meta_uid_123"}) is None
