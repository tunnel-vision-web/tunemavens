"""Mother-CMS AI Copywriter & Music Industry Marketing Assistant Router."""
from __future__ import annotations

import json
import os
import urllib.request
from typing import Optional

from fastapi import APIRouter, Depends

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
        "angle": "181+ DSP distribution, interactive EPK web worlds, release splits, tour routing, and direct fan tipping",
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
                "artists": f'Nairobi to global DSPs.<br/><em style="color:{accent}">Instant M-Pesa royalties.</em>',
                "djs": f'East Africa\'s sharpest crates.<br/><em style="color:{accent}">100% cleared club sets.</em>',
                "labels": f'Powering African labels.<br/><em style="color:{accent}">Instant B2C split payouts.</em>',
                "producers": f'Afrobeats &amp; Amapiano stems.<br/><em style="color:{accent}">Cleared for global TV &amp; film.</em>',
            }
        return headlines.get(portal, headlines["artists"])

    if ".badge" in k_lower:
        badges = {
            "global": "TuneMavens Music OS · Zero Monthly Lock-In",
            "artists": "For Independent Artists & Vocalists · 181+ DSPs",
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
