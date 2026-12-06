"""Mother-CMS Router — Portal-Aware, Region-Aware 4-Tier Content Management for TuneMavens.

Resolution priority (most specific wins):
  1. doc.portals[portal][region]    (e.g. artists.KE)
  2. doc.portals[portal]["default"] (e.g. artists default)
  3. doc.regions[region]            (e.g. KE)
  4. doc.default                    (fallback)

Versioning: every PUT pushes the previous value onto doc.history with
timestamp + actor. Rollback re-applies a historic snapshot as current.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from config import db
from utils import get_admin_user

router = APIRouter(tags=["mother-cms"])


# ============== MODELS ==============

class CmsKeyUpsert(BaseModel):
    default: Optional[str] = None
    regions: Optional[Dict[str, str]] = None
    portals: Optional[Dict[str, Dict[str, str]]] = None
    description: Optional[str] = None


class SiteMediaUpload(BaseModel):
    name: str
    data_url: str
    file_type: Optional[str] = "image"
    category: Optional[str] = "site-assets"


class SiteMediaReplace(BaseModel):
    data_url: str
    name: Optional[str] = None


# ============== HELPERS ==============

def _strip(doc: Optional[dict]) -> Optional[dict]:
    if not doc:
        return doc
    out = {k: v for k, v in doc.items()}
    if "_id" in out:
        out["_id"] = str(out["_id"])
        out["key"] = out["_id"]
    for k in ("created_at", "updated_at"):
        if isinstance(out.get(k), datetime):
            out[k] = out[k].isoformat()
    if "history" in out and isinstance(out["history"], list):
        clean_hist = []
        for h in out["history"]:
            hc = dict(h)
            if isinstance(hc.get("at"), datetime):
                hc["at"] = hc["at"].isoformat()
            clean_hist.append(hc)
        out["history"] = clean_hist
    return out


def _resolve(doc: Optional[dict], region: Optional[str], portal: Optional[str]) -> Optional[str]:
    if not doc:
        return None
    region = (region or "").upper()
    if region == "DEFAULT":
        region = ""
    portals = doc.get("portals") or {}
    if portal and portal != "global" and portal in portals:
        p_overrides = portals[portal] or {}
        if region and region in p_overrides and p_overrides[region] != "":
            return p_overrides[region]
        if "default" in p_overrides and p_overrides["default"] != "":
            return p_overrides["default"]
    regions = doc.get("regions") or {}
    if region and region in regions and regions[region] != "":
        return regions[region]
    return doc.get("default")


def _actor_name(user: dict) -> str:
    combo = f"{user.get('first_name', '')} {user.get('last_name', '')}".strip()
    return combo or user.get("name") or user.get("email") or "Admin"


# ============== BUILT-IN TUNEMAVENS SITE ASSETS ==============

BUILTIN_SITE_ASSETS: List[Dict[str, Any]] = [
    {"id": "builtin-tm-hero-1", "name": "TuneMavens Hero 1 (Studio & Artists)", "url": "/heroes/hero_music_1.png", "category": "hero", "file_type": "image"},
    {"id": "builtin-tm-hero-2", "name": "TuneMavens Hero 2 (Royalty Splits)", "url": "/heroes/hero_music_2.png", "category": "hero", "file_type": "image"},
    {"id": "builtin-tm-hero-3", "name": "TuneMavens Hero 3 (Sync & Producers)", "url": "/heroes/hero_music_3.png", "category": "hero", "file_type": "image"},
    {"id": "builtin-tm-hero-4", "name": "TuneMavens Hero 4 (Live Ecosystem)", "url": "/heroes/hero_music_4.png", "category": "hero", "file_type": "image"},
    {"id": "builtin-tm-hero-retina-1", "name": "Retina Creator Stage Hero 1", "url": "/heroes/ndufo_hero_slide1_retina.jpg", "category": "hero", "file_type": "image"},
    {"id": "builtin-tm-hero-retina-2", "name": "Retina Creator Stage Hero 2", "url": "/heroes/ndufo_hero_slide2_retina.jpg", "category": "hero", "file_type": "image"},
    {"id": "builtin-tm-hdr-tools", "name": "AI & Studio Tools Page Banner", "url": "/headers/header_tools.png", "category": "headers", "file_type": "image"},
    {"id": "builtin-tm-hdr-pricing", "name": "Pricing & Credits Page Banner", "url": "/headers/header_pricing.png", "category": "headers", "file_type": "image"},
    {"id": "builtin-tm-hdr-about", "name": "About TuneMavens Page Banner", "url": "/headers/header_about.png", "category": "headers", "file_type": "image"},
    {"id": "builtin-tm-hdr-tours", "name": "Tours & Live Events Page Banner", "url": "/headers/header_tours.png", "category": "headers", "file_type": "image"},
    {"id": "builtin-tm-hdr-discography", "name": "Catalog & Distribution Banner", "url": "/headers/discography_retina_header.jpg", "category": "headers", "file_type": "image"},
    {"id": "builtin-tm-logo-white", "name": "TuneMavens Primary Logo (White)", "url": "/tunemavens-logo-white.png", "category": "logos", "file_type": "image"},
    {"id": "builtin-tm-logo-teal", "name": "TuneMavens Primary Logo (Teal)", "url": "/tunemavens-logo-teal.png", "category": "logos", "file_type": "image"},
    {"id": "builtin-tm-icon-creators", "name": "TuneCreators Portal Icon", "url": "/favicons/tunecreators.png", "category": "icons", "file_type": "image"},
    {"id": "builtin-tm-icon-dj", "name": "TuneDJ Pool Icon", "url": "/favicons/tunedj.png", "category": "icons", "file_type": "image"},
    {"id": "builtin-tm-icon-label", "name": "TuneLabel Console Icon", "url": "/favicons/tunelabel.png", "category": "icons", "file_type": "image"},
    {"id": "builtin-tm-icon-sync", "name": "SyncMavens Licensing Icon", "url": "/favicons/syncmavens.png", "category": "icons", "file_type": "image"},
    {"id": "builtin-tm-icon-stream", "name": "TuneStream Hi-Fi Icon", "url": "/favicons/tunestream.png", "category": "icons", "file_type": "image"},
    {"id": "builtin-tm-icon-pod", "name": "TunePod Studio Icon", "url": "/favicons/tunepod.png", "category": "icons", "file_type": "image"},
    {"id": "builtin-tm-icon-capital", "name": "TuneCapital VC Icon", "url": "/favicons/tunecapital.png", "category": "icons", "file_type": "image"},
]


# ============== PUBLIC LOOKUP ==============

@router.get("/api/cms/bulk/lookup")
async def cms_bulk(
    keys: str = Query(..., description="Comma-separated CMS keys"),
    region: Optional[str] = Query(None),
    portal: Optional[str] = Query(None),
):
    key_list = [k.strip() for k in keys.split(",") if k.strip()]
    if not key_list:
        return {"values": {}, "resolved_for": {"region": (region or "").upper(), "portal": portal}}
    docs = {d["_id"]: d for d in db.tunemavens_cms_keys.find({"_id": {"$in": key_list}})}
    out = {k: _resolve(docs.get(k), region, portal) for k in key_list}
    return {"values": out, "resolved_for": {"region": (region or "").upper(), "portal": portal}}


@router.get("/api/cms/{key}")
async def cms_get(
    key: str,
    region: Optional[str] = Query(None),
    portal: Optional[str] = Query(None),
):
    doc = db.tunemavens_cms_keys.find_one({"_id": key})
    if not doc:
        return {"key": key, "value": None, "found": False}
    value = _resolve(doc, region, portal)
    return {
        "key": key,
        "value": value,
        "found": True,
        "resolved_for": {"region": (region or "").upper(), "portal": portal},
    }


# ============== ADMIN SITE MEDIA LIBRARY ==============

@router.get("/api/admin/cms/media")
async def cms_media_list(current_user: dict = Depends(get_admin_user)):
    uploaded = []
    replaced_builtins: Dict[str, dict] = {}
    if db is not None:
        for d in db.tunemavens_site_media.find({}).sort("created_at", -1):
            doc_out = dict(d)
            doc_out["id"] = str(doc_out.pop("_id"))
            if isinstance(doc_out.get("created_at"), datetime):
                doc_out["created_at"] = doc_out["created_at"].isoformat()
            if doc_out.get("replaces_builtin_id"):
                replaced_builtins[doc_out["replaces_builtin_id"]] = doc_out
            else:
                uploaded.append(doc_out)

    merged_builtins = []
    for b in BUILTIN_SITE_ASSETS:
        if b["id"] in replaced_builtins:
            merged_builtins.append({**b, "url": replaced_builtins[b["id"]]["url"]})
        else:
            merged_builtins.append(b)

    combined = uploaded + merged_builtins
    return {"media": combined, "total": len(combined)}


@router.post("/api/admin/cms/media")
async def cms_media_upload(body: SiteMediaUpload, current_user: dict = Depends(get_admin_user)):
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    now = datetime.now(timezone.utc)
    doc = {
        "name": body.name,
        "url": body.data_url,
        "file_type": body.file_type or "image",
        "category": body.category or "site-assets",
        "created_at": now,
        "created_by": str(current_user["_id"]),
    }
    res = db.tunemavens_site_media.insert_one(doc)
    doc["id"] = str(res.inserted_id)
    doc.pop("_id", None)
    doc["created_at"] = now.isoformat()
    return doc


@router.put("/api/admin/cms/media/{asset_id}")
async def cms_media_replace(asset_id: str, body: SiteMediaReplace, current_user: dict = Depends(get_admin_user)):
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    now = datetime.now(timezone.utc)
    if asset_id.startswith("builtin-"):
        db.tunemavens_site_media.update_one(
            {"replaces_builtin_id": asset_id},
            {
                "$set": {
                    "replaces_builtin_id": asset_id,
                    "name": body.name or asset_id,
                    "url": body.data_url,
                    "updated_at": now,
                    "created_by": str(current_user["_id"]),
                },
                "$setOnInsert": {"created_at": now, "category": "site-assets", "file_type": "image"},
            },
            upsert=True,
        )
        return {"id": asset_id, "url": body.data_url, "replaced": True}

    upd = {"url": body.data_url, "updated_at": now}
    if body.name:
        upd["name"] = body.name
    try:
        db.tunemavens_site_media.update_one({"_id": ObjectId(asset_id)}, {"$set": upd})
    except Exception:
        db.tunemavens_site_media.update_one({"_id": asset_id}, {"$set": upd})
    return {"id": asset_id, "url": body.data_url, "replaced": True}


@router.delete("/api/admin/cms/media/{asset_id}")
async def cms_media_delete(asset_id: str, current_user: dict = Depends(get_admin_user)):
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    if asset_id.startswith("builtin-"):
        res = db.tunemavens_site_media.delete_one({"replaces_builtin_id": asset_id})
        return {"deleted": res.deleted_count > 0, "id": asset_id}

    try:
        res = db.tunemavens_site_media.delete_one({"_id": ObjectId(asset_id)})
    except Exception:
        res = db.tunemavens_site_media.delete_one({"_id": asset_id})

    return {"deleted": res.deleted_count > 0, "id": asset_id}


# ============== ADMIN KEY CRUD & ROLLBACK ==============

@router.get("/api/admin/cms")
async def cms_list(current_user: dict = Depends(get_admin_user)):
    items = [_strip(d) for d in db.tunemavens_cms_keys.find({}).sort("_id", 1)]
    return {"keys": items, "total": len(items)}


@router.get("/api/admin/cms/{key}")
async def cms_get_admin(key: str, current_user: dict = Depends(get_admin_user)):
    doc = db.tunemavens_cms_keys.find_one({"_id": key})
    if not doc:
        raise HTTPException(status_code=404, detail="Key not found")
    return _strip(doc)


@router.put("/api/admin/cms/{key}")
async def cms_upsert(key: str, body: CmsKeyUpsert, current_user: dict = Depends(get_admin_user)):
    now = datetime.now(timezone.utc)
    existing = db.tunemavens_cms_keys.find_one({"_id": key})
    history_entry = {
        "revision_id": str(uuid.uuid4()),
        "at": now,
        "by": str(current_user["_id"]),
        "by_name": _actor_name(current_user),
        "snapshot": {
            "default": existing.get("default"),
            "regions": existing.get("regions") or {},
            "portals": existing.get("portals") or {},
        }
        if existing
        else None,
    }

    update: Dict[str, Any] = {"updated_at": now, "updated_by": str(current_user["_id"])}
    if body.default is not None:
        update["default"] = body.default
    if body.regions is not None:
        update["regions"] = body.regions
    if body.portals is not None:
        update["portals"] = body.portals
    if body.description is not None:
        update["description"] = body.description

    set_on_insert: Dict[str, Any] = {"created_at": now}
    if not existing:
        set_on_insert["history"] = []

    db.tunemavens_cms_keys.update_one(
        {"_id": key},
        {
            "$set": update,
            "$setOnInsert": set_on_insert,
            "$push": {"history": history_entry} if existing else {"history": {"$each": []}},
        },
        upsert=True,
    )
    saved = db.tunemavens_cms_keys.find_one({"_id": key})
    return _strip(saved)


@router.get("/api/admin/cms/{key}/history")
async def cms_history(key: str, current_user: dict = Depends(get_admin_user)):
    doc = db.tunemavens_cms_keys.find_one({"_id": key})
    if not doc:
        raise HTTPException(status_code=404, detail="Key not found")
    hist = []
    for h in doc.get("history") or []:
        hc = dict(h)
        if isinstance(hc.get("at"), datetime):
            hc["at"] = hc["at"].isoformat()
        hist.append(hc)
    return {"key": key, "history": hist}


@router.post("/api/admin/cms/{key}/rollback/{revision_id}")
async def cms_rollback(key: str, revision_id: str, current_user: dict = Depends(get_admin_user)):
    doc = db.tunemavens_cms_keys.find_one({"_id": key})
    if not doc:
        raise HTTPException(status_code=404, detail="Key not found")
    rev = next((h for h in (doc.get("history") or []) if h.get("revision_id") == revision_id), None)
    if not rev or not rev.get("snapshot"):
        raise HTTPException(status_code=404, detail="Revision not found or has no snapshot")

    now = datetime.now(timezone.utc)
    pre_rollback_entry = {
        "revision_id": str(uuid.uuid4()),
        "at": now,
        "by": str(current_user["_id"]),
        "by_name": _actor_name(current_user),
        "snapshot": {
            "default": doc.get("default"),
            "regions": doc.get("regions") or {},
            "portals": doc.get("portals") or {},
        },
        "rollback_to": revision_id,
    }
    snap = rev["snapshot"]
    db.tunemavens_cms_keys.update_one(
        {"_id": key},
        {
            "$set": {
                "default": snap.get("default"),
                "regions": snap.get("regions") or {},
                "portals": snap.get("portals") or {},
                "updated_at": now,
                "updated_by": str(current_user["_id"]),
            },
            "$push": {"history": pre_rollback_entry},
        },
    )
    saved = db.tunemavens_cms_keys.find_one({"_id": key})
    return _strip(saved)


@router.delete("/api/admin/cms/{key}")
async def cms_delete(key: str, current_user: dict = Depends(get_admin_user)):
    res = db.tunemavens_cms_keys.delete_one({"_id": key})
    return {"deleted": res.deleted_count > 0, "key": key}
