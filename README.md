# TuneMavens — Music Operations & Creator Ecosystem Suite

TuneMavens is a unified music business operating platform and creator web world ecosystem. It bridges independent creators, record labels, music supervisors, and everyday listeners through automated split calculations, LUFS mastering, sync curation, streaming distribution, and standalone creator web worlds with Mother-CMS integration.

Part of the **Intermaven Network**, TuneMavens shares unified authentication (SSO), non-expiring network credits, and cross-platform CRM leads with **tunestream.co**, **syncmavens.com**, and **intermaven.io**.

---

## 🚀 Microservices Architecture

The monorepo coordinates five interdependent microservices:

| Service | Directory / Package | Port | Purpose | Command |
|---|---|---|---|---|
| **Portal (TuneMavens)** | `apps/portal` | `3000` | Main TuneMavens portal, dashboard, and Creator EPK Web Worlds | `npm run dev:portal` |
| **TuneStream** | `apps/tunestream` | `3001` | Consumer streaming and lossless audio purchase portal | `npm run dev:tunestream` |
| **SyncMavens** | `apps/syncmavens` | `3002` | Music supervisor sync licensing and brief matching hub | `npm run dev:syncmavens` |
| **API Gateway** | `api-gateway` | `5000` | Express reverse proxy & legacy endpoints | `npm run dev:api` |
| **FastAPI Backend** | `backend` | `8001` | Core REST API, MongoDB data layer, Mother-CMS, CRM & AI engine | `python -m uvicorn server:app --port 8001 --reload` |

To start all services concurrently:
```bash
npm run dev
```

---

## 📦 Key Capabilities & Feature Suites

### 1. Standalone Creator Web Worlds (EPK)
- **Tri-Domain Ingress:** Creators can deploy their live web world across `tunemavens.com`, `tunestream.co`, and `syncmavens.com` under their custom subdomain or verified domain.
- **Dynamic SEO:** Dedicated Site Name and Tagline configuration dynamically controls `<title>`, meta tags, and open-graph previews.
- **Contextual Hero Carousel:** Multi-slide hero banners with 3-line music business hierarchy and AI prompts tuned to creator persona and genre paths.
- **Animation Modes:** Supports both dynamic multi-phase stagger (`anim-synergy`) and sequential fade (`anim-fade-seq`).
- **Social Account Sync:** Multi-network URL validation and live sync checks across Spotify, Apple Music, YouTube, Instagram, and TikTok.
- **Smart CRM Lead Routing:** Booking requests and fan inquiries route straight into Intermaven Smart CRM (`/api/crm/leads`).

### 2. Mother-CMS Live Studio, Setup Wizard Modals & Catalogue Management
- **Backend-Native CMS:** Powered by `backend/routes/cms_router.py` with layouts persisted in MongoDB (`cms_layouts`).
- **Immutable Snapshot History:** Every save writes an immutable snapshot to `cms_layout_history` with complete rollback capabilities (`/api/cms/epk/{subdomain}/rollback/{version}`).
- **Dedicated Album & Track Editing Suite (`managerSubView === 'album-edit'`):** Complete album tracklist management, inline audio playback per track, individual title/ISRC/duration editing, track deletion with auto re-indexing, and 1-click artwork editing directly from catalogue rows.
- **Collapsible Ingestion Sidebar:** Left-hand catalogue ingestion sidebar collapses/unfolds with `<RiMenuFoldLine />` / `<RiMenuUnfoldLine />` to maximize data table screen real estate.
- **Discography Hub & Ingestion:** Unified single/album/stems management with 1-click AI Cover Generation, direct audio master links, and a Bulk CSV Catalog Ingestion tool for labels and publishers.
- **Modal Setup Wizards:** Four comprehensive, full-screen modal onboarding workflows with backdrop blur:
  - *Discography Setup Wizard* (5 steps: Metadata, Audio/Stems, Artwork, Publishing/Credits, Review & Ingest)
  - *Store & Merch Setup Wizard* (4 steps: Basics, Multi-Image Carousel, Specs, Pricing/Stock)
  - *Press & EPK Setup Wizard* (4 steps: Headline Hook, Quotes, Tech Rider Specs, PDF Export)
  - *Tours & Shows Setup Wizard* (4 steps: Venue, Dates/Doors, Multi-Tier Tickets, Flyer/Lineup)
- **Rich AI Narrative Bio:** AI-assisted bio generator with rich text image and video embedder (`handleInsertMediaToBio`).

### 3. Dedicated Event & Album Pages with Commercial Protocols
- **Full Event Showcase:** Dedicated page (`activeTab === 'event-detail'`) featuring high-res flyers, venue metadata, multi-tier ticketing (GA, VIP, Meet & Greet), comprehensive card fields, M-Pesa STK push, and digital QR ticket passes.
- **Full Album Showcase & Global Player:** Detailed liner notes, analog synth specs, and uncapped continuous full-length audio streaming with butter-smooth 60fps time scrubber (`requestAnimationFrame` + CSS linear transitions).
- **Commercial Tiering:** "Buy Full Album ($9.99 / 50 Credits)" open to all fans; "Buy Stems" restricted to industry practitioners with 1-click role verification.
- **Universal In-Context Top-Up:** Immediate modal top-up with quick packs and a custom amount slot enforcing minimum $5.00 USD (USA/Global) and minimum KES 200 (Kenya/East Africa).
- **Fan Playlists & Vault:** Fans create and manage custom playlists and access purchased songs in "My Library & Playlists".

