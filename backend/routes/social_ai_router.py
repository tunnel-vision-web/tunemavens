"""Social AI Router.

Handles text-to-image (cover art) and text-to-video (short clip promos) generation prompts,
format recommendations, AI captions, and YouTube API integrations.
"""
import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, Form, HTTPException, Request, status
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel
from bson import ObjectId

import os
import io
import hmac
import json
import time
import base64
import hashlib
import secrets
import urllib.parse
import urllib.request
from PIL import Image, ImageFilter, ImageEnhance
from auth import get_current_user, get_optional_user
from config import db
from models import GeneratedAsset, AssetUpdateRequest
from services.youtube_service import youtube_service
from services.usage_metering_service import record_ai_usage
from services.logo_generator import (
    GOOGLE_FONTS_CATALOG,
    fetch_and_cache_google_font,
    get_comp_variation,
    render_studio_logo,
    remove_image_background,
    search_or_propose_google_fonts,
    try_gemini_nano_banana,
    try_openai_image,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/social-ai", tags=["social-ai"])

RETINA_DIMENSIONS = {
    "16:9": (2560, 1440),
    "3:1": (2560, 854),
    "banner": (2560, 854),
    "header": (2560, 854),
    "1:1": (2048, 2048),
    "4:5": (1600, 2000),
    "portrait": (1600, 2000),
    "9:16": (1440, 2560),
}


class ArtGenerateRequest(BaseModel):
    prompt: str
    aspect_ratio: Optional[str] = "16:9"
    width: Optional[int] = None
    height: Optional[int] = None
    mode: Optional[str] = "art"  # "art" | "logo"
    brand_name: Optional[str] = ""
    style_id: Optional[str] = "minimal_monogram"
    primary_color: Optional[str] = "#a78bfa"
    accent_color: Optional[str] = "#22d3ee"
    background_mode: Optional[str] = "solid"  # "solid" | "transparent"
    background_color: Optional[str] = "#080c18"
    font_style: Optional[str] = "Modern Sans"
    font_family: Optional[str] = "Segoe UI Bold"
    comps: Optional[int] = 1


class RemoveBackgroundRequest(BaseModel):
    asset_id: Optional[str] = None
    media_url: Optional[str] = None
    tolerance: Optional[int] = 38


class VideoGenerateRequest(BaseModel):
    prompt: str
    duration_seconds: Optional[int] = 5


@router.post("/generate-art")
def generate_art(payload: ArtGenerateRequest, current_user: Optional[dict] = Depends(get_optional_user)):
    """Creative text-to-image artwork generation responding to user prompts with Retina-ready crispness."""
    raw_prompt = payload.prompt.strip()
    if not raw_prompt:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Prompt cannot be empty"
        )
    
    aspect_ratio = payload.aspect_ratio or "16:9"
    default_w, default_h = RETINA_DIMENSIONS.get(aspect_ratio, (2560, 1440))
    target_w = max(128, min(4096, int(payload.width))) if payload.width else default_w
    target_h = max(128, min(4096, int(payload.height))) if payload.height else default_h

    is_transparent = (payload.background_mode or "solid").lower() == "transparent"
    bg_color = payload.background_color or "#080c18"

    is_logo = (payload.mode or "").lower() == "logo" or "logo" in raw_prompt.lower()
    if is_logo:
        bg_clause = "isolated on solid flat background" if is_transparent else f"background color {bg_color}"
        enriched_prompt = f"{raw_prompt}, clean vector logo mark, centered emblem, crisp graphic design, {bg_clause}, no watermark"
    else:
        enriched_prompt = f"{raw_prompt}, modern studio design, 8k ultra detailed, crisp focus, no watermark"

    seed = int(time.time() * 1000) % 10000000

    # Resolve uploads directory (matching server.py StaticFiles mount)
    uploads_dir = os.environ.get("LOCAL_UPLOADS_DIR")
    if not uploads_dir:
        if os.path.exists("backend/uploads"):
            uploads_dir = "backend/uploads"
        elif os.path.exists("uploads"):
            uploads_dir = "uploads"
        else:
            uploads_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")
    ai_dir = os.path.join(uploads_dir, "ai_assets")
    os.makedirs(ai_dir, exist_ok=True)
    ext = "png" if is_transparent else "jpg"
    comp_count = max(1, min(6, int(payload.comps or 1)))
    user_id = str(current_user["_id"]) if current_user else "anonymous_cms"
    subdomain = current_user.get("brand_name") or current_user.get("name") or "ndufo" if current_user else "ndufo"
    created_assets = []

    for comp_idx in range(comp_count):
        comp_var = get_comp_variation(comp_idx)
        comp_seed = (seed + comp_idx * 137) % 10000000
        filename = f"retina_art_{comp_seed}_{target_w}x{target_h}.{ext}"
        filepath = os.path.join(ai_dir, filename)
        media_url = f"/uploads/ai_assets/{filename}"
        comp_prompt = f"{enriched_prompt}, {comp_var['prompt_mod']}"

        # 1. Google Gemini "Nano Banana" -> 2. OpenAI Images -> 3. Studio Logo/Design Renderer (zero watermarks)
        raw_bytes = try_gemini_nano_banana(comp_prompt, aspect_ratio)
        if not raw_bytes:
            raw_bytes = try_openai_image(comp_prompt, aspect_ratio)

        try:
            if raw_bytes and len(raw_bytes) > 2048:
                img = Image.open(io.BytesIO(raw_bytes))
                if img.size != (target_w, target_h):
                    img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
                if is_transparent:
                    out_img = remove_image_background(img)
                    out_img.save(filepath, format="PNG", optimize=True, dpi=(96, 96))
                else:
                    if img.mode != "RGB":
                        img = img.convert("RGB")
                    enhancer = ImageEnhance.Sharpness(img)
                    crisp = enhancer.enhance(1.20)
                    crisp = crisp.filter(ImageFilter.UnsharpMask(radius=1.6, percent=120, threshold=2))
                    crisp.save(filepath, format="JPEG", quality=95, optimize=True, dpi=(96, 96))
            else:
                logo_img = render_studio_logo(
                    brand_name=payload.brand_name or (current_user.get("brand_name") or current_user.get("name") if current_user else "TuneMavens"),
                    prompt=raw_prompt,
                    style_id=payload.style_id or "minimal_monogram",
                    primary_color=payload.primary_color or "#a78bfa",
                    accent_color=payload.accent_color or "#22d3ee",
                    width=target_w,
                    height=target_h,
                    background_mode="transparent" if is_transparent else "solid",
                    background_color=bg_color,
                    font_family=payload.font_family or "Segoe UI Bold",
                    comp_index=comp_idx,
                )
                if is_transparent:
                    logo_img.save(filepath, format="PNG", optimize=True, dpi=(96, 96))
                else:
                    logo_img.save(filepath, format="JPEG", quality=95, optimize=True, dpi=(96, 96))
        except Exception as exc:
            logger.warning(f"Retina local rendering error: {exc}")
            raise HTTPException(status_code=500, detail=f"Failed to render design: {exc}")

        asset = GeneratedAsset(
            user_id=user_id,
            media_type="image",
            media_url=media_url,
            prompt=payload.prompt,
            aspect_ratio=f"{target_w}x{target_h}" if (payload.width or payload.height) else aspect_ratio,
        )

        asset_doc = asset.to_mongo()
        asset_doc["subdomain"] = str(subdomain).lower()
        asset_doc["title"] = f"AI Artwork: {payload.prompt[:32]}"
        asset_doc["filename"] = filename
        asset_doc["content_type"] = "image/png" if is_transparent else "image/jpeg"
        asset_doc["width"] = target_w
        asset_doc["height"] = target_h
        asset_doc["background_mode"] = "transparent" if is_transparent else "solid"
        asset_doc["font_style"] = payload.font_style or "Modern Sans"
        asset_doc["font_family"] = payload.font_family or "Segoe UI Bold"
        asset_doc["comp_index"] = comp_idx + 1
        asset_doc["comp_label"] = comp_var["label"]
        asset_doc["comp_rationale"] = comp_var["rationale"]
        asset_doc["is_ai"] = True
        asset_doc["watermark"] = False
        asset_doc["dpi"] = 96

        try:
            result = db.assets.insert_one(asset_doc)
            asset_doc["id"] = str(result.inserted_id)
            asset_doc.pop("_id", None)
        except Exception:
            asset_doc["id"] = str(comp_seed)
            asset_doc.pop("_id", None)
        created_assets.append(asset_doc)

    if current_user and "_id" in current_user:
        try:
            product_key = "brand_kit_ai" if payload.mode == "logo" else "social_ai"
            record_ai_usage(
                user_id=str(current_user["_id"]),
                product=product_key,
                operation="art_generate",
                units=len(created_assets),
                metadata={"mode": payload.mode or "art", "aspect_ratio": payload.aspect_ratio},
            )
        except Exception as exc:
            logger.warning(f"Usage metering warning: {exc}")

    return {
        "status": "success",
        "asset": created_assets[0],
        "assets": created_assets,
    }


