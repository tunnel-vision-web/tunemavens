from __future__ import annotations

import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest
from fastapi.testclient import TestClient

from server import app
from config import db
from utils import get_admin_user

client = TestClient(app)


def test_submit_bug_maven_auto_resolve_and_escalate():
    """Verify Maven auto-resolves eligible session/cache bugs, logs comms, and allows Admin escalation."""
    email = "bugtester_maven@tunemavens.test"
    res = client.post(
        "/api/bugs/report",
        json={
            "title": "Dashboard shows stale cache after login",
            "app_name": "TuneMavens Portal",
            "context_tab": "catalog",
            "severity": "medium",
            "user_input": "Clicked refresh after login",
            "expected_output": "Updated catalog list loads",
            "actual_output": "Page shows stale cache and blank panel",
            "reporter_name": "Test Artist",
            "reporter_email": email,
        },
    )
    assert res.status_code == 201, res.text
    data = res.json()
    bug = data["bug"]
    assert bug["id"].startswith("BUG-")
    assert bug["status"] == "maven_resolved"
    assert data["maven_triage"]["can_auto_resolve"] is True
    assert len(bug["communications_log"]) >= 1

    # Verify listMine finds it by email
    mine = client.get(f"/api/bugs/my?email={email}")
    assert mine.status_code == 200
    assert any(b["id"] == bug["id"] for b in mine.json()["bugs"])

    # Escalate to Admin
    esc = client.post(
        f"/api/bugs/{bug['id']}/escalate",
        json={"reason": "Issue still persists after cache sync"},
    )
    assert esc.status_code == 200, esc.text
    esc_bug = esc.json()["bug"]
    assert esc_bug["status"] == "escalated_to_admin"
    assert esc_bug["assigned_to"] == "Admin Engineering Desk"

    # Cleanup
    db.bug_reports.delete_one({"id": bug["id"]})
    db.communications.delete_many({"metadata.bug_id": bug["id"]})
    db.notifications.delete_many({"bug_id": bug["id"]})


def test_critical_bug_escalates_and_admin_resolves():
    """Verify critical bugs escalate immediately and Admin Desk can list, reply, and resolve."""
    res = client.post(
        "/api/bugs/report",
        json={
            "title": "Split Cascade checkout throws 500 error",
            "app_name": "SyncMavens",
            "context_tab": "sync-waterfall",
            "severity": "critical",
            "user_input": "Submitted 50/50 split waterfall",
            "expected_output": "Saved split sheet PDF",
            "actual_output": "500 Internal Server Error",
            "reporter_name": "Sync Supervisor",
            "reporter_email": "bugtester_admin@tunemavens.test",
        },
    )
    assert res.status_code == 201, res.text
    bug = res.json()["bug"]
    assert bug["status"] == "escalated_to_admin"

    # Override admin auth for admin endpoints
    app.dependency_overrides[get_admin_user] = lambda: {
        "id": "admin-test-1",
        "email": "admin@tunemavens.com",
        "name": "Master Admin",
        "role": "admin",
        "is_admin": True,
    }
    try:
        admin_list = client.get("/api/bugs/admin?status=escalated_to_admin")
        assert admin_list.status_code == 200, admin_list.text
        assert any(b["id"] == bug["id"] for b in admin_list.json()["bugs"])

        reply = client.post(
            f"/api/bugs/{bug['id']}/reply",
            json={"message": "We identified the waterfall rounding bug and deployed a hotfix.", "sender_role": "admin"},
        )
        assert reply.status_code == 200
        assert len(reply.json()["bug"]["thread"]) >= 3

        resolved = client.patch(
            f"/api/bugs/{bug['id']}/status",
            json={"status": "resolved", "resolution_note": "Hotfix v1.2 deployed and verified."},
        )
        assert resolved.status_code == 200, resolved.text
        assert resolved.json()["bug"]["status"] == "resolved"
        assert resolved.json()["bug"]["resolution_note"] == "Hotfix v1.2 deployed and verified."
    finally:
        app.dependency_overrides.pop(get_admin_user, None)
        db.bug_reports.delete_one({"id": bug["id"]})
        db.communications.delete_many({"metadata.bug_id": bug["id"]})
        db.notifications.delete_many({"bug_id": bug["id"]})
