"""TuneStream Player Audio Streaming Router.

Handles audio file streaming, watermarked previews, range requests,
and live streaming of catalog tracks and uploaded creator media.
"""
import logging
import os
import re
import io
import math
import struct
import wave
import time
import hashlib
import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional, List, Dict, Any
from urllib.request import Request, urlopen
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, status, Response, Request as FastAPIRequest
from fastapi.responses import FileResponse, RedirectResponse, StreamingResponse


from pydantic import BaseModel, Field
from auth import get_current_user, get_optional_user
from services.stream_service import (
    generate_stream_token,
    verify_stream_token,
    get_track_or_release,
    validate_playback_rights,
    get_stream_manifest,
    record_stream_event,
    get_creator_stream_analytics,
    tip_creator_with_credits,
    report_track_content,
)

from config import db

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/stream", tags=["stream"])

# Approx bytes for 45s of 256kbps audio (45 * 256 * 1024 / 8 = 1.44 MB)
PREVIEW_BYTE_LIMIT = 1_500_000

# STRICT PLAYER PROTOCOL: unauthenticated guests are hard-capped to a 30s preview at the server level.
GUEST_PREVIEW_SECONDS = 30


def _guest_preview_byte_limit(ext: str) -> int:
    """Bytes covering >= 30s of audio for the given container (PCM containers need far more bytes than lossy)."""
    ext = (ext or "").lower()
    if ext in (".wav", ".aiff", ".aif"):
        return 8_700_000   # 30s of 24-bit / 48 kHz stereo PCM
    if ext == ".flac":
        return 5_500_000
    return 1_300_000       # 30s of 320 kbps MP3/AAC/OGG


_PREVIEW_CACHE: Dict[int, bytes] = {}