### 4. Native Intermaven Smart CRM Studio (Port 8001 Backend)
- **Native Studio Panel:** High-performance native component (`SmartCrmStudioPanel.jsx`) connected directly to `/api/crm/contacts`, `/api/crm/campaigns`, and `/api/crm/leads` on Port 8001.
- **Zero-Error Microservice Connection:** Speculative port 8080 calls made conditional on `VITE_INTERMAVEN_CRM_URL`, preventing browser console connection refused errors.
- **Audience & Fan Leads Table:** Filter by channel (WhatsApp, SMS, Email) with direct simulated STK/SMS push and email dispatch.
- **Omnichannel Broadcast Dispatcher:** Send targeted broadcasts via WhatsApp (98% open rate), SMS/STK, or rich email with live dispatch logs.
- **Fan Playlists Analytics:** Monitor fan-curated playlists created via the public EPK.

### 5. Design Standards & Visual Identity
- **Analogous High-Contrast Notifications:** Deep midnight navy base (`#071d2c`) with vibrant 1.5px cyan/emerald borders (`#00f0ff`), left 5px solid highlight indicator strip, and high-contrast tag pills.
- **Strict Flat Colors Standard:** Buttons and icons across the ecosystem strictly use solid flat colors; all gradients on `<button>` elements, icon vectors, and icon container badges are eliminated platformwide for visual clarity.
- **Corporate Advertising & Sponsorships Engine:** Complete commercial ad rate platform (`/for/corporate`) with live CPM calculations, spot duration options (15s/30s audio), campaign telemetry tracking (`/api/corporate/*`), and admin console (`CorporateAdsPanel.jsx`).
- **In-App Contextual Help Overlays & Zero Route Disruption:** Dedicated `'need help - view docs'` and `'ask ai'` controls located directly inside each app workspace (`.admin-app-header-bar`). Opens articles in-place via React Portals, completely eliminating route changes and preserving active workspace states.
- **AI Prompt Assistant with Full Lifecycle Memory:** AI Copilot centered in viewport with persistent tracking of user lifecycle actions, credits, catalog metadata, and conversation history (`userLifecycleMemory.js`).
- **AI Hero & Header Image Live Synchronization:** Real-time bi-directional synchronization between Mother-CMS (`db.cms_layouts`) and public EPKs (`db.epks`), cache-busting HTTP headers, and instantaneous frontend event bus updates.
- **40% Header Image Luminance Boost:** Header banners across interior pages and Creator Web Worlds apply `filter: brightness(1.4)` (hover `brightness(1.55)`) with lightened overlays for maximum visual punch and legibility.
- **Strict 1280px Grid:** All content below the hero section across TuneMavens is locked to `max-width: 1280px; margin: 0 auto;`.
- **Split Cascade Ledger:** Ingest statement CSVs and calculate cascading splits for writers, producers, and labels.
- **Sync Brief AI:** Parse creative scripts into supervisor-friendly tags (BPM, mood, instrumentation, vocal type).
- **Mastering Brief AI:** Target loudness matching (LUFS) and peak reference compliance.
- **Unified Network Credits:** Single balance shared across TuneMavens, TuneStream, and the Intermaven network.

### 6. Layout & Design Standards
- **Strict 1280px Content Constraint:** All page content below the hero section across TuneMavens (`.container`, `.landing-content-split`, interior pages, and EPK views) is strictly bound to `max-width: 1280px; margin: 0 auto;`.
- **Typography & Theme:** Sansation typeface with flat dark ink backgrounds and neon accents (`--cyan: #22d3ee`, `--purple: #8b5cf6`, `--amber: #f59e0b`).

### 7. Release Operations, Storage Quotas & Creator Monetization
- **Roster Ownership Isolation & Cross-Catalogue Access:** Non-admin creators/managers view and manage their assigned rosters. The "Entire Platform Catalogue" view is open for comprehensive cross-creator catalogue exploration with sorting (Title, Artist, Streams, Year, Date) and dedicated grid pagination controls (6, 12, 24 items per page).
- **Bulk Ingestion Studio 4-Step Verification Wizard (`BulkCatalogueIngestModal.jsx`):** 4-step guided verification workflow (Input Source -> Batch Multi-Artist Config -> Interactive Verification Grid with audio stem preview player -> Destination Preview & Ingest) supporting primary artists, featured artists, and collaborators with automatic display name formatting.
- **EPK Builder Wizard Live Data Preselection (`EpkWizard.jsx`):** Automatically rehydrates live creator metadata from MongoDB across all 8 wizard steps on launch, preventing data loss and providing seamless in-place editing.
- **Media Storage Quotas & In-Modal Multi-Protocol Purchases (`CmsAssetsStudio.jsx`):** 500 MB base quota with real-time storage tracking, package upgrades (+500 MB, +1 GB, +5 GB), and an integrated credit top-up tab supporting Stripe Card, M-Pesa STK Push, and PayPal payments without exiting the modal.
- **AI Prompt Styles Studio (`DashboardCmsStudio.jsx` & `AiArtPromptModal.jsx`):** MongoDB-persisted styles (`db.ai_styles`) managed via the CMS Overview tab, providing live CRUD capabilities and dynamically powering artwork generation prompts across the platform.
- **Zero Lightning Icons & Universal Backdrop Modal Dismiss:** Complete elimination of lightning/flash icons in accordance with design standards, and universal outside-click backdrop dismissal on all modal overlays.
- **Persistent User Settings:** User profile metadata (name, email, brand, country, bio) persists to MongoDB via `PUT /api/users/me` across logins and reloads.

