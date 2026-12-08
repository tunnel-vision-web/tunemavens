"""Mother-CMS AI Copywriter & Music Industry Marketing Assistant Router."""
from __future__ import annotations

import json
import os
import time
import urllib.request
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import get_optional_user
from config import db
from schemas import CmsAiAssistRequest
from utils import get_admin_user

router = APIRouter(tags=["cms-ai"])

PORTAL_VOICES = {
    "global": {
        "persona": "TuneMavens Global Music Ecosystem",
        "accent": "#10b981",
        "angle": "unified music operations, lossless streaming on TuneStream, one-stop sync on SyncMavens, and automated Split Cascade royalties",
    },
    "artists": {
        "persona": "Independent Artists & Recording Creators",
        "accent": "#c084fc",
        "angle": "direct TuneStream distribution (global DSPs & ISRC issuance coming soon), interactive EPK web worlds, release splits, tour routing, and direct fan tipping",
    },
    "djs": {
        "persona": "DJs, Club Curators & Festival Promoters",
        "accent": "#22d3ee",
        "angle": "24-bit WAV/FLAC DJ promo pools, sovereign mix clearances, club & festival bookings, and VIP guest lists",
    },
    "labels": {
        "persona": "Record Labels, Managers & A&R Executives",
        "accent": "#f59e0b",
        "angle": "multi-artist rosters, ISRC/UPC catalog governance, automated royalty statements, and instant bulk payouts",
    },
    "producers": {
        "persona": "Music Producers, Beatmakers & Sync Composers",
        "accent": "#f43f5e",
        "angle": "studio split sheets, lossless stem vaults, SyncMavens TV/film/game licensing briefs, and session escrow",
    },
}


def _generate_music_copy_fallback(
    key_id: str,
    current_text: str,
    user_prompt: str,
    tone: str,
    portal: str,
) -> str:
    voice = PORTAL_VOICES.get(portal, PORTAL_VOICES["artists"])
    accent = voice["accent"]
    k_lower = (key_id or "").lower()
    p_clean = (user_prompt or "").strip()
    cur_clean = (current_text or "").strip()

    if ".title" in k_lower and "hero" in k_lower:
        headlines = {
            "global": f'Own your masters.<br/><em style="color:{accent}">Scale every release.</em>',
            "artists": f'Drop worldwide.<br/><em style="color:{accent}">Keep your artist equity.</em>',
            "djs": f'Command the booth.<br/><em style="color:{accent}">Monetize every mix.</em>',
            "labels": f'Scale your roster.<br/><em style="color:{accent}">Automate every split.</em>',
            "producers": f'Clear your stems.<br/><em style="color:{accent}">Land global syncs.</em>',
        }
        if tone == "kenya":
            headlines = {
                "global": f'From Nairobi to the world.<br/><em style="color:{accent}">Own your music career.</em>',
                "artists": f'From Nairobi to TuneStream.<br/><em style="color:{accent}">Instant M-Pesa royalties.</em>',
                "djs": f'East Africa\'s sharpest crates.<br/><em style="color:{accent}">100% cleared club sets.</em>',
                "labels": f'Powering African labels.<br/><em style="color:{accent}">Instant B2C split payouts.</em>',
                "producers": f'Afrobeats &amp; Amapiano stems.<br/><em style="color:{accent}">Cleared for global TV &amp; film.</em>',
            }
        return headlines.get(portal, headlines["artists"])

    if ".badge" in k_lower:
        badges = {
            "global": "TuneMavens Music OS · Zero Monthly Lock-In",
            "artists": "For Independent Artists & Vocalists · Live on TuneStream",
            "djs": "Verified DJ Promo Pool & Mix Clearances",
            "labels": "Enterprise Label Roster & Royalty Ledger",
            "producers": "Pre-Cleared Stems & SyncMavens Briefs",
        }
        if tone == "kenya":
            return f"{badges.get(portal, badges['artists'])} · M-Pesa Ready"
        return badges.get(portal, badges["artists"])

    if ".b1" in k_lower and "link" not in k_lower:
        ctas = {
            "global": "Launch Music Studio →",
            "artists": "Release My Music →",
            "djs": "Open DJ Promo Pool →",
            "labels": "Launch Label Console →",
            "producers": "Pitch Sync Briefs →",
        }
        return ctas.get(portal, "Get Started Free →")

    if ".b2" in k_lower and "link" not in k_lower:
        ctas2 = {
            "global": "Explore Pricing",
            "artists": "Build My EPK",
            "djs": "Browse Cleared Mixes",
            "labels": "View Roster Plans",
            "producers": "Open Stem Vault",
        }
        return ctas2.get(portal, "Explore Apps")

    if "pricing.callout" in k_lower:
        if "title" in k_lower:
            return (
                "Instant M-Pesa STK Push & Mobile Money Top-Ups"
                if tone == "kenya"
                else f"Top Up Non-Expiring Credits for {voice['persona']}"
            )
        return (
            "Load non-expiring TuneMavens credits instantly via M-Pesa STK Push, Visa, Mastercard, or PayPal — "
            f"powering {voice['angle']} with zero recurring monthly subscriptions."
        )

    if tone == "concise" and cur_clean:
        sentences = [s.strip() for s in cur_clean.replace("—", ".").split(".") if s.strip()]
        if sentences:
            short = sentences[0]
            if p_clean:
                return f"{short} — {p_clean}."
            return f"{short}."

    if tone == "kenya":
        extra = f" {p_clean}." if p_clean else ""
        return (
            f"Built in Nairobi for Africa and the global diaspora — TuneMavens equips {voice['persona'].lower()} "
            f"with {voice['angle']} and instant M-Pesa & multi-currency settlements.{extra}"
        )

    if tone == "professional":
        extra = f" {p_clean}" if p_clean else ""
        return (
            f"TuneMavens delivers institutional-grade infrastructure for {voice['persona'].lower()}, "
            f"uniting {voice['angle']} under one audited operating system.{extra}"
        )

    extra = f" {p_clean}" if p_clean else ""
    return (
        f"Unleash your sound on TuneMavens — purpose-built for {voice['persona'].lower()} with {voice['angle']}, "
        f"zero spreadsheet chaos, and instant global payouts.{extra}"
    )


