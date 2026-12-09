# DEVELOPMENT_PLAN.md — TuneMavens

TuneMavens is a **music-business community + marketplace**. Marketplace
phases (1–10) handle transactions; interleaved community phases (2.5,
4.5, 5.5, 6.5) handle the social layer that makes the marketplace
self-reinforcing.

---

## Marketplace phases (1–10)

### Phase 1 · Foundation & Subdomains ✅ SHIPPED
FastAPI backend, Vite React frontend, shared JWT auth, Mongo persistence,
admin console with role-gated tabs, domain-mapping registry.

### Phase 2 · Consumer Audio System (TuneStream) ✅ SHIPPED
- High-fidelity `/stream` consumer audio player with -12 LUFS playback loudness calibration, 24-bit FLAC / 320kbps MP3 streaming, and cross-tab synchronization.
- Complete listener library persistence (`db.user_libraries`, `db.playback_history`): liked tracks collection, custom playlist crates with track management, and listening history.
- 1-Tap direct creator tipping flow with 95% to 100% net sovereign Split Cascade routing, zero recurring listener subscriptions, cryptographic receipt generation (`TM-TIP-2026-XXXX`), and live tipping ledger.
- 8GB smart offline crate cache metadata: device allocation headers, paired devices sync (Mobile, Desktop DAC Bridge, CarPlay), 24-bit FLAC manifests, and 30-day cryptographic license leases (`TM-LEASE-YYYYMMDD-XXXX`).
- Domain Routing & Build Pipeline: `tunestream.co` and `tunestream.tunemavens.com` registered in domain mapping registry, isolated build pipeline (`apps/tunestream/dist`), and automated tests (`backend/tests/test_stream_consumer.py`) passing 100%.

### Phase 3 · Creator Pipeline ✅ SHIPPED
- Publishing Election, Distribution Election, OnboardingStripe
- App Marketplace (Your Path / TuneMavens / Native / Intermaven)
- §9.8 AI Recommendation Agent (LLM primary + rules fallback)
- Contract Negotiation subsystem (locked vs negotiable clauses, invite,
  edit proposals, e-sign)

**Immediate follow-ups (P1) inside Phase 3:**
- Split `App.jsx` (~6,447 lines) into `/src/components/{dashboard, landing}`
  modules — marketplace already extracted to `phase3.jsx`.
- Raise the Emergent LLM key budget or swap to `gpt-5.4-mini` so the LLM
  layer actually serves traffic (currently rules layer answers 100%).

### Phase 4 · Record Label Console ✅ SHIPPED
- Roster CSV upload & Multi-file drag and drop audio file ingestion. ✅ SHIPPED
- Manual single-track catalogue uploader UI with validation checks. ✅ SHIPPED
- Catalogue list display showing splits, ISRCs, artist, and action shortcuts linking directly to Splits cascade, Sync licensing, and Domain hosting. ✅ SHIPPED
- Dashboard-wide utility panels search filtering and pagination navigation controls. ✅ SHIPPED
- Sub-brand Landing Pages: Customized dark-theme background colors, custom navigation menus, subdomain mapping alerts, Tidal-inspired sections for TuneStream, and admin configurator panel for promoted acts. ✅ SHIPPED
- Distribution Path C AI Catalogue Negotiation Wizard with multi-tier scope, split sliders, AI counter-offers, and locked agreement verification (`TM-DIST-PATHC-2026-VERIFIED`). ✅ SHIPPED
- Catalogue Acquisition & Recoupment Ledger (`/catalogue-acquisitions`) tracking advances, recoupments, unencumbered status, and cryptographic passports (`TM-ACQ-YYYY-XXXX`). ✅ SHIPPED

