import os
import io
import re
import urllib.parse
import urllib.request
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw
"""EPK Builder Router — Management & Public Web World Endpoints.

Allows creators to persist their EPK configurations to MongoDB (`db.epks`),
and serves public artist web worlds by subdomain or username.
"""
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, Field, ConfigDict
from jose import jwt

from config import db, JWT_SECRET, JWT_ALGORITHM
from auth import get_current_user, get_optional_user, _extract_token

router = APIRouter(prefix="/api/epk", tags=["epk"])


class EPKProfileModel(BaseModel):
    model_config = ConfigDict(extra="allow")

    subdomain: str = "kip"
    artist_name: Optional[str] = None
    headline: Optional[str] = None
    themeBg: Optional[str] = None
    themeMode: Optional[str] = "dark"
    logoUrl: Optional[str] = None
    accentColor: Optional[str] = "#00f0ff"
    secondaryColor: Optional[str] = "#ff007f"
    fontFamily: Optional[str] = "Sansation, sans-serif"
    layoutWidth: Optional[str] = "wide"
    layoutVariant: Optional[str] = "logo-left"
    heroImageUrl: Optional[str] = None
    heroImages: Optional[List[str]] = None
    heroSlides: Optional[List[Dict[str, Any]]] = None
    pageHeaders: Optional[Dict[str, str]] = None
    headerImageUrl: Optional[str] = None
    headerImages: Optional[List[str]] = None
    menuItems: Optional[List[Dict[str, Any]]] = None
    domainMode: Optional[str] = "subdomain"
    customDomain: Optional[str] = None
    youtubeVideoUrl: Optional[str] = "https://www.youtube.com/embed/dQw4w9WgXcQ"
    featuredTrackIsrc: Optional[str] = None
    spotify: Optional[str] = None
    instagram: Optional[str] = None
    soundcloud: Optional[str] = None
    bookingEmail: Optional[str] = None
    pressOutlet: Optional[str] = None
    pressQuote: Optional[str] = None
    bio: Optional[str] = None
    customSections: Optional[List[Dict[str, Any]]] = None
    videos: Optional[List[Dict[str, Any]]] = None


def get_default_videos(artist_name: str = "Ndufo") -> List[Dict[str, Any]]:
    return [
        {
            "id": 301,
            "type": "video",
            "title": f"{artist_name} — Nairobi Cyberwave (Official 4K Music Video)",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "youtubeUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ",
            "thumbnail": "https://picsum.photos/seed/yt_vid1/600/340",
            "views": "1.2M views",
            "category": "Official Video"
        },
        {
            "id": 303,
            "type": "video",
            "title": "Live at SyncMavens Vault (Full Concert 4K)",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "youtubeUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ",
            "thumbnail": "https://picsum.photos/seed/yt_vid2/600/340",
            "views": "840K views",
            "category": "Live Concert"
        },
        {
            "id": 305,
            "type": "video",
            "title": "Inside the Synthesizer Soundscapes",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "youtubeUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ",
            "thumbnail": "https://picsum.photos/seed/yt_vid3/600/340",
            "views": "320K views",
            "category": "Behind the Scenes"
        },
        {
            "id": 307,
            "type": "video",
            "title": f"{artist_name} — Rift Valley Sunset (Acoustic Session 4K)",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "youtubeUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ",
            "thumbnail": "https://picsum.photos/seed/yt_vid4/600/340",
            "views": "620K views",
            "category": "Studio Session"
        },
        {
            "id": 309,
            "type": "video",
            "title": f"{artist_name} — Afro-Synth Cascade (Live at O2)",
            "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "youtubeUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ",
            "thumbnail": "https://picsum.photos/seed/yt_vid5/600/340",
            "views": "490K views",
            "category": "Live Concert"
        }
    ]


def _get_allowed_epk_scope(current_user: dict) -> Optional[Dict[str, Any]]:
    """Return allowed user_ids, emails, and subdomains for the current user (None = admin unrestricted)."""
    if (
        current_user.get("role") == "admin"
        or current_user.get("is_admin") is True
        or "admin" in (current_user.get("roles") or [])
    ):
        return None

    uid = str(current_user.get("_id", ""))
    email = (current_user.get("email") or "").strip().lower()
    sub = (current_user.get("username") or current_user.get("subdomain") or "").strip().lower()
    allowed_ids = {uid} if uid else set()
    allowed_emails = {email} if email else set()
    allowed_subs = {sub} if sub else set()

    if current_user.get("role") == "affiliate" and email:
        aff = db.affiliates.find_one({"email": email})
        if aff and aff.get("ref_code"):
            linked = list(db.affiliate_linked_users.find({"ref_code": aff["ref_code"]}))
            for lu in linked:
                lu_email = (lu.get("email") or "").strip().lower()
                if lu_email:
                    allowed_emails.add(lu_email)
                    u_doc = db.users.find_one({"email": lu_email}, {"_id": 1, "username": 1, "subdomain": 1})
                    if u_doc:
                        allowed_ids.add(str(u_doc["_id"]))
                        for k in ("username", "subdomain"):
                            if u_doc.get(k):
                                allowed_subs.add(str(u_doc[k]).strip().lower())
                if lu.get("id"):
                    allowed_ids.add(str(lu["id"]))
                if lu.get("handle"):
                    allowed_subs.add(str(lu["handle"]).lstrip("@").strip().lower())

    if current_user.get("role") == "label" and uid:
        for art in db.artists.find({"$or": [{"owner_id": uid}, {"label_id": uid}]}):
            if art.get("subdomain"):
                allowed_subs.add(str(art["subdomain"]).strip().lower())
            if art.get("owner_id"):
                allowed_ids.add(str(art["owner_id"]))

    return {"user_ids": list(allowed_ids), "emails": list(allowed_emails), "subdomains": list(allowed_subs)}


@router.get("/my-list", response_model=Dict[str, Any])
def list_my_epks(current_user: dict = Depends(get_current_user)):
    """Retrieve EPK profiles scoped strictly to the user's account (or linked roster for affiliates/labels)."""
    scope = _get_allowed_epk_scope(current_user)
    if scope is None:
        docs = list(db.epks.find({}).sort("updated_at", -1))
    else:
        or_clauses = []
        if scope["user_ids"]:
            or_clauses.append({"user_id": {"$in": scope["user_ids"]}})
        if scope["emails"]:
            or_clauses.append({"owner_email": {"$in": scope["emails"]}})
        if scope["subdomains"]:
            or_clauses.append({"subdomain": {"$in": scope["subdomains"]}})
        docs = list(db.epks.find({"$or": or_clauses}).sort("updated_at", -1)) if or_clauses else []
    out = []
    for d in docs:
        d["_id"] = str(d["_id"])
        if isinstance(d.get("updated_at"), datetime):
            d["updated_at"] = d["updated_at"].isoformat()
        out.append(d)
    return {"epks": out, "total": len(out)}