### 8. Editorial & Creator Blog with Registered User Commenting
- **Flagship Masterclass Series:** 8 in-depth editorial articles covering waterfall accounting vs. 50/50 splits, sync licensing commercial cue specs, mastering LUFS and true-peak compliance, creator web worlds vs. link-in-bio, cashless live touring & M-Pesa escrow, mechanical vs. performance royalties, omnichannel fan CRM, and ethical studio GenAI.
- **Registered User Commenting & Community Discussions:** Authenticated commenting engine allowing registered creators, producers, and supervisors to participate with role badges, verified tags, and like counters. Unauthenticated guests view threads with an invitation gateway card to sign in.
- **Strict 3px Border Radius Standard:** All article cards, comment boxes, input fields, category filters, and action buttons adhere strictly to the 3px border radius specification.
- **Full Backend & Client Mirror Architecture:** Powered by FastAPI (`/api/blog/*`) with MongoDB persistence and full client-side mirror data (`blogArticles.js`) for zero-latency loading and offline resilience.

---

### 9. Cross-Tab Media Player Intelligence & Autoplay Control
- **Cross-Tab Audio Synchronization (`playbackSync.js`):** Multi-tab coordination via `BroadcastChannel`, `localStorage`, and FastAPI `/api/stream/active-playback` fallback.
- **Frontend-Only Autoplay:** Unprompted autoplay on page load is restricted exclusively to public frontend tabs; backend tabs remain paused until explicitly triggered.
- **Backend Selection Override:** Explicitly starting playback in the backend or any secondary tab halts playback in all other open instances.

### 10. Creator Taste Profile & Discovery Onboarding
- **Creator Onboarding Modal (`OnboardingTasteModal.jsx`):** Allows users to select their favorite creators and artists from an authoritative roster alongside genres and vibes.
- **Backend Taste Profile Editor:** Settings panel in `PlayerDashboard` allows viewing, adding, and removing preferred creators.
- **Personalized Playlist Algorithmic Mix:** `/api/stream/personalized-playlist` interleaves tracks matching the user's preferred creators and genres.

### 11. Persona-Tailored EPKs & VC Discover Suite
- **Persona-Tailored Web Worlds:** Dynamic navigation and section layouts for podcasters, DJs, producers, record labels, and recording artists (`PersonaEpkSections.jsx`).
- **VC Discover Creators App (`VcDiscoverCreatorsApp.jsx`):** Multi-persona creator discovery with growth projections, streaming velocity, and contract underwriting workflows.
- **Split Cascade & CRM Data Isolation:** Underwriters only access creator data covered under active contracts.
- **Permanent Credit Exemption:** VC/Investor accounts are permanently exempt from credit limits and reload reminders.

### 12. Sovereign Payment Gateways, M-Pesa STK Push & TuneLedger Settlement
- **Live M-Pesa Daraja STK Push & Verification:** Direct handset PIN prompts via Safaricom Daraja STK Push (`/api/payments/mpesa/stk-push`) across East Africa. Users receive instant prompts on their mobile phones to enter their M-Pesa PIN, with live polling (`/api/payments/mpesa/status/{checkout_id}`) and Daraja STK push query verification (`/mpesa/stkpushquery/v1/query`) enforcing that money is deducted before credits are granted.
- **Card Payment Authorization & Real Charging:** Secure card charging (`/api/payments/reload-credits`) validating 13–19 digit cards, CVC, and expiry with Stripe tokenization and real charge execution (`stripe.Charge.create`). Declines and unconfigured gateways immediately reject reloads with zero credits granted.
- **Server-Authoritative Pricing & Complete Anti-Bypass:** Complete elimination of client-side mock additions, mock PIN confirmation bypasses, and unverified fallback credits. Reload packages are strictly derived from server package tables; client-provided credit amounts or manipulated price figures are rejected.
- **TuneLedger Cryptographic Audit Trail:** Every credit deposit, tip, and split generates an append-only, immutable transaction in `db.credit_ledger` via `ledger_service.record_transaction`.

---

## 🛠️ Build & Verification

```bash
# Build all workspaces
npm run build

# Build portal specifically
npm run build --workspace=portal

# Run tests
npm test
```

---

## 📚 Documentation Reference

- **[docs/DOCUMENTATION.md](docs/DOCUMENTATION.md)** — Canonical technical reference (§9.1 to §9.38).
- **[docs/DESIGN_STANDARDS.md](docs/DESIGN_STANDARDS.md)** — Design tokens, component specs, and styling protocols.
- **[docs/ECOSYSTEM_ARCHITECTURE_AND_FLOWCHART.md](docs/ECOSYSTEM_ARCHITECTURE_AND_FLOWCHART.md)** — Complete ecosystem flow and microservices diagram.


### 12. Persona Brand Harmonization & Unified Logo Scale
- **Revised Persona Product Brands:** Podcasters (**Tunepod**), VCs (**Tune Capital**), Corporates (**Tunecorp**), Record Labels (**Tunelabel**), Media Houses (**Tunemedia**), and DJs (**tunedj**) each featuring distinct analogous accents matching their landing page themes.
- **120% Icon Sizing Standard:** Synchronized chevron icon height to 120% of wordmark font height (40px icon vs 33px font), vertically centered platformwide.
- **Perfect For Carousel Integration:** Homepage carousel and role directories updated with authoritative persona brand assets.


### 13. Music Supervisor Dynamic Licensing & Zero-Package Architecture
- **Zero-Package & Zero-Credit Protocol:** Supervisors never pay for packages, credits, or subscriptions. Full discovery suite (search, AI scene brief matching, cutting room stem auditions, playlists, cue sheet generation) is 100% free.
- **Per-Track Dynamic Licensing:** Transparent licensing calibrated strictly by Production Use Case (Film, TV, Commercial, Gaming), Territory (Regional, Continental, Worldwide), Term/Duration (1-Year, 3-Year, Perpetuity), and IP Tier.
- **In-App Deal Desk Negotiation:** Supervisors submit custom offers, negotiate counter-offers with rights holders, and close deals securely under TuneLedger escrow.
- **SyncMavens Green Brand Harmonization:** Harmonized `syncmavens-logo.png` to Emerald Green (`#10b981`) matching the SyncMavens landing page theme.