### Phase 5 · DJ Pool Engine ✅ SHIPPED
- Modularized DJ Pool component extracted to `apps/portal/src/components/dj/DJPoolPanel.jsx`.
- Camelot Wheel Harmonic Mixing filter (1A–12B) with automatic harmonic match detection (±1 energy step, relative keys).
- BPM range preset filters (Afro/HipHop, Amapiano, House, Techno) and live audition player preview with waveform progress.
- DJ Crate & Setlist Builder with harmonic transition flow analysis, 1-click Rekordbox M3U8, ASCAP/BMI/SAMRO cue sheet CSV, and batch ZIP export (`JSZip`).
- Dancefloor review gating modal (ratings, crowd response chips, set reviews) unlocking lossless 24-bit WAV downloads.
- Bootleg & Remix Clearance Hub with verifiable cryptographic certificate generation (`TM-CLR-YYYY-XXXX`), owner moderation, and DMCA immunity passport modal.
- End-to-end backend test suite (`backend/tests/test_djpool_engine.py`) passing with 100% assertions.

### Phase 6 · Sync Marketplace (SyncMavens) ✅ SHIPPED
- World Standards-inspired public landing page and interactive portal deployed at `syncmavens.com` (`apps/syncmavens`).
- 90/10 Pure Placement Waterfall compensation model ($0 catalog advances, 100% ownership retention by artists).
- Interactive AI Sync Match Simulator testing track acoustic metadata against broadcast briefs with breakdown scoring.
- Supervisor brief creation wizard, creator pitch submission flow, and live moderation ledger.
- Verifiable cryptographic sync licensing escrow certificates (`TM-SYNC-LIC-YYYY-XXXX`) and MyContracts integration.
- Unified backend endpoints (`/api/match/briefs`, `/api/match/pitch`, `/api/match/pitches/{id}/status`, `/api/match/simulate`, `/api/match/waterfall`, `/api/match/catalog`).
- Automated test suite (`backend/tests/test_sync_marketplace.py`) passing 5/5 tests.
### Phase 7 · Split Cascade Engine ✅ SHIPPED
- Sovereign TuneLedger 7-tier revenue waterfall and micro-royalty settlement engine (§9.32/§9.36).
- Real-time multi-currency conversion (USD, KES, EUR, GBP), M-Pesa B2C and Stripe Express dual-rail routing.
- Drag-and-drop distributor statement CSV parser and 1-click batch cascade settlement.

### Phase 8 · Escrow & Contract Module (MyContracts) ✅ SHIPPED
- Universal MyContracts Smart Legal Vault and Engagement Auto-Generator (§9.39) across Portal, TuneStream, and SyncMavens.
- 6 canonical templates from `COMPENSATION_AND_CONTRACTS.md` (§2 Publishing, §3 Distribution, Sync Licensing, Split Sheets, Live Escrow).
- In-app e-signature execution (elegance script + HTML5 touchscreen/mouse canvas) with `SIG-SHA256` tamper-evident seals and statutory consent.
- Milestone smart escrow management linked directly into creator payout balances (`payoutBalance`).
- Cross-portal state synchronization via custom DOM events and 1-click printable PDF legal export.

### Phase 8.5 · Ecosystem Localization & Multi-Currency Adaptation (Kenya Launch) ✅ SHIPPED
- Synergy Client-Side DOM Localization Engine (`window.SynergyLocalization`, `v=47`) deployed across `apps/portal`, `apps/tunestream`, and `apps/syncmavens` (§9.40 & `docs/LOCALIZATION_ARCHITECTURE_GUIDE.md`).
- Default Kenya (`KE`) market and Kenyan Shilling (`KES` / `KSh`) currency with instant switching across 8 global markets and 8 currencies (`KES`, `TZS`, `UGX`, `NGN`, `ZAR`, `USD`, `GBP`, `EUR`).
- 100% bidirectional English (`EN`) ↔ Kiswahili (`SW`) switching across all landing pages, 5-slide hero carousels, sidebar menu items, collapsed-sidebar tooltips, dashboard apps, and the entirety of all Blog, Help Center, In-App Documentation Modal, and Royalty Guide articles.