@router.post("/remove-background")
def remove_asset_background(payload: RemoveBackgroundRequest, current_user: Optional[dict] = Depends(get_optional_user)):
    """Remove background from an existing asset/image and save as a transparent PNG."""
    media_url = (payload.media_url or "").strip()
    orig_doc = None
    if payload.asset_id:
        try:
            orig_doc = db.assets.find_one({"_id": ObjectId(payload.asset_id)})
            if orig_doc and not media_url:
                media_url = orig_doc.get("media_url", "")
        except Exception:
            pass

    if not media_url:
        raise HTTPException(status_code=400, detail="Either asset_id or media_url is required.")

    uploads_dir = os.environ.get("LOCAL_UPLOADS_DIR")
    if not uploads_dir:
        if os.path.exists("backend/uploads"):
            uploads_dir = "backend/uploads"
        elif os.path.exists("uploads"):
            uploads_dir = "uploads"
        else:
            uploads_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")

    img = None
    if "/uploads/" in media_url:
        rel_path = media_url.split("/uploads/", 1)[1].lstrip("/")
        for candidate in [
            os.path.join(uploads_dir, rel_path),
            os.path.join("backend", "uploads", rel_path),
            os.path.join("uploads", rel_path),
        ]:
            if os.path.exists(candidate):
                img = Image.open(candidate)
                break
    elif media_url.startswith("http://") or media_url.startswith("https://"):
        try:
            req = urllib.request.Request(media_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                img = Image.open(io.BytesIO(resp.read()))
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Could not fetch image: {exc}")

    if img is None:
        raise HTTPException(status_code=404, detail="Source image file not found.")

    transparent_img = remove_image_background(img, tolerance=int(payload.tolerance or 38))
    ai_dir = os.path.join(uploads_dir, "ai_assets")
    os.makedirs(ai_dir, exist_ok=True)
    seed = int(time.time() * 1000) % 10000000
    w, h = transparent_img.size
    filename = f"nobg_{seed}_{w}x{h}.png"
    filepath = os.path.join(ai_dir, filename)
    transparent_img.save(filepath, format="PNG", optimize=True, dpi=(96, 96))

    new_url = f"/uploads/ai_assets/{filename}"
    user_id = str(current_user["_id"]) if current_user else (orig_doc.get("user_id") if orig_doc else "anonymous_cms")
    new_doc = {
        "user_id": user_id,
        "media_type": "image",
        "media_url": new_url,
        "prompt": (orig_doc.get("prompt") if orig_doc else "Transparent Logo") + " (No Background)",
        "aspect_ratio": f"{w}x{h}",
        "width": w,
        "height": h,
        "background_mode": "transparent",
        "filename": filename,
        "content_type": "image/png",
        "is_ai": True,
        "watermark": False,
        "dpi": 96,
    }
    try:
        res = db.assets.insert_one(new_doc)
        new_doc["id"] = str(res.inserted_id)
        new_doc.pop("_id", None)
    except Exception:
        new_doc["id"] = str(seed)
        new_doc.pop("_id", None)

    return {"status": "success", "asset": new_doc}


@router.post("/generate-video")
def generate_video(payload: VideoGenerateRequest, current_user: dict = Depends(get_current_user)):
    """Simulate text-to-video promotional teaser clip generation and save it to the asset manager."""
    if not payload.prompt.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Prompt cannot be empty"
        )
    
    mock_video_url = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
    
    asset = GeneratedAsset(
        user_id=str(current_user["_id"]),
        media_type="video",
        media_url=mock_video_url,
        prompt=payload.prompt,
        duration_seconds=payload.duration_seconds
    )
    
    asset_doc = asset.to_mongo()
    result = db.assets.insert_one(asset_doc)
    asset_doc["id"] = str(result.inserted_id)
    asset_doc.pop("_id", None)
    
    return {
        "status": "success",
        "asset": asset_doc
    }