@router.get("/me", response_model=Dict[str, Any])
def get_my_epk(subdomain: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    """Retrieve authenticated user's (or linked roster's) EPK profile."""
    scope = _get_allowed_epk_scope(current_user)
    user_id = str(current_user["_id"])
    if subdomain:
        clean_sub = subdomain.lower().strip().replace(" ", "")
        epk_doc = db.epks.find_one({"subdomain": clean_sub})
        if epk_doc and scope is not None:
            owner_id = str(epk_doc.get("user_id") or "")
            owner_email = (epk_doc.get("owner_email") or "").lower()
            if (
                owner_id not in scope["user_ids"]
                and owner_email not in scope["emails"]
                and clean_sub not in scope["subdomains"]
            ):
                raise HTTPException(status_code=403, detail="Access denied: EPK belongs to another account.")
    else:
        epk_doc = db.epks.find_one({"user_id": user_id})
    if not epk_doc:
        default_subdomain = (current_user.get("name") or "artist").lower().replace(" ", "")
        return {
            "subdomain": default_subdomain,
            "headline": "Afro-Synth Pioneer",
            "bio": current_user.get("bio") or "Independent creator on the TuneMavens & Intermaven network.",
            "accentColor": "#00f0ff",
            "secondaryColor": "#ff007f",
        }
    epk_doc["_id"] = str(epk_doc["_id"])
    return epk_doc


@router.post("/me", response_model=Dict[str, Any])
def save_my_epk(payload: EPKProfileModel, current_user: dict = Depends(get_current_user)):
    """Save or publish current creator's (or linked roster's) EPK configuration."""
    user_id = str(current_user["_id"])
    clean_subdomain = payload.subdomain.lower().strip().replace(" ", "")
    scope = _get_allowed_epk_scope(current_user)
    existing = db.epks.find_one({"subdomain": clean_subdomain})
    if existing and scope is not None:
        owner_id = str(existing.get("user_id") or "")
        owner_email = (existing.get("owner_email") or "").lower()
        if (
            owner_id
            and owner_id not in scope["user_ids"]
            and owner_email not in scope["emails"]
            and clean_subdomain not in scope["subdomains"]
        ):
            raise HTTPException(status_code=403, detail="Access denied: cannot modify another account's EPK.")

    data = payload.model_dump()
    data["user_id"] = existing.get("user_id", user_id) if existing else user_id
    data["owner_email"] = (current_user.get("email") or "").lower()
    data["subdomain"] = clean_subdomain
    data["updated_at"] = datetime.now(timezone.utc)
    data["artist_name"] = payload.artist_name or current_user.get("name") or clean_subdomain.capitalize()
    data.pop("_id", None)

    # 1. Update db.epks
    db.epks.update_one(
        {"subdomain": clean_subdomain},
        {"$set": data},
        upsert=True
    )
    
    # 2. Also keep Mother-CMS db.cms_layouts synchronized
    layout_id = f"epk_{clean_subdomain}"
    existing_cms = db.cms_layouts.find_one({"layout_id": layout_id})
    new_ver = (existing_cms.get("version", 1) + 1) if existing_cms else 1
    db.cms_layouts.update_one(
        {"layout_id": layout_id},
        {"$set": {
            "layout_id": layout_id,
            "data": data,
            "version": new_ver,
            "updated_at": datetime.now(timezone.utc)
        }},
        upsert=True
    )

    saved = db.epks.find_one({"user_id": user_id, "subdomain": clean_subdomain})
    if saved:
        saved["_id"] = str(saved["_id"])
    return saved or data


@router.delete("/me/{subdomain}", response_model=Dict[str, Any])
def delete_my_epk(subdomain: str, current_user: dict = Depends(get_current_user)):
    """Delete one of the authenticated user's own EPK profiles by subdomain."""
    user_id = str(current_user["_id"])
    clean_subdomain = subdomain.lower().strip().replace(" ", "")
    res = db.epks.delete_one({"user_id": user_id, "subdomain": clean_subdomain})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="EPK profile not found for your account.")
    db.cms_layouts.delete_one({"layout_id": f"epk_{clean_subdomain}"})
    return {"status": "deleted", "subdomain": clean_subdomain}


