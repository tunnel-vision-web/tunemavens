"""Producer Beat Marketplace, Licensing, Split Cascade & EPK Reconciliation Router.

Provides:
  1. Beat catalog listing & filtering (genre, BPM range, musical key, producer, search)
  2. Beat creation/upload with separated Artwork (upload/AI/EPK gradient) & Audio/Stems
  3. 3-tier licensing: MP3 Lease, 24-Bit WAV + Stems, Exclusive Buyout
  4. Strict sign-on, onboarding & payment protocol enforcement (TM Credits via TuneLedger)
  5. Automated Split Cascade payouts (90% Producer(s) / 10% Platform) & SHA-256 license contracts
  6. Automatic reconciliation with Producer EPKs (`db.epks`)
"""
from __future__ import annotations

import hashlib
import re
import secrets
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field

from auth import get_current_user, get_optional_user
from config import db
from services.contract_templates import build_contract

router = APIRouter(prefix="/api/beats", tags=["Beat Marketplace"])
alias_router = APIRouter(prefix="/api/producer/beats", tags=["Beat Marketplace Alias"])

CREDITS_PER_USD = 100
CREDIT_EXEMPT_ROLES = ("admin", "vc", "investor", "supervisor")
ALLOWED_CREATOR_ROLES = ("producer", "creator", "label", "dj", "admin", "studio", "supervisor")


def normalize_media_url(url: Optional[str]) -> str:
    if not url or not isinstance(url, str):
        return ""
    u = url.strip()
    m = re.match(r"^https?://(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?(/api/(?:uploads|heroes|headers)/.*)$", u, re.I)
    if m:
        return m.group(1)
    m2 = re.match(r"^https?://(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?(/(?:uploads|heroes|headers)/.*)$", u, re.I)
    if m2:
        return f"/api{m2.group(1)}"
    if u.startswith(("/uploads/", "/heroes/", "/headers/")):
        return f"/api{u}"
    return u


class CoProducerSplit(BaseModel):
    name: str
    email: Optional[str] = ""
    share_pct: float = Field(default=0.0, ge=0.0, le=100.0)


class CreateBeatRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=140)
    bpm: int = Field(default=120, ge=40, le=260)
    musical_key: str = Field(default="C Minor", max_length=40)
    genre: str = Field(default="Afrobeats", max_length=60)
    mood: Optional[str] = ""
    tags: List[str] = Field(default_factory=list)
    duration: Optional[str] = "3:15"
    # Separated artwork fields
    artwork_mode: str = Field(default="gradient")  # gradient | upload | ai
    artwork_url: Optional[str] = ""
    # Audio & stem fields (from background upload tracker)
    audio_url: str = Field(..., min_length=1)
    wav_url: Optional[str] = ""
    stems_url: Optional[str] = ""
    # 3-tier pricing (USD)
    lease_usd: float = Field(default=45.0, ge=5.0, le=5000.0)
    stems_usd: float = Field(default=180.0, ge=10.0, le=10000.0)
    buyout_usd: float = Field(default=750.0, ge=25.0, le=50000.0)
    # Producer / EPK metadata
    producer_name: Optional[str] = ""
    producer_subdomain: Optional[str] = ""
    co_producers: List[CoProducerSplit] = Field(default_factory=list)
    description: Optional[str] = ""


class UpdateBeatRequest(BaseModel):
    title: Optional[str] = None
    bpm: Optional[int] = Field(default=None, ge=40, le=260)
    musical_key: Optional[str] = None
    genre: Optional[str] = None
    mood: Optional[str] = None
    tags: Optional[List[str]] = None
    duration: Optional[str] = None
    artwork_mode: Optional[str] = None
    artwork_url: Optional[str] = None
    audio_url: Optional[str] = None
    wav_url: Optional[str] = None
    stems_url: Optional[str] = None
    lease_usd: Optional[float] = Field(default=None, ge=5.0, le=5000.0)
    stems_usd: Optional[float] = Field(default=None, ge=10.0, le=10000.0)
    buyout_usd: Optional[float] = Field(default=None, ge=25.0, le=50000.0)
    description: Optional[str] = None


class PurchaseBeatRequest(BaseModel):
    tier: str = Field(default="lease")  # lease | stems | buyout
    payment_method: str = Field(default="wallet")
    artist_stage_name: Optional[str] = ""
    project_title: Optional[str] = ""


