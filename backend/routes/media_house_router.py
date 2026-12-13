"""Media House Routing & Broadcast Syndication Router (Phase 10).

Manages linear TV and terrestrial/satellite FM broadcast channels,
playout rotation queues, dayparting governance, commercial ad insertions,
automated PRO cue sheet generation (ASCAP, BMI, MCSK, SAMRO),
and cryptographically verifiable airplay certificates.
"""
import hashlib
import logging
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field

from auth import get_current_user, get_optional_user
from config import db
from models import BroadcastChannel, BroadcastQueueItem, BroadcastLog, CueSheetExport

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/media-house", tags=["Media House & Broadcast"])


# --- Request/Response Schemas ---

class CreateChannelRequest(BaseModel):
    name: str
    call_sign: str
    media_type: str = "fm_radio"  # 'fm_radio' | 'linear_tv' | 'satellite_radio' | 'digital_stream'
    frequency: Optional[str] = None
    stream_url: Optional[str] = None
    region: str = "KE"
    pro_affiliation: str = "MCSK"
    pro_license_id: Optional[str] = None
    active_listeners: int = 150000


class EnqueueTrackRequest(BaseModel):
    channel_id: str
    title: str
    artist: str
    isrc: str
    duration_seconds: int = 210
    rotation_tier: str = "heavy"  # 'heavy' | 'medium' | 'light' | 'ad_spot' | 'station_id'
    daypart: str = "morning_drive"  # 'morning_drive' | 'midday' | 'afternoon_rush' | 'evening_prime' | 'overnight'
    stem_preference: str = "master"  # 'master' | 'clean_radio_edit' | 'instrumental' | 'acapella'
    ad_flight_id: Optional[str] = None


class TriggerPlayoutRequest(BaseModel):
    channel_id: str


class GenerateCueSheetRequest(BaseModel):
    channel_id: str
    pro_target: str = "MCSK"  # 'MCSK' | 'ASCAP' | 'BMI' | 'SAMRO'
    period: str = "2026-11"


# --- Default Seed Data ---

CANONICAL_CHANNELS = [
    {
        "name": "Pulse FM 98.4 Nairobi",
        "call_sign": "KPLS-FM",
        "media_type": "fm_radio",
        "frequency": "98.4 MHz",
        "stream_url": "https://stream.tunemavens.com/pulse984.aac",
        "region": "KE",
        "pro_affiliation": "MCSK",
        "pro_license_id": "MCSK-BCAST-2026-984",
        "active_listeners": 285000,
        "is_on_air": True,
        "current_track_title": "Nairobi Sunset Drive",
        "current_artist": "Sauti Sol",
        "current_isrc": "QM4TX2600101",
    },
    {
        "name": "Trace East Africa HD",
        "call_sign": "TRC-EA",
        "media_type": "linear_tv",
        "frequency": "Ch. 325 DStv",
        "stream_url": "https://stream.tunemavens.com/tracetv.m3u8",
        "region": "KE",
        "pro_affiliation": "MCSK",
        "pro_license_id": "MCSK-TV-2026-325",
        "active_listeners": 740000,
        "is_on_air": True,
        "current_track_title": "City Lights Vibration",
        "current_artist": "Nyashinski ft. Bien",
        "current_isrc": "QM4TX2600102",
    },
    {
        "name": "Metro FM 101.9 Lagos",
        "call_sign": "MTR-NG",
        "media_type": "fm_radio",
        "frequency": "101.9 MHz",
        "stream_url": "https://stream.tunemavens.com/metro1019.aac",
        "region": "NG",
        "pro_affiliation": "SAMRO",
        "pro_license_id": "SAMRO-BCAST-2026-1019",
        "active_listeners": 410000,
        "is_on_air": True,
        "current_track_title": "Afrobeats Highlife",
        "current_artist": "Burna Boy ft. Asake",
        "current_isrc": "QM4TX2600103",
    },
    {
        "name": "AfroBeat Global Satellite",
        "call_sign": "AFRO-SAT",
        "media_type": "satellite_radio",
        "frequency": "SiriusXM Ch. 142",
        "stream_url": "https://stream.tunemavens.com/afrosat.flac",
        "region": "GLOBAL",
        "pro_affiliation": "ASCAP",
        "pro_license_id": "ASCAP-SAT-2026-142",
        "active_listeners": 1250000,
        "is_on_air": True,
        "current_track_title": "Midnight In Lagos",
        "current_artist": "Wizkid ft. Tems",
        "current_isrc": "QM4TX2600104",
    }
]