@router.get("/{subdomain}", response_model=Dict[str, Any])
@router.get("/public/{subdomain}", response_model=Dict[str, Any])
def get_public_epk(subdomain: str, response: Response):
    """Public endpoint to fetch published EPK profile by subdomain or artist username.
    
    Seamlessly synchronizes and merges with Mother-CMS layouts (db.cms_layouts) so
    AI-generated hero images, hero slides, and page header banners are immediately reflected.
    """
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"

    clean_subdomain = subdomain.lower().strip().replace(" ", "")
    layout_id = f"epk_{clean_subdomain}"

    djcj_aliases = {
        "djcj", "dj-cj", "dj_cj", "djcjkenya", "dj-cj-kenya", "dj_cj_kenya",
        "syukiyamukamba", "djcjproductions"
    }

    # 1. Fetch from db.epks
    epk_doc = db.epks.find_one({"subdomain": clean_subdomain})
    if not epk_doc and clean_subdomain in djcj_aliases:
        epk_doc = db.epks.find_one({"subdomain": "djcjkenya"})
    if not epk_doc:
        epk_doc = db.epks.find_one({"artist_name": {"$regex": f"^{clean_subdomain}$", "$options": "i"}})
    if not epk_doc:
        epk_doc = db.epks.find_one({"user_id": clean_subdomain})

    # 2. Fetch from db.cms_layouts
    cms_doc = db.cms_layouts.find_one({"layout_id": layout_id})
    if not cms_doc and clean_subdomain in djcj_aliases:
        cms_doc = db.cms_layouts.find_one({"layout_id": "epk_djcjkenya"})
    cms_data = dict(cms_doc.get("data", {})) if cms_doc else {}
    cms_data.pop("_id", None)

    default_hero_url = "/heroes/ndufo_hero_slide1_retina.jpg"
    default_hero_url_2 = "/heroes/ndufo_hero_slide2_retina.jpg"
    default_hero_url_3 = "/heroes/ndufo_hero_slide3_retina.jpg"

    dj_slugs = {
        "khalid", "khalidwaves", "djksouldier", "dj-k-souldier", "djzinhlevibes", "dj-zinhle-vibes",
        "djmaphoria", "dj-maphoria", "selectorkofi", "selector-kofi", "djkalonje", "dj-kalonje", "dj_kalonje",
        "djcj", "dj-cj", "dj_cj", "djcjkenya", "dj-cj-kenya", "dj_cj_kenya", "syukiyamukamba", "djcjproductions"
    }
    dj_display_names = {
        "khalid": "Khalid Waves",
        "khalidwaves": "Khalid Waves",
        "djksouldier": "DJ K-Souldier",
        "dj-k-souldier": "DJ K-Souldier",
        "djzinhlevibes": "DJ Zinhle Vibes",
        "dj-zinhle-vibes": "DJ Zinhle Vibes",
        "djmaphoria": "DJ Maphoria",
        "dj-maphoria": "DJ Maphoria",
        "selectorkofi": "Selector Kofi",
        "selector-kofi": "Selector Kofi",
        "djkalonje": "DJ Kalonje",
        "djcj": "DJ CJ Kenya",
        "dj-cj": "DJ CJ Kenya",
        "dj_cj": "DJ CJ Kenya",
        "djcjkenya": "DJ CJ Kenya",
        "dj-cj-kenya": "DJ CJ Kenya",
        "dj_cj_kenya": "DJ CJ Kenya",
        "syukiyamukamba": "DJ CJ Kenya",
        "djcjproductions": "DJ CJ Kenya",
    }

    merged = {}
    if epk_doc:
        merged = {k: v for k, v in epk_doc.items() if k != "_id"}
        merged["_id"] = str(epk_doc["_id"])
    elif cms_data:
        merged = dict(cms_data)
        merged["subdomain"] = clean_subdomain
    else:
        # Fallback template shape with creator-specific hero presentation
        display_title = dj_display_names.get(clean_subdomain) or clean_subdomain.capitalize()
        merged = {
            "subdomain": clean_subdomain,
            "artist_name": display_title,
            "siteName": display_title,
            "headline": f"Official {display_title} Web World",
            "bio": f"Welcome to the official Electronic Press Kit for {display_title}.",
            "accentColor": "#00f0ff",
            "secondaryColor": "#ff007f",
            "fontFamily": "Sansation, sans-serif",
            "themeBg": "linear-gradient(135deg, #0f0c20 0%, #1a0826 100%)",
            "heroImageUrl": default_hero_url,
            "heroImages": [default_hero_url, default_hero_url_2, default_hero_url_3],
            "heroSlides": [
                {
                    "id": 1,
                    "img": default_hero_url,
                    "title1": display_title,
                    "title2": "Verified Sovereign Creator",
                    "title3": "High-Quality Continuous Audio • Direct Fan Engagement • Direct Escrow Settlement"
                },
                {
                    "id": 2,
                    "img": default_hero_url_2,
                    "title1": f"{display_title} Live Showcase",
                    "title2": "Club Residencies & Festival Mainstages",
                    "title3": "VIP Fan Pass & Direct Ticketing via TuneBooking"
                },
                {
                    "id": 3,
                    "img": default_hero_url_3,
                    "title1": f"{display_title} — Master Audio",
                    "title2": "Lossless Audio & Direct Fan Passes",
                    "title3": "Exclusive VIP Vault Access"
                }
            ],
            "videos": get_default_videos(display_title),
            "is_default": True
        }

    if cms_data:
        cms_ver = cms_doc.get("version", 1)
        epk_ver = epk_doc.get("version", 1) if epk_doc else 0
        cms_updated = cms_doc.get("updated_at") or cms_data.get("updated_at")
        epk_updated = epk_doc.get("updated_at") if epk_doc else None

        cms_is_newer = (cms_ver >= epk_ver) or (cms_updated and epk_updated and cms_updated >= epk_updated)

        # High-priority visual and layout keys that AI or CMS updates
        priority_keys = [
            "heroImageUrl", "heroImages", "heroSlides", "heroImage", "hero_image",
            "pageHeaders", "headerImageUrl", "headerImages",
            "heroAnimStyle", "heroTitle1", "heroTitle2", "heroTitle3",
            "videos", "albums", "releases"
        ]
        for pk in priority_keys:
            if pk in cms_data and cms_data[pk]:
                if cms_is_newer or pk not in merged or not merged[pk]:
                    merged[pk] = cms_data[pk]

        if cms_is_newer:
            for k, v in cms_data.items():
                if v is not None and v != "":
                    merged[k] = v

        # Synchronize db.epks with the merged state so both collections are always coherent
        sync_payload = {k: v for k, v in merged.items() if k != "_id"}
        try:
            db.epks.update_one(
                {"subdomain": clean_subdomain},
                {"$set": sync_payload},
                upsert=True
            )
        except Exception:
            pass

    # Ensure hero presentation fields are never empty
    if not merged.get("heroImageUrl"):
        merged["heroImageUrl"] = default_hero_url
    if not merged.get("heroImages") or not len(merged["heroImages"]):
        merged["heroImages"] = [default_hero_url, default_hero_url_2, default_hero_url_3]
    if not merged.get("heroSlides") or not len(merged["heroSlides"]):
        merged["heroSlides"] = [
            {
                "id": 1,
                "img": default_hero_url,
                "title1": merged.get("artist_name") or clean_subdomain.capitalize(),
                "title2": merged.get("headline") or "Official Intermaven Creator Web World",
                "title3": "High-Quality Digital Singles • Collector Vinyl & CDs • Direct Fan Ticketing"
            },
            {
                "id": 2,
                "img": default_hero_url_2,
                "title1": "World Tour 2026 Live Showcase",
                "title2": "Headline Dates: Tokyo, London & Nairobi",
                "title3": "VIP Fan Pass & Direct Ticketing via TuneBooking"
            },
            {
                "id": 3,
                "img": default_hero_url_3,
                "title1": f"{merged.get('artist_name') or clean_subdomain.capitalize()} — Master Audio",
                "title2": "Lossless Audio & Direct Fan Passes",
                "title3": "Exclusive VIP Vault Access"
            }
        ]

    # Ensure videos are never empty and reflect full EPK media collection
    if not merged.get("videos") or not len(merged["videos"]):
        merged["videos"] = get_default_videos(merged.get("artist_name") or clean_subdomain.capitalize())

    # Ensure tracks and albums are synchronized strictly from this creator's catalogue
    tracks = merged.get("tracks") or []
    if not tracks:
        cat_doc = db.catalog_tracks.find_one({"subdomain": clean_subdomain})
        tracks = cat_doc.get("tracks", []) if cat_doc else []
    if not tracks and clean_subdomain in djcj_aliases:
        cat_doc = db.catalog_tracks.find_one({"subdomain": "djcjkenya"})
        tracks = cat_doc.get("tracks", []) if cat_doc else []
    if not tracks:
        artist_query = {"$or": [
            {"subdomain": clean_subdomain},
            {"artist": {"$regex": f"^{re.escape(merged.get('artist_name') or clean_subdomain)}$", "$options": "i"}}
        ]}
        if clean_subdomain in djcj_aliases:
            artist_query["$or"].extend([
                {"subdomain": "djcjkenya"},
                {"user_id": "6af1bc22b5f620b01734e203"},
                {"artist": {"$regex": "DJ CJ", "$options": "i"}}
            ])
        direct_tracks = list(db.tracks.find(artist_query))
        if direct_tracks:
            tracks = [{**t, "_id": str(t.get("_id"))} for t in direct_tracks]
    merged["tracks"] = tracks
    if tracks:
        try:
            from routes.catalog_router import build_creator_albums
            merged["albums"] = build_creator_albums(clean_subdomain, tracks)
        except Exception:
            merged["albums"] = merged.get("albums") or []
    else:
        merged["albums"] = merged.get("albums") or []

    if "_id" not in merged:
        merged["_id"] = clean_subdomain

    # Infer and attach persona / creator_type and DJ-specific EPK payload
    if clean_subdomain in dj_slugs or clean_subdomain.startswith("dj") or clean_subdomain.startswith("selector"):
        merged["creator_type"] = "dj"
        merged["persona"] = "dj"
        if clean_subdomain in dj_display_names and (not merged.get("siteName") or merged.get("siteName", "").lower() in ("ndufo", clean_subdomain)):
            merged["siteName"] = dj_display_names[clean_subdomain]
            merged["artist_name"] = dj_display_names[clean_subdomain]
        merged["tagline"] = "Official DJ Electronic Press Kit • Cleared Mixes • Rate Card & Gig Booking"
    elif clean_subdomain in ("brian-omondi", "brianomondi") or "producer" in clean_subdomain or "rivera" in clean_subdomain:
        merged["creator_type"] = "producer"
        merged["persona"] = "producer"
    elif clean_subdomain in ("nairobicybersound", "intermavenpublishing") or "label" in clean_subdomain or "publishing" in clean_subdomain:
        merged["creator_type"] = "label"
        merged["persona"] = "label"
    elif "pod" in clean_subdomain or "brief" in clean_subdomain or "wanjiru" in clean_subdomain or "otieno" in clean_subdomain:
        merged["creator_type"] = "podcaster"
        merged["persona"] = "podcaster"
    elif not merged.get("creator_type"):
        merged["creator_type"] = "artist"
        merged["persona"] = "artist"

    # Fetch DJ mixes strictly belonging to this creator / DJ
    effective_name = merged.get("artist_name") or clean_subdomain
    alphanumeric_sub = re.sub(r'[^a-zA-Z0-9]', '', clean_subdomain)
    fuzzy_pat = r"[\s_-]*".join([re.escape(c) for c in alphanumeric_sub]) if alphanumeric_sub else clean_subdomain

    dj_conditions = [
        {"subdomain": clean_subdomain},
        {"subdomain": {"$regex": f"^{re.escape(clean_subdomain)}$", "$options": "i"}},
        {"dj_name": {"$regex": f"^{re.escape(effective_name)}$", "$options": "i"}},
        {"dj_name": {"$regex": fuzzy_pat, "$options": "i"}},
        {"dj_handle": {"$regex": fuzzy_pat, "$options": "i"}},
        {"user_id": clean_subdomain},
    ]
    if merged.get("user_id"):
        dj_conditions.append({"user_id": str(merged["user_id"])})
    owner_email = (merged.get("owner_email") or merged.get("email") or "").strip().lower()
    if owner_email:
        dj_conditions.append({"dj_email": {"$regex": f"^{re.escape(owner_email)}$", "$options": "i"}})
    if clean_subdomain in djcj_aliases:
        dj_conditions.extend([
            {"subdomain": "djcjkenya"},
            {"user_id": "6af1bc22b5f620b01734e203"},
            {"dj_name": {"$regex": "DJ CJ", "$options": "i"}}
        ])
    dj_query = {"$or": dj_conditions}
    creator_mixes = list(db.dj_mixes.find(dj_query))

    def _norm_epk_media(u: Optional[str]) -> str:
        if not u or not isinstance(u, str):
            return ""
        s = u.strip()
        if s.startswith(("/uploads/", "/heroes/", "/headers/")):
            return f"/api{s}"
        return s

    DEFAULT_DJ_ART = "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80"

    def _fmt_plays(n: int) -> str:
        n = int(n or 0)
        if n >= 1_000_000:
            return f"{n / 1_000_000:.1f}M".replace(".0M", "M")
        if n >= 1_000:
            return f"{n / 1_000:.1f}K".replace(".0K", "K")
        return str(n)

    def _play_counts(id_list) -> dict:
        """Verified (>=30s, non-fraud) plays from db.stream_events keyed by track_id."""
        ids = list({str(x) for x in id_list if x})
        if not ids:
            return {}
        try:
            rows = db.stream_events.aggregate([
                {"$match": {"track_id": {"$in": ids}, "is_qualified_play": True}},
                {"$group": {"_id": "$track_id", "n": {"$sum": 1}}},
            ])
            return {r["_id"]: int(r["n"]) for r in rows}
        except Exception:
            return {}

    mix_play_counts = _play_counts(
        [str(m.get("_id")) for m in creator_mixes] + [m.get("title") for m in creator_mixes]
    )

    def _safe_dj_art(raw: Optional[str]) -> str:
        val = (raw or "").strip()
        if not val or "default_dj_mix.jpg" in val or val.startswith(("blob:", "data:")):
            return DEFAULT_DJ_ART
        return _norm_epk_media(val)

    serialized_mixes = []
    for m in creator_mixes:
        art = _safe_dj_art(m.get("artwork_url") or m.get("cover_image_url"))
        aud = _norm_epk_media(m.get("audio_url") or "")
        mix_plays = int(m.get("plays_count") or 0) + mix_play_counts.get(str(m.get("_id")), 0) + mix_play_counts.get(m.get("title") or "", 0)
        serialized_mixes.append({
            "id": str(m.get("_id")),
            "title": m.get("title"),
            "dj_name": m.get("dj_name") or effective_name,
            "genre": m.get("genre", "Afro-House"),
            "duration": m.get("duration", "45:00"),
            "bpm_avg": m.get("bpm_avg", 120),
            "commercial_price": float(m.get("commercial_price") or 4.99),
            "recommended_price": float(m.get("recommended_price") or m.get("commercial_price") or 4.99),
            "price_credits": int(m.get("price_credits") or 500),
            "audio_url": aud,
            "artwork_url": art,
            "plays_count": mix_plays,
            "streams": _fmt_plays(mix_plays),
            "is_original_ip_only": bool(m.get("is_original_ip_only", False)),
            "sale_locked": bool(m.get("sale_locked", True)),
            "status": m.get("status", "published_for_sale"),
            "tracklist": m.get("tracklist", []),
            "created_at": str(m.get("created_at", ""))
        })
    merged["dj_mixes"] = serialized_mixes

    # ------------------------------------------------------------------------------------------------
    # PRODUCER & LABEL EPK RECONCILIATION (live data only: never the cloned Ndufo template catalogue)
    # ------------------------------------------------------------------------------------------------
    ctype_now = merged.get("creator_type")
    _DEMO_AUDIO_FILES = {
        "enenda.wav", "running.wav", "pray_tell.wav", "hii_game_si_bano.wav",
        "i_ll_come_back_home.wav", "machete_wail_song.wav", "haiya.wav",
    }

    def _is_template_track(t: Dict[str, Any]) -> bool:
        """Tracks cloned from the Ndufo demo catalogue (placeholder picsum covers / bundled demo WAVs)."""
        aud = str(t.get("audioUrl") or t.get("audio_url") or "").split("?")[0].lower()
        cov = str(t.get("coverArt") or t.get("cover") or t.get("artwork_url") or "")
        return "picsum.photos" in cov or aud.rsplit("/", 1)[-1] in _DEMO_AUDIO_FILES

    if ctype_now in ("producer", "label", "publisher") and clean_subdomain != "ndufo":
        merged["tracks"] = [t for t in (merged.get("tracks") or []) if isinstance(t, dict) and not _is_template_track(t)]

    if ctype_now == "producer":
        beats_out: List[Dict[str, Any]] = []
        try:
            from routes.beats_router import _ensure_canonical_beats_seeded, _serialize_beat
            _ensure_canonical_beats_seeded()
            beat_conditions = [
                {"producer_subdomain": clean_subdomain},
                {"producer_subdomain": {"$regex": f"^{re.escape(clean_subdomain)}$", "$options": "i"}},
                {"user_id": clean_subdomain},
            ]
            if merged.get("artist_name"):
                beat_conditions.append({"producer_name": {"$regex": f"^{re.escape(str(merged['artist_name']))}$", "$options": "i"}})
            if merged.get("user_id"):
                beat_conditions.append({"user_id": str(merged["user_id"])})
            if owner_email:
                beat_conditions.append({"producer_email": {"$regex": f"^{re.escape(owner_email)}$", "$options": "i"}})
            beats_out = [_serialize_beat(b) for b in db.producer_beats.find({"$or": beat_conditions}).sort("created_at", -1)]
        except Exception as _beat_err:
            import logging as _lg
            _lg.getLogger(__name__).warning("Producer beat reconciliation failed for %s: %s", clean_subdomain, _beat_err)
        merged["beats"] = beats_out

        # Identity fallbacks so a thin producer EPK never renders as an anonymous/blank page
        prod_name = (
            merged.get("artist_name") or merged.get("siteName")
            or (beats_out[0].get("producer_name") if beats_out else None)
            or clean_subdomain.replace("-", " ").replace("_", " ").title()
        )
        merged.setdefault("artist_name", prod_name)
        merged.setdefault("siteName", prod_name)
        if not merged.get("headline"):
            merged["headline"] = f"{prod_name} — Official Producer EPK • Beat Store • Stem Licensing"
        if not merged.get("bio"):
            merged["bio"] = f"{prod_name} is a beatmaker and producer on TuneMavens. License lossless instrumentals, 24-bit WAV stems or exclusive buyouts with automatic Split Cascade publishing."

        beat_tracks = []
        for idx, sb in enumerate(beats_out):
            beat_tracks.append({
                "id": sb.get("id") or f"beat-{idx}",
                "_id": sb.get("id") or f"beat-{idx}",
                "title": sb.get("title"),
                "artist": sb.get("producer_name") or prod_name,
                "producer": sb.get("producer_name") or prod_name,
                "isrc": f"BEAT-PR-{str(sb.get('id') or idx)[-6:]}",
                "duration": sb.get("duration") or "3:15",
                "bpm": sb.get("bpm") or 120,
                "key": sb.get("musical_key") or sb.get("key") or "C Minor",
                "streams": sb.get("streams", "0"),
                "plays_count": sb.get("plays_count", 0),
                "release": "Producer Beat Catalog",
                "priceCredits": sb.get("lease_credits") or 4500,
                "price_credits": sb.get("lease_credits") or 4500,
                "coverArt": _norm_epk_media(sb.get("artwork_url") or ""),
                "audioUrl": sb.get("audio_url") or "",
                "is_producer_beat": True,
                "category": sb.get("genre") or "Beat Store",
            })
        merged["tracks"] = list(merged.get("tracks") or []) + beat_tracks

    if ctype_now in ("label", "publisher"):
        # Signed roster + one-stop catalogue come from db.artists / db.catalog_tracks, never a hard-coded demo roster.
        owner_ids = {str(x) for x in (merged.get("user_id"), merged.get("owner_id")) if x}
        owner_emails = {owner_email} if owner_email else set()
        if owner_email:
            try:
                u_doc = db.users.find_one({"email": {"$regex": f"^{re.escape(owner_email)}$", "$options": "i"}}, {"_id": 1})
                if u_doc:
                    owner_ids.add(str(u_doc["_id"]))
            except Exception:
                pass
        clauses = [{"label_subdomain": clean_subdomain}]
        if owner_ids:
            clauses += [{"owner_id": {"$in": list(owner_ids)}}, {"label_id": {"$in": list(owner_ids)}}]
        if owner_emails:
            clauses.append({"owner_email": {"$in": list(owner_emails)}})
        try:
            roster_docs = list(db.artists.find({"$or": clauses}))
            if not roster_docs:  # seeded / default labels manage the authoritative default roster
                roster_docs = list(db.artists.find({"$or": [{"owner_id": "default_owner"}, {"owner_id": ""}, {"owner_id": {"$exists": False}}]}))
        except Exception:
            roster_docs = []

        roster_out: List[Dict[str, Any]] = []
        roster_subs: List[str] = []
        for a in roster_docs:
            a_sub = str(a.get("subdomain") or "").strip().lower()
            a_type = str(a.get("creator_type") or a.get("persona") or "").lower()
            if not a_sub or a_sub == clean_subdomain or a_type in ("label", "publisher"):
                continue
            if not a_type:
                role_txt = str(a.get("role") or "").lower()
                a_type = "dj" if ("dj" in role_txt or "selector" in role_txt) else ("producer" if "produc" in role_txt else ("podcaster" if "pod" in role_txt else "artist"))
            avatar = _norm_epk_media(a.get("avatar") or "")
            if "picsum.photos" in avatar:
                avatar = ""
            roster_subs.append(a_sub)
            roster_out.append({
                "id": str(a.get("id") or a_sub),
                "name": a.get("name") or a_sub,
                "slug": a_sub,
                "persona": a_type,
                "genre": a.get("genre") or a.get("role") or "",
                "listeners": a.get("listeners") or "",
                "avatar": avatar,
                "bio": a.get("bio") or "",
            })
        if not merged.get("roster"):
            merged["roster"] = roster_out

        # One-stop catalogue: real tracks from the roster's catalogues (playable, priced, real play counts)
        label_tracks: List[Dict[str, Any]] = []
        seen_keys = {str(t.get("isrc") or t.get("id") or t.get("title")).lower() for t in (merged.get("tracks") or [])}
        name_by_sub = {r["slug"]: r["name"] for r in roster_out}
        for sub in roster_subs:
            try:
                cat = db.catalog_tracks.find_one({"subdomain": sub}) or {}
            except Exception:
                cat = {}
            for t in (cat.get("tracks") or [])[:6]:
                key = str(t.get("isrc") or t.get("id") or t.get("title")).lower()
                if key in seen_keys:
                    continue
                seen_keys.add(key)
                label_tracks.append({
                    **{k: v for k, v in t.items() if k != "_id"},
                    "id": str(t.get("id") or t.get("isrc") or t.get("title")),
                    "artist": t.get("artist") or name_by_sub.get(sub) or sub,
                    "coverArt": _norm_epk_media(t.get("coverArt") or t.get("cover") or ""),
                    "audioUrl": t.get("audioUrl") or t.get("audio_url") or "",
                })
        if label_tracks:
            lt_counts = _play_counts([str(t.get("isrc") or "") for t in label_tracks] + [str(t.get("id") or "") for t in label_tracks])
            for lt in label_tracks:
                real = lt_counts.get(str(lt.get("isrc") or ""), 0) + lt_counts.get(str(lt.get("id") or ""), 0)
                if real:
                    lt["streams"] = _fmt_plays(real)
                    lt["plays_count"] = real
                else:
                    lt["streams"] = lt.get("streams") if lt.get("streams") not in (None, "") else "0"
        merged["tracks"] = list(merged.get("tracks") or []) + label_tracks

    # Reconcile DJ mixes from db.dj_mixes into DJ EPK tracks so Featured DJ Mixes & Sets always pulls live DJ Mixes & artwork
    if (merged.get("creator_type") == "dj" or not merged.get("tracks") or not len(merged["tracks"])) and serialized_mixes:
        mix_tracks = []
        for sm in serialized_mixes:
            mix_tracks.append({
                "id": sm["id"],
                "_id": sm["id"],
                "title": sm["title"],
                "artist": sm["dj_name"],
                "dj_name": sm["dj_name"],
                "isrc": f"MIX-DJ-{sm['id'][-6:]}",
                "duration": sm["duration"],
                "streams": sm["streams"],
                "plays_count": sm["plays_count"],
                "release": "DJ Mix 2026",
                "priceCredits": sm["price_credits"],
                "price_credits": sm["price_credits"],
                "coverArt": sm["artwork_url"],
                "artwork_url": sm["artwork_url"],
                "audioUrl": sm["audio_url"],
                "is_dj_mix": True,
                "category": sm["genre"]
            })
        merged["tracks"] = mix_tracks

    # Reconcile DJ mix covers and entries into albums so DJ EPKs always show up-to-date mixes & covers
    existing_albums = list(merged.get("albums") or [])
    mix_by_title = {(sm.get("title") or "").strip().lower(): sm for sm in serialized_mixes}
    reconciled_albums = []
    seen_album_titles = set()
    ndufo_template_titles = {"nairobi cyberwave (deluxe lp)", "rift valley soundscapes", "afro-synth cascade", "midnight mara starlight"}
    for alb in existing_albums:
        a_copy = dict(alb)
        t_key = (a_copy.get("title") or "").strip().lower()
        if merged.get("creator_type") in ("dj", "producer", "label", "publisher") and clean_subdomain != "ndufo" and t_key in ndufo_template_titles:
            continue
        if t_key in mix_by_title and mix_by_title[t_key].get("artwork_url"):
            a_copy["cover"] = mix_by_title[t_key]["artwork_url"]
        elif a_copy.get("cover") or a_copy.get("coverArt"):
            a_copy["cover"] = _safe_dj_art(a_copy.get("cover") or a_copy.get("coverArt"))
        if t_key:
            seen_album_titles.add(t_key)
        reconciled_albums.append(a_copy)

    if (not reconciled_albums or merged.get("creator_type") == "dj") and serialized_mixes:
        for sm in serialized_mixes:
            t_key = (sm.get("title") or "").strip().lower()
            if t_key and t_key not in seen_album_titles:
                seen_album_titles.add(t_key)
                reconciled_albums.append({
                    "id": f"alb-mix-{sm['id']}",
                    "title": sm["title"],
                    "artist": sm["dj_name"],
                    "year": "2026",
                    "type": "DJ MIX",
                    "cover": sm["artwork_url"],
                    "tracksCount": len(sm.get("tracklist", [])) or 1,
                    "streams": sm["streams"],
                    "priceCredits": sm["price_credits"],
                    "isrc": f"ALB-DJ-{sm['id'][-6:]}",
                    "is_dj_mix": True
                })
    merged["albums"] = reconciled_albums

    # Fetch playlists strictly belonging to this creator (public/unlisted)
    playlist_or = [
        {"subdomain": clean_subdomain},
        {"user_id": clean_subdomain},
        {"creator": {"$regex": f"^{re.escape(effective_name)}$", "$options": "i"}},
        {"creator_id": clean_subdomain}
    ]
    if merged.get("user_id"):
        playlist_or.append({"user_id": str(merged["user_id"])})
    creator_playlists = list(db.playlists.find({
        "$and": [
            {"$or": playlist_or},
            {"visibility": {"$ne": "private"}}
        ]
    }).sort("updated_at", -1))
    merged["playlists"] = [
        {
            "id": str(p.get("_id")),
            "title": p.get("title") or p.get("name"),
            "name": p.get("name") or p.get("title"),
            "description": p.get("description", ""),
            "visibility": p.get("visibility", "public"),
            "cover": _norm_epk_media(p.get("cover") or p.get("coverArt") or "") or (
                _norm_epk_media((p.get("tracks") or [{}])[0].get("cover") or (p.get("tracks") or [{}])[0].get("coverArt") or "")
                if p.get("tracks") else ""
            ),
            "tracks": p.get("tracks", []),
            "track_count": len(p.get("tracks", []))
        }
        for p in creator_playlists
    ]

    return merged


