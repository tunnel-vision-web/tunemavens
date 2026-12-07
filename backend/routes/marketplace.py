"""TuneMavens App Marketplace & Persona AI Path Router.

Implements:
- GET  /api/marketplace/apps
- POST /api/marketplace/apps/{app_id}/select
- POST /api/marketplace/apps/select-suggested
- POST /api/marketplace/ai-recommend
"""
from __future__ import annotations

import json
import logging
import os
from typing import Any, Dict, List, Optional, Tuple

from bson import ObjectId
from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel

from auth import get_current_user
from config import db

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/marketplace", tags=["marketplace"])

MARKETPLACE_CATEGORIES: List[str] = [
    "Songwriting & AI Studio",
    "Distribution & Rights",
    "Live, Tours & Events",
    "CRM, Fan Growth & Brand",
    "Web & Productivity",
]

PERSONA_LABELS: Dict[str, str] = {
    "creator": "Artists, Songwriters & Producers",
    "podcaster": "Podcasters",
    "label": "Record Labels & Distributors",
    "dj": "DJs & Curators",
    "supervisor": "Music Supervisors & Execs",
    "media_house": "Media Houses & Broadcasters",
    "consumer": "Audiophile Listeners & Fans",
}

PERSONA_SUGGESTED_PATHS: Dict[str, List[str]] = {
    "creator": ["lyrichook", "epk", "distro", "royalties", "social", "crm"],
    "podcaster": ["distro", "epk", "social", "crm", "brandkit"],
    "label": ["distro", "royalties", "crm", "epk", "syncpitch", "social"],
    "dj": ["tours", "epk", "social", "crm", "pos"],
    "supervisor": ["syncpitch", "crm", "distro", "royalties"],
    "media_house": ["crm", "hosting", "social", "syncpitch", "distro"],
    "consumer": ["epk", "tours", "pos"],
}

ALL_PERSONAS: List[str] = list(PERSONA_LABELS.keys())

PERSONA_ALIASES: Dict[str, str] = {
    "studio": "supervisor",
    "media": "media_house",
    "artist": "creator",
    "songwriter": "creator",
    "producer": "creator",
}