@router.post("/remove-background")
def remove_asset_background(payload: RemoveBackgroundRequest, current_user: Optional[dict] = Depends(get_optional_user)):
    """Remove background from an existing asset/image and save as a transparent PNG."""
    media_url = (payload.media_url or "").strip()
    orig_doc = None
    if payload.asset_id:
        try:
            orig_doc = db.assets.find_one({"_id": ObjectId(payload.asset_id)})
            if orig_doc and not media_url:
                media_url = orig_doc.get("media_url", "")
        except Exception:
            pass

    if not media_url:
        raise HTTPException(status_code=400, detail="Either asset_id or media_url is required.")

    uploads_dir = os.environ.get("LOCAL_UPLOADS_DIR")
    if not uploads_dir:
        if os.path.exists("backend/uploads"):
            uploads_dir = "backend/uploads"
        elif os.path.exists("uploads"):
            uploads_dir = "uploads"
        else:
            uploads_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")

    img = None
    if "/uploads/" in media_url:
        rel_path = media_url.split("/uploads/", 1)[1].lstrip("/")
        for candidate in [
            os.path.join(uploads_dir, rel_path),
            os.path.join("backend", "uploads", rel_path),
            os.path.join("uploads", rel_path),
        ]:
            if os.path.exists(candidate):
                img = Image.open(candidate)
                break
    elif media_url.startswith("http://") or media_url.startswith("https://"):
        try:
            req = urllib.request.Request(media_url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                img = Image.open(io.BytesIO(resp.read()))
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Could not fetch image: {exc}")

    if img is None:
        raise HTTPException(status_code=404, detail="Source image file not found.")

    transparent_img = remove_image_background(img, tolerance=int(payload.tolerance or 38))
    ai_dir = os.path.join(uploads_dir, "ai_assets")
    os.makedirs(ai_dir, exist_ok=True)
    seed = int(time.time() * 1000) % 10000000
    w, h = transparent_img.size
    filename = f"nobg_{seed}_{w}x{h}.png"
    filepath = os.path.join(ai_dir, filename)
    transparent_img.save(filepath, format="PNG", optimize=True, dpi=(96, 96))

    new_url = f"/uploads/ai_assets/{filename}"
    user_id = str(current_user["_id"]) if current_user else (orig_doc.get("user_id") if orig_doc else "anonymous_cms")
    new_doc = {
        "user_id": user_id,
        "media_type": "image",
        "media_url": new_url,
        "prompt": (orig_doc.get("prompt") if orig_doc else "Transparent Logo") + " (No Background)",
        "aspect_ratio": f"{w}x{h}",
        "width": w,
        "height": h,
        "background_mode": "transparent",
        "filename": filename,
        "content_type": "image/png",
        "is_ai": True,
        "watermark": False,
        "dpi": 96,
    }
    try:
        res = db.assets.insert_one(new_doc)
        new_doc["id"] = str(res.inserted_id)
        new_doc.pop("_id", None)
    except Exception:
        new_doc["id"] = str(seed)
        new_doc.pop("_id", None)

    return {"status": "success", "asset": new_doc}


@router.get("/assets")
def list_assets(current_user: dict = Depends(get_current_user)):
    """List all previously generated assets for the current user."""
    cursor = db.assets.find({"user_id": str(current_user["_id"])}).sort("created_at", -1)
    assets = []
    for doc in cursor:
        doc["id"] = str(doc["_id"])
        doc.pop("_id", None)
        assets.append(doc)
    return assets


@router.put("/assets/{asset_id}")
def update_asset(asset_id: str, payload: AssetUpdateRequest, current_user: dict = Depends(get_current_user)):
    """Update metadata (like prompt caption) of a previously generated asset."""
    if not payload.prompt.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Prompt cannot be empty"
        )
    
    res = db.assets.update_one(
        {"_id": ObjectId(asset_id), "user_id": str(current_user["_id"])},
        {"$set": {"prompt": payload.prompt}}
    )
    
    if res.matched_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found")
        
    updated = db.assets.find_one({"_id": ObjectId(asset_id)})
    updated["id"] = str(updated["_id"])
    updated.pop("_id", None)
    return updated


@router.delete("/assets/{asset_id}")
def delete_asset(asset_id: str, current_user: dict = Depends(get_current_user)):
    """Delete a previously generated asset."""
    res = db.assets.delete_one({"_id": ObjectId(asset_id), "user_id": str(current_user["_id"])})
    if res.deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found")
    return {"status": "success", "message": "Asset deleted"}


class BulkAssetDeleteRequest(BaseModel):
    asset_ids: List[str]


@router.post("/assets/bulk-delete")
def bulk_delete_assets(payload: BulkAssetDeleteRequest, current_user: dict = Depends(get_current_user)):
    """Bulk delete multiple assets owned by the authenticated user."""
    oids = []
    str_ids = []
    for raw_id in payload.asset_ids or []:
        s = str(raw_id or "").strip()
        if not s:
            continue
        str_ids.append(s)
        try:
            oids.append(ObjectId(s))
        except Exception:
            pass
    if not str_ids:
        return {"status": "success", "deleted_count": 0}
    query = {
        "user_id": str(current_user["_id"]),
        "$or": [{"_id": {"$in": oids}}, {"id": {"$in": str_ids}}] if oids else [{"id": {"$in": str_ids}}],
    }
    res = db.assets.delete_many(query)
    return {"status": "success", "deleted_count": res.deleted_count}


class RecommendationRequest(BaseModel):
    platform: Optional[str] = None  # legacy single-platform support
    content_type: Optional[str] = "music_video"
    persona: Optional[str] = "creator"
    goal: Optional[str] = "announce_release"
    platforms: Optional[List[str]] = None