def _beat_play_count(bid: str, doc: Dict[str, Any]) -> int:
    """Verified plays (>=30s, non-fraud) from db.stream_events plus any stored legacy counter."""
    try:
        verified = db.stream_events.count_documents({"track_id": bid, "is_qualified_play": True})
    except Exception:
        verified = 0
    return int(doc.get("plays_count") or 0) + int(verified)


def _fmt_plays(n: int) -> str:
    n = int(n or 0)
    if n >= 1_000_000:
        return f"{n / 1_000_000:.1f}M".replace(".0M", "M")
    if n >= 1_000:
        return f"{n / 1_000:.1f}K".replace(".0K", "K")
    return str(n)


def _serialize_beat(doc: Dict[str, Any], current_user: Optional[dict] = None) -> Dict[str, Any]:
    bid = str(doc["_id"])
    uid = str(current_user["_id"]) if current_user and current_user.get("_id") else None
    is_owner = bool(uid and str(doc.get("user_id")) == uid)
    purchased_tiers: List[str] = []
    if uid:
        sales = list(db.beat_purchases.find({"beat_id": bid, "buyer_id": uid}, {"tier": 1}))
        purchased_tiers = [s.get("tier") for s in sales if s.get("tier")]

    # STRICT PROTOCOL: the public preview URL is ALWAYS the guarded stream endpoint (guests: server-capped 30s preview).
    # The raw master / WAV / stems file URLs are only ever returned by the authenticated purchase + download endpoints.
    stream_url = f"/api/stream/track/{bid}"
    plays = _beat_play_count(bid, doc)

    return {
        "id": bid,
        "title": doc.get("title", "Untitled Beat"),
        "bpm": int(doc.get("bpm") or 120),
        "key": doc.get("musical_key") or doc.get("key") or "C Minor",
        "musical_key": doc.get("musical_key") or doc.get("key") or "C Minor",
        "genre": doc.get("genre") or "Afrobeats",
        "mood": doc.get("mood") or "",
        "tags": doc.get("tags") or [],
        "duration": doc.get("duration") or "3:15",
        "artwork_mode": doc.get("artwork_mode") or "gradient",
        "artwork_url": normalize_media_url(doc.get("artwork_url") or ""),
        "coverArt": normalize_media_url(doc.get("artwork_url") or ""),
        "audio_url": stream_url,
        "audioUrl": stream_url,
        "has_wav": bool(doc.get("wav_url")),
        "has_stems": bool(doc.get("stems_url")),
        "lease_usd": float(doc.get("lease_usd", 45.0)),
        "leaseUsd": float(doc.get("lease_usd", 45.0)),
        "stems_usd": float(doc.get("stems_usd", 180.0)),
        "stemsUsd": float(doc.get("stems_usd", 180.0)),
        "buyout_usd": float(doc.get("buyout_usd", 750.0)),
        "buyoutUsd": float(doc.get("buyout_usd", 750.0)),
        "lease_credits": int(round(float(doc.get("lease_usd", 45.0)) * CREDITS_PER_USD)),
        "stems_credits": int(round(float(doc.get("stems_usd", 180.0)) * CREDITS_PER_USD)),
        "buyout_credits": int(round(float(doc.get("buyout_usd", 750.0)) * CREDITS_PER_USD)),
        "producer_name": doc.get("producer_name") or "Verified Producer",
        "producer": doc.get("producer_name") or "Verified Producer",
        "producer_subdomain": doc.get("producer_subdomain") or "",
        "user_id": str(doc.get("user_id") or ""),
        "co_producers": doc.get("co_producers") or [],
        "description": doc.get("description") or "",
        "exclusive_sold": bool(doc.get("exclusive_sold", False)),
        "exclusive_buyer_id": doc.get("exclusive_buyer_id") or "",
        "sales_count": int(doc.get("sales_count", 0)),
        "plays_count": plays,
        "streams": _fmt_plays(plays),
        "is_owner": is_owner,
        "purchased_tiers": purchased_tiers,
        "created_at": doc.get("created_at").isoformat() if hasattr(doc.get("created_at"), "isoformat") else str(doc.get("created_at") or ""),
    }