MARKETPLACE_APPS: List[Dict[str, Any]] = [
    {
        "id": "lyrichook",
        "panel_id": "lyrichook",
        "name": "Lyric & Hook AI",
        "tagline": "Co-write chart-ready verses, choruses, and topline hooks in seconds.",
        "description": "AI songwriting studio tuned for melody structure, rhyme density, mood, and genre cadence across Afrobeats, Pop, Hip-Hop, R&B, and Gospel.",
        "category": "Songwriting & AI Studio",
        "badge": "AI Powered",
        "accent": "#f43f5e",
        "credits_per_use": 8,
        "personas": ["creator", "label"],
        "features": [
            "Hook & chorus variation generator",
            "BPM & syllable cadence matching",
            "Verse rewrite & rhyme scheme tuner",
        ],
        "keywords": ["lyric", "hook", "songwriting", "write", "verse", "chorus", "ep", "album", "song", "melody"],
    },
    {
        "id": "musicbio",
        "panel_id": "musicbio",
        "name": "Music Bio & Press Kit",
        "tagline": "Craft press-ready artist bios, one-sheets, and DSP editorial pitches.",
        "description": "Generate long-form press bios, World Standards/Apple editorial pitch blurbs, and festival introductions tailored to your sound and milestones.",
        "category": "Songwriting & AI Studio",
        "badge": "AI Powered",
        "accent": "#22d3ee",
        "credits_per_use": 5,
        "personas": ["creator", "dj", "podcaster"],
        "features": [
            "Short, medium & long press bios",
            "DSP editorial playlist pitch copy",
            "Podcast & DJ residency one-liners",
        ],
        "keywords": ["bio", "press", "story", "editorial", "pitch", "podcast", "dj", "artist"],
    },
    {
        "id": "brandkit",
        "panel_id": "brandkit",
        "name": "Brand Kit AI",
        "tagline": "Define your sonic visual identity, color palette, typography, and voice.",
        "description": "Build a cohesive release and creator brand kit with cover art direction, social templates, and consistent visual guidelines.",
        "category": "Songwriting & AI Studio",
        "badge": "AI Powered",
        "accent": "#a78bfa",
        "credits_per_use": 10,
        "personas": ["creator", "label", "podcaster", "dj"],
        "features": [
            "Release-era color & typography system",
            "Cover art & merch visual direction",
            "Brand voice & messaging pillars",
        ],
        "keywords": ["brand", "visual", "logo", "palette", "cover", "merch", "identity", "podcast", "label"],
    },
    {
        "id": "distro",
        "panel_id": "distro",
        "name": "Distribution Tracker",
        "tagline": "Track DSP deliveries, ISRC/UPC codes, release timelines, and territories.",
        "description": "Monitor your singles, EPs, albums, and podcast feeds across World Standards, Apple Music, Boomplay, Audiomack, and YouTube Content ID.",
        "category": "Distribution & Rights",
        "badge": "Core",
        "accent": "#22d3ee",
        "credits_per_use": 0,
        "personas": ["creator", "label", "podcaster", "supervisor"],
        "features": [
            "DSP delivery & ingestion status",
            "ISRC / UPC metadata validation",
            "Release date & pre-save readiness",
        ],
        "keywords": ["distribute", "distribution", "release", "ep", "album", "single", "dsp", "world_standards", "isrc", "upc", "podcast"],
    },
    {
        "id": "royalties",
        "panel_id": "royalties",
        "name": "Royalty Calculator",
        "tagline": "Model streaming payouts, split cascades, and publishing/master shares.",
        "description": "Calculate exact writer, producer, featured artist, and label royalty splits across streaming, sync, and mechanicals before release.",
        "category": "Distribution & Rights",
        "badge": "Rights",
        "accent": "#10b981",
        "credits_per_use": 0,
        "personas": ["creator", "label", "supervisor"],
        "features": [
            "Writer & master split waterfall modeling",
            "Multi-DSP per-stream payout estimator",
            "Exportable split sheet summaries",
        ],
        "keywords": ["royalty", "royalties", "split", "splits", "payout", "publishing", "master", "revenue", "money", "track"],
    },
    {
        "id": "syncpitch",
        "panel_id": "syncpitch",
        "name": "Sync Pitch AI",
        "tagline": "Match catalog tracks to film, TV, gaming, and brand sync briefs.",
        "description": "Analyze briefs, auto-tag stems and moods, and generate clearance-ready sync pitches with one-stop master/publishing verification.",
        "category": "Distribution & Rights",
        "badge": "AI Powered",
        "accent": "#f59e0b",
        "credits_per_use": 6,
        "personas": ["creator", "label", "supervisor", "media_house"],
        "features": [
            "Brief-to-catalog AI mood matching",
            "One-stop clearance & stem checklist",
            "Supervisor-ready pitch email builder",
        ],
        "keywords": ["sync", "film", "tv", "ad", "commercial", "supervisor", "license", "licensing", "brief", "placement"],
    },
    {
        "id": "epk",
        "panel_id": "epk",
        "name": "EPK Builder",
        "tagline": "Publish a live Electronic Press Kit for promoters, labels, and festivals.",
        "description": "Assemble your best tracks, press photos, stage plot, streaming stats, and booking contact into a shareable EPK link.",
        "category": "Live, Tours & Events",
        "badge": "Core",
        "accent": "#22d3ee",
        "credits_per_use": 0,
        "personas": ["creator", "dj", "label", "podcaster"],
        "features": [
            "Shareable web EPK with audio player",
            "Press photos, bio & stage tech rider",
            "Booking & promoter inquiry capture",
        ],
        "keywords": ["epk", "press kit", "booking", "promoter", "festival", "gig", "showcase", "bio"],
    },
    {
        "id": "tours",
        "panel_id": "tours",
        "name": "Tour Manager",
        "tagline": "Plan multi-city tour routes, budgets, venues, and advancing checklists.",
        "description": "Coordinate tour dates, venue holds, travel logistics, guest lists, and tour capital projections in one unified workspace.",
        "category": "Live, Tours & Events",
        "badge": "Live",
        "accent": "#a78bfa",
        "credits_per_use": 0,
        "personas": ["creator", "dj", "label"],
        "features": [
            "Multi-city routing & date calendar",
            "Venue advancing & hospitality riders",
            "Ticket & merch break-even planner",
        ],
        "keywords": ["tour", "tours", "city", "concert", "show", "live", "venue", "gig", "booking", "festival"],
    },
    {
        "id": "pos",
        "panel_id": "pos",
        "name": "TunePay & Live POS",
        "tagline": "Accept instant merch, ticket, and tip payments at shows via M-Pesa & card.",
        "description": "Mobile point-of-sale and live fan tipping built for merch tables, pop-up listening sessions, and club nights.",
        "category": "Live, Tours & Events",
        "badge": "Payments",
        "accent": "#10b981",
        "credits_per_use": 0,
        "personas": ["creator", "dj", "consumer"],
        "features": [
            "Merch & vinyl inventory checkout",
            "M-Pesa, card & QR fan tipping",
            "Instant post-show settlement ledger",
        ],
        "keywords": ["pos", "tunepay", "merch", "ticket", "tickets", "pay", "payment", "mpesa", "tip", "live"],
    },
    {
        "id": "crm",
        "panel_id": "crm",
        "name": "Smart CRM & Reachout",
        "tagline": "Manage curators, promoters, fans, and automated release outreach.",
        "description": "Segment your contacts by role, track pitch opens, and run personalized email/WhatsApp campaigns for every release or tour.",
        "category": "CRM, Fan Growth & Brand",
        "badge": "Growth",
        "accent": "#22d3ee",
        "credits_per_use": 0,
        "personas": ["creator", "label", "dj", "supervisor", "media_house", "podcaster"],
        "features": [
            "Curator, press & promoter pipelines",
            "Automated release reachout sequences",
            "Fan & VIP superfan segmentation",
        ],
        "keywords": ["crm", "reachout", "outreach", "fan", "fans", "email", "contact", "curator", "promoter", "growth"],
    },
    {
        "id": "social",
        "panel_id": "social",
        "name": "Social AI Studio",
        "tagline": "Generate release rollouts, TikTok hooks, captions, and post schedules.",
        "description": "Turn one track or episode into a 30-day multi-platform content calendar for TikTok, Instagram Reels, X, and YouTube Shorts.",
        "category": "CRM, Fan Growth & Brand",
        "badge": "AI Powered",
        "accent": "#f43f5e",
        "credits_per_use": 5,
        "personas": ["creator", "label", "dj", "podcaster", "media_house"],
        "features": [
            "30-day release rollout content plan",
            "Short-form video hook & caption AI",
            "Cross-channel campaign scheduler",
        ],
        "keywords": ["social", "tiktok", "instagram", "reels", "content", "promo", "promote", "marketing", "rollout"],
    },
    {
        "id": "channels",
        "panel_id": "channels",
        "name": "Connected Channels",
        "tagline": "Link your DSP profiles, social handles, and broadcast feeds in one hub.",
        "description": "Centralize OAuth connections, smart links, and analytics feeds across World Standards, YouTube, Instagram, TikTok, and radio syndication.",
        "category": "CRM, Fan Growth & Brand",
        "badge": "Integrations",
        "accent": "#a78bfa",
        "credits_per_use": 0,
        "personas": ["creator", "label", "dj", "media_house"],
        "features": [
            "Unified DSP & social account links",
            "Smart pre-save & bio link routing",
            "Channel health & sync status monitor",
        ],
        "keywords": ["channel", "channels", "connect", "link", "social", "world_standards", "youtube", "broadcast"],
    },
    {
        "id": "filemanager",
        "panel_id": "filemanager",
        "name": "File Manager",
        "tagline": "Organize masters, stems, artwork, contracts, and press assets securely.",
        "description": "Cloud vault for WAV/FLAC masters, instrumental stems, cover art, and signed split sheets with instant share links.",
        "category": "Web & Productivity",
        "badge": "Utility",
        "accent": "#64748b",
        "credits_per_use": 0,
        "personas": ALL_PERSONAS,
        "features": [
            "WAV, FLAC & stem version vault",
            "Artwork & press asset folders",
            "Expiring private preview links",
        ],
        "keywords": ["file", "files", "stem", "stems", "wav", "master", "upload", "storage", "vault", "asset"],
    },
    {
        "id": "outputs",
        "panel_id": "outputs",
        "name": "AI Output Library",
        "tagline": "Search, favorite, and reuse every lyric, bio, pitch, and caption you generated.",
        "description": "Persistent history of all Maven AI generations across songwriting, sync pitches, press bios, and social rollouts.",
        "category": "Web & Productivity",
        "badge": "Utility",
        "accent": "#22d3ee",
        "credits_per_use": 0,
        "personas": ALL_PERSONAS,
        "features": [
            "Cross-app AI generation archive",
            "One-click copy & export to EPK/CRM",
            "Filter by release, project, or tool",
        ],
        "keywords": ["output", "outputs", "library", "history", "ai", "saved", "archive", "export"],
    },
]