PLATFORM_STRATEGY_MAP = {
    "instagram": {
        "ratio": "9:16",
        "format": "reel",
        "best_times": ["Thu 6:00 PM", "Sat 11:00 AM"],
        "hashtags": ["#TuneMavens", "#NewMusic", "#ReelsViral", "#SyncLicensing", "#MusicProducer"],
        "hook_idea": "Open with the loudest 3-second chorus drop + bold lyric caption.",
    },
    "tiktok": {
        "ratio": "9:16",
        "format": "tiktok_video",
        "best_times": ["Tue 7:00 PM", "Fri 9:00 PM"],
        "hashtags": ["#fyp", "#MusicTok", "#IndieArtist", "#TuneStream", "#ViralSound"],
        "hook_idea": "Film a POV studio breakdown: 'How we flipped this sample in 15 seconds'.",
    },
    "youtube": {
        "ratio": "16:9",
        "format": "yt_short",
        "best_times": ["Fri 5:00 PM", "Sun 2:00 PM"],
        "hashtags": ["#TuneMavens", "#OfficialMusicVideo", "#4KAudio", "#SyncMavens"],
        "hook_idea": "Pair a 4K visualizer teaser with a pinned TuneStream link in comments.",
    },
    "youtube_shorts": {
        "ratio": "9:16",
        "format": "yt_short",
        "best_times": ["Fri 5:00 PM", "Sun 2:00 PM"],
        "hashtags": ["#TuneMavens", "#Shorts", "#NewMusic"],
        "hook_idea": "Loop the bridge cleanly so viewers replay twice.",
    },
    "facebook": {
        "ratio": "1:1",
        "format": "fb_post",
        "best_times": ["Wed 1:00 PM", "Fri 4:00 PM"],
        "hashtags": ["#IntermavenNetwork", "#MusicCatalog", "#TuneMavens"],
        "hook_idea": "Share the behind-the-scenes story + direct ticket or stream link.",
    },
    "threads": {
        "ratio": "1:1",
        "format": "threads_post",
        "best_times": ["Tue 12:30 PM", "Thu 7:30 PM"],
        "hashtags": ["#TuneMavens", "#MusicThreads", "#NowPlaying"],
        "hook_idea": "Ask a polarizing studio question to spark replies.",
    },
    "twitter": {
        "ratio": "16:9",
        "format": "tweet",
        "best_times": ["Mon 9:00 AM", "Thu 12:00 PM"],
        "hashtags": ["#NewMusic", "#TuneMavens", "#NowPlaying"],
        "hook_idea": "Drop a 2-line punchy hook + 15-second audio waveform clip.",
    },
    "x": {
        "ratio": "16:9",
        "format": "tweet",
        "best_times": ["Mon 9:00 AM", "Thu 12:00 PM"],
        "hashtags": ["#NewMusic", "#TuneMavens", "#NowPlaying"],
        "hook_idea": "Drop a 2-line punchy hook + 15-second audio waveform clip.",
    },
    "linkedin": {
        "ratio": "1:1",
        "format": "li_post",
        "best_times": ["Tue 8:30 AM", "Wed 10:00 AM"],
        "hashtags": ["#MusicBusiness", "#SyncLicensing", "#EntertainmentIndustry"],
        "hook_idea": "Frame the release around sync readiness, split transparency, or catalog ROI.",
    },
}


@router.post("/recommendations")
def get_channel_recommendations(payload: RecommendationRequest):
    """Provides persona- and platform-tailored posting strategy recommendations."""
    persona = (payload.persona or "creator").lower()
    goal = (payload.goal or "announce_release").lower()
    target_platforms = payload.platforms or ([payload.platform] if payload.platform else ["instagram", "tiktok", "youtube"])

    recommendations = []
    for raw_plat in target_platforms:
        p_key = raw_plat.lower()
        meta = PLATFORM_STRATEGY_MAP.get(p_key, {
            "ratio": "9:16" if "short" in p_key else "16:9",
            "format": "feed_post",
            "best_times": ["12:00 PM EST", "6:00 PM EST"],
            "hashtags": ["#TuneMavens", "#IntermavenNetwork"],
            "hook_idea": f"Lead with a crisp {goal.replace('_', ' ')} hook tailored to {p_key}.",
        })
        recommendations.append({
            "platform": p_key,
            "recommended_format": meta["format"],
            "recommended_aspect_ratio": meta["ratio"],
            "best_times": meta["best_times"],
            "recommended_hashtags": meta["hashtags"],
            "hook_idea": meta["hook_idea"],
            "rationale": (
                f"For a '{persona}' persona focusing on '{goal.replace('_', ' ')}', "
                f"{p_key.title()} performs best with {meta['ratio']} visuals and {meta['format'].replace('_', ' ')} cadence."
            ),
            "prompt_suggestion": (
                f"Cinematic {payload.content_type or goal} visual for {persona}, studio lighting, "
                f"8k crisp details, formatted for {p_key} [{meta['ratio']}]"
            ),
        })

    first_plat = (payload.platform or target_platforms[0]).lower()
    first_rec = recommendations[0] if recommendations else {}
    return {
        "status": "success",
        "persona": persona,
        "goal": goal,
        "recommendations": recommendations,
        # Legacy compatibility fields
        "platform": first_plat,
        "content_type": payload.content_type,
        "recommended_aspect_ratio": first_rec.get("recommended_aspect_ratio", "16:9"),
        "prompt_formula": first_rec.get("prompt_suggestion", ""),
        "recommended_hashtags": first_rec.get("recommended_hashtags", ["#TuneMavens"]),
        "optimal_posting_times": ["12:00 PM EST", "6:00 PM EST", "9:00 PM EST"],
    }


class CaptionGenerateRequest(BaseModel):
    track_title: str
    artist: str
    mood: Optional[str] = "energetic"
    platform: Optional[str] = "instagram"


@router.post("/generate-caption")
def generate_caption(payload: CaptionGenerateRequest):
    """Generates promotional social media copy and hashtags."""
    caption = (
        f"🔥 Out Now! Check out '{payload.track_title}' by {payload.artist}! "
        f"Vibe: {payload.mood.capitalize()}. Stream the full loss-less track on TuneStream 🎧 "
        f"For sync licensing inquiries, pitch on SyncMavens. Link in bio! 🚀"
    )
    return {
        "track_title": payload.track_title,
        "artist": payload.artist,
        "platform": payload.platform,
        "generated_caption": caption,
        "hashtags": ["#TuneMavens", "#TuneStream", "#SyncMavens", f"#{payload.artist.replace(' ', '')}"],
    }


@router.get("/youtube/channel/{channel_id}")
def get_youtube_channel(channel_id: str):
    """Fetches YouTube channel statistics and subscriber count via YouTube Data API v3."""
    return youtube_service.get_channel_metrics(channel_id)


@router.get("/youtube/featured")
def get_youtube_featured():
    """Fetches featured creator video showcases for Wall of Fame profiles."""
    return {"showcase": youtube_service.get_featured_showcase()}


@router.get("/video-stats")
@router.get("/youtube/stats")
def get_video_statistics(url: Optional[str] = None, video_id: Optional[str] = None):
    """Fetches live real-time YouTube video view counts and metadata directly from the hosting platform."""
    target = url or video_id
    if not target:
        raise HTTPException(status_code=400, detail="Either 'url' or 'video_id' parameter is required.")
    return youtube_service.get_video_stats(target)