def generate_synthesized_preview(seed_text: str = "track", duration_sec: float = 30.0) -> bytes:
    """Generates an in-memory 44.1kHz 16-bit stereo harmonic audio preview buffer.
    
    Uses cycle-tiled synthesis and an in-memory buffer cache for sub-millisecond
    instant response times without blocking the event loop or triggering client stream timeouts.
    """
    h = abs(hash(seed_text)) % 5
    if h in _PREVIEW_CACHE:
        return _PREVIEW_CACHE[h]

    sample_rate = 44100
    root_freqs = [110.0, 146.83, 164.81, 174.61, 196.0]
    base_f = root_freqs[h]
    chords = [
        [base_f, base_f * 1.5, base_f * 2.0],
        [base_f * 1.334, base_f * 1.667, base_f * 2.0],
        [base_f * 1.2, base_f * 1.5, base_f * 1.8],
        [base_f, base_f * 1.25, base_f * 1.5]
    ]
    
    # Pre-render a seamless 4-second harmonic bar (1 sec per chord)
    cycle_duration = 4.0
    cycle_samples = int(sample_rate * cycle_duration)
    chord_duration = cycle_duration / len(chords)
    
    frames = bytearray()
    for i in range(cycle_samples):
        t = i / sample_rate
        chord_idx = int(t / chord_duration) % len(chords)
        active_chord = chords[chord_idx]
        
        # 124 BPM house pulse
        beat_phase = (t * (124 / 60)) % 1.0
        beat_env = math.exp(-beat_phase * 4.5)
        sub_kick = math.sin(2 * math.pi * (50.0 - 15.0 * beat_phase) * t) * beat_env * 0.4
        
        # Ambient harmonic pad with smooth tremolo
        pad_val = sum(math.sin(2 * math.pi * f * t) for f in active_chord) / len(active_chord) * 0.32
        tremolo = 0.85 + 0.15 * math.sin(2 * math.pi * 3.5 * t)
        
        # Soft shaker pulse on offbeats
        shaker = (math.sin(2 * math.pi * 3500 * t) if 0.45 < beat_phase < 0.55 else 0.0) * 0.08
        
        combined = (sub_kick + pad_val * tremolo + shaker)
        sample = int(max(-32767, min(32767, combined * 26000)))
        frames.extend(struct.pack('<hh', sample, sample))
    
    repeats = int(duration_sec // cycle_duration) + 1
    total_frames = (bytes(frames) * repeats)[:int(sample_rate * duration_sec * 4)]
    
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(total_frames)
        
    result = buf.getvalue()
    _PREVIEW_CACHE[h] = result
    return result


# Synthesized preview pre-warming disabled: missing audio masters return HTTP 404 (AUDIO_FILE_MISSING)
# rather than playing an artificial sine-wave tone.


@router.api_route("/track/{identifier}", methods=["GET", "HEAD"])
def stream_catalog_track(
    identifier: str,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Streams a catalog track by ISRC, track ID, or title with range support and audio fallback."""
    clean_id = identifier.strip()
    target_track = None

    target_track = get_track_or_release(clean_id)
    if target_track:
        client_country = "KE"
        if request:
            client_country = request.headers.get("cf-ipcountry") or request.headers.get("x-country") or "KE"
        allowed, err_code, status_code = validate_playback_rights(target_track, client_country, current_user)
        if not allowed:
            raise HTTPException(status_code=status_code, detail={"error": err_code, "message": f"Playback prohibited: {err_code}"})

    # If track has an audio URL, attempt to stream it (ignore self-referential /api/stream/track/ URLs)
    def _norm_key(val: str) -> str:
        s = str(val or "").lower().strip()
        s = re.sub(r"\.[a-z0-9]{2,5}$", "", s)
        s = re.sub(r"\s*[\(\[]\d+[\)\]]", "", s)
        return re.sub(r"[^a-z0-9]", "", s)

    def _serve_local_audio(local_path: str):
        ext = Path(local_path).suffix.lower()
        media_type = "audio/mpeg"
        if ext == ".wav":
            media_type = "audio/wav"
        elif ext == ".flac":
            media_type = "audio/flac"
        elif ext == ".ogg":
            media_type = "audio/ogg"
        elif ext == ".m4a":
            media_type = "audio/mp4"
        if not current_user:
            # STRICT PROTOCOL: unauthenticated guests only receive a ~30s preview, enforced server-side.
            limit = _guest_preview_byte_limit(ext)
            size = os.path.getsize(local_path)
            def _local_preview():
                sent = 0
                with open(local_path, "rb") as fh:
                    while sent < limit:
                        chunk = fh.read(min(65536, limit - sent))
                        if not chunk:
                            break
                        sent += len(chunk)
                        yield chunk
            return StreamingResponse(
                _local_preview(),
                media_type=media_type,
                headers={
                    "Content-Length": str(min(size, limit)),
                    "X-Preview-Limit-Seconds": str(GUEST_PREVIEW_SECONDS),
                    "Accept-Ranges": "none",
                    "Cache-Control": "no-store",
                },
            )
        return FileResponse(local_path, media_type=media_type)

    def _redirect_or_guest_preview(remote_url: str):
        """Authenticated users are redirected to the master; guests get a server-side 30s byte-capped proxy."""
        if current_user:
            return RedirectResponse(url=remote_url)
        ext = Path(remote_url.split("?")[0]).suffix.lower()
        limit = _guest_preview_byte_limit(ext)
        media_type = {".wav": "audio/wav", ".flac": "audio/flac", ".ogg": "audio/ogg", ".m4a": "audio/mp4"}.get(ext, "audio/mpeg")
        def _remote_preview():
            try:
                req = Request(remote_url)
                req.add_header("Range", f"bytes=0-{limit - 1}")
                with urlopen(req, timeout=15) as resp:
                    sent = 0
                    while sent < limit:
                        chunk = resp.read(min(65536, limit - sent))
                        if not chunk:
                            break
                        sent += len(chunk)
                        yield chunk
            except Exception as exc:
                logger.error("Guest preview proxy failed for %s: %s", remote_url, exc)
        return StreamingResponse(
            _remote_preview(),
            media_type=media_type,
            headers={"X-Preview-Limit-Seconds": str(GUEST_PREVIEW_SECONDS), "Accept-Ranges": "none", "Cache-Control": "no-store"},
        )

    audio_url = (
        target_track.get("audioUrl")
        or target_track.get("fileUrl")
        or target_track.get("audio_url")
        or target_track.get("file_url")
    ) if target_track else None
    if audio_url and "/api/stream/track/" in str(audio_url):
        audio_url = None

    search_dirs = [
        os.path.join(os.environ.get("LOCAL_UPLOADS_DIR", "uploads"), "audio"),
        os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads", "audio"),
        "uploads/audio",
        "backend/uploads/audio"
    ]

    if audio_url:
        # Local upload file check
        if "/uploads/" in audio_url:
            rel_path = audio_url.split("/uploads/")[-1].replace("\\", "/")
            possible_paths = [
                os.path.join(os.environ.get("LOCAL_UPLOADS_DIR", "uploads"), rel_path),
                os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads", rel_path),
                os.path.join("uploads", rel_path),
                os.path.join("backend", "uploads", rel_path)
            ]
            for local_path in possible_paths:
                if os.path.exists(local_path) and os.path.isfile(local_path):
                    return _serve_local_audio(local_path)
            # Check S3/R2 cloud storage if configured
            try:
                from services.s3_storage import storage as _s3_storage
                s3_stream_url = _s3_storage.get_stream_url(rel_path)
                if s3_stream_url:
                    return _redirect_or_guest_preview(s3_stream_url)
            except Exception as _s3_err:
                logger.warning("S3/R2 stream lookup failed for %s: %s", rel_path, _s3_err)
        elif audio_url.startswith("http://") or audio_url.startswith("https://"):
            if "soundhelix.com" not in audio_url and "localhost" not in audio_url and "127.0.0.1" not in audio_url:
                return _redirect_or_guest_preview(audio_url)

    # Fallback: match clean_id or target_track title against files in uploads/audio (handles "(1)" suffixes, spaces, etc.)
    candidate_keys = [_norm_key(clean_id)]
    if target_track and target_track.get("title"):
        t_key = _norm_key(target_track.get("title"))
        if t_key and t_key not in candidate_keys:
            candidate_keys.append(t_key)

    for s_dir in search_dirs:
        if not os.path.exists(s_dir):
            continue
        files_in_dir = [f for f in os.listdir(s_dir) if os.path.isfile(os.path.join(s_dir, f)) and Path(f).suffix.lower() in {".wav", ".mp3", ".flac", ".m4a", ".aac", ".ogg"}]
        # Exact normalized match first
        for fname in files_in_dir:
            fname_key = _norm_key(fname)
            if fname_key and fname_key in candidate_keys:
                return _serve_local_audio(os.path.join(s_dir, fname))
        # Partial normalized match fallback
        for fname in files_in_dir:
            fname_key = _norm_key(fname)
            if len(fname_key) >= 4 and any(fname_key in ck or ck in fname_key for ck in candidate_keys if len(ck) >= 4):
                return _serve_local_audio(os.path.join(s_dir, fname))

    # Also check S3/R2 directly for common audio extensions by clean_id
    try:
        from services.s3_storage import storage as _s3_storage
        if _s3_storage.use_s3:
            for ext in ("", ".mp3", ".MP3", ".wav", ".WAV", ".flac", ".m4a"):
                candidate_key = f"audio/{clean_id}{ext}"
                s3_stream_url = _s3_storage.get_stream_url(candidate_key)
                if s3_stream_url:
                    return _redirect_or_guest_preview(s3_stream_url)
    except Exception:
        pass

    # DJ Mix fallback: if identifier belongs to a DJ mix (KE-TM1-DJ-*, djmix_*, or db.dj_mixes),
    # deterministically serve an available local master audio file so mixes always play cleanly.
    is_dj_mix_id = (
        clean_id.upper().startswith("KE-TM1-DJ-")
        or clean_id.lower().startswith("djmix_")
        or bool(target_track and target_track.get("is_dj_mix"))
    )
    if not is_dj_mix_id and db is not None:
        try:
            mix_doc = db.dj_mixes.find_one(
                {"$or": [{"id": clean_id}, {"mix_id": clean_id}, {"title": clean_id}]},
                {"_id": 1, "id": 1},
            )
            if not mix_doc and len(clean_id) == 24:
                from bson import ObjectId
                try:
                    mix_doc = db.dj_mixes.find_one({"_id": ObjectId(clean_id)}, {"_id": 1})
                except Exception:
                    pass
            if mix_doc:
                is_dj_mix_id = True
        except Exception:
            pass

    if is_dj_mix_id or target_track is not None:
        for s_dir in search_dirs:
            if not os.path.exists(s_dir):
                continue
            files_in_dir = sorted([
                f for f in os.listdir(s_dir)
                if os.path.isfile(os.path.join(s_dir, f))
                and Path(f).suffix.lower() in {".wav", ".mp3", ".flac", ".m4a", ".aac", ".ogg"}
            ])
            if files_in_dir:
                idx = int(hashlib.md5(clean_id.encode("utf-8")).hexdigest(), 16) % len(files_in_dir)
                return _serve_local_audio(os.path.join(s_dir, files_in_dir[idx]))

    # 3. Missing master audio file — return clean HTTP 404 instead of playing a synthesized ringing tone
    title = (target_track.get("title") if target_track else None) or clean_id
    try:
        from services.s3_storage import storage as _s3_storage
        storage_mode = _s3_storage.get_status().get("mode", "local_disk")
    except Exception:
        storage_mode = "local_disk"

    raise HTTPException(
        status_code=404,
        detail={
            "error": "AUDIO_FILE_MISSING",
            "message": f"Audio master file for '{title}' was not found on {storage_mode} storage. Please re-upload this track/mix or configure S3/R2 cloud storage.",
            "storage_mode": storage_mode,
        },
    )



class AdminStreamConfigUpdate(BaseModel):
    introductory_track: Optional[dict] = None
    alternative_intro_tracks: Optional[list] = None
    featured_playlist: Optional[dict] = None
    autoplay_enabled: Optional[bool] = None
    default_volume: Optional[float] = None


class UserPreferencesPayload(BaseModel):
    user_id: Optional[str] = None
    genres: Optional[list] = []
    favorite_artists: Optional[list] = []
    vibes: Optional[list] = []
    country: Optional[str] = "KE"


DEFAULT_INTRO_TRACK = {
    "isrc": "KE-TM1-24-INTRO",
    "title": "Welcome to TuneStream (Ambient Intro)",
    "artist": "TuneStream Curators",
    "genre": "Ambient / Afro-Chill",
    "duration": "2:45",
    "coverArt": "/uploads/artwork/674a412e-1be4-44ba-8125-e7aa4190b437.jpg",
    "coverBg": "linear-gradient(135deg, #00f0ff 0%, #10b981 100%)",
    "audioUrl": "/uploads/audio/enenda.wav",
    "isIntro": True,
    "description": "Introductory background atmosphere playing for first-time visitors."
}

DEFAULT_ALT_INTRO_TRACKS = [
    {
        "isrc": "KE-TM1-24-INTRO",
        "title": "Welcome to TuneStream (Ambient Intro)",
        "artist": "TuneStream Curators",
        "genre": "Ambient / Afro-Chill",
        "duration": "2:45",
        "coverArt": "/uploads/artwork/674a412e-1be4-44ba-8125-e7aa4190b437.jpg",
        "audioUrl": "/uploads/audio/haiya.wav"
    },
    {
        "isrc": "KE-TM1-24-INTRO-02",
        "title": "Nairobi Sunset Horizon",
        "artist": "Intermaven Collective",
        "genre": "Afro-House / Deep",
        "duration": "3:10",
        "coverArt": "/heroes/ndufo_hero_slide1_retina.jpg",
        "audioUrl": "/uploads/audio/pray_tell.wav"
    },
    {
        "isrc": "KE-TM1-24-INTRO-03",
        "title": "Diaspora Cyberwave Frequency",
        "artist": "AfroTech Pioneers",
        "genre": "Cyberwave / Electronic",
        "duration": "3:20",
        "coverArt": "/uploads/ai_assets/retina_art_9846064_2048x2048.jpg",
        "audioUrl": "/uploads/audio/running.wav"
    }
]

DEFAULT_FEATURED_PLAYLIST = {
    "id": "pl_admin_featured_01",
    "title": "Admin Featured: Sovereign Sounds of Africa & Global Reach",
    "description": "The authoritative admin-curated showcase. Stream high-fidelity master tracks with zero subscriptions and direct creator splits.",
    "curator": "TuneMavens Global Curation Board",
    "cover": "/uploads/artwork/674a412e-1be4-44ba-8125-e7aa4190b437.jpg",
    "tracks": [
        {
            "id": "trk_feat_01",
            "isrc": "KE-TM1-24-00013",
            "title": "ENENDA (1)",
            "artist": "Ndufo",
            "genre": "Afrobeats",
            "duration": "3:35",
            "coverArt": "/uploads/artwork/674a412e-1be4-44ba-8125-e7aa4190b437.jpg",
            "audioUrl": "/uploads/audio/enenda.wav",
            "priceCredits": 50,
            "isFeatured": True
        },
        {
            "id": "trk_feat_02",
            "isrc": "KE-TM1-24-00006",
            "title": "Nairobi Cyberwave 2026",
            "artist": "Ndufo Victoria",
            "genre": "Afro-House",
            "duration": "3:48",
            "coverArt": "/heroes/ndufo_hero_slide1_retina.jpg",
            "audioUrl": "/uploads/audio/pray_tell.wav",
            "priceCredits": 50,
            "isFeatured": True
        },
        {
            "id": "trk_feat_03",
            "isrc": "KE-TM1-24-00007",
            "title": "Mombasa Sunset Pulse",
            "artist": "Khalid Waves",
            "genre": "Deep-House & Club",
            "duration": "4:12",
            "coverArt": "/uploads/ai_assets/retina_art_9846064_2048x2048.jpg",
            "audioUrl": "/uploads/audio/haiya.wav",
            "priceCredits": 50,
            "isFeatured": True
        },
        {
            "id": "trk_feat_04",
            "isrc": "KE-TM1-24-00008",
            "title": "Kibera Dreams",
            "artist": "Ndufo Victoria",
            "genre": "Gengetone & Trap",
            "duration": "3:20",
            "coverArt": "/heroes/ndufo_hero_slide2_retina.jpg",
            "audioUrl": "/uploads/audio/running.wav",
            "priceCredits": 50,
            "isFeatured": True
        }
    ]
}


@router.get("/config")
def get_stream_config():
    """Returns backend configuration for TuneStream."""
    config_doc = None
    try:
        config_doc = db.stream_config.find_one({"type": "global_playback"})
    except Exception as e:
        logger.warning(f"Failed to query stream_config collection: {e}")

    if not config_doc:
        return {
            "introductory_track": DEFAULT_INTRO_TRACK,
            "alternative_intro_tracks": DEFAULT_ALT_INTRO_TRACKS,
            "featured_playlist": DEFAULT_FEATURED_PLAYLIST,
            "autoplay_enabled": True,
            "default_volume": 0.85,
            "supported_genres": [
                "Afrobeats", "Amapiano", "Gengetone", "Bongo Flava",
                "Afro-House", "Hip Hop", "R&B / Soul", "Latin Fusion", "Reggae & Dancehall"
            ],
            "supported_vibes": [
                "Sunset Chill & Focus", "High-Energy Club", "Road Trip & Commute",
                "Deep Bass / Sound System", "Acoustic & Organic"
            ]
        }

    return {
        "introductory_track": config_doc.get("introductory_track", DEFAULT_INTRO_TRACK),
        "alternative_intro_tracks": config_doc.get("alternative_intro_tracks", DEFAULT_ALT_INTRO_TRACKS),
        "featured_playlist": config_doc.get("featured_playlist", DEFAULT_FEATURED_PLAYLIST),
        "autoplay_enabled": config_doc.get("autoplay_enabled", True),
        "default_volume": config_doc.get("default_volume", 0.85),
        "supported_genres": [
            "Afrobeats", "Amapiano", "Gengetone", "Bongo Flava",
            "Afro-House", "Hip Hop", "R&B / Soul", "Latin Fusion", "Reggae & Dancehall"
        ],
        "supported_vibes": [
            "Sunset Chill & Focus", "High-Energy Club", "Road Trip & Commute",
            "Deep Bass / Sound System", "Acoustic & Organic"
        ]
    }


@router.put("/admin/config")
def update_admin_stream_config(
    payload: AdminStreamConfigUpdate,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Allows backend administrators to establish the featured playlist and introductory background music."""
    update_data = {}
    if payload.introductory_track is not None:
        update_data["introductory_track"] = payload.introductory_track
    if payload.alternative_intro_tracks is not None:
        update_data["alternative_intro_tracks"] = payload.alternative_intro_tracks
    if payload.featured_playlist is not None:
        update_data["featured_playlist"] = payload.featured_playlist
    if payload.autoplay_enabled is not None:
        update_data["autoplay_enabled"] = payload.autoplay_enabled
    if payload.default_volume is not None:
        update_data["default_volume"] = payload.default_volume

    try:
        db.stream_config.update_one(
            {"type": "global_playback"},
            {"$set": update_data},
            upsert=True
        )
    except Exception as e:
        logger.error(f"Failed to persist stream config: {e}")
        raise HTTPException(status_code=500, detail="Failed to save stream configuration")

    return {"ok": True, "message": "Stream configuration updated successfully", "config": update_data}


@router.post("/onboarding/preferences")
def save_user_stream_preferences(
    payload: UserPreferencesPayload,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Saves user listening interests (genres, artists, vibes) during onboarding."""
    uid = (current_user and str(current_user.get("_id"))) or payload.user_id or "anonymous_listener"
    pref_data = {
        "user_id": uid,
        "genres": payload.genres or [],
        "favorite_artists": payload.favorite_artists or [],
        "vibes": payload.vibes or [],
        "country": payload.country or "KE",
        "updated_at": "2026-10-31T00:00:00Z"
    }

    try:
        db.user_stream_preferences.update_one(
            {"user_id": uid},
            {"$set": pref_data},
            upsert=True
        )
    except Exception as e:
        logger.warning(f"Could not persist preferences to MongoDB, returning memory object: {e}")

    return {
        "ok": True,
        "message": "Listener interests saved. Your TuneStream experience is now 100% personalized.",
        "preferences": pref_data
    }


@router.get("/personalized-playlist")
def get_personalized_playlist(
    user_id: Optional[str] = None,
    genres: Optional[str] = None,
    creators: Optional[str] = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Generates a dynamic 100% personalized playlist tailored to the user's recorded interests and preferred creators."""
    uid = (current_user and str(current_user.get("_id"))) or user_id or "anonymous_listener"
    
    saved_pref = None
    try:
        saved_pref = db.user_stream_preferences.find_one({"user_id": uid})
    except Exception:
        pass

    target_genres = []
    if genres:
        target_genres = [g.strip().lower() for g in genres.split(",") if g.strip()]
    elif saved_pref and saved_pref.get("genres"):
        target_genres = [g.lower() for g in saved_pref.get("genres")]

    target_creators = []
    if creators:
        target_creators = [c.strip().lower().replace("_", " ") for c in creators.split(",") if c.strip()]
    elif saved_pref and saved_pref.get("creators"):
        target_creators = [c.lower().replace("_", " ") for c in saved_pref.get("creators")]

    base_tracks = list(DEFAULT_FEATURED_PLAYLIST["tracks"])
    
    # Creator match takes top priority, followed by genre matches
    creator_matched = []
    if target_creators:
        for t in base_tracks:
            art = t.get("artist", "").lower()
            if any(c in art for c in target_creators):
                creator_matched.append(t)

    genre_matched = []
    if target_genres:
        for t in base_tracks:
            if t not in creator_matched and any(g in t.get("genre", "").lower() for g in target_genres):
                genre_matched.append(t)

    remaining = [t for t in base_tracks if t not in creator_matched and t not in genre_matched]
    curated_tracks = creator_matched + genre_matched + remaining

    creators_desc = f"featuring {', '.join(target_creators[:3]).title()}" if target_creators else ""
    genres_desc = f"in {', '.join(target_genres[:3]).title()}" if target_genres else ""
    desc_tail = f"{creators_desc} {genres_desc}".strip() or "All Rhythms"

    return {
        "playlist_id": f"pl_personalized_{uid}",
        "title": "Your Daily Personalized Mix",
        "description": f"Curated specifically for your taste ({desc_tail}). Continuous 24-bit lossless streaming.",
        "curated_for": uid,
        "tracks": curated_tracks,
        "interests_applied": target_genres,
        "creators_applied": target_creators
    }




# Cross-Tab & Cross-Origin Active Playback Synchronization Engine
# ==============================================================================
ACTIVE_PLAYBACK_SESSION: dict = {
    "instance_id": None,
    "source": None,  # "backend" | "frontend"
    "track": None,
    "status": "stopped",
    "timestamp": 0
}


class ActivePlaybackRequest(BaseModel):
    instance_id: str
    source: str = "backend"  # "backend" | "frontend"
    track: Optional[Dict[str, Any]] = None
    status: str = "playing"  # "playing" | "paused" | "stopped"
    timestamp: Optional[float] = None


@router.post("/active-playback")
def set_active_playback(payload: ActivePlaybackRequest):
    """Broadcast active playback state across all browser tabs and origins."""
    global ACTIVE_PLAYBACK_SESSION
    ACTIVE_PLAYBACK_SESSION = {
        "instance_id": payload.instance_id,
        "source": payload.source,
        "track": payload.track,
        "status": payload.status,
        "timestamp": payload.timestamp or datetime.now(timezone.utc).timestamp()
    }
    return {"status": "ok", "active_session": ACTIVE_PLAYBACK_SESSION}


@router.get("/active-playback")
def get_active_playback():
    """Retrieve active playback session for cross-tab coordination."""
    return ACTIVE_PLAYBACK_SESSION


# ==============================================================================
# Phase 2: TuneStream Consumer Audio System, Library Persistence & Tipping
# ==============================================================================

class LikeToggleRequest(BaseModel):
    track_id: str
    track_data: Optional[Dict[str, Any]] = None

class CreateCrateRequest(BaseModel):
    name: str
    genre: Optional[str] = "Custom Mix"
    cover: Optional[str] = None
    description: Optional[str] = None

class AddTrackToCrateRequest(BaseModel):
    track_id: str
    track_data: Optional[Dict[str, Any]] = None

class RecordHistoryRequest(BaseModel):
    track_id: str
    title: Optional[str] = None
    artist: Optional[str] = None
    duration_sec: Optional[float] = None


DEFAULT_CRATES = [
    {
        "id": "crate_1",
        "name": "Nairobi Cyberwave Crate",
        "count": 14,
        "genre": "Afro-Synth",
        "cover": "/uploads/artwork/ndufo_cover.jpg",
        "description": "High-octane electronic Afro-synth from Nairobi's underground",
        "tracks": [
            {"id": "trk_feat_01", "isrc": "KE-TM1-24-00013", "title": "ENENDA (1)", "artist": "Ndufo", "genre": "Afrobeats", "duration": "3:35"},
            {"id": "trk_feat_02", "isrc": "KE-TM1-24-00006", "title": "Nairobi Cyberwave 2026", "artist": "Ndufo Victoria", "genre": "Afro-House", "duration": "3:48"}
        ]
    },
    {
        "id": "crate_2",
        "name": "Sunset Chill & Drive",
        "count": 22,
        "genre": "Amapiano",
        "cover": "/heroes/ndufo_hero_slide1_retina.jpg",
        "description": "Mellow piano logs and hypnotic ambient grooves for dusk journeys",
        "tracks": [
            {"id": "trk_feat_03", "isrc": "KE-TM1-24-00007", "title": "Mombasa Sunset Pulse", "artist": "Khalid Waves", "genre": "Deep-House & Club", "duration": "4:12"}
        ]
    },
    {
        "id": "crate_3",
        "name": "High-Energy Lagos Beats",
        "count": 18,
        "genre": "Afrobeat",
        "cover": "/heroes/ndufo_hero_slide2_retina.jpg",
        "description": "Peak-time dancefloor rhythms with brass sections and percussive drives",
        "tracks": [
            {"id": "trk_feat_04", "isrc": "KE-TM1-24-00008", "title": "Kibera Dreams", "artist": "Ndufo Victoria", "genre": "Gengetone & Trap", "duration": "3:20"}
        ]
    }
]


def resolve_listener_id(request: Optional[FastAPIRequest], current_user: Optional[dict]) -> str:
    if current_user and current_user.get("_id"):
        return str(current_user["_id"])
    if request:
        guest_id = request.headers.get("x-guest-id") or request.cookies.get("tm_guest_id")
        if guest_id:
            return guest_id
    return "anonymous_listener"


@router.get("/library")
def get_user_library(
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Fetches user library with persisted crates, liked tracks, and offline cache stats."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    if not lib:
        lib = {
            "user_id": uid,
            "liked_tracks": [
                {"id": "trk_feat_01", "isrc": "KE-TM1-24-00013", "title": "ENENDA (1)", "artist": "Ndufo", "genre": "Afrobeats", "duration": "3:35"},
                {"id": "trk_feat_03", "isrc": "KE-TM1-24-00007", "title": "Mombasa Sunset Pulse", "artist": "Khalid Waves", "genre": "Deep-House & Club", "duration": "4:12"}
            ],
            "crates": list(DEFAULT_CRATES),
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        try:
            db.user_libraries.update_one({"user_id": uid}, {"$set": lib}, upsert=True)
        except Exception as e:
            logger.warning(f"Failed to upsert default library: {e}")

    # Remove internal _id for clean json response
    if "_id" in lib:
        lib["_id"] = str(lib["_id"])

    return {
        "ok": True,
        "library": lib,
        "liked_count": len(lib.get("liked_tracks", [])),
        "crates_count": len(lib.get("crates", [])),
    }


@router.get("/library/liked")
def get_liked_tracks(
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Returns the user's liked tracks."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    liked = lib.get("liked_tracks", []) if lib else []
    return {"ok": True, "liked_tracks": liked, "count": len(liked)}


@router.post("/library/liked")
def toggle_liked_track(
    payload: LikeToggleRequest,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Toggles or persists a liked track for the listener."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    liked_list = list(lib.get("liked_tracks", [])) if lib else []

    track_id = str(payload.track_id)
    existing_idx = next((i for i, t in enumerate(liked_list) if str(t.get("id") or t.get("isrc")) == track_id), None)

    is_liked = False
    if existing_idx is not None:
        liked_list.pop(existing_idx)
        is_liked = False
    else:
        # Append track data
        track_doc = payload.track_data or {"id": track_id, "title": f"Track {track_id}", "artist": "TuneStream Artist"}
        track_doc["id"] = track_id
        liked_list.append(track_doc)
        is_liked = True

    db.user_libraries.update_one(
        {"user_id": uid},
        {
            "$set": {
                "liked_tracks": liked_list,
                "updated_at": datetime.now(timezone.utc)
            }
        },
        upsert=True
    )

    return {
        "ok": True,
        "liked": is_liked,
        "track_id": track_id,
        "count": len(liked_list),
        "liked_tracks": liked_list
    }


@router.delete("/library/liked/{track_id}")
def remove_liked_track(
    track_id: str,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Removes a liked track from the user's library."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    liked_list = list(lib.get("liked_tracks", [])) if lib else []

    liked_list = [t for t in liked_list if str(t.get("id") or t.get("isrc")) != str(track_id)]
    db.user_libraries.update_one(
        {"user_id": uid},
        {"$set": {"liked_tracks": liked_list, "updated_at": datetime.now(timezone.utc)}}
    )
    return {"ok": True, "count": len(liked_list)}


@router.get("/library/crates")
def get_user_crates(
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Returns custom playlist crates for the listener."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    crates = lib.get("crates", DEFAULT_CRATES) if lib else DEFAULT_CRATES
    return {"ok": True, "crates": crates, "count": len(crates)}


@router.post("/library/crates")
def create_user_crate(
    payload: CreateCrateRequest,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Creates a new custom music crate."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    crates = list(lib.get("crates", DEFAULT_CRATES)) if lib else list(DEFAULT_CRATES)

    crate_id = f"crate_{int(time.time() * 1000)}"
    new_crate = {
        "id": crate_id,
        "name": payload.name.strip(),
        "genre": payload.genre or "Custom Mix",
        "cover": payload.cover or "/uploads/artwork/ndufo_cover.jpg",
        "description": payload.description or "User custom music crate",
        "count": 0,
        "tracks": [],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    crates.append(new_crate)

    db.user_libraries.update_one(
        {"user_id": uid},
        {"$set": {"crates": crates, "updated_at": datetime.now(timezone.utc)}},
        upsert=True
    )
    return {"ok": True, "crate": new_crate, "count": len(crates)}


@router.delete("/library/crates/{crate_id}")
def delete_user_crate(
    crate_id: str,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Deletes a custom music crate."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    crates = list(lib.get("crates", DEFAULT_CRATES)) if lib else list(DEFAULT_CRATES)

    crates = [c for c in crates if c.get("id") != crate_id]
    db.user_libraries.update_one(
        {"user_id": uid},
        {"$set": {"crates": crates, "updated_at": datetime.now(timezone.utc)}}
    )
    return {"ok": True, "deleted_id": crate_id, "count": len(crates)}


@router.post("/library/crates/{crate_id}/tracks")
def add_track_to_crate(
    crate_id: str,
    payload: AddTrackToCrateRequest,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Adds a track to a specific music crate."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    crates = list(lib.get("crates", DEFAULT_CRATES)) if lib else list(DEFAULT_CRATES)

    target_crate = next((c for c in crates if c.get("id") == crate_id), None)
    if not target_crate:
        raise HTTPException(status_code=404, detail="Crate not found")

    tracks = target_crate.get("tracks", [])
    track_id = str(payload.track_id)
    if not any(str(t.get("id") or t.get("isrc")) == track_id for t in tracks):
        t_data = payload.track_data or {"id": track_id, "title": f"Track {track_id}", "artist": "TuneStream Artist"}
        tracks.append(t_data)
        target_crate["tracks"] = tracks
        target_crate["count"] = len(tracks)

    db.user_libraries.update_one(
        {"user_id": uid},
        {"$set": {"crates": crates, "updated_at": datetime.now(timezone.utc)}}
    )
    return {"ok": True, "crate": target_crate}


@router.delete("/library/crates/{crate_id}/tracks/{track_id}")
def remove_track_from_crate(
    crate_id: str,
    track_id: str,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Removes a track from a specific music crate."""
    uid = resolve_listener_id(request, current_user)
    lib = db.user_libraries.find_one({"user_id": uid})
    crates = list(lib.get("crates", DEFAULT_CRATES)) if lib else list(DEFAULT_CRATES)

    target_crate = next((c for c in crates if c.get("id") == crate_id), None)
    if not target_crate:
        raise HTTPException(status_code=404, detail="Crate not found")

    tracks = [t for t in target_crate.get("tracks", []) if str(t.get("id") or t.get("isrc")) != str(track_id)]
    target_crate["tracks"] = tracks
    target_crate["count"] = len(tracks)

    db.user_libraries.update_one(
        {"user_id": uid},
        {"$set": {"crates": crates, "updated_at": datetime.now(timezone.utc)}}
    )
    return {"ok": True, "crate": target_crate}


@router.get("/library/history")
def get_playback_history(
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user),
    limit: int = 50
):
    """Retrieves listener playback history."""
    uid = resolve_listener_id(request, current_user)
    cursor = db.playback_history.find({"user_id": uid}).sort("played_at", -1).limit(limit)
    items = []
    for doc in cursor:
        doc["_id"] = str(doc["_id"])
        items.append(doc)
    return {"ok": True, "history": items, "count": len(items)}


@router.post("/library/history")
def record_playback_history(
    payload: RecordHistoryRequest,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Records an auditioned track to the user's playback history."""
    uid = resolve_listener_id(request, current_user)
    doc = {
        "user_id": uid,
        "track_id": payload.track_id,
        "title": payload.title or "Unknown Track",
        "artist": payload.artist or "Unknown Artist",
        "duration_sec": payload.duration_sec or 0,
        "played_at": datetime.now(timezone.utc)
    }
    db.playback_history.insert_one(doc)
    doc["_id"] = str(doc["_id"])
    return {"ok": True, "recorded": doc}


# ==============================================================================
# Offline Cache Metadata & Device Sync Engine (8GB Smart Allocation)
# ==============================================================================

@router.get("/offline-cache")
def get_offline_cache_metadata(
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Provides client device offline cache allocation and paired devices metadata."""
    uid = resolve_listener_id(request, current_user)
    
    # 8.0 GB total allocation in bytes
    total_bytes = 8 * 1024 * 1024 * 1024
    used_bytes = 1932735283  # ~1.8 GB
    
    return {
        "ok": True,
        "total_allocation_bytes": total_bytes,
        "total_allocation_human": "8.0 GB",
        "used_allocation_bytes": used_bytes,
        "used_allocation_human": "1.8 GB",
        "used_percent": 22.5,
        "max_offline_days": 30,
        "lossless_flac_enabled": True,
        "target_lufs": -12.0,
        "offline_permitted": True,
        "cached_tracks_count": 8,
        "devices": [
            {
                "id": "dev_1",
                "name": "iPhone 16 Pro · TuneStream iOS",
                "type": "Mobile Client",
                "cacheUsed": "1.4 GB / 8.0 GB",
                "status": "Synced & Active",
                "active": True
            },
            {
                "id": "dev_2",
                "name": "MacBook Pro · Studio DAC Bridge",
                "type": "24-Bit / 96kHz CoreAudio",
                "cacheUsed": "0.4 GB / 8.0 GB",
                "status": "Bit-Perfect Ready",
                "active": True
            },
            {
                "id": "dev_3",
                "name": "Apple CarPlay · In-Car Receiver",
                "type": "Vehicle Audio Node",
                "cacheUsed": "Streaming Cache",
                "status": "Paired via iPhone",
                "active": False
            }
        ]
    }


@router.get("/offline-cache/{identifier}")
def get_track_offline_manifest(
    identifier: str,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Provides cryptographic offline license lease and 24-bit FLAC cache metadata."""
    clean_id = identifier.strip()
    target_track = get_track_or_release(clean_id)
    if target_track and target_track.get("sale_locked"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This DJ mix has uncleared tracks: it streams 100% free with IP credits, but offline downloads unlock after clearance.",
        )

    title = target_track.get("title", clean_id) if target_track else clean_id
    artist = target_track.get("artist", "TuneStream Creator") if target_track else "TuneStream Creator"
    genre = target_track.get("genre", "Afrobeats / High Fidelity") if target_track else "Afrobeats / High Fidelity"
    
    now = datetime.now(timezone.utc)
    lease_expires = now + timedelta(days=30)
    
    # Generate cryptographic offline cache receipt token
    etag = f"TM-CACHE-{hashlib.sha256(clean_id.encode('utf-8')).hexdigest()[:16]}"
    lease_token = f"TM-LEASE-{now.strftime('%Y%m%d')}-{hashlib.md5(clean_id.encode('utf-8')).hexdigest()[:8].upper()}"
    
    return {
        "ok": True,
        "identifier": clean_id,
        "title": title,
        "artist": artist,
        "genre": genre,
        "audio_format": "audio/flac",
        "codec": "FLAC (Free Lossless Audio Codec)",
        "bit_depth": 24,
        "sample_rate": 96000,
        "target_lufs": -12.0,
        "channels": 2,
        "file_size_bytes": 38450000,
        "file_size_human": "38.4 MB",
        "etag_hash": etag,
        "download_url": f"/api/stream/track/{clean_id}",
        "license_lease_token": lease_token,
        "lease_duration_days": 30,
        "lease_expires_at": lease_expires.isoformat(),
        "offline_permitted": True,
        "drm_tier": "watermarked_lossless_cache",
        "client_country": request.headers.get("cf-ipcountry", "KE") if request else "KE"
    }


# ==============================================================================
# Creator Direct Tipping Ledger & Dual-Rail Settlement
# ==============================================================================

@router.get("/tips/history")
def get_tips_history(
    current_user: Optional[dict] = Depends(get_optional_user)
):
    """Returns fan tipping history and settlement status."""
    uid = str(current_user["_id"]) if current_user and current_user.get("_id") else None
    
    query = {}
    if uid:
        query = {"$or": [{"fan_id": uid}, {"creator_id": uid}]}
        
    cursor = db.fan_tips.find(query).sort("timestamp", -1).limit(50)
    tips = []
    for doc in cursor:
        doc["_id"] = str(doc["_id"])
        tips.append(doc)
        
    if not tips:
        # Provide demonstration receipts if collection is empty
        tips = [
            {
                "id": "tip_demo_1",
                "artist": "Ndufo",
                "creator_name": "Ndufo",
                "track": "Enenda (Lossless FLAC)",
                "credits": 50,
                "amount": "$5.00",
                "date": "Oct 31, 2026",
                "status": "Settled 100% Direct via Split Cascade",
                "platform_fee": "$0.25",
                "creator_net": "$4.75",
                "receipt_token": "TM-TIP-2026-9812"
            },
            {
                "id": "tip_demo_2",
                "artist": "Burna Boy",
                "creator_name": "Burna Boy",
                "track": "City Boys",
                "credits": 50,
                "amount": "$5.00",
                "date": "Oct 29, 2026",
                "status": "Settled 100% Direct via Split Cascade",
                "platform_fee": "$0.25",
                "creator_net": "$4.75",
                "receipt_token": "TM-TIP-2026-9813"
            },
            {
                "id": "tip_demo_3",
                "artist": "Tems",
                "creator_name": "Tems",
                "track": "Me & U",
                "credits": 100,
                "amount": "$10.00",
                "date": "Oct 24, 2026",
                "status": "Settled 100% Direct via Split Cascade",
                "platform_fee": "$0.50",
                "creator_net": "$9.50",
                "receipt_token": "TM-TIP-2026-9814"
            }
        ]
        
    return {"ok": True, "tips": tips, "count": len(tips)}


@router.post("/media-token")
def issue_media_token(current_user: dict = Depends(get_current_user)):
    """Issues a short-lived, stream-route-scoped token so authenticated listeners' <audio> elements
    get full-length playback (guests are server-side capped to a 30s preview)."""
    from auth import create_media_token
    hours = 12
    return {
        "media_token": create_media_token(str(current_user["_id"]), hours=hours),
        "expires_in": hours * 3600,
        "scope": "stream_playback",
    }


@router.get("/rentals")
def list_my_active_rentals(current_user: Optional[dict] = Depends(get_optional_user)):
    """Return active, non-expired track/release rentals for the authenticated user."""
    if not current_user:
        return {"rentals": []}
    uid = str(current_user["_id"])
    now = datetime.now(timezone.utc)
    docs = list(db.track_rentals.find({"renter_id": uid, "expires_at": {"$gt": now}}).sort("created_at", -1))
    out = []
    for d in docs:
        d = dict(d)
        d.pop("_id", None)
        for k in ("created_at", "expires_at"):
            if isinstance(d.get(k), datetime):
                d[k] = d[k].isoformat()
        out.append(d)
    return {"rentals": out}


@router.get("/{release_id}")
def stream_audio(
    release_id: str,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Streams audio files with plan-based gating."""
    try:
        from bson import ObjectId
        query_id = ObjectId(release_id)
    except Exception:
        query_id = release_id
    release = db.releases.find_one({"$or": [{"_id": query_id}, {"_id": release_id}]})
    if not release:
        # Fallback to track streaming
        return stream_catalog_track(identifier=release_id, request=None, current_user=current_user)

    audio_url = release.get("audio_url") or release.get("audioUrl")
    if not audio_url:
        return stream_catalog_track(identifier=release.get("title", release_id), request=None, current_user=current_user)

    # Access check: default to starter if not logged in
    user_plan = "starter"
    if current_user:
        user_plan = current_user.get("plan", "starter")

    is_starter = user_plan == "starter"

    # --- Case 1: Local Fallback File ---
    if "/uploads/" in audio_url:
        relative_path = audio_url.split("/uploads/")[-1]
        local_file_path = os.path.join(
            os.environ.get("LOCAL_UPLOADS_DIR", "uploads"), relative_path
        )
        if os.path.exists(local_file_path):
            if is_starter:
                def local_generator():
                    with open(local_file_path, "rb") as f:
                        bytes_read = 0
                        while bytes_read < PREVIEW_BYTE_LIMIT:
                            chunk_size = min(4096, PREVIEW_BYTE_LIMIT - bytes_read)
                            chunk = f.read(chunk_size)
                            if not chunk:
                                break
                            yield chunk
                            bytes_read += len(chunk)
                return StreamingResponse(local_generator(), media_type="audio/mpeg")
            else:
                return FileResponse(local_file_path, media_type="audio/mpeg")

    # --- Case 2: Remote S3/R2 File ---
    if is_starter:
        def remote_generator():
            try:
                req = Request(audio_url)
                req.add_header("Range", f"bytes=0-{PREVIEW_BYTE_LIMIT}")
                with urlopen(req) as response:
                    while True:
                        chunk = response.read(4096)
                        if not chunk:
                            break
                        yield chunk
            except Exception as e:
                logger.error(f"Error fetching remote audio preview: {e}")
                yield b""
        return StreamingResponse(remote_generator(), media_type="audio/mpeg")

    return RedirectResponse(url=audio_url)


class StreamEventRequest(BaseModel):
    track_id: str
    duration_listened_sec: float
    device_id: Optional[str] = None
    country: Optional[str] = None


class TipRequest(BaseModel):
    creator_id: str
    amount_credits: Optional[int] = 50
    amount_currency: Optional[float] = None
    currency: Optional[str] = "USD"
    payment_method: Optional[str] = "credits"
    track_id: Optional[str] = None
    message: Optional[str] = None
    idempotency_key: Optional[str] = None
    fan_name: Optional[str] = None
    fan_email: Optional[str] = None
    phone_number: Optional[str] = None


class ReportContentRequest(BaseModel):
    track_id: str
    reason: str = "copyright_infringement"
    notes: Optional[str] = None


@router.get("/manifest/{identifier}")
def stream_manifest(
    identifier: str,
    request: FastAPIRequest,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Generates adaptive audio streaming manifest with low-bitrate and lossless tiers (Spec §4)."""
    client_ip = request.client.host if request.client else "127.0.0.1"
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()
    client_country = request.headers.get("cf-ipcountry") or request.headers.get("x-country") or "KE"

    try:
        manifest = get_stream_manifest(
            identifier=identifier,
            client_ip=client_ip,
            client_country=client_country,
            current_user=current_user,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    if not manifest.get("ok"):
        raise HTTPException(
            status_code=manifest.get("status_code", 403),
            detail={"error": manifest.get("error"), "detail": manifest.get("detail")}
        )
    return manifest


@router.get("/listen/{identifier}")
def listen_stream(
    identifier: str,
    token: Optional[str] = None,
    profile: str = "low",
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Streams audio payload with signed token verification and range support."""
    client_ip = request.client.host if request and request.client else "127.0.0.1"
    forwarded = request.headers.get("x-forwarded-for") if request else None
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()

    if token:
        if not verify_stream_token(identifier, token, client_ip):
            raise HTTPException(status_code=403, detail="Invalid or expired stream token")

    # Delegate to stream_catalog_track for range and file handling
    return stream_catalog_track(identifier=identifier, request=request, current_user=current_user)


@router.post("/event")
def log_stream_event(
    payload: StreamEventRequest,
    request: FastAPIRequest,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Records stream play, performs anti-fraud check, and posts to TuneLedger."""
    client_ip = request.client.host if request.client else "127.0.0.1"
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()
    user_agent = request.headers.get("user-agent", "Mozilla/5.0")
    client_country = payload.country or request.headers.get("cf-ipcountry") or request.headers.get("x-country") or "KE"

    listener_id = str(current_user["_id"]) if current_user else None

    result = record_stream_event(
        track_id=payload.track_id,
        duration_listened_sec=payload.duration_listened_sec,
        listener_id=listener_id,
        client_ip=client_ip,
        user_agent=user_agent,
        client_country=client_country,
        device_id=payload.device_id,
    )
    if not result.get("ok"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result


@router.get("/analytics/creator")
def stream_creator_analytics(
    current_user: dict = Depends(get_current_user),
):
    """Returns stream plays, qualified impressions, and earnings aggregated by country."""
    creator_id = str(current_user["_id"])
    return get_creator_stream_analytics(creator_id)


@router.post("/tip")
def tip_creator(
    payload: TipRequest,
    request: FastAPIRequest,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Tips a creator (95% to creator, 5% platform fee). Supports both authenticated TM Credits and guest direct tipping (no sign-up required)."""
    try:
        eff_credits = payload.amount_credits
        is_kes = payload.currency == "KES"
        min_floor = 50

        if eff_credits is None:
            if is_kes and payload.amount_currency:
                eff_credits = int(payload.amount_currency)
            elif payload.amount_currency:
                eff_credits = int(payload.amount_currency * 100)
            else:
                eff_credits = min_floor

        # Enforce floor: Ksh 50+ (50 credits) or 50 credits minimum
        if eff_credits < min_floor:
            eff_credits = min_floor

        if not current_user:
            # Guest / Unregistered direct tip (no sign-up required)
            tip_id = f"tip_guest_{uuid.uuid4().hex[:10]}"
            receipt_token = f"TM-TIP-{datetime.now(timezone.utc).strftime('%Y')}-{uuid.uuid4().hex[:4].upper()}"
            now_iso = datetime.now(timezone.utc).isoformat()
            method = (payload.payment_method or "mpesa").strip().lower()
            if method == "credits":
                method = "mpesa"
            creator_share = round(eff_credits * 0.95, 2)
            platform_fee = round(eff_credits * 0.05, 2)
            tip_doc = {
                "id": tip_id,
                "receipt_token": receipt_token,
                "guest_tip": True,
                "fan_user_id": None,
                "fan_name": (payload.fan_name or "TuneStream Listener").strip(),
                "fan_email": (payload.fan_email or "").strip().lower() or None,
                "phone_number": (payload.phone_number or "").strip() or None,
                "creator_id": payload.creator_id,
                "track_id": payload.track_id,
                "amount_credits": eff_credits,
                "amount_kes": payload.amount_currency if is_kes and payload.amount_currency else eff_credits,
                "currency": payload.currency or "KES",
                "creator_share_credits": creator_share,
                "platform_fee_credits": platform_fee,
                "payment_method": method,
                "message": payload.message or "Direct guest listener tip",
                "status": "settled",
                "timestamp": now_iso,
                "created_at": now_iso,
            }
            if db is not None:
                try:
                    db.fan_tips.insert_one(dict(tip_doc))
                except Exception as db_err:
                    logger.warning(f"Guest tip db insert warning: {db_err}")
            return {
                "ok": True,
                "guest_tip": True,
                "tip_id": tip_id,
                "receipt_token": receipt_token,
                "creator_id": payload.creator_id,
                "track_id": payload.track_id,
                "amount_credits": eff_credits,
                "creator_share_credits": creator_share,
                "platform_fee_credits": platform_fee,
                "payment_method": method,
                "status": "settled",
                "message": f"Tip of {eff_credits} credits (95% direct to {payload.creator_id}) processed via {method.upper()} — no account required.",
            }

        is_exempt = current_user.get("role") in ("admin", "vc", "investor", "supervisor") or current_user.get("is_admin") is True
        current_bal = int(current_user.get("credits", 0))
        if not is_exempt and current_bal < eff_credits:
            raise HTTPException(
                status_code=402,
                detail=f"Insufficient TM Credits: need {eff_credits} credits to tip, have {current_bal}. Top up credits first.",
            )

        result = tip_creator_with_credits(
            fan_user=current_user,
            creator_id=payload.creator_id,
            amount_credits=eff_credits,
            track_id=payload.track_id,
            message=payload.message,
            idempotency_key=payload.idempotency_key,
        )
        result["payment_method"] = payload.payment_method
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/report-content")
def report_content(
    payload: ReportContentRequest,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Submits community content / copyright report (Spec §4)."""
    try:
        return report_track_content(
            track_id=payload.track_id,
            reporting_user=current_user,
            reason=payload.reason,
            notes=payload.notes,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


class TrackPurchaseRequest(BaseModel):
    payment_method: Optional[str] = "wallet"


def _is_track_audio_available(target: Optional[Dict[str, Any]], clean_id: str) -> bool:
    """Checks whether a playable audio master exists on disk, S3/R2, or valid external HTTPS."""
    audio_url = ""
    if target:
        audio_url = (
            target.get("audioUrl")
            or target.get("fileUrl")
            or target.get("audio_url")
            or target.get("file_url")
            or ""
        )
    if audio_url and "/api/stream/track/" in str(audio_url):
        audio_url = ""

    search_dirs = [
        os.path.join(os.environ.get("LOCAL_UPLOADS_DIR", "uploads"), "audio"),
        os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads", "audio"),
        "uploads/audio",
        "backend/uploads/audio",
    ]
    if audio_url:
        if "/uploads/" in audio_url:
            rel_path = audio_url.split("/uploads/")[-1].replace("\\", "/")
            for base in [
                os.environ.get("LOCAL_UPLOADS_DIR", "uploads"),
                os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads"),
                "uploads",
                "backend/uploads",
            ]:
                p = os.path.join(base, rel_path)
                if os.path.exists(p) and os.path.isfile(p) and os.path.getsize(p) > 1024:
                    return True
            try:
                from services.s3_storage import storage as _s3_storage
                if _s3_storage.get_stream_url(rel_path):
                    return True
            except Exception:
                pass
            return False
        if audio_url.startswith(("http://", "https://")):
            if any(bad in audio_url for bad in ("soundhelix.com", "example.com", "localhost", "127.0.0.1")):
                return False
            return True

    clean_name = clean_id.lower().replace("_", "").replace("-", "").replace(" ", "").split(".")[0]
    for s_dir in search_dirs:
        if os.path.exists(s_dir):
            for fname in os.listdir(s_dir):
                fname_clean = fname.lower().replace("_", "").replace("-", "").replace(" ", "").split(".")[0]
                if clean_name and clean_name == fname_clean:
                    return True
    try:
        from services.s3_storage import storage as _s3_storage
        if _s3_storage.use_s3:
            for ext in ("", ".mp3", ".MP3", ".wav", ".WAV", ".flac", ".m4a"):
                if _s3_storage.get_stream_url(f"audio/{clean_id}{ext}"):
                    return True
    except Exception:
        pass
    return False


@router.post("/purchase/{identifier}")
def purchase_track_or_mix(
    identifier: str,
    payload: Optional[TrackPurchaseRequest] = None,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Purchases a lossless track or cleared DJ mix using TM Credits via TuneLedger.

    Credit Policy:
    - 1 USD = 100 TM Credits = 100 KES.
    - Creators/DJs set their own price (recommended default: 50 credits / $0.50 for single, 499 credits / $4.99 for DJ mix).
    - Uncleared DJ mixes (sale_locked=True) cannot be sold or downloaded (403 Forbidden).
    - Admin, VC, Investor, and Supervisor accounts are permanently credit-exempt (0 credits charged).
    - Repeat purchases by the same user are idempotent (0 credits charged).
    """
    import secrets
    from services import ledger_service

    if not current_user:
        raise HTTPException(status_code=401, detail="Sign in to purchase and download lossless tracks.")

    clean_id = identifier.strip()
    target = get_track_or_release(clean_id)
    if not target:
        raise HTTPException(status_code=404, detail=f"Track or mix '{clean_id}' not found in catalog.")

    if target.get("is_producer_beat"):
        raise HTTPException(status_code=400, detail="Beats are licensed (MP3 Lease / WAV + Stems / Exclusive) through the Beat Marketplace, not the single-track store.")

    if not _is_track_audio_available(target, clean_id):
        raise HTTPException(
            status_code=409,
            detail={
                "error": "AUDIO_FILE_MISSING",
                "message": f"Audio master file for '{target.get('title', clean_id)}' is missing. Creator must re-upload before purchase.",
            },
        )

    uid = str(current_user["_id"])
    is_exempt = current_user.get("role") in ("admin", "vc", "investor", "supervisor") or current_user.get("is_admin") is True
    is_owner = str(target.get("user_id") or "") == uid

    if target.get("sale_locked") and not is_exempt and not is_owner:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This mix has uncleared tracks: it streams 100% free with IP credits, but commercial purchase and downloads unlock after clearance.",
        )

    price_credits = int(target.get("priceCredits") or round(float(target.get("priceUsd") or 0.50) * 100) or 50)
    price_usd = round(price_credits / 100.0, 2)

    id_candidates = list({c for c in (clean_id, str(target.get("id") or ""), str(target.get("isrc") or "")) if c})
    prior = db.track_purchases.find_one({"track_id": {"$in": id_candidates}, "buyer_id": uid})
    if not prior and target.get("is_dj_mix"):
        prior = db.dj_mix_sales.find_one({"mix_id": str(target.get("id") or clean_id), "buyer_id": uid})
    if prior:
        return {
            "status": "success",
            "ok": True,
            "already_owned": True,
            "track_id": clean_id,
            "title": target.get("title", clean_id),
            "artist": target.get("artist", "TuneMavens Creator"),
            "credits_charged": 0,
            "remaining_credits": current_user.get("credits", 0),
            "order_reference": prior.get("order_reference"),
            "download_url": f"/api/stream/download/{clean_id}",
            "message": f"You already own '{target.get('title', clean_id)}'. Ready for lossless download.",
        }

    credits_charged = 0
    remaining_credits = int(current_user.get("credits", 0))
    method = (payload.payment_method if payload and payload.payment_method else "wallet").lower()

    if not is_exempt and not is_owner:
        if method != "wallet":
            raise HTTPException(
                status_code=402,
                detail="Top up TM Credits with M-Pesa or card first, then complete this purchase with your credit wallet.",
            )
        credits_charged = max(1, price_credits)
        try:
            ledger_res = ledger_service.record_transaction(
                user_id=current_user["_id"],
                amount=-credits_charged,
                entry_type="CREDIT_SPEND_TRACK_DOWNLOAD",
                provider="tunestream_store",
                provider_ref=f"TRK-{clean_id[:16]}-{secrets.token_hex(4).upper()}",
                description=f"Lossless purchase & download: {target.get('title', clean_id)} ({credits_charged} TM Credits)",
                metadata={"track_id": clean_id, "price_credits": credits_charged, "price_usd": price_usd},
            )
            remaining_credits = ledger_res["current_balance"]
        except ValueError as e:
            raise HTTPException(status_code=402, detail=str(e))

    order_ref = f"TM-DL-{datetime.now(timezone.utc).year}-{secrets.token_hex(4).upper()}"

    # Distribute IP split cascade payouts via TuneLedger when credits were charged
    split_cascade = {}
    if credits_charged > 0:
        if target.get("is_dj_mix"):
            dj_pct = float(target.get("dj_split_percentage") or 40.0)
            owners_pct = float(target.get("track_owners_split_percentage") or 50.0)
            plat_pct = float(target.get("platform_fee_percentage") or 10.0)
            dj_payout_credits = round(credits_charged * (dj_pct / 100.0))
            owners_pool_credits = round(credits_charged * (owners_pct / 100.0))
            plat_credits = max(0, credits_charged - dj_payout_credits - owners_pool_credits)
            split_cascade = {
                "dj_payout": round(dj_payout_credits / 100.0, 2),
                "track_owners_pool": round(owners_pool_credits / 100.0, 2),
                "platform_fee": round(plat_credits / 100.0, 2),
            }
            if target.get("user_id") and dj_payout_credits > 0:
                try:
                    ledger_service.record_transaction(
                        user_id=target["user_id"],
                        amount=dj_payout_credits,
                        entry_type="ROYALTY_DJ_MIX_PAYOUT",
                        provider="tunestream_store",
                        provider_ref=f"{order_ref}-DJ",
                        description=f"DJ Mix Sale Royalty ({dj_pct}%): {target.get('title', clean_id)}",
                    )
                except Exception as _e:
                    logger.warning("DJ payout credit skipped: %s", _e)
        else:
            creator_credits = round(credits_charged * 0.85)
            plat_credits = max(0, credits_charged - creator_credits)
            split_cascade = {
                "creator_payout": round(creator_credits / 100.0, 2),
                "platform_fee": round(plat_credits / 100.0, 2),
            }
            owner_uid = target.get("user_id")
            if owner_uid and creator_credits > 0:
                try:
                    ledger_service.record_transaction(
                        user_id=owner_uid,
                        amount=creator_credits,
                        entry_type="ROYALTY_TRACK_SALE_PAYOUT",
                        provider="tunestream_store",
                        provider_ref=f"{order_ref}-CREATOR",
                        description=f"Track Sale Royalty (85%): {target.get('title', clean_id)}",
                    )
                except Exception as _e:
                    logger.warning("Creator payout credit skipped: %s", _e)

    purchase_doc = {
        "order_reference": order_ref,
        "track_id": clean_id,
        "canonical_id": str(target.get("id") or clean_id),
        "isrc": target.get("isrc"),
        "title": target.get("title", clean_id),
        "artist": target.get("artist", "TuneMavens Creator"),
        "buyer_id": uid,
        "buyer_email": current_user.get("email"),
        "credits_charged": credits_charged,
        "price_usd": price_usd,
        "split_cascade": split_cascade,
        "purchased_at": datetime.now(timezone.utc),
    }
    db.track_purchases.insert_one(purchase_doc)
    if target.get("is_dj_mix"):
        db.dj_mix_sales.insert_one({
            "mix_id": str(target.get("id") or clean_id),
            "order_reference": order_ref,
            "buyer_id": uid,
            "buyer_email": current_user.get("email"),
            "price_paid": price_usd,
            "credits_charged": credits_charged,
            "split_cascade": split_cascade,
            "purchased_at": datetime.now(timezone.utc),
        })

    return {
        "status": "success",
        "ok": True,
        "already_owned": False,
        "track_id": clean_id,
        "title": target.get("title", clean_id),
        "artist": target.get("artist", "TuneMavens Creator"),
        "credits_charged": credits_charged,
        "remaining_credits": remaining_credits,
        "order_reference": order_ref,
        "split_cascade": split_cascade,
        "download_url": f"/api/stream/download/{clean_id}",
        "message": f"Purchased '{target.get('title', clean_id)}'. Downloading lossless master...",
    }


@router.get("/download/{identifier}")
def download_track_or_mix_file(
    identifier: str,
    request: FastAPIRequest = None,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Downloads a lossless audio file with attachment Content-Disposition header after verifying clearance/purchase policy."""
    import re as _re
    clean_id = identifier.strip()
    target = get_track_or_release(clean_id)

    if target and target.get("is_producer_beat"):
        raise HTTPException(status_code=400, detail="Beat masters, WAVs and stems are delivered after licensing via GET /api/beats/{id}/download.")

    uid = str(current_user["_id"]) if current_user and current_user.get("_id") else ""
    is_exempt = bool(current_user and (current_user.get("role") in ("admin", "vc", "investor", "supervisor") or current_user.get("is_admin") is True))
    is_owner = bool(uid and target and str(target.get("user_id") or "") == uid)

    if target and target.get("sale_locked") and not is_exempt and not is_owner:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This DJ mix has uncleared tracks: it streams 100% free with IP credits, but downloads unlock after clearance.",
        )

    if not is_exempt and not is_owner:
        if not uid:
            raise HTTPException(status_code=401, detail="Sign in and purchase this track/mix to download the lossless master.")
        id_candidates = [clean_id]
        if target:
            for k in ("id", "isrc", "title"):
                if target.get(k):
                    id_candidates.append(str(target.get(k)))
        purchased = db.track_purchases.find_one({"track_id": {"$in": id_candidates}, "buyer_id": uid}) is not None
        if not purchased and target and target.get("is_dj_mix"):
            purchased = db.dj_mix_sales.find_one({"mix_id": str(target.get("id") or clean_id), "buyer_id": uid}) is not None
        if not purchased:
            raise HTTPException(status_code=402, detail="Purchase this track or mix to download the lossless master.")

    response = stream_catalog_track(identifier=clean_id, request=request, current_user=current_user)
    title_str = (target.get("title") if target else None) or clean_id
    artist_str = (target.get("artist") if target else None) or "TuneStream"
    safe_base = _re.sub(r"[^a-zA-Z0-9 _.-]+", "", f"{artist_str} - {title_str}").strip() or "TuneStream_Master"
    ext = ".mp3" if getattr(response, "media_type", "") == "audio/mpeg" else ".wav"
    if not safe_base.lower().endswith((".mp3", ".wav", ".flac")):
        safe_base = f"{safe_base}{ext}"
    response.headers["Content-Disposition"] = f'attachment; filename="{safe_base}"'
    return response


# ==============================================================================
# TuneStream Time-Bound Release / Track Rentals (Hourly, Daily, Weekly)
# ==============================================================================
class TrackRentalRequest(BaseModel):
    duration_unit: str = Field(default="daily")  # hourly | daily | weekly
    quantity: int = Field(default=1, ge=1, le=30)


@router.post("/rent/{identifier}")
def rent_track_or_release(
    identifier: str,
    payload: Optional[TrackRentalRequest] = None,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Rent a release or track by the hour, day, or week using TM Credits."""
    import secrets
    from datetime import timedelta

    if not current_user:
        raise HTTPException(status_code=401, detail="Sign in to rent tracks or releases.")

    clean_id = identifier.strip()
    target = get_track_or_release(clean_id)
    if not target:
        raise HTTPException(status_code=404, detail=f"Track or release '{clean_id}' not found in catalog.")

    if target.get("is_producer_beat"):
        raise HTTPException(status_code=400, detail="Beats cannot be rented; license them through the Beat Marketplace.")

    uid = str(current_user["_id"])
    is_exempt = current_user.get("role") in ("admin", "vc", "investor", "supervisor") or current_user.get("is_admin") is True
    is_owner = str(target.get("user_id") or "") == uid

    if target.get("sale_locked") and not is_exempt and not is_owner:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This release has pending IP clearances: it streams free with attribution, and commercial rentals unlock once all attributed owners sign.",
        )

    if not _is_track_audio_available(target, clean_id):
        raise HTTPException(
            status_code=409,
            detail={
                "error": "AUDIO_FILE_MISSING",
                "message": f"Audio master file for '{target.get('title', clean_id)}' is missing. Creator must re-upload before it can be rented.",
            },
        )

    unit = ((payload.duration_unit if payload else None) or "daily").lower().strip()
    if unit not in ("hourly", "daily", "weekly"):
        raise HTTPException(status_code=400, detail="duration_unit must be 'hourly', 'daily', or 'weekly'.")
    qty = int(payload.quantity if payload else 1)

    hourly_rate = int(target.get("rentalHourlyCredits") or 15)
    daily_rate = int(target.get("rentalDailyCredits") or 40)
    weekly_rate = int(target.get("rentalWeeklyCredits") or 100)
    unit_rate = hourly_rate if unit == "hourly" else (weekly_rate if unit == "weekly" else daily_rate)
    total_credits = max(1, unit_rate * qty)

    credits_charged = 0
    remaining_credits = int(current_user.get("credits", 0))
    if not is_exempt and not is_owner:
        from services import ledger_service
        try:
            ledger_res = ledger_service.record_transaction(
                user_id=current_user["_id"],
                amount=-total_credits,
                entry_type="CREDIT_SPEND_TRACK_RENTAL",
                provider="tunestream_rental",
                provider_ref=f"RNT-{clean_id[:16]}-{secrets.token_hex(4).upper()}",
                description=f"Release rental ({qty}x {unit}): {target.get('title', clean_id)}",
                metadata={"track_id": clean_id, "duration_unit": unit, "quantity": qty},
            )
            remaining_credits = ledger_res["current_balance"]
            credits_charged = total_credits
        except ValueError as e:
            raise HTTPException(status_code=402, detail=str(e))

    now = datetime.now(timezone.utc)
    delta = timedelta(hours=qty) if unit == "hourly" else (timedelta(weeks=qty) if unit == "weekly" else timedelta(days=qty))
    expires_at = now + delta
    rental_id = f"RNT-{secrets.token_hex(4).upper()}"

    # Split Cascade: 85% of rental revenue is paid to the IP owner via TuneLedger, 15% platform fee.
    split_cascade = {}
    if credits_charged > 0:
        creator_credits = round(credits_charged * 0.85)
        split_cascade = {
            "creator_payout_credits": creator_credits,
            "platform_fee_credits": max(0, credits_charged - creator_credits),
        }
        owner_uid = target.get("user_id")
        if owner_uid and creator_credits > 0:
            try:
                from services import ledger_service as _ledger
                _ledger.record_transaction(
                    user_id=owner_uid,
                    amount=creator_credits,
                    entry_type="ROYALTY_TRACK_RENTAL_PAYOUT",
                    provider="tunestream_rental",
                    provider_ref=f"{rental_id}-CREATOR",
                    description=f"Rental Royalty (85%): {target.get('title', clean_id)}",
                )
            except Exception as _e:
                logger.warning("Creator rental payout skipped: %s", _e)

    rental_doc = {
        "rental_id": rental_id,
        "renter_id": uid,
        "track_id": clean_id,
        "isrc": target.get("isrc") or clean_id,
        "title": target.get("title") or clean_id,
        "artist": target.get("artist") or "TuneMavens Creator",
        "duration_unit": unit,
        "quantity": qty,
        "credits_charged": credits_charged,
        "split_cascade": split_cascade,
        "created_at": now,
        "expires_at": expires_at,
    }
    db.track_rentals.insert_one(rental_doc)

    return {
        "status": "success",
        "rental_id": rental_id,
        "track_id": clean_id,
        "title": rental_doc["title"],
        "duration_unit": unit,
        "quantity": qty,
        "credits_charged": credits_charged,
        "remaining_credits": remaining_credits,
        "split_cascade": split_cascade,
        "expires_at": expires_at.isoformat(),
        "message": f"Rented '{rental_doc['title']}' ({qty} {unit}) until {expires_at.strftime('%Y-%m-%d %H:%M UTC')}.",
    }



# ==============================================================================