def _ensure_canonical_beats_seeded() -> None:
    """Ensure canonical producer beats exist in `db.producer_beats` so marketplace & EPKs stay reconciled."""
    # Migration: earlier seeds pointed at non-existent stream ids (/api/stream/track/b1) -> repoint to a real master file.
    try:
        db.producer_beats.update_many(
            {"user_id": "seed_brian_omondi", "audio_url": {"$regex": "^/api/stream/track/b[0-9]+$"}},
            {"$set": {"audio_url": "/uploads/audio/enenda.wav", "wav_url": "/uploads/audio/enenda.wav", "stems_url": "/uploads/audio/enenda.wav"}},
        )
        db.producer_beats.update_many(
            {"user_id": "seed_brian_omondi", "audio_url": {"$regex": "^/api/uploads/audio/"}},
            [{"$set": {"audio_url": {"$replaceOne": {"input": "$audio_url", "find": "/api/uploads/", "replacement": "/uploads/"}}}}],
        )
    except Exception:
        pass
    if db.producer_beats.count_documents({}) > 0:
        return
    now = datetime.now(timezone.utc)
    seeds = [
        {
            "title": "Nairobi Cyberpulse (Afro-Tech Master)",
            "bpm": 124,
            "musical_key": "F# Minor",
            "genre": "Afro-Tech",
            "mood": "Energetic / Cyber",
            "tags": ["afro-tech", "log-drum", "club"],
            "duration": "3:28",
            "artwork_mode": "upload",
            "artwork_url": "/uploads/artwork/674a412e-1be4-44ba-8125-e7aa4190b437.jpg",
            "audio_url": "/uploads/audio/enenda.wav",
            "wav_url": "/uploads/audio/enenda.wav",
            "stems_url": "/uploads/audio/enenda.wav",
            "lease_usd": 45.0,
            "stems_usd": 180.0,
            "buyout_usd": 750.0,
            "producer_name": "Brian Omondi",
            "producer_subdomain": "brian-omondi",
            "producer_email": "producer_demo@tunemavens.com",
            "user_id": "seed_brian_omondi",
            "co_producers": [],
            "description": "24-Bit / 96kHz Afro-Tech club instrumental with modular sub-bass and crisp percussion stems.",
            "exclusive_sold": False,
            "sales_count": 14,
            "plays_count": 3240,
            "created_at": now,
        },
        {
            "title": "Swahili Sunset (Intimate Neo-Soul)",
            "bpm": 92,
            "musical_key": "C Minor",
            "genre": "Afro-Soul",
            "mood": "Warm / Soulful",
            "tags": ["neo-soul", "rhodes", "guitar"],
            "duration": "3:42",
            "artwork_mode": "upload",
            "artwork_url": "/headers/header_brian_custom.jpg",
            "audio_url": "/uploads/audio/running.wav",
            "wav_url": "/uploads/audio/running.wav",
            "stems_url": "/uploads/audio/running.wav",
            "lease_usd": 40.0,
            "stems_usd": 160.0,
            "buyout_usd": 650.0,
            "producer_name": "Brian Omondi",
            "producer_subdomain": "brian-omondi",
            "producer_email": "producer_demo@tunemavens.com",
            "user_id": "seed_brian_omondi",
            "co_producers": [],
            "description": "Lush electric piano chords, live coastal guitar licks, and warm analog tape saturation.",
            "exclusive_sold": False,
            "sales_count": 9,
            "plays_count": 2180,
            "created_at": now,
        },
        {
            "title": "Eastlands Drill Anthem (24-Bit 808s)",
            "bpm": 142,
            "musical_key": "D Minor",
            "genre": "Hip-Hop / Drill",
            "mood": "Dark / Hard",
            "tags": ["drill", "808", "nairobi"],
            "duration": "3:05",
            "artwork_mode": "gradient",
            "artwork_url": "/heroes/ndufo_hero_slide1_retina.jpg",
            "audio_url": "/uploads/audio/pray_tell.wav",
            "wav_url": "/uploads/audio/pray_tell.wav",
            "stems_url": "/uploads/audio/pray_tell.wav",
            "lease_usd": 50.0,
            "stems_usd": 200.0,
            "buyout_usd": 900.0,
            "producer_name": "Brian Omondi",
            "producer_subdomain": "brian-omondi",
            "producer_email": "producer_demo@tunemavens.com",
            "user_id": "seed_brian_omondi",
            "co_producers": [],
            "description": "Heavy sliding 808s, dark choir stabs, and sync-ready stem package.",
            "exclusive_sold": False,
            "sales_count": 21,
            "plays_count": 4890,
            "created_at": now,
        },
    ]
    db.producer_beats.insert_many(seeds)