@router.get("/check-availability/{subdomain}")
def check_subdomain_availability(subdomain: str, request: Request):
    """Check whether a subdomain/username is available across the Intermaven network."""
    clean_subdomain = subdomain.lower().strip().replace(" ", "")
    existing_epk = db.epks.find_one({"subdomain": clean_subdomain})
    existing_user = db.users.find_one({"username": {"$regex": f"^{clean_subdomain}$", "$options": "i"}})

    token = _extract_token(request)
    current_user_id = None
    if token:
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            current_user_id = payload.get("sub")
        except Exception:
            pass

    # If already claimed by current user, it is available for them to use
    if current_user_id:
        if existing_epk and (existing_epk.get("user_id") == current_user_id or str(existing_epk.get("_id")) == current_user_id):
            return {"available": True, "subdomain": clean_subdomain, "reason": "owned_by_you"}
        if existing_user and str(existing_user.get("_id")) == current_user_id:
            return {"available": True, "subdomain": clean_subdomain, "reason": "owned_by_you"}

    # If claimed by someone else
    if existing_epk or existing_user:
        return {
            "available": False,
            "subdomain": clean_subdomain,
            "reason": "taken",
            "suggestions": [
                f"{clean_subdomain}-official",
                f"{clean_subdomain}-music",
                f"{clean_subdomain}-live"
            ]
        }

    return {"available": True, "subdomain": clean_subdomain, "reason": "available"}


