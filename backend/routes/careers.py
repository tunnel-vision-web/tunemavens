"""Careers, Resume Parsing & Hiring ATS Router for TuneMavens."""
from __future__ import annotations

import base64
import hashlib
import json
import os
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Response, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from config import db
from services.resume_parser import parse_resume_intelligently
from utils import get_admin_user, log_audit

router = APIRouter(tags=["Careers & Hiring"])

ALLOWED_RESUME_EXTENSIONS = {".pdf", ".doc", ".docx"}
MAX_RESUME_BYTES = 10 * 1024 * 1024  # 10 MB
VALID_APPLICATION_STATUSES = {"new", "reviewing", "shortlisted", "interview", "offered", "rejected"}

RESUMES_DIR = Path(__file__).resolve().parent.parent / "uploads" / "resumes"
RESUMES_DIR.mkdir(parents=True, exist_ok=True)

DEFAULT_CAREER_POSITIONS: List[Dict[str, Any]] = [
    {
        "id": "pos-senior-fullstack-eng",
        "title": "Senior Full-Stack Engineer (Music Tech & Payments)",
        "dept": "Engineering",
        "location": "Nairobi / Remote",
        "location_type": "Remote",
        "type": "Full-time",
        "level": "Senior",
        "comp": "$75k – $110k + Equity",
        "tags": ["React", "FastAPI", "Python", "MongoDB", "M-Pesa", "Stripe"],
        "desc": "Architect high-throughput royalty ledgers, real-time creator dashboards, and multi-currency payout rails powering TuneMavens across Africa and global markets.",
        "responsibilities": [
            "Design and ship resilient FastAPI microservices and React 19 interfaces.",
            "Build automated royalty split-cascade ledgers with idempotent webhook processing.",
            "Optimize MongoDB aggregations and audio streaming delivery latency.",
        ],
        "requirements": [
            "4+ years building production web applications with Python and React.",
            "Experience with distributed payments, ledger accounting, or fintech APIs.",
            "Strong testing discipline with Pytest and modern CI/CD pipelines.",
        ],
        "is_active": True,
    },
    {
        "id": "pos-ai-audio-ml-eng",
        "title": "AI Audio & Mastering ML Engineer",
        "dept": "AI & Research",
        "location": "Remote (Global)",
        "location_type": "Remote",
        "type": "Full-time",
        "level": "Senior",
        "comp": "$90k – $135k + Equity",
        "tags": ["Python", "PyTorch", "DSP", "FFmpeg", "MIR", "LLM"],
        "desc": "Advance our automated mastering engine, stem separation pipeline, and sync-brief semantic audio matching models.",
        "responsibilities": [
            "Train and quantize neural audio mastering and loudness-normalization models.",
            "Build acoustic fingerprinting and mood/tempo vector search for Sync Marketplace.",
            "Collaborate with backend teams to deploy low-latency GPU inference workers.",
        ],
        "requirements": [
            "3+ years in audio DSP, music information retrieval (MIR), or PyTorch ML.",
            "Deep familiarity with FFmpeg, LUFS/true-peak standards, and spectral analysis.",
            "Track record shipping ML pipelines into production.",
        ],
        "is_active": True,
    },
    {
        "id": "pos-product-designer",
        "title": "Staff Product Designer (Creator OS)",
        "dept": "Design",
        "location": "Nairobi / Hybrid",
        "location_type": "Hybrid",
        "type": "Full-time",
        "level": "Staff",
        "comp": "$65k – $95k + Equity",
        "tags": ["Figma", "Design Systems", "UI/UX", "Audio UI", "Prototyping"],
        "desc": "Craft crisp, high-density interfaces for artists, DJs, labels, and sync supervisors — from waveform editors to split-sheet wizards.",
        "responsibilities": [
            "Own the TuneMavens 3px tech-forward design system across web and mobile.",
            "Partner directly with engineering on interactive canvas and audio player UX.",
            "Run usability sessions with independent creators and label A&R teams.",
        ],
        "requirements": [
            "5+ years designing complex SaaS, fintech, or creative-tool workflows.",
            "Mastery of Figma variables, component tokens, and responsive grid systems.",
        ],
        "is_active": True,
    },
    {
        "id": "pos-platform-pm",
        "title": "Lead Product Manager — Distribution & Publishing",
        "dept": "Product",
        "location": "London / Remote",
        "location_type": "Remote",
        "type": "Full-time",
        "level": "Lead",
        "comp": "$85k – $120k + Equity",
        "tags": ["DDEX", "CWR", "Product Management", "Royalty Accounting", "Agile"],
        "desc": "Drive the roadmap for global DSP delivery (DDEX ERN), publishing administration (CWR/ISWC), and transparent creator analytics.",
        "responsibilities": [
            "Own release-delivery SLAs, metadata validation, and DSP partner integrations.",
            "Define monetization and credit-tier experiments across 9 creator personas.",
        ],
        "requirements": [
            "4+ years in music distribution, rights management, or creator-economy PM.",
            "Fluency in DDEX, ISRC/ISWC standards, and multi-party royalty splits.",
        ],
        "is_active": True,
    },
    {
        "id": "pos-devrel-advocate",
        "title": "Developer & Ecosystem Relations Engineer",
        "dept": "Developer Relations",
        "location": "Remote (EMEA / Americas)",
        "location_type": "Remote",
        "type": "Full-time",
        "level": "Mid-Senior",
        "comp": "$65k – $90k + Equity",
        "tags": ["REST", "TypeScript", "Python", "Docs", "SDKs", "Community"],
        "desc": "Empower third-party labels, media houses, and app builders integrating with TuneMavens APIs, webhooks, and Mother-CMS.",
        "responsibilities": [
            "Author interactive API guides, reference SDKs, and sample integrations.",
            "Host developer workshops, hackathons, and technical office hours.",
        ],
        "requirements": [
            "2+ years in Developer Relations, Solutions Engineering, or API product work.",
            "Strong technical writing and live-coding presentation skills.",
        ],
        "is_active": True,
    },
    {
        "id": "pos-backend-intern",
        "title": "Backend & Audio Pipeline Engineering Intern",
        "dept": "Engineering",
        "location": "Nairobi / Hybrid",
        "location_type": "Hybrid",
        "type": "Internship",
        "level": "Intern",
        "comp": "$1,500 / mo Stipend",
        "tags": ["Python", "FastAPI", "MongoDB", "FFmpeg", "Pytest"],
        "desc": "Join our core platform team for a 12-week paid engineering internship building automated ingestion, metadata QA, and analytics tools.",
        "responsibilities": [
            "Ship production FastAPI endpoints and automated Pytest integration suites.",
            "Assist with audio transcoding workers and S3/R2 storage pipelines.",
        ],
        "requirements": [
            "Currently pursuing or recently completed CS/Engineering or equivalent portfolio.",
            "Hands-on familiarity with Python and Git.",
        ],
        "is_active": True,
    },
]


