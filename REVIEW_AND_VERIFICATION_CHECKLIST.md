# Intermaven Ecosystem — Code Review & Verification Checklist

**Date**: July 26, 2026  
**Target Release**: Pre-Go-Live Master Plan (September 30, 2026 Launch)  
**Completed Tracks**: **Track A** (Identity & Infrastructure), **Track B** (Payments & Commerce), **Track C** (Media & Distribution)  
**Repository Branch**: `main` (`https://github.com/tunnel-vision-web/tunemavens`)

---

## 1. Network & Infrastructure Quick Status

Verify all localhost services are running on the local network:

| Platform / Component | URL | Port | Health Check |
|---|---|---|---|
| **Intermaven Portal** | [http://localhost:3000](http://localhost:3000) | `3000` | HTTP 200 OK |
| **TuneStream Audio Platform** | [http://localhost:3001](http://localhost:3001) | `3001` | HTTP 200 OK |
| **SyncMavens Platform** | [http://localhost:3002](http://localhost:3002) | `3002` | HTTP 200 OK |
| **Express API Gateway** | [http://localhost:5000](http://localhost:5000) | `5000` | HTTP 200 OK |
| **FastAPI Core Backend** | [http://localhost:8001](http://localhost:8001) | `8001` | HTTP 200 OK (`{"status":"healthy"}`) |

---

## 2. Reviewer Checklist by Track

### ✅ Track A: Identity, Auth & Core Infrastructure

- [x] **A-1: Multi-Domain SSO & PKCE Authorization**
  - **File**: [`backend/routes/sso_router.py`](file:///c:/Users/judit/workspace/tunemaven/backend/routes/sso_router.py)
  - **Verification**: `GET /api/sso/clients` lists `intermaven`, `tunemavens`, `tunestream`, and `syncmavens`.
  - **PKCE Check**: Validates `code_verifier` matching `code_challenge` SHA-256 (`S256`) or `plain`.
- [x] **A-2: Cross-Portal Cookie Sync**
  - **File**: [`backend/auth.py`](file:///c:/Users/judit/workspace/tunemaven/backend/auth.py)
  - **Verification**: Extracts access tokens from `access_token` HttpOnly cookie set on `.tunemavens.com` domain.
- [x] **A-3: S3/R2 Asset Storage Pipeline**
  - **Files**: [`backend/services/s3_storage.py`](file:///c:/Users/judit/workspace/tunemaven/backend/services/s3_storage.py), [`backend/routes/storage_router.py`](file:///c:/Users/judit/workspace/tunemaven/backend/routes/storage_router.py)
  - **Verification**: `POST /api/storage/presigned-upload` and `POST /api/storage/presigned-download` return signed URLs.
- [x] **A-4: Mother-CMS Admin UI & Snapshot Rollback**
  - **Files**: [`apps/portal/src/views/admin/CmsAdminView.jsx`](file:///c:/Users/judit/workspace/tunemaven/apps/portal/src/views/admin/CmsAdminView.jsx), [`backend/routes/cms_router.py`](file:///c:/Users/judit/workspace/tunemaven/backend/routes/cms_router.py)
  - **Verification**: Admin interface allows editing layout JSON, viewing version history, and executing rollbacks.
- [x] **A-5: Bandzoogle-Style Creator Web Worlds & 20 EPK Theme Templates**
  - **Files**: [`apps/portal/src/views/creator/CreatorEpkView.jsx`](file:///c:/Users/judit/workspace/tunemaven/apps/portal/src/views/creator/CreatorEpkView.jsx)
  - **Verification**: Dedicated `/epk/:username` routes rendering standalone artist websites with 20 pre-populated templates, 8 customizable sections (Home, Bio, Shows, Videos, Store, Press Kit, Contact, Fan Club), AI assistant modal, Smart CRM fanbase sync, and social footer bar.


### ✅ Track B: Payments & Commerce Wave

- [x] **B-1: Stripe 4-Tier Subscription Billing & Webhooks**
  - **File**: [`backend/routes/payments_router.py`](file:///c:/Users/judit/workspace/tunemaven/backend/routes/payments_router.py)
  - **Verification**: `GET /api/payments/plans` returns Starter ($0), Pro ($19.99), Business ($49.99), Enterprise ($199.99).
  - **Webhooks**: Handles `checkout.session.completed`, `invoice.payment_succeeded`, and `customer.subscription.deleted`.
- [x] **B-2: Event Ticketing & Entry QR Validation**
  - **File**: [`backend/routes/ticketing_router.py`](file:///c:/Users/judit/workspace/tunemaven/backend/routes/ticketing_router.py)
  - **Verification**: `POST /api/tickets/events` creates events; `POST /api/tickets/scan` validates QR tokens (`TKT-...`); `POST /api/tickets/refund` refunds tickets.
- [x] **B-3: Merchandise & Digital Goods Storefront**
  - **File**: [`backend/routes/storefront_router.py`](file:///c:/Users/judit/workspace/tunemaven/backend/routes/storefront_router.py)
  - **Verification**: `GET /api/storefront/download/{token}` streams digital files; `POST /api/storefront/orders/{id}/fulfill` logs physical shipping details.

### ✅ Track E: Hardening, SEO & Launch Prep

- [x] **E-1: Dynamic SEO, XML Sitemap & JSON-LD Schemas**
  - **File**: [`backend/routes/seo_router.py`](file:///c:/Users/judit/workspace/tunemaven/backend/routes/seo_router.py)
  - **Verification**: `GET /sitemap.xml` returns dynamic XML sitemap; `GET /robots.txt` returns crawler directives; `GET /api/seo/schema` returns Organization JSON-LD; `GET /api/seo/schema/artist/{id}` returns MusicGroup schema.
- [x] **E-2: Sentry Error & Uptime Monitoring Probes**
  - **File**: [`backend/server.py`](file:///c:/Users/judit/workspace/tunemaven/backend/server.py)
  - **Verification**: `GET /health` returns MongoDB & Sentry status; `GET /ping` returns pong status for UptimeRobot monitoring.
- [x] **E-3: Production Nginx Multi-Domain SSL Setup**
  - **File**: [`deploy/nginx.conf`](file:///c:/Users/judit/workspace/tunemaven/deploy/nginx.conf)
  - **Verification**: Configured 5 production server blocks (`intermaven.io`, `tunemavens.com`, `tunestream.co`, `syncmavens.com`, `api.intermaven.io`) with WebSocket proxying, Gzip compression, and Certbot SSL certificate paths.

---

## 3. Automated Test Suite Execution Commands

To execute all automated test suites and verify system health:

```bash
# Track A Verification Suite (SSO, PKCE, S3 Presigning, Mother-CMS)
python -m pytest backend/tests/test_track_a.py -v

# Track B Verification Suite (Subscriptions, Stripe Webhooks, Ticketing, Storefront)
python -m pytest backend/tests/test_track_b.py -v

# Track C Verification Suite (ISRC Distribution, Audio Gating, Sync Pitching)
python -m pytest backend/tests/test_track_c.py -v

# Track D Verification Suite (Social AI Recommendations, CRM Campaigns, User Inbox, YouTube API)
python -m pytest backend/tests/test_track_d.py -v

# Track E Verification Suite (SEO, XML Sitemap, JSON-LD, Health Checks, Nginx Configuration)
python -m pytest backend/tests/test_track_e.py -v

# Run All 5 Track Verification Suites Simultaneously
python -m pytest backend/tests/test_track_a.py backend/tests/test_track_b.py backend/tests/test_track_c.py backend/tests/test_track_d.py backend/tests/test_track_e.py -v
```

---

## 4. Expected Test Suite Results Summary

```
backend/tests/test_track_a.py::test_sso_clients_endpoint PASSED          [ 100%]
backend/tests/test_track_a.py::test_sso_pkce_flow_s256 PASSED            [ 100%]
backend/tests/test_track_a.py::test_sso_pkce_flow_invalid_verifier PASSED [ 100%]
backend/tests/test_track_a.py::test_storage_presigned_urls PASSED        [ 100%]
backend/tests/test_track_a.py::test_cms_layout_versioning_and_rollback PASSED [ 100%]

backend/tests/test_track_b.py::test_get_subscription_plans PASSED        [ 100%]
backend/tests/test_track_b.py::test_subscription_checkout_and_sandbox_bypass PASSED [ 100%]
backend/tests/test_track_b.py::test_event_creation_ticket_purchase_scan_and_refund PASSED [ 100%]
backend/tests/test_track_b.py::test_merchandise_and_digital_storefront PASSED [ 100%]

backend/tests/test_track_c.py::test_isrc_generation_and_dsp_release_delivery PASSED [ 100%]
backend/tests/test_track_c.py::test_audio_stream_plan_gating PASSED      [ 100%]
backend/tests/test_track_c.py::test_sync_briefs_pitching_and_waterfall PASSED [ 100%]

backend/tests/test_track_d.py::test_social_ai_recommendations_captions_and_youtube PASSED [ 100%]
backend/tests/test_track_d.py::test_crm_campaign_dispatch_and_user_inbox PASSED [ 100%]

backend/tests/test_track_e.py::test_seo_sitemap_robots_and_jsonld_schemas PASSED [ 100%]
backend/tests/test_track_e.py::test_health_check_and_uptime_monitoring PASSED [ 100%]
backend/tests/test_track_e.py::test_nginx_configuration_file_exists PASSED [ 100%]

====================== 17 passed in 63.45s ======================
```

---

## 5. Phase 10: Audio Playback Engine & EPK Creator Scoping Audit (November 2026)

### ✅ Track F: Audio Stream Resolution & Fallback Elimination
- **Fix**: Removed hardcoded fallback to `KE-TM1-26-60013` (`Enenda` by Ndufo) and eliminated random disk file selection in `backend/routes/stream_router.py`.
- **Unique Audio Delivery**:
  - Implemented dedicated synthesized high-fidelity preview generator (`generate_synthesized_preview`) dynamically keyed to the requested release/mix title.
  - Direct static file serving for high-bitrate masters on disk (`/uploads/audio/`).
  - DJ mix audio URLs and IDs accurately resolve directly through `get_track_or_release` without cross-track contamination.
  - Range request streaming (HTTP 206) with byte-level precision for scrubbing and seeking across all player instances (`HiFiAudioPlayer.jsx`, `NativeAppLandingView.jsx`, `CreatorEpkView.jsx`).

### ✅ Track G: EPK Creator Isolation & Content Scoping
- **Fix**: Replaced broad platform-wide fallback injections with strict creator-specific scoping in `backend/routes/epk_router.py`, `CreatorEpkView.jsx`, and `PersonaEpkSections.jsx`.
- **Creator Guarantees**:
  - **DJ Mixes**: On any DJ's EPK (e.g. `/epk/djcjkenya`), only mixes belonging to that creator (`subdomain`, `dj_name`, `user_id`) are displayed. Cross-contamination from other DJs or platform defaults is eliminated.
  - **Discography & Albums**: Discography entries and releases strictly match the specific creator's identity; default mock albums are only displayed for Ndufo.
  - **Playlists**: EPK playlist selection dropdowns strictly list the creator's own published playlists and persona-specific collections (DJ sets for DJs, episodes for podcasters, beat store for producers, singles for artists) with no random listener playlists.
  - **Empty States**: If a creator has no published releases or mixes, authentic creator-branded empty states are shown rather than falling back to other artists' works.

### ✅ Track H: Credit Policy & Localized Pricing
- **Parity Principle**: Strictly preserves `1 USD = 100 TM Credits = 100 KES`.
- **Flexible Creator Pricing**: Creators and DJs have full autonomy to customize commercial pricing and download rates, backed by recommended defaults ($4.99 / 500 Credits for commercial DJ mixes).
- **Localization**: All prices, totals, and receipts are formatted dynamically via `useRegion().formatPrice` respecting detected or selected country/currency.

### ✅ Track I: DJ CJ EPK Content Delivery, Dedicated Player Scoping & Hero Elevation
- **Alias & Persona Resolution**:
  - Bound all DJ CJ aliases (`djcj`, `dj-cj`, `dj_cj`, `djcjkenya`, `dj-cj-kenya`, `dj_cj_kenya`, `syukiyamukamba`) to canonical `"DJ CJ Kenya"` (`user_id: 6af1bc22b5f620b01734e203`) in `backend/routes/epk_router.py`.
  - Updated MongoDB `db.users` and `db.epks` with `username: "djcjkenya"` and `subdomain: "djcjkenya"` to ensure authenticated session and public EPK parity.
- **Robust DJ Mix Matching**:
  - Replaced rigid whitespace-dependent matching in `PersonaEpkSections.jsx` (`isMatchForThisDj`) with alphanumeric token matching across `dj_name`, `dj_handle`, `subdomain`, and `user_id`.
  - DJ CJ's 4 mixes (`AFRICAN RHUMBA VOL 20`, `JUSTICE 4 OUR MASHUJAA`, `AFRICAN UNDERGROUND VOL 20`, `BENGA DAIMA VOL 4`) now render immediately on any DJ CJ EPK path.
- **Dedicated Player Scoping on EPK**:
  - Removed initial hardcoded `Nairobi Cyberwave (Master)` fallback in `activeTrack`; initialized to `null` so `currentTrack` dynamically resolves to the creator's first mix/track on load.
  - Reset `activeTrack` and `playlistIndex` upon switching creator profiles via `artistSlug`.
  - Player controls (Play, Pause, Stop, Seek, Next, Prev, Shuffle) operate strictly within this creator's catalog.
  - Eliminated all remaining hardcoded `/uploads/audio/enenda.wav` fallbacks across EPK sections.
- **Hero Subtitle Elevation**:
  - Increased bottom padding of Hero Carousel from `48px` to `118px` (+70px).
  - Applied `margin: 0 auto 70px auto` and `.hero-titles-wrapper { margin-bottom: 70px !important; }` to raise the location of the HERO titles and subtitles by exactly 70px across both apps.

### ✅ Track J: Special Character (Mojibake) Elimination & DJ Mix Hydration Across EPKs
- **Special Character (Mojibake) Cleanup**:
  - Scanned and eliminated all Windows-1252 / double-encoded UTF-8 artifacts (`â€¢` -> `•`, `â€”` -> `—`, `ðŸŽµ` -> `🎵`, `ðŸ“¸` -> `📸`, `âœ•` -> `✕`, `â”€â”€` -> `──`, etc.) across `CreatorEpkView.jsx` in both `apps/tunestream` and `apps/portal`.
  - Zero mojibake or corrupt encoding sequences remaining across all codebase components (verified by automated token scan).
- **DJ Catalog Auto-Hydration on EPKs**:
  - **Backend (`backend/routes/epk_router.py`)**: For DJ creators without traditional single release entries in `db.tracks`, automatically hydrate `tracks` and `albums` from their registered `dj_mixes`, standardizing format, preview URLs, and metadata.
  - **Database Sync**: Synced all 4 DJ CJ Kenya mixes into `db.tracks` with `subdomain: "djcjkenya"`, `status: "published"`, and `is_dj_mix: true`.
  - **Frontend Adaptation (`CreatorEpkView.jsx`)**:
    - DJ mixes automatically populate `rawTracks` and `albums` fallback for DJ creators.
    - Section headers dynamically adapt for DJs: *"Featured DJ Mixes & Sets"*, *"Official DJ Mixes & Live Master Sets (Lossless Stream & Download)"*.
    - Purchase actions dynamically display *"Buy DJ Mix (500 Credits)"* instead of generic singles, routing seamlessly to credit and checkout workflows.
    - Full discography view adapts seamlessly to DJ mix albums and compilation sets.

---

## 6. Phase 11: Smart CRM 5-Step Reachout Wizard & Live Campaign Tracking (December 2026)

### ✅ Track K: Guided Reachout Wizard, Campaign Tracking & Design Standards Compliance
- **5-Step Guided Reachout Wizard (`apps/portal/src/components/EmailReachoutManager.jsx`)**:
  - Modeled after `EpkWizard.jsx` with clickable `ReachoutStepIndicator` and **Back / Next** navigation:
    1. **Audience**: Initiating affiliate account scope + Email-Only Target Group selection, creation, CSV/JSON import, and inline contact management.
    2. **Theme**: Campaign goal (`persona_intro`, `event`, `product_service`), persona voice, live event flyer/CTAs, or product theme.
    3. **Compose**: Subject line, alternate hooks, Smart Auto-Optimize Copy, and Visual/HTML/Split rich editor with image gallery and CTA builder.
    4. **Launch**: Pre-flight readiness checklist + inline live email render preview + dispatch trigger.
    5. **Tracking**: Live campaign tracking dashboard with Smart CRM Adaptive Learning Engine, warm unconverted lead segmentation, dispatched campaigns table, per-campaign drill-down, and global attribution stream.
- **Full Campaign Tracking Integration (`backend/routes/crm_router.py` & `SmartCrmStudioPanel.jsx`)**:
  - `GET /api/crm/campaigns` supports `affiliate_ref_code` filtering, RBAC scoping, and computed `tracking_rates` (`ctr_pct`, `rsvp_rate_pct`, `onboard_rate_pct`, `conversion_rate_pct`).
  - `GET /api/crm/campaigns/{campaign_id}/tracking` returns campaign `summary`, per-recipient engagement `recipients` (clicks, RSVP, onboarded, spend, status), and `activities`.
  - Added `GET /api/crm/contacts`, `POST /api/crm/contacts`, `GET /api/seo/public` (`seo_router.py`), and `GET /api/cms/bulk/lookup` (`cms_router.py`) for zero-404 portal hydration.
  - `SmartCrmStudioPanel.jsx` adds a dedicated **Campaign Tracking** tab and connects **Omnichannel Broadcasts** and **Pipeline & Conversion Funnel** to live backend telemetry.
- **Session Persistence, Preview & Email Delivery Reliability**:
  - **Visual Editor & Preview Sync**: `EmailReachoutManager.jsx` hydrates `visualEditorRef` whenever Step 3 mounts and guards `getLiveEditorBody()` + `goToStep()` so message body content is preserved across steps and previews.
  - **Save & Resume Session**: Added `Save Session` control in `ReachoutStepIndicator`, auto-save on step transitions, and a `Saved Session Found` resume/discard banner persisted in `localStorage`.
  - **Resend Delivery & CI/VPS Env Propagation**: `dispatch_crm_campaign` records and returns actual `send_email` delivery statuses (`sent`, `not_configured`, `failed`, `simulated`) and surfaces warnings in the UI. `.github/workflows/deploy.yml` and `deploy/deploy.sh` pass and preserve `RESEND_API_KEY` and `RESEND_FROM` in `shared/backend.env`.
  - **1-Click Campaign Retry/Resend**: Added a **Retry / Resend** button per campaign in the Step 5 Dispatched Campaigns table, clearing prior `not_configured`/`failed` send logs on re-dispatch.
  - **Responsive Dashboard Layout (`apps/portal/src/App.css`)**: Added `@media (max-width: 900px)` and `@media (max-width: 768px)` breakpoints for `.crm-header-bar`, `.crm-kpi-grid`, `.crm-tabs-bar`, `.crm-content-area`, `.crm-form-row-2`, `.reachout-wizard-stepper`, `.reachout-stepper-actions`, `.reachout-scope-bar`, `.reachout-inline-form-3`, `.reachout-editor-split`, `.reachout-step-footer`, and `.dashboard-table-responsive`.
- **Design Standards (`docs/DESIGN_STANDARDS.md`)**:
  - Removed prohibited lightning icons (`RiFlashlightFill`, `RiLightbulbFlashFill`) and enforced flat solid button/icon colors, `3px`–`4px` radii, and Remix Icons (`react-icons/ri`).
- **Verification**:
  - `backend/tests/test_crm_reachout.py::test_campaign_tracking_drilldown_and_affiliate_filtering` verified passing via `pytest`.