def _assert_epk_subdomain_ownership(clean_subdomain: str, current_user: dict) -> None:
    """Verify the authenticated user owns this EPK or manages it via affiliate/label roster (or is admin)."""
    scope = _get_allowed_epk_scope(current_user)
    if scope is None:
        return
    existing = db.epks.find_one({"subdomain": clean_subdomain})
    if existing:
        owner_id = str(existing.get("user_id") or "")
        owner_email = (existing.get("owner_email") or "").lower()
        if (
            owner_id not in scope["user_ids"]
            and owner_email not in scope["emails"]
            and clean_subdomain not in scope["subdomains"]
        ):
            raise HTTPException(status_code=403, detail="Access denied: cannot modify another user's EPK.")


@router.put("/public/{subdomain}", response_model=Dict[str, Any])
def update_public_epk(subdomain: str, payload: Dict[str, Any], current_user: dict = Depends(get_current_user)):
    """Update published EPK configuration directly from the Live CMS Editor."""
    clean_subdomain = subdomain.lower().strip().replace(" ", "")
    _assert_epk_subdomain_ownership(clean_subdomain, current_user)
    payload["updated_at"] = datetime.now(timezone.utc)
    payload["subdomain"] = clean_subdomain
    payload["artist_name"] = payload.get("artist_name") or clean_subdomain.capitalize()
    
    # Snapshot into layout history for rollback capability like Mother-CMS
    try:
        history_entry = {
            "subdomain": clean_subdomain,
            "data": payload,
            "saved_at": datetime.now(timezone.utc),
            "version": int(datetime.now(timezone.utc).timestamp())
        }
        db.epk_history.insert_one(history_entry)
    except Exception:
        pass

    clean_payload = {k: v for k, v in payload.items() if k != "_id"}
    db.epks.update_one(
        {"subdomain": clean_subdomain},
        {"$set": clean_payload},
        upsert=True
    )

    # Synchronize to Mother-CMS layouts
    layout_id = f"epk_{clean_subdomain}"
    existing_cms = db.cms_layouts.find_one({"layout_id": layout_id})
    new_cms_ver = (existing_cms.get("version", 1) + 1) if existing_cms else 1
    db.cms_layouts.update_one(
        {"layout_id": layout_id},
        {"$set": {
            "layout_id": layout_id,
            "data": clean_payload,
            "version": new_cms_ver,
            "updated_at": datetime.now(timezone.utc)
        }},
        upsert=True
    )

    saved = db.epks.find_one({"subdomain": clean_subdomain})
    if saved:
        saved["_id"] = str(saved["_id"])
    return saved or payload