def _seed_positions_if_empty() -> None:
    if db is None:
        return
    if db.career_positions.count_documents({}) == 0:
        now = datetime.now(timezone.utc).isoformat()
        docs = [{**pos, "created_at": now, "updated_at": now} for pos in DEFAULT_CAREER_POSITIONS]
        db.career_positions.insert_many(docs)


def _clean_doc(doc: Dict[str, Any]) -> Dict[str, Any]:
    out = dict(doc)
    out.pop("_id", None)
    out.pop("resume_content_b64", None)
    return out


def _sanitize_filename(filename: str) -> str:
    base = Path(filename or "resume.pdf").name
    cleaned = re.sub(r"[^a-zA-Z0-9._\-]", "_", base)
    return cleaned[:100] or "resume.pdf"


def _validate_resume_upload(filename: Optional[str], content: bytes) -> str:
    ext = Path(filename or "").suffix.lower()
    if ext not in ALLOWED_RESUME_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported resume format '{ext or 'unknown'}'. Allowed: PDF, DOC, DOCX.",
        )
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded resume file is empty.")
    if len(content) > MAX_RESUME_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Resume file exceeds maximum allowed size of 10 MB.",
        )
    return ext


# ── Public Endpoints ──────────────────────────────────────────────────────────

@router.get("/api/careers/positions")
def list_public_positions(
    search: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    location_type: Optional[str] = Query(None),
    employment_type: Optional[str] = Query(None),
):
    _seed_positions_if_empty()
    query: Dict[str, Any] = {"is_active": True}
    if department and department.lower() != "all":
        query["dept"] = {"$regex": f"^{re.escape(department.strip())}$", "$options": "i"}
    if location_type and location_type.lower() != "all":
        query["location_type"] = {"$regex": re.escape(location_type.strip()), "$options": "i"}
    if employment_type and employment_type.lower() != "all":
        query["type"] = {"$regex": re.escape(employment_type.strip()), "$options": "i"}

    docs = [_clean_doc(d) for d in db.career_positions.find(query)]
    if search and search.strip():
        q = search.strip().lower()
        docs = [
            d for d in docs
            if q in (d.get("title") or "").lower()
            or q in (d.get("dept") or "").lower()
            or q in (d.get("location") or "").lower()
            or q in (d.get("desc") or "").lower()
            or any(q in str(t).lower() for t in (d.get("tags") or []))
            or any(q in str(r).lower() for r in (d.get("requirements") or []))
        ]
    return {"positions": docs, "total": len(docs)}