### 14. Technical Foundation Specification v1.3 Hardening & Launch Verification
- **Production Startup Security Guards**: Refuses startup in production if `MONGO_URL` is unreachable (blocking in-memory mock fallback), if `JWT_SECRET` is insecure or default, if CORS uses wildcards, or if cookies lack `Secure=True`.
- **Health Check Introspection**: `/api/health` reports active `database_mode` (`"mongodb"` vs `"mock"`).
- **Pinned Dependencies & CI Suite**: Full requirements manifest pinned in `backend/requirements.txt`, with continuous integration in `.github/workflows/ci.yml` and pre-deploy test verification in `.github/workflows/deploy.yml`.
- **TuneLedger Safe Balance Reconciliation**: Opening balances initialized automatically for pre-existing credit holders; `reconcile_user_balance()` safeguards user balances from accidental zeroing under `auto_repair`.
- **100% Credit-Only Billing**: All monthly recurring subscription wording removed in favor of non-expiring one-time credit top-up packages across all documentation, registration, and landing views.
- **Per-Audience Prerender & Canonical Scheme**: Semantic HTML generated for all 9 canonical roles (`/for/creator`, `/for/label`, `/for/dj`, `/for/media-house`, `/for/supervisor`, `/for/consumer`, `/for/corporate`, `/for/podcaster`, `/for/vc`) and hub (`/for`), with 301 redirects from legacy `/for-*` URLs in FastAPI and nginx.
- **Verified Audio Streaming Defaults**: TuneStream streaming defaults to 96 kbps AAC data-saver profile for East African mobile data savings, reserving uncompressed FLAC for opt-in Wi-Fi streaming.

### 15. DJ Mixes & Sovereign Clearance Engine, 3 Creation Formats & Localized Pricing
- **3 Distinct DJ Creation Formats & Monetization Pathways (`DJMixesManager.jsx` & `backend/routes/dj_mixes_router.py`)**:
  1. **Curated DJ Mixes (Multi-Artist Sets)**: Continuous mixes featuring third-party songs. In the event that any song has not been cleared yet, the mix streams 100% completely free with strictly zero selling and full mandatory accreditation to each creator/IP owner. Commercial paid downloads unlock automatically upon 100% agreement execution (**40% DJ / 50% Track Owners Pool / 10% Platform**).
  2. **DJ Remixes / Reworks with Original Beats**: A new version of an original song produced with the DJ's originally created beat. Prior to clearance from the original song's IP owner, the rework streams 100% completely free with mandatory attribution and zero selling. After the rights holder executes the clearance agreement (`dj_remix_clearance`), it unlocks to be sold and/or streamed with an agreed split cascade (**50% DJ Beatmaker / 40% Song Rights Holder / 10% Platform**).
  3. **100% DJ Original Creations & Mixes**: Continuous mixes and musical productions that are entirely the DJ's own original compositions, beats, and production. Zero third-party clearances required. Monetized immediately from day one with **90% Sovereign DJ Payout** (10% Platform Fee).
- **Free Promotional Streaming Until Clearance & Mandatory IP Crediting**: Sets pending complete IP clearances stream completely free in lossless audio, maximizing DJ and artist exposure while giving invited IP owners the opportunity to experience TuneMavens, hear their track in context, and review split waterfalls before signing. All featured IP owners are fully credited.
- **Contract Dispatch & Automated Transactional Notifications**: Automated generation and dispatch of digital clearance agreements (including specialized `dj_remix_clearance` templates), with customized email notifications outlining the beat rework and split unlocks.
- **Rights Owner Communications & Prior-Agreement Enforcement**: Integrated Rights Owner Comms Hub allowing DJs to track clearance statuses, update contact details, send 1-click clearance reminders, message rights owners directly, and prevent unauthorized mix sales until all third-party tracks are cleared.
- **Full Multi-Currency Localization (`KES`, `USD`, `NGN`, `ZAR`, `EUR`, `GBP`)**: Complete pricing localization across mix uploads, catalogue cards, royalty split previews, revenue analytics, and M-Pesa STK Push / TM Credits / Card checkout.
- **DJ Mixes Grid Pagination**: Bottom pagination controls (`3 / 6 / 9 / 12 per page`, `Prev`/`Next`, numbered page buttons, and live item range indicator).
- **AI Wizard Need-Based App Recommendations (`phase3.jsx` & `recommendation_engine.py`)**: Parses structured answers and custom freeform notes from the AI Onboarding Wizard to generate tailored app recommendations and custom rationales inside an interactive post-wizard results view.
- **TuneStream DJ Mixes Category (`apps/tunestream/src/App.jsx` & `NativeAppLandingView.jsx`)**: Dedicated `DJ Mixes & Sets` navigation section, Explore filter pill (`🎧 DJ Mixes`), and public landing filter with full tracklist attribution and Hi-Fi playback.
- **Icon-Only Dashboard Topbar (`App.jsx` & `App.css`)**: Streamlined top header action controls into hover-tooltip icon buttons while preserving full labels on the Account Type pill, Notification Bell, and Master Admin badge.

