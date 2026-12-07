"""Default CMS keys for the TuneMavens Mother-CMS.

Idempotent startup seeder & non-destructive portal default backfiller:
- Inserts any missing keys into db.tunemavens_cms_keys.
- If a key already exists, NEVER overwrites `default` or any existing `portals[p]`,
  but non-destructively backfills any missing `portals[p]` dictionary (`artists`,
  `djs`, `labels`, `producers`) so every TuneMavens portal tab immediately resolves
  distinct music-ecosystem content.
"""
from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any, Dict, List

from config import db

DEFAULT_CMS_KEYS: List[Dict[str, Any]] = [
    # ============== HOMEPAGE HERO SLIDE 1 ==============
    {
        "_id": "homepage.hero.slide1.badge",
        "description": "Slide 1 Top Badge on Homepage Hero.",
        "default": "Music Operations & AI Suite",
        "regions": {
            "KE": "Music Operations & AI Suite · M-Pesa Native",
            "US": "Global Music Operations & AI Suite",
            "GB": "Global Music Operations & AI Suite",
        },
        "portals": {
            "artists": {
                "default": "For Independent Artists & Vocalists · 181+ DSPs",
                "KE": "Artists & Creators · Global DSPs + Instant M-Pesa Splits",
                "US": "Artists & Creators · 181+ DSPs + Direct ACH/Card Royalties",
            },
            "djs": {
                "default": "Verified DJ Promo Pool & Mix Clearances",
                "KE": "East Africa & Global DJ Crate · 24-Bit Lossless",
                "US": "Verified Club & Festival DJ Pool · 24-Bit WAV",
            },
            "labels": {
                "default": "Record Label Console · Multi-Artist Catalog OS",
                "KE": "Record Labels & A&R · Bulk M-Pesa & Global Payouts",
                "US": "Record Labels & A&R · Automated Splits & Statements",
            },
            "producers": {
                "default": "Beatmakers, Studios & SyncMavens Licensing",
                "KE": "Producers & Studios · Stem Vaults & Sync Briefs",
                "US": "One-Stop Sync Licensing & Studio Split Sheets",
            },
        },
    },
    {
        "_id": "homepage.hero.slide1.title",
        "description": "Slide 1 Headline Title on Homepage Hero.",
        "default": 'You make the art.<br/><em style="color:#10b981">We handle the rest.</em>',
        "regions": {},
        "portals": {
            "artists": {"default": 'Release worldwide.<br/><em style="color:#c084fc">Own 100% of your sound.</em>'},
            "djs": {"default": 'Command the booth.<br/><em style="color:#22d3ee">Monetize every mix.</em>'},
            "labels": {"default": 'Scale your roster.<br/><em style="color:#f59e0b">Automate every royalty.</em>'},
            "producers": {"default": 'Clear your stems.<br/><em style="color:#f43f5e">Land global syncs.</em>'},
        },
    },
    {
        "_id": "homepage.hero.slide1.subtitle",
        "description": "Slide 1 Subtitle Paragraph on Homepage Hero.",
        "default": "Manage split sheets, distribute to 181+ DSPs, build interactive EPKs, and pitch for sync placements — all from one unified music operating system.",
        "regions": {},
        "portals": {
            "artists": {"default": "Deliver lossless masters to World Standards, Apple Music, Boomplay, and TuneStream, launch living EPK web worlds, and route tour dates from one artist studio."},
            "djs": {"default": "Access pre-cleared 24-bit club dubplates, run automated track extraction & IP clearances on continuous mixes, and manage festival bookings & VIP guest lists."},
            "labels": {"default": "Onboard multi-artist rosters, govern ISRC/UPC catalogs, parse DSP statements automatically, and execute instant Split Cascade payouts with zero spreadsheets."},
            "producers": {"default": "Lock in studio split sheets before leaving the session, store 24-bit/96kHz multitrack stems, and pitch pre-cleared cues directly to TV, film, and game supervisors."},
        },
    },
    {
        "_id": "homepage.hero.slide1.b1",
        "description": "Slide 1 Primary CTA Button Label.",
        "default": "Explore AI Tools",
        "regions": {},
        "portals": {
            "artists": {"default": "Launch Artist Studio"},
            "djs": {"default": "Open DJ Promo Pool"},
            "labels": {"default": "Open Label Console"},
            "producers": {"default": "Browse Sync Briefs"},
        },
    },
    {
        "_id": "homepage.hero.slide1.b1link",
        "description": "Slide 1 Primary CTA Link.",
        "default": "/tools",
        "regions": {},
        "portals": {
            "artists": {"default": "/for/creator"},
            "djs": {"default": "/for/dj"},
            "labels": {"default": "/for/label"},
            "producers": {"default": "/sync-placement"},
        },
    },
    {
        "_id": "homepage.hero.slide1.b2",
        "description": "Slide 1 Secondary CTA Button Label.",
        "default": "See Dashboard Apps",
        "regions": {},
        "portals": {
            "artists": {"default": "Build My EPK"},
            "djs": {"default": "Clear a DJ Mix"},
            "labels": {"default": "Label Plans"},
            "producers": {"default": "Open Stem Vault"},
        },
    },
    {
        "_id": "homepage.hero.slide1.b2link",
        "description": "Slide 1 Secondary CTA Link.",
        "default": "/apps",
        "regions": {},
        "portals": {
            "artists": {"default": "/apps"},
            "djs": {"default": "/apps"},
            "labels": {"default": "/pricing"},
            "producers": {"default": "/apps"},
        },
    },
    {
        "_id": "homepage.hero.slide1.image",
        "description": "Slide 1 Hero Background Image URL.",
        "default": "/heroes/hero_music_1.png",
        "regions": {},
        "portals": {
            "artists": {"default": "/heroes/hero_music_1.png"},
            "djs": {"default": "/heroes/hero_music_4.png"},
            "labels": {"default": "/heroes/hero_music_2.png"},
            "producers": {"default": "/heroes/hero_music_3.png"},
        },
    },

    # ============== HOMEPAGE HERO SLIDE 2 ==============
    {
        "_id": "homepage.hero.slide2.badge",
        "description": "Slide 2 Top Badge on Homepage Hero.",
        "default": "Automated Split Cascade Ledgers",
        "regions": {
            "KE": "M-Pesa & Bank Split Cascade Ledgers",
            "US": "ACH, PayPal & Wire Split Cascade Ledgers",
        },
        "portals": {
            "artists": {"default": "Interactive EPKs & Direct Fan Support"},
            "djs": {"default": "Sovereign DJ Mix Monetization"},
            "labels": {"default": "Recoupment Waterfalls & Multi-Seat A&R"},
            "producers": {"default": "10,000-Basis-Point Session Split Sheets"},
        },
    },
    {
        "_id": "homepage.hero.slide2.title",
        "description": "Slide 2 Headline Title on Homepage Hero.",
        "default": 'Spreadsheet split sheets?<br/><em style="color:#22d3ee">Never again.</em>',
        "regions": {},
        "portals": {
            "artists": {"default": 'Living press kits.<br/><em style="color:#c084fc">Booked in one click.</em>'},
            "djs": {"default": 'Drop exclusive crates.<br/><em style="color:#22d3ee">Every producer paid.</em>'},
            "labels": {"default": 'Transparent recoupment.<br/><em style="color:#f59e0b">Zero Cross-Collateral.</em>'},
            "producers": {"default": 'Sign studio splits.<br/><em style="color:#f43f5e">Protect your points.</em>'},
        },
    },
    {
        "_id": "homepage.hero.slide2.subtitle",
        "description": "Slide 2 Subtitle Paragraph on Homepage Hero.",
        "default": "Set collaborator percentages once, ingest DSP statements, and route automatic payouts to local mobile wallets, banks, PayPal, or Stripe.",
        "regions": {
            "KE": "Set collaborator percentages once and route automatic payouts directly to M-Pesa wallets and Kenyan bank accounts.",
            "NG": "Set collaborator percentages once and disburse royalties seamlessly across Nigerian banks and mobile wallets.",
            "ZA": "Set collaborator percentages once and disburse ZAR royalties automatically across South African accounts.",
            "US": "Set collaborator percentages once, upload earnings statements, and send payouts automatically via ACH, PayPal, and wire.",
            "GB": "Set collaborator percentages once and disburse GBP royalties seamlessly via Faster Payments, Card, and PayPal.",
            "CA": "Set collaborator percentages once and disburse CAD/USD royalties seamlessly via EFT, Card, and PayPal.",
        },
        "portals": {
            "artists": {"default": "Replace static PDFs with custom-domain EPK web worlds featuring 60fps lossless waveforms, verified tour riders, and instant M-Pesa or card fan tips."},
            "djs": {"default": "Upload continuous mixes, extract tracklists automatically, secure 1-click IP owner clearances, and unlock legal commercial streaming & downloads."},
            "labels": {"default": "Track catalogue acquisitions, publishing advances, and master splits with double-entry ledger precision and instant partner statements."},
            "producers": {"default": "Execute cryptographically audited split agreements with vocalists and co-writers so your producer royalties flow automatically from day one."},
        },
    },
    {
        "_id": "homepage.hero.slide2.b1",
        "description": "Slide 2 Primary CTA Button Label.",
        "default": "Learn Split Ledgers",
        "regions": {},
        "portals": {
            "artists": {"default": "Create Artist EPK"},
            "djs": {"default": "Upload DJ Mix"},
            "labels": {"default": "Manage Roster Splits"},
            "producers": {"default": "Draft Split Sheet"},
        },
    },
    {
        "_id": "homepage.hero.slide2.b1link",
        "description": "Slide 2 Primary CTA Link.",
        "default": "/apps",
        "regions": {},
        "portals": {
            "artists": {"default": "/epk"},
            "djs": {"default": "/for/dj"},
            "labels": {"default": "/for/label"},
            "producers": {"default": "/apps"},
        },
    },
    {
        "_id": "homepage.hero.slide2.b2",
        "description": "Slide 2 Secondary CTA Button Label.",
        "default": "Explore Pricing",
        "regions": {},
        "portals": {
            "artists": {"default": "Distribution Options"},
            "djs": {"default": "Explore DJ Pool"},
            "labels": {"default": "Publishing Admin"},
            "producers": {"default": "Session Contracts"},
        },
    },
    {
        "_id": "homepage.hero.slide2.b2link",
        "description": "Slide 2 Secondary CTA Link.",
        "default": "/pricing",
        "regions": {},
        "portals": {
            "artists": {"default": "/distribution"},
            "djs": {"default": "/apps"},
            "labels": {"default": "/publishing"},
            "producers": {"default": "/apps"},
        },
    },
    {
        "_id": "homepage.hero.slide2.image",
        "description": "Slide 2 Hero Background Image URL.",
        "default": "/heroes/hero_music_2.png",
        "regions": {},
        "portals": {
            "artists": {"default": "/heroes/ndufo_hero_slide1_retina.jpg"},
            "djs": {"default": "/heroes/hero_music_2.png"},
            "labels": {"default": "/heroes/hero_music_1.png"},
            "producers": {"default": "/heroes/ndufo_hero_slide2_retina.jpg"},
        },
    },

    # ============== HOMEPAGE HERO SLIDE 3 ==============
    {
        "_id": "homepage.hero.slide3.badge",
        "description": "Slide 3 Top Badge on Homepage Hero.",
        "default": "SyncMavens TV, Film & Game Licensing",
        "regions": {},
        "portals": {
            "artists": {"default": "Global Tours, Concerts & VIP Ticketing"},
            "djs": {"default": "Club Residencies, Festivals & VIP Guest Lists"},
            "labels": {"default": "181+ DSP DDEX ERN 4.3 Distribution"},
            "producers": {"default": "Direct Hollywood, Netflix & Gaming Sync Briefs"},
        },
    },
    {
        "_id": "homepage.hero.slide3.title",
        "description": "Slide 3 Headline Title on Homepage Hero.",
        "default": 'Pitches that hit.<br/><em style="color:#f59e0b">Get licensed globally.</em>',
        "regions": {},
        "portals": {
            "artists": {"default": 'Sell out venues.<br/><em style="color:#c084fc">Fund your next tour.</em>'},
            "djs": {"default": 'Pack the dancefloor.<br/><em style="color:#22d3ee">Own the night.</em>'},
            "labels": {"default": 'Deliver everywhere.<br/><em style="color:#f59e0b">181+ global DSPs.</em>'},
            "producers": {"default": 'One-stop clearance.<br/><em style="color:#f43f5e">Instant sync escrow.</em>'},
        },
    },
    {
        "_id": "homepage.hero.slide3.subtitle",
        "description": "Slide 3 Subtitle Paragraph on Homepage Hero.",
        "default": "Match pre-cleared masters and instrumental stems to live television, film, advertising, and gaming briefs on SyncMavens.",
        "regions": {},
        "portals": {
            "artists": {"default": "Launch RSVP & paid concert passes, connect M-Pesa POS at the merch table, and unlock non-recourse Tour Capital advances."},
            "djs": {"default": "Publish verified DJ press kits, coordinate promoter riders, run capacity-gated VIP RSVPs, and track global airplay spins."},
            "labels": {"default": "Batch-ingest entire label catalogs with automated ISRC/UPC validation, -14 LUFS loudness checks, and priority DSP pitching."},
            "producers": {"default": "Deliver broadcast-ready main, instrumental, acapella, and 24-bit stem bundles with PRO-ready cue sheets and milestone escrow."},
        },
    },
    {
        "_id": "homepage.hero.slide3.b1",
        "description": "Slide 3 Primary CTA Button Label.",
        "default": "Explore Sync Hub",
        "regions": {},
        "portals": {
            "artists": {"default": "Explore Tours & Events"},
            "djs": {"default": "Book Events & RSVPs"},
            "labels": {"default": "Start Bulk Ingest"},
            "producers": {"default": "Pitch SyncMavens"},
        },
    },
    {
        "_id": "homepage.hero.slide3.b1link",
        "description": "Slide 3 Primary CTA Link.",
        "default": "/sync-placement",
        "regions": {},
        "portals": {
            "artists": {"default": "/tours"},
            "djs": {"default": "/events"},
            "labels": {"default": "/distribution"},
            "producers": {"default": "/sync-placement"},
        },
    },
    {
        "_id": "homepage.hero.slide3.b2",
        "description": "Slide 3 Secondary CTA Button Label.",
        "default": "Publishing Admin",
        "regions": {},
        "portals": {
            "artists": {"default": "Tour Capital Vault"},
            "djs": {"default": "DJ EPK Studio"},
            "labels": {"default": "Catalogue Machine"},
            "producers": {"default": "Supervisor Desk"},
        },
    },
    {
        "_id": "homepage.hero.slide3.b2link",
        "description": "Slide 3 Secondary CTA Link.",
        "default": "/publishing",
        "regions": {},
        "portals": {
            "artists": {"default": "/tour-capital"},
            "djs": {"default": "/epk"},
            "labels": {"default": "/apps"},
            "producers": {"default": "/for/supervisor"},
        },
    },
    {
        "_id": "homepage.hero.slide3.image",
        "description": "Slide 3 Hero Background Image URL.",
        "default": "/heroes/hero_music_3.png",
        "regions": {},
        "portals": {
            "artists": {"default": "/heroes/hero_music_4.png"},
            "djs": {"default": "/heroes/ndufo_hero_slide3_retina.jpg"},
            "labels": {"default": "/heroes/hero_music_3.png"},
            "producers": {"default": "/heroes/hero_music_1.png"},
        },
    },

    # ============== HOMEPAGE HERO SLIDE 4 ==============
    {
        "_id": "homepage.hero.slide4.badge",
        "description": "Slide 4 Top Badge on Homepage Hero.",
        "default": "Tri-Platform Music Ecosystem",
        "regions": {},
        "portals": {
            "artists": {"default": "TuneStream 24-Bit Lossless Streaming"},
            "djs": {"default": "Connected Club, Radio & Stream Network"},
            "labels": {"default": "Unified Label, Publishing & Sync Infrastructure"},
            "producers": {"default": "AI Mastering, Stems & Publishing Collection"},
        },
    },
    {
        "_id": "homepage.hero.slide4.title",
        "description": "Slide 4 Headline Title on Homepage Hero.",
        "default": 'One login.<br/><em style="color:#10b981">Every music platform.</em>',
        "regions": {},
        "portals": {
            "artists": {"default": 'Zero monthly traps.<br/><em style="color:#c084fc">Direct fan economy.</em>'},
            "djs": {"default": 'From club crate<br/><em style="color:#22d3ee">to global stream.</em>'},
            "labels": {"default": 'One executive OS.<br/><em style="color:#f59e0b">Total catalog clarity.</em>'},
            "producers": {"default": 'Master in 24-bit.<br/><em style="color:#f43f5e">Collect worldwide.</em>'},
        },
    },
    {
        "_id": "homepage.hero.slide4.subtitle",
        "description": "Slide 4 Subtitle Paragraph on Homepage Hero.",
        "default": "Single sign-on across TuneMavens, TuneStream, SyncMavens, and Intermaven — engineered for artists, DJs, producers, and labels.",
        "regions": {},
        "portals": {
            "artists": {"default": "Fans stream your 24-bit FLAC masters ad-free on TuneStream and tip you mid-track with non-expiring Unified Credits."},
            "djs": {"default": "Syndicate mixes across TuneStream 24-bit radio nodes, build Smart CRM fan lists, and earn affiliate partner commissions."},
            "labels": {"default": "Connect distribution, global PRO/CMO publishing administration, corporate brand flights, and M-Pesa/Stripe settlements."},
            "producers": {"default": "Register compositions across global PROs/CMOs with CWR export while monetizing beat packs, stems, and sync placements."},
        },
    },
    {
        "_id": "homepage.hero.slide4.b1",
        "description": "Slide 4 Primary CTA Button Label.",
        "default": "Explore Marketplace",
        "regions": {},
        "portals": {
            "artists": {"default": "Open TuneStream"},
            "djs": {"default": "Launch DJ Console"},
            "labels": {"default": "Explore Label Suite"},
            "producers": {"default": "Register Works"},
        },
    },
    {
        "_id": "homepage.hero.slide4.b1link",
        "description": "Slide 4 Primary CTA Link.",
        "default": "/apps",
        "regions": {},
        "portals": {
            "artists": {"default": "/stream"},
            "djs": {"default": "/dashboard?role=dj"},
            "labels": {"default": "/dashboard?role=label"},
            "producers": {"default": "/publishing"},
        },
    },
    {
        "_id": "homepage.hero.slide4.b2",
        "description": "Slide 4 Secondary CTA Button Label.",
        "default": "Our Story",
        "regions": {},
        "portals": {
            "artists": {"default": "Artist Pricing"},
            "djs": {"default": "Affiliate Network"},
            "labels": {"default": "Executive Heritage"},
            "producers": {"default": "AI Studio Tools"},
        },
    },
    {
        "_id": "homepage.hero.slide4.b2link",
        "description": "Slide 4 Secondary CTA Link.",
        "default": "/about",
        "regions": {},
        "portals": {
            "artists": {"default": "/pricing"},
            "djs": {"default": "/affiliates"},
            "labels": {"default": "/about"},
            "producers": {"default": "/tools"},
        },
    },
    {
        "_id": "homepage.hero.slide4.image",
        "description": "Slide 4 Hero Background Image URL.",
        "default": "/heroes/hero_music_4.png",
        "regions": {},
        "portals": {
            "artists": {"default": "/heroes/hero_music_2.png"},
            "djs": {"default": "/heroes/hero_music_1.png"},
            "labels": {"default": "/heroes/hero_music_4.png"},
            "producers": {"default": "/heroes/hero_music_3.png"},
        },
    },

    # ============== HOMEPAGE CALLOUTS & LEGACY HERO KEYS ==============
    {
        "_id": "homepage.features.title",
        "description": "Features Section Title on Homepage.",
        "default": "AI & music operations tools for every stage of your career",
        "regions": {},
        "portals": {
            "artists": {"default": "Release, branding, EPK & tour tools built for independent artists"},
            "djs": {"default": "Lossless promo pools, mix clearances & booking tools for DJs"},
            "labels": {"default": "Multi-artist catalog, split ledger & DSP tools for record labels"},
            "producers": {"default": "Stem vaults, studio split sheets & sync pitching for producers"},
        },
    },
    {
        "_id": "homepage.marketplace.title",
        "description": "App Marketplace Title on Homepage.",
        "default": "TuneMavens Music & Creator App Marketplace",
        "regions": {},
        "portals": {
            "artists": {"default": "Artist & Vocalist Studio Marketplace"},
            "djs": {"default": "DJ Pool, Mix & Event App Suite"},
            "labels": {"default": "Record Label & A&R Operations Suite"},
            "producers": {"default": "Producer, Mastering & Sync App Suite"},
        },
    },
    {
        "_id": "homepage.marketplace.subtitle",
        "description": "App Marketplace Subtitle on Homepage.",
        "default": "Modular music business applications powered by unified non-expiring credits.",
        "regions": {},
        "portals": {
            "artists": {"default": "Activate EPK Builder, Catalogue Machine, Split Cascade, Smart CRM, and Distribution Radar."},
            "djs": {"default": "Activate DJ Promo Pool, DJ Mix Extraction & Clearances, Smart CRM, and Live Event Ticketing."},
            "labels": {"default": "Activate Multi-Seat Roster Management, Catalogue Acquisitions, Bulk DDEX Distro, and Publishing Admin."},
            "producers": {"default": "Activate SyncMavens Briefs, Lossless Stem Vault, MyContracts Escrow, and CWR Publishing Registration."},
        },
    },
    {
        "_id": "homepage.hero.title",
        "description": "Main hero headline title on the Homepage.",
        "default": "You make the art. We handle the rest.",
        "regions": {
            "US": "Own your masters. Scale globally.",
            "KE": "You make the art. We handle the rest.",
        },
        "portals": {
            "artists": {"default": "Release worldwide. Own 100% of your sound."},
            "djs": {"default": "Command the booth. Monetize every mix."},
            "labels": {"default": "Scale your roster. Automate every royalty."},
            "producers": {"default": "Clear your stems. Land global syncs."},
        },
    },
    {
        "_id": "homepage.hero.subtitle",
        "description": "Main hero subtitle paragraph on the Homepage.",
        "default": "TuneMavens unites distribution, Split Cascade ledgers, interactive EPKs, TuneStream 24-bit streaming, and SyncMavens licensing.",
        "regions": {},
        "portals": {
            "artists": {"default": "Distribute to 181+ DSPs, publish sovereign EPK web worlds, and collect instant fan tips & royalties."},
            "djs": {"default": "Download 24-bit club promos, clear continuous DJ mixes legally, and manage festival & club bookings."},
            "labels": {"default": "Govern multi-artist rosters, ISRC/UPC metadata, recoupment waterfalls, and automated bulk payouts."},
            "producers": {"default": "Lock in session split sheets, archive lossless stems, and pitch one-stop cues to TV & film supervisors."},
        },
    },
    {
        "_id": "homepage.hero.badge",
        "description": "Badge text at top of Homepage hero.",
        "default": "TuneMavens Music OS · Africa & Global Diaspora",
        "regions": {"US": "TuneMavens Music OS · Global Creator Network"},
        "portals": {
            "artists": {"default": "For Independent Artists & Recording Creators"},
            "djs": {"default": "For DJs, Selectors & Event Curators"},
            "labels": {"default": "For Record Labels, Managers & Distributors"},
            "producers": {"default": "For Producers, Studios & Sync Composers"},
        },
    },

    # ============== FOOTER & CONTACT ==============
    {
        "_id": "footer.contact.phone",
        "description": "Primary contact phone number shown in footer.",
        "default": "+254 700 300 400",
        "regions": {
            "US": "+1 (404) 555-0192",
            "CA": "+1 (404) 555-0192",
            "GB": "+44 20 7946 0821",
            "KE": "+254 700 300 400",
            "NG": "+234 800 300 4000",
            "ZA": "+27 10 500 3040",
        },
        "portals": {
            "artists": {"default": "+254 700 300 401"},
            "djs": {"default": "+254 700 300 402"},
            "labels": {"default": "+254 700 300 403"},
            "producers": {"default": "+254 700 300 404"},
        },
    },
    {
        "_id": "footer.contact.address",
        "description": "Postal address in footer.",
        "default": "Nairobi, Kenya · Atlanta, USA",
        "regions": {
            "US": "Atlanta, GA · United States",
            "CA": "Toronto, ON · Atlanta, GA",
            "GB": "London · United Kingdom",
            "KE": "Kilimani Creative Hub · Nairobi, Kenya",
            "NG": "Victoria Island · Lagos, Nigeria",
            "ZA": "Rosebank · Johannesburg, South Africa",
        },
        "portals": {
            "artists": {"default": "TuneMavens Artist Studios · Nairobi & Atlanta"},
            "djs": {"default": "TuneDJ Curator Lounge · Nairobi, Lagos & London"},
            "labels": {"default": "TuneLabel Executive Desk · Nairobi, London & Atlanta"},
            "producers": {"default": "SyncMavens Licensing Suite · Los Angeles, London & Nairobi"},
        },
    },
    {
        "_id": "footer.tagline",
        "description": "Tagline shown above footer columns.",
        "default": "Next-generation music tools built on the shared Intermaven network.",
        "regions": {
            "KE": "Built in Nairobi for African & global music creators.",
            "NG": "Powering sovereign African & global music rights.",
            "ZA": "From Johannesburg to the global stage — 24-bit music OS.",
            "US": "Built for independent artists, DJs, producers & labels worldwide.",
            "GB": "Built for independent artists, DJs, producers & labels worldwide.",
            "CA": "Built for independent artists, DJs, producers & labels worldwide.",
        },
        "portals": {
            "artists": {"default": "Empowering independent recording artists & vocalists worldwide."},
            "djs": {"default": "Powering club selectors, radio curators & sovereign DJ mixes."},
            "labels": {"default": "Institutional catalog & royalty infrastructure for modern record labels."},
            "producers": {"default": "Connecting studio producers & beatmakers to global sync licensing."},
        },
    },

    # ============== PAYMENT / PRICING ==============
    {
        "_id": "pricing.header",
        "description": "Header title of Pricing page.",
        "default": "Unified Non-Expiring Credits & Top-Ups",
        "regions": {},
        "portals": {
            "artists": {"default": "Artist & Creator Credit Packs — Zero Monthly Subscriptions"},
            "djs": {"default": "DJ Crate, Mix Clearance & Promoter Credit Packs"},
            "labels": {"default": "Multi-Seat Record Label & Enterprise Roster Packages"},
            "producers": {"default": "Studio Mastering, Stem Vault & Sync Pitch Packages"},
        },
    },
    {
        "_id": "pricing.subtitle",
        "description": "Subtitle of Pricing page.",
        "default": "100% usage-based Unified Credits that never expire. Start with 50 free signup credits and top up from KSh 250 ($2.50 USD) anytime.",
        "regions": {
            "US": "100% usage-based Unified Credits that never expire. Start free and top up from $2.50 USD via Card, Apple Pay, or PayPal.",
            "GB": "100% usage-based Unified Credits that never expire. Start free and top up seamlessly in GBP via Card or PayPal.",
            "CA": "100% usage-based Unified Credits that never expire. Start free and top up seamlessly via Card or PayPal.",
        },
        "portals": {
            "artists": {"default": "Pay only when you master a single, launch a custom-domain EPK, or pitch a track — zero recurring subscription drain."},
            "djs": {"default": "Flexible non-expiring credits for lossless promo downloads, automated mix tracklist clearances, and event blasts."},
            "labels": {"default": "Scale from 5-seat indie label floors (5,000 credits) to 20,000-credit enterprise catalog & bulk B2C payout tiers."},
            "producers": {"default": "Keep credits on standby for 24-bit stem storage, escrow split contracts, and priority SyncMavens supervisor submissions."},
        },
    },
    {
        "_id": "pricing.callout.title",
        "description": "Pricing-page payment callout title.",
        "default": "Instant M-Pesa STK Push & Global Card Top-Ups",
        "regions": {
            "KE": "Pay Instantly via M-Pesa STK Push or Paybill",
            "NG": "Pay Instantly via Mobile Money, NGN Transfer, or Card",
            "ZA": "Pay Instantly via ZAR Instant EFT or Card",
            "US": "Pay Instantly via Stripe, Card, ACH, or PayPal",
            "GB": "Pay Instantly via Visa, Mastercard, Apple Pay, or PayPal",
            "CA": "Pay Instantly via Visa, Mastercard, or PayPal",
        },
        "portals": {
            "artists": {
                "default": "Instant Artist Top-Ups via M-Pesa or Card",
                "US": "Instant Artist Top-Ups via Card, Apple Pay, or PayPal",
                "GB": "Instant Artist Top-Ups via Card or PayPal",
            },
            "djs": {
                "default": "Top Up DJ Crate Credits in Seconds via M-Pesa or Card",
                "US": "Top Up DJ Crate Credits in Seconds via Card or PayPal",
            },
            "labels": {
                "default": "Corporate Label Billing via M-Pesa B2B, Bank Wire, or Card",
                "US": "Corporate Label Billing via ACH, Wire, or Corporate Card",
            },
            "producers": {
                "default": "Instant Studio & Sync Credit Top-Ups via M-Pesa or Card",
                "US": "Instant Studio & Sync Credit Top-Ups via Stripe, ACH, or PayPal",
            },
        },
    },
    {
        "_id": "pricing.callout.body",
        "description": "Pricing-page payment callout body.",
        "default": "1 Credit = KSh 1.00 ($0.01 USD). Credits load automatically the moment your M-Pesa STK push or card payment confirms — and never expire.",
        "regions": {
            "KE": "Trigger an instant M-Pesa STK push from KSh 250. Your Unified Credits load in seconds with zero monthly fees.",
            "NG": "Top up seamlessly in NGN or USD card rails. Non-expiring credits activate immediately across your workspace.",
            "ZA": "Top up in ZAR with zero recurring lock-in. Credits activate immediately across mastering, EPKs, and sync.",
            "US": "Checkout securely via Stripe, Visa, Mastercard, ACH, or PayPal from $2.50 (250 Credits). Credits never expire.",
            "GB": "Checkout securely in GBP via Visa, Mastercard, or PayPal. Non-expiring credits unlock across all studio apps immediately.",
            "CA": "Checkout securely via Visa, Mastercard, or PayPal. Non-expiring credits unlock across all studio apps immediately.",
        },
        "portals": {
            "artists": {"default": "Load 250 to 5,000 non-expiring credits via M-Pesa STK Push or card to unlock AI mastering, EPKs, and DSP delivery."},
            "djs": {"default": "Load non-expiring credits via M-Pesa or card to clear DJ mixes, download 24-bit club stems, and promote events."},
            "labels": {"default": "Fund team seats, bulk ISRC catalog ingests, and automated artist split disbursements with instant tax-ready receipts."},
            "producers": {"default": "Unlock lossless multitrack stem hosting, escrow producer agreements, and priority TV/film sync brief submissions."},
        },
    },
    {
        "_id": "pricing.payment_methods",
        "description": "Comma-separated list of payment methods shown on plan cards.",
        "default": "M-Pesa STK Push, Visa, Mastercard, PayPal",
        "regions": {
            "KE": "M-Pesa STK Push, M-Pesa Paybill, Visa, Mastercard",
            "NG": "Flutterwave, Bank Transfer, Mobile Money, Visa, Mastercard",
            "ZA": "Instant EFT, Mobile Money, Visa, Mastercard",
            "US": "Stripe, Visa, Mastercard, ACH, Apple Pay, PayPal",
            "GB": "Visa, Mastercard, Apple Pay, Faster Payments, PayPal",
            "CA": "Visa, Mastercard, Apple Pay, PayPal",
        },
        "portals": {
            "artists": {"default": "M-Pesa STK Push, Visa, Mastercard, PayPal"},
            "djs": {"default": "M-Pesa STK Push, Visa, Mastercard, PayPal"},
            "labels": {"default": "M-Pesa B2B/B2C, Corporate Card, Bank Wire / ACH, PayPal"},
            "producers": {"default": "M-Pesa, Stripe, Visa, Mastercard, PayPal"},
        },
    },

    # ============== SOCIAL HANDLES ==============
    {
        "_id": "social.instagram",
        "description": "TuneMavens Instagram URL.",
        "default": "https://instagram.com/tunemavens",
        "regions": {},
        "portals": {
            "artists": {"default": "https://instagram.com/tunemavens"},
            "djs": {"default": "https://instagram.com/tunedjpool"},
            "labels": {"default": "https://instagram.com/tunelabel"},
            "producers": {"default": "https://instagram.com/syncmavens"},
        },
    },
    {
        "_id": "social.tiktok",
        "description": "TuneMavens TikTok URL.",
        "default": "https://tiktok.com/@tunemavens",
        "regions": {},
        "portals": {
            "artists": {"default": "https://tiktok.com/@tunemavens"},
            "djs": {"default": "https://tiktok.com/@tunedj"},
            "labels": {"default": "https://tiktok.com/@tunemavens"},
            "producers": {"default": "https://tiktok.com/@syncmavens"},
        },
    },
    {
        "_id": "social.x",
        "description": "TuneMavens X (Twitter) URL.",
        "default": "https://x.com/tunemavens",
        "regions": {},
        "portals": {
            "artists": {"default": "https://x.com/tunemavens"},
            "djs": {"default": "https://x.com/tunedj"},
            "labels": {"default": "https://x.com/tunemavens"},
            "producers": {"default": "https://x.com/syncmavens"},
        },
    },
    {
        "_id": "social.linkedin",
        "description": "TuneMavens LinkedIn URL.",
        "default": "https://linkedin.com/company/tunemavens",
        "regions": {},
        "portals": {
            "artists": {"default": "https://linkedin.com/company/tunemavens"},
            "djs": {"default": "https://linkedin.com/company/tunemavens"},
            "labels": {"default": "https://linkedin.com/company/tunemavens"},
            "producers": {"default": "https://linkedin.com/company/syncmavens"},
        },
    },
    {
        "_id": "social.youtube",
        "description": "TuneMavens YouTube URL.",
        "default": "https://youtube.com/@tunemavens",
        "regions": {},
        "portals": {
            "artists": {"default": "https://youtube.com/@tunemavens"},
            "djs": {"default": "https://youtube.com/@tunemavens"},
            "labels": {"default": "https://youtube.com/@tunemavens"},
            "producers": {"default": "https://youtube.com/@syncmavens"},
        },
    },
    {
        "_id": "social.facebook",
        "description": "TuneMavens Facebook URL.",
        "default": "https://facebook.com/tunemavens",
        "regions": {},
        "portals": {
            "artists": {"default": "https://facebook.com/tunemavens"},
            "djs": {"default": "https://facebook.com/tunemavens"},
            "labels": {"default": "https://facebook.com/tunemavens"},
            "producers": {"default": "https://facebook.com/syncmavens"},
        },
    },

    # ============== ABOUT PAGE ==============
    {
        "_id": "about.phone_label",
        "description": "Label shown above phone number on About page.",
        "default": "ARTIST & LABEL DESK",
        "regions": {"US": "NORTH AMERICA DESK", "CA": "NORTH AMERICA DESK", "GB": "UK & EUROPE DESK"},
        "portals": {
            "artists": {"default": "ARTIST RELATIONS DESK"},
            "djs": {"default": "DJ POOL & BOOKINGS DESK"},
            "labels": {"default": "LABEL & A&R EXECUTIVE DESK"},
            "producers": {"default": "SYNCMAVENS & CLEARANCE DESK"},
        },
    },
    {
        "_id": "about.business_hours",
        "description": "Business hours line on About page.",
        "default": "Mon–Sat, 9am–7pm EAT",
        "regions": {
            "US": "Mon–Fri, 9am–6pm ET",
            "CA": "Mon–Fri, 9am–6pm ET",
            "GB": "Mon–Fri, 9am–6pm GMT",
        },
        "portals": {
            "artists": {"default": "Mon–Sat, 9am–7pm EAT"},
            "djs": {"default": "Tue–Sun, 12pm–10pm EAT (Club & Event Support)"},
            "labels": {"default": "Mon–Fri, 8am–6pm EAT / GMT"},
            "producers": {"default": "Mon–Fri, 9am–7pm EAT / PT"},
        },
    },
    {
        "_id": "about.description",
        "description": "Tagline paragraph at the top of the About page.",
        "default": "TuneMavens was founded by an executive team with over 50 years of combined experience in the music business, best-of-breed deep tech, and global entertainment branding.",
        "regions": {},
        "portals": {
            "artists": {"default": "TuneMavens equips independent recording artists and vocalists with major-label infrastructure — 181+ DSP delivery, dynamic EPK web worlds, and instant Split Cascade payouts — while preserving 100% master ownership."},
            "djs": {"default": "TuneMavens empowers club selectors, radio DJs, and festival curators with 24-bit WAV/FLAC promo pools, automated mix tracklist extraction, and sovereign IP clearance contracts."},
            "labels": {"default": "TuneMavens provides record labels, distributors, and artist managers with double-entry royalty ledgers, bulk DDEX catalog operations, recoupment tracking, and instant multi-rail payouts."},
            "producers": {"default": "TuneMavens & SyncMavens connect music producers, beatmakers, and studio engineers directly to TV, film, advertising, and gaming sync briefs with pre-cleared stems and session escrow."},
        },
    },
    {
        "_id": "about.story_title",
        "description": "Title of the story section on the About page.",
        "default": "Built by an Executive Team with Over 50 Years Combined Experience",
        "regions": {},
        "portals": {
            "artists": {"default": "Why We Built TuneMavens for Independent Artists"},
            "djs": {"default": "Building the First Sovereign DJ Mix & Promo Ecosystem"},
            "labels": {"default": "Institutional Clarity for Independent & Major Labels"},
            "producers": {"default": "Protecting Producer Points & Unlocking Global Sync"},
        },
    },
    {
        "_id": "about.story_body_1",
        "description": "First paragraph of the story section.",
        "default": "Having navigated major record label boardrooms, architected high-concurrency lossless streaming pipelines, and spearheaded international sync placements, we built TuneMavens to eliminate spreadsheet errors, delayed foreign payouts, and predatory middlemen.",
        "regions": {},
        "portals": {
            "artists": {"default": "Too many brilliant artists lose momentum stitching together separate distributors, PDF press kits, manual royalty spreadsheets, and recurring SaaS subscriptions that drain budgets between releases."},
            "djs": {"default": "DJs break hits across every continent yet face constant takedowns on mixes and fragmented promo links. TuneMavens solves mix monetization by routing automated micro-splits to every underlying rights holder."},
            "labels": {"default": "Modern record labels need real-time visibility across master splits, publishing mechanicals, advance recoupment, and 181+ DSP deliveries without waiting quarters for opaque spreadsheets."},
            "producers": {"default": "Producers are the sonic architects of modern music, yet unexecuted split sheets and scattered stem drives cost beatmakers millions in unclaimed publishing and sync licensing fees."},
        },
    },
    {
        "_id": "about.story_body_2",
        "description": "Second paragraph of the story section.",
        "default": "Connected natively across TuneMavens, TuneStream, SyncMavens, and Intermaven, our tri-platform operating system lets catalog metadata, 24-bit audio, and Unified Credits flow seamlessly across continents.",
        "regions": {},
        "portals": {
            "artists": {"default": "With TuneMavens, your release catalog powers your live EPK, streams in 24-bit FLAC on TuneStream with 1-tap fan tipping, and pitches directly to SyncMavens supervisors."},
            "djs": {"default": "From Nairobi and Lagos club booths to London and Berlin festival stages, verified DJs curate crates, clear mixes legally, and build direct fan communities in one console."},
            "labels": {"default": "Whether managing 5 breakout acts or 5,000 catalog ISRCs, TuneMavens automates partner statements, enforces zero cross-collateralization, and settles payouts in seconds."},
            "producers": {"default": "Every stem uploaded to TuneMavens is loud-checked, bound to verified basis-point splits, and ready for instant one-stop clearance on SyncMavens."},
        },
    },
    {
        "_id": "about.email_label",
        "description": "Label for the email contact card on the About page.",
        "default": "EMAIL US",
        "regions": {},
        "portals": {
            "artists": {"default": "ARTIST ONBOARDING"},
            "djs": {"default": "DJ CURATOR RELATIONS"},
            "labels": {"default": "LABEL & DISTRIBUTION DESK"},
            "producers": {"default": "SYNC & PRODUCER CLEARANCE"},
        },
    },
    {
        "_id": "about.email",
        "description": "Contact email address on the About page.",
        "default": "hello@tunemavens.com",
        "regions": {},
        "portals": {
            "artists": {"default": "artists@tunemavens.com"},
            "djs": {"default": "djs@tunemavens.com"},
            "labels": {"default": "labels@tunemavens.com"},
            "producers": {"default": "sync@tunemavens.com"},
        },
    },
    {
        "_id": "about.based_in",
        "description": "Location description shown on the About page.",
        "default": "Nairobi · Lagos · London · Atlanta",
        "regions": {
            "US": "Atlanta, USA · Los Angeles · Nairobi",
            "CA": "Toronto · Atlanta · Nairobi",
            "GB": "London, UK · Nairobi · Lagos",
            "KE": "Nairobi, Kenya · Global Diaspora",
            "NG": "Lagos, Nigeria · Nairobi · London",
            "ZA": "Johannesburg, South Africa · Nairobi · London",
        },
        "portals": {
            "artists": {"default": "Nairobi · Lagos · Johannesburg · London · Atlanta"},
            "djs": {"default": "Nairobi · Johannesburg · Lagos · London · Ibiza"},
            "labels": {"default": "Nairobi · London · New York · Atlanta · Lagos"},
            "producers": {"default": "Los Angeles · Atlanta · London · Nairobi · Lagos"},
        },
    },

    # ============== AI / STUDIO TOOLS PAGE ==============
    {
        "_id": "tools.header",
        "description": "Main title heading of the AI & Studio Tools page.",
        "default": "Music Operations & AI Studio Engine",
        "regions": {},
        "portals": {
            "artists": {"default": "AI Studio, Mastering & EPK Tools for Artists"},
            "djs": {"default": "Mix Extraction, Promo & Booking Tools for DJs"},
            "labels": {"default": "A&R, Catalog & Royalty Automation Tools for Labels"},
            "producers": {"default": "LUFS Mastering, Split Sheets & Sync Tools for Producers"},
        },
    },
    {
        "_id": "tools.subtitle",
        "description": "Sub-title text of the AI & Studio Tools page.",
        "default": "Master tracks to broadcast LUFS, generate press-ready one-sheets, automate 10,000-bps split cascades, and pitch sync briefs.",
        "regions": {},
        "portals": {
            "artists": {"default": "Generate Artist One-Sheets, master singles in 24-bit, design release artwork, and launch custom-domain EPKs."},
            "djs": {"default": "Auto-extract set tracklists, generate festival flyers & show promos, and clear mixes with 1-click rights routing."},
            "labels": {"default": "Validate bulk DDEX metadata, generate A&R release rollouts, draft deal contracts, and audit roster statements."},
            "producers": {"default": "Calibrate studio stems, execute co-writer split agreements, export CWR publishing files, and craft supervisor pitches."},
        },
    },
    {
        "_id": "tools.cta",
        "description": "Call to action button text on the Tools page.",
        "default": "Claim 50 Free Credits →",
        "regions": {},
        "portals": {
            "artists": {"default": "Launch Artist Studio Free →"},
            "djs": {"default": "Open DJ Tools Free →"},
            "labels": {"default": "Start Label Workspace →"},
            "producers": {"default": "Open Producer Studio →"},
        },
    },
    {
        "_id": "tools.cta_desc",
        "description": "Description note below the sign-up call to action on the Tools page.",
        "default": "Create a free TuneMavens account with 50 non-expiring signup credits. Zero monthly subscription lock-in.",
        "regions": {},
        "portals": {
            "artists": {"default": "Sign up free to test AI mastering, Artist One-Sheets, EPK themes, and global DSP release prep."},
            "djs": {"default": "Sign up free to access verified DJ pool drops, automated mix tracklist extraction, and event promotion."},
            "labels": {"default": "Open your label console to test multi-artist catalog ingestion, Split Cascade ledgers, and contract templates."},
            "producers": {"default": "Sign up free to lock in session split sheets, organize lossless stems, and audition live SyncMavens briefs."},
        },
    },

    # ============== APPS / DISTRIBUTION PAGE, HELP & COMMUNITY ==============
    {
        "_id": "apps.header",
        "description": "Header title of Apps & Distribution Marketplace page.",
        "default": "Music Operations App Suite",
        "regions": {},
        "portals": {
            "artists": {"default": "Artist & Creator Workspace Apps"},
            "djs": {"default": "DJ Pool, Mix Clearance & Live Commerce Apps"},
            "labels": {"default": "Record Label, Distro & Royalty Ledger Apps"},
            "producers": {"default": "SyncMavens, Stem Vault & Publishing Apps"},
        },
    },
    {
        "_id": "apps.subtitle",
        "description": "Subtitle description of Apps Marketplace page.",
        "default": "Activate specialized music operations apps inside your dashboard — EPK Builder, Catalogue Machine, Split Cascade, Distribution Radar, DJ Pool, and SyncMavens.",
        "regions": {},
        "portals": {
            "artists": {"default": "Everything an independent artist needs from bedroom demo to global DSP release and arena tour."},
            "djs": {"default": "Everything a modern DJ or curator needs to source lossless exclusives, clear mixes, and pack venues."},
            "labels": {"default": "Enterprise multi-artist roster governance, DDEX distribution, recoupment waterfalls, and Smart CRM."},
            "producers": {"default": "End-to-end stem management, co-writer split execution, PRO publishing registration, and sync escrow."},
        },
    },
    {
        "_id": "help.header",
        "description": "Header title of Help Center page.",
        "default": "TuneMavens Knowledge Base & AI Support Desk",
        "regions": {},
        "portals": {
            "artists": {"default": "Artist Release, EPK & Royalty Support Center"},
            "djs": {"default": "DJ Pool, Mix Clearance & Event Support Center"},
            "labels": {"default": "Record Label, DDEX & Bulk Payout Support Center"},
            "producers": {"default": "Producer Splits, Stems & Sync Licensing Help Desk"},
        },
    },
    {
        "_id": "forum.header",
        "description": "Header title of Community & Wall of Fame page.",
        "default": "TuneMavens Living Community & Wall of Fame",
        "regions": {},
        "portals": {
            "artists": {"default": "Artists, Vocalists & Songwriters Community"},
            "djs": {"default": "Global DJs, Selectors & Promoters Hub"},
            "labels": {"default": "Label Executives, Managers & A&R Network"},
            "producers": {"default": "Producers, Engineers & Sync Supervisors Forum"},
        },
    },
]


def seed_default_cms_keys() -> int:
    """Idempotently insert missing CMS keys and non-destructively backfill TuneMavens portal defaults."""
    if db is None:
        return 0
    touched = 0
    try:
        now = datetime.now(timezone.utc)
        for k in DEFAULT_CMS_KEYS:
            existing = db.tunemavens_cms_keys.find_one({"_id": k["_id"]})
            if not existing:
                doc = {
                    **k,
                    "created_at": now,
                    "updated_at": now,
                    "updated_by": "system-seed",
                    "history": [],
                }
                db.tunemavens_cms_keys.insert_one(doc)
                touched += 1
            else:
                seed_portals = k.get("portals") or {}
                curr_portals = existing.get("portals") or {}
                merged_portals = {**curr_portals}
                changed = False
                for p_name, p_vals in seed_portals.items():
                    if p_name not in merged_portals or not merged_portals[p_name]:
                        merged_portals[p_name] = p_vals
                        changed = True
                if changed:
                    db.tunemavens_cms_keys.update_one(
                        {"_id": k["_id"]},
                        {"$set": {"portals": merged_portals}},
                    )
                    touched += 1
    except Exception as exc:
        logging.warning(f"CMS key seed warning: {exc}")
    return touched