@router.get("/api/careers/positions/{position_id}")
def get_public_position(position_id: str):
    _seed_positions_if_empty()
    doc = db.career_positions.find_one({"id": position_id, "is_active": True})
    if not doc:
        raise HTTPException(status_code=404, detail="Position not found")
    return _clean_doc(doc)


@router.post("/api/careers/parse-resume")
async def parse_resume_endpoint(resume: UploadFile = File(...)):
    content = await resume.read()
    _validate_resume_upload(resume.filename, content)
    parsed = parse_resume_intelligently(content, resume.filename or "resume.pdf")
    return {
        "success": True,
        "filename": resume.filename,
        "size": len(content),
        "parsed": parsed,
    }


@router.post("/api/careers/apply")
async def submit_career_application(
    position_id: str = Form(...),
    position_title: str = Form(""),
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(""),
    location: str = Form(""),
    years_experience: str = Form(""),
    linkedin_url: str = Form(""),
    portfolio_url: str = Form(""),
    cover_letter: str = Form(""),
    education: str = Form(""),
    skills_json: str = Form("[]"),
    employment_history_json: str = Form("[]"),
    resume: UploadFile = File(...),
):
    content = await resume.read()
    _validate_resume_upload(resume.filename, content)

    if not full_name.strip() or not email.strip():
        raise HTTPException(status_code=400, detail="Full name and email are required.")

    try:
        skills = json.loads(skills_json) if skills_json else []
        if not isinstance(skills, list):
            skills = []
    except Exception:
        skills = [s.strip() for s in skills_json.split(",") if s.strip()]

    try:
        employment_history = json.loads(employment_history_json) if employment_history_json else []
        if not isinstance(employment_history, list):
            employment_history = []
    except Exception:
        employment_history = []

    app_id = f"APP-{uuid.uuid4().hex[:8].upper()}"
    safe_name = _sanitize_filename(resume.filename or "resume.pdf")
    storage_name = f"{app_id}_{safe_name}"
    storage_path = RESUMES_DIR / storage_name
    storage_path.write_bytes(content)

    resume_sha256 = hashlib.sha256(content).hexdigest()
    now_iso = datetime.now(timezone.utc).isoformat()

    resolved_title = position_title.strip()
    if not resolved_title and db is not None:
        pos_doc = db.career_positions.find_one({"id": position_id})
        if pos_doc:
            resolved_title = pos_doc.get("title", "")

    application_doc: Dict[str, Any] = {
        "id": app_id,
        "position_id": position_id,
        "position_title": resolved_title or position_id,
        "full_name": full_name.strip(),
        "email": email.strip().lower(),
        "phone": phone.strip(),
        "location": location.strip(),
        "years_experience": years_experience.strip(),
        "linkedin_url": linkedin_url.strip(),
        "portfolio_url": portfolio_url.strip(),
        "cover_letter": cover_letter.strip(),
        "education": education.strip(),
        "skills": skills,
        "employment_history": employment_history,
        "resume_filename": safe_name,
        "resume_storage_name": storage_name,
        "resume_size": len(content),
        "resume_sha256": resume_sha256,
        "status": "new",
        "admin_notes": "",
        "created_at": now_iso,
        "updated_at": now_iso,
    }

    db_doc = dict(application_doc)
    db_doc["resume_content_b64"] = base64.b64encode(content).decode("ascii")
    db.career_applications.insert_one(db_doc)
    return {
        "success": True,
        "application": application_doc,
        "message": f"Application {app_id} submitted successfully.",
    }