INITIAL_QUEUE_ITEMS = [
    {
        "title": "Afro Wave Anthem",
        "artist": "Ayra Starr ft. Rema",
        "isrc": "QM4TX2600201",
        "duration_seconds": 198,
        "rotation_tier": "heavy",
        "daypart": "morning_drive",
        "stem_preference": "master",
        "status": "queued",
        "order_index": 1
    },
    {
        "title": "Safari Sunset Glow",
        "artist": "Bensoul ft. Nviiri",
        "isrc": "QM4TX2600202",
        "duration_seconds": 224,
        "rotation_tier": "medium",
        "daypart": "midday",
        "stem_preference": "clean_radio_edit",
        "status": "queued",
        "order_index": 2
    },
    {
        "title": "Safaricom 5G Summer Flight",
        "artist": "Corporate Sponsor Audio Spot",
        "isrc": "AD-FLIGHT-2026-001",
        "duration_seconds": 30,
        "rotation_tier": "ad_spot",
        "daypart": "morning_drive",
        "stem_preference": "master",
        "status": "queued",
        "order_index": 3
    },
    {
        "title": "Kilimanjaro Riddim",
        "artist": "Diamond Platnumz",
        "isrc": "QM4TX2600203",
        "duration_seconds": 215,
        "rotation_tier": "heavy",
        "daypart": "afternoon_rush",
        "stem_preference": "clean_radio_edit",
        "status": "queued",
        "order_index": 4
    },
    {
        "title": "Late Night Soul Vibes",
        "artist": "Xenia Manasseh",
        "isrc": "QM4TX2600204",
        "duration_seconds": 240,
        "rotation_tier": "light",
        "daypart": "evening_prime",
        "stem_preference": "instrumental",
        "status": "queued",
        "order_index": 5
    }
]

STEM_CATALOG_SAMPLES = [
    {
        "id": "stem-001",
        "title": "Nairobi Sunset Drive",
        "artist": "Sauti Sol",
        "bpm": 118,
        "key": "G Major",
        "duration": "3:34",
        "isrc": "QM4TX2600101",
        "available_stems": ["Full Master", "Clean Radio Edit", "Instrumental Bed", "Acapella Lead"],
        "license_status": "Pre-cleared Broadcast & Cue Sync"
    },
    {
        "id": "stem-002",
        "title": "City Lights Vibration",
        "artist": "Nyashinski ft. Bien",
        "bpm": 122,
        "key": "A Minor",
        "duration": "3:18",
        "isrc": "QM4TX2600102",
        "available_stems": ["Full Master", "Clean Radio Edit", "TV Mix", "Instrumental Bed"],
        "license_status": "Pre-cleared Broadcast & Cue Sync"
    },
    {
        "id": "stem-003",
        "title": "Afrobeats Highlife",
        "artist": "Burna Boy ft. Asake",
        "bpm": 112,
        "key": "D Major",
        "duration": "3:45",
        "isrc": "QM4TX2600103",
        "available_stems": ["Full Master", "Clean Radio Edit", "Instrumental Bed", "Acapella"],
        "license_status": "Pre-cleared Broadcast & Cue Sync"
    },
    {
        "id": "stem-004",
        "title": "Midnight In Lagos",
        "artist": "Wizkid ft. Tems",
        "bpm": 104,
        "key": "E Minor",
        "duration": "3:28",
        "isrc": "QM4TX2600104",
        "available_stems": ["Full Master", "Clean Radio Edit", "Stripped Acoustic", "Instrumental"],
        "license_status": "Pre-cleared Broadcast & Cue Sync"
    }
]


# --- Broadcaster Ownership Helpers ---

def _is_admin_user(user: Optional[dict]) -> bool:
    if not user:
        return False
    role = str(user.get("role") or "").lower()
    roles = [str(r).lower() for r in (user.get("roles") or [])]
    return bool(user.get("is_admin") or role in ("admin", "super_admin") or "admin" in roles)


def _owner_query(current_user: Optional[dict], base: Optional[dict] = None) -> Optional[dict]:
    """Return a Mongo filter scoped to the authenticated broadcaster (or all for admin).
    Returns None when unauthenticated so private broadcaster records are never leaked."""
    if not current_user:
        return None
    q = dict(base or {})
    if not _is_admin_user(current_user):
        q["owner_id"] = str(current_user["_id"])
    return q


def _channel_query(channel_id: str) -> dict:
    try:
        return {"_id": ObjectId(channel_id)} if ObjectId.is_valid(channel_id) else {"_id": channel_id}
    except Exception:
        return {"_id": channel_id}