# ── AI Prompt Styles Management (Admin & CMS Overview) ──────────────────────

DEFAULT_AI_STYLES = [
    {
        "id": "none",
        "label": "None / Custom Prompt Style",
        "desc": "Use prompt as typed without extra styling modifiers",
        "prompt_suffix": "",
        "is_default": True
    },
    {
        "id": "afro_futurism",
        "label": "Afro-Futurism",
        "desc": "Cosmic African cyber-tribal aesthetics, golden accents, luminescent patterns",
        "prompt_suffix": "cosmic Afro-futurist aesthetic, glowing African fractal patterns, warm metallic gold and neon accents, 8k masterpiece",
        "is_default": True
    },
    {
        "id": "retro_synth",
        "label": "Retro 80s Synthwave",
        "desc": "Chrome grid, neon magenta & cyan lasers, nostalgic VHS analog glow",
        "prompt_suffix": "retro synthwave aesthetic, 1980s neon grid horizon, cyan and magenta lasers, analog VHS warmth, chrome reflections",
        "is_default": True
    },
    {
        "id": "modern_editorial",
        "label": "Modern Editorial",
        "desc": "Clean high-fashion minimalism, architectural studio lighting, crisp contrast",
        "prompt_suffix": "clean high-fashion editorial, architectural studio lighting, minimalist composition, crisp contrast, 8k crisp details",
        "is_default": True
    },
    {
        "id": "cyberpunk",
        "label": "Cyberpunk Neon",
        "desc": "Dark futuristic megacity, rain reflections, glowing holographic signage",
        "prompt_suffix": "dark cyberpunk megacity, neon holographic reflections, rain-slicked asphalt, dramatic volumetric fog",
        "is_default": True
    },
    {
        "id": "cartoon_anime",
        "label": "Cartoon / Anime",
        "desc": "Vibrant comic cel-shading, dynamic bold linework, stylized character art",
        "prompt_suffix": "vibrant Japanese anime illustration, dynamic cel-shading, expressive linework, saturated color palette",
        "is_default": True
    },
    {
        "id": "octane_3d",
        "label": "3D Render / Octane",
        "desc": "Hyper-detailed 3D modeling, volumetric ray-tracing, glossy metallic surfaces",
        "prompt_suffix": "Octane render 3D masterpiece, ray-traced ambient occlusion, glossy iridescent materials, depth of field",
        "is_default": True
    },
    {
        "id": "oil_painting",
        "label": "Oil Painting / Impressionist",
        "desc": "Rich impasto textures, expressive artistic palette knife and canvas brushwork",
        "prompt_suffix": "traditional textured oil painting on linen canvas, impasto palette knife strokes, expressive fine art masterpiece",
        "is_default": True
    },
    {
        "id": "studio_photo",
        "label": "Studio Photography",
        "desc": "8k ultra-sharp DSLR portrait, shallow depth of field, softbox rim lighting",
        "prompt_suffix": "Hasselblad medium format studio photograph, 8k ultra-sharp portrait, shallow depth of field, softbox rim lighting",
        "is_default": True
    }
]


class AiStyleModel(BaseModel):
    id: Optional[str] = None
    label: Optional[str] = None
    name: Optional[str] = None
    desc: Optional[str] = ""
    prompt_suffix: Optional[str] = ""
    is_default: Optional[bool] = False


@router.get("/styles")
def get_ai_styles():
    """Retrieve all available AI image styles from MongoDB db.ai_styles."""
    try:
        for s in DEFAULT_AI_STYLES:
            s_doc = {**s, "name": s.get("name") or s.get("label")}
            db.ai_styles.update_one({"id": s["id"]}, {"$setOnInsert": s_doc}, upsert=True)
        styles = list(db.ai_styles.find({}, {"_id": 0}))
        for st in styles:
            if "name" not in st:
                st["name"] = st.get("label", st.get("id", ""))
        return {"status": "success", "styles": styles}
    except Exception as e:
        logger.warning(f"Failed to query ai_styles from DB, returning defaults: {e}")
        return {"status": "fallback", "styles": [{**s, "name": s["label"]} for s in DEFAULT_AI_STYLES]}