### Phase 8.6 · Affiliate System & Instant Onboarding ✅ SHIPPED
- Universal affiliate onboarding flow (`/affiliates`) with vanity referral codes (`?ref=YOURNAME`) and 90-day tracking cookies (`tm_aff_ref`).
- 3% to 12% revenue compensation waterfall calculator and payout rail options (M-Pesa STK, Stripe, PayPal, Unified Credits).
- Automatic login creation upon affiliate registration with role `affiliate` and single-use setup link dispatch.

### Phase 8.7 · Omnichannel Resend Transactional Communication Architecture ✅ SHIPPED
- Production Resend API integration (`re_9rng9mzj_...`) with automated test domain fallback (`TuneMavens <onboarding@resend.dev>`) for immediate verification.
- Persona-tailored welcome emails across all 9 canonical roles with deep dashboard links and one-time SHA-256 confirmation URLs (`/#/verify-email?token=...`).
- Cryptographic password recovery ingress on `LoginView.jsx` (`/#/set-password?token=...`) with single-use 72-hour tokens.
- Diagnostic outbox staging in MongoDB `email_outbox` capturing status, provider HTTP response, and sender telemetry.

### Phase 9 · Ad Injection Platform ✅ SHIPPED
- Dynamic Audio Interstitial Insertion Engine on TuneStream and Portal (`apps/tunestream/src/components/player/HiFiAudioPlayer.jsx`, `apps/portal/src/components/player/HiFiAudioPlayer.jsx`) with configurable playback track intervals (e.g. every 1–5 tracks) and unskippable countdown timer rings.
- Free-Tier / 0-Credit Listener Gating: Listeners with active non-expiring credits or VIP status stream 100% ad-free; always-free listeners receive targeted audio spots.
- Multi-Milestone Conversion Telemetry & Auditing (`POST /api/corporate/telemetry`) tracking impression start, 25%, 50%, 75% quartiles, 100% audio completions, and click-through vouchers in `db.ad_impressions`.
- Lossless Broadcast Audio Spot Streaming (`GET /api/corporate/ad-audio/{spot_id}`): Synthesizes high-fidelity 15s/30s broadcast WAV audio with harmonic chime progression for reliable continuous streaming.
- Corporate Brand & Traffic Manager Console (`apps/portal/src/components/CorporateAdsPanel.jsx`):
  - Live Campaigns management with 1-click active/paused flight status toggles.
  - Real-Time Telemetry & Funnel view with visual IAB progression funnel and live ingestion audit feed.
  - Dynamic Ad Insertion Governance with interval slider, frequency capping, and Interactive Audio Ad Audition Studio.
  - Established Ad Rate Cards (Pulse, Amplified, Culture Lead, Titan) with multi-currency pricing and instant credit booking.
- Cryptographically Verified Flight Delivery Certificates (`TM-AD-FLIGHT-YYYY-XXXX`) with audited impressions, completions, CTR, and SHA-256 tamper-evident verification seals.
- Automated Integration Test Suite (`backend/tests/test_ad_injection_platform.py`) passing 8/8 tests (30/30 platform total).
### Phase 10 · Media House Routing · ✅ SHIPPED
- **Deliverables**:
  - Broadcast Operations Command Suite (`apps/portal/src/components/MediaHousePanel.jsx`) with multi-station switching (FM Radio, Linear TV, Digital Satellite).
  - Playout rotation queue with Dayparting governance (Morning Drive, Midday Mix, Afternoon Rush, Evening Prime, Overnight Chill) and rotation tiering (`heavy`, `medium`, `light`, `ad_spot`).
  - Seamless Commercial Ad Insertion linking to Phase 9 Ad Flights.
  - Live On-Air transmission console with stem selector (`Clean Radio Edit`, `Master`, `Instrumental`, `Acapella`) and playout advancement.
  - Automated Statutory PRO Cue Sheet Generator: 1-click generation and certification formatted for ASCAP, BMI, MCSK, and SAMRO.
  - Cryptographically verifiable airplay certificates (`TM-BCAST-YYYY-XXXX`) and SHA-256 tamper-evident digital seals.
  - Pre-cleared broadcast stem catalog for rapid cueing.
  - Full Universal "Get Help" and "Ask AI" buttons embedded directly in the panel header, linked to the `media-house-routing-and-broadcast-syndication` documentation guide.
  - Automated Integration Test Suite (`backend/tests/test_media_house_routing.py`) passing 8/8 tests (38/38 platform total).