@router.get("/api/careers/applications/{application_id}/status")
def check_application_status(
    application_id: str,
    email: str = Query(..., description="Applicant email address used during submission"),
):
    doc = db.career_applications.find_one({"id": application_id.strip().upper()})
    if not doc or (doc.get("email") or "").lower() != email.strip().lower():
        raise HTTPException(status_code=404, detail="Application not found for the provided reference ID and email.")
    return {
        "id": doc["id"],
        "position_id": doc.get("position_id"),
        "position_title": doc.get("position_title"),
        "full_name": doc.get("full_name"),
        "status": doc.get("status", "new"),
        "created_at": doc.get("created_at"),
        "updated_at": doc.get("updated_at"),
    }


# ── Admin Endpoints (System Admin Only) ───────────────────────────────────────

class ApplicationUpdatePayload(BaseModel):
    status: Optional[str] = None
    admin_notes: Optional[str] = None


class PositionCreatePayload(BaseModel):
    id: Optional[str] = None
    title: str = Field(..., min_length=2)
    dept: str = Field(..., min_length=2)
    location: str = "Remote"
    location_type: str = "Remote"
    type: str = "Full-time"
    level: str = "Mid-Senior"
    comp: str = ""
    tags: List[str] = Field(default_factory=list)
    desc: str = ""
    responsibilities: List[str] = Field(default_factory=list)
    requirements: List[str] = Field(default_factory=list)
    is_active: bool = True


class PositionUpdatePayload(BaseModel):
    is_active: Optional[bool] = None
    title: Optional[str] = None
    dept: Optional[str] = None
    location: Optional[str] = None
    location_type: Optional[str] = None
    type: Optional[str] = None
    level: Optional[str] = None
    comp: Optional[str] = None
    desc: Optional[str] = None
    tags: Optional[List[str]] = None


@router.get("/api/admin/careers/applications")
def admin_list_applications(
    status: Optional[str] = Query(None),
    position_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    admin: dict = Depends(get_admin_user),
):
    query: Dict[str, Any] = {}
    if status and status.lower() != "all":
        query["status"] = status.lower()
    if position_id and position_id.lower() != "all":
        query["position_id"] = position_id

    docs = [_clean_doc(d) for d in db.career_applications.find(query).sort("created_at", -1)]
    if search and search.strip():
        q = search.strip().lower()
        docs = [
            d for d in docs
            if q in (d.get("full_name") or "").lower()
            or q in (d.get("email") or "").lower()
            or q in (d.get("id") or "").lower()
            or q in (d.get("position_title") or "").lower()
            or any(q in str(s).lower() for s in (d.get("skills") or []))
        ]
    return {"applications": docs, "total": len(docs)}