### 16. Canonical Persona Registration Routing, DJ Mix Ingest & Catalogue Machine Hardening
- **Persona-Specific Dashboard Routing Matrix**: Seamless registration and sandbox onboarding for all 10 canonical personas (`consumer`, `creator`, `label`, `dj`, `studio`/`supervisor`, `corporate`, `media`/`media_house`, `podcaster`, `vc`/`investor`, `affiliate`), routing each persona directly to their designated dashboard console.
- **Selective Free EPK Opt-In**: The "Free EPK" setup step is reserved specifically for Creators and Podcasters; non-EPK personas bypass the step directly to their core workspace.
- **Per-User App Storage Isolation**: Eliminates session cache-bleed by ensuring fresh accounts without stored records cleanly adopt persona-specific `roleDefaults`.
- **DJ Mix Upload Engine Hardening (`DJMixesManager.jsx` & `backend/routes/dj_mixes_router.py`)**:
  - Instantaneous audio upload validation upon file drop without waiting on asynchronous metadata decoding.
  - Full Pydantic `tracklist` schema preservation for manual/extracted playlists.
  - Demo/sandbox authentication fallback ensuring seamless unauthenticated or demo test sessions.
  - Singular and plural `/request-clearance` endpoint aliasing.
- **Catalogue Machine Audio Ingestion Verification (`CatalogueWizard.jsx`, `BulkCatalogueIngestModal.jsx`, `catalog_router.py`)**:
  - Verified multi-track and single-release wizard ingest into MongoDB `db.catalog_tracks`, `db.releases`, `db.epks`, and `db.cms_layouts`.
  - Frontend components hardened with proper Bearer token headers and unified API base prefixes.

### 17. Legal & Compliance Suite, Menu Placements & Mandatory Onboarding Verification
- **Canonical Legal & Compliance Policies (`/privacy`, `/terms`, `/cookies`, `/refund`, `/legal`)**: Comprehensive, industry-standard policies tailored for music rights, master/composition sync licensing, credit reloads, and streaming distribution under dual Kenya (KDPA 2019 / Nairobi) and United States (Delaware) jurisdictions. Includes digestible "In Plain English" summaries alongside formal legal clauses.
- **Responsive Multi-Workspace UI**: Deployed across `portal`, `tunestream`, and `syncmavens` featuring sticky Table of Contents navigation, policy tab switching, deep-link sharing, dedicated print stylesheets, and strict 1280px container alignment.
- **Global Footer & Menu Integration**: Replaced legacy placeholder links across all workspace footers and navigation dropdowns with direct router links to Privacy Policy, Terms of Service, Cookie Policy, Refund Policy, and Legal & Compliance hub.
- **Mandatory Onboarding Agreement Enforcement**: Integrated required Terms and Privacy agreement gates with in-modal policy readers inside the Creator Onboarding Wizard (`OnboardingWizardModal`), Listener Onboarding Modal (`OnboardingTasteModal`), and User Registration views across all apps.

### 18. TuneStream Podcast Streaming Hub: Minimum Floor Enforcement (Ksh 50+ / USD 1+), Direct Dual-Rail Fan Tipping Protocols & Podcaster Studio Integration
- **Platform Minimum Floor Enforcement (`TipPodcasterModal`, `PodcastStreamingHub.jsx`)**: Enforces the official minimum platform floor of **Ksh 50+ (50 Credits) for Kenya** or **USD $1.00+ (100 Credits) for Global/USD** (1 Credit = 1 KES = $0.01 USD). Button labels across cards, episode drawers, and hero banners explicitly reflect the localized floor with `+` sign notation (`Tip Host (Ksh 50+)`, `Tip Hosts (Ksh 50+ / 50+ Credits)`).
- **Viewport-Bounded Themed Modal with Custom Slot & Stepper Arrows**: The direct tipping modal is strictly bounded to the viewport (`maxHeight: min(90vh, 760px)`) with themed amber/navy scrollbars (`#f59e0b` / `#070b1a`). Listeners can select preset tiers, use `−` / `+` arrow steppers, or type custom credit amounts directly into the slot (min 50) with live recalculation of the 95% creator split cascade.
- **Direct Dual-Rail Fan Tipping & Split Cascade Settlement (`/api/podcasts/{slug}/tip`, `stream_service.py`)**: Fan tips execute double-entry ledger settlement on TuneLedger with 95% net creator credits distributed atomically across podcast co-hosts, producers, and sound labs according to the show's Split Cascade (5% TuneMavens platform routing fee). Insufficient balances trigger in-context credit reload prompts. Backend rejects sub-floor requests with HTTP 400.
- **Ecosystem Communications Audit Vault (`db.communications`)**: All settled podcast tips automatically record structured audit receipts with unique tokens (`TM-TIP-2026-XXXXX`), logging creator details, fan identities, and split waterfalls into the communications audit vault.
- **TuneMavens Podcast Studio Routing & Portal Access**: The "Open TuneMavens Podcast Studio &rarr;" action connects directly inside the consumer experience (`?view=podcaster-studio`), opening `PodcasterStudioWorkspace` with broadcast mastering and EPK ad tools, while also offering an external 1-click link to the full creator portal (`http://localhost:3000/#/dashboard?role=podcaster&tab=podcaster-studio`) and wiring dashboard tab transitions.
- **Complete Functional Termination**: Verified that all podcast EPK modals, guest booking & sponsor pitch submissions (`/api/podcasts/{slug}/book-guest`), RSS 2.0 syndication feeds (`/api/podcasts/{slug}/rss.xml`), standalone EPK routing (`#/epk/{slug}?persona=podcaster`), chapter seek jumps, synchronized transcript view toggles, and episode streams terminate to their intended destinations with zero broken links.

