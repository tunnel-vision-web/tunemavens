"""Social OAuth & Live Publishing Router (Meta Facebook Pages, Instagram & Threads).

Implements OAuth 2.0 authorization, encrypted token persistence in `db.social_connections`,
Page / Instagram Business / Threads account discovery, live publishing, and engagement
insights for TuneMavens Social AI and Meta App Review compliance.
"""
import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import time
from typing import Any, Dict, List, Optional
from urllib.parse import urlencode

import requests
from cryptography.fernet import Fernet
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse
from pydantic import BaseModel

from auth import JWT_SECRET, get_current_user
from config import db

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/social-oauth", tags=["social-oauth"])

META_GRAPH_VERSION = os.environ.get("META_GRAPH_VERSION", "v21.0").strip() or "v21.0"
META_GRAPH_BASE = f"https://graph.facebook.com/{META_GRAPH_VERSION}"
THREADS_GRAPH_BASE = "https://graph.threads.net/v1.0"

DEFAULT_META_SCOPES = [
    "pages_show_list",
    "pages_read_engagement",
    "pages_manage_posts",
    "instagram_basic",
    "instagram_content_publish",
    "instagram_manage_insights",
]

DEFAULT_THREADS_SCOPES = [
    "threads_basic",
    "threads_content_publish",
]


# ---------------------------------------------------------------------------
# Encryption & Signed State Helpers
# ---------------------------------------------------------------------------

def _get_fernet() -> Fernet:
    """Return a Fernet cipher using OAUTH_TOKEN_ENCRYPTION_KEY or a JWT_SECRET-derived key."""
    raw_key = os.environ.get("OAUTH_TOKEN_ENCRYPTION_KEY", "").strip()
    if raw_key:
        try:
            return Fernet(raw_key.encode("utf-8"))
        except Exception:
            pass
    digest = hashlib.sha256(f"tm_oauth:{JWT_SECRET}".encode("utf-8")).digest()
    derived_key = base64.urlsafe_b64encode(digest)
    return Fernet(derived_key)


def encrypt_token(plaintext: str) -> str:
    if not plaintext:
        return ""
    return _get_fernet().encrypt(plaintext.encode("utf-8")).decode("utf-8")


def decrypt_token(ciphertext: str) -> str:
    if not ciphertext:
        return ""
    return _get_fernet().decrypt(ciphertext.encode("utf-8")).decode("utf-8")


