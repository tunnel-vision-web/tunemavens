"""
Phase 9 — Admin SEO Management Module & Public SEO/Sitemap/Robots Engine for TuneMavens.

Provides:
- Global meta defaults, Search Console / Bing verification tags, Schema.org Organization + sameAs
- Per-page SEO overrides, canonicals, Open Graph / Twitter cards, and music-aware JSON-LD structured data
- Dynamic /sitemap.xml (/api/seo/sitemap.xml) and /robots.txt (/api/seo/robots.txt) generators
- Consent-aware tracking & analytics pixel configuration (GA4, GTM, Meta, TikTok, LinkedIn, PostHog, Plausible)
- AI-assisted meta copy generation (/api/admin/seo/ai-suggest)
- Automated full SEO, alt-text, internal link & Core Web Vitals audit scanner (/api/admin/seo/audit)
- In-system post-audit auto-remediation engine (/api/admin/seo/remediate)
"""
from datetime import datetime, timezone
import json
import logging
import os
import re
import uuid
from typing import Any, Dict, List, Optional
from xml.sax.saxutils import escape as xml_escape

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import BaseModel, Field

from config import db
from utils import get_admin_user, log_audit

logger = logging.getLogger(__name__)

router = APIRouter(tags=["seo"])

SCHEMA_TYPES = [
    "WebSite",
    "Organization",
    "SoftwareApplication",
    "Product",
    "MusicGroup",
    "MusicAlbum",
    "MusicEvent",
    "FAQPage",
    "Article",
    "LocalBusiness",
    "BreadcrumbList",
]

DEFAULT_GLOBAL_SEO: Dict[str, Any] = {
    "_id": "global",
    "site_name": "TuneMavens",
    "base_url": "https://tunemavens.com",
    "title_template": "%s | TuneMavens",
    "default_title": "TuneMavens — Music Distribution, EPKs, DJ Promo Pools, Sync & Royalties",
    "default_description": (
        "TuneMavens is the unified music operating system for independent artists, DJs, record labels, and producers — "
        "featuring 181+ DSP distribution, interactive EPKs, DJ promo pools, SyncMavens licensing, and instant M-Pesa/card royalty splits."
    ),
    "default_keywords": (
        "TuneMavens, TuneStream, SyncMavens, Intermaven, music distribution, artist EPK, DJ promo pool, "
        "sync licensing, music royalties, split sheets, Africa music tech, ISRC UPC"
    ),
    "default_og_image": "/heroes/hero_music_1.png",
    "twitter_card": "summary_large_image",
    "twitter_handle": "@tunemavens",
    "locale": "en_US",
    "verification": {
        "google_site_verification": "",
        "bing_site_verification": "",
        "yandex_verification": "",
        "pinterest_verification": "",
    },
    "organization": {
        "name": "TuneMavens",
        "legal_name": "TuneMavens Technologies",
        "url": "https://tunemavens.com",
        "logo": "https://tunemavens.com/tunemavens-logo-white.png",
        "contact_email": "hello@tunemavens.com",
        "contact_phone": "+254 700 000 000",
        "address_locality": "Nairobi",
        "address_country": "KE",
    },
    "social_accounts": {
        "instagram": "https://instagram.com/tunemavens",
        "tiktok": "https://tiktok.com/@tunemavens",
        "x": "https://x.com/tunemavens",
        "linkedin": "https://linkedin.com/company/tunemavens",
        "youtube": "https://youtube.com/@tunemavens",
        "facebook": "https://facebook.com/tunemavens",
        "ecosystem": [
            "https://intermaven.io",
            "https://tunestream.co",
            "https://syncmavens.com",
        ],
    },
    "pixels": {
        "consent_required": True,
        "ga4_id": "",
        "gtm_id": "",
        "meta_pixel_id": "",
        "tiktok_pixel_id": "",
        "linkedin_partner_id": "",
        "posthog_key": "",
        "posthog_host": "https://app.posthog.com",
        "plausible_domain": "",
    },
    "robots": {
        "allow_indexing": True,
        "disallow_paths": ["/dashboard", "/admin", "/api/", "/sso/", "/embed/"],
        "custom_rules": "",
    },
    "performance_targets": {
        "lighthouse_seo": 96,
        "lighthouse_performance": 90,
        "lighthouse_accessibility": 95,
        "lighthouse_best_practices": 95,
        "lcp_ms": 2500,
        "inp_ms": 200,
        "cls": 0.1,
    },
}