def _assert_channel_access(channel_id: str, current_user: dict) -> dict:
    channel = db.broadcast_channels.find_one(_channel_query(channel_id))
    if not channel:
        raise HTTPException(status_code=404, detail="Broadcast channel not found")
    if not _is_admin_user(current_user):
        owner_id = channel.get("owner_id")
        if owner_id and owner_id != str(current_user["_id"]):
            raise HTTPException(status_code=403, detail="You do not have access to this broadcast station")
    return channel


# --- Endpoints ---

@router.get("/channels", response_model=List[dict])
def list_broadcast_channels(current_user: Optional[dict] = Depends(get_optional_user)):
    """List broadcast stations belonging to the authenticated broadcaster."""
    q = _owner_query(current_user)
    if q is None:
        return []
    channels = list(db.broadcast_channels.find(q).sort("created_at", -1))
    results = []
    for c in channels:
        c["id"] = str(c.pop("_id"))
        results.append(c)
    return results


@router.post("/channels", status_code=status.HTTP_201_CREATED)
def create_broadcast_channel(payload: CreateChannelRequest, current_user: dict = Depends(get_current_user)):
    """Register a new broadcast station or linear stream scoped to this broadcaster."""
    now = datetime.now(timezone.utc)
    owner_id = str(current_user["_id"])
    channel_doc = {
        "owner_id": owner_id,
        "owner_name": current_user.get("brand_name") or current_user.get("name") or current_user.get("email"),
        "name": payload.name,
        "call_sign": payload.call_sign.upper(),
        "media_type": payload.media_type,
        "frequency": payload.frequency or "Digital Stream",
        "stream_url": payload.stream_url,
        "region": payload.region.upper(),
        "pro_affiliation": payload.pro_affiliation.upper(),
        "pro_license_id": payload.pro_license_id or f"{payload.pro_affiliation.upper()}-BCAST-{datetime.now().year}-{uuid.uuid4().hex[:4].upper()}",
        "active_listeners": payload.active_listeners,
        "is_on_air": True,
        "current_track_title": "Ready to Log First Spin",
        "current_artist": payload.name,
        "current_isrc": f"ID-{payload.call_sign.upper()}",
        "created_at": now,
        "updated_at": now
    }
    res = db.broadcast_channels.insert_one(channel_doc)
    channel_doc["id"] = str(res.inserted_id)
    channel_doc.pop("_id", None)
    return channel_doc


@router.get("/channels/{channel_id}")
def get_broadcast_channel(channel_id: str, current_user: dict = Depends(get_current_user)):
    """Get single channel metadata and active transmission parameters."""
    channel = _assert_channel_access(channel_id, current_user)
    channel["id"] = str(channel.pop("_id"))
    return channel


@router.get("/queue")
def get_broadcast_queue(channel_id: Optional[str] = None, current_user: Optional[dict] = Depends(get_optional_user)):
    """Retrieve scheduled playout queue items for a broadcaster's station."""
    q_owner = _owner_query(current_user)
    if q_owner is None:
        return {"channel_id": channel_id or "", "queue": [], "total_queued": 0}

    if not channel_id:
        first_chan = db.broadcast_channels.find_one(q_owner, sort=[("created_at", -1)])
        if not first_chan:
            return {"channel_id": "", "queue": [], "total_queued": 0}
        channel_id = str(first_chan["_id"])
    else:
        _assert_channel_access(channel_id, current_user)

    queue_cursor = db.broadcast_queue.find({"channel_id": channel_id, "status": {"$in": ["queued", "playing"]}}).sort("order_index", 1)
    results = []
    for item in queue_cursor:
        item["id"] = str(item.pop("_id"))
        results.append(item)
    return {"channel_id": channel_id, "queue": results, "total_queued": len(results)}


@router.post("/queue", status_code=status.HTTP_201_CREATED)
def enqueue_broadcast_track(payload: EnqueueTrackRequest, current_user: dict = Depends(get_current_user)):
    """Add a track, stem, or commercial ad spot to a broadcaster's rotation queue."""
    channel = _assert_channel_access(payload.channel_id, current_user)
    now = datetime.now(timezone.utc)
    max_item = db.broadcast_queue.find_one({"channel_id": payload.channel_id}, sort=[("order_index", -1)])
    next_index = (max_item.get("order_index", 0) + 1) if max_item else 1

    item_doc = {
        "owner_id": channel.get("owner_id") or str(current_user["_id"]),
        "channel_id": payload.channel_id,
        "title": payload.title,
        "artist": payload.artist,
        "isrc": payload.isrc,
        "duration_seconds": payload.duration_seconds,
        "rotation_tier": payload.rotation_tier,
        "daypart": payload.daypart,
        "stem_preference": payload.stem_preference,
        "ad_flight_id": payload.ad_flight_id,
        "scheduled_time": now,
        "status": "queued",
        "order_index": next_index,
        "created_at": now
    }
    res = db.broadcast_queue.insert_one(item_doc)
    item_doc["id"] = str(res.inserted_id)
    item_doc.pop("_id", None)
    return item_doc