@router.post("/public/{subdomain}/rollback/{version}", response_model=Dict[str, Any])
def rollback_public_epk(subdomain: str, version: int, current_user: dict = Depends(get_current_user)):
    """Roll back EPK to a previous CMS snapshot."""
    clean_subdomain = subdomain.lower().strip().replace(" ", "")
    _assert_epk_subdomain_ownership(clean_subdomain, current_user)
    entry = db.epk_history.find_one({"subdomain": clean_subdomain, "version": version})
    if not entry:
        raise HTTPException(status_code=404, detail="Snapshot version not found")
    data = entry["data"]
    data["updated_at"] = datetime.now(timezone.utc)
    clean_data = {k: v for k, v in data.items() if k != "_id"}
    db.epks.update_one({"subdomain": clean_subdomain}, {"$set": clean_data})

    # Synchronize rollback to db.cms_layouts
    layout_id = f"epk_{clean_subdomain}"
    db.cms_layouts.update_one(
        {"layout_id": layout_id},
        {"$set": {
            "layout_id": layout_id,
            "data": clean_data,
            "version": version,
            "updated_at": datetime.now(timezone.utc)
        }},
        upsert=True
    )

    saved = db.epks.find_one({"subdomain": clean_subdomain})
    if saved:
        saved["_id"] = str(saved["_id"])
    return saved or clean_data


