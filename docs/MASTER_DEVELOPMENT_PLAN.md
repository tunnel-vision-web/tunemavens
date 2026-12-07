# Master Development Plan & Tech Stack Specification

<div align="center">
  <img src="file:///C:/Users/judit/.gemini/antigravity/brain/cd276e08-5db4-4a17-b41f-7a1bd4f0686b/intermaven_logo.png" alt="Intermaven Mother Platform Logo" width="340" />
  <br/><br/>
  <table border="0" style="border: none; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 10px; border: none;"><img src="file:///C:/Users/judit/.gemini/antigravity/brain/cd276e08-5db4-4a17-b41f-7a1bd4f0686b/tunemavens_logo.png" alt="TuneMavens Logo" width="180" /></td>
      <td align="center" style="padding: 10px; border: none;"><img src="file:///C:/Users/judit/.gemini/antigravity/brain/cd276e08-5db4-4a17-b41f-7a1bd4f0686b/tunestream_logo.png" alt="TuneStream Logo" width="180" /></td>
      <td align="center" style="padding: 10px; border: none;"><img src="file:///C:/Users/judit/.gemini/antigravity/brain/cd276e08-5db4-4a17-b41f-7a1bd4f0686b/syncmavens_logo.png" alt="SyncMavens Logo" width="180" /></td>
    </tr>
  </table>
</div>

---

> [!IMPORTANT]
> **Unified Go-Live Mandate:** All 4 platforms (**Intermaven, TuneMavens, TuneStream, and SyncMavens**) operate as a single unified ecosystem and **MUST GO LIVE TOGETHER SIMULTANEOUSLY** targeting **September 30, 2026**.

---

## 1. Unified Tech Stack Specification

The entire ecosystem is powered by a standardized, battle-tested modern technology stack designed for high throughput, seamless cross-domain cookie authentication, and instant reactivity:

```
+-----------------------------------------------------------------------------------+
|                                  UNIFIED TECH STACK                               |
+-----------------------------------------------------------------------------------+
|  FRONTEND LAYER        | React 18, Vite Monorepo (`apps/*`), Vanilla CSS Tokens,  |
|                        | Lucide React Icons, Capacitor (Native Mobile Packaging)  |
+------------------------+----------------------------------------------------------+
|  BACKEND LAYER         | FastAPI (Python 3.11), Uvicorn ASGI, Motor / PyMongo,     |
|                        | Pydantic v2 validation models                            |
+------------------------+----------------------------------------------------------+
|  AUTH & SECURITY       | OIDC / PKCE Single Sign-On (SSO), PyJWT Cookie Sharing,  |
|                        | Sentry Monitoring, Strict CORS & Rate Limiting           |
+------------------------+----------------------------------------------------------+
|  OBJECT STORAGE        | AWS S3 / Cloudflare R2 for Lossless Stems & Audio Files  |
+------------------------+----------------------------------------------------------+
|  PAYMENTS & ESCROW     | Stripe Connect / Checkout Gateway, Option 1 & 2 Splits,  |
|                        | Option 1: 30/25/52.5% | Option 2: 15% Agency Fee         |
+------------------------+----------------------------------------------------------+
|  AI & AUTOMATION       | Claude Sonnet 4.6 (App Recommendations), Gemini Nano &   |
|                        | Sora 2 (Social AI Studio), YouTube Data API v3, Resend   |
+-----------------------------------------------------------------------------------+
```

---

## 2. Audit of Completed Progress Across All 4 Platforms

A comprehensive progress audit shows significant engineering milestones already delivered across the codebase:

### 1. Intermaven Platform (`intermaven.io`)
- ✅ **Mother-CMS Grid:** Baseline Mother-CMS grid architecture initialized with localized key overlay fallback (`portal[region] -> portal[default] -> region -> default`).
- ✅ **Mother-EPK & Creator Web Worlds Engine:** Advanced Bandzoogle-style independent creator website ecosystem (`/epk/:username`). EPKs do not appear as simple modals—clicking "View EPK" navigates fans directly into the artist's standalone Web World.
- ✅ **20 Pre-Populated Customizable Templates:** 20 pre-configured themes (*Cyberpunk Neon*, *Afrobeat Gold*, *Indie Mono*, *Dark Synthwave*, *Pop Vibrant*, *Acoustic Wood*, *Hip-Hop Dark*, *Electronic Festival*, *Retro Vinyl*, *Metal Crimson*, *Ambient Glass*, *Lo-Fi Chill*, *Classical Gold*, *R&B Velvet*, *Gospel Light*, *Reggae Roots*, *Punk Disrupt*, *Jazz Lounge*, *Glitch Noise*, *Future Bass*).
- ✅ **8 Standardized Menu Sections:** Pre-populated customizable navigation: **Home** (Hero stream), **Bio** (Story & press photos), **Shows** (Ticketing), **Videos** (YouTube v3), **Store** (Merch & digital audio), **Press Kit** (Stems & One-Sheet PDF), **Contact**, and **Fan Club** (Smart CRM integration).
- ✅ **DOM Layouts & AI Studio Assistance:** Flexible DOM layout engines (Parallax, Split Column, Floating Glassmorphism) with integrated AI copy & palette generator.
- ✅ **Smart CRM Fanbase Data Retention:** Fan club signups, ticket orders, and merch sales flow directly into the **Intermaven Smart CRM** (`db.user_inbox`, `db.crm_campaigns`) for direct fan marketing.
- ✅ **Social AI Backend Router (`social_ai_router.py`):** Verified image generation (`/generate-art`), video rendering (`/generate-video`), and platform format recommendations (`9:16`, `1:1`, `16:9`).
- ✅ **AI Tools Catalogue:** Public `/tools` and `/apps` directory catalogs shipped with horizontal centering design rules (§9.13).


### 2. TuneMavens Marketplace Hub (`tunemavens.com`)
- ✅ **Phase 1 Foundation:** FastAPI backend, Vite React frontend, shared JWT auth, MongoDB persistence, and role-gated admin console.
- ✅ **Phase 3 Creator Pipeline:** Publishing election, distribution election, Stripe onboarding, Contract Negotiation subsystem (locked vs negotiable clauses, e-signatures).
- ✅ **Phase 4 Record Label Console:** Roster CSV bulk upload, multi-file drag-and-drop audio file ingestion, catalogue list showing ISRCs, splits, and action shortcuts.
- ✅ **Phase 3 Recommendation Agent (§9.8):** Dual-layer AI recommendation system (Claude Sonnet 4.6 primary + rules fallback).
- ✅ **Phase 7 Split Cascade Engine (§9.32/§9.36):** Sovereign TuneLedger 7-tier revenue waterfall, dynamic multi-currency conversions (USD, KES, EUR, GBP), and dual-rail M-Pesa B2C / Stripe Express settlements.
- ✅ **Phase 8 Escrow & Contract Module / MyContracts (§9.39):** Universal smart legal vault, engagement auto-generator (Publishing, Co-Pub, Catalog Acquisition, Flat/Rev-Share Distribution, Sync Licensing, Split Sheets, Live Gig Escrow), in-app e-signatures (script & canvas) with `SIG-SHA256` tamper-evident seals, and milestone escrow management wired directly into creator payout balances.
- ✅ **Canonical 7-Role & 4-Tier Schema:** Database schemas extended for 7 canonical roles (Creator, Label, DJ, Media House, Exec/Supervisor, Consumer, Corporate) and 4 pricing tiers (Starter, Pro, Business, Enterprise).
- ✅ **Synergy Ecosystem Localization & Multi-Currency Engine (§9.40):** Full client-side DOM localization (`window.SynergyLocalization`, `v=47`) with Kenya launch defaults (`KE`, `KES`), 8 currencies, and 100% English ↔ Kiswahili (`EN` | `SW`) switching across all sidebars, dashboards, EPKs, and structured Markdown articles (`ArticleContentRenderer.jsx`).

### 3. TuneStream Consumer Streaming (`tunestream.co`)
- ✅ **Lossless Player & Stream Router (`stream_router.py`):** Consumer audio streaming endpoint, watermarked preview gating, and offline cache metadata stubs.
- ✅ **Sub-brand Landing Pages, 5-Slide Hero Carousel & Localization:** Custom dark-theme navigation, synchronized 5-slide auto-advancing hero carousel matching the main Portal landing page, Tidal-inspired audio sections, and full Kiswahili & multi-currency support (`RegionContext.jsx` + `RegionSwitcher.jsx`).
- ✅ **Standalone Target Build Target:** Vite build target configured for isolated deployment to `tunestream.co` and `tunestream.tunemavens.com`.

### 4. SyncMavens Licensing Hub (`syncmavens.com`)
- ✅ **World Standards-Inspired Public Portal:** World Standards-modeled "Get Signed" landing page pitching sync licensing to independent artists with client logos (Netflix, HBO, FIFA, A24).
- ✅ **Two Licensing Framework Options:** Implemented Option 1 (Guaranteed Placements via agency partner network: 30% agency fee, 25% SyncMavens admin fee of remainder, 52.5% net creator pool + 100% writer/composer publishing retained) and Option 2 (Sync Brief AI & Sync Ready Gallery with a 15% agency fee paid to SyncMavens and 85% creator payout).
- ✅ **AI Sync Match Simulator:** Form-based utility scoring track metadata against active supervisor briefs with match score outputs.
- ✅ **Waterfall Splits Calculator & $0 Advance Model:** Interactive slider tool visualizing buyout fee cascades, showing $0 upfront catalog advances to ensure 100% copyright retention.
- ✅ **Backend Sync Router (`match_router.py`) & Full Localization:** Verified score simulation, waterfall payout backend calculations, and full Kiswahili (`sw`) / multi-currency (`KES`, `USD`, etc.) integration via `RegionContext.jsx` and `RegionSwitcher.jsx`.

---

## 3. Pre-Go-Live Outstanding Development Roadmap

To achieve our simultaneous launch target (**September 30, 2026**), the remaining unbuilt modules are structured into **5 Parallel Tracks**. 

> [!WARNING]
> All tasks listed in the table below MUST be completed, tested, and verified prior to go-live.

### Track A: Identity, Auth & Core Infrastructure (Target: Weeks 1–3)

| Task ID | Component / Description | Target File(s) | Status | Priority |
|---|---|---|---|---|
| **A-1** | **Multi-Domain SSO Authorization:** Expand `sso_router.py` with PKCE verifier validation and `client_id` configurations for `intermaven`, `tunemavens`, `tunestream`, and `syncmavens`. | `backend/routes/sso_router.py` | ✅ Completed | High |
| **A-2** | **Cross-Portal Auth Cookie Sync:** Validate JWT tokens minted by unified provider across root domain and subdomains (`COOKIE_DOMAIN=.tunemavens.com`). | `backend/auth.py` | ✅ Completed | High |
| **A-3** | **S3/R2 Asset Storage Pipeline:** Replace base64 upload pipelines with direct AWS S3 / Cloudflare R2 presigned upload/download URLs. | `backend/services/s3_storage.py`, `backend/routes/storage_router.py` | ✅ Completed | High |
| **A-4** | **Mother-CMS Admin Editor UI:** Build admin editor interface with localized key overlays and CMS version rollback UI. | `backend/routes/cms_router.py`, `apps/portal/src/views/admin/CmsAdminView.jsx` | ✅ Completed | Medium |


### Track B: Payments & Commerce Wave (Target: Weeks 1–6)

| Task ID | Component / Description | Target File(s) | Status | Priority |
|---|---|---|---|---|
| **B-1** | **Stripe 4-Tier Subscription Billing:** Register production Stripe price IDs for Starter, Pro, Business, and Enterprise tiers and link webhook updates. | `backend/routes/payments_router.py` | ✅ Completed | High |
| **B-2** | **Event Ticketing Service:** Build custom ticketing router to sell event tickets, generate PDF/QR receipts, and validate entries at check-in. | `backend/routes/ticketing_router.py` | ✅ Completed | Medium |
| **B-3** | **Merchandise & Digital Goods Storefront:** Complete checkout service for apparel purchases and instant digital audio downloads. | `backend/routes/storefront_router.py` | ✅ Completed | Medium |


### Track C: Media Ecosystem — TuneStream, SyncMavens & Distribution (Target: Weeks 2–8)

| Task ID | Component / Description | Target File(s) | Status | Priority |
|---|---|---|---|---|
| **C-1** | **DSP Distribution Tracker:** Build `distro_router.py` to log, generate ISRC sequences (`KE-TM1-26-XXXXX`), export DDEX release sheets, and trigger DSP delivery. | `backend/routes/distro_router.py` | ✅ Completed | High |
| **C-2** | **TuneStream Audio Preview Gating:** Complete full-length audio stream authorization vs 45-second preview gating for unsubscribed/starter users. | `backend/routes/stream_router.py` | ✅ Completed | High |
| **C-3** | **Sync Brief Ingestion & Real Pitching:** Connect real supervisor brief submission forms, list active briefs, submit track pitches with AI match scoring, and compute 90/10 waterfall. | `backend/routes/match_router.py` | ✅ Completed | High |


### Track D: AI, CRM & CMS Expansion (Target: Weeks 3–9)

| Task ID | Component / Description | Target File(s) | Status | Priority |
|---|---|---|---|---|
| **D-1** | **Social AI Studio Channel Recommendations:** Implement path-based format recommendations (9:16 vertical, 1:1 square, 16:9 landscape) and AI promo caption generator. | `backend/routes/social_ai_router.py` | ✅ Completed | High |
| **D-2** | **Multi-Channel CRM Growth Engine & Resend Email Delivery:** Admin campaign composer, Resend transactional email integration (live key verified), persona welcome dispatches, one-time SHA-256 email verification, and password recovery. | ackend/routes/crm_router.py, ackend/account_setup.py, ackend/routes/auth_router.py | ✅ Completed & Live Tested | High |
| **D-3** | **YouTube Data API v3 Integration:** Connect YouTube API service to fetch channel metrics, subscriber counts, and video showcases for Wall of Fame profiles. | `backend/services/youtube_service.py`, `backend/routes/social_ai_router.py` | ✅ Completed | Medium |


### Track E: Hardening, SEO & Launch Prep (Target: Weeks 10–11)

| Task ID | Component / Description | Target File(s) | Status | Priority |
|---|---|---|---|---|
| **E-1** | **Dynamic SEO & JSON-LD Schemas:** Inject structured JSON-LD schemas, dynamic XML sitemaps, and robots.txt crawler guidelines. | `backend/routes/seo_router.py` | ✅ Completed | High |
| **E-2** | **Sentry Error & Uptime Monitoring:** Integrate Sentry SDK on frontend/backend and configure `/health` / `/ping` endpoints for UptimeRobot monitoring. | `backend/server.py` | ✅ Completed | Medium |
| **E-3** | **Production Nginx & SSL Deployment:** Finalize Hostinger VPS Nginx multi-domain server blocks (`tunemavens.com`, `tunestream.co`, `syncmavens.com`, `intermaven.io`) with Certbot SSL. | `deploy/nginx.conf` | ✅ Completed | High |


---

## 4. Why All 4 Platforms MUST Launch Simultaneously

Launching all 4 platforms together is a **strict operational requirement** driven by ecosystem network effects:

1. **Interdependent Monetization Waterfall:** A creator ingests a track on **TuneMavens**, uses **Intermaven**'s Social AI Studio to promote it, licenses it to a supervisor via **SyncMavens**, and streams it to fans on **TuneStream**. Omitting any platform breaks the monetization loop.
2. **Unified Single Sign-On (SSO):** Users expect a single account identity across all domains. A fragmented rollout would cause credential sync errors and duplicate profile records.
3. **Shared Network Credit Economy:** Credits earned from TuneStream listener tips or marketplace activities are spent on Intermaven AI runs and SyncMavens pitch boosts.
4. **Cross-Platform Social Graph:** Direct follows, 2nd-degree deal-maker discovery, and Wall of Fame community features span all 4 platforms simultaneously.