---

## Community phases (NEW — cross-cutting)

### Phase 2.5 · Identity & Roles ✅ SHIPPED
Ships alongside Phase 2. Turns the current single-role `users.role` field
into a first-class identity layer.

**Deliverables**
- Grouped `/for` tile picker ("Join TuneMavens as…") across 9 canonical roles (`creator`, `podcaster`, `label`, `dj`, `supervisor`, `media-house`, `corporate`, `consumer`, `vc`) with direct `/register?role=X` sign-up buttons (`vc` uses request-an-invite via `POST /api/crm/investor-inquiry`).
- One-screen persona landing pages for all 9 roles (`/for/creator`, `/for/podcaster`, `/for/label`, `/for/dj`, `/for/supervisor`, `/for/media-house`, `/for/corporate`, `/for/consumer`, `/for/vc`) using `PageHeader` hero images and the `"I am a…"` persona switcher.
- Streamlined `/register` flow: 1-step account creation (name, email/phone, password) when `?role=` is in the URL (2 steps when no role is selected), followed by the post-signup dashboard `OnboardingChecklistCard` (deferring payout details until first withdrawal).
- Verified pro badge system (admin-verified toggle on the user record).
- Role-based nav / feature gating in the dashboard with `roleAllowed` matrix.
- Single-use cryptographic email verification (`/#/verify-email?token=...`) with SHA-256 tokens and MongoDB `email_verified` tracking.
- One-time password setup links (`/#/set-password?token=...`) and forgot-password recovery.
- Backend: extend `users` model with `roles: string[]` (multi-role allowed), `pro_verified: bool`, and `email_verified: bool`.

### Phase 4.5 · Social Graph Foundation ✅ SHIPPED
Ships alongside Phase 4. The connectivity substrate everything else
plugs into.

**Deliverables**
- `follows` collection (`follower_id`, `followee_id`, `created_at`)
- `likes` / `subscribes` for creator/exec pages
- Activity event fanout: **listens, downloads, tips, deals** feed into
  each connection's home feed (respecting privacy)
- **2nd-degree discovery**: "You're 2 hops from Rick Rubin via Sarah"
- **Privacy Center** — per-signal toggles (listens, downloads, deals,
  follows, 2nd-degree visibility). Default: all public.
- Feed API + home-feed UI

### Phase 5.6 — DJ Mix Monetization, Track Extraction & Complete IP Clearance Engine ✔ SHIPPED
Ships as the authoritative DJ commercial publishing subsystem.
- **Dedicated DJ Mix Ingestion & Monetization Pipeline**: First-class continuous set publishing across Portal and TuneStream (`/api/dj/mixes` and `DJMixesManager.jsx`).
- **Waveform & Cue Sheet Track Extraction Engine**: Extracts individual track segments from long-form audio sets, calculates cue start/end timestamps, suggests acoustic metadata, and builds an interactive synchronized tracklist playlist that listeners can stream continuously or jump track-by-track.
- **Dual Sovereign Publishing Pathways**:
  - *Pathway A (100% Original IP)*: Instant sovereign release for DJs who produced all the music on the mix. Requires legal certification warranty (`SIG-SHA256`); bypasses third-party clearances and unlocks commercial sales immediately.
  - *Pathway B (Commercial Multi-Artist Compilation)*: For commercial sets containing third-party tracks. Enforces strict condition precedent: **Prior to having any sales, all IP owners must be in complete agreement**.