DEFAULT_SEO_PAGES: List[Dict[str, Any]] = [
    {
        "_id": "/",
        "path": "/",
        "label": "Homepage",
        "title": "Music Distribution, EPKs, DJ Promo Pools & Sync Licensing",
        "description": "Distribute to 181+ DSPs, launch interactive EPKs, monetize DJ promo pools, and collect instant M-Pesa & global card royalty splits on TuneMavens.",
        "og_title": "TuneMavens — The Unified Music Creator & Label Operating System",
        "og_description": "One login across TuneMavens, TuneStream, SyncMavens & Intermaven. Start free with 150 studio credits.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/",
        "schema_type": "WebSite",
        "sitemap_include": True,
        "sitemap_priority": 1.0,
        "sitemap_changefreq": "daily",
        "noindex": False,
    },
    {
        "_id": "/distribute",
        "path": "/distribute",
        "label": "Music Distribution",
        "title": "Global Music Distribution to 181+ DSPs & TuneStream",
        "description": "Release singles, EPs, and albums to World Standards, Apple Music, Boomplay, Audiomack, TikTok, and TuneStream with automated ISRC/UPC codes and split royalties.",
        "og_title": "TuneMavens Distribution — 181+ DSPs & Instant Split Royalties",
        "og_description": "Keep your masters and distribute worldwide with zero-friction M-Pesa and card royalty payouts.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/distribute",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.9,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/distribution",
        "path": "/distribution",
        "label": "Distribution Overview",
        "title": "DSP Distribution & Release Pipeline Overview",
        "description": "Manage release schedules, pre-save smart links, DSP deliveries, and real-time streaming analytics from one unified label and artist console.",
        "og_title": "TuneMavens Distribution Pipeline — 181+ Global Outlets",
        "og_description": "Deliver lossless audio, artwork, and split sheets to 181+ streaming platforms in minutes.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/distribution",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.85,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/dj-pool",
        "path": "/dj-pool",
        "label": "DJ Promo Pool",
        "title": "Verified DJ Promo Pool & Lossless Club Crate",
        "description": "Access 24-bit WAV/FLAC DJ edits, club promos, clean/dirty versions, and sovereign mix clearances built for DJs, selectors, and promoters.",
        "og_title": "TuneMavens DJ Promo Pool — 24-Bit WAV/FLAC Club Crates",
        "og_description": "Discover cleared club tracks, submit mix reactions, and book gigs with verified promoter tools.",
        "og_image": "/heroes/hero_music_2.png",
        "canonical": "https://tunemavens.com/dj-pool",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.9,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/sync",
        "path": "/sync",
        "label": "Sync Licensing",
        "title": "SyncMavens Film, TV, Ad & Game Music Licensing",
        "description": "Pitch one-stop pre-cleared masters and stems directly to music supervisors, film studios, ad agencies, and game developers on SyncMavens.",
        "og_title": "SyncMavens — One-Stop Music Sync Licensing Marketplace",
        "og_description": "Turn your catalog into high-value TV, film, commercial, and video game sync placements.",
        "og_image": "/heroes/hero_music_3.png",
        "canonical": "https://tunemavens.com/sync",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.9,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/sync-placement",
        "path": "/sync-placement",
        "label": "Sync Placement Briefs",
        "title": "Active Sync Placement Briefs & Stem Vaults",
        "description": "Browse live music supervision briefs, upload cleared instrumentals and stems, and track sync licensing quotes and escrow payouts.",
        "og_title": "TuneMavens Sync Placement — Live Supervision Briefs",
        "og_description": "Connect producers and rights holders directly with global music supervisors.",
        "og_image": "/heroes/hero_music_3.png",
        "canonical": "https://tunemavens.com/sync-placement",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.85,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/events",
        "path": "/events",
        "label": "Live Events & Ticketing",
        "title": "Live Concerts, Festivals & M-Pesa Event Ticketing",
        "description": "Launch concert pages, sell VIP & GA tickets with instant M-Pesa and card checkout, manage guest lists, and track door check-ins.",
        "og_title": "TuneMavens Events — Live Show Ticketing & Tour Routing",
        "og_description": "Sell out shows with zero-hassle M-Pesa & global card ticketing and promoter CRM.",
        "og_image": "/heroes/hero_music_4.png",
        "canonical": "https://tunemavens.com/events",
        "schema_type": "MusicEvent",
        "sitemap_include": True,
        "sitemap_priority": 0.85,
        "sitemap_changefreq": "daily",
        "noindex": False,
    },
    {
        "_id": "/royalties",
        "path": "/royalties",
        "label": "Royalties & Split Cascade",
        "title": "Automated Music Royalties & Split Cascade Ledger",
        "description": "Automate collaborator split sheets, PRO publishing registrations, and transparent royalty statements with instant M-Pesa, bank, and PayPal payouts.",
        "og_title": "TuneMavens Royalties — Automated Split Cascade & Ledger",
        "og_description": "Every collaborator paid automatically and transparently on every stream, sync, and ticket.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/royalties",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.9,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/publishing",
        "path": "/publishing",
        "label": "Music Publishing",
        "title": "Global Music Publishing & PRO Royalty Administration",
        "description": "Register compositions across global performance rights organizations, manage mechanicals, and collect publishing royalties worldwide.",
        "og_title": "TuneMavens Publishing — Global PRO & Mechanical Administration",
        "og_description": "Protect your songwriting equity and collect every mechanical and performance royalty.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/publishing",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.85,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/pricing",
        "path": "/pricing",
        "label": "Pricing & Plans",
        "title": "Transparent Music Plans — Free, Artist, Label & Pro",
        "description": "Compare Free, Artist, and Label plans on TuneMavens. Start free with 150 studio credits and upgrade anytime via M-Pesa, Visa, Mastercard, or PayPal.",
        "og_title": "TuneMavens Pricing — Free, Artist & Label Plans",
        "og_description": "Flexible plans localized in 55+ currencies with instant M-Pesa and global card checkout.",
        "og_image": "/headers/header_pricing.png",
        "canonical": "https://tunemavens.com/pricing",
        "schema_type": "Product",
        "sitemap_include": True,
        "sitemap_priority": 0.9,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/tools",
        "path": "/tools",
        "label": "AI Music & Studio Tools",
        "title": "AI Music Marketing, EPK, Brand Kit & Lyric Tools",
        "description": "Generate artist bios, press releases, sync pitches, lyric hooks, merch briefs, and social campaigns in seconds with TuneMavens AI Studio.",
        "og_title": "TuneMavens AI Studio — Bios, Press Releases & Sync Pitches",
        "og_description": "Create agency-grade music marketing assets powered by AI. Includes 150 free starter credits.",
        "og_image": "/headers/header_tools.png",
        "canonical": "https://tunemavens.com/tools",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.85,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/apps",
        "path": "/apps",
        "label": "Music App Marketplace",
        "title": "Modular Music Apps — EPK, CRM, Distro, Tours & Contracts",
        "description": "Activate modular music business apps on TuneMavens: EPK Builder, Smart CRM, Distribution Tracker, Tour Manager, Contract Builder, and Royalty Ledger.",
        "og_title": "TuneMavens App Marketplace — Modular Music Business Suite",
        "og_description": "Everything artists, DJs, labels, and producers need under one unified music login.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/apps",
        "schema_type": "SoftwareApplication",
        "sitemap_include": True,
        "sitemap_priority": 0.85,
        "sitemap_changefreq": "weekly",
        "noindex": False,
    },
    {
        "_id": "/about",
        "path": "/about",
        "label": "About TuneMavens",
        "title": "About TuneMavens — Empowering Global & African Music Creators",
        "description": "Learn how TuneMavens was built in Nairobi to power independent artists, DJs, labels, and producers with world-class distribution, royalties, and sync.",
        "og_title": "About TuneMavens — Our Story & Music Ecosystem Mission",
        "og_description": "Building sovereign music distribution, publishing, and sync infrastructure for Africa and the world.",
        "og_image": "/headers/header_about.png",
        "canonical": "https://tunemavens.com/about",
        "schema_type": "Organization",
        "sitemap_include": True,
        "sitemap_priority": 0.8,
        "sitemap_changefreq": "monthly",
        "noindex": False,
    },
    {
        "_id": "/help",
        "path": "/help",
        "label": "Help Center & FAQ",
        "title": "Help Center, Distribution Guides & Royalty FAQs",
        "description": "Find answers on DSP distribution timelines, ISRC/UPC codes, split sheets, DJ promo pool clearances, M-Pesa payouts, and SyncMavens licensing.",
        "og_title": "TuneMavens Help Center — Guides & Creator Support",
        "og_description": "Step-by-step guides for releasing music, managing splits, and pitching sync briefs.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/help",
        "schema_type": "FAQPage",
        "sitemap_include": True,
        "sitemap_priority": 0.7,
        "sitemap_changefreq": "monthly",
        "noindex": False,
    },
    {
        "_id": "/terms",
        "path": "/terms",
        "label": "Terms of Service",
        "title": "Terms of Service & Creator Rights Agreement",
        "description": "Read the TuneMavens Terms of Service governing music distribution, digital royalties, AI studio usage, and platform rights.",
        "og_title": "TuneMavens Terms of Service",
        "og_description": "Legal terms and creator rights protections on the TuneMavens platform.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/terms",
        "schema_type": "Article",
        "sitemap_include": True,
        "sitemap_priority": 0.4,
        "sitemap_changefreq": "yearly",
        "noindex": False,
    },
    {
        "_id": "/privacy",
        "path": "/privacy",
        "label": "Privacy Policy",
        "title": "Privacy Policy & Data Protection (GDPR / Kenya DPA)",
        "description": "Review how TuneMavens protects artist, DJ, label, and fan data in compliance with GDPR and the Kenya Data Protection Act.",
        "og_title": "TuneMavens Privacy Policy",
        "og_description": "Transparent privacy, cookie consent, and data protection standards on TuneMavens.",
        "og_image": "/heroes/hero_music_1.png",
        "canonical": "https://tunemavens.com/privacy",
        "schema_type": "Article",
        "sitemap_include": True,
        "sitemap_priority": 0.4,
        "sitemap_changefreq": "yearly",
        "noindex": False,
    },
]


# ============== ISOLATED TUNEMAVENS SEO COLLECTIONS ==============
# TuneMavens shares the MongoDB cluster with Intermaven, so SEO state is isolated
# in dedicated tunemavens_seo_* collections to prevent cross-platform overwrites.

def _col_config():
    return db.tunemavens_seo_config if db is not None else None


def _col_pages():
    return db.tunemavens_seo_pages if db is not None else None


