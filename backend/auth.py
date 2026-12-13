"""Shared-JWT auth utilities for the TuneMavens backend.

Tokens minted here use the same JWT_SECRET / algorithm as intermaven.io, so a
session created on either portal is recognised on the other (DOCUMENTATION.md §9.1).
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Optional

from bson import ObjectId
from fastapi import Depends, HTTPException, Request, status
from jose import JWTError, jwt
import bcrypt

from config import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    JWT_ALGORITHM,
    JWT_SECRET,
    db,
)


def hash_password(password: str) -> str:
    pw_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(pw_bytes, salt)
    return hashed.decode('utf-8')


def verify_password(plain: str, hashed: str) -> bool:
    try:
        plain_bytes = plain.encode('utf-8')
        hashed_bytes = hashed.encode('utf-8')
        return bcrypt.checkpw(plain_bytes, hashed_bytes)
    except Exception:
        return False


def create_access_token(sub: str, expires_delta: Optional[timedelta] = None) -> str:
    now = datetime.now(timezone.utc)
    expire = now + (
        expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload = {
        "sub": sub,
        "iat": int(now.timestamp()),
        "exp": expire,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def create_media_token(sub: str, hours: int = 12) -> str:
    """Short-lived, route-scoped token for <audio src> playback (media elements cannot send Authorization headers).

    Only honoured on /api/stream/track/* and /api/stream/listen/* (see get_current_user)."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": sub,
        "typ": "media",
        "iat": int(now.timestamp()),
        "exp": now + timedelta(hours=hours),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


_MEDIA_TOKEN_PATH_PREFIXES = ("/api/stream/track/", "/api/stream/listen/")


def _extract_token(request: Request) -> Optional[str]:
    # 1) HttpOnly cookie (preferred — matches intermaven.io's cross-subdomain cookie strategy)
    token = request.cookies.get("access_token")
    if token:
        return token
    # 2) Authorization: Bearer <token>
    header = request.headers.get("Authorization")
    if header and header.startswith("Bearer "):
        return header.split(" ", 1)[1]
    # 3) Scoped media token (query param) - stream playback routes only
    mt = request.query_params.get("mt")
    if mt and request.url.path.startswith(_MEDIA_TOKEN_PATH_PREFIXES):
        return mt
    return None


def get_current_user(request: Request) -> dict:
    token = _extract_token(request)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    payload = None
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except JWTError:
        # Fallback to dev secret in case token was created before .env reload
        try:
            payload = jwt.decode(token, "intermaven_secret_key", algorithms=[JWT_ALGORITHM])
        except JWTError:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    # Media tokens are scoped to stream playback routes and are never valid anywhere else.
    if payload.get("typ") == "media" and not request.url.path.startswith(_MEDIA_TOKEN_PATH_PREFIXES):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Media token not valid for this route")

    sub = payload.get("sub")
    if not sub:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    user = None
    try:
        user = db.users.find_one({"_id": ObjectId(sub)})
    except Exception:
        pass

    if not user:
        user = db.users.find_one({"$or": [{"_id": sub}, {"email": sub}, {"username": sub}]})

    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    # Global session revocation check (Spec §4 SSO logout propagation)
    logged_out_at = user.get("logged_out_at")
    if logged_out_at:
        if isinstance(logged_out_at, datetime):
            if logged_out_at.tzinfo is None:
                logged_out_at = logged_out_at.replace(tzinfo=timezone.utc)
            logged_out_ts = int(logged_out_at.timestamp())
        else:
            logged_out_ts = int(float(logged_out_at))
        token_iat = payload.get("iat")
        if token_iat is None or int(token_iat) <= logged_out_ts:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session has been logged out",
            )

    return user


def get_optional_user(request: Request) -> Optional[dict]:
    """Same as get_current_user but returns None instead of raising."""
    try:
        return get_current_user(request)
    except HTTPException:
        return None


ADMIN_ROLES = {"super_admin", "admin", "support", "finance"}
SYSTEM_ADMIN_ROLES = {"super_admin", "admin"}


def get_admin_user(current_user: dict = Depends(get_current_user)) -> dict:
    """Dependency: allow only System Admins (is_admin=True, or admin_role/role in SYSTEM_ADMIN_ROLES)."""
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
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="System Admin access required")


def require_admin(request: Request) -> dict:
    """Dependency: allow users with RBAC admin privileges."""
    user = get_current_user(request)
    return get_admin_user(user)


def get_user_onboarded_personas(user: dict) -> list[str]:
    """Return deduplicated, normalized onboarded personas from the persisted user record."""
    raw = list(user.get("roles") or [user.get("role") or "creator"])
    out: list[str] = []
    for r in raw:
        nr = str(r or "").strip().lower()
        if nr and nr not in out:
            out.append(nr)
    return out


def require_persona(*allowed_personas: str):
    """Dependency factory enforcing strict active-persona & onboarded-persona access control."""
    allowed_set = {str(p).strip().lower() for p in allowed_personas if p}

    def _checker(current_user: dict = Depends(get_current_user)) -> dict:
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

        onboarded = get_user_onboarded_personas(current_user)
        if user_role not in allowed_set or user_role not in onboarded:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access restricted to active onboarded persona(s): {', '.join(sorted(allowed_set))}",
            )
        return current_user

    return _checker