APPS_BY_ID: Dict[str, Dict[str, Any]] = {app["id"]: app for app in MARKETPLACE_APPS}


class SelectAppRequest(BaseModel):
    selected: Optional[bool] = None


class AiRecommendRequest(BaseModel):
    goal: str = ""
    persona: Optional[str] = None


def _normalize_persona(raw_persona: Optional[str]) -> str:
    if not raw_persona:
        return "creator"
    key = str(raw_persona).strip().lower()
    key = PERSONA_ALIASES.get(key, key)
    if key in PERSONA_LABELS:
        return key
    return "creator"


def _get_user_installed_ids(current_user: dict) -> List[str]:
    user_doc = None
    uid = current_user.get("_id")
    if uid is not None:
        try:
            user_doc = db.users.find_one({"_id": uid})
        except Exception:
            user_doc = None
        if not user_doc:
            try:
                user_doc = db.users.find_one({"_id": ObjectId(str(uid))})
            except Exception:
                user_doc = None
    source = user_doc or current_user
    installed = source.get("installed_apps")
    if isinstance(installed, list):
        return [str(x) for x in installed]
    return []


def _get_user_assessment_context(
    current_user: dict,
    persona_param: Optional[str] = None,
) -> Tuple[str, str, bool, List[str]]:
    """Resolve active persona, assessment completion, and suggested app IDs."""
    if persona_param and str(persona_param).strip().lower() != "all":
        active_persona = _normalize_persona(persona_param)
    else:
        raw = current_user.get("persona") or current_user.get("role") or "creator"
        active_persona = _normalize_persona(raw)

    active_persona_label = PERSONA_LABELS.get(active_persona, PERSONA_LABELS["creator"])
    base_suggested = list(PERSONA_SUGGESTED_PATHS.get(active_persona, PERSONA_SUGGESTED_PATHS["creator"]))

    uid = current_user.get("_id")
    uid_str = str(uid) if uid is not None else ""
    profile_doc = None
    if uid is not None:
        profile_doc = db.business_profiles.find_one({"user_id": uid}) or db.business_profiles.find_one({"user_id": uid_str})
    if not profile_doc and uid_str:
        profile_doc = db.onboarding_responses.find_one({"user_id": uid_str})

    assessment_completed = False
    if profile_doc:
        assessment_completed = bool(
            profile_doc.get("assessment_completed")
            or profile_doc.get("strategy")
            or profile_doc.get("primary_goal")
        )
        strategy = profile_doc.get("strategy")
        if isinstance(strategy, dict):
            extra_apps = strategy.get("recommended_apps")
            if isinstance(extra_apps, list):
                for app_id in extra_apps:
                    aid = str(app_id).strip()
                    if aid and aid not in base_suggested:
                        base_suggested.append(aid)

    return active_persona, active_persona_label, assessment_completed, base_suggested