### 19. Portal Studio Dashboard Routing, Crash Resolution & Active Persona Precedence
- **Dashboard Crash Recovery (`ReferenceError: activeUser is not defined`)**: Resolved top-level route tree evaluation crash where `AppContent` in `apps/portal/src/App.jsx` attempted to access `activeUser` (which is scoped exclusively to `DashboardView`), gracefully falling back to `sessionUser?.credits ?? 150`.
- **Active Persona & Tab Precedence**: Explicit query parameters (`role=podcaster` and podcaster tabs such as `podcaster-studio`, `podcaster-overview`, `podcaster-episodes`) take immediate priority over stale cached persona values in `localStorage`, automatically activating the Podcaster Studio persona, sidebar navigation, and workspace consoles.
- **Cross-App & In-App Navigation Integrity**: "Open in Portal Studio" seamlessly routes directly to `#/dashboard?role=podcaster&tab=podcaster-studio` on port 3000 via hash navigation, and from TuneStream on port 3001 with full cross-origin tab termination.

### 20. Catalogue Advisory, Explicit Lyrics Ingestion & Cross-Platform Badging
- **Catalogue Ingest Wizard Advisory Options (`CatalogueWizard.jsx`)**: On the Writers & Splits step, creators and labels can select between **Clean** (Radio Friendly) and **Explicit Lyrics** (Parental Advisory). In the absence of this selection, the explicit badge is omitted.
- **Industry Standard Explicit Badging (`ExplicitBadge.jsx`)**: Shared modular component rendering industry standard `[E] EXPLICIT` badges across portal and streaming applications with three variants (`badge`, `cover`, `standard`).
- **Matching-Width Badge Architecture**: In TuneStream (`apps/tunestream`) and Portal (`apps/portal`), explicit releases display the black (`#000000`) explicit badge directly stacked above the purple `Album` or green `Single` format pill with exact matching width (`align-items: stretch`).
- **Backend Track-to-Release Rollup (`catalog_router.py`)**: Multi-track albums automatically evaluate track-level explicit flags, rolling up release-level explicit advisory across `/api/catalog/albums` and `/api/catalog/tracks`.

---

## 🌐 Production Deployment & VPS Infrastructure (`srv2178148.hstgr.cloud`)

- **Port Reservation:** Port **`8001`** (`127.0.0.1:8001`) is permanently reserved for the TuneMavens FastAPI backend (`tunemavens-backend.service`). *(Intermaven runs separately on port `8005`.)*
- **Nginx Reverse Proxy & Static Roots (`/etc/nginx/conf.d/tunemavens.conf`):**
  - `tunemavens.com` (Portal): `/opt/tunemavens/domains/tunemavens.com/hbuilds/last-source/apps/portal/dist`
  - `tunestream.co` (TuneStream): `/opt/tunemavens/domains/tunemavens.com/hbuilds/last-source/apps/tunestream/dist`
  - `syncmavens.com` (SyncMavens): `/opt/tunemavens/domains/tunemavens.com/hbuilds/last-source/apps/syncmavens/dist`
  - `api.tunemavens.com` & `/api/`: `proxy_pass http://127.0.0.1:8001;`
- **Automated Sync on Push to `main`:** `.github/workflows/deploy.yml` runs `deploy/deploy.sh`, which builds all three Vite workspaces with `VITE_API_BASE_URL=https://api.tunemavens.com` and atomically syncs the `dist/` bundles to both `/opt/tunemavens/dist/<app>` and `/opt/tunemavens/domains/tunemavens.com/hbuilds/last-source/apps/<app>/dist`.
- **CORS Configuration:** `backend/config.py` and `backend/server.py` allow `withCredentials: true` requests from `tunemavens.com`, `tunestream.co`, `syncmavens.com`, `intermaven.io` (and `www.*` / subdomains), local dev (`localhost:3000`, `localhost:3005`, `127.0.0.1:*`), plus any comma-separated origins in `CORS_ORIGINS`.
- **Render / Split `MONGO_*` Support:** To avoid Render UI paste-truncation of long `MONGO_URL` strings, `backend/config.py` assembles `MONGO_URL` automatically from `MONGO_USER`, `MONGO_PASSWORD` (URL-encoded via `quote_plus`), `MONGO_HOST`, `MONGO_SCHEME` (default `mongodb+srv`), `MONGO_OPTIONS` (default `retryWrites=true&w=majority`), and `DB_NAME` whenever `MONGO_USER`, `MONGO_PASSWORD`, and `MONGO_HOST` are all set.






---

## 🐞 Universal Bug Reporting, Maven Auto-Triage & Admin Resolution

- **Every App & Input Surface:** A **Report a Bug** button sits alongside **Get Help**, **How to Guide**, and **Ask AI** in `AppHelpAiControls` and `GetHelpAskAiButtons` across **TuneMavens Portal**, **SyncMavens**, and **TuneStream**, as well as inside `MavenAssistantOverlay` and `MediaHousePanel` (plus `ReportBugInlineButton` / `tunemavens:report-bug` custom event for any input-to-output workflow).
- **Structured Input vs. Expected Output Capture:** Captures the user's input, expected output, actual output, severity, app/context, and browser telemetry via `ReportBugModal.jsx`.
- **Maven AI Auto-Triage & Self-Healing (`backend/routes/bugs_router.py`):** Automatically logs reports to `db.bug_reports`, diagnoses common session/cache, audio engine, credit/wallet sync, and validation issues, executes safe client-side remediation where applicable, and provides a 1-click **"Still Broken? Escalate to Admin"** path.
- **Full Communication Protocols:** Dispatches confirmation, escalation, reply, and resolution emails via `send_email` (recorded in `db.communications` and `db.email_outbox`) and creates in-app alerts in `db.notifications`.
- **Responsive Admin Bug Reports Desk (`AdminBugReportsPanel.jsx`):** Integrated into the **Admin & CMS Console** (`Bug Reports` tab) with KPI cards, search/status/severity filters, two-way communication thread, status/resolution controls, and optional goodwill Unified Credits grants.