def _col_audits():
    return db.tunemavens_seo_audits if db is not None else None


# ============== SEEDING & SERIALIZATION HELPERS ==============

def seed_default_seo():
    """Idempotently seed global SEO config and default TuneMavens page entries."""
    cfg_col = _col_config()
    pages_col = _col_pages()
    if cfg_col is None or pages_col is None:
        return
    try:
        now = datetime.now(timezone.utc)
        if not cfg_col.find_one({"_id": "global"}):
            cfg_col.insert_one({**DEFAULT_GLOBAL_SEO, "updated_at": now})
        for page in DEFAULT_SEO_PAGES:
            if not pages_col.find_one({"_id": page["_id"]}):
                pages_col.insert_one({**page, "created_at": now, "updated_at": now})
    except Exception as e:
        logger.warning(f"SEO seed skipped: {e}")


def _normalize_path(path: str) -> str:
    p = (path or "/").strip()
    if not p.startswith("/"):
        p = "/" + p
    if len(p) > 1 and p.endswith("/"):
        p = p.rstrip("/")
    return p


def _get_global_config() -> Dict[str, Any]:
    cfg_col = _col_config()
    if cfg_col is None:
        return {**DEFAULT_GLOBAL_SEO}
    doc = cfg_col.find_one({"_id": "global"})
    if not doc:
        seed_default_seo()
        doc = cfg_col.find_one({"_id": "global"}) or {**DEFAULT_GLOBAL_SEO}
    merged = {**DEFAULT_GLOBAL_SEO, **doc}
    for sub_key in ("verification", "organization", "social_accounts", "pixels", "robots", "performance_targets"):
        merged[sub_key] = {**DEFAULT_GLOBAL_SEO.get(sub_key, {}), **(doc.get(sub_key) or {})}
    if isinstance(merged.get("updated_at"), datetime):
        merged["updated_at"] = merged["updated_at"].isoformat()
    return merged


def _serialize_page(doc: Dict[str, Any]) -> Dict[str, Any]:
    out = {**doc}
    out["path"] = out.get("path") or str(out.get("_id", "/"))
    out["_id"] = str(out.get("_id", out["path"]))
    for k in ("created_at", "updated_at"):
        if isinstance(out.get(k), datetime):
            out[k] = out[k].isoformat()
    return out


def _get_all_pages() -> List[Dict[str, Any]]:
    pages_col = _col_pages()
    if pages_col is None:
        return [{**p} for p in DEFAULT_SEO_PAGES]
    docs = list(pages_col.find({}).sort("sitemap_priority", -1))
    if not docs:
        seed_default_seo()
        docs = list(pages_col.find({}).sort("sitemap_priority", -1))
    return [_serialize_page(d) for d in docs]