def _serialize_app(
    app: Dict[str, Any],
    installed_set: set,
    suggested_set: set,
    suggested_persona_label: str,
) -> Dict[str, Any]:
    return {
        "id": app["id"],
        "panel_id": app["panel_id"],
        "name": app["name"],
        "tagline": app["tagline"],
        "description": app["description"],
        "category": app["category"],
        "badge": app["badge"],
        "accent": app["accent"],
        "credits_per_use": app["credits_per_use"],
        "personas": list(app["personas"]),
        "features": list(app["features"]),
        "installed": app["id"] in installed_set,
        "suggested_for_persona": app["id"] in suggested_set,
        "suggested_persona_label": suggested_persona_label,
    }


@router.get("/apps")
def list_marketplace_apps(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    persona: Optional[str] = Query(default=None),
    selected_only: bool = Query(default=False),
    suggested_only: bool = Query(default=False),
    current_user: dict = Depends(get_current_user),
):
    active_persona, active_persona_label, assessment_completed, suggested_ids = _get_user_assessment_context(
        current_user, persona
    )
    installed_ids = _get_user_installed_ids(current_user)
    installed_set = set(installed_ids)
    suggested_set = set(suggested_ids)

    query_text = (q or "").strip().lower()
    cat_filter = (category or "").strip()
    persona_filter = (persona or "").strip().lower()

    results: List[Dict[str, Any]] = []
    for app in MARKETPLACE_APPS:
        if cat_filter and cat_filter.lower() not in ("all", "all categories"):
            if app["category"] != cat_filter:
                continue

        if persona_filter and persona_filter != "all":
            norm_p = _normalize_persona(persona_filter)
            if norm_p not in app["personas"]:
                continue

        if selected_only and app["id"] not in installed_set:
            continue

        if suggested_only and app["id"] not in suggested_set:
            continue

        if query_text:
            haystack = " ".join([
                app["id"],
                app["name"],
                app["tagline"],
                app["description"],
                app["category"],
                " ".join(app["features"]),
                " ".join(app.get("keywords", [])),
            ]).lower()
            if query_text not in haystack:
                continue

        results.append(_serialize_app(app, installed_set, suggested_set, active_persona_label))

    return {
        "apps": results,
        "total": len(results),
        "installed_ids": installed_ids,
        "categories": MARKETPLACE_CATEGORIES,
        "active_persona": active_persona,
        "active_persona_label": active_persona_label,
        "assessment_completed": assessment_completed,
        "suggested_ids": suggested_ids,
    }