def sync_producer_epk_beats(subdomain: str, user_id: str = "") -> None:
    """Reconcile `db.producer_beats` into the producer's `db.epks` document if it exists."""
    if not subdomain and not user_id:
        return
    conds = []
    if subdomain:
        conds.append({"producer_subdomain": {"$regex": f"^{re.escape(subdomain)}$", "$options": "i"}})
    if user_id:
        conds.append({"user_id": str(user_id)})
    if not conds:
        return

    live_beats = list(db.producer_beats.find({"$or": conds}).sort("created_at", -1))
    formatted = [_serialize_beat(b) for b in live_beats]
    epk_filter: Dict[str, Any] = {"subdomain": subdomain} if subdomain else {"user_id": str(user_id)}
    db.epks.update_one(
        epk_filter,
        {"$set": {"beats": formatted, "updated_at": datetime.now(timezone.utc)}},
    )


def _enforce_onboarding_and_signon(current_user: Optional[dict]) -> dict:
    """Enforce sign-on and onboarding status before mutating or purchasing."""
    if not current_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sign in required. Please log in or register to access Beat Marketplace actions.",
        )
    if current_user.get("suspended"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is currently suspended. Contact TuneMavens support.",
        )
    if not (current_user.get("email") or "").strip():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Complete account onboarding (verified email required) before transacting on the Beat Marketplace.",
        )
    return current_user


@router.get("", response_model=dict)
@alias_router.get("", response_model=dict)
def list_beats(
    genre: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    producer_subdomain: Optional[str] = Query(default=None),
    bpm_min: Optional[int] = Query(default=None),
    bpm_max: Optional[int] = Query(default=None),
    key: Optional[str] = Query(default=None),
    mine: bool = Query(default=False),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    current_user: Optional[dict] = Depends(get_optional_user),
):
    _ensure_canonical_beats_seeded()
    query: Dict[str, Any] = {}
    if genre and genre.lower() != "all":
        query["genre"] = {"$regex": re.escape(genre), "$options": "i"}
    if key and key.lower() != "all":
        query["musical_key"] = {"$regex": re.escape(key), "$options": "i"}
    if producer_subdomain:
        query["producer_subdomain"] = {"$regex": f"^{re.escape(producer_subdomain)}$", "$options": "i"}
    if bpm_min is not None or bpm_max is not None:
        bpm_q: Dict[str, Any] = {}
        if bpm_min is not None:
            bpm_q["$gte"] = bpm_min
        if bpm_max is not None:
            bpm_q["$lte"] = bpm_max
        query["bpm"] = bpm_q
    if mine:
        if not current_user:
            raise HTTPException(status_code=401, detail="Sign in to view your uploaded beats.")
        query["user_id"] = str(current_user["_id"])
    if q and q.strip():
        pat = re.escape(q.strip())
        query["$or"] = [
            {"title": {"$regex": pat, "$options": "i"}},
            {"producer_name": {"$regex": pat, "$options": "i"}},
            {"genre": {"$regex": pat, "$options": "i"}},
            {"musical_key": {"$regex": pat, "$options": "i"}},
            {"tags": {"$regex": pat, "$options": "i"}},
        ]

    total = db.producer_beats.count_documents(query)
    docs = list(db.producer_beats.find(query).sort("created_at", -1).skip(offset).limit(limit))
    return {
        "status": "success",
        "total": total,
        "data": [_serialize_beat(d, current_user) for d in docs],
    }


@router.get("/my/purchases", response_model=dict)
@alias_router.get("/my/purchases", response_model=dict)
def list_my_beat_purchases(current_user: Optional[dict] = Depends(get_optional_user)):
    user = _enforce_onboarding_and_signon(current_user)
    uid = str(user["_id"])
    purchases = list(db.beat_purchases.find({"buyer_id": uid}).sort("purchased_at", -1))
    out = []
    for p in purchases:
        out.append({
            "id": str(p.get("_id")),
            "beat_id": p.get("beat_id"),
            "beat_title": p.get("beat_title"),
            "producer_name": p.get("producer_name"),
            "tier": p.get("tier"),
            "tier_label": p.get("tier_label"),
            "price_paid_usd": float(p.get("price_paid_usd", 0.0)),
            "credits_charged": int(p.get("credits_charged", 0)),
            "order_reference": p.get("order_reference"),
            "contract_id": p.get("contract_id"),
            "signature_hash": p.get("signature_hash"),
            "download_urls": p.get("download_urls") or {},
            "purchased_at": p.get("purchased_at").isoformat() if hasattr(p.get("purchased_at"), "isoformat") else str(p.get("purchased_at") or ""),
        })
    return {"status": "success", "data": out}