@router.get("/public/{subdomain}/history")
def get_epk_history(subdomain: str):
    """Get history of CMS snapshots for rollback."""
    clean_subdomain = subdomain.lower().strip().replace(" ", "")
    cursor = db.epk_history.find({"subdomain": clean_subdomain}).sort("saved_at", -1).limit(15)
    history = []
    for doc in cursor:
        doc["_id"] = str(doc["_id"])
        history.append(doc)
    return history


@router.post("/public/{subdomain}")
def update_public_epk_post(subdomain: str, payload: Dict[str, Any], current_user: dict = Depends(get_current_user)):
    clean_subdomain = subdomain.lower().strip().replace(" ", "")
    _assert_epk_subdomain_ownership(clean_subdomain, current_user)
    payload["subdomain"] = clean_subdomain
    payload["updated_at"] = datetime.now(timezone.utc)
    clean_payload = {k: v for k, v in payload.items() if k != "_id"}
    db.epks.update_one(
        {"subdomain": clean_subdomain},
        {"$set": clean_payload},
        upsert=True
    )

    layout_id = f"epk_{clean_subdomain}"
    existing_cms = db.cms_layouts.find_one({"layout_id": layout_id})
    new_cms_ver = (existing_cms.get("version", 1) + 1) if existing_cms else 1
    db.cms_layouts.update_one(
        {"layout_id": layout_id},
        {"$set": {
            "layout_id": layout_id,
            "data": clean_payload,
            "version": new_cms_ver,
            "updated_at": datetime.now(timezone.utc)
        }},
        upsert=True
    )

    saved = db.epks.find_one({"subdomain": clean_subdomain})
    if saved:
        saved["_id"] = str(saved["_id"])
    return saved or payload