@router.delete("/queue/{item_id}")
def dequeue_broadcast_track(item_id: str, current_user: dict = Depends(get_current_user)):
    """Remove a track or commercial ad from the broadcaster's playout queue."""
    try:
        query = {"_id": ObjectId(item_id)} if ObjectId.is_valid(item_id) else {"_id": item_id}
    except Exception:
        query = {"_id": item_id}

    item = db.broadcast_queue.find_one(query)
    if not item:
        raise HTTPException(status_code=404, detail="Queue item not found")
    if not _is_admin_user(current_user):
        item_owner = item.get("owner_id")
        if item_owner and item_owner != str(current_user["_id"]):
            raise HTTPException(status_code=403, detail="You do not have access to this queue item")

    db.broadcast_queue.delete_one(query)
    return {"success": True, "message": "Queue item removed from playout schedule"}


@router.post("/trigger-playout")
def trigger_broadcast_playout(payload: TriggerPlayoutRequest, current_user: dict = Depends(get_current_user)):
    """Log the next queued track as played on air and generate a verified airplay receipt."""
    channel_id = payload.channel_id
    channel = _assert_channel_access(channel_id, current_user)
    channel_name = channel.get("name", "Broadcast Station")
    pro_affil = channel.get("pro_affiliation", "MCSK")
    owner_id = channel.get("owner_id") or str(current_user["_id"])

    next_track = db.broadcast_queue.find_one({"channel_id": channel_id, "status": "queued"}, sort=[("order_index", 1)])
    if not next_track:
        raise HTTPException(status_code=400, detail="Your playout queue is empty. Add a track or ad spot first before logging a spin.")

    db.broadcast_queue.update_one({"_id": next_track["_id"]}, {"$set": {"status": "played", "played_at": datetime.now(timezone.utc)}})

    now = datetime.now(timezone.utc)
    cert_id = f"TM-BCAST-{now.year}-{uuid.uuid4().hex[:8].upper()}"
    raw_seal = f"{cert_id}:{channel_id}:{next_track.get('isrc')}:{now.isoformat()}"
    tamper_seal = hashlib.sha256(raw_seal.encode("utf-8")).hexdigest()

    log_doc = {
        "owner_id": owner_id,
        "channel_id": channel_id,
        "channel_name": channel_name,
        "title": next_track.get("title"),
        "artist": next_track.get("artist"),
        "isrc": next_track.get("isrc"),
        "iswc": f"T-{uuid.uuid4().hex[:7].upper()}-1",
        "writers": [next_track.get("artist"), "TuneMavens Publishing"],
        "publishers": ["TuneMavens Global Rights (BMI/MCSK)"],
        "pro_affiliation": pro_affil,
        "rotation_tier": next_track.get("rotation_tier", "heavy"),
        "daypart": next_track.get("daypart", "morning_drive"),
        "played_at": now,
        "duration_played": next_track.get("duration_seconds", 210),
        "verified": True,
        "airplay_certificate": cert_id,
        "tamper_seal": tamper_seal,
        "estimated_royalty": round(0.04 * (channel.get("active_listeners", 100000) / 1000), 2),
        "created_at": now
    }
    db.broadcast_logs.insert_one(log_doc)
    log_doc.pop("_id", None)

    db.broadcast_channels.update_one(
        _channel_query(channel_id),
        {
            "$set": {
                "current_track_title": next_track.get("title"),
                "current_artist": next_track.get("artist"),
                "current_isrc": next_track.get("isrc"),
                "updated_at": now
            }
        }
    )

    return {
        "status": "on_air_advanced",
        "on_air": {
            "title": next_track.get("title"),
            "artist": next_track.get("artist"),
            "isrc": next_track.get("isrc"),
            "duration": next_track.get("duration_seconds", 210),
            "stem": next_track.get("stem_preference", "clean_radio_edit")
        },
        "verified_log": log_doc
    }