@router.patch("/api/admin/careers/applications/{application_id}")
def admin_update_application(
    application_id: str,
    payload: ApplicationUpdatePayload,
    admin: dict = Depends(get_admin_user),
):
    existing = db.career_applications.find_one({"id": application_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Application not found")

    updates: Dict[str, Any] = {"updated_at": datetime.now(timezone.utc).isoformat()}
    if payload.status is not None:
        normalized_status = payload.status.strip().lower()
        if normalized_status not in VALID_APPLICATION_STATUSES:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status '{payload.status}'. Must be one of: {', '.join(sorted(VALID_APPLICATION_STATUSES))}",
            )
        updates["status"] = normalized_status
    if payload.admin_notes is not None:
        updates["admin_notes"] = payload.admin_notes

    db.career_applications.update_one({"id": application_id}, {"$set": updates})
    updated = _clean_doc(db.career_applications.find_one({"id": application_id}))

    log_audit(
        admin.get("_id", admin.get("id")),
        admin.get("name") or admin.get("email") or "Admin",
        "career_application_update",
        target_user_id=application_id,
        target_user_name=existing.get("full_name", ""),
        details={"status": updates.get("status"), "position_id": existing.get("position_id")},
    )
    return {"success": True, "application": updated}


@router.get("/api/admin/careers/applications/{application_id}/resume")
def admin_download_application_resume(
    application_id: str,
    admin: dict = Depends(get_admin_user),
):
    doc = db.career_applications.find_one({"id": application_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Application not found")

    storage_name = doc.get("resume_storage_name") or ""
    safe_storage_name = Path(storage_name).name  # Path-traversal protection
    download_name = doc.get("resume_filename") or safe_storage_name or f"{application_id}_resume.pdf"

    if safe_storage_name:
        file_path = (RESUMES_DIR / safe_storage_name).resolve()
        if file_path.parent == RESUMES_DIR.resolve() and file_path.is_file():
            return FileResponse(
                path=str(file_path),
                filename=download_name,
                media_type="application/octet-stream",
            )

    b64_content = doc.get("resume_content_b64")
    if b64_content:
        try:
            raw_bytes = base64.b64decode(b64_content)
            return Response(
                content=raw_bytes,
                media_type="application/octet-stream",
                headers={"Content-Disposition": f'attachment; filename="{download_name}"'},
            )
        except Exception:
            pass

    raise HTTPException(status_code=404, detail="Resume file not found on server")


@router.get("/api/admin/careers/positions")
def admin_list_positions(admin: dict = Depends(get_admin_user)):
    _seed_positions_if_empty()
    docs = [_clean_doc(d) for d in db.career_positions.find({})]
    return {"positions": docs, "total": len(docs)}


@router.post("/api/admin/careers/positions")
def admin_create_position(
    payload: PositionCreatePayload,
    admin: dict = Depends(get_admin_user),
):
    _seed_positions_if_empty()
    pos_id = payload.id or f"pos-{uuid.uuid4().hex[:8]}"
    if db.career_positions.find_one({"id": pos_id}):
        raise HTTPException(status_code=409, detail="Position ID already exists")

    now_iso = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": pos_id,
        "title": payload.title.strip(),
        "dept": payload.dept.strip(),
        "location": payload.location.strip(),
        "location_type": payload.location_type.strip(),
        "type": payload.type.strip(),
        "level": payload.level.strip(),
        "comp": payload.comp.strip(),
        "tags": payload.tags,
        "desc": payload.desc.strip(),
        "responsibilities": payload.responsibilities,
        "requirements": payload.requirements,
        "is_active": payload.is_active,
        "created_at": now_iso,
        "updated_at": now_iso,
    }
    db.career_positions.insert_one(dict(doc))
    log_audit(
        admin.get("_id", admin.get("id")),
        admin.get("name") or admin.get("email") or "Admin",
        "career_position_create",
        target_user_id=pos_id,
        target_user_name=doc["title"],
    )
    return {"success": True, "position": doc}


@router.patch("/api/admin/careers/positions/{position_id}")
def admin_update_position(
    position_id: str,
    payload: PositionUpdatePayload,
    admin: dict = Depends(get_admin_user),
):
    _seed_positions_if_empty()
    existing = db.career_positions.find_one({"id": position_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Position not found")

    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    db.career_positions.update_one({"id": position_id}, {"$set": updates})
    updated = _clean_doc(db.career_positions.find_one({"id": position_id}))

    log_audit(
        admin.get("_id", admin.get("id")),
        admin.get("name") or admin.get("email") or "Admin",
        "career_position_update",
        target_user_id=position_id,
        target_user_name=updated.get("title", ""),
        details={"is_active": updated.get("is_active")},
    )
    return {"success": True, "position": updated}