@router.post("/apps/select-suggested")
def select_suggested_apps(
    persona: Optional[str] = Query(default=None),
    current_user: dict = Depends(get_current_user),
):
    active_persona, active_persona_label, _, suggested_ids = _get_user_assessment_context(
        current_user, persona
    )
    valid_suggested = [aid for aid in suggested_ids if aid in APPS_BY_ID or aid == "hosting"]

    uid = current_user.get("_id")
    if uid is not None and valid_suggested:
        db.users.update_one(
            {"_id": uid},
            {"$addToSet": {"installed_apps": {"$each": valid_suggested}}},
        )

    installed_ids = _get_user_installed_ids(current_user)
    return {
        "persona": active_persona,
        "persona_label": active_persona_label,
        "added_ids": valid_suggested,
        "installed_ids": installed_ids,
    }


@router.post("/apps/{app_id}/select")
def select_marketplace_app(
    app_id: str,
    payload: Optional[SelectAppRequest] = Body(default=None),
    current_user: dict = Depends(get_current_user),
):
    if app_id not in APPS_BY_ID:
        raise HTTPException(status_code=404, detail=f"App '{app_id}' not found")

    installed_ids = _get_user_installed_ids(current_user)
    currently_installed = app_id in installed_ids

    if payload is None or payload.selected is None:
        target_selected = not currently_installed
    else:
        target_selected = bool(payload.selected)

    uid = current_user.get("_id")
    if uid is not None:
        if target_selected:
            db.users.update_one({"_id": uid}, {"$addToSet": {"installed_apps": app_id}})
        else:
            db.users.update_one({"_id": uid}, {"$pull": {"installed_apps": app_id}})

    updated_ids = _get_user_installed_ids(current_user)
    return {
        "app_id": app_id,
        "installed": app_id in updated_ids if uid is not None else target_selected,
        "installed_ids": updated_ids,
    }