## 🎟️ Home Page Featured Event Routing

- **Frontend Event Showcase:** Clicking **View Event Page** on the home page featured event content row (`HomeView.jsx` and `SyncMavens FeaturedEventRow.jsx`) routes directly to `/tours?tab=concerts&event=<id>` (`ToursView.jsx` -> `LiveEventsSection`), opening the selected event's public frontend detail page rather than the backend dashboard console.

## Catalogue Machine, IP Attribution, Rentals & Error Logging (Latest)

- **Start Here Wizard & Background Upload Tracker:** Artwork selection (Step 1) is separated from Master Audio Uploads (Step 2) and Annexes (Step 3). Audio, artwork, and annex files upload in the background with a floating **Background Upload Tracker** overlay and completion notification.
- **Primary Artist & Multi-Genre Selector:** Full-width Primary Artist input paired with workspace-scoped Roster dropdown and `+ Add Artist`; multi-select genre chips with inline `+ Add Genre` (`POST /api/catalog/genres`).
- **Accurate IP Attribution, Annexes & Online Commercial Clearance:**
  - Writers, Performers, Composers, and Producers each support `+ Add` slots with **Name**, **Email (required)**, **Phone**, **% Ownership**, and **Attach Annex** (supporting studio notes, split sheets, images, PDFs), plus **Main Uploader Supporting Annexes**.
  - External attributed owners receive a TuneMavens email (`send_email`) and in-app notification with a `share_token` link (`GET /api/contracts/shared/{share_token}`, `POST /api/contracts/shared/{share_token}/negotiate`, `POST /api/contracts/shared/{share_token}/sign`).
  - Tracks with external attributed owners remain `free_until_cleared` (`sale_locked: true`) until all attributed owners sign online, automatically unlocking as `commercial`.
  - DJ Mix track extraction (`/api/dj-mixes/extract-tracks`) never fabricates arbitrary creators from unrelated catalog entries.
- **Release Rentals (Hourly / Daily / Weekly) & TuneStream Checkout:**
  - `GET /api/catalog/pricing-recommendation` returns hourly, daily, and weekly rental credit/USD recommendations.
  - IP owners can enable rentals and set custom Hourly/Daily/Weekly rates in Catalogue Machine; TuneStream listeners can rent via `POST /api/stream/rent/{identifier}` and view active rentals via `GET /api/stream/rentals`.
- **Catalogue Reconciliation, Bulk Actions & DJ Mixes:**
  - `GET /api/catalog/tracks` reconciles online `db.dj_mixes` alongside `db.catalog_tracks`, `db.epks`, and `db.cms_layouts` (default `limit=500`), with release-type (`All`, `Albums`, `EPs`, `Singles`, `DJ Mixes`, `Mixtapes`), genre, and commercial-status filters.
  - Bulk select, bulk delete (`POST /api/catalog/tracks/bulk-delete`, `POST /api/dj-mixes/bulk-delete`), edit (`PUT /api/dj-mixes/{mix_id}`), and bottom pagination are enabled across track and DJ mix grids.
- **Artist Roster Profile Image Upload:** Replaced external avatar URL inputs with direct image file uploads (`/api/storage/upload`, `folder='avatars'`) in `ArtistRosterSelector.jsx` and `LabelTeamRosterPanel.jsx`, with workspace-scoped `POST`/`PUT`/`DELETE /api/catalog/artists`.
- **Centralized Error Logging:** `POST /api/bugs/error-log` (and admin `GET /api/bugs/error-logs`) captures runtime errors from `portal`, `syncmavens`, `tunestream`, and `Catalogue Machine`.
- **Explicit Badge:** `ExplicitBadge` renders `explicit` cleanly across Portal and TuneStream.

## Producer Persona, Beat Marketplace & Producer EPK Reconciliation

- **First-Class Producer Role & Onboarding:** Preserved `"producer"` in `backend/routes/auth_router.py` (`normalize_role`, `DEFAULT_APPS_BY_ROLE`, `role_to_portal="producers"`) and added `Producer / Beatmaker` to `RegisterView.jsx` (Portal & TuneStream), Portal `App.jsx` (`roleAllowed`, `visibleKeys`), and TuneStream `PERSONA_ROLES`.
- **Beat Marketplace (`backend/routes/beats_router.py`, `BeatMarketplace.jsx` in Portal & TuneStream):**
  - Endpoints under `/api/beats` and `/api/producer/beats` (`GET`, `POST`, `PUT`, `DELETE`, `POST /{id}/purchase`, `GET /{id}/download`, `GET /my/purchases`).
  - Separated **Cover Artwork Studio** (`EPK Gradient`, `Upload Artwork`, `AI Cover Art`) from background-tracked **Preview Audio**, **24-Bit WAV Master**, and **Multitrack Stems ZIP** uploads with a live floating **Beat & Artwork Upload Tracker**.
  - Enforces sign-on (`401`), onboarding/email verification (`403`), Unified TM Credits wallet settlement (`1 USD = 100 Credits`, `402` prompting M-Pesa/Card top-up), `SIG-SHA256` `beat_license` contract generation (`backend/services/contract_templates.py`), `90% Producer / 10% Platform` Split Cascade distribution, idempotent re-purchase, and `exclusive_sold` buyout locking (`403`).