- **Promotional Free Streaming & Mandatory IP Owner Crediting**: For mixes that have not been cleared by all featured IP owners yet, these mixes are 100% completely free to stream in lossless quality. This policy serves two distinct purposes: (1) provides the curating DJ and featured recording artists instant global audience reach and exposure, and (2) affords invited IP owners and publishers the opportunity to experience the platform, audition track transitions, and evaluate split waterfall contracts firsthand before signing. All IP owners and artists are mandatory-credited across tracklists and player transport bars. Commercial paid sales remain strictly locked until 100% clearance is achieved.
- **Dedicated Streaming API (`GET /api/dj/mixes/{id}/stream`)**: Delivers stream URLs, playback mode flags (`streaming_mode: "free_promotional"` vs `"commercial"`), and verified `credited_ip_owners` attribution arrays.
- **Requisite Contracts & Tamper-Evident Signatures**: Integrated with the TuneMavens legal vault via official `dj_mix_clearance` template in `contract_templates.py`, producing binding digital agreements with `SIG-SHA256` cryptographic seals.
- **Clearance Email & In-Platform Messaging**: Dispatches rich branded HTML invitations with 1-click review and e-signature links to every track's IP owner (`send_dj_mix_clearance_invitation`).
- **Automated Split Cascade Distribution**: Retail purchase revenue is automatically split via the TuneLedger: 40% DJ Curation, 50% Track IP Owners Pool (pro-rated by duration or equal share), and 10% TuneMavens platform/statutory escrow administration.
- **Strict Commercial Sales Gate**: `/purchase` endpoint rejects un-cleared mixes with HTTP 403 Forbidden until 100% of rights holders have signed.
- **End-to-End Test Suite**: Complete test coverage in `backend/tests/test_dj_mixes_engine.py` passing with 100% assertions.

### Phase 5.5 · Community & Wall of Fame ✅ SHIPPED
Ships alongside Phase 5.

**Deliverables**
- `/community` route with a curated grid of featured figures and strict 4-rows max pagination (12 items/page).
- Each tile: profile thumbnail, short bio, social links, **auto-fetched featured YouTube video** (thumbnail via YouTube oEmbed, video pulled via YouTube Data API v3 `search.list` sorted by viewCount), **View EPK** button placed first on the row linking to their specific EPK (`/epk/:slug`), accompanied by **interactive micro social media icons** (Instagram, X/Twitter, YouTube, World Standards, LinkedIn, Website).
- **EPK Onboarding Prompt & Activation Workflow**: Inductees and registering creators are prompted to create a free EPK during onboarding as an optional final step (in `RegisterView.jsx`, dashboard AI wizard, and `WallOfFameClaimView.jsx`). Figures without an active EPK can also be invited via Communication Protocols (Resend Email, User Inbox, WhatsApp) and Intermaven Smart CRM (`POST /api/community/wall-of-fame/{profile_id}/invite-epk`).
- Dedicated Admin Management Console at `/admin/wall-of-fame` & `/community/admin`:
  - Luminary nomination & invite composer with real-time YouTube preview.
  - Multi-protocol induction dispatching across **Communication Protocols** (Resend branded HTML emails & WhatsApp) and automatic bidirectional synchronization with **Intermaven Smart CRM** (`db.crm_leads`).
  - Active invite management (1-click claim URL copy, re-send invite, revoke invitation token).
  - Live visibility switches (`visible: true/false`), YouTube metric refresh, and catalog pruning.
- **Unclaimed = hidden.** Tile becomes public only after the subject clicks the invite, completes the interests modal, and creates a free account.
- `featured_profiles` collection with state machine:
  `pending → invited → claimed | declined | expired`

### Phase 6.5 · CRM & Growth Engine 🟢 DONE
The outbound growth loop and multi-channel campaign dispatch engine.