class CreatorHeaderAiEditRequest(BaseModel):
    prompt: str
    style: Optional[str] = "cinematic"
    seed: Optional[int] = None


@router.post("/{subdomain}/edit-header-ai")
def edit_creator_header_ai(
    subdomain: str,
    payload: CreatorHeaderAiEditRequest,
    current_user: dict = Depends(get_current_user)
):
    """AI-Assisted creator header image generation & prompt-based editing.
    Generates a bespoke 2560x854 retina widescreen banner for the creator's EPK/profile,
    persisting it to all web app public assets and updating MongoDB.
    """
    clean_subdomain = subdomain.lower().strip().replace(" ", "")
    _assert_epk_subdomain_ownership(clean_subdomain, current_user)
    prompt = payload.prompt.strip()
    if not prompt:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Prompt cannot be empty"
        )

    target_w, target_h = (2560, 854)
    full_prompt = f"High resolution widescreen cinematic banner for music creator {clean_subdomain}, {prompt}, vibrant neon lighting, dark aesthetic, 8k ultra detailed, masterpiece, sharp focus"
    
    img = None
    seed = payload.seed or int(datetime.now(timezone.utc).timestamp()) % 10000000
    
    try:
        clean_url_prompt = urllib.parse.quote(full_prompt)
        url = f"https://image.pollinations.ai/prompt/{clean_url_prompt}?width={target_w}&height={target_h}&nologo=true&seed={seed}"
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        )
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = resp.read()
        downloaded = Image.open(io.BytesIO(data)).convert("RGB")
        if downloaded.size != (target_w, target_h):
            downloaded = downloaded.resize((target_w, target_h), Image.Resampling.LANCZOS)
        img = downloaded
    except Exception:
        # Fallback to local procedural rendering
        img = Image.new("RGB", (target_w, target_h), color=(8, 12, 28))
        draw = ImageDraw.Draw(img)
        # Background mood gradient / shapes
        draw.rectangle([0, 0, target_w, target_h], fill=(9, 14, 32))
        for i in range(12):
            x0 = (i * 220) % target_w
            y0 = 0
            x1 = x0 + 180
            y1 = target_h
            fill_c = (0, 240, 255, 20) if i % 2 == 0 else (255, 0, 127, 20)
            draw.rectangle([x0, y0, x1, y1], outline=(0, 240, 255) if i % 2 == 0 else (255, 0, 127))

    # Enhance sharpness
    enhancer = ImageEnhance.Sharpness(img)
    crisp = enhancer.enhance(1.2)
    crisp = crisp.filter(ImageFilter.UnsharpMask(radius=1.5, percent=120, threshold=2))

    filename = f"header_{clean_subdomain}_custom.jpg"
    base_dir = r"c:\BOCM\Apps	unemavens"
    target_dirs = [
        os.path.join(base_dir, "backend", "uploads", "headers"),
        os.path.join(base_dir, "apps", "portal", "public", "headers"),
        os.path.join(base_dir, "apps", "tunestream", "public", "headers"),
        os.path.join(base_dir, "apps", "syncmavens", "public", "headers"),
        os.path.join(base_dir, "apps", "portal", "dist", "headers"),
        os.path.join(base_dir, "apps", "tunestream", "dist", "headers"),
    ]

    saved_paths = []
    for d in target_dirs:
        try:
            os.makedirs(d, exist_ok=True)
            out_file = os.path.join(d, filename)
            crisp.save(out_file, format="JPEG", quality=95, optimize=True, dpi=(96, 96))
            saved_paths.append(out_file)
        except Exception:
            pass

    timestamp = int(datetime.now(timezone.utc).timestamp())
    header_url = f"/headers/{filename}?v={timestamp}"

    # Update epk and creator records
    db.epks.update_one(
        {"subdomain": clean_subdomain},
        {"$set": {
            "headerImageUrl": header_url,
            "pageHeaders.profile": header_url,
            "headerPrompt": prompt,
            "updated_at": datetime.now(timezone.utc)
        }},
        upsert=True
    )

    db.creators.update_one(
        {"subdomain": clean_subdomain},
        {"$set": {
            "headerImageUrl": header_url,
            "headerPrompt": prompt,
            "updated_at": datetime.now(timezone.utc)
        }},
        upsert=True
    )

    return {
        "success": True,
        "subdomain": clean_subdomain,
        "headerImageUrl": header_url,
        "prompt": prompt,
        "message": f"AI-Assisted header for '{clean_subdomain}' generated and deployed successfully."
    }