- **Producer EPK Reconciliation (`epk_router.py`, `PersonaEpkSections.jsx`):** `GET /api/epk/{subdomain}` queries `db.producer_beats` live and reconciles beats/tracks onto Producer EPKs; `ProducerBeatStoreSection` executes real `beatsApi.purchaseBeat` transactions with contract hashes and stem download links.
- **Help, Guides & Ask AI:** Updated `helpArticles.js`, `howToGuides.js`, `userLifecycleMemory.js`, and `backend/routes/support_router.py` for Beat Marketplace, stem licensing, separated artwork, and upload tracker workflows.

## Strict Stream, Rent, Purchase, Download & Login Protocols

- **Server-side 30s guest preview:** `GET /api/stream/track/{id}` returns only a byte-capped preview (`X-Preview-Limit-Seconds: 30`) to unauthenticated callers; signed-in listeners get the full master. Authenticated `<audio>` elements use a route-scoped media token (`POST /api/stream/media-token`, sent as `?mt=`), valid only on `/api/stream/track|listen/*`.
- **Rent:** `POST /api/stream/rent/{id}` (hourly / daily / weekly, TM Credits wallet) requires login (401), sufficient credits (402), a cleared track (403) and an existing master (409); 85% of rental revenue is paid to the IP owner. The EPK player and `HiFiAudioPlayer` expose a Rent modal; `GET /api/stream/rentals` lists active rentals.
- **Buy / Download:** real `POST /api/stream/purchase/{id}` then `GET /api/stream/download/{id}` (login 401, wallet 402, clearance lock 403, idempotent ownership, 85/15 creator split). The EPK no longer uses a client-only fake purchase.
- **Upload & assets:** `/api/storage/upload`, `/upload-base64`, asset update, delete and bulk-delete now require login; assets are owned by the caller and only owners or admins can modify them (700 MB cap).
- **Login hardening & Demo Data Removal:** `/api/auth/demo`, `ROLE_DEMO_PROFILES`, `backend/auth.py` demo-user fallback, `dj_mixes_router.py` unauthenticated fallback, and frontend `authApi.demo` / `handleDemoSignIn` / `handleBypassOnboarding` / stub-session fallbacks have all been removed. Validly-signed tokens for unknown users always return `401`.
- **No Demo Auto-Seeding & Safe DB Cleanup:** Demo-record auto-seeding across backend routers (`beats_router.py`, `epk_router.py` `get_default_videos`, `blog_router.py`, `careers.py`, `community_router.py`, `corporate_ads_router.py` sample campaigns, `crm_router.py`, `distro_router.py`, `dj_mixes_router.py`, `djpool_router.py`, `events_router.py`, `match_router.py`, `media_house_router.py`, `podcasts_router.py`, `social_graph_router.py`, `support_router.py`, `tours_router.py`, `vc_router.py`, `affiliate_router.py`) is disabled while preserving Ndufo & `DEFAULT_ARTISTS` flagship roster and structural config. Run `python backend/scripts/cleanup_demo_data.py` (dry-run) or `--execute` to purge demo/seeded records from MongoDB.
- **Tests:** `backend/tests/test_stream_commerce_protocols.py` (mongomock + local storage only) covers every persona (creator, producer, DJ, label, podcaster).
- **Producer & Label EPK reconciliation:** `GET /api/epk/public/{sub}` builds Producer EPKs from live `db.producer_beats` (public preview URL is always the guarded `/api/stream/track/{beatId}`; raw masters/WAVs/stems only via authenticated `/api/beats/{id}/download`) and Label EPKs from the label's real signed artists (`db.artists`) plus their catalogue, with verified play counts. Cloned Ndufo demo tracks/albums are stripped. Beat licences now pay the producer(s) through TuneLedger (90%); payouts for unclaimed accounts are held in `db.pending_payouts`. Beats cannot be bought/rented through the single-track store.

## SyncMavens Simplification & TuneStream Top-Up Flow

- **SyncMavens Simplification & Theme Harmonization (`apps/syncmavens`):**
  - Simplified public navigation to 5 links (`For Supervisors`, `For Artists`, `Open Briefs`, `How it works`, `Log in`) + `Post a brief` CTA; added standalone `/for-supervisors`, `/for-artists`, `/how-it-works`, `/post-brief`, and `/open-briefs` routes with `.page-header-banner` hero headers.
  - Replaced the homepage carousel with a 2-slide persona hero (Supervisors vs. Artists) with hero background images, plain-language copy, dual-pathway payout clarity (**90% to artist** on standard 90/10 briefs; **52.5% to artist** on guaranteed placement partner deals), and removed demo briefs and unverified brand logos/claims (`SYNC_ACTIVE_BRIEFS = []`, `SAMPLE_BRIEFS = []`).
  - Simplified `SyncBriefCreationWizard` (3 steps, nothing pre-selected) and `SyncBriefPitchWizard` (3 steps, no placeholder track fallback, loud backend failure handling, `"Sent to supervisor"` only on confirmed submission).
  - Harmonized buttons, wizard controls, and `LoginView` / `RegisterView` auth modals to SyncMavens logo Emerald Green (`#10b981`) and `3px` design standards; replaced `localhost:3000`/`3001` public links with production URLs and guarded `selectedBrief` null state on `/dashboard`.
- **TuneStream Top-Up Modal & Registration Handoff (`apps/tunestream`):**
  - Wired homepage credit top-up boxes (`NativeAppLandingView.jsx`) to dispatch `tunestreamOpenReload` and open `CreditReloadModal` for all visitors.
  - Reconciled `CreditReloadModal.jsx` to the 4 homepage listener packages (`49`, `99`, `199`, `999` credits) plus 1 inline **Custom Amount** slot (`min 49` credits).
  - Linked unauthenticated top-ups to `/register?next=topup` (and `/login?next=topup`) via `sessionStorage` (`tunestream_pending_topup`), automatically reopening `CreditReloadModal` with the chosen package after registration.
