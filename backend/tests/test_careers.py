"""Tests for Careers API, Resume Parser, Hiring ATS & System Admin-Only Permissions."""
import io
import json
import sys
import zipfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from auth import create_access_token
from server import app

client = TestClient(app)


def _make_docx_bytes(lines):
    buf = io.BytesIO()
    body_xml = "".join(f"<w:p><w:r><w:t>{line}</w:t></w:r></w:p>" for line in lines)
    doc_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        f"<w:body>{body_xml}</w:body></w:document>"
    )
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("word/document.xml", doc_xml)
    return buf.getvalue()


def _auth_header(user_id: str, email: str, role: str, admin_role: str = "", is_admin: bool = False):
    from config import db
    from bson import ObjectId

    oid = ObjectId()
    db.users.delete_many({"email": email})
    db.users.insert_one({
        "_id": oid,
        "email": email,
        "name": f"Test {role}",
        "role": role,
        "admin_role": admin_role,
        "is_admin": is_admin,
        "roles": [role],
    })
    token = create_access_token(str(oid))
    return {"Authorization": f"Bearer {token}"}


def test_public_positions_seed_and_filters():
    resp = client.get("/api/careers/positions")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] >= 5

    first_pos = data["positions"][0]
    first_dept = first_pos["dept"]

    dept_resp = client.get("/api/careers/positions", params={"department": first_dept})
    assert dept_resp.status_code == 200
    assert all(p["dept"] == first_dept for p in dept_resp.json()["positions"])

    intern = client.get("/api/careers/positions", params={"employment_type": "Internship"})
    assert intern.status_code == 200
    assert len(intern.json()["positions"]) >= 1

    single = client.get(f"/api/careers/positions/{first_pos['id']}")
    assert single.status_code == 200
    assert single.json()["id"] == first_pos["id"]

    missing = client.get("/api/careers/positions/does-not-exist")
    assert missing.status_code == 404


def test_parse_resume_docx_and_validation():
    # Invalid extension -> 415
    bad_ext = client.post(
        "/api/careers/parse-resume",
        files={"resume": ("resume.txt", b"hello", "text/plain")},
    )
    assert bad_ext.status_code == 415

    # Empty file -> 400
    empty = client.post(
        "/api/careers/parse-resume",
        files={"resume": ("resume.pdf", b"", "application/pdf")},
    )
    assert empty.status_code == 400

    # Valid DOCX -> extracts name, email, skills, history
    docx_bytes = _make_docx_bytes([
        "Amina Okafor",
        "Nairobi, Kenya | amina.okafor@example.com | +254 712 345 678",
        "https://linkedin.com/in/amina-okafor",
        "5+ years of experience",
        "SKILLS",
        "Python, FastAPI, React, MongoDB, Docker",
        "EMPLOYMENT HISTORY",
        "Senior Engineer at TuneTech | Jan 2022 - Present",
        "Built royalty ledgers and payment webhooks",
        "EDUCATION",
        "BSc Computer Science, University of Nairobi",
    ])
    res = client.post(
        "/api/careers/parse-resume",
        files={
            "resume": (
                "amina_resume.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert res.status_code == 200
    parsed = res.json()["parsed"]
    assert parsed["email"] == "amina.okafor@example.com"
    assert "Python" in parsed["skills"]
    assert "FastAPI" in parsed["skills"]
    assert len(parsed["employment_history"]) >= 1
    assert parsed["employment_history"][0]["role"] == "Senior Engineer"


def test_apply_status_and_system_admin_rbac():
    docx_bytes = _make_docx_bytes(["Kwame Mensah", "kwame@example.com"])
    apply_resp = client.post(
        "/api/careers/apply",
        data={
            "position_id": "pos-senior-fullstack-eng",
            "position_title": "Senior Full-Stack Engineer",
            "full_name": "Kwame Mensah",
            "email": "kwame@example.com",
            "skills_json": json.dumps(["Python", "React"]),
            "employment_history_json": json.dumps([{"role": "Dev", "company": "Acme", "duration": "2021 - 2024", "summary": "Shipped APIs"}]),
        },
        files={
            "resume": (
                "kwame_cv.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert apply_resp.status_code == 200
    app_data = apply_resp.json()["application"]
    app_id = app_data["id"]
    assert app_data["status"] == "new"
    assert len(app_data["resume_sha256"]) == 64

    # Public status check
    st_resp = client.get(f"/api/careers/applications/{app_id}/status", params={"email": "kwame@example.com"})
    assert st_resp.status_code == 200
    assert st_resp.json()["status"] == "new"

    # Support / Finance roles MUST be rejected (403 System Admin access required)
    support_hdr = _auth_header("u-sup", "support_test@tunemavens.com", role="creator", admin_role="support", is_admin=False)
    forbid = client.get("/api/admin/careers/applications", headers=support_hdr)
    assert forbid.status_code == 403
    assert "System Admin" in forbid.json()["detail"]

    finance_hdr = _auth_header("u-fin", "finance_test@tunemavens.com", role="creator", admin_role="finance", is_admin=False)
    forbid_fin = client.get("/api/admin/careers/applications", headers=finance_hdr)
    assert forbid_fin.status_code == 403

    # System Admin succeeds
    admin_hdr = _auth_header("u-adm", "sysadmin_test@tunemavens.com", role="admin", admin_role="super_admin", is_admin=True)
    list_resp = client.get("/api/admin/careers/applications", headers=admin_hdr)
    assert list_resp.status_code == 200
    assert any(a["id"] == app_id for a in list_resp.json()["applications"])

    # Update status
    patch_resp = client.patch(
        f"/api/admin/careers/applications/{app_id}",
        headers=admin_hdr,
        json={"status": "shortlisted", "admin_notes": "Strong FastAPI background"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["application"]["status"] == "shortlisted"

    # Download resume
    dl_resp = client.get(f"/api/admin/careers/applications/{app_id}/resume", headers=admin_hdr)
    assert dl_resp.status_code == 200
    assert dl_resp.content == docx_bytes

    # Toggle position
    positions_list = client.get("/api/admin/careers/positions", headers=admin_hdr).json()["positions"]
    toggle_id = positions_list[0]["id"]
    orig_active = positions_list[0]["is_active"]
    pos_patch = client.patch(
        f"/api/admin/careers/positions/{toggle_id}",
        headers=admin_hdr,
        json={"is_active": not orig_active},
    )
    assert pos_patch.status_code == 200
    assert pos_patch.json()["position"]["is_active"] is (not orig_active)
    # Restore original active state
    client.patch(
        f"/api/admin/careers/positions/{toggle_id}",
        headers=admin_hdr,
        json={"is_active": orig_active},
    )