def _deterministic_ai_recommend(
    goal: str,
    active_persona: str,
    active_persona_label: str,
    suggested_ids: List[str],
    installed_set: set,
) -> Dict[str, Any]:
    goal_lower = (goal or "").strip().lower()
    tokens = [t.strip(".,!?;:\"'()[]{}") for t in goal_lower.split() if len(t.strip(".,!?;:\"'()[]{}")) > 1]
    suggested_set = set(suggested_ids)

    scored: List[Tuple[int, Dict[str, Any]]] = []
    for idx, app in enumerate(MARKETPLACE_APPS):
        score = 0
        if active_persona in app["personas"]:
            score += 3
        if app["id"] in suggested_set:
            score += 2
        haystack = " ".join([
            app["name"],
            app["tagline"],
            app["description"],
            app["category"],
            " ".join(app["features"]),
            " ".join(app.get("keywords", [])),
        ]).lower()
        for tok in tokens:
            if tok in haystack:
                score += 4
        # Tie-breaker favors earlier suggested / canonical order
        scored.append((score * 100 - idx, app))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    top_apps = [pair[1] for pair in scored[:4]]

    recommendations: List[Dict[str, Any]] = []
    for app in top_apps:
        serialized = _serialize_app(app, installed_set, suggested_set, active_persona_label)
        serialized["reason"] = f"Aligned with your goal as {active_persona_label}: {app['tagline']}"
        serialized["first_step"] = f"Open {app['name']} and start with: {app['features'][0]}."
        recommendations.append(serialized)

    goal_phrase = goal.strip() if goal.strip() else f"grow as {active_persona_label}"
    stack_summary = (
        f"Recommended {len(recommendations)}-app TuneMavens stack to help you {goal_phrase}."
    )
    return {
        "stack_summary": stack_summary,
        "recommendations": recommendations,
        "source": "deterministic",
    }


def _llm_ai_recommend(
    goal: str,
    active_persona: str,
    active_persona_label: str,
    suggested_ids: List[str],
    installed_set: set,
) -> Optional[Dict[str, Any]]:
    api_key = os.environ.get("OPENAI_API_KEY") or os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        return None
    try:
        from openai import OpenAI
    except ImportError:
        return None

    catalog_brief = [
        {
            "id": a["id"],
            "name": a["name"],
            "category": a["category"],
            "tagline": a["tagline"],
            "personas": a["personas"],
        }
        for a in MARKETPLACE_APPS
    ]
    prompt = (
        f"You are Maven AI, the TuneMavens music & creator stack advisor.\n"
        f"User persona: {active_persona} ({active_persona_label}).\n"
        f"User goal: {goal}\n"
        f"Available apps JSON: {json.dumps(catalog_brief)}\n\n"
        "Return strict JSON with keys:\n"
        '- "stack_summary": 1-2 sentence summary\n'
        '- "recommendations": array of 3 to 5 objects, each with "id" (must match an app id above), '
        '"reason" (1 concise sentence), and "first_step" (1 concrete action).'
    )

    try:
        client = OpenAI(api_key=api_key, timeout=12.0)
        resp = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0.3,
        )
        raw = resp.choices[0].message.content or "{}"
        parsed = json.loads(raw)
        recs_in = parsed.get("recommendations") or []
        suggested_set = set(suggested_ids)
        recommendations: List[Dict[str, Any]] = []
        seen = set()
        for item in recs_in:
            aid = str(item.get("id", "")).strip()
            if aid in APPS_BY_ID and aid not in seen:
                seen.add(aid)
                app = APPS_BY_ID[aid]
                serialized = _serialize_app(app, installed_set, suggested_set, active_persona_label)
                serialized["reason"] = str(item.get("reason") or app["tagline"])
                serialized["first_step"] = str(item.get("first_step") or f"Open {app['name']} to begin.")
                recommendations.append(serialized)
        if not recommendations:
            return None
        return {
            "stack_summary": str(parsed.get("stack_summary") or f"Recommended TuneMavens stack for {active_persona_label}."),
            "recommendations": recommendations,
            "source": "llm",
        }
    except Exception as exc:
        logger.warning("Maven AI marketplace recommendation LLM fallback triggered: %s", exc)
        return None


@router.post("/ai-recommend")
def ai_recommend_stack(
    payload: AiRecommendRequest,
    current_user: dict = Depends(get_current_user),
):
    active_persona, active_persona_label, _, suggested_ids = _get_user_assessment_context(
        current_user, payload.persona
    )
    installed_set = set(_get_user_installed_ids(current_user))
    goal = (payload.goal or "").strip()

    llm_result = _llm_ai_recommend(goal, active_persona, active_persona_label, suggested_ids, installed_set)
    if llm_result is not None:
        return llm_result

    return _deterministic_ai_recommend(goal, active_persona, active_persona_label, suggested_ids, installed_set)
