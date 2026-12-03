"""Admin RBAC, User Serialization, Audit Logging & System Settings Utilities for TuneMavens."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import Depends, HTTPException

from auth import (
    create_access_token,
    get_current_user,
    get_optional_user,
    hash_password,
    verify_password,
)
from config import db

ADMIN_ROLES = {"super_admin", "admin", "support", "finance"}
SYSTEM_ADMIN_ROLES = {"super_admin", "admin"}

ROLE_TO_PORTAL = {
    "creator": "artists",
    "artist": "artists",
    "dj": "djs",
    "label": "labels",
    "supervisor": "producers",
    "studio": "producers",
    "producer": "producers",
    "admin": "global",
}


def get_admin_user(current_user: dict = Depends(get_current_user)) -> dict:
    """Enforce System Admin-Only Access Control (is_admin=True or role/admin_role in SYSTEM_ADMIN_ROLES)."""
    is_admin_flag = bool(current_user.get("is_admin"))
    admin_role = (current_user.get("admin_role") or "").lower()
    user_role = (current_user.get("role") or "").lower()
    roles_arr = [str(r).lower() for r in (current_user.get("roles") or [])]
    if (
        is_admin_flag
        or admin_role in SYSTEM_ADMIN_ROLES
        or user_role in SYSTEM_ADMIN_ROLES
        or any(r in SYSTEM_ADMIN_ROLES for r in roles_arr)
    ):
        return current_user
    raise HTTPException(status_code=403, detail="System Admin access required")


require_admin = get_admin_user


def _split_name(user: dict) -> tuple[str, str, str]:
    fn = (user.get("first_name") or "").strip()
    ln = (user.get("last_name") or "").strip()
    full = (user.get("name") or "").strip()
    if not fn and full:
        parts = full.split(None, 1)
        fn = parts[0] if parts else ""
        ln = parts[1] if len(parts) > 1 else ""
    if not full:
        full = f"{fn} {ln}".strip() or (user.get("username") or user.get("email") or "User")
    return fn, ln, full


def serialize_user(user: dict) -> dict:
    """Serialize MongoDB user record with full RBAC & TuneMavens + Intermaven field parity."""
    fn, ln, full_name = _split_name(user)
    role = user.get("role") or user.get("persona") or "creator"
    raw_portal = user.get("portal") or ROLE_TO_PORTAL.get(str(role).lower(), "artists")
    admin_role = user.get("admin_role") or ""
    is_admin = bool(
        user.get("is_admin", False)
        or str(role).lower() in SYSTEM_ADMIN_ROLES
        or str(admin_role).lower() in SYSTEM_ADMIN_ROLES
        or any(str(r).lower() in SYSTEM_ADMIN_ROLES for r in (user.get("roles") or []))
    )
    created_raw = user.get("created_at")
    if isinstance(created_raw, datetime):
        created_str = created_raw.isoformat()
    elif created_raw is not None:
        created_str = str(created_raw)
    else:
        created_str = datetime.now(timezone.utc).isoformat()

    brand_or_stage = (
        user.get("brand_name")
        or user.get("artist_name")
        or user.get("stage_name")
        or user.get("brandName")
        or ""
    )

    return {
        "id": str(user["_id"]),
        "email": user.get("email", ""),
        "name": full_name,
        "first_name": fn,
        "last_name": ln,
        "phone": user.get("phone", "") or "",
        "plan": user.get("plan", "starter") or "starter",
        "credits": int(user.get("credits", 0) or 0),
        "apps": user.get("apps") or [],
        "portal": raw_portal,
        "brand_name": brand_or_stage,
        "artist_name": user.get("artist_name") or user.get("stage_name") or brand_or_stage,
        "stage_name": user.get("stage_name") or user.get("artist_name") or brand_or_stage,
        "bio": user.get("bio") or "",
        "avatar": user.get("avatar") or "",
        "country": user.get("country") or "KE",
        "preferred_channel": user.get("preferred_channel") or "email",
        "admin_role": admin_role,
        "is_admin": is_admin,
        "persona": user.get("persona") or role,
        "secondary_personas": user.get("secondary_personas") or [],
        "role": role,
        "roles": user.get("roles") or [role],
        "suspended": bool(user.get("suspended", False)),
        "created_at": created_str,
    }


def log_audit(
    admin_id: Any,
    admin_name: str,
    action: str,
    target_user_id: Any = None,
    target_user_name: str = "",
    details: Optional[dict] = None,
) -> None:
    """Append an immutable audit log record to db.audit_log."""
    if db is None:
        return
    db.audit_log.insert_one(
        {
            "admin_id": str(admin_id),
            "admin_name": admin_name or "Admin",
            "action": action,
            "target_user_id": str(target_user_id) if target_user_id else None,
            "target_user_name": target_user_name or "",
            "details": details or {},
            "created_at": datetime.now(timezone.utc),
        }
    )


def get_system_settings() -> dict:
    if db is None:
        return {}
    settings = db.system_settings.find_one({"key": "global"})
    return settings or {}


def get_plan_credits(plan: str) -> int:
    settings = get_system_settings()
    p = (plan or "free").lower()
    if p in ("artist", "creator", "professional"):
        return int(settings.get("creator_credits", 600))
    if p in ("label", "pro", "business", "enterprise"):
        return int(settings.get("pro_credits", 2500))
    return int(settings.get("free_credits", 150))