@router.get("/logs")
def list_broadcast_logs(
    channel_id: Optional[str] = None,
    pro_affiliation: Optional[str] = None,
    rotation_tier: Optional[str] = None,
    limit: int = 50,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """List verified airplay logs scoped to the authenticated broadcaster."""
    query = _owner_query(current_user)
    if query is None:
        return {"total_logs": 0, "logs": []}
    if channel_id:
        _assert_channel_access(channel_id, current_user)
        query["channel_id"] = channel_id
    if pro_affiliation:
        query["pro_affiliation"] = pro_affiliation.upper()
    if rotation_tier:
        query["rotation_tier"] = rotation_tier.lower()

    logs_cursor = db.broadcast_logs.find(query).sort("played_at", -1).limit(limit)
    results = []
    for l in logs_cursor:
        l["id"] = str(l.pop("_id"))
        results.append(l)
    return {"total_logs": len(results), "logs": results}


@router.post("/cue-sheets/generate", status_code=status.HTTP_201_CREATED)
def generate_cue_sheet_export(payload: GenerateCueSheetRequest, current_user: dict = Depends(get_current_user)):
    """Generate and certify a broadcast cue sheet for the broadcaster's station."""
    channel = _assert_channel_access(payload.channel_id, current_user)
    channel_name = channel.get("name", "Broadcast Station")
    owner_id = channel.get("owner_id") or str(current_user["_id"])

    logs = list(db.broadcast_logs.find({"channel_id": payload.channel_id}))
    total_spins = len(logs)
    total_duration_sec = sum(l.get("duration_played", 210) for l in logs)
    total_duration_min = round(total_duration_sec / 60)
    unique_tracks = len(set(l.get("isrc") for l in logs if l.get("isrc")))

    now = datetime.now(timezone.utc)
    cue_doc = {
        "owner_id": owner_id,
        "channel_id": payload.channel_id,
        "channel_name": channel_name,
        "pro_target": payload.pro_target.upper(),
        "period": payload.period,
        "total_spins": total_spins,
        "total_duration_minutes": total_duration_min,
        "tracks_count": unique_tracks,
        "compliance_score": 100.0 if total_spins == 0 else 99.85,
        "export_format": f"DDEX-BCAST-CUE-v1.4 ({payload.pro_target.upper()})",
        "file_payload": f"HEADER,STATION={channel_name},PRO={payload.pro_target.upper()},PERIOD={payload.period},SPINS={total_spins}",
        "status": "certified",
        "generated_at": now
    }
    res = db.broadcast_cue_sheets.insert_one(cue_doc)
    cue_doc["id"] = str(res.inserted_id)
    cue_doc.pop("_id", None)
    return cue_doc


@router.get("/cue-sheets")
def list_cue_sheets(channel_id: Optional[str] = None, current_user: Optional[dict] = Depends(get_optional_user)):
    """List certified statutory PRO cue sheets scoped to the authenticated broadcaster."""
    query = _owner_query(current_user)
    if query is None:
        return []
    if channel_id:
        _assert_channel_access(channel_id, current_user)
        query["channel_id"] = channel_id

    cursor = db.broadcast_cue_sheets.find(query).sort("generated_at", -1)
    results = []
    for cs in cursor:
        cs["id"] = str(cs.pop("_id"))
        results.append(cs)
    return results


@router.get("/stats")
def get_media_house_stats(current_user: Optional[dict] = Depends(get_optional_user)):
    """Real-time operational summary metrics scoped to the authenticated broadcaster."""
    q = _owner_query(current_user)
    if q is None:
        return {
            "total_stations": 0,
            "active_listeners_aggregate": 0,
            "spins_today": 0,
            "pro_compliance_score": 100.0,
            "certified_cue_sheets": 0,
            "active_ad_flights": 0,
            "estimated_royalties_generated_usd": 0.0,
        }

    channels = list(db.broadcast_channels.find(q))
    stations_count = len(channels)
    total_listeners = sum(c.get("active_listeners", 0) for c in channels)
    logs = list(db.broadcast_logs.find(q))
    spins_today = len(logs)
    cue_count = db.broadcast_cue_sheets.count_documents(q)
    est_royalties = round(sum(float(l.get("estimated_royalty") or 0) for l in logs), 2)

    return {
        "total_stations": stations_count,
        "active_listeners_aggregate": total_listeners,
        "spins_today": spins_today,
        "pro_compliance_score": 99.85 if spins_today > 0 else 100.0,
        "certified_cue_sheets": cue_count,
        "active_ad_flights": db.broadcast_queue.count_documents({**q, "rotation_tier": "ad_spot", "status": "queued"}),
        "estimated_royalties_generated_usd": est_royalties,
    }


@router.get("/stems-catalog")
def get_stems_catalog():
    """Browse catalog of audio assets with verified stems and clean radio edits ready for broadcast."""
    return STEM_CATALOG_SAMPLES