**Delivered & Verified**
- **Admin Composer & Operations Suite** (`/admin` tab: `🚀 CRM & Growth Engine`)
  - Audience Cohort Segment selector (12 live segments with real-time Mongo aggregation counts)
  - Quick campaign presets (Creator Welcome, DJ Pool Launch, Sync Marketplace Brief, Tour Vault)
  - Default CTA routes mapped to segment role landings
- **Multi-Channel Dispatch Adapters**
  - `email` → Resend delivery pipeline with HTML branded wrappers and simulated sandbox logging in `db.email_outbox`
  - `in_app` → Native inbox notifications (`db.user_inbox`) with categorization, read state, and threaded replies
  - `social_dm` → Personalized Instagram / X direct outreach script generator with 1-click clipboard copy and "Mark as Sent" tracking
- **Campaign & Send Tracking Model**
  - `db.crm_campaigns` collection storing `segment`, `channels[]`, `subject`, `body`, `cta_label`, `cta_url`, `stats`
  - `db.campaign_sends` state machine per recipient with channel-specific delivery confirmation
- **User-Facing In-App Inbox (`/inbox` & `/community/inbox`)**
  - Accessible via topbar notifications dropdown footer (`Open Full Inbox ↗`), dashboard sidebar nav, and direct routes
  - Category filters (All, Campaigns, Deals, Announcements, Unread), unread counter badges, action buttons, and threaded real-time replies
- **Automated Verification**: `backend/tests/test_crm_growth.py` (4/4 pytest suites passed).

---

## Roadmap dependency map

```
Phase 1  ──►  Phase 2  ──►  Phase 4  ──►  Phase 5..10
                │              │
                ▼              ▼
             Phase 2.5    Phase 4.5 (social graph)
             (roles)         │
                             ▼
                          Phase 5.5 (Wall of Fame)
                             │
                             ▼
                          Phase 6.5 (CRM + inbox)
```

Community phases can technically ship in parallel with their host
marketplace phase — they only depend on Phase 2.5 (roles) being in place.

---

## Design principles

### Recommendation Agent (Phase 3 §9.8)

1. **Never block the user.** 15s LLM timeout, silent fallback to rules.
2. **Same output shape regardless of layer** (`source: 'llm' | 'rules'`).
3. **Signals grow over time.** Onboarding seeds, activity refines.
4. **Full-network vision.** Recommends across TuneMavens + Intermaven.
5. **Easy to retake.** Wizard is idempotent; hero shows "Retake wizard."

### Social graph (Phase 4.5)

1. **Public by default, private by choice.** Growth-first, but Privacy
   Center is one click from every profile.
2. **Activity is a first-class citizen.** Listens, downloads, tips, deals
   all fanout to connections' feeds (respecting privacy).
3. **2nd-degree is the moat.** The killer feature isn't "I follow Sarah,"
   it's "Sarah introduced me to the 3 deal-makers I need."
4. **Symmetric by design.** A supervisor and a fan see the same public
   profile. Pro badge signals authority without gating access.

### Wall of Fame (Phase 5.5)

1. **Curation over algorithm.** Admin elects; no ML ranking.
2. **Consent-gated visibility.** Tiles hidden until claimed.
3. **Zero-friction claim.** Invite click → interests modal → free account.
   The Wall of Fame is a *funnel*, not a Wikipedia.
4. **Real presence, not scraped.** YouTube integration surfaces the
   subject's actual current content, not a stale bio.

### CRM & Growth Engine (Phase 6.5)

1. **Composer once, channels many.** All channels share the same segment
   + template + CTA logic; only the delivery adapter differs.
2. **One third party.** Only email (Resend) touches an external API.
   Everything else is self-hosted or manual.
3. **CTAs route anywhere.** Default is the segment's role landing page,
   but any URL on the platform is a valid target.
4. **Editable everything.** Templates are drafts, not scripts. Admin can
   rewrite before sending.