async def _try_openai_completion(system_msg: str, user_msg: str) -> Optional[str]:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        return None
    try:
        payload = json.dumps(
            {
                "model": "gpt-4o-mini",
                "messages": [
                    {"role": "system", "content": system_msg},
                    {"role": "user", "content": user_msg},
                ],
                "temperature": 0.7,
                "max_tokens": 240,
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=payload,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=12) as resp:
            body = json.loads(resp.read().decode("utf-8"))
            content = body["choices"][0]["message"]["content"]
            if content:
                return content.strip()
    except Exception:
        return None
    return None


@router.post("/api/ai/cms-assist")
async def cms_ai_assist(
    request: CmsAiAssistRequest,
    current_user: dict = Depends(get_admin_user),
):
    key_id = request.key_id
    current_text = request.current_text or ""
    user_prompt = request.prompt or ""
    tone = (request.tone or "hype").lower()
    portal = (request.target_portal or "artists").lower()
    voice = PORTAL_VOICES.get(portal, PORTAL_VOICES["artists"])

    system_instruction = (
        f"You are TuneMavens' Senior Music-Industry Copywriter for the '{portal.upper()}' portal "
        f"({voice['persona']}). Emphasize {voice['angle']}. "
        f"Rewrite or generate punchy, conversion-ready website copy for CMS key '{key_id}'. "
        f"Keep formatting clean; if HTML like <b>, <em style=\"color:{voice['accent']}\">, or <br/> fits a hero headline, use it tastefully. "
        f"Return ONLY the final copy string without surrounding quotes."
    )

    user_message = (
        f"CMS Key: {key_id}\n"
        f"Target Portal: {portal} ({voice['persona']})\n"
        f"Current Copy: '{current_text}'\n"
        f"Desired Tone: {tone}\n"
        f"Custom Instruction: '{user_prompt}'\n\n"
        f"Provide ONLY the refined final copy string ready for insertion:"
    )

    llm_result = await _try_openai_completion(system_instruction, user_message)
    if llm_result:
        clean_result = llm_result.strip().strip('"').strip("'")
    else:
        clean_result = _generate_music_copy_fallback(
            key_id=key_id,
            current_text=current_text,
            user_prompt=user_prompt,
            tone=tone,
            portal=portal,
        )

    return {
        "success": True,
        "key_id": key_id,
        "portal": portal,
        "suggestion": clean_result,
    }


# ── Multi-Platform Social AI Copy Generator (/api/ai/generate) ──────────────

class AiGenerateRequest(BaseModel):
    tool_id: str = "social"
    inputs: Dict[str, Any] = {}


GOAL_LABELS = {
    "announce_release": "Announce New Release",
    "drive_streams": "Drive Streams & Saves",
    "event_promo": "Promote Event / Tour",
    "build_hype": "Build Pre-Save Hype",
    "behind_scenes": "Behind the Scenes",
    "fan_engagement": "Fan Engagement / Q&A",
    "collab_announce": "Collab Announcement",
    "brand_awareness": "Brand Awareness",
    "merch_sale": "Merch / VIP Drop",
    "milestone": "Celebrate Milestone",
}

TONE_OPENERS = {
    "hype": "OUT NOW — turn it all the way up:",
    "warm": "From our studio straight to your speakers:",
    "pro": "Official announcement:",
    "story": "Every track carries a late-night story:",
    "witty": "Yes, we actually finished it before midnight:",
    "urgent": "Don't sleep on this — limited window:",
}

PLATFORM_BEST_TIMES = {
    "instagram": "Thu 6:00 PM · Sat 11:00 AM",
    "facebook": "Wed 1:00 PM · Fri 4:00 PM",
    "threads": "Tue 12:30 PM · Thu 7:30 PM",
    "tiktok": "Tue 7:00 PM · Fri 9:00 PM",
    "twitter": "Mon 9:00 AM · Thu 12:00 PM",
    "x": "Mon 9:00 AM · Thu 12:00 PM",
    "linkedin": "Tue 8:30 AM · Wed 10:00 AM",
    "youtube": "Fri 5:00 PM · Sun 2:00 PM",
}

PLATFORM_HASHTAGS = {
    "instagram": ["#TuneMavens", "#NewMusic", "#IndieArtist", "#ReelsViral", "#TuneStream"],
    "facebook": ["#TuneMavens", "#MusicRelease", "#LiveMusic", "#SupportIndie"],
    "threads": ["#TuneMavens", "#MusicThreads", "#NowPlaying"],
    "tiktok": ["#fyp", "#MusicTok", "#NewRelease", "#TuneStream", "#IndieMusic"],
    "twitter": ["#NewMusic", "#TuneMavens", "#NowPlaying", "#SyncMavens"],
    "x": ["#NewMusic", "#TuneMavens", "#NowPlaying", "#SyncMavens"],
    "linkedin": ["#MusicIndustry", "#SyncLicensing", "#TuneMavens", "#CreatorEconomy"],
    "youtube": ["#TuneMavens", "#OfficialAudio", "#MusicVideo", "#Shorts"],
}


def _build_social_block_fallback(
    platform: str,
    fmt: str,
    topic: str,
    goal: str,
    tones: List[str],
    caption_length: str,
    variations: int,
    include_hashtags: bool,
    include_timing: bool,
    include_hooks: bool,
    context: str,
    links: str,
) -> Dict[str, Any]:
    primary_tone = tones[0] if tones else "hype"
    opener = TONE_OPENERS.get(primary_tone, TONE_OPENERS["hype"])
    goal_label = GOAL_LABELS.get(goal, goal.replace("_", " ").title())
    hashtags = PLATFORM_HASHTAGS.get(platform.lower(), ["#TuneMavens", "#NewMusic"])
    best_time = PLATFORM_BEST_TIMES.get(platform.lower(), "Thu 6:00 PM")

    hook = f"Wait until you hear the drop on {topic} — {goal_label.lower()} starts right here." if include_hooks else ""
    ctx_line = f" {context.strip()}" if context and context.strip() else ""
    link_line = f"\n\nListen / Link: {links.strip()}" if links and links.strip() else ""
    tag_line = f"\n\n{' '.join(hashtags)}" if include_hashtags else ""

    generated_variations: List[str] = []
    for idx in range(max(1, min(3, variations))):
        variant_prefix = "" if idx == 0 else f"[Option {idx + 1}] "
        if caption_length == "short":
            body = f"{variant_prefix}{opener} {topic}.{link_line}{tag_line}"
        elif caption_length == "long":
            body = (
                f"{variant_prefix}{opener} {topic}.{ctx_line}\n\n"
                f"Crafted for {goal_label} on {platform.title()} ({fmt.replace('_', ' ')}). "
                f"Save, share, and drop your favorite lyric or timestamp below.{link_line}{tag_line}"
            )
        else:
            body = (
                f"{variant_prefix}{opener} {topic}.{ctx_line} "
                f"Tap in and share with someone who needs this today.{link_line}{tag_line}"
            )
        if hook:
            body = f"{hook}\n\n{body}"
        generated_variations.append(body.strip())

    return {
        "platform": platform,
        "format": fmt,
        "hook": hook,
        "caption": generated_variations[0],
        "variations": generated_variations,
        "hashtags": hashtags if include_hashtags else [],
        "best_time": best_time if include_timing else "",
    }


def _extract_platform_format_pairs(inputs: Dict[str, Any]) -> List[tuple]:
    pairs: List[tuple] = []
    formats = inputs.get("formats")
    platforms = inputs.get("platforms") or ["instagram"]

    if isinstance(formats, dict):
        for plat, fmt_list in formats.items():
            if isinstance(fmt_list, list):
                for f in fmt_list:
                    pairs.append((plat, f))
            elif isinstance(fmt_list, str):
                pairs.append((plat, fmt_list))
    elif isinstance(formats, list):
        for item in formats:
            if isinstance(item, dict) and item.get("platform") and item.get("format"):
                pairs.append((item["platform"], item["format"]))
            elif isinstance(item, str) and platforms:
                pairs.append((platforms[0], item))

    if not pairs:
        for plat in platforms:
            pairs.append((plat, "feed_post"))
    return pairs


@router.post("/api/ai/generate")
async def ai_generate(
    payload: AiGenerateRequest,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Multi-platform AI copy generation endpoint (supports tool_id='social')."""
    tool_id = (payload.tool_id or "social").strip().lower()
    inputs = payload.inputs or {}
    topic = str(inputs.get("topic") or inputs.get("prompt_override") or "New TuneMavens Release").strip()
    if not topic:
        raise HTTPException(status_code=400, detail="Topic or prompt is required.")

    goal = str(inputs.get("goal") or "announce_release")
    tones = inputs.get("tones") or ["hype"]
    if isinstance(tones, str):
        tones = [tones]
    caption_length = str(inputs.get("caption_length") or "medium").lower()
    variations = int(inputs.get("variations") or 1)
    include_hashtags = bool(inputs.get("include_hashtags", True))
    include_timing = bool(inputs.get("include_timing", True))
    include_hooks = bool(inputs.get("include_hooks", True))
    context = str(inputs.get("context") or "")
    links = str(inputs.get("links") or "")
    prompt_override = str(inputs.get("prompt_override") or "")

    pairs = _extract_platform_format_pairs(inputs)
    blocks: List[Dict[str, Any]] = []

    if tool_id == "social":
        llm_blocks = None
        if os.environ.get("OPENAI_API_KEY"):
            sys_msg = (
                "You are TuneMavens Social AI Copywriter. Generate platform-native social media copy. "
                "Return valid JSON: {\"blocks\": [{\"platform\": str, \"format\": str, \"hook\": str, "
                "\"caption\": str, \"variations\": [str], \"hashtags\": [str], \"best_time\": str}]}."
            )
            usr_msg = (
                f"Topic: {topic}\nGoal: {goal}\nTones: {', '.join(tones)}\n"
                f"Length: {caption_length}\nVariations: {variations}\n"
                f"Include hashtags: {include_hashtags}, timing: {include_timing}, hooks: {include_hooks}\n"
                f"Context: {context}\nLinks: {links}\nOverride: {prompt_override}\n"
                f"Target (platform, format) pairs: {pairs}"
            )
            raw = await _try_openai_completion(sys_msg, usr_msg)
            if raw:
                try:
                    parsed = json.loads(raw)
                    if isinstance(parsed, dict) and isinstance(parsed.get("blocks"), list):
                        llm_blocks = parsed["blocks"]
                except Exception:
                    llm_blocks = None

        if llm_blocks:
            blocks = llm_blocks
        else:
            for plat, fmt in pairs:
                blocks.append(
                    _build_social_block_fallback(
                        platform=plat,
                        fmt=fmt,
                        topic=topic,
                        goal=goal,
                        tones=tones,
                        caption_length=caption_length,
                        variations=variations,
                        include_hashtags=include_hashtags,
                        include_timing=include_timing,
                        include_hooks=include_hooks,
                        context=context,
                        links=links,
                    )
                )
        output: Any = {
            "blocks": blocks,
            "summary": f"Generated {len(blocks)} platform-tailored post(s) for '{topic}'.",
        }
    elif tool_id == "social_field":
        field = str(inputs.get("field") or "topic").strip().lower()
        persona = str(inputs.get("persona") or "creator").strip().lower()
        platforms_list = inputs.get("platforms") or ["instagram", "tiktok"]
        aspect_ratio = str(inputs.get("aspect_ratio") or "1:1")
        style_name = str(inputs.get("style_name") or "")
        goal_label = GOAL_LABELS.get(goal, goal.replace("_", " ").title())
        brand_slug = (
            str(current_user.get("brand_name") or current_user.get("name") or "tunemavens")
            .lower()
            .replace(" ", "-")
            if current_user
            else "tunemavens"
        )

        suggestion = ""
        title_suggestion = ""
        font_assessment = None
        if field == "font_assessment":
            s_id = str(inputs.get("style_id") or "minimal_monogram").lower()
            b_name = str(inputs.get("brand_name") or topic or "TuneMavens").strip()
            p_low = f"{topic} {context} {style_name}".lower()
            if s_id == "3d_metallic" or "3d" in p_low or "metal" in p_low or "heavy" in p_low:
                font_assessment = {
                    "font_style": "Bold Display",
                    "font_family": "Bebas Neue",
                    "rationale": f"Bold Display (Bebas Neue) maximizes surface area for 3D metallic bevel facets and specular highlights on '{b_name}'.",
                }
            elif s_id == "editorial_wordmark" or "luxury" in p_low or "classic" in p_low or "record" in p_low:
                font_assessment = {
                    "font_style": "Editorial Serif",
                    "font_family": "Playfair Display",
                    "rationale": f"Editorial Serif (Playfair Display) conveys timeless label authority and refined serif contrast for '{b_name}'.",
                }
            elif s_id == "neon_synth" or "cyber" in p_low or "synth" in p_low or "electronic" in p_low:
                font_assessment = {
                    "font_style": "Geometric Tech",
                    "font_family": "Orbitron",
                    "rationale": f"Geometric Tech (Orbitron) pairs cleanly with neon synth geometry and futuristic grid aesthetics for '{b_name}'.",
                }
            elif s_id == "afro_futurist" or "afro" in p_low or "tribal" in p_low or "future" in p_low:
                font_assessment = {
                    "font_style": "Bold Display",
                    "font_family": "Syne",
                    "rationale": f"Bold Display (Syne) gives wide, sculpted letterforms that anchor Afro-futurist geometric crests for '{b_name}'.",
                }
            else:
                font_assessment = {
                    "font_style": "Modern Sans",
                    "font_family": "Montserrat",
                    "rationale": f"Modern Sans (Montserrat) keeps minimalist monograms crisp and legible at every scale for '{b_name}'.",
                }
            suggestion = font_assessment["rationale"]
        elif os.environ.get("OPENAI_API_KEY"):
            sys_msg = (
                "You are TuneMavens Central Intelligence for creators, DJs, labels, and brands. "
                "Generate concise, high-converting field content. Return ONLY the suggested text."
            )
            usr_msg = (
                f"Field: {field}\nPersona: {persona}\nGoal: {goal_label}\n"
                f"Platforms: {platforms_list}\nCurrent Topic: {topic}\n"
                f"Current Input Value: {inputs.get('current_value', '')}\n"
                f"Brand Name: {inputs.get('brand_name', '')}\n"
                f"Context: {context}\nAspect Ratio: {aspect_ratio}\nStyle: {style_name}\n"
                f"Font Style: {inputs.get('font_style', '')}\nBackground: {inputs.get('background_mode', 'solid')}"
            )
            ai_text = await _try_openai_completion(sys_msg, usr_msg)
            if ai_text:
                suggestion = ai_text.strip().strip('"')

        if not suggestion:
            if field == "topic":
                topic_templates = {
                    "announce_release": f"New Release Alert: '{brand_slug.replace('-', ' ').title()}' — Lossless Single Dropping This Friday on TuneStream",
                    "drive_streams": f"Stream the Full 24-Bit Master Now on TuneStream + Add to Your Weekend Rotation",
                    "event_promo": f"Live in Concert: Exclusive VIP Passes & Set Times Now Open on TuneMavens Events",
                    "build_hype": f"Pre-Save Now: Behind the Sound + First 30-Second Studio Preview",
                    "behind_scenes": f"Inside the Session: How We Built This Track from Raw Stems to Final Master",
                    "fan_engagement": f"Which Verse Hits Hardest? Drop Your Timestamp & Unlock Exclusive Stem Access",
                    "collab_announce": f"Two Worlds Collide: Official Studio Collab & Sync-Ready Release Coming Soon",
                    "brand_awareness": f"Built on TuneMavens: Independent Masters, Automated Splits & Global Sync",
                    "merch_sale": f"Limited Capsule Drop: Signed Vinyl, Tour Tees & VIP Digital Bundle",
                    "milestone": f"100K+ Streams & Counting — Thank You for Powering This Independent Run",
                }
                suggestion = topic_templates.get(goal, f"{goal_label} Campaign for {persona.title()} on {', '.join(platforms_list)}")
            elif field == "context":
                suggestion = (
                    f"Highlight lossless 24-bit streaming on TuneStream, one-stop SyncMavens clearance for film/TV/brands, "
                    f"and direct fan support. Focus on {goal_label.lower()} with a crisp call-to-action for {persona} audiences."
                )
            elif field == "links":
                suggestion = f"https://tunemavens.com/epk/{brand_slug}"
            elif field == "logo_prompt":
                b_name = str(inputs.get("brand_name") or topic or "TuneMavens").strip()
                s_name = style_name or "Minimalist Monogram"
                f_style = str(inputs.get("font_style") or "Modern Sans").strip()
                bg_mode = str(inputs.get("background_mode") or "solid").lower()
                cur_val = str(inputs.get("current_value") or "").strip()
                bg_desc = "transparent background" if bg_mode == "transparent" else "clean dark studio backdrop"
                if cur_val and b_name.lower() in cur_val.lower():
                    suggestion = (
                        f"{cur_val.rstrip('.')}, refined in {s_name} style with {f_style} typography, "
                        f"sharp vector geometry, {bg_desc}"
                    )
                elif cur_val:
                    suggestion = (
                        f"{cur_val.rstrip('.')} for '{b_name}', {s_name} style, {f_style} lettering, "
                        f"centered iconic emblem, {bg_desc}"
                    )
                else:
                    suggestion = (
                        f"Vector brand logo for '{b_name}', {s_name} style with {f_style} typography, "
                        f"geometric soundwave crest, centered silhouette on {bg_desc}"
                    )
            elif field == "visual_prompt":
                style_clause = f", {style_name} aesthetic" if style_name and style_name.lower() != "none" else ", Afro-futurist neon studio aesthetic"
                base_subj = topic if topic and topic != "New TuneMavens Release" else f"{goal_label} music campaign artwork"
                suggestion = (
                    f"Editorial {aspect_ratio} cover art for {base_subj}{style_clause}, "
                    f"dramatic rim lighting, analog synth textures, ultra-crisp 8k photography"
                )
            elif field == "calendar_post":
                plat = platforms_list[0] if platforms_list else "instagram"
                title_suggestion = f"{plat.title()} {goal_label}"
                block = _build_social_block_fallback(
                    platform=plat,
                    fmt=str(inputs.get("format") or "feed_post"),
                    topic=topic,
                    goal=goal,
                    tones=tones,
                    caption_length="medium",
                    variations=1,
                    include_hashtags=True,
                    include_timing=False,
                    include_hooks=True,
                    context=context,
                    links=links,
                )
                suggestion = block["caption"]
            elif field == "style_suffix":
                s_name = style_name or "Custom Brand"
                suggestion = (
                    f"{s_name} visual direction, Hasselblad medium format, crisp studio rim lighting, "
                    f"rich color grading, 8k ultra-detailed editorial finish"
                )
            else:
                suggestion = f"{goal_label} — {topic}"

        output = {
            "field": field,
            "suggestion": suggestion,
            "title": title_suggestion or f"{goal_label} Post",
            "font_assessment": font_assessment,
            "blocks": [],
        }
    else:
        output = {
            "text": f"Generated copy for {topic} ({tool_id}).",
            "blocks": [],
        }

    credits_used = 0 if tool_id == "social_field" else 1
    remaining_credits = 0
    user_id = "anonymous"
    if current_user:
        user_id = str(current_user["_id"])
        current_credits = int(current_user.get("credits", 0) or 0)
        if current_credits >= credits_used:
            db.users.update_one({"_id": current_user["_id"]}, {"$inc": {"credits": -credits_used}})
            remaining_credits = current_credits - credits_used
        else:
            remaining_credits = current_credits

    try:
        db.ai_outputs.insert_one(
            {
                "user_id": user_id,
                "tool_id": tool_id,
                "inputs": inputs,
                "output": output,
                "credits_used": credits_used,
                "created_at": time.time(),
            }
        )
    except Exception:
        pass

    return {
        "status": "success",
        "tool_id": tool_id,
        "output": output,
        "credits_used": credits_used,
        "remaining_credits": remaining_credits,
    }


# ── AI Multi-Persona Detection (/api/ai/detect-personas) ────────────────────

PERSONA_CATALOG = {
    "creator": {
        "label": "Creator / Artist",
        "keywords": ["artist", "singer", "rapper", "vocalist", "producer", "beatmaker", "songwriter", "musician", "release", "epk", "album", "single", "band"],
        "reason": "Releases music, produces tracks, or manages an artist EPK & catalog.",
    },
    "dj": {
        "label": "DJ / Curator",
        "keywords": ["dj", "deejay", "turntablist", "selector", "club mix", "promo pool", "crate", "setlist", "remixer", "residency"],
        "reason": "Plays club/festival sets, curates mixes, or accesses DJ promo pools.",
    },
    "label": {
        "label": "Record Label",
        "keywords": ["record label", "label", "imprint", "roster", "a&r", "sign artists", "manage artists", "catalog management", "master rights"],
        "reason": "Manages a multi-artist roster, catalog rights, or label royalty splits.",
    },
    "affiliate": {
        "label": "Affiliate Partner",
        "keywords": ["affiliate", "referral", "refer", "commission", "onboard", "promote creators", "ambassador", "partner link", "earn per signup"],
        "reason": "Refers or onboards creators/labels and earns affiliate commissions.",
    },
    "podcaster": {
        "label": "Podcaster / Show Host",
        "keywords": ["podcast", "podcaster", "show host", "episodes", "rss", "talk show", "audio show"],
        "reason": "Produces podcast episodes, audio shows, or sponsor-backed broadcasts.",
    },
    "supervisor": {
        "label": "Music Supervisor",
        "keywords": ["music supervisor", "supervisor", "sync", "licensing", "film", "tv", "brief", "clearance", "soundtrack", "publisher"],
        "reason": "Sources, clears, or licenses music for film, TV, games, or ads.",
    },
    "media_house": {
        "label": "Media House",
        "keywords": ["media house", "radio", "broadcaster", "tv station", "network", "syndication"],
        "reason": "Operates broadcast, radio, or media network programming.",
    },
    "corporate": {
        "label": "Corporate Brand",
        "keywords": ["corporate", "brand", "sponsor", "sponsorship", "ad campaign", "advertiser", "agency"],
        "reason": "Runs brand sponsorships, ad flights, or commercial campaigns.",
    },
    "vc": {
        "label": "Venture Capital / Investor",
        "keywords": ["vc", "venture", "investor", "syndicate", "fund", "tour capital", "lp", "financier"],
        "reason": "Evaluates or finances tour tranches and music catalog syndicates.",
    },
    "consumer": {
        "label": "Listener / Fan",
        "keywords": ["listener", "fan", "stream", "playlist", "discover music"],
        "reason": "Streams music, builds playlists, and supports favorite artists.",
    },
    "founder": {
        "label": "Founders & SMEs",
        "keywords": ["founder", "startup", "sme", "entrepreneur", "business owner"],
        "reason": "Launches and scales startups, SMEs, and brand operations.",
    },
    "merchant": {
        "label": "Retailers & Merchants",
        "keywords": ["merchant", "retail", "shop", "storefront", "pos terminal", "inventory"],
        "reason": "Operates retail storefronts, POS terminals, and merchant inventory.",
    },
    "agency": {
        "label": "Agencies & Managers",
        "keywords": ["talent agency", "management agency", "client roster", "creative agency"],
        "reason": "Manages multi-client brand, social, and talent operations.",
    },
}

TUNEMAVENS_CREATIVE_ROLES = {
    "creator",
    "podcaster",
    "label",
    "dj",
    "supervisor",
    "media-house",
    "media_house",
    "consumer",
}


class DetectPersonasRequest(BaseModel):
    text: str = ""
    brand_name: str = ""
    biography: str = ""
    current_roles: List[str] = []
    context: str = "onboarding"
    scope: str = "tunemavens"


def _heuristic_detect_personas(
    combined_text: str,
    allowed_roles: Optional[set] = None,
) -> List[Dict[str, Any]]:
    lowered = combined_text.lower()
    matches: List[Dict[str, Any]] = []
    for role_id, meta in PERSONA_CATALOG.items():
        if allowed_roles is not None and role_id not in allowed_roles:
            continue
        if role_id in ("admin", "super_admin"):
            continue
        hit_count = sum(1 for kw in meta["keywords"] if kw in lowered)
        if hit_count > 0:
            matches.append({
                "role": role_id,
                "label": meta["label"],
                "reason": meta["reason"],
                "confidence": min(0.95, 0.65 + 0.1 * hit_count),
            })
    matches.sort(key=lambda m: m["confidence"], reverse=True)
    return matches


@router.post("/api/ai/detect-personas")
async def detect_personas(
    payload: DetectPersonasRequest,
    current_user: Optional[dict] = Depends(get_optional_user),
):
    """Uses AI intelligence (with deterministic fallback) to identify users who operate across multiple personas."""
    from routes.auth_router import normalize_role

    combined = " ".join(
        p.strip() for p in [payload.text, payload.brand_name, payload.biography] if p and p.strip()
    )
    existing = set()
    for r in (payload.current_roles or []):
        existing.add(normalize_role(str(r)))
    if current_user:
        for r in (current_user.get("roles") or [current_user.get("role", "")]):
            if r:
                existing.add(normalize_role(str(r)))

    if not combined:
        return {"ok": True, "detected_roles": [], "suggestions": [], "new_suggestions": []}

    allowed_roles = None if payload.scope == "all" else TUNEMAVENS_CREATIVE_ROLES
    allowed_role_list_str = (
        "creator, dj, label, podcaster, supervisor, media_house, consumer, founder, merchant, agency, corporate, vc, affiliate"
        if payload.scope == "all"
        else "creator, podcaster, label, dj, supervisor, media_house, consumer"
    )

    suggestions: List[Dict[str, Any]] = []
    system_msg = (
        "You are TuneMavens' AI Persona Classifier. Given a user's description, brand name, or bio, "
        "identify ALL matching roles from this exact list: "
        f"{allowed_role_list_str}. "
        "Never return 'admin' or 'super_admin'. Respond ONLY with a JSON array of objects: "
        "[{\"role\": \"<id>\", \"reason\": \"<short 1-sentence reason>\", \"confidence\": 0.85}]."
    )
    user_msg = f"Context: {payload.context}\nCurrent roles: {sorted(existing)}\nProfile text: {combined}"
    llm_raw = await _try_openai_completion(system_msg, user_msg)
    if llm_raw:
        try:
            cleaned = llm_raw.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.strip("`").lstrip("json").strip()
            parsed = json.loads(cleaned)
            if isinstance(parsed, list):
                for item in parsed:
                    rid = normalize_role(str(item.get("role", "")))
                    if (
                        rid in PERSONA_CATALOG
                        and rid not in ("admin", "super_admin")
                        and (allowed_roles is None or rid in allowed_roles)
                    ):
                        suggestions.append({
                            "role": rid,
                            "label": PERSONA_CATALOG[rid]["label"],
                            "reason": str(item.get("reason") or PERSONA_CATALOG[rid]["reason"]),
                            "confidence": float(item.get("confidence") or 0.8),
                        })
        except Exception:
            suggestions = []

    if not suggestions:
        suggestions = _heuristic_detect_personas(combined, allowed_roles=allowed_roles)

    # Deduplicate while preserving order
    seen = set()
    deduped: List[Dict[str, Any]] = []
    for s in suggestions:
        if s["role"] not in seen:
            seen.add(s["role"])
            deduped.append(s)

    new_suggestions = [s for s in deduped if s["role"] not in existing]
    return {
        "ok": True,
        "detected_roles": [s["role"] for s in deduped],
        "suggestions": deduped,
        "new_suggestions": new_suggestions,
    }