@router.get("/{beat_id}", response_model=dict)
@alias_router.get("/{beat_id}", response_model=dict)
def get_beat_detail(beat_id: str, current_user: Optional[dict] = Depends(get_optional_user)):
    if not ObjectId.is_valid(beat_id):
        raise HTTPException(status_code=400, detail="Invalid beat ID format")
    doc = db.producer_beats.find_one({"_id": ObjectId(beat_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Beat not found")
    return {"status": "success", "data": _serialize_beat(doc, current_user)}


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
@alias_router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_beat(payload: CreateBeatRequest, current_user: Optional[dict] = Depends(get_optional_user)):
    user = _enforce_onboarding_and_signon(current_user)
    role = str(user.get("role") or "creator").lower()
    if role not in ALLOWED_CREATOR_ROLES and not user.get("is_admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Producer, Creator, Label, or DJ onboarding role required to publish beats.",
        )

    co_total = sum(float(c.share_pct) for c in payload.co_producers)
    if co_total > 100.0:
        raise HTTPException(status_code=400, detail="Co-producer split percentages cannot exceed 100%.")

    uid = str(user["_id"])
    producer_name = (payload.producer_name or user.get("artist_name") or user.get("name") or user.get("brand_name") or "Verified Producer").strip()
    subdomain = (
        payload.producer_subdomain
        or user.get("subdomain")
        or user.get("username")
        or re.sub(r"[^a-z0-9-]", "", producer_name.lower().replace(" ", "-"))
    ).strip()

    now = datetime.now(timezone.utc)
    doc = {
        "title": payload.title.strip(),
        "bpm": payload.bpm,
        "musical_key": payload.musical_key.strip(),
        "genre": payload.genre.strip(),
        "mood": (payload.mood or "").strip(),
        "tags": [t.strip() for t in payload.tags if t.strip()],
        "duration": payload.duration or "3:15",
        "artwork_mode": payload.artwork_mode,
        "artwork_url": normalize_media_url(payload.artwork_url),
        "audio_url": normalize_media_url(payload.audio_url),
        "wav_url": normalize_media_url(payload.wav_url or payload.audio_url),
        "stems_url": normalize_media_url(payload.stems_url or payload.wav_url or payload.audio_url),
        "lease_usd": float(payload.lease_usd),
        "stems_usd": float(payload.stems_usd),
        "buyout_usd": float(payload.buyout_usd),
        "producer_name": producer_name,
        "producer_subdomain": subdomain,
        "producer_email": user.get("email", ""),
        "user_id": uid,
        "co_producers": [c.model_dump() for c in payload.co_producers],
        "description": (payload.description or "").strip(),
        "exclusive_sold": False,
        "exclusive_buyer_id": "",
        "sales_count": 0,
        "plays_count": 0,
        "created_at": now,
        "updated_at": now,
    }
    res = db.producer_beats.insert_one(doc)
    doc["_id"] = res.inserted_id
    sync_producer_epk_beats(subdomain, uid)

    return {
        "status": "success",
        "message": f"Beat '{doc['title']}' published to TuneMavens & TuneStream Beat Marketplace and synced to Producer EPK.",
        "data": _serialize_beat(doc, user),
    }


@router.put("/{beat_id}", response_model=dict)
@alias_router.put("/{beat_id}", response_model=dict)
def update_beat(beat_id: str, payload: UpdateBeatRequest, current_user: Optional[dict] = Depends(get_optional_user)):
    user = _enforce_onboarding_and_signon(current_user)
    if not ObjectId.is_valid(beat_id):
        raise HTTPException(status_code=400, detail="Invalid beat ID format")
    existing = db.producer_beats.find_one({"_id": ObjectId(beat_id)})
    if not existing:
        raise HTTPException(status_code=404, detail="Beat not found")

    uid = str(user["_id"])
    if str(existing.get("user_id")) != uid and not user.get("is_admin") and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Only the beat owner or an admin can edit this beat.")

    updates: Dict[str, Any] = {"updated_at": datetime.now(timezone.utc)}
    for field in ("title", "bpm", "musical_key", "genre", "mood", "tags", "duration", "artwork_mode", "lease_usd", "stems_usd", "buyout_usd", "description"):
        val = getattr(payload, field)
        if val is not None:
            updates[field] = val
    for url_field in ("artwork_url", "audio_url", "wav_url", "stems_url"):
        val = getattr(payload, url_field)
        if val is not None:
            updates[url_field] = normalize_media_url(val)

    db.producer_beats.update_one({"_id": ObjectId(beat_id)}, {"$set": updates})
    updated = db.producer_beats.find_one({"_id": ObjectId(beat_id)})
    sync_producer_epk_beats(updated.get("producer_subdomain", ""), updated.get("user_id", ""))
    return {"status": "success", "data": _serialize_beat(updated, user)}


@router.delete("/{beat_id}", response_model=dict)
@alias_router.delete("/{beat_id}", response_model=dict)
def delete_beat(beat_id: str, current_user: Optional[dict] = Depends(get_optional_user)):
    user = _enforce_onboarding_and_signon(current_user)
    if not ObjectId.is_valid(beat_id):
        raise HTTPException(status_code=400, detail="Invalid beat ID format")
    existing = db.producer_beats.find_one({"_id": ObjectId(beat_id)})
    if not existing:
        raise HTTPException(status_code=404, detail="Beat not found")

    uid = str(user["_id"])
    if str(existing.get("user_id")) != uid and not user.get("is_admin") and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Only the beat owner or an admin can delete this beat.")

    db.producer_beats.delete_one({"_id": ObjectId(beat_id)})
    sync_producer_epk_beats(existing.get("producer_subdomain", ""), existing.get("user_id", ""))
    return {"status": "success", "message": "Beat removed from Beat Marketplace and Producer EPK."}


@router.post("/{beat_id}/purchase", response_model=dict)
@alias_router.post("/{beat_id}/purchase", response_model=dict)
def purchase_beat_license(
    beat_id: str,
    payload: PurchaseBeatRequest,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Purchase a Beat License (MP3 Lease, 24-Bit WAV + Stems, or Exclusive Buyout).

    Enforces:
      - Sign-on & onboarding check (401/403)
      - Exclusive buyout lock (403 if already exclusively sold to another buyer)
      - Unified TM Credits wallet payment via TuneLedger (402 if insufficient credits)
      - Idempotent ownership (never double-charge same buyer for same tier)
      - Automated `beat_license` contract generation with SHA-256 signature
      - Split Cascade ledger distribution (90% Producer(s) / 10% Platform)
    """
    user = _enforce_onboarding_and_signon(current_user)
    if not ObjectId.is_valid(beat_id):
        raise HTTPException(status_code=400, detail="Invalid beat ID format")

    beat = db.producer_beats.find_one({"_id": ObjectId(beat_id)})
    if not beat:
        raise HTTPException(status_code=404, detail="Beat not found")

    tier = (payload.tier or "lease").lower().strip()
    tier_map = {
        "lease": ("MP3 Lease", float(beat.get("lease_usd", 45.0))),
        "stems": ("24-Bit WAV + Stems", float(beat.get("stems_usd", 180.0))),
        "buyout": ("Exclusive Buyout", float(beat.get("buyout_usd", 750.0))),
    }
    if tier not in tier_map:
        raise HTTPException(status_code=400, detail="Invalid license tier. Choose 'lease', 'stems', or 'buyout'.")

    tier_label, price_usd = tier_map[tier]
    uid = str(user["_id"])

    if beat.get("exclusive_sold") and str(beat.get("exclusive_buyer_id")) != uid:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This beat has been exclusively bought out and is no longer available for new licenses.",
        )

    download_urls = {
        "mp3": normalize_media_url(beat.get("audio_url")),
        "wav": normalize_media_url(beat.get("wav_url") or beat.get("audio_url")) if tier in ("stems", "buyout") else None,
        "stems": normalize_media_url(beat.get("stems_url") or beat.get("wav_url") or beat.get("audio_url")) if tier in ("stems", "buyout") else None,
    }

    prior_sale = db.beat_purchases.find_one({"beat_id": beat_id, "buyer_id": uid, "tier": tier})
    if prior_sale:
        return {
            "status": "success",
            "already_owned": True,
            "message": f"You already own '{beat.get('title')}' ({tier_label}). No additional credits charged.",
            "order_reference": prior_sale.get("order_reference"),
            "contract_id": prior_sale.get("contract_id"),
            "signature_hash": prior_sale.get("signature_hash"),
            "price_paid_usd": 0.0,
            "credits_charged": 0,
            "download_urls": download_urls,
        }

    is_exempt = user.get("role") in CREDIT_EXEMPT_ROLES or user.get("is_admin") is True
    is_owner = str(beat.get("user_id")) == uid
    credits_charged = 0
    order_ref = f"BEAT-{beat_id[-6:].upper()}-{secrets.token_hex(4).upper()}"

    if not is_exempt and not is_owner:
        if (payload.payment_method or "wallet") != "wallet":
            raise HTTPException(
                status_code=402,
                detail="Top up TM Credits with M-Pesa or card first, then complete this license purchase with your credit wallet.",
            )
        from services import ledger_service
        credits_charged = max(1, int(round(price_usd * CREDITS_PER_USD)))
        try:
            ledger_service.record_transaction(
                user_id=user["_id"],
                amount=-credits_charged,
                entry_type="CREDIT_SPEND_BEAT_LICENSE",
                provider="tunemavens_beat_marketplace",
                provider_ref=order_ref,
                description=f"License '{beat.get('title')}' ({tier_label}) for {credits_charged} credits",
                metadata={"beat_id": beat_id, "tier": tier, "price_usd": price_usd},
            )
        except ValueError as e:
            raise HTTPException(status_code=402, detail=str(e))

    # Generate cryptographically verified Beat License Contract
    buyer_name = (payload.artist_stage_name or user.get("artist_name") or user.get("name") or user.get("email") or "Licensee").strip()
    contract_title, clauses = build_contract("beat_license", {
        "beat_title": beat.get("title"),
        "producer_name": beat.get("producer_name"),
        "buyer_name": buyer_name,
        "tier": tier,
        "tier_label": tier_label,
        "price_usd": price_usd,
        "bpm": beat.get("bpm", 120),
        "musical_key": beat.get("musical_key", "C Minor"),
    })
    sig_raw = f"{order_ref}:{beat_id}:{uid}:{tier}:{price_usd}"
    sig_hash = f"SIG-SHA256-{hashlib.sha256(sig_raw.encode()).hexdigest()[:16].upper()}"
    now = datetime.now(timezone.utc)

    contract_doc = {
        "kind": "beat_license",
        "title": contract_title,
        "beat_id": beat_id,
        "owner_id": str(beat.get("user_id") or ""),
        "buyer_id": uid,
        "status": "executed",
        "signature_hash": sig_hash,
        "clauses": clauses,
        "invitees": [
            {"name": beat.get("producer_name"), "email": beat.get("producer_email", ""), "role": "Producer", "status": "signed"},
            {"name": buyer_name, "email": user.get("email", ""), "role": "Licensee", "status": "signed"},
        ],
        "created_at": now,
        "executed_at": now,
    }
    contract_res = db.contracts.insert_one(contract_doc)
    contract_id = str(contract_res.inserted_id)

    # Split Cascade distribution (90% Producer(s) / 10% Platform)
    producer_pool_usd = round(price_usd * 0.90, 2)
    platform_fee_usd = round(price_usd * 0.10, 2)
    co_producers = beat.get("co_producers") or []
    co_total_pct = sum(float(c.get("share_pct", 0)) for c in co_producers)
    primary_pct = max(0.0, 100.0 - co_total_pct)

    split_cascade = {
        "producer_pool_usd": producer_pool_usd,
        "platform_fee_usd": platform_fee_usd,
        "primary_producer_usd": round(producer_pool_usd * (primary_pct / 100.0), 2),
        "co_producer_payouts": [
            {"name": c.get("name"), "email": c.get("email", ""), "amount_usd": round(producer_pool_usd * (float(c.get("share_pct", 0)) / 100.0), 2)}
            for c in co_producers
        ],
    }

    # Real TuneLedger payouts (credit-funded sales only): producer(s) are credited in TM Credits.
    payout_log: List[Dict[str, Any]] = []
    if credits_charged > 0:
        from services import ledger_service as _ledger

        def _credit_payout(account_ref: str, email: str, amount_usd: float, label: str) -> None:
            amount_credits = int(round(amount_usd * CREDITS_PER_USD))
            if amount_credits <= 0:
                return
            target_user = None
            if account_ref and ObjectId.is_valid(account_ref):
                target_user = db.users.find_one({"_id": ObjectId(account_ref)}, {"_id": 1})
            if not target_user and email:
                target_user = db.users.find_one({"email": {"$regex": f"^{re.escape(email)}$", "$options": "i"}}, {"_id": 1})
            if target_user:
                try:
                    _ledger.record_transaction(
                        user_id=target_user["_id"],
                        amount=amount_credits,
                        entry_type="ROYALTY_BEAT_LICENSE_PAYOUT",
                        provider="tunemavens_beat_marketplace",
                        provider_ref=f"{order_ref}-{label}",
                        description=f"Beat license payout ({tier_label}): {beat.get('title')}",
                        metadata={"beat_id": beat_id, "tier": tier, "role": label},
                    )
                    payout_log.append({"to": label, "credits": amount_credits, "status": "paid"})
                    return
                except Exception as _e:  # never fail the sale because a payout ledger write failed
                    payout_log.append({"to": label, "credits": amount_credits, "status": "error", "detail": str(_e)})
            # Unclaimed account (e.g. demo/seeded producer or co-producer without an account) -> held until they sign up
            db.pending_payouts.insert_one({
                "order_reference": order_ref, "beat_id": beat_id, "role": label, "email": email,
                "account_ref": account_ref, "credits": amount_credits, "status": "pending_claim", "created_at": now,
            })
            payout_log.append({"to": label, "credits": amount_credits, "status": "pending_claim"})

        _credit_payout(str(beat.get("user_id") or ""), beat.get("producer_email") or "", split_cascade["primary_producer_usd"], "PRODUCER")
        for idx, cp in enumerate(split_cascade["co_producer_payouts"]):
            _credit_payout("", cp.get("email") or "", cp.get("amount_usd") or 0.0, f"COPRODUCER{idx + 1}")
    split_cascade["payouts"] = payout_log

    purchase_doc = {
        "beat_id": beat_id,
        "beat_title": beat.get("title"),
        "producer_name": beat.get("producer_name"),
        "producer_user_id": str(beat.get("user_id") or ""),
        "buyer_id": uid,
        "buyer_email": user.get("email", ""),
        "buyer_name": buyer_name,
        "tier": tier,
        "tier_label": tier_label,
        "price_paid_usd": price_usd,
        "credits_charged": credits_charged,
        "order_reference": order_ref,
        "contract_id": contract_id,
        "signature_hash": sig_hash,
        "split_cascade": split_cascade,
        "download_urls": download_urls,
        "purchased_at": now,
    }
    db.beat_purchases.insert_one(purchase_doc)

    beat_updates: Dict[str, Any] = {"$inc": {"sales_count": 1}}
    if tier == "buyout":
        beat_updates["$set"] = {"exclusive_sold": True, "exclusive_buyer_id": uid, "updated_at": now}
    db.producer_beats.update_one({"_id": ObjectId(beat_id)}, beat_updates)

    if tier == "buyout":
        sync_producer_epk_beats(beat.get("producer_subdomain", ""), str(beat.get("user_id") or ""))

    updated_user = db.users.find_one({"_id": user["_id"]}, {"credits": 1})
    new_credits = int(updated_user.get("credits", 0)) if updated_user else int(user.get("credits", 0))

    return {
        "status": "success",
        "already_owned": False,
        "message": f"Successfully licensed '{beat.get('title')}' ({tier_label}). Contract {sig_hash} executed.",
        "order_reference": order_ref,
        "contract_id": contract_id,
        "signature_hash": sig_hash,
        "price_paid_usd": price_usd,
        "credits_charged": credits_charged,
        "new_credits": new_credits,
        "splits_distributed": split_cascade,
        "download_urls": download_urls,
    }


@router.get("/{beat_id}/download", response_model=dict)
@alias_router.get("/{beat_id}/download", response_model=dict)
def get_beat_downloads(beat_id: str, current_user: Optional[dict] = Depends(get_optional_user)):
    user = _enforce_onboarding_and_signon(current_user)
    if not ObjectId.is_valid(beat_id):
        raise HTTPException(status_code=400, detail="Invalid beat ID format")
    beat = db.producer_beats.find_one({"_id": ObjectId(beat_id)})
    if not beat:
        raise HTTPException(status_code=404, detail="Beat not found")

    uid = str(user["_id"])
    is_owner = str(beat.get("user_id")) == uid
    is_exempt = user.get("role") in CREDIT_EXEMPT_ROLES or user.get("is_admin") is True
    sales = list(db.beat_purchases.find({"beat_id": beat_id, "buyer_id": uid}))
    if not (is_owner or is_exempt or len(sales) > 0):
        raise HTTPException(status_code=403, detail="Purchase a license tier to unlock master audio and stem downloads.")

    tiers = {s.get("tier") for s in sales}
    has_stems = is_owner or is_exempt or ("stems" in tiers) or ("buyout" in tiers)
    return {
        "status": "success",
        "beat_id": beat_id,
        "title": beat.get("title"),
        "download_urls": {
            "mp3": normalize_media_url(beat.get("audio_url")),
            "wav": normalize_media_url(beat.get("wav_url") or beat.get("audio_url")) if has_stems else None,
            "stems": normalize_media_url(beat.get("stems_url") or beat.get("wav_url") or beat.get("audio_url")) if has_stems else None,
        },
    }
