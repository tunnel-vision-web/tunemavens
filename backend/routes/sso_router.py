"""SSO Router for OIDC/PKCE cross-portal authentication.

Handles OIDC-like authorization and token exchange endpoints for
tunemavens.com, tunestream.co, and syncmavens.com clients.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import secrets
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, EmailStr

from auth import create_access_token, get_current_user
from config import db
from models import UserPublic

router = APIRouter(prefix="/api/sso", tags=["sso"])

import base64
import hashlib

# Allowed clients registry mapping to domain eTLD+1 configurations
ALLOWED_CLIENTS: Dict[str, Dict] = {
    "intermaven": {
        "client_id": "intermaven",
        "name": "Intermaven Parent Platform",
        "redirect_uris": [
            "http://localhost:3005/callback",
            "http://127.0.0.1:3005/callback",
            "http://localhost:3000/callback",
            "https://intermaven.io/callback",
            "https://www.intermaven.io/callback",
        ],
    },
    "tunemavens": {
        "client_id": "tunemavens",
        "name": "TuneMavens Marketplace Hub",
        "redirect_uris": [
            "http://localhost:3000/callback",
            "https://tunemavens.com/callback",
            "https://www.tunemavens.com/callback",
        ],
    },
    "tunestream": {
        "client_id": "tunestream",
        "name": "TuneStream Lossless Player",
        "redirect_uris": [
            "http://localhost:3001/callback",
            "https://tunestream.co/callback",
        ],
    },
    "syncmavens": {
        "client_id": "syncmavens",
        "name": "SyncMavens Sync Licensing Hub",
        "redirect_uris": [
            "http://localhost:3002/callback",
            "https://syncmavens.com/callback",
        ],
    },
}

# Temporary in-memory store for authorization codes
_auth_codes_store: Dict[str, Dict] = {}


class TokenExchangeRequest(BaseModel):
    grant_type: str
    client_id: str
    code: str
    redirect_uri: str
    code_verifier: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "Bearer"
    expires_in: int = 10080 * 60


def _verify_pkce_challenge(code_verifier: str, code_challenge: str, method: str) -> bool:
    if method == "plain":
        return code_verifier == code_challenge
    elif method == "S256":
        digest = hashlib.sha256(code_verifier.encode("utf-8")).digest()
        calculated_challenge = base64.urlsafe_b64encode(digest).decode("utf-8").rstrip("=")
        return calculated_challenge == code_challenge.rstrip("=")
    return False


@router.get("/clients")
def get_sso_clients():
    """Returns registered ecosystem OIDC/PKCE clients."""
    return {"clients": list(ALLOWED_CLIENTS.values())}


@router.get("/authorize")
def authorize(
    client_id: str = Query(...),
    redirect_uri: str = Query(...),
    response_type: str = Query("code"),
    scope: str = Query("openid profile email"),
    code_challenge: Optional[str] = Query(None),
    code_challenge_method: Optional[str] = Query("S256"),
    current_user: dict = Depends(get_current_user),
):
    """OIDC Authorization Code endpoint.

    Validates client registration and issues an authorization code
    for authenticated users.
    """
    client = ALLOWED_CLIENTS.get(client_id)
    if not client:
        raise HTTPException(status_code=400, detail="Invalid client_id")

    if redirect_uri not in client["redirect_uris"]:
        raise HTTPException(status_code=400, detail="Invalid redirect_uri")

    if response_type != "code":
        raise HTTPException(status_code=400, detail="Unsupported response_type")

    # Generate authorization code valid for 5 minutes
    auth_code = f"code_{secrets.token_urlsafe(32)}"
    _auth_codes_store[auth_code] = {
        "user_id": str(current_user["_id"]),
        "client_id": client_id,
        "code_challenge": code_challenge,
        "code_challenge_method": code_challenge_method or "S256",
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=5),
    }

    return {"code": auth_code, "redirect_uri": redirect_uri}


@router.post("/token", response_model=TokenResponse)
def token_exchange(payload: TokenExchangeRequest):
    """OIDC Token exchange endpoint.

    Exchanges authorization code for a standard JWT access token.
    """
    if payload.grant_type != "authorization_code":
        raise HTTPException(status_code=400, detail="Unsupported grant_type")

    code_data = _auth_codes_store.get(payload.code)
    if not code_data:
        raise HTTPException(status_code=400, detail="Invalid or expired authorization code")

    # Check expiration
    if datetime.now(timezone.utc) > code_data["expires_at"]:
        _auth_codes_store.pop(payload.code, None)
        raise HTTPException(status_code=400, detail="Authorization code expired")

    # Validate client constraints
    if code_data["client_id"] != payload.client_id:
        raise HTTPException(status_code=400, detail="Client mismatch")

    # PKCE verification if challenge was provided during /authorize
    expected_challenge = code_data.get("code_challenge")
    if expected_challenge:
        if not payload.code_verifier:
            raise HTTPException(status_code=400, detail="PKCE code_verifier is required")
        method = code_data.get("code_challenge_method", "S256")
        if not _verify_pkce_challenge(payload.code_verifier, expected_challenge, method):
            raise HTTPException(status_code=400, detail="PKCE code_verifier verification failed")

    # Remove code to prevent reuse
    _auth_codes_store.pop(payload.code, None)

    # Validate user exists
    from bson import ObjectId
    user = db.users.find_one({"_id": ObjectId(code_data["user_id"])})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Mint JWT access token
    access_token = create_access_token(sub=str(user["_id"]))
    return TokenResponse(access_token=access_token)



class SwitchRoleRequest(BaseModel):
    role: str


@router.get("/userinfo")
def get_userinfo(current_user: dict = Depends(get_current_user)):
    """OIDC UserInfo endpoint returning canonical user profile across all apps."""
    return {
        "sub": str(current_user["_id"]),
        "id": str(current_user["_id"]),
        "name": current_user.get("name"),
        "email": current_user.get("email"),
        "role": current_user.get("role", "creator"),
        "roles": current_user.get("roles", ["creator"]),
        "credits": current_user.get("credits", 0),
        "country": current_user.get("country", "KE"),
        "brand_name": current_user.get("brand_name"),
        "apps": current_user.get("apps", []),
    }


@router.post("/switch-role")
def switch_active_role(payload: SwitchRoleRequest, current_user: dict = Depends(get_current_user)):
    """Switches active session role.

    - Admins have sole ability to switch to any valid role.
    - Non-admin users can ONLY switch among roles they have already onboarded for.
    """
    from routes.auth_router import normalize_role

    raw_role = (payload.role or "").lower().strip()
    target_role = normalize_role(raw_role) if raw_role != "admin" else "admin"

    valid_canonical = {
        "creator", "label", "dj", "media_house", "supervisor",
        "consumer", "corporate", "admin", "podcaster", "vc",
        "investor", "affiliate", "producer", "studio", "manager", "exec",
    }
    if target_role not in valid_canonical:
        raise HTTPException(status_code=400, detail=f"Invalid persona role '{payload.role}'")

    admin_roles_set = {"super_admin", "admin", "support", "finance"}
    raw_roles = list(current_user.get("roles") or [current_user.get("role", "creator")])
    is_admin = bool(
        current_user.get("is_admin")
        or str(current_user.get("role", "")).lower() in ("admin", "super_admin")
        or str(current_user.get("admin_role", "")).lower() in admin_roles_set
        or any(str(r).lower() in ("admin", "super_admin") for r in raw_roles)
    )

    # Deduplicate normalized roles while preserving order
    allowed_roles: List[str] = []
    for r in raw_roles:
        nr = "admin" if str(r).lower().strip() == "admin" else normalize_role(str(r))
        if nr not in allowed_roles:
            allowed_roles.append(nr)

    if is_admin:
        if "admin" not in allowed_roles:
            allowed_roles.append("admin")
        update_fields = {"role": target_role, "roles": allowed_roles, "is_admin": True}
    else:
        if current_user.get("onboarding_completed") is False:
            raise HTTPException(
                status_code=403,
                detail="Complete onboarding before switching personas.",
            )
        if len(allowed_roles) <= 1:
            raise HTTPException(
                status_code=403,
                detail="Role switching is only available once you have onboarded to more than one persona.",
            )
        if target_role == "admin":
            raise HTTPException(
                status_code=403,
                detail="Only administrators can switch to the admin role.",
            )
        if target_role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail=f"You have not onboarded for the '{target_role}' role.",
            )
        update_fields = {"role": target_role, "roles": allowed_roles}

    db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": update_fields},
    )
    current_user["role"] = target_role
    current_user["roles"] = allowed_roles

    refreshed_token = create_access_token(sub=str(current_user["_id"]))
    return {
        "ok": True,
        "active_role": target_role,
        "roles": allowed_roles,
        "is_admin": is_admin,
        "role_switcher_enabled": is_admin or len(allowed_roles) > 1,
        "access_token": refreshed_token,
    }