def _sign_state(payload: Dict[str, Any]) -> str:
    body = base64.urlsafe_b64encode(json.dumps(payload, separators=(",", ":")).encode("utf-8")).decode("utf-8").rstrip("=")
    sig = hmac.new(JWT_SECRET.encode("utf-8"), body.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{body}.{sig}"


def _verify_state(state: str) -> Dict[str, Any]:
    if not state or "." not in state:
        raise HTTPException(status_code=400, detail="Invalid OAuth state parameter")
    body, sig = state.split(".", 1)
    expected = hmac.new(JWT_SECRET.encode("utf-8"), body.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, sig):
        raise HTTPException(status_code=400, detail="Invalid OAuth state signature")
    padded = body + "=" * ((4 - len(body) % 4) % 4)
    try:
        data = json.loads(base64.urlsafe_b64decode(padded.encode("utf-8")).decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=400, detail="Malformed OAuth state payload")
    if data.get("exp", 0) < time.time():
        raise HTTPException(status_code=400, detail="OAuth state expired. Please try connecting again.")
    return data


def _public_api_url() -> str:
    return (os.environ.get("PUBLIC_API_URL", "").strip() or "https://api.tunemavens.com").rstrip("/")


def _default_frontend_url() -> str:
    return (os.environ.get("FRONTEND_URL", "").strip() or "https://tunemavens.com").rstrip("/")


def _sanitize_return_url(return_url: Optional[str]) -> str:
    fallback = f"{_default_frontend_url()}/?tab=social-ai"
    if not return_url:
        return fallback
    cleaned = return_url.strip()
    allowed_prefixes = (
        "https://tunemavens.com",
        "https://www.tunemavens.com",
        "https://djs.tunemavens.com",
        "https://labels.tunemavens.com",
        "https://producers.tunemavens.com",
        "https://mediahouses.tunemavens.com",
        "https://tunestream.co",
        "https://syncmavens.com",
        "https://intermaven.io",
        "http://localhost:",
        "http://127.0.0.1:",
    )
    if any(cleaned.startswith(prefix) for prefix in allowed_prefixes):
        return cleaned
    return fallback


def _append_query(url: str, params: Dict[str, str]) -> str:
    sep = "&" if "?" in url else "?"
    return f"{url}{sep}{urlencode(params)}"


def _uid(current_user: dict) -> str:
    return str(current_user.get("user_id") or current_user.get("id") or current_user.get("_id") or "")


def _normalize_provider(platform: str) -> str:
    p = (platform or "").strip().lower()
    if p in ("meta", "facebook", "instagram", "fb", "ig"):
        return "meta"
    if p == "threads":
        return "threads"
    raise HTTPException(status_code=400, detail=f"Unsupported OAuth platform: {platform}")


def _meta_creds() -> tuple[str, str]:
    app_id = os.environ.get("META_APP_ID", "").strip()
    app_secret = os.environ.get("META_APP_SECRET", "").strip()
    return app_id, app_secret


def _threads_creds() -> tuple[str, str]:
    app_id = os.environ.get("THREADS_APP_ID", "").strip() or os.environ.get("META_APP_ID", "").strip()
    app_secret = os.environ.get("THREADS_APP_SECRET", "").strip() or os.environ.get("META_APP_SECRET", "").strip()
    return app_id, app_secret


# ---------------------------------------------------------------------------
# Status & Connection Listing
# ---------------------------------------------------------------------------

@router.get("/status")
def oauth_provider_status():
    """Return OAuth readiness status without exposing secrets."""
    meta_id, meta_secret = _meta_creds()
    threads_id, threads_secret = _threads_creds()
    api_base = _public_api_url()
    return {
        "meta": {
            "configured": bool(meta_id and meta_secret),
            "redirect_uri": f"{api_base}/api/social-oauth/meta/callback",
            "scopes": DEFAULT_META_SCOPES,
            "graph_version": META_GRAPH_VERSION,
        },
        "threads": {
            "configured": bool(threads_id and threads_secret),
            "redirect_uri": f"{api_base}/api/social-oauth/threads/callback",
            "scopes": DEFAULT_THREADS_SCOPES,
        },
    }


@router.get("/connections")
def list_social_connections(current_user: dict = Depends(get_current_user)):
    """List the authenticated user's connected social accounts (tokens redacted)."""
    user_id = _uid(current_user)
    docs = list(
        db.social_connections.find(
            {"user_id": user_id, "status": {"$ne": "deauthorized"}},
            {"_id": 0, "access_token_enc": 0},
        )
    )
    sanitized: List[Dict[str, Any]] = []
    for doc in docs:
        pages = []
        for page in doc.get("pages", []):
            pages.append({
                "id": page.get("id"),
                "name": page.get("name"),
                "category": page.get("category"),
                "instagram_business_account": page.get("instagram_business_account"),
            })
        sanitized.append({
            "provider": doc.get("provider"),
            "provider_user_id": doc.get("provider_user_id"),
            "account_name": doc.get("account_name") or doc.get("username") or "",
            "username": doc.get("username") or "",
            "profile_picture_url": doc.get("profile_picture_url") or "",
            "status": doc.get("status", "active"),
            "scopes": doc.get("scopes", []),
            "pages": pages,
            "ig_accounts": doc.get("ig_accounts", []),
            "connected_at": doc.get("connected_at"),
            "expires_at": doc.get("expires_at"),
        })
    return {"connections": sanitized}


# ---------------------------------------------------------------------------
# OAuth Connect & Callback
# ---------------------------------------------------------------------------

@router.get("/{platform}/connect")
def start_social_oauth(
    platform: str,
    return_url: Optional[str] = Query(default=None),
    redirect: bool = Query(default=False),
    current_user: dict = Depends(get_current_user),
):
    """Generate a signed OAuth authorization URL for Meta (Facebook/Instagram) or Threads."""
    provider = _normalize_provider(platform)
    user_id = _uid(current_user)
    safe_return = _sanitize_return_url(return_url)
    api_base = _public_api_url()

    state = _sign_state({
        "user_id": user_id,
        "provider": provider,
        "return_url": safe_return,
        "nonce": secrets.token_hex(8),
        "exp": int(time.time()) + 600,
    })

    if provider == "meta":
        app_id, app_secret = _meta_creds()
        if not app_id or not app_secret:
            raise HTTPException(
                status_code=503,
                detail="Meta App credentials (META_APP_ID / META_APP_SECRET) are not configured on the backend.",
            )
        redirect_uri = f"{api_base}/api/social-oauth/meta/callback"
        params = {
            "client_id": app_id,
            "redirect_uri": redirect_uri,
            "state": state,
            "scope": ",".join(DEFAULT_META_SCOPES),
            "response_type": "code",
        }
        auth_url = f"https://www.facebook.com/{META_GRAPH_VERSION}/dialog/oauth?{urlencode(params)}"
        scopes = DEFAULT_META_SCOPES
    else:
        app_id, app_secret = _threads_creds()
        if not app_id or not app_secret:
            raise HTTPException(
                status_code=503,
                detail="Threads App credentials (THREADS_APP_ID / THREADS_APP_SECRET) are not configured on the backend.",
            )
        redirect_uri = f"{api_base}/api/social-oauth/threads/callback"
        params = {
            "client_id": app_id,
            "redirect_uri": redirect_uri,
            "state": state,
            "scope": ",".join(DEFAULT_THREADS_SCOPES),
            "response_type": "code",
        }
        auth_url = f"https://threads.net/oauth/authorize?{urlencode(params)}"
        scopes = DEFAULT_THREADS_SCOPES

    if redirect:
        return RedirectResponse(url=auth_url, status_code=302)
    return {
        "provider": provider,
        "auth_url": auth_url,
        "redirect_uri": redirect_uri,
        "scopes": scopes,
    }


@router.get("/{platform}/callback")
def social_oauth_callback(
    platform: str,
    code: Optional[str] = Query(default=None),
    state: Optional[str] = Query(default=None),
    error: Optional[str] = Query(default=None),
    error_description: Optional[str] = Query(default=None),
):
    """Handle OAuth 2.0 callback from Meta or Threads, exchange tokens, and discover Pages/IG."""
    provider = _normalize_provider(platform)
    state_data = _verify_state(state or "")
    return_url = _sanitize_return_url(state_data.get("return_url"))
    user_id = str(state_data.get("user_id") or "")

    if error or not code:
        msg = error_description or error or "Authorization cancelled"
        return RedirectResponse(url=_append_query(return_url, {"oauth_error": msg, "provider": provider}), status_code=302)

    api_base = _public_api_url()

    if provider == "meta":
        app_id, app_secret = _meta_creds()
        if not app_id or not app_secret:
            return RedirectResponse(
                url=_append_query(return_url, {"oauth_error": "Meta credentials not configured", "provider": provider}),
                status_code=302,
            )
        redirect_uri = f"{api_base}/api/social-oauth/meta/callback"
        try:
            # 1. Exchange code for short-lived user token
            tok_res = requests.get(
                f"{META_GRAPH_BASE}/oauth/access_token",
                params={
                    "client_id": app_id,
                    "redirect_uri": redirect_uri,
                    "client_secret": app_secret,
                    "code": code,
                },
                timeout=15,
            )
            tok_data = tok_res.json()
            if tok_res.status_code >= 400 or "access_token" not in tok_data:
                raise RuntimeError(tok_data.get("error", {}).get("message", "Token exchange failed"))

            short_token = tok_data["access_token"]
            expires_in = int(tok_data.get("expires_in", 3600))

            # 2. Upgrade to 60-day long-lived user token
            ll_res = requests.get(
                f"{META_GRAPH_BASE}/oauth/access_token",
                params={
                    "grant_type": "fb_exchange_token",
                    "client_id": app_id,
                    "client_secret": app_secret,
                    "fb_exchange_token": short_token,
                },
                timeout=15,
            )
            ll_data = ll_res.json()
            user_token = ll_data.get("access_token", short_token)
            if "expires_in" in ll_data:
                expires_in = int(ll_data["expires_in"])

            # 3. Fetch Meta user profile
            me_res = requests.get(
                f"{META_GRAPH_BASE}/me",
                params={"fields": "id,name", "access_token": user_token},
                timeout=15,
            )
            me_data = me_res.json()
            meta_user_id = str(me_data.get("id") or "")
            account_name = me_data.get("name") or "Meta Account"

            # 4. Discover managed Facebook Pages & linked Instagram Business Accounts
            pages_res = requests.get(
                f"{META_GRAPH_BASE}/me/accounts",
                params={
                    "fields": "id,name,access_token,category,instagram_business_account{id,username,profile_picture_url}",
                    "access_token": user_token,
                },
                timeout=15,
            )
            pages_raw = pages_res.json().get("data", []) if pages_res.ok else []
            stored_pages = []
            ig_accounts = []
            for p in pages_raw:
                ig = p.get("instagram_business_account")
                stored_pages.append({
                    "id": str(p.get("id", "")),
                    "name": p.get("name", ""),
                    "category": p.get("category", ""),
                    "access_token_enc": encrypt_token(p.get("access_token", "")),
                    "instagram_business_account": ig,
                })
                if ig and ig.get("id"):
                    ig_accounts.append({
                        "id": str(ig["id"]),
                        "username": ig.get("username", ""),
                        "profile_picture_url": ig.get("profile_picture_url", ""),
                        "page_id": str(p.get("id", "")),
                        "page_name": p.get("name", ""),
                    })

            db.social_connections.update_one(
                {"user_id": user_id, "provider": "meta"},
                {
                    "$set": {
                        "user_id": user_id,
                        "provider": "meta",
                        "provider_user_id": meta_user_id,
                        "account_name": account_name,
                        "access_token_enc": encrypt_token(user_token),
                        "pages": stored_pages,
                        "ig_accounts": ig_accounts,
                        "scopes": DEFAULT_META_SCOPES,
                        "status": "active",
                        "connected_at": time.time(),
                        "expires_at": time.time() + expires_in,
                    }
                },
                upsert=True,
            )
        except Exception as exc:
            logger.warning(f"Meta OAuth callback failed: {exc}")
            return RedirectResponse(
                url=_append_query(return_url, {"oauth_error": str(exc), "provider": "meta"}),
                status_code=302,
            )

        return RedirectResponse(url=_append_query(return_url, {"oauth_connected": "meta"}), status_code=302)

    # Threads OAuth callback
    app_id, app_secret = _threads_creds()
    if not app_id or not app_secret:
        return RedirectResponse(
            url=_append_query(return_url, {"oauth_error": "Threads credentials not configured", "provider": "threads"}),
            status_code=302,
        )
    redirect_uri = f"{api_base}/api/social-oauth/threads/callback"
    try:
        tok_res = requests.post(
            "https://graph.threads.net/oauth/access_token",
            data={
                "client_id": app_id,
                "client_secret": app_secret,
                "grant_type": "authorization_code",
                "redirect_uri": redirect_uri,
                "code": code,
            },
            timeout=15,
        )
        tok_data = tok_res.json()
        if tok_res.status_code >= 400 or "access_token" not in tok_data:
            raise RuntimeError(tok_data.get("error_message") or "Threads token exchange failed")

        short_token = tok_data["access_token"]
        expires_in = 3600

        ll_res = requests.get(
            "https://graph.threads.net/access_token",
            params={
                "grant_type": "th_exchange_token",
                "client_secret": app_secret,
                "access_token": short_token,
            },
            timeout=15,
        )
        ll_data = ll_res.json()
        threads_token = ll_data.get("access_token", short_token)
        if "expires_in" in ll_data:
            expires_in = int(ll_data["expires_in"])

        me_res = requests.get(
            f"{THREADS_GRAPH_BASE}/me",
            params={"fields": "id,username,threads_profile_picture_url", "access_token": threads_token},
            timeout=15,
        )
        me_data = me_res.json()
        threads_user_id = str(me_data.get("id") or tok_data.get("user_id") or "")
        username = me_data.get("username") or "Threads User"

        db.social_connections.update_one(
            {"user_id": user_id, "provider": "threads"},
            {
                "$set": {
                    "user_id": user_id,
                    "provider": "threads",
                    "provider_user_id": threads_user_id,
                    "account_name": f"@{username}",
                    "username": username,
                    "profile_picture_url": me_data.get("threads_profile_picture_url", ""),
                    "access_token_enc": encrypt_token(threads_token),
                    "scopes": DEFAULT_THREADS_SCOPES,
                    "status": "active",
                    "connected_at": time.time(),
                    "expires_at": time.time() + expires_in,
                }
            },
            upsert=True,
        )
    except Exception as exc:
        logger.warning(f"Threads OAuth callback failed: {exc}")
        return RedirectResponse(
            url=_append_query(return_url, {"oauth_error": str(exc), "provider": "threads"}),
            status_code=302,
        )

    return RedirectResponse(url=_append_query(return_url, {"oauth_connected": "threads"}), status_code=302)


@router.delete("/{platform}")
def disconnect_social_account(platform: str, current_user: dict = Depends(get_current_user)):
    """Disconnect a social provider and delete its stored tokens."""
    provider = _normalize_provider(platform)
    user_id = _uid(current_user)
    res = db.social_connections.delete_many({"user_id": user_id, "provider": provider})
    return {"status": "disconnected", "provider": provider, "deleted": getattr(res, "deleted_count", 0)}


# ---------------------------------------------------------------------------
# Live Publishing & Engagement Insights (Meta Graph API)
# ---------------------------------------------------------------------------

class MetaPublishRequest(BaseModel):
    platform: str  # "facebook" | "instagram" | "threads"
    caption: str
    target_id: Optional[str] = None
    media_url: Optional[str] = None
    scheduled_post_id: Optional[str] = None


def _mark_scheduled_published(user_id: str, scheduled_post_id: Optional[str], external_id: str, platform: str):
    if not scheduled_post_id:
        return
    try:
        from bson import ObjectId
        db.scheduled_posts.update_one(
            {"_id": ObjectId(scheduled_post_id), "user_id": user_id},
            {
                "$set": {
                    "status": "published",
                    "external_post_id": external_id,
                    "published_platform": platform,
                    "published_at": time.time(),
                }
            },
        )
    except Exception as exc:
        logger.warning(f"Failed updating scheduled post {scheduled_post_id} after publish: {exc}")


@router.post("/meta/publish")
def publish_to_meta(payload: MetaPublishRequest, current_user: dict = Depends(get_current_user)):
    """Publish a post immediately to a connected Facebook Page, Instagram Business Account, or Threads."""
    user_id = _uid(current_user)
    platform = (payload.platform or "").strip().lower()
    if platform not in ("facebook", "instagram", "threads"):
        raise HTTPException(status_code=400, detail="Platform must be 'facebook', 'instagram', or 'threads'")
    if not (payload.caption or "").strip():
        raise HTTPException(status_code=400, detail="Caption cannot be empty")

    if platform == "threads":
        conn = db.social_connections.find_one({"user_id": user_id, "provider": "threads", "status": "active"})
        if not conn:
            raise HTTPException(status_code=400, detail="Threads account is not connected. Connect Threads first.")
        token = decrypt_token(conn.get("access_token_enc", ""))
        threads_uid = payload.target_id or conn.get("provider_user_id")
        create_params: Dict[str, Any] = {
            "media_type": "IMAGE" if payload.media_url else "TEXT",
            "text": payload.caption.strip(),
            "access_token": token,
        }
        if payload.media_url:
            create_params["image_url"] = payload.media_url.strip()

        c_res = requests.post(f"{THREADS_GRAPH_BASE}/{threads_uid}/threads", data=create_params, timeout=20)
        c_data = c_res.json()
        if not c_res.ok or "id" not in c_data:
            raise HTTPException(status_code=502, detail=c_data.get("error", {}).get("message", "Threads container creation failed"))

        p_res = requests.post(
            f"{THREADS_GRAPH_BASE}/{threads_uid}/threads_publish",
            data={"creation_id": c_data["id"], "access_token": token},
            timeout=20,
        )
        p_data = p_res.json()
        if not p_res.ok or "id" not in p_data:
            raise HTTPException(status_code=502, detail=p_data.get("error", {}).get("message", "Threads publish failed"))

        external_id = str(p_data["id"])
        _mark_scheduled_published(user_id, payload.scheduled_post_id, external_id, "threads")
        return {"status": "published", "platform": "threads", "external_post_id": external_id}

    # Facebook or Instagram via Meta connection
    conn = db.social_connections.find_one({"user_id": user_id, "provider": "meta", "status": "active"})
    if not conn:
        raise HTTPException(status_code=400, detail="Meta (Facebook/Instagram) is not connected. Connect Meta first.")

    pages = conn.get("pages", [])
    if not pages:
        raise HTTPException(status_code=400, detail="No Facebook Pages found on this Meta connection.")

    if platform == "facebook":
        target_page = next((p for p in pages if p.get("id") == payload.target_id), pages[0])
        page_id = target_page.get("id")
        page_token = decrypt_token(target_page.get("access_token_enc", "")) or decrypt_token(conn.get("access_token_enc", ""))
        if payload.media_url:
            res = requests.post(
                f"{META_GRAPH_BASE}/{page_id}/photos",
                data={"url": payload.media_url.strip(), "caption": payload.caption.strip(), "access_token": page_token},
                timeout=20,
            )
        else:
            res = requests.post(
                f"{META_GRAPH_BASE}/{page_id}/feed",
                data={"message": payload.caption.strip(), "access_token": page_token},
                timeout=20,
            )
        data = res.json()
        if not res.ok or "id" not in data:
            raise HTTPException(status_code=502, detail=data.get("error", {}).get("message", "Facebook Page publish failed"))

        external_id = str(data["id"])
        _mark_scheduled_published(user_id, payload.scheduled_post_id, external_id, "facebook")
        return {"status": "published", "platform": "facebook", "page_id": page_id, "external_post_id": external_id}

    # Instagram Business publishing (requires public HTTPS image_url)
    ig_accounts = conn.get("ig_accounts", [])
    if not ig_accounts:
        raise HTTPException(
            status_code=400,
            detail="No Instagram Business or Creator account linked to your Facebook Pages.",
        )
    if not (payload.media_url or "").strip():
        raise HTTPException(
            status_code=400,
            detail="Instagram publishing requires a public HTTPS image or video URL.",
        )

    target_ig = next((ig for ig in ig_accounts if ig.get("id") == payload.target_id), ig_accounts[0])
    ig_id = target_ig.get("id")
    user_token = decrypt_token(conn.get("access_token_enc", ""))

    c_res = requests.post(
        f"{META_GRAPH_BASE}/{ig_id}/media",
        data={
            "image_url": payload.media_url.strip(),
            "caption": payload.caption.strip(),
            "access_token": user_token,
        },
        timeout=20,
    )
    c_data = c_res.json()
    if not c_res.ok or "id" not in c_data:
        raise HTTPException(status_code=502, detail=c_data.get("error", {}).get("message", "Instagram media container failed"))

    p_res = requests.post(
        f"{META_GRAPH_BASE}/{ig_id}/media_publish",
        data={"creation_id": c_data["id"], "access_token": user_token},
        timeout=20,
    )
    p_data = p_res.json()
    if not p_res.ok or "id" not in p_data:
        raise HTTPException(status_code=502, detail=p_data.get("error", {}).get("message", "Instagram publish failed"))

    external_id = str(p_data["id"])
    _mark_scheduled_published(user_id, payload.scheduled_post_id, external_id, "instagram")
    return {"status": "published", "platform": "instagram", "ig_user_id": ig_id, "external_post_id": external_id}


@router.get("/meta/insights")
def get_meta_insights(
    page_id: Optional[str] = Query(default=None),
    current_user: dict = Depends(get_current_user),
):
    """Fetch recent Page posts / engagement & Instagram profile metrics for connected Meta accounts."""
    user_id = _uid(current_user)
    conn = db.social_connections.find_one({"user_id": user_id, "provider": "meta", "status": "active"})
    if not conn:
        raise HTTPException(status_code=400, detail="Meta account is not connected.")

    pages = conn.get("pages", [])
    if not pages:
        return {"page": None, "recent_posts": [], "instagram": None}

    target_page = next((p for p in pages if p.get("id") == page_id), pages[0])
    pid = target_page.get("id")
    page_token = decrypt_token(target_page.get("access_token_enc", "")) or decrypt_token(conn.get("access_token_enc", ""))

    # Exercises pages_read_engagement
    feed_res = requests.get(
        f"{META_GRAPH_BASE}/{pid}/posts",
        params={"fields": "id,message,created_time,permalink_url", "limit": 5, "access_token": page_token},
        timeout=15,
    )
    recent_posts = feed_res.json().get("data", []) if feed_res.ok else []

    ig_info = None
    ig_ref = target_page.get("instagram_business_account")
    if ig_ref and ig_ref.get("id"):
        user_token = decrypt_token(conn.get("access_token_enc", ""))
        ig_res = requests.get(
            f"{META_GRAPH_BASE}/{ig_ref['id']}",
            params={"fields": "id,username,followers_count,media_count", "access_token": user_token},
            timeout=15,
        )
        if ig_res.ok:
            ig_info = ig_res.json()

    return {
        "page": {"id": pid, "name": target_page.get("name"), "category": target_page.get("category")},
        "recent_posts": recent_posts,
        "instagram": ig_info,
    }
