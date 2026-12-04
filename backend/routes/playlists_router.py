"""YouTube-style Playlisting Engine for DJs, Creators & TuneStream.

Supports creating, editing, deleting, and reordering playlists of DJ mixes
and catalog tracks, with public/unlisted/private visibility and automatic
reconciliation into DJ/Creator EPKs (`db.playlists`).
"""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import re
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from auth import get_current_user, get_optional_user
from config import db

router = APIRouter(prefix="/api/playlists", tags=["Playlists"])


def _normalize_media_url(url: Optional[str]) -> str:
    if not url or not isinstance(url, str):
        return ""
    u = url.strip()
    if u.startswith(("/uploads/", "/heroes/", "/headers/")):
        return f"/api{u}"
    return u


def _serialize_playlist(doc: dict) -> dict:
    out = dict(doc)
    out["id"] = str(out.pop("_id", out.get("id", "")))
    tracks = out.get("tracks") or out.get("items") or []
    normalized_tracks = []
    for idx, t in enumerate(tracks):
        if not isinstance(t, dict):
            continue
        item = dict(t)
        item["id"] = str(item.get("id") or item.get("mix_id") or item.get("isrc") or f"item_{idx}")
        if item.get("cover") or item.get("coverArt") or item.get("artwork_url"):
            norm_cov = _normalize_media_url(item.get("cover") or item.get("coverArt") or item.get("artwork_url"))
            item["cover"] = norm_cov
            item["coverArt"] = norm_cov
        if item.get("audioUrl") or item.get("audio_url"):
            norm_aud = _normalize_media_url(item.get("audioUrl") or item.get("audio_url"))
            item["audioUrl"] = norm_aud
            item["audio_url"] = norm_aud
        normalized_tracks.append(item)
    out["tracks"] = normalized_tracks
    out["items"] = normalized_tracks
    out["track_count"] = len(normalized_tracks)
    out["title"] = out.get("title") or out.get("name") or "Untitled Playlist"
    out["name"] = out["title"]
    out["cover"] = _normalize_media_url(out.get("cover") or out.get("coverArt") or out.get("cover_url") or "")
    if not out["cover"] and normalized_tracks:
        out["cover"] = normalized_tracks[0].get("cover") or normalized_tracks[0].get("coverArt") or ""
    for k in ("created_at", "updated_at"):
        if isinstance(out.get(k), datetime):
            out[k] = out[k].isoformat()
    return out


def _is_admin(user: Optional[dict]) -> bool:
    if not user:
        return False
    return bool(
        user.get("role") == "admin"
        or user.get("original_role") == "admin"
        or user.get("is_admin") is True
        or "admin" in (user.get("roles") or [])
        or user.get("admin_sandbox")
    )


def _assert_playlist_owner(doc: dict, current_user: dict) -> None:
    if _is_admin(current_user):
        return
    uid = str(current_user.get("_id") or "")
    uname = (current_user.get("username") or current_user.get("subdomain") or "").strip().lower()
    email = (current_user.get("email") or "").strip().lower()
    is_owner = (
        (uid and str(doc.get("user_id") or "") == uid)
        or (uname and (doc.get("subdomain") or "").strip().lower() == uname)
        or (email and (doc.get("owner_email") or "").strip().lower() == email)
    )
    if not is_owner:
        raise HTTPException(status_code=403, detail="Only the playlist owner or an admin can modify this playlist.")


class PlaylistItemPayload(BaseModel):
    id: Optional[str] = None
    title: str
    artist: Optional[str] = ""
    genre: Optional[str] = "Afro-House"
    duration: Optional[str] = "45:00"
    cover: Optional[str] = ""
    coverArt: Optional[str] = ""
    artwork_url: Optional[str] = ""
    audioUrl: Optional[str] = ""
    audio_url: Optional[str] = ""
    source_type: Optional[str] = "dj_mix"  # 'dj_mix' | 'catalog_track' | 'external'
    mix_id: Optional[str] = None
    isrc: Optional[str] = None


class PlaylistCreateRequest(BaseModel):
    title: str
    description: Optional[str] = ""
    cover_url: Optional[str] = ""
    visibility: Optional[str] = "public"  # 'public' | 'unlisted' | 'private'
    tags: Optional[List[str]] = []
    tracks: Optional[List[Dict[str, Any]]] = []
    subdomain: Optional[str] = None
    creator: Optional[str] = None


class PlaylistUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    cover_url: Optional[str] = None
    visibility: Optional[str] = None
    tags: Optional[List[str]] = None
    tracks: Optional[List[Dict[str, Any]]] = None