---

## Third-party integration checklist

| Service | Purpose | Phase | Status |
|---|---|---|---|
| Claude Sonnet 4.6 (Emergent) | Recommendation engine | 3 | ✅ Integrated |
| YouTube Data API v3 | Wall of Fame video fetch | 5.5 | ✅ Integrated & Automated (Data API v3 with scraping & oEmbed fallback) |
| Resend | Email delivery for welcome, verification & CRM invites | 6.5 & 8.7 | ✅ Configured & Live Tested (HTTP 200 delivery verified via `delivered@resend.dev`, dynamic test domain fallback) |
| ~~Twilio~~ | ~~SMS~~ | — | ❌ Deferred (out of scope for launch) |
| ~~Instagram/X API~~ | ~~Social DM~~ | — | ❌ Never (copy-to-clipboard replaces API integration) |

---

## Unified Layouts & SyncMavens Frontend (Phase 6 Additions)

### Unified Backend Admin Layouts
1. **Ecosystem Parity:** All sub-utilities (TuneStream, SyncMavens) must utilize the identical collapsible sidebar (`dashboard-sidebar`), topbar (`dashboard-topbar`), profile cards, and copyright footer layout structure as the main dashboard portal.
2. **Contextual Branding:** Sidebar logos update automatically according to the active domain target (`TuneStream` logo for tunestream.co, `SyncMavens` logo for syncmavens.com, `TuneMavens` logo for main portal).
3. **Role-Driven Controls:** Menus and tab panels update dynamically according to the active workspace role (e.g. Creator vs Listener in TuneStream).

### SyncMavens World-Standards Frontend & Backend Support
1. **World Standards Role Model:** The public landing page at `syncmavens.com` is comprehensively modeled after World Standards "Get Signed" layout to pitch sync licensing opportunities (Netflix, HBO, FIFA, A24) to independent artists. We act as an easily accessible, barrier-free alternative.
2. **Compensation & Advance Model:**
   *   **Pure Placement Waterfall:** We utilize a 90/10 split cascade model (90% to creators, 10% administration/facilitation fee) instead of standard label/aggregator split shares.
   *   **No Catalog Advances:** To guarantee creators maintain 100% ownership control of their catalog publishing rights, **we do not offer upfront catalog sign advances at this stage**.
3. **Interactive Utilities:**
   *   **AI Sync Match Simulator:** A guest-accessible utility that simulates track metadata compatibility scores against active supervisor briefs and outputs a detailed match report.
   *   **Waterfall Splits Calculator:** A dynamic slider-based tool visualizing the sync fee distribution waterfall (Sync fee inputs, Writer/Producer splits, and showing $0 advances).
4. **Unified Sync Admin:** A prominent CTA button routes validated users into the unified sync dashboard containing operations (Briefs, Catalog) and transactions (Pitches, Ledger) views.
5. **Unified Backend Support:** The backend FastAPI server utilizes unified Mongo collections (`briefs`, `pitches`, `catalogs`) to synchronize licensing statuses and splits across all subdomains.

### Communications Hub & Audit Vault and Affiliate Referral Identifiers
1. **Collision-Free Affiliate Codes:** Every affiliate registration attaches a distinct 4-character alphanumeric unique identifier (e.g., `MARCUS-7K3P`, `AFROVIBE-9B2F`) ensuring immutable tracking across 90-day cookie windows.
2. **Cross-Persona Communication Protocols:** Comprehensive event triggers for key activities:
   - Credit balance reloads, spends, and awards wired directly into `TuneLedger` (`ledger_service.record_transaction`).
   - Security alerts on password modifications and setup.
   - Payout disbursement notices across M-Pesa, Stripe, PayPal, and Credits.
   - Affiliate commission awards on referree conversions.
   - Contract invitations, proposals, and cryptographic execution receipts.