def build_json_ld_graph(cfg: Dict[str, Any], page: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Construct a rich Schema.org @graph combining Organization (with sameAs), BreadcrumbList, and page schema."""
    base_url = (cfg.get("base_url") or "https://tunemavens.com").rstrip("/")
    org_cfg = cfg.get("organization") or {}
    socials = cfg.get("social_accounts") or {}

    same_as: List[str] = []
    for k in ("instagram", "tiktok", "x", "linkedin", "youtube", "facebook"):
        val = (socials.get(k) or "").strip()
        if val:
            same_as.append(val)
    for eco_url in socials.get("ecosystem") or []:
        if eco_url and eco_url.strip() and eco_url.strip() not in same_as:
            same_as.append(eco_url.strip())

    org_node: Dict[str, Any] = {
        "@type": "Organization",
        "@id": f"{base_url}/#organization",
        "name": org_cfg.get("name") or cfg.get("site_name") or "TuneMavens",
        "legalName": org_cfg.get("legal_name") or "TuneMavens Technologies",
        "url": org_cfg.get("url") or base_url,
        "logo": org_cfg.get("logo") or cfg.get("default_og_image") or f"{base_url}/tunemavens-logo-white.png",
        "sameAs": same_as,
    }
    if org_cfg.get("contact_email") or org_cfg.get("contact_phone"):
        org_node["contactPoint"] = {
            "@type": "ContactPoint",
            "contactType": "customer support",
            "email": org_cfg.get("contact_email") or "hello@tunemavens.com",
            "telephone": org_cfg.get("contact_phone") or "+254 700 000 000",
        }

    graph: List[Dict[str, Any]] = [org_node]

    if page:
        path = _normalize_path(page.get("path") or "/")
        page_url = page.get("canonical") or (f"{base_url}/" if path == "/" else f"{base_url}{path}")
        schema_type = page.get("schema_type") or "WebSite"
        title = page.get("title") or cfg.get("default_title") or "TuneMavens"
        desc = page.get("description") or cfg.get("default_description") or ""

        if path != "/":
            graph.append({
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{base_url}/"},
                    {"@type": "ListItem", "position": 2, "name": page.get("label") or title, "item": page_url},
                ],
            })

        if page.get("schema_json") and isinstance(page["schema_json"], dict):
            graph.append(page["schema_json"])
        elif schema_type == "WebSite":
            graph.append({
                "@type": "WebSite",
                "@id": f"{base_url}/#website",
                "url": base_url,
                "name": cfg.get("site_name") or "TuneMavens",
                "description": desc,
                "publisher": {"@id": f"{base_url}/#organization"},
            })
        elif schema_type == "SoftwareApplication":
            graph.append({
                "@type": "SoftwareApplication",
                "name": f"{page.get('label') or title} — TuneMavens",
                "applicationCategory": "MultimediaApplication",
                "operatingSystem": "Web",
                "url": page_url,
                "description": desc,
                "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
                "publisher": {"@id": f"{base_url}/#organization"},
            })
        elif schema_type == "Product":
            graph.append({
                "@type": "Product",
                "name": title,
                "description": desc,
                "brand": {"@id": f"{base_url}/#organization"},
                "offers": {
                    "@type": "AggregateOffer",
                    "lowPrice": "0",
                    "highPrice": "49",
                    "priceCurrency": "USD",
                    "offerCount": "3",
                },
            })
        elif schema_type == "MusicGroup":
            graph.append({
                "@type": "MusicGroup",
                "name": page.get("label") or title,
                "url": page_url,
                "description": desc,
            })
        elif schema_type == "MusicAlbum":
            graph.append({
                "@type": "MusicAlbum",
                "name": title,
                "url": page_url,
                "description": desc,
            })
        elif schema_type == "MusicEvent":
            graph.append({
                "@type": "MusicEvent",
                "name": title,
                "url": page_url,
                "description": desc,
                "organizer": {"@id": f"{base_url}/#organization"},
            })
        elif schema_type == "FAQPage":
            graph.append({
                "@type": "FAQPage",
                "name": title,
                "url": page_url,
                "description": desc,
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": "How does TuneMavens music distribution & royalty splitting work?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "TuneMavens distributes your releases to 181+ DSPs including World Standards, Apple Music, Boomplay, and TuneStream, and automatically routes Split Cascade payouts via M-Pesa, bank, or card.",
                        },
                    },
                    {
                        "@type": "Question",
                        "name": "Which payment methods are supported?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "TuneMavens supports M-Pesa instant mobile money, Visa, Mastercard, Pesapal, Stripe, and PayPal across 55+ currencies.",
                        },
                    },
                ],
            })
        elif schema_type == "Article":
            graph.append({
                "@type": "Article",
                "headline": title,
                "description": desc,
                "url": page_url,
                "image": page.get("og_image") or cfg.get("default_og_image"),
                "publisher": {"@id": f"{base_url}/#organization"},
            })
        elif schema_type == "LocalBusiness":
            graph.append({
                "@type": "LocalBusiness",
                "name": org_cfg.get("name") or "TuneMavens",
                "url": page_url,
                "telephone": org_cfg.get("contact_phone") or "+254 700 000 000",
                "address": {
                    "@type": "PostalAddress",
                    "addressLocality": org_cfg.get("address_locality") or "Nairobi",
                    "addressCountry": org_cfg.get("address_country") or "KE",
                },
            })

    return {"@context": "https://schema.org", "@graph": graph}


# ============== PYDANTIC MODELS ==============

class SeoGlobalUpdate(BaseModel):
    site_name: Optional[str] = None
    base_url: Optional[str] = None
    title_template: Optional[str] = None
    default_title: Optional[str] = None
    default_description: Optional[str] = None
    default_keywords: Optional[str] = None
    default_og_image: Optional[str] = None
    twitter_card: Optional[str] = None
    twitter_handle: Optional[str] = None
    locale: Optional[str] = None
    verification: Optional[Dict[str, str]] = None
    organization: Optional[Dict[str, Any]] = None
    social_accounts: Optional[Dict[str, Any]] = None
    pixels: Optional[Dict[str, Any]] = None
    robots: Optional[Dict[str, Any]] = None
    performance_targets: Optional[Dict[str, Any]] = None


class SeoPageUpsert(BaseModel):
    model_config = {"protected_namespaces": ()}
    path: str
    label: Optional[str] = ""
    title: str
    description: str
    og_title: Optional[str] = ""
    og_description: Optional[str] = ""
    og_image: Optional[str] = ""
    canonical: Optional[str] = ""
    schema_type: Optional[str] = "WebSite"
    schema_json: Optional[Dict[str, Any]] = None
    sitemap_include: bool = True
    sitemap_priority: float = Field(default=0.7, ge=0.0, le=1.0)
    sitemap_changefreq: str = "weekly"
    noindex: bool = False


class SeoAiSuggestRequest(BaseModel):
    path: str = "/"
    label: Optional[str] = ""
    current_title: Optional[str] = ""
    current_description: Optional[str] = ""
    focus_keywords: Optional[str] = ""
    portal: Optional[str] = "artists"


# ============== PUBLIC SEO, SITEMAP & ROBOTS ENDPOINTS ==============

@router.get("/api/seo/public")
async def get_public_seo_bundle():
    """Returns global SEO config, Organization JSON-LD, pixels, and per-page overrides for instant client resolution."""
    cfg = _get_global_config()
    pages = _get_all_pages()
    pages_by_path = {p["path"]: p for p in pages}
    return {
        "global": cfg,
        "pages": pages_by_path,
        "organization_json_ld": build_json_ld_graph(cfg, pages_by_path.get("/")),
    }


@router.get("/api/seo/resolve")
async def resolve_page_seo(path: str = Query("/")):
    cfg = _get_global_config()
    norm = _normalize_path(path)
    page = None
    pages_col = _col_pages()
    if pages_col is not None:
        doc = pages_col.find_one({"_id": norm})
        if doc:
            page = _serialize_page(doc)
    if not page:
        page = next((p for p in DEFAULT_SEO_PAGES if p["path"] == norm), None)

    base_url = (cfg.get("base_url") or "https://tunemavens.com").rstrip("/")
    tpl = cfg.get("title_template") or "%s | TuneMavens"
    raw_title = (page or {}).get("title") or cfg.get("default_title") or "TuneMavens"
    formatted_title = tpl.replace("%s", raw_title) if "%s" in tpl and raw_title != cfg.get("default_title") else raw_title
    desc = (page or {}).get("description") or cfg.get("default_description") or ""
    canonical = (page or {}).get("canonical") or (f"{base_url}/" if norm == "/" else f"{base_url}{norm}")

    return {
        "path": norm,
        "title": formatted_title,
        "raw_title": raw_title,
        "description": desc,
        "canonical": canonical,
        "og_title": (page or {}).get("og_title") or formatted_title,
        "og_description": (page or {}).get("og_description") or desc,
        "og_image": (page or {}).get("og_image") or cfg.get("default_og_image"),
        "twitter_card": cfg.get("twitter_card", "summary_large_image"),
        "twitter_handle": cfg.get("twitter_handle", "@tunemavens"),
        "noindex": bool((page or {}).get("noindex", False)),
        "json_ld": build_json_ld_graph(cfg, page),
    }


def _render_sitemap_xml() -> str:
    cfg = _get_global_config()
    base_url = (cfg.get("base_url") or "https://tunemavens.com").rstrip("/")
    pages = _get_all_pages()
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    urls_xml: List[str] = []
    seen_locs = set()

    def _add_url(loc: str, lastmod: str = today, freq: str = "weekly", prio: str = "0.7"):
        if loc in seen_locs:
            return
        seen_locs.add(loc)
        urls_xml.append(
            f"  <url>\n"
            f"    <loc>{xml_escape(loc)}</loc>\n"
            f"    <lastmod>{xml_escape(lastmod)}</lastmod>\n"
            f"    <changefreq>{xml_escape(freq)}</changefreq>\n"
            f"    <priority>{prio}</priority>\n"
            f"  </url>"
        )

    for p in pages:
        if not p.get("sitemap_include", True) or p.get("noindex", False):
            continue
        path = _normalize_path(p.get("path") or "/")
        loc = p.get("canonical") or (f"{base_url}/" if path == "/" else f"{base_url}{path}")
        lastmod_raw = str(p.get("updated_at") or today)[:10]
        freq = p.get("sitemap_changefreq") or "weekly"
        prio = f"{float(p.get('sitemap_priority', 0.7)):.1f}"
        _add_url(loc, lastmod_raw, freq, prio)

    if db is not None:
        # Public published EPKs
        try:
            for epk in db.epks.find({"published": True}, {"username": 1, "updated_at": 1}).limit(500):
                uname = (epk.get("username") or "").strip()
                if uname:
                    lm = epk["updated_at"].strftime("%Y-%m-%d") if isinstance(epk.get("updated_at"), datetime) else today
                    _add_url(f"{base_url}/epk/{uname}", lm, "weekly", "0.7")
        except Exception:
            pass

        # Public creator profiles
        try:
            for c in db.users.find(
                {"role": {"$in": ["creator", "artist", "dj", "label", "producer"]}, "public_listing": {"$ne": False}},
                {"username": 1, "updated_at": 1},
            ).limit(250):
                uname = (c.get("username") or "").strip()
                if uname:
                    lm = c["updated_at"].strftime("%Y-%m-%d") if isinstance(c.get("updated_at"), datetime) else today
                    _add_url(f"{base_url}/epk/{uname}", lm, "weekly", "0.6")
        except Exception:
            pass

        # Public events
        try:
            for ev in db.events.find({}, {"_id": 1, "updated_at": 1}).limit(150):
                lm = ev["updated_at"].strftime("%Y-%m-%d") if isinstance(ev.get("updated_at"), datetime) else today
                _add_url(f"{base_url}/events/{str(ev['_id'])}", lm, "weekly", "0.7")
        except Exception:
            pass

        # Public releases / tracks
        try:
            for tr in db.tracks.find({"public_streaming": True}, {"_id": 1, "updated_at": 1}).limit(250):
                lm = tr["updated_at"].strftime("%Y-%m-%d") if isinstance(tr.get("updated_at"), datetime) else today
                _add_url(f"{base_url}/track/{str(tr['_id'])}", lm, "monthly", "0.6")
        except Exception:
            pass

    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls_xml)
        + "\n</urlset>\n"
    )


def _render_robots_txt() -> str:
    cfg = _get_global_config()
    base_url = (cfg.get("base_url") or "https://tunemavens.com").rstrip("/")
    robots = cfg.get("robots") or {}
    lines = ["User-agent: *"]
    if not robots.get("allow_indexing", True):
        lines.append("Disallow: /")
    else:
        lines.append("Allow: /")
        for dis in robots.get("disallow_paths") or []:
            if dis and str(dis).strip():
                lines.append(f"Disallow: {str(dis).strip()}")
    custom = (robots.get("custom_rules") or "").strip()
    if custom:
        lines.append("")
        lines.append(custom)
    lines.append("")
    lines.append(f"Sitemap: {base_url}/sitemap.xml")
    return "\n".join(lines) + "\n"


@router.get("/sitemap.xml")
@router.get("/api/seo/sitemap.xml")
async def get_sitemap_xml():
    return Response(content=_render_sitemap_xml(), media_type="application/xml")


@router.get("/robots.txt")
@router.get("/api/seo/robots.txt")
async def get_robots_txt():
    return Response(content=_render_robots_txt(), media_type="text/plain")


# ============== ADMIN SEO CONTROL CENTER ENDPOINTS ==============

@router.get("/api/admin/seo/config")
async def admin_get_seo_config(admin: dict = Depends(get_admin_user)):
    return {
        "config": _get_global_config(),
        "schema_types": SCHEMA_TYPES,
        "robots_preview": _render_robots_txt(),
        "sitemap_url_count": len([p for p in _get_all_pages() if p.get("sitemap_include", True) and not p.get("noindex")]),
    }


@router.put("/api/admin/seo/config")
async def admin_update_seo_config(data: SeoGlobalUpdate, admin: dict = Depends(get_admin_user)):
    cfg_col = _col_config()
    if cfg_col is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    existing = _get_global_config()
    payload = {k: v for k, v in data.model_dump().items() if v is not None}
    for nested in ("verification", "organization", "social_accounts", "pixels", "robots", "performance_targets"):
        if nested in payload and isinstance(payload[nested], dict):
            payload[nested] = {**(existing.get(nested) or {}), **payload[nested]}
    payload["updated_at"] = datetime.now(timezone.utc)
    payload["updated_by"] = str(admin["_id"])

    cfg_col.update_one({"_id": "global"}, {"$set": payload}, upsert=True)
    admin_name = f"{admin.get('first_name', '')} {admin.get('last_name', '')}".strip()
    log_audit(admin["_id"], admin_name, "seo_config_update", details={"updated_fields": list(payload.keys())})
    return {"success": True, "config": _get_global_config(), "robots_preview": _render_robots_txt()}


@router.get("/api/admin/seo/pages")
async def admin_list_seo_pages(admin: dict = Depends(get_admin_user)):
    pages = _get_all_pages()
    return {"pages": pages, "total": len(pages), "schema_types": SCHEMA_TYPES}


@router.put("/api/admin/seo/pages")
async def admin_upsert_seo_page(body: SeoPageUpsert, admin: dict = Depends(get_admin_user)):
    pages_col = _col_pages()
    if pages_col is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    norm = _normalize_path(body.path)
    cfg = _get_global_config()
    base_url = (cfg.get("base_url") or "https://tunemavens.com").rstrip("/")
    now = datetime.now(timezone.utc)

    doc_update = {
        "path": norm,
        "label": body.label or norm,
        "title": body.title.strip(),
        "description": body.description.strip(),
        "og_title": (body.og_title or body.title).strip(),
        "og_description": (body.og_description or body.description).strip(),
        "og_image": (body.og_image or cfg.get("default_og_image") or "").strip(),
        "canonical": (body.canonical or (f"{base_url}/" if norm == "/" else f"{base_url}{norm}")).strip(),
        "schema_type": body.schema_type if body.schema_type in SCHEMA_TYPES else "WebSite",
        "schema_json": body.schema_json,
        "sitemap_include": body.sitemap_include,
        "sitemap_priority": round(float(body.sitemap_priority), 2),
        "sitemap_changefreq": body.sitemap_changefreq or "weekly",
        "noindex": body.noindex,
        "updated_at": now,
        "updated_by": str(admin["_id"]),
    }
    pages_col.update_one(
        {"_id": norm},
        {"$set": doc_update, "$setOnInsert": {"created_at": now}},
        upsert=True,
    )
    saved = pages_col.find_one({"_id": norm})
    admin_name = f"{admin.get('first_name', '')} {admin.get('last_name', '')}".strip()
    log_audit(admin["_id"], admin_name, "seo_page_upsert", details={"path": norm, "title": body.title})
    return {"success": True, "page": _serialize_page(saved)}


@router.delete("/api/admin/seo/pages")
async def admin_delete_seo_page(path: str = Query(...), admin: dict = Depends(get_admin_user)):
    pages_col = _col_pages()
    if pages_col is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    norm = _normalize_path(path)
    if norm == "/":
        raise HTTPException(status_code=400, detail="Cannot delete root homepage SEO entry")
    res = pages_col.delete_one({"_id": norm})
    admin_name = f"{admin.get('first_name', '')} {admin.get('last_name', '')}".strip()
    log_audit(admin["_id"], admin_name, "seo_page_delete", details={"path": norm})
    return {"deleted": res.deleted_count > 0, "path": norm}


@router.post("/api/admin/seo/ai-suggest")
async def admin_seo_ai_suggest(req: SeoAiSuggestRequest, admin: dict = Depends(get_admin_user)):
    """AI-assisted SEO title, meta description, Open Graph copy & Schema type recommender."""
    norm = _normalize_path(req.path)
    page_label = req.label or norm.strip("/").replace("-", " ").title() or "Homepage"
    kw = (req.focus_keywords or "").strip()

    fallback_title = (
        f"{page_label} — Music Distribution, EPKs & Royalties"[:58]
        if norm != "/"
        else "Music Distribution, EPKs, DJ Promo Pools & Sync Licensing"
    )
    fallback_desc = (
        f"Discover {page_label} on TuneMavens. Distribute to 181+ DSPs, manage split royalties, and scale with "
        f"M-Pesa & global card payouts. Start free with 150 credits."
    )[:158]

    system_msg = (
        "You are an elite Technical SEO Strategist for TuneMavens (music ecosystem). "
        "Return ONLY valid JSON with keys: title (45-60 chars, no trailing '| Brand'), "
        "description (135-158 chars, compelling CTA), og_title, og_description, keywords (comma-separated), "
        "and schema_type (one of WebSite, Organization, SoftwareApplication, Product, MusicGroup, MusicAlbum, MusicEvent, FAQPage, Article, LocalBusiness)."
    )
    prompt = (
        f"Route Path: {norm}\n"
        f"Page Name: {page_label}\n"
        f"Target Portal: {req.portal}\n"
        f"Focus Keywords: {kw or 'TuneMavens, music distribution, artist EPK, DJ promo pool, sync licensing, royalties'}\n"
        f"Current Title: {req.current_title or '(none)'}\n"
        f"Current Description: {req.current_description or '(none)'}\n\n"
        "Generate optimized SEO metadata JSON now:"
    )

    try:
        from routes.ai import _try_openai_completion
        raw = await _try_openai_completion(system_msg, prompt)
        if not raw:
            raise ValueError("No LLM response")
        cleaned = re.sub(r"^```(?:json)?|```$", "", raw.strip(), flags=re.MULTILINE).strip()
        parsed = json.loads(cleaned)
        return {
            "success": True,
            "suggestion": {
                "title": (parsed.get("title") or fallback_title)[:65],
                "description": (parsed.get("description") or fallback_desc)[:165],
                "og_title": (parsed.get("og_title") or parsed.get("title") or fallback_title)[:70],
                "og_description": (parsed.get("og_description") or parsed.get("description") or fallback_desc)[:180],
                "keywords": parsed.get("keywords") or kw or "TuneMavens, music distribution, EPK, DJ pool, SyncMavens",
                "schema_type": parsed.get("schema_type") if parsed.get("schema_type") in SCHEMA_TYPES else "SoftwareApplication",
            },
            "source": "ai",
        }
    except Exception:
        default_schema = "SoftwareApplication"
        if norm == "/events":
            default_schema = "MusicEvent"
        elif norm == "/pricing":
            default_schema = "Product"
        elif norm == "/about":
            default_schema = "Organization"
        elif norm == "/help":
            default_schema = "FAQPage"
        elif norm in ("/terms", "/privacy"):
            default_schema = "Article"
        elif norm == "/":
            default_schema = "WebSite"

        return {
            "success": True,
            "suggestion": {
                "title": fallback_title,
                "description": fallback_desc,
                "og_title": f"{fallback_title} | TuneMavens",
                "og_description": fallback_desc,
                "keywords": kw or f"TuneMavens, {page_label}, music distribution, EPK, SyncMavens, TuneStream",
                "schema_type": default_schema,
            },
            "source": "smart_template",
        }


# ============== AUTOMATED FULL SEO, ALT-TEXT & LINK AUDIT PASS ==============

def _resolve_frontend_src_dir() -> tuple[str, str]:
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    portal_src = os.path.join(repo_root, "apps", "portal", "src")
    if os.path.isdir(portal_src):
        return repo_root, portal_src
    fallback_src = os.path.join(repo_root, "frontend", "src")
    return repo_root, fallback_src


def _scan_frontend_source_health(known_paths: set) -> Dict[str, Any]:
    """Scans frontend JSX files (apps/portal/src) for missing image alt attributes and broken internal links."""
    repo_root, src_dir = _resolve_frontend_src_dir()
    missing_alts: List[Dict[str, Any]] = []
    total_imgs = 0
    broken_links: List[Dict[str, Any]] = []
    total_links = 0

    valid_prefixes = (
        "/dashboard", "/admin", "/auth", "/login", "/register", "/verify-email", "/set-password",
        "/epk", "/artist/", "/track/", "/events/", "/embed/", "/sso/", "/article/",
        "/help/", "/forum/", "/for", "/perfect-for", "/persona/",
        "/cookies", "/refund", "/distro", "/pos", "/musicbio", "/syncpitch",
        "/community", "/blog", "/support", "/tours", "/tour-capital", "/vc", "/podcasts", "/affiliates",
        "/inbox", "/native-apps", "/native", "/mobile", "/app", "/stream", "/tunestream/",
        "/concerts", "/explore", "/reachout/", "/wall-of-fame/",
        "/images/", "/icons/", "/uploads/", "/headers/", "/heroes/", "/downloads/", "/docs/", "/legal",
    )

    if not os.path.isdir(src_dir):
        return {
            "scanned_files": 0,
            "total_images": 0,
            "images_with_alt": 0,
            "missing_alt_items": [],
            "total_internal_links": 0,
            "broken_link_items": [],
        }

    scanned_files = 0
    img_pattern = re.compile(r"<img\b([^>]*?)/?>", re.DOTALL)
    link_pattern = re.compile(r"""(?:to|href)\s*=\s*["'](/[^"'#?\s]*)["']""")

    for root, _, files in os.walk(src_dir):
        for fname in files:
            if not fname.endswith((".js", ".jsx")):
                continue
            scanned_files += 1
            fpath = os.path.join(root, fname)
            rel_file = os.path.relpath(fpath, repo_root).replace("\\", "/")
            try:
                with open(fpath, "r", encoding="utf-8", errors="ignore") as f:
                    text = f.read()
            except Exception:
                continue

            for m in img_pattern.finditer(text):
                total_imgs += 1
                attrs = m.group(1) or ""
                if not re.search(r"\balt\s*=", attrs):
                    line_no = text.count("\n", 0, m.start()) + 1
                    missing_alts.append({"file": rel_file, "line": line_no})

            for lm in link_pattern.finditer(text):
                target = _normalize_path(lm.group(1))
                total_links += 1
                if target in known_paths or any(target.startswith(pref) for pref in valid_prefixes):
                    continue
                line_no = text.count("\n", 0, lm.start()) + 1
                broken_links.append({"file": rel_file, "line": line_no, "target": target})

    return {
        "scanned_files": scanned_files,
        "total_images": total_imgs,
        "images_with_alt": max(0, total_imgs - len(missing_alts)),
        "missing_alt_items": missing_alts[:25],
        "total_internal_links": total_links,
        "broken_link_items": broken_links[:25],
    }


@router.get("/api/admin/seo/audits")
async def admin_list_seo_audits(admin: dict = Depends(get_admin_user)):
    audits_col = _col_audits()
    if audits_col is None:
        return {"audits": []}
    runs = []
    for r in audits_col.find({}).sort("created_at", -1).limit(15):
        r["id"] = str(r.pop("_id"))
        if isinstance(r.get("created_at"), datetime):
            r["created_at"] = r["created_at"].isoformat()
        runs.append(r)
    return {"audits": runs}


@router.post("/api/admin/seo/audit")
async def admin_run_seo_audit(admin: dict = Depends(get_admin_user)):
    """Executes the Phase 9 comprehensive SEO, Structured Data, Alt-Text, Link & CWV Audit Pass."""
    cfg = _get_global_config()
    pages = _get_all_pages()
    known_paths = {p["path"] for p in pages}

    checks: List[Dict[str, Any]] = []
    page_findings: List[Dict[str, Any]] = []

    robots_allow = bool((cfg.get("robots") or {}).get("allow_indexing", True))
    checks.append({
        "check_id": "robots_indexing",
        "category": "Crawlability & Indexing",
        "title": "Robots.txt allows search engine indexing",
        "status": "pass" if robots_allow else "fail",
        "detail": "Allow: / active with /sitemap.xml directive" if robots_allow else "Global Disallow: / is blocking crawlers!",
        "fix_mode": "auto",
        "fix_label": "Enable Indexing",
    })

    sitemap_xml = _render_sitemap_xml()
    sitemap_count = sitemap_xml.count("<url>")
    checks.append({
        "check_id": "sitemap_xml",
        "category": "Crawlability & Indexing",
        "title": "Dynamic XML Sitemap generator (/sitemap.xml)",
        "status": "pass" if sitemap_count >= 10 else "warn",
        "detail": f"{sitemap_count} indexable URLs active in /sitemap.xml",
        "fix_mode": "auto",
        "fix_label": "Seed Missing Routes",
    })

    verif = cfg.get("verification") or {}
    has_gsc = bool((verif.get("google_site_verification") or "").strip())
    has_bing = bool((verif.get("bing_site_verification") or "").strip())
    checks.append({
        "check_id": "webmaster_verification",
        "category": "Webmaster Verification",
        "title": "Google Search Console & Bing Webmaster tags",
        "status": "pass" if (has_gsc and has_bing) else "warn",
        "detail": (
            f"GSC: {'Configured' if has_gsc else 'Pending token'} · Bing: {'Configured' if has_bing else 'Pending token'}"
        ),
        "fix_mode": "modal_verification",
        "fix_label": "Configure Tokens",
    })

    socials = cfg.get("social_accounts") or {}
    active_socials = [k for k in ("instagram", "tiktok", "x", "linkedin", "youtube", "facebook") if (socials.get(k) or "").strip()]
    checks.append({
        "check_id": "social_sameas",
        "category": "Schema.org & Brand Graph",
        "title": "Organization JSON-LD + sameAs social graph",
        "status": "pass" if len(active_socials) >= 4 else "warn",
        "detail": f"{len(active_socials)}/6 social profiles + {len(socials.get('ecosystem') or [])} ecosystem domains linked in sameAs",
        "fix_mode": "auto",
        "fix_label": "Restore Social Graph",
        "nav_tab": "schema",
    })

    pixels = cfg.get("pixels") or {}
    consent_on = bool(pixels.get("consent_required", True))
    active_pixels = [k for k in ("ga4_id", "gtm_id", "meta_pixel_id", "tiktok_pixel_id", "linkedin_partner_id", "posthog_key", "plausible_domain") if (pixels.get(k) or "").strip()]
    checks.append({
        "check_id": "consent_gate",
        "category": "Analytics & Privacy",
        "title": "Consent-aware pixel manager",
        "status": "pass" if consent_on else "warn",
        "detail": f"Consent gate: {'Enabled (GDPR/DPA safe)' if consent_on else 'Disabled'} · {len(active_pixels)} tracking ID(s) configured",
        "fix_mode": "auto",
        "fix_label": "Enable Consent Gate",
        "nav_tab": "pixels",
    })

    seen_titles: Dict[str, str] = {}
    seen_descs: Dict[str, str] = {}
    healthy_pages = 0

    for p in pages:
        issues: List[str] = []
        t = (p.get("title") or "").strip()
        d = (p.get("description") or "").strip()
        path = p.get("path") or "/"

        if not t:
            issues.append("Missing page title")
        elif len(t) < 20:
            issues.append(f"Title too short ({len(t)} chars; aim for 35–60)")
        elif len(t) > 70:
            issues.append(f"Title may truncate in SERPs ({len(t)} chars; aim for <= 65)")

        if not d:
            issues.append("Missing meta description")
        elif len(d) < 90:
            issues.append(f"Meta description short ({len(d)} chars; aim for 120–160)")
        elif len(d) > 175:
            issues.append(f"Meta description long ({len(d)} chars; aim for <= 165)")

        if t and t.lower() in seen_titles:
            issues.append(f"Duplicate title with {seen_titles[t.lower()]}")
        elif t:
            seen_titles[t.lower()] = path

        if d and d.lower() in seen_descs:
            issues.append(f"Duplicate description with {seen_descs[d.lower()]}")
        elif d:
            seen_descs[d.lower()] = path

        if not (p.get("og_image") or cfg.get("default_og_image")):
            issues.append("Missing Open Graph image")
        if not p.get("canonical"):
            issues.append("Missing explicit canonical URL")

        if not issues:
            healthy_pages += 1
        page_findings.append({
            "path": path,
            "label": p.get("label") or path,
            "schema_type": p.get("schema_type") or "WebSite",
            "title_len": len(t),
            "desc_len": len(d),
            "status": "pass" if not issues else "warn",
            "issues": issues,
        })

    checks.append({
        "check_id": "on_page_meta",
        "category": "On-Page Meta & Canonicals",
        "title": "Per-route titles, descriptions, canonicals & JSON-LD",
        "status": "pass" if healthy_pages == len(pages) else "warn",
        "detail": f"{healthy_pages}/{len(pages)} registered routes pass all title, description, canonical & OG checks",
        "fix_mode": "auto",
        "fix_label": "Auto-Fix Route Meta",
        "nav_tab": "pages",
    })

    source_scan = _scan_frontend_source_health(known_paths)
    missing_alt_count = len(source_scan["missing_alt_items"])
    broken_link_count = len(source_scan["broken_link_items"])

    checks.append({
        "check_id": "image_alt_text",
        "category": "Accessibility & Image SEO",
        "title": "Image alt-text coverage across UI components",
        "status": "pass" if missing_alt_count == 0 else "warn",
        "detail": (
            f"{source_scan['images_with_alt']}/{source_scan['total_images']} <img> elements include alt attributes"
            if source_scan["total_images"]
            else "No missing alt attributes detected"
        ),
        "fix_mode": "auto",
        "fix_label": "Auto-Tag Missing Alt",
    })

    checks.append({
        "check_id": "internal_links",
        "category": "Internal Link Integrity",
        "title": "Internal route link verification",
        "status": "pass" if broken_link_count == 0 else "warn",
        "detail": (
            f"{source_scan['total_internal_links']} internal links verified, {broken_link_count} unmapped link(s)"
        ),
        "fix_mode": "auto",
        "fix_label": "Register Unmapped Routes",
    })

    meta_score = round((healthy_pages / max(1, len(pages))) * 100)
    crawl_score = 100 if (robots_allow and sitemap_count >= 10) else (60 if robots_allow else 20)
    schema_score = min(100, 60 + len(active_socials) * 7)
    alt_score = (
        round((source_scan["images_with_alt"] / source_scan["total_images"]) * 100)
        if source_scan["total_images"] > 0
        else 100
    )
    link_score = max(0, 100 - broken_link_count * 10)
    overall_score = round(meta_score * 0.35 + crawl_score * 0.25 + schema_score * 0.15 + alt_score * 0.15 + link_score * 0.10)

    report = {
        "run_id": str(uuid.uuid4()),
        "created_at": datetime.now(timezone.utc),
        "created_by": str(admin["_id"]),
        "overall_score": overall_score,
        "category_scores": {
            "on_page_meta": meta_score,
            "crawlability": crawl_score,
            "structured_data": schema_score,
            "image_alt_text": alt_score,
            "internal_links": link_score,
        },
        "checks": checks,
        "page_findings": page_findings,
        "source_scan": source_scan,
        "cwv_targets": cfg.get("performance_targets") or DEFAULT_GLOBAL_SEO["performance_targets"],
        "summary": (
            f"SEO Health Score: {overall_score}/100 — {healthy_pages}/{len(pages)} routes fully optimized, "
            f"{sitemap_count} URLs in sitemap.xml, {source_scan['images_with_alt']}/{source_scan['total_images']} images with alt text."
        ),
    }

    audits_col = _col_audits()
    if audits_col is not None:
        ins = audits_col.insert_one({**report})
        report["id"] = str(ins.inserted_id)
        report.pop("_id", None)
    report["created_at"] = report["created_at"].isoformat()

    admin_name = f"{admin.get('first_name', '')} {admin.get('last_name', '')}".strip()
    log_audit(admin["_id"], admin_name, "seo_audit_run", details={"overall_score": overall_score})
    return report


# ============== IN-SYSTEM POST-AUDIT REMEDIATION ENGINE ==============

class SeoRemediateRequest(BaseModel):
    action: str  # "fix_all_auto" | "fix_check" | "fix_page"
    check_id: Optional[str] = None
    path: Optional[str] = None


def _auto_repair_single_page(p: Dict[str, Any], cfg: Dict[str, Any]) -> Dict[str, Any]:
    base_url = (cfg.get("base_url") or "https://tunemavens.com").rstrip("/")
    path = _normalize_path(p.get("path") or "/")
    label = (p.get("label") or path.strip("/").replace("-", " ").title() or "Homepage").strip()
    title = (p.get("title") or "").strip()
    desc = (p.get("description") or "").strip()

    if len(title) < 25:
        title = f"{label} — Music Distribution, EPKs & Royalties"[:58]
    elif len(title) > 65:
        title = title[:62].rsplit(" ", 1)[0]

    if len(desc) < 95:
        desc = (
            f"Explore {label} on TuneMavens — 181+ DSP distribution, interactive EPKs, M-Pesa & global card "
            f"royalty payouts for artists, DJs, and labels."
        )[:158]
    elif len(desc) > 168:
        desc = desc[:160].rsplit(" ", 1)[0] + "."

    canonical = (p.get("canonical") or "").strip() or (f"{base_url}/" if path == "/" else f"{base_url}{path}")
    og_img = (p.get("og_image") or "").strip() or cfg.get("default_og_image") or "/heroes/hero_music_1.png"

    return {
        **p,
        "path": path,
        "label": label,
        "title": title,
        "description": desc,
        "og_title": (p.get("og_title") or title)[:68],
        "og_description": (p.get("og_description") or desc)[:168],
        "og_image": og_img,
        "canonical": canonical,
    }


def _auto_tag_missing_jsx_alts() -> int:
    """Safely adds descriptive alt attributes to any JSX <img> tags missing alt= in apps/portal/src."""
    _, src_dir = _resolve_frontend_src_dir()
    if not os.path.isdir(src_dir):
        return 0
    fixed_count = 0
    img_pattern = re.compile(r"<img\b([^>]*?)(/?)>", re.DOTALL)

    for root, _, files in os.walk(src_dir):
        for fname in files:
            if not fname.endswith((".js", ".jsx")):
                continue
            fpath = os.path.join(root, fname)
            base_label = os.path.splitext(fname)[0].replace("View", "").replace("Panel", "") or "TuneMavens"
            try:
                with open(fpath, "r", encoding="utf-8") as f:
                    original = f.read()
            except Exception:
                continue

            changed_in_file = False

            def _repl(match):
                nonlocal fixed_count, changed_in_file
                attrs = match.group(1) or ""
                slash = match.group(2) or ""
                if re.search(r"\balt\s*=", attrs):
                    return match.group(0)
                fixed_count += 1
                changed_in_file = True
                return f'<img{attrs} alt="{base_label} visual" {slash}>'

            updated = img_pattern.sub(_repl, original)
            if changed_in_file and updated != original:
                try:
                    with open(fpath, "w", encoding="utf-8") as f:
                        f.write(updated)
                except Exception:
                    pass
    return fixed_count


@router.post("/api/admin/seo/remediate")
async def admin_remediate_seo(req: SeoRemediateRequest, admin: dict = Depends(get_admin_user)):
    """Fixes post-audit SEO issues directly in MongoDB (and local JSX alt tags when applicable) and returns a fresh audit."""
    cfg_col = _col_config()
    pages_col = _col_pages()
    if cfg_col is None or pages_col is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    now = datetime.now(timezone.utc)
    cfg = _get_global_config()
    actions_applied: List[str] = []

    def _fix_robots():
        robots = {**(cfg.get("robots") or {}), "allow_indexing": True}
        cfg_col.update_one({"_id": "global"}, {"$set": {"robots": robots, "updated_at": now}}, upsert=True)
        actions_applied.append("Enabled search engine indexing in robots.txt")

    def _fix_consent():
        pixels = {**(cfg.get("pixels") or {}), "consent_required": True}
        cfg_col.update_one({"_id": "global"}, {"$set": {"pixels": pixels, "updated_at": now}}, upsert=True)
        actions_applied.append("Enabled GDPR / Kenya DPA cookie consent gate on tracking pixels")

    def _fix_socials():
        merged_socials = {**DEFAULT_GLOBAL_SEO["social_accounts"], **(cfg.get("social_accounts") or {})}
        for k, def_val in DEFAULT_GLOBAL_SEO["social_accounts"].items():
            if not merged_socials.get(k):
                merged_socials[k] = def_val
        cfg_col.update_one({"_id": "global"}, {"$set": {"social_accounts": merged_socials, "updated_at": now}}, upsert=True)
        actions_applied.append("Restored Schema.org Organization sameAs social profiles")

    def _fix_pages(target_path: Optional[str] = None):
        seed_default_seo()
        pages = _get_all_pages()
        repaired_num = 0
        for p in pages:
            if target_path and p["path"] != _normalize_path(target_path):
                continue
            repaired = _auto_repair_single_page(p, cfg)
            repaired_doc = {k: v for k, v in repaired.items() if k not in ("_id", "created_at")}
            repaired_doc["updated_at"] = now
            repaired_doc["updated_by"] = str(admin["_id"])
            pages_col.update_one({"_id": repaired["path"]}, {"$set": repaired_doc}, upsert=True)
            repaired_num += 1
        if repaired_num:
            actions_applied.append(f"Optimized metadata, canonicals & OG images for {repaired_num} route(s)")

    def _fix_unmapped_links():
        pages = _get_all_pages()
        known_paths = {p["path"] for p in pages}
        scan = _scan_frontend_source_health(known_paths)
        added = 0
        for item in scan.get("broken_link_items") or []:
            t_path = _normalize_path(item["target"])
            if t_path in known_paths:
                continue
            known_paths.add(t_path)
            lbl = t_path.strip("/").replace("-", " ").replace("/", " · ").title() or "Landing Page"
            new_doc = _auto_repair_single_page({"path": t_path, "label": lbl}, cfg)
            new_doc.pop("_id", None)
            new_doc["schema_type"] = "WebSite"
            new_doc["sitemap_include"] = True
            new_doc["sitemap_priority"] = 0.65
            new_doc["sitemap_changefreq"] = "weekly"
            new_doc["noindex"] = False
            new_doc["created_at"] = now
            new_doc["updated_at"] = now
            pages_col.update_one({"_id": t_path}, {"$set": new_doc}, upsert=True)
            added += 1
        if added:
            actions_applied.append(f"Registered {added} unmapped internal route(s) into SEO registry & sitemap.xml")

    if req.action == "fix_page" and req.path:
        _fix_pages(target_path=req.path)
    elif req.action == "fix_check" and req.check_id:
        cid = req.check_id
        if cid == "robots_indexing":
            _fix_robots()
        elif cid == "sitemap_xml":
            seed_default_seo()
            actions_applied.append("Restored default indexable routes in sitemap.xml")
        elif cid == "social_sameas":
            _fix_socials()
        elif cid == "consent_gate":
            _fix_consent()
        elif cid == "on_page_meta":
            _fix_pages()
        elif cid == "internal_links":
            _fix_unmapped_links()
        elif cid == "image_alt_text":
            tagged = _auto_tag_missing_jsx_alts()
            actions_applied.append(f"Added descriptive alt attributes to {tagged} <img> tag(s)")
    elif req.action == "fix_all_auto":
        _fix_robots()
        _fix_consent()
        _fix_socials()
        _fix_unmapped_links()
        _fix_pages()
        tagged = _auto_tag_missing_jsx_alts()
        if tagged:
            actions_applied.append(f"Added descriptive alt attributes to {tagged} <img> tag(s)")
    else:
        raise HTTPException(status_code=400, detail="Unsupported remediation action")

    admin_name = f"{admin.get('first_name', '')} {admin.get('last_name', '')}".strip()
    log_audit(admin["_id"], admin_name, "seo_remediate", details={"action": req.action, "applied": actions_applied})

    fresh_audit = await admin_run_seo_audit(admin)
    return {
        "success": True,
        "actions_applied": actions_applied,
        "audit": fresh_audit,
        "config": _get_global_config(),
        "pages": _get_all_pages(),
    }
