"""Social AI Router.

Handles text-to-image (cover art) and text-to-video (short clip promos) generation prompts,
format recommendations, AI captions, and YouTube API integrations.
"""
import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from bson import ObjectId

import os
import io
import time
import urllib.parse
import urllib.request
from PIL import Image, ImageFilter, ImageEnhance
from auth import get_current_user, get_optional_user
from config import db
from models import GeneratedAsset, AssetUpdateRequest
from services.youtube_service import youtube_service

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
    target_w, target_h = RETINA_DIMENSIONS.get(aspect_ratio, (2560, 1440))
    
    # Enrich prompt with professional photography & high-fidelity tokens for crisp realism
    enriched_prompt = f"{raw_prompt}, photorealistic, 8k ultra detailed, crisp focus, studio lighting, masterpiece"
    clean_prompt = urllib.parse.quote(enriched_prompt)
    
    seed = int(time.time() * 1000) % 10000000
    generator_url = f"https://image.pollinations.ai/prompt/{clean_prompt}?width={target_w}&height={target_h}&nologo=true&seed={seed}"
    
    media_url = generator_url
    
    # Retina Enhancement Pipeline: Download, Lanczos upscale to true Retina 2K, and apply unsharp mask
    try:
        req = urllib.request.Request(
            generator_url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            }
        )
        with urllib.request.urlopen(req, timeout=14) as resp:
            data = resp.read()
            if data and len(data) > 2048:
                img = Image.open(io.BytesIO(data))
                # Ensure true Retina dimensions with Lanczos resampling
                if img.size != (target_w, target_h):
                    img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
                
                # Apply crisp micro-contrast and unsharp masking for Retina screens
                enhancer = ImageEnhance.Sharpness(img)
                crisp = enhancer.enhance(1.20)
                crisp = crisp.filter(ImageFilter.UnsharpMask(radius=1.6, percent=120, threshold=2))
                
                # Save locally to static uploads directory (matching server.py StaticFiles mount)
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
                
                filename = f"retina_art_{seed}_{target_w}x{target_h}.jpg"
                filepath = os.path.join(ai_dir, filename)
                crisp.save(filepath, format="JPEG", quality=95, optimize=True, dpi=(96, 96))
                
                media_url = f"/uploads/ai_assets/{filename}"
                logger.info(f"Generated 96 DPI Retina-ready crisp artwork ({target_w}x{target_h}) saved to {media_url}")
    except Exception as exc:
        logger.warning(f"Retina local upscaling fallback (serving upstream URL): {exc}")
    
    user_id = str(current_user["_id"]) if current_user else "anonymous_cms"
    subdomain = current_user.get("brand_name") or current_user.get("name") or "ndufo" if current_user else "ndufo"
    
    asset = GeneratedAsset(
        user_id=user_id,
        media_type="image",
        media_url=media_url,
        prompt=payload.prompt,
        aspect_ratio=payload.aspect_ratio
    )
    
    asset_doc = asset.to_mongo()
    asset_doc["subdomain"] = str(subdomain).lower()
    asset_doc["title"] = f"AI Artwork: {payload.prompt[:32]}"
    asset_doc["filename"] = filename if 'filename' in locals() else f"ai_{seed}.jpg"
    asset_doc["content_type"] = "image/jpeg"
    asset_doc["is_ai"] = True
    asset_doc["dpi"] = 96
    
    try:
        result = db.assets.insert_one(asset_doc)
        asset_doc["id"] = str(result.inserted_id)
        asset_doc.pop("_id", None)
    except Exception:
        asset_doc["id"] = str(seed)
        asset_doc.pop("_id", None)
    
    return {
        "status": "success",
        "asset": asset_doc
    }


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