class PlaylistReorderRequest(BaseModel):
    ordered_ids: List[str]


@router.get("", response_model=List[dict])
def list_playlists(
    mine_only: bool = False,
    subdomain: Optional[str] = None,
    creator: Optional[str] = None,
    visibility: Optional[str] = None,
    q: Optional[str] = None,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """List DJ & Creator playlists."""
    and_clauses: List[dict] = []
    if mine_only:
        if not current_user:
            return []
        uid = str(current_user.get("_id") or "")
        uname = (current_user.get("username") or current_user.get("subdomain") or "").strip().lower()
        mine_or: List[dict] = [{"user_id": uid}]
        if uname:
            mine_or.append({"subdomain": uname})
        and_clauses.append({"$or": mine_or})
    elif subdomain:
        clean_sub = subdomain.strip().lower().replace(" ", "")
        and_clauses.append({"$or": [{"subdomain": clean_sub}, {"user_id": clean_sub}, {"creator_id": clean_sub}]})
    elif creator:
        and_clauses.append({"creator": {"$regex": re.escape(creator.strip()), "$options": "i"}})

    if visibility:
        and_clauses.append({"visibility": visibility.strip().lower()})
    elif not mine_only and not _is_admin(current_user):
        and_clauses.append({"visibility": {"$in": ["public", None]}})

    if q and q.strip():
        rgx = {"$regex": re.escape(q.strip()), "$options": "i"}
        and_clauses.append({"$or": [{"title": rgx}, {"name": rgx}, {"description": rgx}, {"creator": rgx}]})

    query = {"$and": and_clauses} if and_clauses else {}
    docs = list(db.playlists.find(query).sort("updated_at", -1))
    return [_serialize_playlist(d) for d in docs]


@router.get("/{playlist_id}", response_model=dict)
def get_playlist(playlist_id: str):
    if not ObjectId.is_valid(playlist_id):
        raise HTTPException(status_code=400, detail="Invalid playlist ID format.")
    doc = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Playlist not found.")
    return _serialize_playlist(doc)


@router.post("", response_model=dict, status_code=201)
def create_playlist(payload: PlaylistCreateRequest, current_user: dict = Depends(get_current_user)):
    clean_title = (payload.title or "").strip()
    if not clean_title:
        raise HTTPException(status_code=400, detail="Playlist title is required.")

    now = datetime.now(timezone.utc)
    uid = str(current_user.get("_id"))
    sub = (
        (payload.subdomain or "").strip().lower()
        or (current_user.get("username") or current_user.get("subdomain") or "").strip().lower()
        or uid
    )
    creator_name = (
        (payload.creator or "").strip()
        or current_user.get("brand_name")
        or current_user.get("name")
        or current_user.get("username")
        or "DJ Curator"
    )
    vis = (payload.visibility or "public").strip().lower()
    if vis not in ("public", "unlisted", "private"):
        vis = "public"

    doc = {
        "title": clean_title,
        "name": clean_title,
        "description": (payload.description or "").strip(),
        "cover": _normalize_media_url(payload.cover_url),
        "coverArt": _normalize_media_url(payload.cover_url),
        "visibility": vis,
        "tags": [str(t).strip() for t in (payload.tags or []) if str(t).strip()],
        "tracks": list(payload.tracks or []),
        "user_id": uid,
        "subdomain": sub,
        "creator": creator_name,
        "owner_email": (current_user.get("email") or "").strip().lower(),
        "created_at": now,
        "updated_at": now,
    }
    res = db.playlists.insert_one(doc)
    created = db.playlists.find_one({"_id": res.inserted_id})
    return {"status": "success", "playlist": _serialize_playlist(created)}


@router.put("/{playlist_id}", response_model=dict)
def update_playlist(playlist_id: str, payload: PlaylistUpdateRequest, current_user: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(playlist_id):
        raise HTTPException(status_code=400, detail="Invalid playlist ID format.")
    doc = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Playlist not found.")
    _assert_playlist_owner(doc, current_user)

    updates: Dict[str, Any] = {"updated_at": datetime.now(timezone.utc)}
    if payload.title is not None and payload.title.strip():
        updates["title"] = payload.title.strip()
        updates["name"] = payload.title.strip()
    if payload.description is not None:
        updates["description"] = payload.description.strip()
    if payload.cover_url is not None:
        norm = _normalize_media_url(payload.cover_url)
        updates["cover"] = norm
        updates["coverArt"] = norm
    if payload.visibility is not None and payload.visibility.strip().lower() in ("public", "unlisted", "private"):
        updates["visibility"] = payload.visibility.strip().lower()
    if payload.tags is not None:
        updates["tags"] = [str(t).strip() for t in payload.tags if str(t).strip()]
    if payload.tracks is not None:
        updates["tracks"] = list(payload.tracks)

    db.playlists.update_one({"_id": ObjectId(playlist_id)}, {"$set": updates})
    updated = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    return {"status": "success", "playlist": _serialize_playlist(updated)}


@router.delete("/{playlist_id}", response_model=dict)
def delete_playlist(playlist_id: str, current_user: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(playlist_id):
        raise HTTPException(status_code=400, detail="Invalid playlist ID format.")
    doc = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Playlist not found.")
    _assert_playlist_owner(doc, current_user)
    db.playlists.delete_one({"_id": ObjectId(playlist_id)})
    return {"status": "success", "deleted_id": playlist_id, "message": "Playlist deleted."}


@router.post("/{playlist_id}/items", response_model=dict)
def add_playlist_item(playlist_id: str, payload: PlaylistItemPayload, current_user: dict = Depends(get_current_user)):
    """Add a DJ mix or track to a playlist (YouTube-style Watch/Listen queue)."""
    if not ObjectId.is_valid(playlist_id):
        raise HTTPException(status_code=400, detail="Invalid playlist ID format.")
    doc = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Playlist not found.")
    _assert_playlist_owner(doc, current_user)

    tracks = list(doc.get("tracks") or [])
    item_id = str(payload.id or payload.mix_id or payload.isrc or f"item_{int(datetime.now(timezone.utc).timestamp() * 1000)}")
    if any(str(t.get("id") or t.get("mix_id") or "") == item_id for t in tracks):
        return {"status": "exists", "playlist": _serialize_playlist(doc), "message": "Item is already in this playlist."}

    cov = _normalize_media_url(payload.cover or payload.coverArt or payload.artwork_url or "")
    aud = _normalize_media_url(payload.audioUrl or payload.audio_url or "")
    new_item = {
        "id": item_id,
        "title": payload.title.strip(),
        "artist": (payload.artist or "").strip(),
        "genre": payload.genre or "Afro-House",
        "duration": payload.duration or "45:00",
        "cover": cov,
        "coverArt": cov,
        "audioUrl": aud,
        "audio_url": aud,
        "source_type": payload.source_type or "dj_mix",
        "mix_id": payload.mix_id or item_id,
        "isrc": payload.isrc,
        "added_at": datetime.now(timezone.utc).isoformat(),
    }
    tracks.append(new_item)
    db.playlists.update_one(
        {"_id": ObjectId(playlist_id)},
        {"$set": {"tracks": tracks, "updated_at": datetime.now(timezone.utc)}},
    )
    updated = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    return {"status": "success", "playlist": _serialize_playlist(updated), "message": f"Added '{payload.title}' to playlist."}


@router.delete("/{playlist_id}/items/{item_id}", response_model=dict)
def remove_playlist_item(playlist_id: str, item_id: str, current_user: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(playlist_id):
        raise HTTPException(status_code=400, detail="Invalid playlist ID format.")
    doc = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Playlist not found.")
    _assert_playlist_owner(doc, current_user)

    tracks = [t for t in (doc.get("tracks") or []) if str(t.get("id") or t.get("mix_id") or "") != item_id]
    db.playlists.update_one(
        {"_id": ObjectId(playlist_id)},
        {"$set": {"tracks": tracks, "updated_at": datetime.now(timezone.utc)}},
    )
    updated = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    return {"status": "success", "playlist": _serialize_playlist(updated)}


@router.put("/{playlist_id}/reorder", response_model=dict)
def reorder_playlist_items(playlist_id: str, payload: PlaylistReorderRequest, current_user: dict = Depends(get_current_user)):
    if not ObjectId.is_valid(playlist_id):
        raise HTTPException(status_code=400, detail="Invalid playlist ID format.")
    doc = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Playlist not found.")
    _assert_playlist_owner(doc, current_user)

    tracks = list(doc.get("tracks") or [])
    by_id = {str(t.get("id") or t.get("mix_id") or ""): t for t in tracks}
    reordered = [by_id[iid] for iid in payload.ordered_ids if iid in by_id]
    remaining = [t for t in tracks if str(t.get("id") or t.get("mix_id") or "") not in set(payload.ordered_ids)]
    final_tracks = reordered + remaining

    db.playlists.update_one(
        {"_id": ObjectId(playlist_id)},
        {"$set": {"tracks": final_tracks, "updated_at": datetime.now(timezone.utc)}},
    )
    updated = db.playlists.find_one({"_id": ObjectId(playlist_id)})
    return {"status": "success", "playlist": _serialize_playlist(updated)}