@router.post("/styles")
def create_ai_style(payload: AiStyleModel, current_user: Optional[dict] = Depends(get_optional_user)):
    """Admin / Creator endpoint to create a new AI prompt style."""
    clean_label = (payload.label or payload.name or "").strip()
    if not clean_label:
        raise HTTPException(status_code=400, detail="Style label/name cannot be empty.")

    style_id = (payload.id or clean_label.lower().replace(" ", "_").replace("-", "_")).strip()
    created_by = str(current_user["_id"]) if current_user else "system"
    doc = {
        "id": style_id,
        "label": clean_label,
        "name": clean_label,
        "desc": (payload.desc or "").strip(),
        "prompt_suffix": (payload.prompt_suffix or "").strip(),
        "is_default": False,
        "created_by": created_by,
        "created_at": time.time(),
        "updated_at": time.time(),
    }
    try:
        db.ai_styles.update_one({"id": style_id}, {"$set": doc}, upsert=True)
        return {"status": "success", "style": doc, "message": f"Style '{clean_label}' saved successfully."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error saving style: {e}")


@router.put("/styles/{style_id}")
def update_ai_style(style_id: str, payload: AiStyleModel, current_user: Optional[dict] = Depends(get_optional_user)):
    """Admin / Creator endpoint to edit an existing AI prompt style."""
    clean_id = style_id.strip()
    existing = db.ai_styles.find_one({"id": clean_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Style not found.")

    clean_label = (payload.label or payload.name or existing.get("label") or "").strip()
    updates = {
        "label": clean_label,
        "name": clean_label,
        "desc": (payload.desc if payload.desc is not None else existing.get("desc", "")).strip(),
        "prompt_suffix": (payload.prompt_suffix or "").strip(),
        "updated_at": time.time(),
    }
    db.ai_styles.update_one({"id": clean_id}, {"$set": updates})
    updated_doc = {**existing, **updates}
    if "_id" in updated_doc:
        del updated_doc["_id"]
    return {"status": "success", "style": updated_doc, "message": f"Style '{clean_id}' updated successfully."}


@router.delete("/styles/{style_id}")
def delete_ai_style(style_id: str, current_user: Optional[dict] = Depends(get_optional_user)):
    """Admin / Creator endpoint to remove a custom AI style."""
    clean_id = style_id.strip()
    if clean_id == "none":
        raise HTTPException(status_code=400, detail="Cannot delete default 'none' style.")
    res = db.ai_styles.delete_one({"id": clean_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Style not found.")
    return {"status": "success", "message": f"Style '{clean_id}' deleted."}


# ── Content Calendar (Scheduled Posts) ─────────────────────────────────────

class ScheduledPostCreate(BaseModel):
    platform: str
    format: Optional[str] = "feed_post"
    title: Optional[str] = ""
    caption: str
    scheduled_for: str
    persona: Optional[str] = "creator"
    status: Optional[str] = "scheduled"


class ScheduledPostUpdate(BaseModel):
    platform: Optional[str] = None
    format: Optional[str] = None
    title: Optional[str] = None
    caption: Optional[str] = None
    scheduled_for: Optional[str] = None
    status: Optional[str] = None


@router.get("/scheduled")
def list_scheduled_posts(current_user: dict = Depends(get_current_user)):
    """List scheduled social posts for the authenticated user."""
    cursor = db.scheduled_posts.find({"user_id": str(current_user["_id"])}).sort("scheduled_for", 1)
    posts = []
    for doc in cursor:
        doc["id"] = str(doc["_id"])
        doc.pop("_id", None)
        posts.append(doc)
    return {"status": "success", "posts": posts}


@router.post("/scheduled")
def create_scheduled_post(payload: ScheduledPostCreate, current_user: dict = Depends(get_current_user)):
    """Create a new scheduled post on the Content Calendar."""
    if not payload.caption.strip():
        raise HTTPException(status_code=400, detail="Caption cannot be empty.")
    now = time.time()
    doc = {
        "user_id": str(current_user["_id"]),
        "platform": payload.platform.strip().lower(),
        "format": (payload.format or "feed_post").strip(),
        "title": (payload.title or "").strip() or f"{payload.platform.title()} Post",
        "caption": payload.caption.strip(),
        "scheduled_for": payload.scheduled_for.strip(),
        "persona": (payload.persona or "creator").strip(),
        "status": payload.status if payload.status in ("scheduled", "published") else "scheduled",
        "created_at": now,
        "updated_at": now,
    }
    res = db.scheduled_posts.insert_one(doc)
    doc["id"] = str(res.inserted_id)
    doc.pop("_id", None)
    return {"status": "success", "post": doc}


@router.patch("/scheduled/{post_id}")
def update_scheduled_post(
    post_id: str,
    payload: ScheduledPostUpdate,
    current_user: dict = Depends(get_current_user),
):
    """Update a scheduled post owned by the authenticated user."""
    try:
        oid = ObjectId(post_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid post ID.")

    updates = {"updated_at": time.time()}
    for field in ("platform", "format", "title", "caption", "scheduled_for", "status"):
        val = getattr(payload, field)
        if val is not None:
            updates[field] = val.strip() if isinstance(val, str) else val

    res = db.scheduled_posts.update_one(
        {"_id": oid, "user_id": str(current_user["_id"])},
        {"$set": updates},
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Scheduled post not found.")

    updated = db.scheduled_posts.find_one({"_id": oid})
    updated["id"] = str(updated["_id"])
    updated.pop("_id", None)
    return {"status": "success", "post": updated}


@router.delete("/scheduled/{post_id}")
def delete_scheduled_post(post_id: str, current_user: dict = Depends(get_current_user)):
    """Delete a scheduled post owned by the authenticated user."""
    try:
        oid = ObjectId(post_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid post ID.")

    res = db.scheduled_posts.delete_one({"_id": oid, "user_id": str(current_user["_id"])})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Scheduled post not found.")
    return {"status": "success", "message": "Scheduled post deleted."}


class SuggestCalendarRequest(BaseModel):
    persona: Optional[str] = "creator"
    goal: Optional[str] = "announce_release"
    platforms: Optional[List[str]] = None
    topic: Optional[str] = ""
    days: Optional[int] = 5


@router.post("/suggest-calendar")
def suggest_content_calendar(payload: SuggestCalendarRequest):
    """Suggest a multi-day content calendar tailored to the user's goal and persona/path."""
    from datetime import datetime, timedelta

    persona = (payload.persona or "creator").lower()
    goal = (payload.goal or "announce_release").lower()
    topic = (payload.topic or "").strip() or f"{goal.replace('_', ' ').title()} Campaign"
    platforms = payload.platforms or (
        ["linkedin", "instagram", "twitter"]
        if persona in ("business", "label", "corporate", "studio")
        else ["instagram", "tiktok", "youtube"]
    )

    goal_cadence_templates = {
        "announce_release": [
            ("Teaser Hook", "Drop a 15-second studio snippet + ask fans to pre-save.", "18:00"),
            ("Cover Art Reveal", "Unveil the official Retina artwork and release date.", "12:00"),
            ("Release Day Drop", "OUT NOW! Stream lossless on TuneStream — link in bio.", "09:00"),
            ("Behind the Sound", "Show how the main hook/beat came together in the studio.", "19:00"),
            ("Fan Reaction & Remix Call", "Feature top fan comments and invite duets/stitches.", "17:00"),
        ],
        "drive_streams": [
            ("Chorus Spotlight", "Lead with the highest-energy 10 seconds of the track.", "18:30"),
            ("Lyric Breakdown", "Share the story behind your favorite two bars.", "13:00"),
            ("Playlist & Rotation Push", "Remind listeners to save & add to their weekend playlist.", "16:00"),
            ("Live Acoustic / Unplugged Clip", "Stripped-down performance to convert casual viewers.", "20:00"),
            ("Weekend Stream Recap", "Thank new listeners and tease what's next.", "15:00"),
        ],
        "event_promo": [
            ("Lineup & Venue Reveal", "Announce the date, city, and early-bird ticket link.", "11:00"),
            ("Setlist / Soundcheck Teaser", "Preview an exclusive unreleased track for the live show.", "18:00"),
            ("VIP & Backstage Pass Alert", "Highlight limited VIP perks before they sell out.", "14:00"),
            ("48-Hour Countdown", "Final ticket push with venue doors & set times.", "17:00"),
            ("Show Day Energy", "Doors open tonight — tag us in your stories!", "16:00"),
        ],
    }

    steps = goal_cadence_templates.get(
        goal,
        [
            (f"{goal.replace('_', ' ').title()} Kickoff", f"Introduce {topic} tailored for {persona} audiences.", "12:00"),
            ("Visual Spotlight", f"Pair Retina artwork with a bold hook for {topic}.", "18:00"),
            ("Deep Dive / Story", f"Share behind-the-scenes context and TuneMavens link for {topic}.", "14:00"),
            ("Community Q&A", f"Invite replies, stitches, and saves around {topic}.", "19:00"),
            ("Momentum Recap", f"Highlight top engagement and direct fans to your EPK/TuneStream.", "16:00"),
        ],
    )

    num_days = max(3, min(7, int(payload.days or 5)))
    base_dt = datetime.now() + timedelta(days=1)
    suggested_posts = []
    for idx in range(min(num_days, len(steps))):
        title_suffix, body_line, hh_mm = steps[idx]
        plat = platforms[idx % len(platforms)].lower()
        meta = PLATFORM_STRATEGY_MAP.get(plat, {"format": "feed_post", "hashtags": ["#TuneMavens"]})
        target_date = (base_dt + timedelta(days=idx)).strftime("%Y-%m-%d")
        scheduled_for = f"{target_date}T{hh_mm}"
        hashtags = " ".join(meta.get("hashtags", ["#TuneMavens"])[:4])
        suggested_posts.append({
            "day_offset": idx + 1,
            "day_label": f"Day {idx + 1}",
            "platform": plat,
            "format": meta.get("format", "feed_post"),
            "title": f"{topic}: {title_suffix}",
            "caption": f"{body_line}\n\n{hashtags}",
            "scheduled_for": scheduled_for,
            "persona": persona,
            "rationale": f"Aligned to '{goal.replace('_', ' ')}' goal for '{persona}' path on {plat.title()}.",
        })

    return {
        "status": "success",
        "persona": persona,
        "goal": goal,
        "posts": suggested_posts,
    }


# ── Google Fonts Catalog, Search & Custom Font Addition ─────────────────────

class FontSearchRequest(BaseModel):
    query: str


class FontAddRequest(BaseModel):
    font_name: str
    font_style: Optional[str] = "Modern Sans"


@router.get("/fonts")
def list_google_fonts():
    """Return all popular Google Fonts grouped by style, merged with any user-added custom fonts."""
    catalog = {style: list(names) for style, names in GOOGLE_FONTS_CATALOG.items()}
    custom_fonts = []
    try:
        for doc in db.custom_fonts.find({}, {"_id": 0}):
            custom_fonts.append(doc)
            st = doc.get("style") or "Modern Sans"
            nm = doc.get("name")
            if nm:
                catalog.setdefault(st, [])
                if nm not in catalog[st]:
                    catalog[st].insert(0, nm)
    except Exception:
        pass
    return {"status": "success", "catalog": catalog, "custom_fonts": custom_fonts}


@router.post("/fonts/search")
def search_google_fonts(payload: FontSearchRequest):
    """Search Google Fonts or propose similar Google Fonts if the requested font isn't in Google Fonts."""
    if not payload.query.strip():
        raise HTTPException(status_code=400, detail="Font search query cannot be empty.")
    return {"status": "success", **search_or_propose_google_fonts(payload.query)}


@router.post("/fonts/add")
def add_google_font(payload: FontAddRequest):
    """Cache a Google Font TTF locally and add it to the selectable BrandKit font catalog."""
    clean_name = payload.font_name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Font name cannot be empty.")
    style = (payload.font_style or "Modern Sans").strip()
    if style not in GOOGLE_FONTS_CATALOG:
        style = "Modern Sans"
    cached_path = fetch_and_cache_google_font(clean_name)
    doc = {"name": clean_name, "style": style, "cached": bool(cached_path), "updated_at": time.time()}
    try:
        db.custom_fonts.update_one({"name": clean_name}, {"$set": doc}, upsert=True)
    except Exception:
        pass
    return {"status": "success", "font": doc}


# ── BrandKit AI Previous Attempts & Prompts History ──────────────────────────

class BrandkitHistorySaveRequest(BaseModel):
    brand_name: Optional[str] = ""
    style_id: Optional[str] = "minimal_monogram"
    primary_color: Optional[str] = "#a78bfa"
    accent_color: Optional[str] = "#22d3ee"
    background_mode: Optional[str] = "solid"
    background_color: Optional[str] = "#080c18"
    canvas_preset: Optional[str] = "2048x2048"
    canvas_width: Optional[int] = 2048
    canvas_height: Optional[int] = 2048
    font_style: Optional[str] = "Modern Sans"
    font_family: Optional[str] = "Montserrat"
    comps: Optional[int] = 1
    prompt: Optional[str] = ""
    assets: Optional[List[dict]] = []


@router.get("/brandkit/history")
def get_brandkit_history(current_user: Optional[dict] = Depends(get_optional_user)):
    """Retrieve saved BrandKit AI attempts & prompts for the current user."""
    user_id = str(current_user["_id"]) if current_user else "anonymous_cms"
    try:
        items = list(
            db.brandkit_sessions.find({"user_id": user_id}, {"_id": 0})
            .sort("created_at", -1)
            .limit(20)
        )
        return {"status": "success", "history": items}
    except Exception:
        return {"status": "success", "history": []}


@router.post("/brandkit/history")
def save_brandkit_history(
    payload: BrandkitHistorySaveRequest,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Save a BrandKit AI generation attempt and workspace settings for future visits."""
    user_id = str(current_user["_id"]) if current_user else "anonymous_cms"
    doc = {
        "id": f"bk_{int(time.time() * 1000)}",
        "user_id": user_id,
        "brand_name": (payload.brand_name or "").strip(),
        "style_id": payload.style_id or "minimal_monogram",
        "primary_color": payload.primary_color or "#a78bfa",
        "accent_color": payload.accent_color or "#22d3ee",
        "background_mode": payload.background_mode or "solid",
        "background_color": payload.background_color or "#080c18",
        "canvas_preset": payload.canvas_preset or "2048x2048",
        "canvas_width": int(payload.canvas_width or 2048),
        "canvas_height": int(payload.canvas_height or 2048),
        "font_style": payload.font_style or "Modern Sans",
        "font_family": payload.font_family or "Montserrat",
        "comps": int(payload.comps or 1),
        "prompt": (payload.prompt or "").strip(),
        "assets": payload.assets or [],
        "created_at": time.time(),
    }
    try:
        db.brandkit_sessions.insert_one(doc)
        doc.pop("_id", None)
    except Exception:
        pass
    return {"status": "success", "entry": doc}


# ---------------------------------------------------------------------------
# Meta (Facebook / Instagram / Threads) User Data Deletion Callback
# ---------------------------------------------------------------------------

def _b64url_decode(data: str) -> bytes:
    """Decode URL-safe base64 string with automatic padding."""
    padded = data + "=" * ((4 - len(data) % 4) % 4)
    return base64.urlsafe_b64decode(padded.encode("utf-8"))


def _parse_meta_signed_request(signed_request: str, app_secret: str = "") -> dict:
    """Verify and decode a Meta/Threads `signed_request` payload."""
    if not signed_request or "." not in signed_request:
        raise HTTPException(status_code=400, detail="Invalid signed_request format")

    encoded_sig, encoded_payload = signed_request.split(".", 1)
    try:
        sig = _b64url_decode(encoded_sig)
        payload_bytes = _b64url_decode(encoded_payload)
        payload = json.loads(payload_bytes.decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=400, detail="Malformed signed_request payload")

    candidate_secrets = [
        s for s in [
            app_secret.strip(),
            os.environ.get("META_APP_SECRET", "").strip(),
            os.environ.get("THREADS_APP_SECRET", "").strip(),
        ]
        if s
    ]
    if candidate_secrets:
        valid = any(
            hmac.compare_digest(
                hmac.new(sec.encode("utf-8"), encoded_payload.encode("utf-8"), hashlib.sha256).digest(),
                sig,
            )
            for sec in candidate_secrets
        )
        if not valid:
            raise HTTPException(status_code=400, detail="Invalid signed_request signature")

    return payload


@router.get("/meta/deauthorize")
def meta_deauthorize_info():
    """Health/info endpoint for Meta Deauthorize Callback URL validation."""
    return {
        "status": "ready",
        "provider": "meta",
        "method": "POST",
        "description": "Meta Deauthorize Callback endpoint (expects form-encoded signed_request).",
    }


@router.post("/meta/deauthorize")
def meta_deauthorize_callback(signed_request: str = Form(...)):
    """Handle Meta Deauthorize Callback when a user revokes app permissions."""
    app_secret = os.environ.get("META_APP_SECRET", "").strip()
    payload = _parse_meta_signed_request(signed_request, app_secret)
    meta_user_id = str(payload.get("user_id") or "").strip()
    if not meta_user_id:
        raise HTTPException(status_code=400, detail="Missing user_id in signed_request")

    try:
        db.social_connections.update_many(
            {
                "provider": {"$in": ["meta", "facebook", "instagram", "threads"]},
                "provider_user_id": meta_user_id,
            },
            {"$set": {"status": "deauthorized", "deauthorized_at": time.time()}},
        )
    except Exception as exc:
        logger.warning(f"Failed marking social_connections deauthorized for Meta user {meta_user_id}: {exc}")

    return {"status": "deauthorized", "user_id": meta_user_id}


@router.get("/meta/data-deletion")
def meta_data_deletion_info():
    """Health/info endpoint so Meta dashboard URL validation checks succeed."""
    return {
        "status": "ready",
        "provider": "meta",
        "method": "POST",
        "description": "Meta User Data Deletion Callback endpoint (expects form-encoded signed_request).",
    }


@router.post("/meta/data-deletion")
def meta_data_deletion_callback(
    request: Request,
    signed_request: str = Form(...),
):
    """Handle Meta User Data Deletion Callback (GDPR / Platform Terms compliance).

    Meta sends `signed_request` via application/x-www-form-urlencoded POST.
    Returns `{ "url": "<status_url>", "confirmation_code": "<code>" }`.
    """
    app_secret = os.environ.get("META_APP_SECRET", "").strip()
    payload = _parse_meta_signed_request(signed_request, app_secret)
    meta_user_id = str(payload.get("user_id") or "").strip()
    if not meta_user_id:
        raise HTTPException(status_code=400, detail="Missing user_id in signed_request")

    confirmation_code = f"tm_del_{secrets.token_hex(8)}"
    deleted_count = 0

    try:
        res = db.social_connections.delete_many(
            {
                "provider": {"$in": ["meta", "facebook", "instagram", "threads"]},
                "provider_user_id": meta_user_id,
            }
        )
        deleted_count = getattr(res, "deleted_count", 0)
    except Exception as exc:
        logger.warning(f"Failed deleting social_connections for Meta user {meta_user_id}: {exc}")

    try:
        db.data_deletion_requests.insert_one(
            {
                "confirmation_code": confirmation_code,
                "provider": "meta",
                "provider_user_id": meta_user_id,
                "deleted_connections": deleted_count,
                "status": "completed",
                "requested_at": time.time(),
            }
        )
    except Exception as exc:
        logger.warning(f"Failed recording data_deletion_requests audit: {exc}")

    base_url = os.environ.get("PUBLIC_API_URL", "").strip().rstrip("/")
    if not base_url:
        base_url = str(request.base_url).rstrip("/")
    status_url = f"{base_url}/api/social-ai/meta/data-deletion/status/{confirmation_code}"

    return {
        "url": status_url,
        "confirmation_code": confirmation_code,
    }


@router.get("/meta/data-deletion/status/{confirmation_code}")
def meta_data_deletion_status(confirmation_code: str, request: Request):
    """Display deletion status for a Meta data deletion confirmation code."""
    record = None
    try:
        record = db.data_deletion_requests.find_one(
            {"confirmation_code": confirmation_code},
            {"_id": 0},
        )
    except Exception:
        record = None

    if not record:
        raise HTTPException(status_code=404, detail="Confirmation code not found")

    accept = request.headers.get("accept", "")
    if "application/json" in accept and "text/html" not in accept:
        return JSONResponse(content=record)

    html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Data Deletion Status | TuneMavens</title>
  <meta name="robots" content="noindex">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body {{ background: #0b0f19; color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }}
    .card {{ max-width: 480px; padding: 36px; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; background: rgba(255,255,255,0.03); }}
    h1 {{ color: #00f0ff; font-size: 22px; margin: 0 0 12px 0; }}
    p {{ color: #cbd5e1; font-size: 14px; line-height: 1.6; }}
    code {{ background: rgba(255,255,255,0.08); padding: 3px 8px; border-radius: 4px; color: #f8fafc; }}
  </style>
</head>
<body>
  <div class="card">
    <h1>Meta User Data Deletion</h1>
    <p>Status: <strong>{record.get("status", "completed").upper()}</strong></p>
    <p>Confirmation Code: <code>{confirmation_code}</code></p>
    <p>All stored Meta OAuth tokens and connected social session data associated with this request have been removed from TuneMavens.</p>
  </div>
</body>
</html>"""
    return HTMLResponse(content=html)