3. **Audit Vault & Telemetry Hub:** Unified `communications` database collection with full message history, HTML rendered sandboxes, Resend API status codes, 1-click re-send capabilities, and compliance archiving.

---

## Universal In-App Knowledge Base & Contextual AI Copilot (Help & AI System)

### 1. Comprehensive Knowledge Base Articles (49 Ecosystem Guides)
A unified, multi-category documentation library synchronized across all 3 client web apps (`apps/portal`, `apps/tunestream`, and `apps/syncmavens`):
*   **Ad Injection & Brand Flights (Phase 9):** `ad-injection-and-conversion-telemetry` covering pre-roll, mid-roll, and post-roll audio insertion, pacing algorithms, and quartile analytics (`start`, `first_quartile`, `midpoint`, `third_quartile`, `complete`).
*   **Distribution Path C & Catalogue Buyouts (Phase 4):** `distribution-path-c-and-catalogue-acquisitions` detailing the 100% master & publishing acquisition waterfall, 3x–5x ARR multiples, and catalog escrow clearance.
*   **DJ Pool Engine & Dancefloor Clearance (Phase 5):** `dj-pool-engine-and-dancefloor-clearance` documenting BPM/Key transition detection, cue point tagging, promotional dancefloor clearance licenses, and pool credit access.
*   **TuneStream Offline Crates & Lossless Audio (Phase 2):** `tunestream-offline-crates-and-tipping` covering IndexedDB 8GB crate caching, 24-bit/96kHz offline playback, and direct fan tipping waterfalls.
*   **MyContracts Legal Vault & Escrow (Phase 8):** `mycontracts-legal-vault-and-escrow` documenting cryptographic SHA-256 agreement verification, automated milestone escrow disbursements, and dispute resolution locks.
*   **Wall of Fame & Milestones (Phase 5.5):** `community-wall-of-fame-and-epk-induction` detailing induction eligibility, verified stream milestones, and public EPK showcase integrations.
*   **Smart CRM & Inbound Lead Engine (Phase 6.5):** `crm-growth-engine-and-inbox` covering VIP buyer scoring, multi-channel lead tracking, and automated outreach sequencing.
*   **Localization & Multi-Currency Engine (Phase 8.5):** `ecosystem-localization-and-multi-currency` detailing dynamic FX rate caching across 10 global currencies, regional M-Pesa & SEPA routing, and language localization (English & Swahili).
*   **Media House & Broadcast Syndication (Phase 10):** `media-house-routing-and-broadcast-syndication` documenting linear TV and terrestrial FM cue clearance, satellite stems, and PRO compliance reporting.

### 2. Universal "Get Help" and "Ask AI" Topbar Action Buttons
*   **Synchronized Navigation Across All 3 Apps:**
    *   `apps/portal` (Main TuneMavens Portal, Port 3000): Action buttons embedded directly in `.dashboard-topbar-actions` and workspace headers.
    *   `apps/tunestream` (TuneStream HiFi Audio, Port 3001): Action buttons embedded directly in `.topbar-right` alongside 24-bit DAC and credit top-up controls.
    *   `apps/syncmavens` (SyncMavens Licensing Hub, Port 3002): Action buttons embedded in `.dashboard-topbar-actions` alongside search and persona switcher.
*   **Seamless In-App Experience:**
    *   **"Get Help" Button:** Opens the non-disruptive `InAppDocModal` reader directly within the user's active viewport without navigating away or discarding work. Includes contextual search, category navigation, helpfulness feedback, and shareable deep links.
    *   **"Ask AI" Button:** Opens the Ayo AI Copilot assistant with continuous User Lifecycle Memory (`userLifecycleMemory.js`), suggested prompt chips dynamically tailored to the user's current workspace tab, and active action pills linking directly to relevant tools.
    *   **Decoupled Event Architecture:** Powered by `tunemavens:open-help` and `tunemavens:open-ai` custom DOM events, allowing any component, footer link, or contextual tip across the entire suite to trigger immediate guidance.
