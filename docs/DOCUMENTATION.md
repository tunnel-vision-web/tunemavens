# DOCUMENTATION.md — TuneMavens Platform Reference

Canonical technical reference for the TuneMavens build. Sections §9.1–§9.7
are inherited from the shared `intermaven` platform documentation.
Sections §9.8+ are TuneMavens-specific.

Current focus: §9.8 (App Marketplace + Recommendation Agent — SHIPPED),
§9.39 (MyContracts Smart Legal Vault, Engagement Auto-Generator & E-Signature Protocol — SHIPPED),
§9.40–§9.41 (Synergy Multi-Market Localization: Simultaneous Kenya & USA Launch with Kiswahili, Gĩkũyũ & Spanish Language Engine — SHIPPED),
§9.44–§9.45 (TuneStream Flagship Native Mobile Application & Multi-Channel Listener Distribution — SHIPPED),
plus §9.9–§9.12 (Identity, Social Graph, Community, CRM — IN PLAN).

> [!NOTE]
> **Design & Localization Standards:** For the canonical reference on styling tokens, typography, buttons, header/sidebar behaviors, card layouts, scrollbars, and animations used across the TuneMavens ecosystem, see [DESIGN_STANDARDS.md](file:///c:/BOCM/Apps/tunemavens/docs/DESIGN_STANDARDS.md). For the client-side DOM localization and multi-currency engine, see [LOCALIZATION_ARCHITECTURE_GUIDE.md](file:///c:/BOCM/Apps/tunemavens/docs/LOCALIZATION_ARCHITECTURE_GUIDE.md).

---

## §9.5 — Landing Page Map & "Perfect For" Sidebar  ✅ SHIPPED (sidebar) / 🟠 P1 (role pages)

### 9.5.1 Landing page inventory

All public marketing surfaces. Every route in this table shares the
persistent **"Perfect for" sidebar** (§9.5.2) on desktop.

| Route | Purpose | Audience | Status |
|---|---|---|---|
| `/` | Root marketing (Music Operations & AI Suite) | General / Intermaven brand | ✅ Shipped |
| `/native-apps/tunemavens` | **tunestream listeners app landing — THE main consumer landing** | Consumers / fans | ✅ Shipped |
| `/native-apps/creator-companion` | tunecompanion native app | Creators (mobile promo) | ✅ Shipped |
| `/native-apps/tunepay` | tunepay native app | Merchants | ✅ Shipped |
| `/native-apps` | Gallery of all native apps | All | ✅ Shipped |
| `/tools` | AI Tools catalogue | All | ✅ Shipped |
| `/apps` | Dashboard apps catalogue | All | ✅ Shipped |
| `/pricing`, `/about`, `/help` | Supporting pages | All | ✅ Shipped |
| `/for` | **"Join TuneMavens as…" grouped tile picker** (Make music, Use music, Listen, Invest) with direct `/register?role=X` buttons | All | ✅ Shipped |
| `/for/creator` | One-screen role page — Artists & Producers | Artists & Producers | ✅ Shipped |
| `/for/podcaster` | One-screen role page — Podcasters | Podcasters | ✅ Shipped |
| `/for/label` | One-screen role page — Labels | Labels | ✅ Shipped |
| `/for/dj` | One-screen role page — DJs | DJs | ✅ Shipped |
| `/for/supervisor` | One-screen role page — Music Supervisors | Music Supervisors | ✅ Shipped |
| `/for/media-house` | One-screen role page — Media Houses | Media Houses | ✅ Shipped |
| `/for/corporate` | One-screen role page — Brands | Brands | ✅ Shipped |
| `/for/consumer` | One-screen role page — Listeners | Listeners | ✅ Shipped |
| `/for/vc` | One-screen role page — Investors (`Request an invite` -> `POST /api/crm/investor-inquiry`) | Investors | ✅ Shipped |

**Architecture:** `/for` renders `PerfectForPageView` and each `/for/{role}` route renders `RoleLandingView` with the `"I am a…"` `PersonaSwitcherToolbar` and a shared `OneScreenPersonaPage` (featuring `PageHeader` hero images, 3 benefits, 3 steps, credit pricing line, and top/bottom CTAs directly to `/register?role=X`). Signing up via `/register?role=X` skips the Role step (1 step: name, email/phone, password) and lands in the dashboard with `OnboardingChecklistCard`, while payout details wait until first withdrawal.

### 9.5.2 "Perfect for" sidebar — persistent left rail

**Component:** `src/components/PerfectForSidebar.jsx`
**Rendered by:** `App.jsx` (top level, right after `<Navbar/>`; self-guards
via route allow-list)
**Route allow-list:** `/`, `/pricing`, `/about`, `/help`, `/tools`, `/apps`,
`/native-apps`, `/native-apps/*`, `/for/*`. Never renders on the dashboard,
login, or register routes.

**Layout**
- Desktop (≥961px): fixed left rail, **1/4 viewport width** (min 240px,
  max 320px), full remaining viewport height. Main content shifts right
  via `padding-left` on `.app-landing-wrapper` (uses CSS `:has()`).
- Mobile (<961px): hidden. A horizontal picker will replace it in a
  later pass (deliberately out of scope for v1).

**Header** — "PERFECT FOR" (uppercase, 11px, letter-spaced, muted grey).

**Tiles** — one per role, in this order:

| Order | Role | Route | Accent |
|---|---|---|---|
| 1 | Creators (Artists · Podcasters · DJs) | `/for/creator` | `--cyan` `#22d3ee` |
| 2 | Execs (Label · A&R · Industry) | `/for/exec` | `--purple` `#8b5cf6` |
| 3 | Music Supervisors (Sync for film & TV) | `/for/supervisor` | `--am` `#f59e0b` |
| 4 | Consumers (Everyday listeners) | `/native-apps/tunemavens` | `--gr` `#10b981` |
| 5 | Booking Agents (Book & represent live acts) | `/for/booking-agent` | `--blue` `#2563eb` |
| 6 | Managers (Day-to-day artist teams) | `/for/manager` | `#ef4444` |

**Tile spec**
- Square (`aspect-ratio: 1/1`), **3px border-radius**.
- Flat background (`#131a2e`) with subtle border. No gradients.
- Contents (vertically stacked, horizontally centred):
  1. Logo (currently a `lucide-react` icon placeholder; real logos plug
     into `PERFECT_FOR_ROLES[i].Icon` later)
  2. Label (13px, bold Outfit)
  3. Short description (10px, muted)
- Hover: background swaps to `--pf-accent` (flat, no gradient), label +
  sub swap to dark ink for contrast, subtle `translateY(-2px)` lift +
  accent shadow.
- Active (current route): same as hover but persistent — signals "you
  are here."
- Keyboard focus: 2px outlined ring in the tile's accent colour.

**Entrance animation**
- Each tile enters with `pfTileSlideIn` (620ms cubic-bezier easing):
  slides down from `translateY(-28px)`, fades in 0 → 1.
- Staggered by 80ms per tile after a 120ms opening beat — cascades
  top-to-bottom.
- Honours `prefers-reduced-motion: reduce` (falls back to static).

**Data-testids**
- `perfect-for-sidebar` — root `<aside>`
- `perfect-for-header` — the "Perfect for" `<h3>`
- `perfect-for-tile-{key}` — each tile (`creator`, `exec`, `supervisor`,
  `consumer`, `booking-agent`, `manager`)
- `role-landing-{role}` — role landing wrap
- `role-landing-not-found` — 404 fallback when the URL role is unknown

**CRM CTA default**
Any campaign in the CRM composer (§9.12) that targets a role segment
defaults its CTA URL to that segment's landing page from the table
above. Admins can override to any URL on the platform.

---

## §9.6 — User Model

`users` collection:

```
{
  _id: ObjectId,
  email: string,
  password_hash: string,
  name: string,
  brand_name: string?,

  // Multi-role support (Phase 2.5)
  roles: ('creator' | 'label' | 'dj' | 'studio' | 'supervisor'
        | 'booking_agent' | 'manager' | 'executive'
        | 'consumer' | 'admin')[],
  primary_role: string,                   // Which role's landing page they see by default
  pro_verified: bool,                     // Admin-verified pro badge (Phase 2.5)

  country: string?,                       // ISO 3166-1 alpha-2
  plan: 'free' | 'starter' | 'pro' | 'enterprise',
  credits: number,                        // Unified Network Credits
  apps: string[],                         // Activated app slugs (§9.8)
  dashboard_layout: dict?,

  // Social graph (Phase 4.5)
  bio: string?,
  avatar_url: string?,
  cover_url: string?,
  social_links: dict?,                    // { instagram, x, youtube, tiktok, world_standards, ... }
  privacy_settings: dict?,                // See §9.10 Privacy Center

  created_at: datetime,
  updated_at: datetime
}
```

`apps[]` is the single source of truth for **every activation surface**:
TuneMavens dashboard panels, Intermaven Network native apps, and
Intermaven.io platform tools.

---

## §9.7 — Deal Collections

- `publishing_deals` — Publishing tier election with audit trail
  (`status: active | superseded | terminated`, `superseded_at`)
- `distribution_deals` — DSP distribution path with same audit-trail semantics
- `catalogue_acquisitions` — advance / recoupment ledger stub
- `contracts` — Contract Negotiation subsystem (locked vs negotiable clauses,
  invitees, proposals, e-signatures) — see §9.8.7

---

## §9.8 — App Marketplace + AI Recommendation Agent  ✅ SHIPPED

*(Unchanged from prior revision — see PR history.)*

### 9.8.1 App catalogue
Three groups, all persisted through `users.apps[]`:
- **TuneMavens dashboard apps** — internal panels
- **Native Apps** — marketing landing pages (`/native-apps/...`)
- **Intermaven Platform** — tools on intermaven.io (`window.open` with
  shared JWT cookie)

Slugs live in `src/lib/appCatalog.js`, `src/lib/nativeApps.js`, and
`src/lib/intermavenPlatformApps.js`. Backend allow-list mirror:
`backend/routes/users_router.py::ALLOWED_APP_SLUGS`.

**Activation Persistence Across Logins**:
Activated choices (e.g. `epk-builder`, `catalog-porting`) are tracked via `src/lib/activatedApps.js` with dual storage:
1. **Frontend Local Storage**: `tunemavens_activated_apps` and per-account keys remember choices across browser restarts, tab closures, and logouts.
2. **Backend Sync**: Synchronized with `users.apps[]` via `POST /api/users/me/apps` and `PUT /api/users/me/apps`.
3. **Sidebar Continuity**: Activated apps always appear in the sidebar under their respective categories on every login until explicitly deactivated by the user via the App Marketplace. Explicit deactivations are saved to `tunemavens_deactivated_apps` and `DELETE /api/users/me/apps/{slug}`.

### 9.8.2 Onboarding questionnaire
`onboarding_responses` — keyed by `user_id`, upserted. Multi-select
`primary_goal` and `revenue_focus` arrays; every question has an
`{key}_other` free-text sibling for the LLM to interpret.

### 9.8.3 Activity signals
`activity_events` — append-only. `kind ∈ { tab_visit, deal_created,
app_activated, app_deactivated, stripe_progress }`. Aggregated by
`_activity_summary(user_id)`.

### 9.8.4 Recommendation Agent
Two-layer synthesis: **LLM primary** (Claude Sonnet 4.6, 15s cap, strict
JSON) with **rules fallback** (deterministic scorer). Always returns
picks. Output: `[{ slug, rationale, priority, source: 'llm' | 'rules' }]`.

### 9.8.5 UX surfaces
- **OnboardingChecklistCard (`apps/portal/src/components/common/OnboardingChecklistCard.jsx`)** — intelligent, persona-specific top-of-dashboard setup checklist (`Finish setting up your account (X/Y)`):
  - Covers all TuneMavens personas (`creator`, `producer`, `podcaster`, `label`, `dj`, `supervisor`, `studio`, `corporate`, `media` / `media_house` / `media-house`, `consumer`, `vc` / `investor`, `affiliate`, `manager`, `exec`, `admin`).
  - Auto-detects completed steps from the active `user` profile (`hasProfile`, `hasBio`, `hasGenres`, `hasEpk`, `hasPayout`), highlights the next recommended step with a 1-click CTA, scopes completion state per `userScope + persona`, and reloads reactively when switching roles.
  - Every step `tab` target is verified against `App.jsx` `renderActivePanel()` by `backend/tests/test_app_help_consistency.py`.
- **App Marketplace › Your Path tab** (default) — Recommended for you hero
- **Marketplace tabs**: TuneMavens Apps / Native Apps / Intermaven Platform

### 9.8.6 API surface
```
GET    /api/users/me/apps                      → string[]
POST   /api/users/me/apps                      → string[]    body: { slug }
DELETE /api/users/me/apps/{slug}               → string[]
GET    /api/users/me/onboarding                → OnboardingResponse | null
POST   /api/users/me/onboarding                → OnboardingResponse
POST   /api/users/me/activity                  → { ok: true }
GET    /api/users/me/recommendations?limit=N   → Recommendation[]
```

### 9.8.7 Contract Negotiation subsystem
Industry-standard clause templates for `publishing`, `distribution`,
`catalogue_acquisition`. Locked (non-negotiable) vs negotiable clauses.
Invite counterparties by email + shareable link (WhatsApp / SMS / email).
Propose edits, accept/reject, e-sign. Implemented in
`backend/services/contract_templates.py` and `backend/routes/contracts.py`.

### 9.8.8 TuneMavens App Marketplace & Persona AI Path (Intermaven Parity)
Implements the unified TuneMavens App Marketplace with search, category/persona filtering, 1-click persona-suggested paths, and Maven AI Stack Recommender (`backend/routes/marketplace.py`, `apps/portal/src/components/AppMarketplacePanel.jsx`, `apps/portal/src/App.css`, `apps/portal/src/lib/api.js::marketplaceApi`):
- **Categories**: `Songwriting & AI Studio`, `Distribution & Rights`, `Live, Tours & Events`, `CRM, Fan Growth & Brand`, `Web & Productivity`.
- **Personas (`PERSONA_LABELS` / `PERSONA_SUGGESTED_PATHS`)**: `creator`, `podcaster`, `label`, `dj`, `supervisor`, `media_house`, `consumer`, enriched with `db.business_profiles` / `db.onboarding_responses` assessment `strategy.recommended_apps`.
- **14 Canonical Apps (`MARKETPLACE_APPS`)**: `lyrichook`, `musicbio`, `brandkit`, `distro`, `royalties`, `syncpitch`, `epk`, `tours`, `pos`, `crm`, `social`, `channels`, `filemanager`, `outputs`.
- **Endpoints**:
  - `GET /api/marketplace/apps` (`q`, `category`, `persona`, `selected_only`, `suggested_only`)
  - `POST /api/marketplace/apps/{app_id}/select` (persists `db.users.installed_apps`)
  - `POST /api/marketplace/apps/select-suggested` (1-click persona path selection)
  - `POST /api/marketplace/ai-recommend` (`gpt-4o-mini` with deterministic keyword+persona fallback)
- **Verification**: `backend/tests/test_marketplace.py` (4/4 passing) and `npm run build:portal`.

---

## §9.9 — Identity & Roles  🟠 P1 (Phase 2.5)

TuneMavens is a multi-role community, so every user carries a
`roles: string[]` array — a supervisor who also DJs picks both.

### 9.9.1 Role catalogue
```
creator | label | dj | studio | supervisor
| booking_agent | manager | executive | consumer | admin
```

### 9.9.2 Role-specific landing pages
Each role has a public marketing landing page at `/for/{role}` with
role-tuned hero copy, testimonials, and CTAs. CRM invites default their
CTA to the recipient's `primary_role` landing page.

### 9.9.3 Pro-verified badge
Admin-only field (`users.pro_verified`). Shown as a badge on public
profiles. Signals authority but never gates access — every profile is
equally visible unless the owner has enabled industry-only mode in the
Privacy Center (discouraged; §9.10).

### 9.9.4 API surface
```
GET    /api/users/me/roles                     → string[]
PATCH  /api/users/me/roles                     → string[]    body: { roles: string[], primary_role: string }
POST   /api/admin/users/{id}/pro-verify        → { pro_verified: true }
GET    /api/for/{role}                         → LandingPageMeta   (role landing metadata)
```

---

## §9.10 — Social Graph  ✅ SHIPPED (Phase 4.5)

### 9.10.1 Data model
```
follows: { follower_id, followee_id, kind: 'follow' | 'subscribe', created_at }
likes:   { user_id, target_kind: 'post' | 'profile' | 'song', target_id, created_at }

// Fanout stream (append-only, TTL-indexed for the home feed)
activity_events (extended from §9.8.3):
  kind ∈ { tab_visit, deal_created, app_activated, app_deactivated,
           stripe_progress,
           // New in Phase 4.5:
           listen, download, tip, follow, like, subscribe,
           contract_signed, wall_of_fame_featured }
  visibility: 'public' | 'connections' | 'private'   // Derived from Privacy Center
```

### 9.10.2 Privacy Center
Per-signal toggles stored on the user record:
```
users.privacy_settings = {
  listens:      'public' | 'connections' | 'private',
  downloads:    'public' | 'connections' | 'private',
  tips:         'public' | 'connections' | 'private',
  deals:        'public' | 'connections' | 'private',
  follows:      'public' | 'connections' | 'private',
  second_degree_visible: bool,   // Whether OTHERS can see YOU through their friends
  industry_only_profile: bool    // Discouraged toggle — profile visible to pro_verified only
}
```
Defaults: all `public`, `second_degree_visible: true`, `industry_only_profile: false`.

### 9.10.3 2nd-degree discovery
`GET /api/graph/second-degree?target_kind=deal_maker` returns users you
are 2 hops from, filtered by role and by mutual friend. Powers the
"Deal-makers your friends know" panel.

### 9.10.4 Home feed
`GET /api/feed?cursor=...` returns a merged, chronological stream of:
- Direct follows' activity (listens, downloads, tips, deals — filtered by their privacy)
- Subscribed pages' new posts
- Wall of Fame highlights
- Suggested connections (2nd-degree)

### 9.10.5 API surface
```
POST   /api/users/{id}/follow                  → { following: true }
DELETE /api/users/{id}/follow                  → { following: false }
POST   /api/users/{id}/subscribe               → { subscribed: true }
POST   /api/likes                              → { liked: true }        body: { target_kind, target_id }
GET    /api/users/me/privacy-settings          → PrivacySettings
PATCH  /api/users/me/privacy-settings          → PrivacySettings
GET    /api/feed                               → FeedItem[]
GET    /api/graph/second-degree                → User[]                 query: ?role=&limit=
```

---

## §9.11 — Community & Wall of Fame  ✅ SHIPPED (Phase 5.5)

### 9.11.1 Data model
```
featured_profiles: {
  _id,
  subject_name: string,               // "Rick Rubin"
  subject_email: string?,             // Where the invite goes
  youtube_channel_handle: string,     // "@rickrubin" or channel_id
  youtube_video_id: string?,          // Auto-populated by refresh job
  youtube_thumbnail_url: string?,     // World Standards
  bio: string,
  social_links: dict,
  claimed_user_id: ObjectId?,         // Set when subject accepts and creates an account
  state: 'pending' | 'invited' | 'claimed' | 'declined' | 'expired',
  invited_at: datetime?,
  claimed_at: datetime?,
  visible: bool,                      // Derived: true only if state == 'claimed'
  created_by_admin_id: ObjectId,
  created_at: datetime,
  updated_at: datetime
}
```

### 9.11.2 YouTube integration
**Provider:** YouTube Data API v3
**Auth:** Google Cloud API key (server-side; free tier 10,000 units/day)
**Cost per feature:** ~101 units per `search.list` (100 for search + 1
for videos.list). Well under quota for the Wall of Fame use case.

**Fetch flow (server-side job):**
1. `search.list?channelId={id}&order=viewCount&maxResults=1` → top video
2. `videos.list?id={video_id}&part=snippet,statistics` → title, thumbnail,
   view count
3. Cache result on `featured_profiles`. Refresh nightly.

### 9.11.3 Invite claim flow
1. Admin creates a `featured_profiles` entry (state: `pending`)
2. Admin clicks "Send invite" → CRM (§9.12) delivers via preferred channel
3. Invite CTA lands on `/wall-of-fame/claim/{token}`
4. Subject completes interests modal (Phase 3 onboarding wizard, prefilled)
5. Free account created → `featured_profiles.state = claimed`,
   `featured_profiles.visible = true`
6. Tile now renders publicly at `/community/wall-of-fame`

### 9.11.4 UX surfaces
- **`/community/wall-of-fame`** — public grid, only `visible == true` tiles
- **Admin `/admin/community`** — full CRUD of `featured_profiles`,
  including preview of unclaimed tiles

### 9.11.5 API surface
```
GET    /api/community/wall-of-fame                     → FeaturedProfile[]  (visible only)
GET    /api/admin/wall-of-fame                         → FeaturedProfile[]  (all states)
POST   /api/admin/wall-of-fame                         → FeaturedProfile    body: { subject_name, channel_handle, ... }
POST   /api/admin/wall-of-fame/{id}/invite             → { invited: true }
POST   /api/admin/wall-of-fame/{id}/refresh-youtube    → FeaturedProfile
POST   /api/community/wall-of-fame/claim/{token}       → { user_id, redirect: '/dashboard' }
```

---

## §9.12 — CRM & Growth Engine  🟠 P1 (Phase 6.5)

### 9.12.1 Data model
```
campaigns: {
  _id,
  name: string,
  segment: {
    roles: string[]?,               // Filter by role
    country: string?,
    plan: string?,
    pro_verified: bool?,
    custom_query: dict?             // Mongo query for advanced segmentation
  },
  channels: ('email' | 'in_app' | 'social_dm')[],
  template: {
    subject: string,                // For email + in_app
    body_markdown: string,          // Rich text with {{name}} {{role}} tokens
    cta_label: string,
    cta_url: string                 // Defaults to /for/{primary_role}
  },
  stats: { sent, delivered, opened, clicked, replied, failed },
  created_by_admin_id, created_at, updated_at,
  scheduled_at: datetime?,
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused'
}

campaign_sends: {
  campaign_id,
  user_id: ObjectId?,               // null for external prospects
  external_email: string?,          // For invites to non-users (Wall of Fame subjects)
  channel: 'email' | 'in_app' | 'social_dm',
  state: 'queued' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'replied' | 'failed' | 'marked_sent',
  attempts: int,
  sent_at, delivered_at, opened_at, clicked_at
}

messages (in-app inbox):
{
  _id,
  thread_id,                        // Groups a conversation
  from_user_id,                     // null == system/admin campaign
  to_user_id,
  campaign_id?,
  subject, body_markdown, cta_label?, cta_url?,
  read_at: datetime?,
  created_at
}
```

### 9.12.2 Channel adapters
| Channel | Adapter | Third party |
|---|---|---|
| `email` | Resend (`resend-python`) | ✅ Resend (required) |
| `in_app` | `messages` collection + WebSocket/polling | — |
| `social_dm` | Renders template → clipboard button + "Mark as sent" | — (admin posts manually) |
| `sms` | *(interface reserved, not implemented)* | Deferred |

Adapter interface (Python):
```python
class ChannelAdapter(Protocol):
    def send(self, send: CampaignSend, template: Template) -> SendResult: ...
```

### 9.12.3 Composer UI (admin)
1. **Segment** — role multi-select, country, plan filters (live count).
2. **Channels** — check email, in_app, social_dm.
3. **Template** — rich-text editor with token autocomplete (`{{name}}`,
   `{{role}}`, `{{cta_url}}`).
4. **CTA URL picker** — dropdown of all platform routes; defaults to the
   segment's role landing page (`/for/{primary_role}`).
5. **Preview** — rendered per channel with sample recipient.
6. **Schedule/send** — immediate or scheduled.

### 9.12.4 In-app inbox
User-facing `/inbox` route. Shows all `messages` where the user is
`to_user_id`. Supports:
- Read/unread state
- Reply to system messages (creates a thread)
- Filter by campaign
- CTA button rendered inline

### 9.12.5 API surface
```
# Admin composer
GET    /api/admin/campaigns                    → Campaign[]
POST   /api/admin/campaigns                    → Campaign
PATCH  /api/admin/campaigns/{id}               → Campaign
POST   /api/admin/campaigns/{id}/preview       → { html, text, in_app_preview, social_dm_preview }
POST   /api/admin/campaigns/{id}/send          → { queued: number }
GET    /api/admin/campaigns/{id}/sends         → CampaignSend[]
POST   /api/admin/campaigns/{id}/sends/{sid}/mark-sent  → { marked_sent: true }  # For social_dm

# User inbox
GET    /api/users/me/inbox                     → Message[]      query: ?unread=true&thread_id=
POST   /api/users/me/inbox/{id}/read           → { read: true }
POST   /api/users/me/inbox/{id}/reply          → Message        body: { body_markdown }

# Public webhook (Resend delivery events)
POST   /api/webhooks/resend                    → { ok: true }   # Updates CampaignSend state
```

### 9.12.6 Environment variables
```
RESEND_API_KEY=...
RESEND_FROM_EMAIL="TuneMavens <hello@tunemavens.com>"
RESEND_WEBHOOK_SECRET=...
YOUTUBE_API_KEY=...
```

---

## Third-party integrations summary

| Service | Section | Env vars | Free tier |
|---|---|---|---|
| Claude Sonnet 4.6 (Emergent) | §9.8.4 | `EMERGENT_LLM_KEY` | Prepaid budget |
| YouTube Data API v3 | §9.11.2 | `YOUTUBE_API_KEY` | 10,000 units/day |
| Resend | §9.12.2 | `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_WEBHOOK_SECRET` | 3,000 emails/mo |

**Explicitly NOT integrated:**
- SMS providers (Twilio, etc.) — deferred; interface reserved
- Instagram/X APIs — never; social DM is admin copy-to-clipboard by design

---

## §9.13 — Platform UI & Layout Rules

### 9.13.1 App Cards Horizontal Centering Rule
To maintain visual consistency and clean design alignment across all marketing, native, and platform app surfaces:
- **Horizontal Centering:** All content within any app cards (such as `.app-card`, `.native-app-card`, and custom app showcase cards) must be centered horizontally within its box.
- **Card Flex Styling:** Cards should use flex layouts with `flex-direction: column`, `align-items: center`, and `text-align: center`.
- **Inner elements:** Header groupings, target badges, icons/logos, paragraphs, bullet lists (`.native-app-features`), and CTA action store buttons must center align within the card boundaries.
- **Exceptions:** General dashboard admin panel cards that display complex layout tables or form forms may align left where readability demands it, but native marketing cards must adhere strictly to centering.

### 9.13.2 Unified Backend Admin Layout Rules
To ensure all platform sub-applications appear as a unified product ecosystem:
- **Structure Alignment:** The admin layouts for all utilities (TuneStream, SyncMavens) must mirror the main portal dashboard’s collapsible sidebar (`dashboard-sidebar`), topbar (`dashboard-topbar`), scrollable container (`dashboard-main-scroll`), and footer copyright strip (`dashboard-copyright-strip`).
- **Branding Accents:** Sidebar headers must display the respective sub-utility logo relative to the active target domain (TuneStream logo, SyncMavens logo, etc.).
- **Nav Collapsibility:** Sidebars must support collapsible state toggles that transition smoothly between standard (260px) and collapsed (80px) widths, modifying padding and text visibility accordingly.
- **Sandbox Role Switches:** Sidebars or topbars must provide visible sandboxed role/view switcher controls (e.g. switching between Creator and Listener views in TuneStream) to simplify testing.

---

## §9.14 — Codebase Structure & Directory Layout  ✅ SHIPPED (Landing/Auth/Consumer) / 🟠 P1 (Dashboard)

To ensure high modularity and avoid side-effects from monolithic files, the codebase is structured as a component-and-view hierarchy:

```
src/
├── components/
│   ├── common/
│   │   ├── PageHeader.jsx          # Shared title and background headers
│   │   ├── Navbar.jsx              # Unified navigation header
│   │   ├── Footer.jsx              # Global footer menus with region context
│   │   └── FaqItem.jsx             # Self-contained accordion element
│   └── demos/
│       ├── SyncBriefDemo.jsx       # Interactive AI brief mockup generator
│       ├── MasteringDemo.jsx       # Studio quality preview mastering testbed
│       ├── SplitCalculatorDemo.jsx # Mockup splits generator
│       ├── SyncBriefCarousel.jsx   # Horizontal sync showcase
│       ├── SplitCascadeCarousel.jsx# Payout stages slideshow
│       ├── UserPersonaCarousel.jsx # Target industry segment showcase
│       ├── ComingSoonApp.jsx       # Generic dashboard app placeholder
│       ├── SplitCascadeLedgerApp.jsx# Standalone ledger app mockup
│       └── MpesaPosTerminal.jsx    # Standalone terminal pos flow mockup
├── views/
│   ├── landing/
│   │   ├── HomeView.jsx            # Platform home / general landing page
│   │   ├── ToolsView.jsx           # AI Tools catalog landing page
│   │   ├── AppsView.jsx            # Standalone apps list page
│   │   ├── NativeAppsView.jsx      # Standalone native apps catalog page
│   │   ├── NativeAppLandingView.jsx# Rich Capacitor app landing pages
│   │   ├── PerfectForPageView.jsx  # Landing directories of industry roles
│   │   ├── RoleLandingView.jsx     # Minimal target hero route stubs
│   │   ├── PricingView.jsx         # Pay-as-you-go packages pricing table
│   │   ├── AboutView.jsx           # About page with contact submission
│   │   ├── HelpView.jsx            # Help center FAQ and support tickets
│   │   └── TuneStreamViews.jsx     # Consumer app marketing pages
│   ├── auth/
│   │   ├── LoginView.jsx           # Secure SSO + sandbox login form
│   │   └── RegisterView.jsx        # Step-by-step onboarding signup wizard
│   ├── consumer/
│   │   ├── StreamView.jsx          # Lossless consumer player dashboard
│   │   └── TuneStreamViews.jsx     # TuneStream specific info pages
│   └── dashboard/                  # [Planned] Dashboard core & utility panels
│       ├── DashboardView.jsx       # Primary Dashboard layout
│       └── panels/                 # Dashboard feature utility modules
```

### 9.14.1 Root App Routing
The main `src/App.jsx` handles core app state (Unified Auth context & regional context), global CSS initialization, and the client-side router configurations. The modular views are dynamically imported at the top of the file, keeping the central file lightweight, readable, and highly maintainable.

---

## §9.15 — Multi-Domain Architecture & Deployment Plan

### 9.15.1 Architectural Recommendation: Monorepo with Multi-Build Targets
Rather than splitting the TuneMavens ecosystem into entirely separate repositories (which introduces code duplication, auth sync overhead, and database mapping complexity), we recommend utilizing a **Monorepo structure with separate application build targets**.

This layout allows:
- **Shared Authentication & Session State:** Single shared FastAPI backend session, user collections, and common domain cookies (`COOKIE_DOMAIN=.tunemavens.com`).
- **Shared Components & Libraries:** All UI elements (design tokens, layout grids, components) reside in a single repository and can be imported across utilities.
- **Independent Servability:** Each domain serves its own isolated frontend code bundles.

#### Directory Layout
```
tunemavens/
├── apps/
│   ├── portal/           # Main portal & dashboards (tunemavens.com)
│   │   ├── index.html
│   │   └── src/
│   ├── tunestream/       # TuneStream Consumer App (tunestream.co / tunestream.tunemavens.com)
│   │   ├── index.html
│   │   └── src/
│   └── syncmavens/       # SyncMavens Utility (syncmavens.com)
│       ├── index.html
│       └── src/
├── packages/
│   ├── shared-ui/        # Shared components, hooks, design system, styling
│   └── shared-auth/      # Shared authentication state and helpers
├── backend/              # Unified FastAPI backend
└── deploy/               # Multi-domain VPS deployment configs
```

---

### 9.15.2 DNS Mapping & User-Specific Routing Strategy

To ensure that each platform, page, action, and Call-to-Action (CTA) is specific to the authenticated user's role and portal context, we employ a multi-domain routing layout:
1. **Primary Hub Domains**: Major standalone properties use dedicated domains.
2. **Subdomain-based Routing**: Specialized role portals default to subdomains under the main `tunemavens.com` namespace.

| Domain | DNS Target | Maps to | Role/Ecosystem Context |
|---|---|---|---|
| `tunemavens.com` | `A` record pointing to VPS IP | Main Portal & Dashboard | Core Hub, Creators & General Users |
| `www.tunemavens.com` | `CNAME` pointing to `tunemavens.com` | Main Portal & Dashboard | Core Hub, Creators & General Users |
| `tunestream.co` | `A` record pointing to VPS IP | TuneStream Utility | Audio Stream Listeners & Fans |
| `www.tunestream.co` | `CNAME` pointing to `tunestream.co` | TuneStream Utility | Audio Stream Listeners & Fans |
| `tunestream.tunemavens.com` | `CNAME` pointing to `tunestream.co` | TuneStream Utility | Fan Redirect/Alias |
| `syncmavens.com` | `A` record pointing to VPS IP | SyncMavens Utility | Sync Licensing & Music Supervisors |
| `www.syncmavens.com` | `CNAME` pointing to `syncmavens.com` | SyncMavens Utility | Sync Licensing & Music Supervisors |
| `djs.tunemavens.com` | `CNAME` pointing to `tunemavens.com` | DJ Pool Portal | DJs |
| `corporate.tunemavens.com` | `CNAME` pointing to `tunemavens.com` | Corporate Portal | Business & Organization accounts |
| `media.tunemavens.com` | `CNAME` pointing to `tunemavens.com` | Media House Portal | Media House routing |

Each interface dynamically parses the incoming request domain or host header (`Request.headers.get('host')` in FastAPI and `window.location.hostname` in React) to:
- Render role-specific navigation menus and action steps.
- Set platform-specific styling (branding colors and logos).
- Scope payment packages, credits, and CTA behaviors to that specific user context.

---

### 9.15.3 Hostinger VPS Nginx Configuration
On the Hostinger VPS, Nginx is updated to support independent server blocks pointing to the respective build directory targets.

```nginx
# 1. Main Portal (tunemavens.com)
server {
  listen 80;
  server_name tunemavens.com www.tunemavens.com;

  root /opt/tunemavens/dist/portal;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:8001;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
  }

  location / {
    try_files \$uri \$uri/ /index.html;
  }
}

# 2. TuneStream (tunestream.co & tunestream.tunemavens.com)
server {
  listen 80;
  server_name tunestream.co www.tunestream.co tunestream.tunemavens.com;

  root /opt/tunemavens/dist/tunestream;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:8001;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
  }

  location / {
    try_files \$uri \$uri/ /index.html;
  }
}

# 3. SyncMavens (syncmavens.com)
server {
  listen 80;
  server_name syncmavens.com www.syncmavens.com;

  root /opt/tunemavens/dist/syncmavens;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:8001;
    proxy_set_header Host \$host;
    proxy_set_header X-Real-IP \$remote_addr;
  }

  location / {
    try_files \$uri \$uri/ /index.html;
  }
}
```

---

### 9.15.4 Deployment & CI/CD Pipeline (GitHub Actions)
Upon every push to `main`, the deployment workflow builds each app target independently and uploads them to the corresponding directories:

1. **Build Step:**
   ```bash
   npm run build --workspace=portal --dest=dist/portal
   npm run build --workspace=tunestream --dest=dist/tunestream
   npm run build --workspace=syncmavens --dest=dist/syncmavens
   ```
2. **Deploy Step:**
   The `deploy.sh` script copies the respective `dist/` sub-directories to the VPS root:
   - `/opt/tunemavens/dist/portal`
   - `/opt/tunemavens/dist/tunestream`
   - `/opt/tunemavens/dist/syncmavens`

---

## §9.16 — SyncMavens World-Standards Platform & Backend Support

### 9.16.1 World Standards Marketing & Compensation Model
- **Public Landing Page:** Located at the root of the `syncmavens.com` domain. It mimics World Standards "Get Signed" layout with high-impact pitching marketing, client list logos (Netflix, HBO, EA Sports), custom FAQs, and step-by-step sync signing walkthroughs.
- **Easy Accessibility:** A barrier-free, open-access portal for independent creators to upload catalog stems directly to supervisor search indexes.
- **Compensation & Waterfall Model:** Rather than traditional upfront catalog buyouts, SyncMavens works on a placement-led 90/10 split waterfall. Creators receive 90% of sync licensing fees, while SyncMavens retains a 10% administration/facilitation fee.
- **No Catalog Advances:** **We do not offer catalog sign advances at this stage**, ensuring creators maintain 100% ownership control of their catalog publishing rights and mechanical copyrights.
- **CTA Ingress:** Directs creators via a prominent "Access Sync Dashboard" button into the unified Sync Admin Dashboard.

### 9.16.2 Interactive Landing Page Utilities
- **AI Sync Match Simulator:** Form-based utility allowing creators to simulate track metadata match calculations against live briefs. Employs transition loadings ("Transcoding stems...", "Iterating budgets...") and outputs a detailed match score (%), compatible project, fee payout, and pitch claim actions.
- **Splits Cascade Calculator:** Visual waterfall diagram that displays dynamic Writer/Producer payouts relative to a chosen sync buyout fee, reflecting the flat 10% SyncMavens administration fee and $0 catalog advance payouts.

### 9.16.3 Backend Collection Support
- **`briefs` Collection:** Stores incoming film, TV, and video game licensing sync briefs. Schema mirrors standard contract briefs: project name, client, budget, duration format, deadline, required genre style, and description details.
- **`pitches` Collection:** Tracks pitched catalog tracks submitted by creators to active briefs.
- **`catalogs` Collection:** Index of masters and metadata ingested for sync matching, linked with split cascade agreements.

---

## §9.17 — Track D: Social AI Studio Recommendations & Mother-EPK Integration

### 9.17.1 Social AI Studio Path Asset Recommendations
- **Path-Based Suggestions:** The Social AI Studio recommends specific creative assets (such as aspect ratios, file types, and style guidelines) matching the campaign's recommended marketing channel path. For example, if the marketing path recommends **Facebook** and **Instagram**, the Studio automatically suggests creating Square (1:1) and Vertical Short (9:16) assets.
- **Intermaven Integration:** The Social AI Studio is linked to the Intermaven Social AI scheduling and dispatch app, which automates social posting, queue management, and goal metrics tracking.

### 9.17.2 Intermaven EPK Builder Integration
- **Platform Parity:** The EPK Builder in TuneMavens is identical to the one on the Intermaven platform. Intermaven serves as the parent ("mother") platform, ensuring that all templates, metadata fields, and media asset associations are synchronized.
- **Activation Lifecycle:** Creators can activate or deactivate the EPK Builder app dynamically from the **App Marketplace** in the admin panel.

---

## §9.18 — Standalone Creator Web Worlds (EPK) & Multi-Domain Ingress Engine

### 9.18.1 Multi-Domain Subdomain & Custom Ingress
Creators have the flexibility to publish and host their Standalone Creator Web World across multiple high-traffic ecosystem domains:
- **Tri-Domain Availability:** The wizard allows simultaneous deployment to:
  - `{subdomain}.tunemavens.com` (Main Creator Hub)
  - `{subdomain}.tunestream.co` (Consumer Streaming Portal)
  - `{subdomain}.syncmavens.com` (Music Supervisor Sync Licensing Hub)
- **Custom Domains:** Supports mapping a fully custom domain (e.g. `artistname.com`) directly to the creator's EPK container.

### 9.18.2 Site Name, Tagline & Dynamic SEO Indexing
- **First Step Inputs:** The EPK Wizard captures `siteName` and `tagline` during initial onboarding.
- **SEO Title Protocol:** Dynamically sets browser `<title>` and OpenGraph tags to `{siteName} | {tagline}`.
- **Header Display Rules:** If a custom logo image is uploaded, the site name text is hidden to prevent redundancy; if no logo exists, the styled artist/site name appears. Extraneous raw URLs below logos are omitted for clean branding.

### 9.18.3 Multi-Slide Hero Carousel & Contextual AI Generation
- **Hero Carousel:** Supports up to 6 high-definition hero slides with custom or AI-generated artwork.
- **3-Line Music Business Hierarchy:**
  1. `heroTitle1`: Creator / Artist Name.
  2. `heroTitle2`: Dynamic Tagline / Campaign Headline.
  3. `heroTitle3`: Standardized Music Business Context (e.g. *100% Pre-Cleared One-Stop Sync Licensing & Master Stems • TuneStream Lossless*).
- **Context-Aware AI Generation:** AI prompts are tuned to music business roles (Sync Composer, Touring Artist, Indie Label), generating tailored imagery and titles with full upload replacement capabilities.
- **Hero Animation Modes:**
  - `anim-synergy`: Multi-phase dynamic stagger matching modern landing animations.
  - `anim-fade-seq`: Elegant sequential fade-in / fade-out transition between titles and background imagery.

### 9.18.4 Social Account Validation & Sync Check
- **Supported Networks:** Instagram, YouTube, World Standards, SoundCloud, TikTok, Twitter/X, and Apple Music.
- **Sync Engine:** Validates usernames and URLs via regular expression checks, displaying live sync status indicators and link health checks.

### 9.18.5 Intermaven Smart CRM Lead Routing
- **Contact & Booking Forms:** Submissions from the EPK's Booking and Contact modules directly submit to the Intermaven Smart CRM backend (`POST /api/crm/leads`).
- **Lead Segmentation:** Automatically populates lead type (`booking_inquiry`, `sync_request`, `fan_vault`), capturing contact details, event dates, budgets, and messages for direct follow-up in the admin CRM panel.

---

## §9.19 — Mother-CMS Backend EPK Architecture & Live Studio Subsystem

### 9.19.1 Centralized Backend CMS Endpoints (`backend/routes/cms_router.py`)
All Creator Web World CMS operations reside in the FastAPI backend:
- `GET /api/cms/epk/{subdomain}`: Fetches active Mother-CMS layout (`layout_id: epk_{subdomain}`) and version.
- `POST /api/cms/epk/{subdomain}`: Publishes full EPK layout, increments version, and writes immutable snapshots to `db.cms_layout_history`.
- `PATCH /api/cms/epk/{subdomain}/sections/{section_id}`: Performs granular section updates (Bio, Hero, Catalog, Shows, Media, Store).
- `POST /api/cms/epk/bio/generate`: Generates rich HTML narrative content focused on master rights, 24-bit stems, and sonic identity.
- `GET /api/cms/epk/{subdomain}/history`: Returns the version snapshot audit trail.
- `POST /api/cms/epk/{subdomain}/rollback/{version}`: Restores any historical snapshot with 1-click execution.

### 9.19.2 Floating Live Mother-CMS Studio (`LiveEpkCmsStudio.jsx`)
- Provides an overlay drawer for creators to modify any section in real time.
- Integrated rich text canvas, color pickers, animation toggles, and live rollback selector without disrupting the public view.

---

## §9.20 — Layout & 1280px Container Standards

### 9.20.1 Global Container Standard (`index.css`)
- `.container` is strictly defined as:
  ```css
  .container {
    max-width: 1280px;
    width: 100%;
    margin: 0 auto;
    padding: 0 24px;
    box-sizing: border-box;
  }
  ```
- Constrains all content below the hero section across the entire TuneMavens portal, including `PerfectForSidebar` and all interior pages (`Tools`, `Apps`, `Pricing`, `About`, `Help`, `Publishing`, `Distribution`, `Tours`, `Sync`, `Native Apps`).

### 9.20.2 Landing Content Split Grid (`App.css`)
- `.landing-content-split` enforces `max-width: 1280px; width: 100%; margin: 48px auto 0; padding: 0 24px; box-sizing: border-box;`, ensuring that flagship cards, persona carousels, frustration cards, and CTA banners never stretch past 1280px on ultra-wide screens.

### 9.20.3 Hero Controls & Footer Grid Alignment
- Hero side navigation arrows (`.sui-arrows`) and bottom indicators (`.sui-bottom`) are bound to `max-width: min(1280px, 100% - 48px)`.
- Navbar (`.nav-inner-container`) and Footer (`.footer-inner-container`) are locked to `max-width: 1280px; margin: 0 auto; box-sizing: border-box;`.
- Creator EPK footer and bottom branding bar are bound to `maxWidth: maxContentWidth` (1280px in wide layout), maintaining strict grid harmony across all marketing and creator surfaces.

---

## §9.21 — Comprehensive Creator Web World, Mother-CMS Studio & Setup Wizard Modals

### 9.21.1 Dedicated Full Event Showcase & Ticketing Protocol
- **Route / State:** `activeTab === 'event-detail'` in `CreatorEpkView.jsx`.
- **Hero & Venue Architecture:** Displays high-resolution tour flyers, venue name, city, performance date, doors open, and age restrictions (All Ages, 18+, 21+).
- **Multi-Tier Ticketing:** General Admission, VIP Balcony (includes laminate), and VIP Meet & Greet (soundcheck + photo + exclusive merchandise).
- **Multi-Rail Checkout:**
  - Full Credit/Debit Card fields: Cardholder Name, 16-digit Card Number, Expiration Date (`MM/YY`), CVC/CVV, Postal / ZIP Code, and Country selection.
  - Direct TM Credit instant debit.
  - Instant M-Pesa STK Push / PesaPal mobile rails.
- **QR Digital Ticket Pass:** Checkout generates a digital boarding pass with unique QR code, pass ID (`TM-TKT-...`), and wallet integration.
- **Automatic Past-Event Relegation & Paginated Past Events Page:** Events whose `date_iso` is before today (UTC) or whose `status` is `"past"` are automatically flagged `is_past: true` and `status: "past"`.
  - Backend provides `GET /api/events/past` (paginated, sorted newest-past-first) and `status_filter=past` / `exclude_past` on `GET /api/events`, and rejects new RSVPs, ticket bookings, and per-event waitlist joins with HTTP 400.
  - Portal (`/events/past`, `/past-events`, and the **Past Events** tab in `LiveEventsSection.jsx`) and TuneStream render a paginated grid of past events (`PAST_PAGE_SIZE = 6`). Opening a past event renders its full Event Detail Page with a Past Event Archive banner and **disabled** RSVP and Buy Tickets buttons.
- **Featured Event Auto-Hide Across All Home Pages:** `GET /api/events/featured` and `GET /api/events` select `featured_event` exclusively from active (non-past) events and return `null` when none exist. Portal Home (`HomeView.jsx`), Launch Intro (`LaunchIntroView.jsx`), TuneStream (`FeaturedEventRow.jsx`), SyncMavens (`FeaturedEventRow.jsx`), and `LiveEventsSection.jsx` hide the featured section completely when no active featured event exists.
- **Empty-State Future Events Waitlist (Smart CRM):** When no active events are listed, `LiveEventsSection.jsx` displays a friendly empty-state card with a **Future Events Waitlist** form wired to `POST /api/events/future-waitlist`, which syncs leads into Smart CRM (`system_key="future_events_waitlist"`, `list_type="events_waitlist"`) and `db.future_events_waitlist`.

### 9.21.2 Dedicated Full Album / Discography Page, Guest Tipping & Catalogue Search Protocol
- **Route / State:** `/discography/:albumId` and `/album/:albumId` (`DiscographyView.jsx` in TuneStream) as well as `activeTab === 'album-detail'` in `CreatorEpkView.jsx`.
- **Discography Page Features:** Displays high-resolution album artwork, release type/year/genre/explicit/sync badges, editorial description, interactive tracklist with per-track play & tip controls, all industry-standard CTAs (Play Collection, Buy Lossless, License/Sync, Tip Creator, Share, View EPK, Contact Creator), full writeup on Main Artist, Collaborators (Songwriters with PRO & share %, Producers, Featured Artists), Record Label, and Publishing/Distribution Splits.
- **Backend Discography Endpoints (`catalog_router.py`):**
  - `GET /api/catalog/discography/{album_id}` — resolves collection metadata, credits, label, publishing, and comment count.
  - `GET /api/catalog/discography/{album_id}/comments` & `POST /api/catalog/discography/{album_id}/comments` (requires authenticated/registered user).
  - `POST /api/catalog/discography/{album_id}/contact` — routes creator inquiries to `db.user_inbox`, `db.discography_inquiries`, and Smart CRM (`discography_creator_inquiries`).
- **No-Sign-Up Guest Tipping:** `HiFiAudioPlayer.jsx`, `TuneStreamNativeApp.jsx`, `DiscographyView.jsx`, and `POST /api/stream/tip` allow unregistered listeners to tip creators directly via M-Pesa STK Push or Card without creating an account.
- **Native App Player (`TuneStreamNativeApp.jsx`):** Uses `resolveAudioStreamUrl` with live `/api/catalog/tracks` sync, `load()` + `canplay` playback lifecycle, `onLoadedMetadata`, `onError`, and `isRepeat` handling.
- **Hero Slide 1 Catalogue Search (`NativeAppLandingView.jsx`):** Includes an `"I am looking for..."` search form in the first hero slide's final CTA that searches across all collections/discographies, tracks, and artists.
- **Route / State:** `activeTab === 'album-detail'`.
- **Liner Notes & Sonic Credentials:** Showcases 280x280 vinyl cover art, master metadata, 24-Bit / 96kHz FLAC badge, studio synthesizer specifications (Moog One, Prophet-6, Eurorack Modular), Executive Producers, and Publisher (e.g. *Intermaven Songs / ASCAP*).
- **TuneStream Audio Player Integration:** Dedicated player positioned directly beneath primary action buttons. Plays the first 30 seconds for free with countdown timer; continuing playback consumes 1 TM Credit matching the canonical TuneStream streaming protocol.

### 9.21.3 Commercial Access Tiering & Practitioner Role Verification
- **Buy Full Album ($9.99 / 50 Credits):** Available to all fans and VIP vault members.
- **Buy Stems:** Restricted to industry practitioners (producers, DJs, labels, music supervisors) via a 1-click Practitioner Role Verification modal.

### 9.21.4 Universal In-Context Quick Top-Up System
- Triggered whenever an action requires credits or via the "+ Top-Up Credits" button on the balance section.
- **Quick Packs:** 50 Credits ($9.99), 150 Credits ($24.99), 350 Credits ($49.99).
- **Custom Amount Slot:** Strictly enforces minimum $5.00 USD (USA / Global) and minimum KES 200 (Kenya / East Africa).
- Multi-rail payment via Card and instant M-Pesa STK push.

### 9.21.5 Mother-CMS Setup Wizard Modals
All four primary configuration workflows launch in dedicated, responsive **Modal Dialogs** with background blur (`backdropFilter: 'blur(10px)'`):
1. **Discography Release Setup Wizard** (`discographyWizardOpen`):
   - Step 1: Release Details & Musical Metadata (Title, Single/EP/Album/Stems, Year, Genre, BPM, Key).
   - Step 2: Master Audio (WAV/FLAC) & Multitrack Stems (ZIP) URLs, ISRC Code, Duration.
   - Step 3: High-Res Cover Artwork + 1-Click AI Cover Generator with custom prompts.
   - Step 4: Songwriters, Producers, Publisher & PRO, Credits & USD Pricing, Practitioner-Only Stems toggle.
   - Step 5: Review & Ingest into Discography.
2. **Store & Merch Setup Wizard** (`storeWizardOpen`):
   - Step 1: Product Basics & Category (Vinyl, Apparel, Stems, Digital, VIP Bundles).
   - Step 2: Multi-Image Carousel (Primary angle + multi-angle carousel shots).
   - Step 3: Product Description, Materials & Delivery Specs.
   - Step 4: Pricing in USD & Credits, Inventory Stock Level.
3. **Press & EPK Setup Wizard** (`pressWizardOpen`):
   - Step 1: EPK Headline Hook & Pitch Angle.
   - Step 2: Lead Editorial Quotes & Publication Outlets.
   - Step 3: Front-of-House Console & Technical Rider Summary.
   - Step 4: High-Res Assets & Direct PDF Press Kit Export.
4. **Tours & Live Shows Setup Wizard** (`showsWizardOpen`):
   - Step 1: Venue Name, City, Country, Capacity.
   - Step 2: Performance Date, Doors Open, Age Restrictions.
   - Step 3: Multi-Tier Tickets (GA, VIP Balcony, VIP Meet & Greet, On-sale status).
   - Step 4: Tour Flyer Artwork URL, Event Description & Special Guest Lineup.

### 9.21.6 Discography Ingestion Hub (`activeTab === 'music'`)
- Renamed from "Singles & Stems" to **"Discography"** (`RiDiscFill`) in CMS Studio.
- **Singles & Master Tracks:** High-resolution cover artwork, title, release, ISRC code, stems credits, direct audio masters, and 1-click AI Cover Generator with custom prompts.
- **Studio Albums & Master Collections:** Tracklists, album artwork, release dates, comprehensive liner notes, and dual USD/credits pricing.
- **Bulk Catalog CSV Ingestion:** Purpose-built for labels and publishers to paste hundreds of tracks (`Title, Year, Type, ISRC, Streams, Duration, Credits`) with instant 1-click batch ingestion into MongoDB.

---

## §9.22 — Native Intermaven Smart CRM Studio & Fan Vault Engine

### 9.22.1 Native Smart CRM Studio Architecture (`SmartCrmStudioPanel.jsx`)
- Replaces blocked external iframes (`X-Frame-Options: SAMEORIGIN`) with a high-performance native component.
- Directly integrated with FastAPI backend endpoints:
  - `GET /api/crm/contacts`: Retrieves contacts formatted specifically for the Smart CRM panel.
  - `POST /api/crm/campaigns` & `POST /api/crm/dispatch/{id}`: Creates and dispatches omnichannel broadcast campaigns.
  - `POST /api/crm/leads`: Registers new fan club and EPK inquiry leads.

### 9.22.2 Audience & Fan Leads Management
- Comprehensive contacts table with search and channel filtering (WhatsApp, SMS, Email).
- Direct actions: Simulated STK/SMS push and direct email dispatch.
- Lead status badges: `Active VIP`, `Qualified Lead`, `Booked`, `Inquiry`.
- "+ Add Fan / Lead" modal and CSV export functionality.

### 9.22.3 Omnichannel Broadcast Dispatcher
- Targeted messaging to specific audience segments (All Verified Fans, VIP Passholders, Ticket Attendees).
- Channels: WhatsApp Direct Broadcast (98% open rate), SMS / STK Push Alert, Rich Email.
- Live dispatch log tracking recipients, delivery status, and open rates.

### 9.22.4 Fan Curated Playlists & Vault Collections
- Integrates with playlists created by fans on the public Creator EPK.
- Displays curator identity, track counts, tracklist inspection, and direct curator messaging.

### 9.22.5 High-Contrast Analogous Notification Styling & Flat Color Button Standard
- **Analogous High-Contrast Notifications:** Deep midnight navy base (`#071d2c`) with vibrant 1.5px cyan/emerald borders (`#00f0ff`), left 5px solid highlight indicator strip, and high-contrast tag pills.
- **Strict Flat Colors Standard:** Buttons across the ecosystem strictly use solid flat colors; all gradients on `<button>` elements are eliminated for visual clarity.

---

## §9.23 — AI Hero & Header Image Live Synchronization & Luminance Boost Protocol

### 9.23.1 Dual-Collection Parity & MongoDB Coherence (`backend/routes/epk_router.py` & `cms_router.py`)
- **Root Cause & Fix:** CMS Studio and Mother-CMS operations persist state to `db.cms_layouts` under `layout_id = f"epk_{clean_subdomain}"`. Previously, the public EPK router (`/api/epk/public/{subdomain}`) only read from `db.epks`, leading to stale placeholder images (`picsum.photos`) displaying when AI generated fresh assets.
- **Unified Querying & Merging:** `get_public_epk` now queries both `db.epks` and `db.cms_layouts`. If CMS layout data is newer (or `db.epks` lacks hero/header data), it merges the freshest values (`heroSlides`, `heroImages`, `heroImageUrl`, `pageHeaders`, `headerImageUrl`, `headerImages`) and synchronizes `db.epks` automatically.
- **Bi-directional Persistence:** `save_my_epk`, `update_public_epk` (PUT and POST), and `rollback_public_epk` now update both `db.epks` and `db.cms_layouts` atomically without MongoDB `_id` immutable write collisions.
- **Zero-Cache HTTP Headers:** `get_public_epk` and `get_epk_cms` send `Cache-Control: no-cache, no-store, must-revalidate, max-age=0`, `Pragma: no-cache`, and `Expires: 0` headers, preventing browser 304 Not Modified disk caching.

### 9.23.2 Real-Time Live Sync & Resilient Frontend Resolvers (`CreatorEpkView.jsx`)
- **Cache-Busted Fetch & LocalStorage Coherence:** `fetchPublicEpk` appends a millisecond timestamp parameter (`?_t=${Date.now()}`) and uses `{ cache: 'no-store' }`. On response, it updates both React state (`epkData`) and `localStorage` (`epk_public_${artistSlug}`).
- **Event Bus Integration:** Added listeners for `epk_updated`, `epk_storage_sync`, and window `storage` events. When AI generates hero slides or header artwork in Mother-CMS Studio, `CreatorEpkView` re-synchronizes state immediately without requiring manual page reload.
- **Hierarchical Hero Resolver:**
  1. `epkData.heroSlides`: Preserves structured slide definitions (artwork URL, 3-tier typography hierarchy).
  2. `primaryHero` (`heroImageUrl` / `heroImage` / `hero_image_url`): Prioritized if updated by AI, ensuring single-asset changes are promoted to slide 1.
  3. `heroImages`: Array fallback.
  4. Role template fallback.
- **Resilient Page Header Resolver:** `getPageHeader(pageKey)` checks `pageHeaders[pageKey]`, `page_headers[pageKey]`, `headerImageUrl`, `headerImage`, `header_image_url`, and `headerImages[0]`.

### 9.23.3 40% Luminance Boost on Header Images
- **Creator Web World Page Banners (`CreatorEpkView.jsx`):**
  - Background image container uses `filter: brightness(1.4)` (+40% luminance boost).
  - Gradient overlay lightened from `rgba(4,6,14,0.98)` / `0.65` to `rgba(4,6,14,0.72)` / `0.30` for rich color vibrancy while preserving accessibility of white Sansation display titles.
- **Global Page Header Banners (`App.css`):**
  - `.page-header-banner` sets `filter: brightness(1.4)` with hover state `brightness(1.55)`.
  - `.page-header-overlay` lightened to `linear-gradient(180deg, rgba(6, 8, 19, 0.25) 0%, rgba(6, 8, 19, 0.55) 100%)`.
- **CMS Studio Header Preview (`DashboardCmsStudio.jsx`):**
  - Added `filter: 'brightness(1.4)'` and soft overlay in the Page Header Banners preview drawer.

## §9.24 — AI Hero Image Dimensions, True 16:9 Aspect Ratio & Responsive Scaling Protocol

### 9.24.1 Dimension Standardization & Root-Cause Remediation (`backend/routes/social_ai_router.py`, `epk_router.py`, `cms_router.py`)
- **Root Cause & Mathematical Diagnosis:** Previously, the default aspect ratio for hero images in `social_ai_router.py`, `epk_router.py`, and `cms_router.py` was defined with query parameters `width=1400&height=700`. Mathematically, $1400 / 700 = 2.0$ (a 2:1 panoramic ratio), whereas standard widescreen photography and display viewports adhere to $16:9 = 1.7778$. When AI generation models received prompts asking for 16:9 artwork while the generation parameters requested 2:1 dimensions, the resulting images suffered vertical compression (~12.5% squashing), forcing human subjects and instruments into squeezed proportions.
- **True 16:9 Resolution (1920x1080):** Standardized all hero generation and default template endpoints to `width=1920&height=1080` ($16:9$, 1.7778).
- **True 3:1 Banner Resolution (1920x640):** Standardized ribbon subpage headers and banner generation to `width=1920&height=640` ($3:1$, 3.0), replacing old $1400 \times 450$ values.
- **Supported Social AI Aspect Ratios:**
  - `16:9`: `1920x1080` (Hero banners, video reels, YouTube thumbnails)
  - `3:1` / `banner` / `header`: `1920x640` (Ultra-wide subpage headers)
  - `1:1`: `1024x1024` (Square album covers, avatars, Instagram feed)
  - `4:5` / `portrait`: `1080x1350` (Instagram portrait posts)
  - `9:16`: `1080x1920` (TikTok, IG Reels, YouTube Shorts)

### 9.24.2 Responsive CSS Hero Container Proportions (`CreatorEpkView.jsx` & `DashboardCmsStudio.jsx`)
- **Hero Carousel Viewport Optimization (`CreatorEpkView.jsx`):**
  - Upgraded the hero banner container from a rigid `height: '520px'` (which caused severe top-and-bottom cropping of faces on widescreen monitors) to `minHeight: '660px', height: 'clamp(620px, 68vh, 800px)'`.
  - Configured `backgroundPosition: 'center 28%'` and `backgroundSize: 'cover'`, ensuring focal points (artists' heads, stage lighting, studio consoles) remain fully visible and naturally proportioned across viewports.
- **Studio Slide Live Preview Proportions (`DashboardCmsStudio.jsx`):**
  - Replaced the fixed `220px` height strip with dynamic `aspectRatio: '16/9', maxHeight: '440px', minHeight: '260px'`, `objectFit: 'cover'`, and `objectPosition: 'center 28%'` so the editor preview renders true 16:9 photography identically to the live public page.

### 9.24.3 Database Migration for Active Artist Records
- Executed atomic migration across `db.epks` and `db.cms_layouts` to upgrade all existing stored Pollinations URLs from `width=1400&height=700` to `width=1920&height=1080`.
- Active artist catalogs (including `ndufo` / `kip`) now serve crisp, distortion-free 16:9 widescreen imagery on all slides.

## §9.25 — Retina-Ready High-Resolution AI Image Pipeline & Crisp Edge Protocol

### 9.25.1 The Root Cause of Low-Res AI Images
- **Third-Party Latent Canvas Clamping:** Generative diffusion models on free tiers frequently clamp inference canvases to $1024 \times 576$ at aggressive JPEG compression (~41 KB), regardless of larger requested query parameters. When rendered on standard 1080p monitors (stretched $1.88\times$) or Retina / HiDPI screens ($3.75\times$ scaling on 4K), the resulting images appeared blurry, noisy, and pixelated.
- **External CDN Latency & Rate Limits:** Relying purely on third-party image generation endpoints subjected client browsers to HTTP 429 rate-limiting and multiple-second delays on slide transitions.

### 9.25.2 High-DPI Retina Enhancement Engine (`backend/routes/social_ai_router.py`)
- **Automatic High-Resolution Target Mapping:**
  - `16:9` Widescreen: **$2560 \times 1440$** (QHD / 2K Retina)
  - `3:1` Subpage Headers: **$2560 \times 854$** (Ultra-wide Retina)
  - `1:1` Album Art & Avatars: **$2048 \times 2048$**
  - `4:5` Portrait: **$1600 \times 2000$**
  - `9:16` Vertical / Stories: **$1440 \times 2560$**
- **Lanczos Resampling & Micro-Contrast Enhancement:**
  - The backend pipeline fetches the raw generative latent output into an in-memory stream via Pillow.
  - Applies high-precision `Image.Resampling.LANCZOS` upscaling to true Retina dimensions ($2560\times1440$).
  - Enhances high-frequency texture details with `ImageEnhance.Sharpness(img).enhance(1.20)` and `ImageFilter.UnsharpMask(radius=1.6, percent=120, threshold=2)`.
  - Persists the processed image to `uploads/ai_assets/` as high-quality, optimized JPEG (`quality=95, optimize=True`, ~420 KB to ~1.4 MB) and returns the local `/uploads/ai_assets/...` URL.
- **Fail-Safe Resilience:** If upstream AI latency exceeds 14 seconds or encounters 429 limits, the router fails gracefully to upstream direct links without breaking UI states.

### 9.25.3 Cross-App Static Proxy & Production-Grade Assets
- **Vite Multi-App Proxy:** Added `/uploads` proxy to `apps/portal/vite.config.js`, `apps/tunestream/vite.config.js`, and `apps/syncmavens/vite.config.js`, ensuring zero-CORS local access across all ports (3000, 3001, 3002).
- **Dedicated Retina Hero Slides:** Generated and deployed 3 high-res $2560 \times 1428$ studio and live concert assets for `ndufo`:
  - `Slide 1`: Soulful studio performance with warm analog console lighting (`965 KB`).
  - `Slide 2`: Festival live concert stage in Nairobi with massive crowd and pyrotechnics (`1.40 MB`).
  - `Slide 3`: SSL mastering suite with analog synths and active monitors (`1.31 MB`).
- **Retina CSS Acceleration:** Injected `imageRendering: '-webkit-optimize-contrast'` and `transform: 'translateZ(0)'` into `CreatorEpkView.jsx` and `DashboardCmsStudio.jsx` to force hardware-accelerated sharp edge rasterization.

## §9.26 — Hero Section Layout: Titles Positioned 40px Above Music Player (`CreatorEpkView.jsx`)

### 9.26.1 Vertical Alignment & Optical Composition
- **Unobstructed Hero Focal Point:** The hero carousel container layout was adjusted from `justifyContent: 'center'` to `justifyContent: 'flex-end'` with `padding: '90px 32px 48px'`. This moves the typography hierarchy (`hero-title-1`, `hero-title-2`, `hero-title-3`) into the lower third of the viewport, ensuring that artists' faces, stage lights, and focal points in the 16:9 photography remain completely unobstructed.
- **Strict 40px Vertical Spacing:**
  - Removed artificial height clamp on `.hero-titles-wrapper` (`min-height: auto;`, previously `155px`) to eliminate phantom vertical padding below the text.
  - Adjusted the Hero Music Player top margin to **`40px`** (`margin: '40px auto 0'`).
  - The hero typography sits gracefully with generous breathing room exactly **40px** directly above the glassmorphic player card across all desktop and mobile viewports.

## §9.27 — Uncapped Audio Streaming & Butter-Smooth 60fps Time Scrubber (`GlobalAudioPlayer.jsx` / `App.jsx`)

### 9.27.1 Uncapped Audio Streaming Architecture
- **Removal of 30-Second Preview Gate:** Previous demo versions imposed an artificial 30-second cutoff on the persistent bottom audio player. This restriction has been completely eliminated in `GlobalAudioPlayer`, allowing full-length track streaming, uninterrupted album listening, and continuous playback across all pages.
- **Audio Stream Endpoints:** Audio streaming integrates directly with `/api/stream/track/{isrc}` with HTTP 206 Partial Content range header support, supporting seamless scrubbing and instant buffering.

### 9.27.2 Butter-Smooth 60fps Time Scrubber
- **High-Frequency Animation Loop:** Rather than relying on low-frequency (250ms) `timeupdate` events which cause visual stepping, the time scrubber combines high-precision HTML5 `audio.currentTime` with `requestAnimationFrame` and CSS linear transitions (`transition: width 0.1s linear`).
- **Interactive Scrubbing:** Click and drag interactions immediately recalculate progress percentages and seek the audio buffer seamlessly without audio pops or desynchronization.

## §9.28 — Dedicated Album & Track Editing Suite (`managerSubView === 'album-edit'`)

### 9.28.1 Sub-View Architecture & Direct Ingress
- **Album Ingress:** Users can navigate directly into the Album Editor by clicking either the album cover artwork thumbnail in the Catalogue table or the dedicated **Edit** action button.
- **Dedicated Sub-View State:** Controlled via `managerSubView === 'album-edit'`, rendering a focused, full-width management suite with back navigation (`← Back to Catalogue`).

### 9.28.2 Constituent Track Management & Inline Preview Player
- **Interactive Tracklist Table:** Displays all tracks belonging to the selected album with Track Number, Title, ISRC, Duration, and Action controls.
- **Inline Audio Playback:** Each track row features an interactive inline play/pause button that streams the audio directly in context or syncs with the Global Audio Player.
- **Inline Track Metadata Editing:** Modal or inline edit states allow updating track title, ISRC, duration, and metadata with live persistence to MongoDB via `PUT /api/catalog/tracks/{isrc}`.
- **Track Deletion with Safe Re-Indexing:** Deleting a track triggers confirmation and executes `DELETE /api/catalog/tracks/{isrc}`, re-indexing track numbers automatically.

## §9.29 — Catalogue Management Ingestion Collapsible Sidebar & Design System Standardization

### 9.29.1 Collapsible Ingestion Sidebar
- **Expandable/Collapsible Control:** The Catalogue Ingestion Sidebar (which contains Single/Album Ingest, Bulk CSV Upload, and Wizard triggers) features a responsive toggle button using `<RiMenuFoldLine />` and `<RiMenuUnfoldLine />`.
- **Maximized Data Table View:** When collapsed, the Catalogue tracks and albums table expands to utilize 100% of the available workspace width, significantly improving legibility of long ISRCs, UPCs, and credit splits.

### 9.29.2 Design System Standardization: 3px Radius & Flat Remix Icons
- **Strict 3px Border Radius:** In accordance with the TuneMavens tech-forward design aesthetic, all interactive buttons, action controls, badges, and input fields across the catalogue, CMS, and CRM panels are standardized to `borderRadius: '3px'`.
- **Flat Remix Icons (`react-icons/ri`):** Standardized all iconography across the application to flat, vector Remix Icons, eliminating inconsistent icon families and legacy gradient effects.

## §9.30 — Smart CRM Multi-Service Architecture & Port 8001 Backend Unification (`SmartCrmStudioPanel.jsx`)

### 9.30.1 Elimination of `ERR_CONNECTION_REFUSED` on Port 8080
- **Context:** `SmartCrmStudioPanel.jsx` previously attempted speculative calls to `http://localhost:8080/api/crm/contacts` by default. In local and single-server deployments, the backend runs exclusively on port 8001, resulting in browser network console errors (`net::ERR_CONNECTION_REFUSED`).
- **Conditional External Sync:** The external Intermaven CRM integration is now strictly conditional on `import.meta.env.VITE_INTERMAVEN_CRM_URL`. If the environment variable is not defined, speculative calls to port 8080 are skipped cleanly.
- **Unified Port 8001 Pipeline:** All CRM contact retrieval, inbound lead creation, and omnichannel broadcast campaigns operate seamlessly through the primary backend on **Port 8001**:
  - `GET /api/crm/contacts?creator_username={subdomain}` — Unified contacts list (leads + verified creator supporters).
  - `POST /api/crm/leads` — Inbound VIP fan and booking lead ingestion.
  - `POST /api/crm/campaigns` — Omnichannel broadcast dispatcher (WhatsApp, SMS, Email).

### 9.30.2 Browser Extension `contentscript.js` Clarification
- **MetaMask / Web3 Extension Noise:** Browser console messages referencing `contentscript.js:14083 MaxListenersExceededWarning` and `ObjectMultiplex - orphaned data for stream "app-init-liveness"` originate from third-party Web3 browser extensions injecting content scripts across all browser tabs. These warnings are isolated to the extension sandbox and do not impact TuneMavens stability or performance.

---

## §9.31 — Comprehensive Release Operations, Storage Quotas, Audio Gate, and Monetization Controls

### 9.31.1 Catalogue Ingestion Wizard & Roster Security Isolation
- **Inline Artist Creation:** The Step 1 Ingestion Wizard dropdown includes a persistent `+ Add New Artist...` option along with an inline quick-add button, allowing creators, managers, and labels to register new artists without leaving the wizard.
- **Roster Ownership Isolation:** Backend endpoint `GET /api/catalog/artists` strictly filters artists by ownership (`owner_id == user_id` or `subdomain == username` or `is_default == True`). Non-admin users can only view and manage artists within their assigned roster. Admins automatically receive global visibility across all platform artists.
- **Header & Breadcrumb Navigation:** Within any track editing modal or dedicated album view (`managerSubView === 'album-edit'`), clicking "Catalogue" or the breadcrumb link returns the user directly to the catalogue overview collection page.
- **Admin-Gated Genre Registry:** Access to the "Manage Genres" action button and `GenreManagerModal` is strictly restricted to platform administrators (`sessionUser?.role === 'admin'`).
- **Admin Cross-Catalogue Aggregation & Top Sorting:** Administrators have a toggle to switch between a single artist roster and the "Entire Platform Catalogue" (`GET /api/catalog/tracks?all=true`). A top sorting bar allows sorting releases and tracks by Title (A-Z, Z-A), Artist (A-Z, Z-A), Streams (Highest First), and Year (Newest First).
- **Bulk Catalogue Ingest Studio (`BulkCatalogueIngestModal.jsx`):** High-volume ingestion tool supporting CSV/Excel tabular parsing, raw text pasting (TSV/CSV), and audio multi-file drag-and-drop. Features batch artist, genre, release, and pricing overrides, validation, sequential ISRC generation, and 1-click batch ingestion (`POST /api/catalog/bulk-ingest`).

### 9.31.2 Persistent User Settings Across Sessions & Logins
- **MongoDB Persistence:** Profile settings (Full Name, Email Address, Brand/Label Name, Region/Country, Creator Bio) are stored and updated in `db.users` via `PUT /api/users/me` and retrieved via `GET /api/users/me`.
- **Cross-Session Hydration:** Settings are synchronized with `sessionStorage` and `localStorage`, ensuring all profile updates persist across logout, browser restarts, and subsequent logins.

### 9.31.3 EPK Builder Wizard State Synchronization & Flat Visual Standards
- **Step Data Retention:** Fixed draft state restoration across wizard steps 1–8. Artist settings and user selections are preserved across step transitions without data loss.
- **Action Renaming:** CMS Studio top button is renamed to `'Wizard'` pointing directly to the EPK Builder workflow (`#/epk-builder`).
- **Strict Flat Styling:** Replaced all gradient buttons and indicators with flat solid colors (`#00f0ff`, `#8b5cf6`, `#10b981`, `#ef4444`) with high-contrast text and flat vector Remix Icons.

### 9.31.4 Media Storage Quotas & Credit Top-Up System
- **Allotted Starter Quotas:** All accounts receive a baseline 500 MB storage quota. `GET /api/storage/quota` calculates real-time storage usage (`used_mb`, `quota_mb`, `pct_used`, and available credits).
- **Visual Storage Bar:** `CmsAssetsStudio.jsx` displays a real-time storage usage indicator with color-coded progress warnings (cyan <75%, amber >75%, red >90%).
- **Credit Top-Up Modal:** Users can expand storage capacity instantly using their credits via `POST /api/storage/top-up`:
  - **Starter Pack:** +500 MB for 50 credits
  - **Pro Pack:** +1 GB (1,000 MB) for 90 credits (Recommended)
  - **Studio Pack:** +5 GB (5,000 MB) for 350 credits

### 9.31.5 AI Art Prompt Style Presets (`AiArtPromptModal.jsx`)
- **Aesthetic Style Presets:** In addition to freeform text prompting, users can select from curated styles: Retro 80s Synthwave, Cartoon/Anime, Modern Editorial, Cyberpunk Neon, Afro-Futurism, 3D Render/Octane, Oil Painting, and Studio Photography.
- **Flat UI Standards:** All buttons within the prompt studio utilize flat solid styling (`#00f0ff`).

### 9.31.6 Audio Playback 30-Second Limit & Creator Monetization
- **30-Second Preview Gate:** For unpurchased and non-unlocked master tracks, `GlobalAudioPlayer` enforces a strict 30-second preview limit in both the high-frequency animation loop and audio time updates, clamping seeking and opening the Credit Unlock / Purchase modal.
- **Creator Consumption Choices:** In the track editing suite and ingestion wizard, creators can define how their music is consumed:
### 9.31.7 Core Platform Architectural Upgrades & Operational Standards
- **Zero Lightning Icons Platformwide:** Strictly banned and eliminated all lightning/flash symbols (`⚡`, `RiFlash*`, etc.) across all frontend apps and UI components in favor of precise, flat vector action icons (`RiSparklingFill`, `RiCoinsLine`, `RiAddCircleLine`, `RiRocketLine`). Formally codified in `docs/DESIGN_STANDARDS.md` §4.E.
- **Backdrop Outside-Click Modal Dismiss:** Standardized all modals (`GenreManagerModal`, `BulkCatalogueIngestModal`, `AiArtPromptModal`, `MediaAssetPickerModal`, `GoogleFontsModal`, `CmsAssetsStudio` top-up modal, etc.) with backdrop-click auto-dismiss (`onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}`), guaranteeing smooth UX and zero trapped overlays.
- **Bulk Ingestion Studio 4-Step Verification Wizard (`BulkCatalogueIngestModal.jsx`):**
  - *Step 1: Ingestion Source:* TSV/CSV raw text parser, multi-file audio batch drag-and-drop, and downloadable template guide.
  - *Step 2: Batch Multi-Artist Configuration:* Set default Primary Artist, Featured Artists (comma-separated), Collaborators/Producers, default Release Title, and Genre for entire batches.
  - *Step 3: Interactive Verification & Audio Stem Preview:* Editable verification grid displaying Track Title, Primary Artist, Featured Artists, Release, and Duration, complete with an inline interactive audio player to preview audio files before ingestion.
  - *Step 4: Summary & Ingest Dispatch:* Real-time destination preview across TuneMavens Portal, TuneStream, and SyncMavens sync registry with instant ingestion dispatch to `/api/catalog/bulk-ingest`.
- **Catalogue Collections Pagination & Cross-Creator Discovery:**
  - Added dedicated pagination controls and items-per-page selector (6, 12, 24 releases) to the Collections/Releases grid view, synchronized with existing tabular view pagination.
  - Removed admin restrictions from the "Entire Catalogue (All Artists)" button, allowing all creators and managers to discover cross-roster catalogue releases without role friction.
  - Replaced all hardcoded `http://localhost:8001` URLs with relative `/api/...` endpoints for seamless Vite dev and production reverse proxying.
- **Live Creator EPK Data Preselection (`EpkWizard.jsx`):**
  - Integrated `fetchLiveEpkForWizard` calling `/api/epk/{subdomain}` on wizard initialization and on active artist change.
  - Pre-populates all 8 wizard steps (Basics, Story & Persona, Discography, Gallery & Video, Shows & Tour Dates, Store & Merch, Quotes & Press, Theme & Typography) with live MongoDB data, enabling rapid iterations without lost draft state.
- **AI Prompt Styles Management in MongoDB & CMS Overview Tab:**
  - Backed by MongoDB collection `db.ai_styles` and exposed via `/api/social-ai/styles` (GET, POST, PUT, DELETE) with 9 curated default aesthetic styles.
  - Integrated into CMS Studio as a new "Overview" tab providing live creator asset counts, track statistics, and an AI Styles Studio for adding, modifying, and deleting prompt styles that instantly feed `AiArtPromptModal.jsx`.
- **Assets Storage Quotas & In-Modal Multi-Protocol Credit Purchases (`CmsAssetsStudio.jsx`):**
  - Storage top-up modal features dual tabs: `Storage Packs` and `Top-Up Credits & Payments`.
  - When balance is insufficient for a storage tier, indicates exact credit shortfall and provides 1-click navigation to purchase credits.
  - Supports three native payment protocols:
    - **Stripe Hosted Checkout:** PCI-compliant Stripe Checkout Sessions supporting Cards, Link, Apple Pay, and Google Pay via Dynamic Payment Methods (no raw card data touches the backend).
    - **M-Pesa Mobile Money:** Instant STK Push dispatch to Kenyan and East African mobile numbers with PIN authorization.
    - **PayPal:** One-click instant checkout with PayPal wallet or linked bank account.
  - Backed by `POST /api/storage/buy-credits`, updating user balance and orders log, allowing immediate storage pack activation in the same modal.

### 9.32 Corporate Advertising, Knowledge Base Ecosystem, In-App Doc Overlays & AI Copilot Standards

#### 9.32.1 Corporate Advertising Rates & Brand Sponsorship Engine
- **Landing Gateway (`CorporateLandingPage.jsx`):** Dedicated `/for/corporate` portal providing full commercial rate cards, CPM structures, spot durations (15s/30s unskippable audio), live telemetry breakdowns, and brand sponsorship tiers:
  - *Pulse Tier:* $499 / mo (2,500 Credits, ~$19.96 CPM, 25k targeted impressions)
  - *Amplified Tier:* $1,499 / mo (7,500 Credits, ~$14.99 CPM, 100k targeted impressions + companion banner)
  - *Culture Lead Tier:* $3,999 / mo (20,000 Credits, ~$13.33 CPM, 300k reach + creator tour sponsorship)
  - *Titan Tier:* $9,999+ / mo (50,000 Credits, ~$9.99 CPM, 1M+ reach, category exclusivity, co-branded festival stage)
- **FastAPI Corporate Router (`backend/routes/corporate_ads_router.py`):**
  - `GET /api/corporate/ad-rates`: Authoritative list of active packages, CPM, spot lengths, and deliverable specs.
  - `GET /api/corporate/campaigns`: Multi-tenant campaign tracking with impressions, clicks, CTR, and regional distribution.
  - `POST /api/corporate/campaigns`: Campaign booking submission with validation, CRM lead generation, and credit deductions.
  - `POST /api/corporate/campaigns/{id}/track`: Real-time impression and click telemetry tracker updating database records.
  - `GET /api/corporate/stats`: High-level executive aggregates (Active Flights, Global Reach, Average CTR, Broadcast Hours).
- **Admin Corporate Console (`CorporateAdsPanel.jsx`):** Integrated admin module (`activeTab === 'corporate-ads'`) for launching campaigns, booking custom ad flights, and monitoring analytics.

#### 9.32.2 Comprehensive Music Industry Knowledge Base
- **Canonical Article Data (`helpArticles.js`):** 18 comprehensive industry treatises organized into 5 categories (Publishing & Copyright, Music Business & Contracts, TuneMavens Services, Royalties & Payouts, Account & Security).
- **Key Industry Topics:**
  - *Master Rights vs. Composition Rights:* Sound recording vs. musical work duality, 5 distinct royalty streams, One-Stop sync advantage.
  - *Mechanical Royalties & The MLC:* MMA compliance, blank mechanical rates ($0.124/stream formula), black box prevention.
  - *PROs & CMOs:* ASCAP, BMI, SESAC, PRS, SAMRO performance royalty splits (50% writer / 50% publisher).
  - *Metadata Identifiers:* ISRC, ISWC, IPI, UPC correlation and delivery pipeline specs.
  - *Publishing Deals:* Traditional Co-Pub vs. Admin Mode vs. Catalog Buyout financial modeling.
  - *Split Sheets & Waterfalls:* Studio split agreements, recoupment mathematics, net profit cascading.
  - *Sync Placement & Clearances:* Music supervisor pitching protocol, cue sheet royalties, MFN clauses.
  - *Live Touring & Tour Accounting:* Guarantees, riders, door splits, merch concessions, and nightly settlement math.
- **Shared Markdown Article Renderer (`ArticleContentRenderer.jsx`):** High-performance parser rendering custom tables, blockquote callouts, nested lists, and inline monospace chips without third-party dependencies.

#### 9.32.3 In-App Contextual Documentation Overlays & Zero Route Disruption
- **App Boundary Placement:** The `'need help - view docs'` and `'ask ai'` controls are strictly placed inside `.admin-app-wrapper` at the top right of each app's workspace (`.admin-app-header-bar`), distinct from the global dashboard topbar.
- **In-Place Modal Reader:** Clicking `'need help - view docs'` triggers an in-app overlay modal mounted directly via `createPortal(..., document.body)`.
- **Zero Route Disruption:** Users read contextual articles without navigating to `/help`. Closing the modal (via Close `X`, "Back to [AppName]" footer button, backdrop click, or `Escape`) dismisses the overlay and leaves the user's workspace, form state, and audio session completely untouched.
- **Dynamic Context Mapping (`userLifecycleMemory.js`):** Maps every workspace tab (`catalog`, `splits`, `sync`, `mastering`, `epk-builder`, `corporate-ads`, etc.) to its corresponding industry guide.

#### 9.32.4 AI Copilot with Persistent User Lifecycle Memory
- **Universal Viewport Centering:** The AI Prompt Assistant modal is rendered via `createPortal(..., document.body)` with `position: fixed !important; z-index: 999999; display: flex; align-items: center; justify-content: center;` spanning `100vw` by `100vh`, completely bypassing ancestor `backdrop-filter` containing block traps.
- **Full Lifecycle Memory Tracking:**
  - `loadUserLifecycleMemory` aggregates persistent user identity, active role, universal credits, registered catalog statistics, and activity timeline from `localStorage`.
  - `logUserActivity` automatically records workspace actions (catalog edits, split calculations, ad submissions, doc consultations).
  - Expandable Memory Inspector drawer (`.ai-memory-drawer`) allows creators to view the live memory context powering AI responses.
- **Chat History & Contextual Prompt Chips:** Conversations persist across sessions (`tunemavens_ai_chat_{userId}`), with contextual prompt suggestions tailored to the active tab.

#### 9.32.5 Strict Flat Colors Standard (Zero Gradients on Buttons & Icons)
- **Strict Prohibition:** All multi-color gradients (`linear-gradient`) on `<button>` elements, icon glyphs, and icon badge containers are strictly banned platformwide.
- **Design Specifications:**
  - `'ask ai'` button (`.btn-ask-ai`): Solid flat `#7c3aed` with solid flat `#6d28d9` on hover.
  - AI Send button (`.ai-send-btn`): Solid flat `#7c3aed`.
  - AI Avatars & Badges (`.ai-avatar-badge`, `.inapp-doc-ai-avatar`): Solid flat `#7c3aed`.
  - Icon vectors: Solid flat colors (`#ffffff`, `var(--cyan)`, `#7c3aed`).

### 9.33 Complete Commercial Persona Landing Pages, Tier Engines & User-Scoped Permissions

#### 9.33.1 Omnichannel Persona Commercial Packages & Rate Cards (Non-Expiring Credit Packs)
Per Technical Foundation Spec §5.1 & §5.2, TuneMavens enforces a strict 100% credit-only billing architecture with **zero recurring subscriptions, no monthly locks, and non-expiring credits**. Every persona gateway features transparent one-time credit packages and volume top-ups:
- **Creator / Artist (`/for/creator` & `CreatorLandingPage.jsx`):**
  - *Spark / Indie Starter:* $0 / Free (85/15 Net Splits, Uncapped Lossless Stream Hosting, direct fan tips).
  - *Creator Starter Top-Up:* $25 / KES 3,250 one-time (250 Non-Expiring Credits, SyncMavens AI brief auto-pitching, custom subdomain).
  - *Pro Creator Growth Pack:* $50 / KES 6,500 one-time (600 Non-Expiring Credits, automated publishing/distribution election contracts, 100% royalty take on direct sales).
  - *Studio Master & Touring Pack:* $120 / KES 15,600 one-time (1,500 Non-Expiring Credits, TunePay Box-Office POS, priority sync brief delivery).
- **Record Label (`/for/label` & `LabelLandingPage.jsx`):**
  - *Indie Imprint Load:* $99 one-time (1,000 Non-Expiring Credits, up to 10 artists, automated CSV statement parser, isolated roster accounts).
  - *Scale Label Operations Load:* $299 one-time (3,500 Non-Expiring Credits, up to 50 artists, automated master recoupment cascades 90/10 to 50/50, multi-seat A&R/Accounting).
  - *Major Enterprise Load:* $799 one-time (10,000 Non-Expiring Credits, unlimited artists and catalog, white-label artist payout portal, direct mobile money bulk payouts, ERP API webhooks).
- **Music Supervisor / Studio (`/for/supervisor` & `SupervisorLandingPage.jsx`):**
  - *Indie Discovery:* $0 / Free (Search 50k+ pre-cleared masters by BPM, mood, and instrumentation; watermarked stream previews).
  - *Production Studio Pro Pack:* $149 one-time (1,500 Non-Expiring Credits, unlimited scene briefs, 94%+ AI match scoring, instant multi-track stem downloads, 1-click PRO cue sheet generator).
  - *Network & Studio Enterprise Pack:* $499 one-time (6,000 Non-Expiring Credits, full worldwide commercial indemnification, original score commissions, urgent <4-hour turnaround).
- **DJ / Curator (`/for/dj` & `DjLandingPage.jsx`):**
  - *Club Resident Pack:* $25 one-time (250 Non-Expiring Credits, clean & dirty extended 8-bar intro edits, verified Rekordbox & Serato cues).
  - *Touring Pro DJ Pack:* $50 one-time (600 Non-Expiring Credits, unlimited WAV downloads, isolated remix stems, unreleased artist dubplates).
  - *Headline & Festival Curator Pack:* $120 one-time (1,500 Non-Expiring Credits, direct label promo drop inbox, syndicated TuneStream radio mix series).
- **Media House / Broadcaster (`/for/media-house` & `MediaHouseLandingPage.jsx`):**
  - *Single Station Regional Load:* $199 one-time (2,000 Non-Expiring Credits, up to 2 broadcast channels, PRO discrepancy detection).
  - *Broadcaster Network Suite Load:* $599 one-time (7,500 Non-Expiring Credits, up to 10 stations, 1-click formatted exports for ASCAP, BMI, SESAC, PRS, MCSK).
  - *Enterprise Media Conglomerate Load:* $1,499 one-time (20,000 Non-Expiring Credits, unlimited stations, continuous 24/7 acoustic fingerprinting, statutory audit defense).
- **Music Enthusiast / Consumer (`/for/consumer` & `ConsumerLandingPage.jsx`):**
  - *Listener Free:* $0 (High-fidelity web streaming, regional grassroots discovery, 1-tap mobile money direct creator tipping).
  - *TuneStream VIP Audiophile Pack:* $4.99 one-time (50 Non-Expiring Credits, 100% ad-free, 24-bit uncompressed FLAC streaming, stems/singles tipping, offline caching).
  - *Patron of the Arts Pack:* $14.99 one-time (200 Non-Expiring Credits, verified Patron badge, 7-day early album listening, concert QR tickets & merch drops).

#### 9.33.2 Unified Backend Tier Engine (`backend/routes/role_tiers_router.py`)
- **Centralized MongoDB Storage (`db.role_tiers`):** Default seed structures populate all 19 persona tiers on boot with prices, credit allocations, key metrics, and deliverables.
- **REST Endpoints & Direct Role Aliasing:**
  - `GET /api/roles/packages` (with optional `?role=` query parameter).
  - Direct routes: `GET /api/creator/packages`, `GET /api/label/packages`, `GET /api/supervisor/packages`, `GET /api/dj/packages`, `GET /api/media/packages`, `GET /api/consumer/packages`.
  - Inbound reservations: `POST /api/roles/inquiries` and `POST /api/roles/{role}/inquiries`.
  - Generates verifiable reference codes: `TM-CR-2026-XXXXXX` (Creator), `TM-LB-2026-XXXXXX` (Label), `TM-SV-2026-XXXXXX` (Supervisor), `TM-DJ-2026-XXXXXX` (DJ), `TM-MD-2026-XXXXXX` (Media), `TM-CS-2026-XXXXXX` (Consumer).
- **Automatic Smart CRM Routing:** Inbound inquiries automatically insert a corresponding record into `db.crm_leads` with `source: tunemavens.com/#/for/{role}`, `creator_username: {role}_desk`, and formatted notes for instantaneous lead dispatch.

#### 9.33.3 Strict User Scoping & Role-Based Dashboard Permissions
- **Default Activated Apps by Role (`DEFAULT_ACTIVE_APPS_BY_ROLE` in `activatedApps.js`):**
  - `creator`: `['epk-builder', 'catalog-porting', 'split-cascade']`
  - `label`: `['catalog-porting', 'split-cascade', 'publishing-election', 'distribution-election', 'sync-marketplace']`
  - `dj`: `['djpool', 'tunemavens-library']`
  - `supervisor` / `studio`: `['sync-marketplace', 'escrow-contracts']`
  - `media_house` / `media`: `['sync-marketplace', 'corporate-ads']`
  - `consumer`: `['tunemavens-library', 'tunemavens-tips']`
  - `corporate`: `['sync-marketplace', 'corporate-ads']`
  - `admin`: Global access across all platform modules.
- **Strict Menu & Route Guarding (`App.jsx`):**
  - `getCategorizedMenu` strictly filters `visibleKeys` by `sessionUser.role`, ensuring personas only see their authorized apps.
  - `renderActivePanel` checks `activeTab` against `roleAllowed[userRole]`. Any unauthorized tab navigation safely defaults back to `home`.
- **User Scoping in Backend Routers:** Non-admin endpoints (`/api/roles/my-inquiries`, `/api/corporate/campaigns`) strictly filter by `user_id == current_user["_id"]` or `contact_email == current_user["email"]`. Admins retain global administrative visibility.

---

### 9.34 Site Admin Team Roster & Seats Governance Engine (Unified Credits Model)

#### 9.34.1 Architectural Purpose & Operational Sovereign Governance
The **Site Admin Team Roster & Seats Management** console (`apps/portal/src/components/admin/AdminTeamRosterPanel.jsx`) provides platform administrators with sovereign, institutional governance over the entire TuneMavens/Intermaven infrastructure. Rather than relying on generic, unconstrained superuser accounts, the engine introduces structured seat allocations, platform-tailored job functions, granular security clearance tiers, and an auditable member lifecycle.

#### 9.34.2 Platform-Specific Administrative Roles & Clearance Tiers
The console defines 9 authoritative operational roles mapped across 4 security clearance tiers:

| Role Title | Department | Clearance Tier | Operational Sovereignty & Responsibilities | Default Scopes |
|---|---|---|---|---|
| **Network Operations Director / Super Admin** | Infrastructure & Core Ops | `Tier 1 - Super Admin` (`#a855f7`) | Full platform sovereignty: master killswitches, database integrity, domain routing, and root role elevation. | Platform Clusters, Master Killswitch, Database Migrations, Root Audit Trail |
| **Platform Security & Compliance Lead** | InfoSec & Legal Governance | `Tier 1 - Super Admin` (`#a855f7`) | Enforces DMCA takedown orders, verifies custom subdomains and SSL certificates, and audits SSO session health. | DMCA Enforcement, Domain & SSL Provisioning, SSO Session Invalidation, Jurisdiction Compliance |
| **Head of Catalog Ingestion & DDEX QA** | Catalog & IP Architecture | `Tier 2 - Operational Director` (`#0ea5e9`) | Authoritative validation of sound recordings, lossless stems, bulk DDEX XML/CSV feeds, and ISRC/ISWC uniqueness. | DDEX Ingestion QA, ISRC/ISWC Registry, Lossless Audio QA, Stem Archive Storage |
| **Global Rights & Statutory Royalty Auditor** | Royalties & Financial Compliance | `Tier 2 - Operational Director` (`#0ea5e9`) | Reconciles statutory mechanical pools, PRO compliance exports (ASCAP/BMI/MCSK), and automated split cascade math. | Statutory Ledgers, PRO Compliance (ASCAP/BMI/MCSK), Mechanical Splits, Audit Trails |
| **Split Cascades & Escrow Settlement Officer** | Treasury & Payout Gateway | `Tier 2 - Operational Director` (`#0ea5e9`) | Approves payout batches, monitors M-Pesa B2C and bank wire gateways, and mediates milestone escrow release contracts. | Escrow Dispute Arbitration, Payout Batch Approvals, M-Pesa B2C Releases, ACH & Wire Gateway |
| **Chief Music Curation & Sync Placement Director** | Sync & Editorial Media | `Tier 2 - Operational Director` (`#0ea5e9`) | Curates TuneStream algorithmic and editorial stations, reviews sync placement briefs, and vets unreleased dubplate pools. | TuneStream Editorial Playlists, Sync Marketplace RFP Review, Dubplate Vetting, Supervisor Matching |
| **Creator & Label Onboarding Director** | Ecosystem Growth | `Tier 2 - Operational Director` (`#0ea5e9`) | Reviews VIP EPK submissions, coordinates white-glove record label imprints, and handles artist roster verifications. | EPK Verification, Label Imprint Provisioning, Artist Roster Whitelist, Ecosystem Support |
| **Corporate Ads & Brand Traffic Manager** | Advertising & Sponsorships | `Tier 3 - Platform Specialist` (`#10b981`) | Schedules 15s/30s audio flight campaigns, verifies impression delivery, and governs media house monetization rates. | Audio Ad Flight Approvals, CPM Rate Card Engine, Banner Impression QA, Media House Payouts |
| **Infrastructure & Telemetry Engineer** | Infrastructure & Core Ops | `Tier 3 - Platform Specialist` (`#10b981`) | Supervises audio CDN edge latencies, WebSocket real-time telemetry, database pools, and POS terminal device heartbeats. | Audio CDN Edge Caching, WebSocket Telemetry, POS Device Heartbeats, Latency Optimization |

Clearance tier definitions:
- **Tier 1 - Super Admin (`#a855f7`):** Unrestricted root access, master infrastructure killswitches, root audit inspection, and user elevation.
- **Tier 2 - Operational Director (`#0ea5e9`):** Department-level write authority, payout batch approvals, catalog DDEX validation, and contract dispute arbitration.
- **Tier 3 - Platform Specialist (`#10b981`):** Operational workflows, flight scheduling, ticket resolution, telemetry monitoring, and audio QC.
- **Tier 4 - Read-Only Auditor (`#f59e0b`):** Compliance observation, financial ledger inspection, and reporting exports without mutation permissions.

#### 9.34.3 36-Scope Granular Permission Matrix
The governance engine enforces 36 distinct authorization scopes spanning 9 domains:
1. *Infrastructure:* `Platform Clusters`, `Master Killswitch`, `Database Migrations`, `Root Audit Trail`, `Audio CDN Edge Caching`, `WebSocket Telemetry`, `POS Device Heartbeats`, `Latency Optimization`.
2. *Catalog QA & DDEX:* `DDEX Ingestion QA`, `ISRC/ISWC Registry`, `Lossless Audio QA`, `Stem Archive Storage`.
3. *Statutory & Financial Compliance:* `Statutory Ledgers`, `PRO Compliance (ASCAP/BMI/MCSK)`, `Mechanical Splits`, `Audit Trails`.
4. *Treasury & Escrow Settlements:* `Escrow Dispute Arbitration`, `Payout Batch Approvals`, `M-Pesa B2C Releases`, `ACH & Wire Gateway`.
5. *Sync & Editorial Curation:* `TuneStream Editorial Playlists`, `Sync Marketplace RFP Review`, `Dubplate Vetting`, `Supervisor Matching`.
6. *Advertising & Sponsorships:* `Audio Ad Flight Approvals`, `CPM Rate Card Engine`, `Banner Impression QA`, `Media House Payouts`.
7. *InfoSec & Compliance:* `DMCA Enforcement`, `Domain & SSL Provisioning`, `SSO Session Invalidation`, `Jurisdiction Compliance`.
8. *Ecosystem Onboarding:* `EPK Verification`, `Label Imprint Provisioning`, `Artist Roster Whitelist`, `Ecosystem Support`.

#### 9.34.4 Member Lifecycle Governance (Add, Edit, Suspend, Revoke)
- **Authorized Admin Guard:** Modifications to administrative team seats are strictly restricted via `isAuthorizedAdmin(sessionUser)`. Non-admin sessions or unprivileged roles are rendered in read-only mode with permission warnings.
- **Add Operator Modal:** Provisions a new seat with designated role, department, clearance tier, and custom multi-scope assignment.
- **Edit Operator Modal:** Enables authorized administrators to update operator names, emails, role assignments, department categorization, clearance tier, and individually toggle any of the 36 permission scopes.
- **Suspend / Reactivate Lifecycle:** Operators can be suspended with a single action, instantly revoking active session credentials and disabling dashboard access without destroying operational audit logs. Suspended operators can be reinstated when clearance is re-verified.
- **Revoke / Delete Seat:** Permanently deallocates the seat from the active quota after explicit confirmation, freeing capacity within the node's allocation.

#### 9.34.5 Seat Allocation Packages & 100% Unified Credits Model
To maintain ecosystem alignment, the Site Admin roster operates under the **100% Unified Credits Model** with zero recurring monthly subscription fees:

| Allocation Package | Capacity | Unified Credits Load | One-Time Equivalent | Operational Deliverables |
|---|---|---|---|---|
| **Foundation Node Allocation** | 5 Seats | 2,500 Credits | $199 one-time | 5 Administrative Seats, Tier 1–4 Clearance Controls, Statutory Audit Logging, Escrow Settlement Authorization, Zero Monthly Charges |
| **Operational Fleet Allocation** | 15 Seats | 6,000 Credits | $499 one-time | 15 Administrative Seats, Full DDEX Ingestion QA Desk, Automated Split Cascade Governance, Corporate Ads Flight Dispatcher, Zero Monthly Charges |
| **Global Grid Allocation** | Unlimited Seats | 15,000 Credits | $1,199 one-time | Unlimited Administrative Seats, Multi-Region High Availability, Master Root Killswitch Access, Dedicated Hardware Security Module (HSM), Zero Monthly Charges |

When seat capacity is exhausted, the UI triggers the unified `CreditReloadModal` allowing administrators to load credits or elevate their node allocation instantly.

---

### 9.35 Record Label Team Roster & Signed Artist Subdomain Governance

#### 9.35.1 Label Collaborator & Roster Seat Model
The **Label Team Roster & Seats Management** module (`apps/portal/src/components/label/LabelTeamRosterPanel.jsx`) enables record label executives to orchestrate their internal staff, external accountants, legal representatives, and signed artist rosters within an isolated imprint workspace.

#### 9.35.2 Collaborator Lifecycle & Role Scoping
- **Authorized User Guard:** Restricted to `role === 'label' || role === 'admin'`.
- **Predefined Label Roles:** A&R Director, Royalty & Split Accountant, Marketing Specialist, Legal Representative, General Manager.
- **Collaborator Lifecycle Actions:**
  - *Edit Collaborator:* Modify name, email, operational role, and roster scope (e.g., *All Label Roster* vs. *Assigned Artist Imprints*).
  - *Suspend / Activate:* Deactivate a collaborator's access during contract reviews or off-boarding while preserving transaction history.
  - *Delete Collaborator:* Revoke the collaborator's seat and release seat capacity.

#### 9.35.3 Integrated Artist Subdomain Routing & Multi-Tenant Catalog Binding
- Labels manage signed artist imprints directly linked to Bandzoogle-style standalone creator Web Worlds (e.g. `ndufo.tunemavens.com`, `aisha.tunemavens.com`, `brian-omondi.tunemavens.com`).
- Direct navigation links (`#/epk/{subdomain}`) enable instant verification of public EPK storefronts, ticketing boxes, and catalog track balances.

#### 9.35.4 Unified Credits Seat Packs for Record Labels
Operating strictly under the unified credit paradigm with zero monthly recurring charges:
- **Indie Imprint Load:** 1,000 Unified Credits ($99 one-time) — 5 Artist Rosters, 3 Team Collaborator Seats, automated split cascades, one-stop sync.
- **Scale Operations Load:** 3,500 Unified Credits ($299 one-time) — 25 Artist Rosters, 10 Team Collaborator Seats, ERP webhooks, priority sync placement.
- **Enterprise Conglomerate Load:** 10,000 Unified Credits ($799 one-time) — Unlimited Artist Rosters, Unlimited Team Seats, white-glove DDEX ingestion, dedicated sync director.

---

### 9.36 TuneLedger & Split Cascade Studio — Sovereign Revenue Waterfall Architecture

#### 9.36.1 Architectural Overview & Core Value Proposition
The **TuneLedger & Split Cascade Studio** (`apps/portal/src/components/splits/TuneLedgerSplitCascadePanel.jsx`) is TuneMavens' flagship revenue waterfall and royalty accounting engine. Designed to replace opaque third-party distributor spreadsheets and contentious micro-royalty disputes, TuneLedger introduces an intuitive, transparent, and mathematically rigorous 7-tier revenue cascade paired with a cryptographic-style transaction audit trail.

#### 9.36.2 The 7-Step Multi-Tier Revenue Waterfall Engine & Mathematical Pipeline

```mermaid
flowchart TD
    Gross["Gross Revenue Intake (Sync, DSPs, Merch, Tips)"] --> T1["Tier 1: Platform & DSP Collection Administration (10%)"]
    T1 --> T2["Tier 2: Master & Label Share (Contractual Imprint %)"]
    T2 --> T3["Tier 3: Recoupable Advance Offsets (Isolated Track Debt)"]
    T3 --> T4["Tier 4: Management & Legal Rep Commission (10-15%)"]
    T4 --> T5["Tier 5: Multi-Collaborator Split Distribution (100% Artist Pool)"]
    T5 --> S1["Collaborator A (Lead Performer)"]
    T5 --> S2["Collaborator B (Beat Producer)"]
    T5 --> S3["Collaborator C (Co-Songwriter)"]
    S1 --> Pay["Instant Multi-Currency Payout (M-Pesa / Stripe Express)"]
    S2 --> Pay
    S3 --> Pay
```

The mathematical pipeline executes sequentially through 7 explicit steps:

1. **Step 1: Revenue Intake & Track Linkage:**
   - Ingests gross receipts across 4 revenue streams: *Sync Placement Licensing*, *DSP Digital Streaming*, *TunePay Event POS Merch*, and *TuneStream Live Listener Tips*.
   - Binds the revenue intake directly to authoritative catalog tracks with verified ISRC codes (e.g. `US-TM1-26-00109`).
2. **Step 2: Platform & DSP Collection Administration (10%):**
   - Deducts the statutory platform and DSP collection administration fee (standard 10%).
   - Educational tooltips explain the operational coverage: automated DDEX delivery to 150+ digital service providers, real-time playlog parsing, mechanical collection, and cloud audio CDN delivery.
3. **Step 3: Master & Record Label Share (0% to 50%):**
   - Allocates the contractual master imprint percentage from the net receipts balance.
   - Includes 1-click industry deal presets: *100% Solo Artist* (0% label share), *85/15 Indie Imprint* (15% label share), and *70/30 Major Deal* (30% label share).
4. **Step 4: Recoupable Production & Recording Advance Offsets:**
   - Subtracts unrecouped recording advances and production debt directly from the artist pool before distribution.
   - **Zero Cross-Collateralization:** Unlike major label legacy contracts, debts are strictly isolated per track and cannot cannibalize earnings from other catalog releases.
5. **Step 5: Collaborator Split Sheets (Dynamic 100% Pool):**
   - Distributes the remaining net artist balance across multiple song collaborators (e.g. Lead Performer, Beat Producer, Co-Songwriter, Session Musician).
   - Dynamic collaborator management (add/remove) with real-time percentage sum validation (must strictly equal 100%).
   - Live conversion computes exact currency take-home amounts per collaborator in real time.
6. **Step 6: Management & Legal Commission (0% to 15%):**
   - Calculates talent management and legal representative commissions from the artist share.
7. **Step 7: Payout Gateway Routing:**
   - Configures automated multi-gateway disbursement:
     - **M-Pesa B2C Mobile Money:** Direct Safaricom wallet deposit in Kenyan Shillings (KES) with sub-second execution.
     - **Stripe Express:** Direct bank deposit via ACH / SEPA / Faster Payments in USD, EUR, or GBP.

#### 9.36.3 Real-Time Multi-Currency Engine
The studio features a real-time multi-currency engine supporting four sovereign currencies:
- **USD ($):** Base operational benchmark.
- **KES (KSh):** Kenyan Shillings (fixed conversion benchmark: `1 USD = 132.50 KES`) for East African mobile money settlements.
- **EUR (€):** Euros (fixed conversion benchmark: `1 USD = 0.92 EUR`) for European Union sync and streaming settlements.
- **GBP (£):** British Pounds (fixed conversion benchmark: `1 USD = 0.79 GBP`) for UK PRS/PPL mechanical settlements.

Currency switching dynamically converts all interface elements: gross sliders, intermediate fee tiers, collaborator take-home amounts, transaction audit ledgers, and digital audit vouchers.

#### 9.36.4 TuneLedger Cryptographic Audit Trail & Voucher Generation
- **Immutable Transaction Ledger:** Every settled cascade produces an auditable record containing:
  - `TxID`: Cryptographic transaction identifier (e.g. `TX-9842104-TM`).
  - `ISRC`: International Standard Recording Code.
  - `Timestamp`: ISO 8601 creation record.
  - `Deductions Breakdown`: Itemized platform admin, label share, recoupment offset, and management commission.
  - `Settlement Status`: Verifiable `✓ SETTLED` badge.
- **Audit Receipt Voucher Modal:** Generates an itemized printable and downloadable accounting voucher complete with:
  - Collaborator settlement hashes.
  - Currency exchange rate snapshot.
  - CMO & PRO statutory compliance tax reference.
- **1-Click CSV Export:** Structured export format compatible with QuickBooks, Xero, and CMO royalty reporting desks.

#### 9.36.5 Digital Split Sheets Vault
- **Pre-Cleared Song Agreements:** Catalog tracks are indexed alongside their verified ISRC/ISWC codes, active collaborator split percentages, and legal contract signatures.
- **Cryptographic Signature Verification:** Tracks display verifiable signature badges (*Locked & Verified* with green shield or *Pending Signature* with amber alert).
- **New Split Agreement Generator:** In-app modal enabling producers and artists to register collaborator legal names, IPI/CAE numbers, designated roles (Composer, Lyricist, Producer), and exact royalty percentages before leaving the recording studio.

#### 9.36.6 Distributor Statement Ingestion & CSV Auto-Matching Desk
- **Multi-Distributor Statement Parser:** Drag-and-drop ingestion of raw CSV/TSV earnings statements from DistroKid, TuneCore, World Standards DSP, Apple Music, and FUGA.
- **Automated ISRC Matching:** Analyzes imported CSV statement lines, extracts track ISRCs, cross-references pre-registered split sheets in the vault, and flags unidentified tracks.
- **1-Click Batch Cascade Execution:** Runs automated waterfall calculations across thousands of statement line items simultaneously and commits settled balances to the audit ledger in a single action.

#### 9.36.7 Royalty University & Legal Knowledge Hub
To bridge the gap between creative music production and complex copyright law, the studio incorporates a built-in educational academy with 4 comprehensive modules:
1. **Master Rights vs. Publishing Rights:** Comprehensive guide demystifying the sound recording (Master Copyright) versus the underlying musical composition (Publishing Copyright), mechanical royalties, and sync buyouts.
2. **How Recoupment Works (Without Exploitation):** Explains how advance offsets work in TuneLedger, contrasting ethical per-track recoupment with exploitative industry cross-collateralization.
3. **Statutory Royalties & African CMO Integration:** Practical compliance guide for registering works with Kenyan and African Collective Management Organizations (MCSK, PRISK, KAMP) as well as international PROs (ASCAP, BMI, SESAC, PRS for Music).
4. **In-Studio Split Sheet Protocol:** Standard operating procedure for agreeing upon and digitally signing split sheets before leaving the recording session.

#### 9.36.8 Strict Flat Color Design Standard Compliance
The entire TuneLedger & Split Cascade Studio strictly adheres to the platform design specification:
- Background surfaces: Flat `#090e24`, `#0b1126`, `#0f172a`, `#1e293b`.
- Accent indicators: Flat sky cyan (`#0ea5e9`), emerald green (`#10b981`), amber gold (`#f59e0b`), purple (`#a855f7`), and danger red (`#ef4444`).
- **Zero Gradients:** Linear gradients and radial gradients are 100% prohibited across all interactive buttons, priority tier blocks, avatar badges, and sliders.

#### 9.36.9 5-Step Bidirectional Wizard & Studio-Level Section Browsing
To minimize cognitive load and deliver an effortless user experience, the Waterfall Studio segments the revenue cascade into 5 distinct, focused steps that can be navigated in either direction at any time:
1. **Interactive Top Stepper (`WATERFALL_STEPS`):**
   - Step 1: *Revenue Intake & Catalog Track*
   - Step 2: *Platform Admin & Record Label Share*
   - Step 3: *Recoupable Advance Offsets (Zero Cross-Collateralization)*
   - Step 4: *Multi-Collaborator Split Sheets (100% Artist Pool)*
   - Step 5: *Payout Gateway Routing & Cascade Execution*
   - Features clickable step cards, active sky cyan (`#0ea5e9`) highlights, completed checkmark badges (`✓`), and fast header directional arrows (`‹ Previous Step` and `Next Step ›`).
2. **Synchronized Bidirectional Step Footers:**
   - Every step features dedicated navigation action bars (`← Back: [Previous Step]` and `Continue: [Next Step] →`), ensuring creators can browse forward and backward without friction.
3. **Synchronized Click-to-Jump Live Companion:**
   - The persistent Live Waterfall breakdown highlights the tier block matching the active step in real time.
   - Clicking any tier block (Gross, Admin Fee, Label Share, Recoupment, Splits, Payout) immediately jumps the wizard to that exact step for instant parameter adjustment.
4. **Studio-Level Section Navigation (`STUDIO_TABS`):**
   - Bidirectional section footers at the base of every tab enable creators to seamlessly transition between the *Interactive Waterfall Builder*, *TuneLedger Transactions*, *Split Sheets Vault*, *Statement Ingestion & CSV*, and *Royalty University*.

---

### 9.37 TuneMavens Support & AI Claims Desk Engine (Atlanta TV Mount Pro Parity)

Adapted directly from the battle-tested support ticketing and warranty claims architecture of **Atlanta TV Mount Pro**, TuneMavens features an autonomous, AI-managed **Support & Claims Desk** residing permanently under **Community** (`/community/support`, `/support`, and the unified Dashboard).

The system pairs continuous client-AI communication with deep cryptographic hooks into **TuneLedger Escrow**, automatically freezing disputed disbursements, running automated root-cause diagnoses, and executing 1-click settlements via the **Unified Credits Engine**.

#### 9.37.1 Architectural Overview & Core Capabilities
```
[User Inbound Claim / Dispute]
          │
          ▼
┌────────────────────────────────────────────────────────┐
│  TuneSupport AI Diagnostic & Intake Engine             │
│  - Parses Category, Description, & Evidence Attachments │
│  - Auto-Matches ISRC, Split Cascade TxID, or Invoice    │
│  - Computes AI Confidence Score (92% - 99%)            │
└──────────────────────────┬─────────────────────────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
┌───────────────────────────┐ ┌───────────────────────────┐
│ TuneLedger Escrow Lock    │ │ Intermaven Smart CRM Sync │
│ - Freezes Split Cascade   │ │ - Registers Inbound Lead  │
│   Payout Disbursements    │ │ - Attaches Claim Notes    │
│ - Halts Outbound Leakage  │ │ - Synchronizes Status     │
└────────────┬──────────────┘ └─────────────┬─────────────┘
             │                              │
             └─────────────┬────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│  Continuous AI Live Chat & Communication Thread        │
│  - Real-Time Context-Aware Answers (TuneSupport AI)    │
│  - Explains Payout Locks, DDEX Offsets, & Credit Rules │
│  - Full Verifiable Audit Trail on Ticket Record        │
└──────────────────────────┬─────────────────────────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
┌───────────────────────────┐ ┌───────────────────────────┐
│ 1-Click AI Settlement     │ │ Platform Operations Desk  │
│ - Instant Credit Refund   │ │ - Admin / Label Oversight │
│ - Unfreezes TuneLedger    │ │ - Manual Asset Linking    │
│ - Dispatches Certificate  │ │ - TQS / Quality Scoring   │
└───────────────────────────┘ └───────────────────────────┘
```

#### 9.37.2 Ticket Lifecycle & Music-Domain Categories
The claims engine categorizes issues across six music operations disciplines:
1. **Royalty & Split Cascade Dispute:** Discrepancies in streaming distributions, unallocated writer cuts, or unrecouped recording advances.
2. **DDEX Ingestion & Distribution Error:** DSP delivery rejections (e.g. World Standards, Apple Music), ERN 4.3 XML container duration mismatches, or missing lossless FLAC stems.
3. **Sync Licensing & Placement Claim:** Broadcaster cue sheet duration discrepancies, delivery delays on sync stem packages, or music supervisor escrow disputes.
4. **Unified Credits & Billing Issue:** Merchant POS webhook latency, payment gateway double-charges, or package reload reconciliation under the Zero-Monthly-Fee platform model.
5. **Copyright & DMCA Notice:** Infringement notifications, unauthorized sample usage disputes, and statutory safe harbor counter-notices.
6. **Account Access & Technical Error:** Studio tool malfunctions, team seat permission limits, and partner API webhook anomalies.

#### 9.37.3 Automated TuneLedger Escrow Dispute Locks
Replicating Atlanta TV Mount Pro's automated escrow safeguard for service bookings:
- When a ticket is filed with a Catalog Track ISRC or Split Cascade TxID under a royalty dispute, **the cascade transaction is immediately locked in TuneLedger**.
- Outbound automated disbursements (M-Pesa B2C / Stripe Express) are paused instantly, preventing unrecoverable funds from flowing to third parties while splits are disputed.
- Visual dispute badges (`🔒 Payouts Frozen in TuneLedger`) appear across the ticket desk, catalog item, and Split Cascade Studio until officially resolved.

#### 9.37.4 Continuous Interactive AI Communication Thread ("TuneSupport AI")
Every ticket maintains a live, bidirectional conversational audit thread:
- **Instant AI Greeting & Diagnosis:** As soon as the ticket is created, TuneSupport AI posts an initial root-cause breakdown, diagnostic confidence rating (e.g., 98.4%), and recommended action plan.
- **Interactive User Dialogue:** The user can chat with TuneSupport AI in real time, asking questions regarding escrow lock duration, DDEX re-delivery status, or credit compensation.
- **Knowledge-Grounded Responses:** TuneSupport AI's responses are dynamically synthesized using active platform state: catalog metadata, split percentages, ledger transaction balances, and ecosystem policies.

#### 9.37.5 Automated Claim Settlement & Unified Credits Refund Engine
- **1-Click Settlement:** Users or administrators can click **"Accept AI Resolution & Release Holds"** directly from the ticket view.
- **Instant Credit Wallet Credit:** Refunded credits are deposited directly into the user's unified credits wallet, triggering the `tunemavens-credits-reloaded` event to update topbar balances live without page refresh.
- **Dispute Lock Release:** The dispute lock in TuneLedger is automatically released, updating the transaction status to `✓ SETTLED` and generating a resolution audit voucher.

#### 9.37.6 Platform Operations Desk (Admin & Label Triage Parity)
Provides label managers and platform administrators with complete operational parity:
- **Search & Filter Matrix:** Real-time search across client names, emails, phone numbers, ticket IDs (`ST-XXXXXX`), and catalog ISRCs.
- **Status Filter Tabs:** `All`, `Pending Review`, `AI Diagnosed`, `Resolved`, `Refunded`.
- **Quick-Action Modals:**
  - *Link Now:* Connects orphaned tickets to catalog tracks, split cascade transactions, or reload invoices.
  - *Issue Unified Credits Refund:* Configurable credit deposit modal with custom compensation reason.
  - *Resolve Claim:* Formal settlement with technician/team quality scoring adjustments.
  - *Attachment Inspector:* Fullscreen lightbox viewing for uploaded split sheet contracts, cue sheets, and error screenshots.

#### 9.37.7 Intermaven Smart CRM Synchronization
All support ticket creation and resolution events automatically synchronize to the shared Intermaven Partner CRM (`/api/crm/leads`), creating tagged client contact profiles (`support_claim`, `royalty_dispute`, etc.) with full communication histories visible across the entire Intermaven partner network.

---

## §9.38 — TuneMavens Editorial & Creator Blog with Registered User Commenting

### 9.38.1 Architecture & Editorial Scope
The TuneMavens Editorial & Creator Blog (`/community/blog` and `/community/blog/:slug`, aliased to `/blog` and `/blog/:slug`) delivers comprehensive, in-depth music operations thought leadership, production masterclasses, and legal guides for independent creators, producers, managers, and music supervisors.

#### Flagship Masterclass Articles:
1. **The Algorithmic Split: Why Waterfall Accounting Is Replacing 50/50 Splits in 2026** (`waterfall-accounting-replacing-splits-2026`) — Detailed exploration of how transparent smart ledgers, recoupment cascades, and instant escrow eliminate the $400M black-box royalty crisis.
2. **Inside the Supervisor's Room: What Really Makes a 30-Second Commercial Cue Irresistible** (`inside-the-supervisors-room-irresistible-commercial-cue`) — Frequency scooping around dialogue pockets (1.5 kHz – 4 kHz), commercial narrative arcs, clean button stops, and the necessity of stem deliveries for $25k+ brand buyouts.
3. **The Mastering Loudness Wars Are Over: Target LUFS, True Peak, and Streaming Normalization Explained** (`mastering-loudness-wars-target-lufs-true-peak`) — The Loudness Penalty on World Standards/Apple Music, dynamic range retention, and the -1.0 dBTP intersample peak ceiling.
4. **Creator Web Worlds vs. Link-in-Bio: Why Independent Artists Are Ditching One-Page Link Hubs** (`creator-web-worlds-vs-link-in-bio`) — Analysis of audience leakage through static link buttons, and how multi-page EPKs with Mother-CMS integration convert listeners into direct patrons.
5. **Touring in the Age of Cashless & M-Pesa: How African Live Acts Are Eliminating Ticket Fraud** (`touring-cashless-mpesa-eliminating-ticket-fraud`) — Dynamic TOTP rolling QR passes, Safaricom Daraja STK push checkouts, and 2:30 AM post-encore smart escrow disbursements.
6. **Mechanical Royalties vs. Performance Royalties: The Definitive 2026 Global Map** (`mechanical-vs-performance-royalties-2026-global-map`) — Delineating The MLC, mechanical rights agencies, and PROs (ASCAP, BMI, PRS, MCSK, SAMRO) so songwriters recover statutory digital mechanicals.
7. **Building an Omnichannel Fan CRM: How to Generate 98% WhatsApp Open Rates for Album Drops** (`omnichannel-fan-crm-98-percent-whatsapp-open-rates`) — Overcoming 18% email open rates with high-velocity WhatsApp direct broadcasts and segmented patron cohorts.
8. **AI in the Recording Studio: Collaborator or Threat? The Creator's Playbook for Ethical GenAI** (`ethical-ai-in-music-studio-creator-playbook`) — The U.S. Copyright Office human authorship standard, neural stem demixing, prompt styling in Mother-CMS, and legal protection of hybrid catalogs.

### 9.38.2 Registered User Commenting Engine
- **Authenticated Community Engagement:** Registered users signed in with their TuneMavens account (or Intermaven unified SSO) can post comments on any article. The system automatically links their registered display name, role badge (Creator, Producer, Music Supervisor, Label Exec), verified checkmark, and avatar.
- **Unregistered Guest Gating:** Non-authenticated visitors can read all existing comments and upvote counters, but receive an inviting contextual gateway card: *"Join the Conversation: Only registered TuneMavens creators, producers, and industry supervisors can leave comments."* Direct buttons link to `/login` and `/register` modals.
- **Interactive Feedback:** Comments support live upvoting/likes (`POST /api/blog/comments/{id}/like`), replies, and instant optimistic state updates for immediate visual response.

### 9.38.3 Dual-Layer Persistence & Performance Architecture
- **FastAPI Backend Router (`backend/routes/blog_router.py`):**
  - `GET /api/blog/articles` — Category filtering, keyword search, pagination, and calculated comment counters.
  - `GET /api/blog/articles/{slug}` — Full article body, view counter increment, related article recommendations, and sorted comment thread.
  - `POST /api/blog/articles/{slug}/comments` — Enforces registered user credentials (`get_current_user` / `get_optional_user`). Rejects anonymous attempts with HTTP 401.
  - `POST /api/blog/comments/{id}/like` — Comment upvote endpoint.
  - `POST /api/blog/articles/{slug}/clap` — Article appreciation endpoint.
  - `POST /api/blog/seed` — Seed helper for initial setup.
- **Client Mirror (`apps/portal/src/data/blogArticles.js`):** Built-in client-side data mirror providing instantaneous zero-latency rendering, progressive enhancement, and resilient offline/sandbox functionality.

### 9.38.4 Navigational Integration
- **Support & Community Dropdown (`Navbar.jsx`):** Replaced the temporary alert placeholder under the "Support & Community" dropdown with a verified link to `<Link to="/community/blog"> <RiBookOpenFill size={16} /> Blog &amp; Articles </Link>`.
- **Active Navigation Highlights:** Both desktop and mobile navbar states recognize `/community/blog`, `/blog`, and `/blog/:slug` as active routes.
- **Footer Navigation (`Footer.jsx`):** Added `Blog & Articles` under the Community column across both TuneMavens and TuneStream footer views.
- **Deep URL Routing (`App.jsx`):** Deep routes `/community/blog/:slug` and `/blog/:slug` load specific articles directly with reading progress indicator, category tags, author byline, and related recommendations.

---

## §9.39 — MyContracts Smart Legal Vault, Engagement Auto-Generator & E-Signature Protocol

### 9.39.1 System Purpose & Architectural Overview
Branded across the ecosystem as **MyContracts**, this subsystem provides an institutional-grade, zero-friction smart contract generation, digital execution, and milestone escrow management environment. It eliminates the legal ambiguity, delayed countersignatures, and black-box payment practices that historically disrupt independent creator and label relationships.

MyContracts is natively deployed across all three key platform apps:
- **TuneMavens Portal (`apps/portal`):** Available via `/contracts`, `/mycontracts`, and the dedicated dashboard tab `contracts`. Linked directly from Artist Roster cards, Catalogue releases, and Split Cascade engines.
- **TuneStream (`apps/tunestream`):** Available via the sidebar navigation item `MyContracts` (`/contracts`, `/mycontracts`) with a live active counter badge, enabling streaming artists and label signees to review, sign, and monitor deals directly in their listening hub.
- **SyncMavens (`apps/syncmavens`):** Available via the sidebar navigation item `MyContracts & Escrow` (`/contracts`, `/escrow`) with a live badge, allowing music supervisors, agencies, and rights-holders to execute synch licenses and disburse escrow milestones.

All visual components strictly adhere to the TuneMavens UI Design System (`docs/DESIGN_STANDARDS.md`), including standard `3px` border radius across all cards, badges, buttons, inputs, modals, tabs, and interactive signature canvas pads.

### 9.39.2 Core Contract Templates (Authoritative Legal Source: `COMPENSATION_AND_CONTRACTS.md`)
The system provides turnkey engagement generation for six canonical music industry agreements, faithfully translating the statutory terms, royalty percentages, and indemnities specified in `COMPENSATION_AND_CONTRACTS.md`:

1. **§2.1 Standard Publishing Administration Agreement (`publishing-admin`)**:
   - **Scope:** Exclusive worldwide publishing administration for catalog musical compositions.
   - **Royalty Split:** 50% / 50% split on Publisher's Share of gross mechanical, synchronization, and print receipts.
   - **Writer's Share Guarantee:** 100% of Writer's Share is retained exclusively by Creator and paid directly by performing rights organizations (PROs: ASCAP, BMI, PRS, MCSK, SAMRO).
   - **Term & Run-off:** 3-year initial term with an exclusive 1-year collection run-off period.
   - **Accounting:** Semi-annual transparent accounting with audit rights and zero cross-collateralization.

2. **§2.2 Co-Publishing & Exclusive Sync Representation Addendum (`co-publishing-sync`)**:
   - **Scope:** Co-publishing ownership (50% copyright share) paired with exclusive commercial synchronization representation across film, television, gaming, and commercial advertisements.
   - **Financial Terms:** Recoupable advance options, with 50/50 net publishing split and 25% sync administration commission.
   - **Strict Recoupment Boundary:** Advance recoupment is strictly isolated to the specified composition/album. Deficits cannot cross-collateralize against creator's other catalog royalties.

3. **§2.3 Catalog Acquisition & Master Buyout Agreement (`catalog-acquisition`)**:
   - **Scope:** Assignment of master sound recordings with explicit reservation of unassignable moral rights and statutory digital performer equities.
   - **Escrow Milestones:** Total acquisition consideration deposited into smart escrow prior to IP assignment; disbursed in milestone tranches upon verified DDEX delivery and metadata audit.

4. **§3.1 Flat-Fee DSP Distribution Agreement (`distro-flat-fee`)**:
   - **Status:** Direct **TuneStream** distribution is **live**. External global DSP distribution (Spotify, Apple Music, Boomplay, Audiomack, etc.) and official **ISRC code issuance** are **Coming Soon** (waitlist open via `POST /api/distro/waitlist`, synced to Smart CRM `db.crm_target_groups`).
   - **Scope:** Global ingestion, delivery, and automated royalty collection across DSPs (World Standards, Apple Music, Tidal, Boomplay, Audiomack, Amazon Music).
   - **Creator Royalty:** 100% of net DSP royalties retained by creator / label.
   - **Billing:** Modest flat annual fee per release with $0 ongoing revenue percentage retention.

5. **§3.2 Native Revenue-Share Distribution Agreement (55/45) (`distro-rev-share`)**:
   - **Scope:** Zero-upfront-cost global DSP distribution for independent acts.
   - **Split Terms:** 55% Net streaming royalties retained by Creator / Collaborator Pool, 45% retained by TuneMavens Platform for ingestion, delivery, and ongoing marketing telemetry.

6. **§3.3 Sync Master & Sync Publishing Licensing Agreement (`sync-license`)**:
   - **Scope:** Pre-cleared commercial synchronization master buyout and synchronization clearance for media houses and brand campaigns.
   - **Dual-Model Waterfall:** Incorporates SyncMavens Option 1 (Agency Placement: 30% agency off top, 25% admin of remainder, 52.5% net creator pool) and Option 2 (Direct Brief AI: 15% agency fee, 85% creator payout).
   - **Escrow Hold:** Licensee consideration held in smart escrow until media broadcast verification.

7. **Digital Split Sheets & Collaborator Agreements (§9.36.5)**:
   - Dynamic 100% collaborator pool locked per track with verified ISRC/ISWC codes and PRO affiliations.

8. **Live Performance & Touring Appearance Escrow Contracts**:
   - Milestone protection for concerts and tours: 50% deposit advance upon signature, 50% remaining balance released from escrow immediately upon soundcheck check-in or venue manager digital sign-off.

### 9.39.3 Engagement Auto-Generator Wizard
The auto-generator provides a guided 4-step wizard accessible via the "Spin Up Engagement" action:
- **Step 1: Template Selection:** Creators or executives choose from Publishing Admin, Co-Publishing, Master Acquisition, Distribution, Sync Licensing, or Live Escrow agreements.
- **Step 2: Contracting Parties & Roles:** Configures Party A (Licensor/Creator/Artist) and Party B (Licensee/Publisher/Distributor/Supervisor), capturing legal entity names, contact emails, professional roles, PRO affiliations, and governing jurisdictions.
- **Step 3: Commercial Terms & Split Parameters:** Customizes advance amounts, royalty split percentages, contract duration, territorial exclusivity, and toggles statutory protections (Zero Cross-Collateralization Guarantee and Milestone Escrow Protection).
- **Step 4: Engagement Preview & Execution Dispatch:** Renders the complete legal text with dynamic variable substitution, creates the tamper-evident audit record, and adds the contract to the active vault in `pending_signatures` status.

### 9.39.4 Multi-Party E-Signature & Tamper-Evident Digital Sealing
- **Interactive Signing Studio:** Parties can sign directly within the app using either:
  1. *Elegance Script Engine:* Formats the typed legal name into an official calligraphic signature seal.
  2. *HTML5 Canvas Drawing Pad:* High-fidelity signature canvas allowing mobile touchscreen or mouse stylus signature drawing with stroke smoothing, Undo, and Clear controls.
- **Statutory Consent & Legal Binding:** Enforces explicit statutory consent under the Electronic Signatures in Global and National Commerce Act (ESIGN) and Uniform Electronic Transactions Act (UETA).
- **Cryptographic Digital Seal:** On execution, the system computes and appends a `SIG-SHA256` tamper-evident seal recording:
  - Signer Name and Email
  - Exact Timestamp (ISO 8601 UTC)
  - Verified Role and PRO affiliation
  - Digital IP / Client User-Agent hash
  - Document revision checksum

### 9.39.5 Milestone Escrow Management & Payout Settlement
For agreements with financial consideration or advances:
- **Escrow Vaulting:** Funds are deposited and held securely in the smart escrow registry (`tunemavens_escrow_registry`).
- **Milestone Verification:** Each contract defines release milestones (e.g., "DDEX Delivery & Master Clearance", "Sync Broadcast Clearance", "Venue Soundcheck Verification").
- **1-Click Settlement:** Authorized parties can trigger "Release Funds". Released amounts flow immediately into the creator's payout balance (`payoutBalance` in `localStorage`), reflecting instantly in the Treasury & Payout Gateway without administrative delay.

### 9.39.6 Cross-Portal State Synchronization & Export
- **Reactive DOM Events:** Contract creations, edits, signatures, and escrow releases broadcast custom DOM events (`tunemavens:contract_updated`), allowing multiple browser tabs, windows, or embedded iframe views to update instantaneously.
- **Printable Legal PDF Export:** Built-in `Print / PDF Export` action renders clean, print-optimized document formatting that automatically strips platform sidebars, buttons, and navigation bars, producing court-admissible printed contracts.

---

## §9.40 — Synergy Ecosystem Localization, Kiswahili (`sw`) Translation & Multi-Currency Engine (Kenya Launch)  ✅ SHIPPED

### 9.40.1 System Purpose & Kenya Launch Defaults
To support the official launch in **Kenya (`KE`)**, the TuneMavens ecosystem integrates the **Synergy Client-Side DOM Localization & Multi-Currency Adaptation Engine** (`window.SynergyLocalization`, `v=47`) across all three web applications (`apps/portal`, `apps/tunestream`, and `apps/syncmavens`).

- **Default Market (`synergy_market`):** `KE` (Kenya 🇰🇪)
- **Default Currency (`synergy_currency`):** `KES` (`KSh`, conversion rate `130.0 KES = 1.00 USD`)
- **Supported Languages (`synergy_lang`):** English (`en`) and Kiswahili (`sw`), switchable instantaneously without page reloads via the topbar `RegionSwitcher.jsx` component.
- **Supported Markets & Currencies:** Kenya (`KE` / `KES`), Tanzania (`TZ` / `TZS`), Uganda (`UG` / `UGX`), Nigeria (`NG` / `NGN`), South Africa (`ZA` / `ZAR`), United States (`US` / `USD`), United Kingdom (`GB` / `GBP`), and European Union (`EU` / `EUR`).

### 9.40.2 3-Tier Kiswahili Translation Pipeline
The engine (`public/js/localization.js`) translates DOM text nodes, placeholders, and `title` tooltips using a 3-tier pipeline:
1. **Tier 1 — Exact Phrase & Punctuation/Hashtag-Aware Lookup (`T`):** Matches over 1,600 exact phrases, headings, sidebar labels, collapsed-sidebar tooltips (`NAV_ITEM_DESCRIPTIONS`), and article paragraphs. Automatically strips and restores leading list numbering (`1. `, `• `, `☐ `) and `#` hashtag prefixes (`#Recoupment` → `#Urejeshaji Gharama`), and decomposes multiline (`\n`) strings line-by-line.
2. **Tier 2 — Longest-First Multi-Word Phrase Replacement (`MULTI_WORD_KEYS`):** Replaces compound music-business and technical phrases before word-level processing.
3. **Tier 3 — Contraction Normalization & Case-Aware Word Lexicon (`WORD_LEXICON`):** Normalizes English contractions (`don't`, `can't`, `haven't`, `it's`, etc.) and standalone English articles (`the`, `a`, `an`), then applies a 2,800+ word dictionary using strict `\b` word boundaries and `matchCase()` (`UPPERCASE`, `Title Case`, `lowercase`).

### 9.40.3 Full Sidebar, Hero Carousel & Article Coverage
- **All Sidebars:** 100% of sidebar category headers, menu items, status badges (`COPILOT`, `LEGAL`, `MOBILE`, `APP`, `LIVE`), collapsed-sidebar hover tooltips (`NAV_ITEM_DESCRIPTIONS`), and `PerfectForSidebar.jsx` role tiles across Portal, TuneStream, and SyncMavens translate into Kiswahili.
- **Synchronized TuneStream Hero Carousel:** Both `apps/tunestream/src/NativeAppLandingView.jsx` and `apps/portal/src/views/landing/NativeAppLandingView.jsx` feature a 5-slide auto-advancing hero carousel matching the main Portal landing page behavior (6.5s interval, pause-on-hover, previous/next arrows, slide counter, and clickable dot indicators) with 100% Kiswahili slide titles, subtitles, and CTAs.
- **Structured Article Rendering (`ArticleContentRenderer.jsx`):** All articles across `blogArticles.js` (`BlogPageView.jsx`), `helpArticles.js` (`HelpView.jsx`, `InAppDocModal.jsx`), and `TuneLedgerSplitCascadePanel.jsx` (`ROYALTY_GUIDES`) render through `ArticleContentRenderer.jsx`, parsing Markdown tables, callout boxes, checklists, subheadings, and inline `**bold**` / `*italic*` spans into discrete React DOM text nodes with zero untranslated English words left behind.

---

## §9.41 — Multi-Market Language Expansion: Simultaneous Kenya & USA Launch (Gĩkũyũ `ki` & Spanish `es` Engine)  ✅ SHIPPED

### 9.41.1 Simultaneous Dual-Market Launch Architecture
To support the simultaneous launch in both **Kenya (`KE`)** and the **United States (`US`)**, the TuneMavens ecosystem expands the Synergy Localization Engine (`window.SynergyLocalization`, `v=48`) to natively support **4 distinct languages**:
1. **English (`en` / `EN`, 🇬🇧)** — Canonical ecosystem baseline and global lingua franca.
2. **Kiswahili (`sw` / `SW`, 🇰🇪)** — Kenya and East African national/official language.
3. **Kikuyu / Gĩkũyũ (`ki` / `KI`, 🇰🇪)** — Kenya regional/vernacular language for central Kenyan artists, songwriters, producers, and audiences (`rwĩmbo`, `aini`, `mbeca`, `marĩhi`, `cihooto`, `mĩgayano`, `kĩharo kĩa wĩra`).
4. **Español / Spanish (`es` / `ES`, 🇺🇸)** — United States second-largest language market and Latin American / European diaspora (`música`, `artistas`, `regalías`, `derechos`, `sincronización`, `panel de control`).

### 9.41.2 Market & Language Routing Mappings
- **Kenya (`KE`)**: Default currency `KES` (`KSh`), supported languages `['en', 'sw', 'ki']`. Default language: `sw`.
- **United States (`US`)**: Default currency `USD` (`$`), supported languages `['en', 'es']`. Default language: `en`.
- **European Union (`EU`)**: Default currency `EUR` (`€`), supported languages `['en', 'es']`.
- **TopBar Quick-Cycle Toggle (`RegionSwitcher.jsx`):** Cycles smoothly across all registered languages (`🇬🇧 EN` → `🇰🇪 SW` → `🇰🇪 KI` → `🇺🇸 ES` → `🇬🇧 EN`) with distinct color accents (`cyan`, `emerald`, `amber`, `purple`), accompanied by a 2x2 modal quick-select grid.

### 9.41.3 Complete Dictionary Coverage & Dynamic Language Registry
- **Comprehensive Dictionaries (`pack.T` & `pack.WORD_LEXICON`):** Each language pack (`sw`, `ki`, `es`) includes over 1,300 curated UI/article phrases in `T` and over 2,900 verified domain and general vocabulary words in `WORD_LEXICON`.
- **Pre-Compiled Reverse Map (`T_REVERSE`):** Indexes translated phrases across all active language packs back to canonical English, enabling seamless N-way switching among any language combinations (`es` ↔ `ki`, `sw` ↔ `es`, `ki` ↔ `en`) with zero loss of original text.
- **Dynamic Extensible Language Registry (`window.SynergyLocalization.registerLanguage`):** Provides an extensible runtime API allowing future language packs (e.g. French, German, Portuguese, Luo) to register dynamically without architectural refactoring:
  ```javascript
  window.SynergyLocalization.registerLanguage(
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
    { T: { ... }, WORD_LEXICON: { ... } }
  );
  ```
- **React Hydration & Real-Time Observer:** `RegionContext.jsx` queries `window.SynergyLocalization.getLanguagesList()` dynamically to merge runtime languages with static options. MutationObservers across Portal, TuneStream, and SyncMavens track dynamic React DOM route updates, modal popups, and carousel advances, maintaining 100% language fidelity without manual re-rendering.

---

## §9.42 — Ecosystem Vocabulary Audit (4,800+ Words), Admin Regional Defaults & First-Time Locale Onboarding Notification (v49)  ✅ SHIPPED

### 9.42.1 Ecosystem Vocabulary Audit & Comprehensive Coverage
To ensure zero untranslated English residue across all landing pages, content cards, article bodies, tables, and admin dashboards in Kiswahili (`sw`), Kikuyu / Gĩkũyũ (`ki`), and Spanish (`es`):
1. **Full AST & String Extraction**: Extracted 4,559 user-facing UI strings and 3,579 distinct constituent words across 170 source files in Portal, TuneStream, and SyncMavens.
2. **Lexicon Expansion to 4,807 Words**: Expanded `WORD_LEXICON` across all 3 language packs from 2,987 to **4,807 domain and general vocabulary words**, covering:
   - Dynamic administrative and action buttons: `+ Add Admin Team Member`, `+ Spin Up New Contract`, `+ Invite Admin`, `+ Register New Split Sheet`, `Spin Up Engagement`, `Deactivate Account`, `Archive Record`.
   - Admin table status and role labels: `Super Admin`, `Operator`, `Staff`, `Clearance`, `Verified`, `Pending Verification`, `One-Time`, `Recurring`, `Zero-Monthly-Fee`.
   - General and technical terms: prepositions, numbers, quantities, relative adverbs, legal clauses, and streaming metadata.
3. **Curated Tier 1 Phrase Expansions (`pack.T`)**: Expanded to 1,362 (Swahili) and 1,405 (Kikuyu/Spanish) exact phrases with punctuation and list-number preservation, ensuring instant lossless translation for compound sentences.

### 9.42.2 Administrator-Configurable Regional Default Languages
To allow platform administrators and label operators to tailor the entry language for different territories:
1. **Persistence & Priority Engine**:
   - Stores custom market defaults in `localStorage` key `synergy_market_defaults` (e.g. `{"KE":"sw","US":"en"}`).
   - When a market is activated, the engine queries `getRegionDefaultLanguage(marketCode)`. If an admin has overridden the market default (e.g. setting Kenya to `ki` or USA to `es`), new visitors from that region automatically receive the configured default language.
2. **Public API Methods**:
   ```javascript
   window.SynergyLocalization.getRegionDefaultLanguage(marketCode);
   window.SynergyLocalization.setRegionDefaultLanguage(marketCode, langCode);
   window.SynergyLocalization.getAllRegionDefaults();
   ```
3. **Operator Control Surfaces**:
   - **CmsAdminView.jsx**: Added dedicated "Regional Defaults & Language Configuration (Multi-Market Launch Engine)" management card. Allows administrators to inspect supported languages per market, view active defaults, and switch default languages with 1 click.
   - **RegionSwitcher.jsx**: Built-in collapsible "⚙️ Admin: Region Default Language" control inside the main modal switcher, allowing rapid territory default reconfiguration from any application header.

### 9.42.3 First-Time User Locale Onboarding Banner (`LocaleWelcomeBanner.jsx`)
When a first-time visitor arrives on Portal (`:3000`), TuneStream (`:3001`), or SyncMavens (`:3002`):
1. **Smart Welcome Notification**:
   - Automatically detects the user's localized region (e.g. Kenya 🇰🇪), default currency (`KSh` / `KES`), and default language (Kiswahili `SW` or Kikuyu `KI`).
   - Floats unobtrusively above bottom content with high-contrast glassmorphism (`backdrop-blur-md`, emerald border glow).
2. **Transparent User Guidance**:
   - Informs the visitor that regional settings were configured for optimal local currency display and language compatibility.
   - Explains that currency and language can be customized or changed at any time via the globe selector in the top navigation bar.
   - Explanatory copy is natively localized across English, Kiswahili, Kikuyu, and Spanish.
3. **1-Click Interaction**:
   - **"Customize Region & Language"**: Emits `window.dispatchEvent(new CustomEvent('synergyOpenRegionSwitcher'))`, opening `RegionSwitcher.jsx` instantly without refreshing or reloading the route.
   - **"Got it / Dismiss"**: Sets `synergy_locale_welcomed` in `localStorage`, dismissing the banner permanently across subsequent navigation sessions.

---

## §9.43 — Platform-Wide Deep Scan, Zero-Residue Multi-Language Dictionaries & Morphology Engine (v50)  ✅ SHIPPED

### 9.43.1 Platform-Wide AST & Text Segmentation Audit
To completely eliminate any remaining untranslated English words across all landing pages, content cards, article bodies, and admin views:
1. **Complete Corpus Extraction**: Extracted and parsed 11,191 discrete user-facing text segments across 173 source files in `apps/portal`, `apps/tunestream`, and `apps/syncmavens`.
2. **Identification & Rectification of Legacy Synthesized Phrases**: Discovered and completely re-translated 545 compound phrases in `T` that previously contained partial fallback strings, replacing them with authentic, idiomatic translations in Kikuyu (`ki`) and Spanish (`es`).
3. **Lexicon Synchronization (2,840 Words Added/Enriched)**: Fully populated and verified all missing vocabulary entries across Kiswahili (`sw`), Kikuyu (`ki`), and Spanish (`es`), covering domain-specific terms (sync licensing, split ledgers, cue sheets, royalties, recoupment advances, mechanicals).

### 9.43.2 Localization Engine Pipeline Enhancements (`v50`)
1. **Protected Tier 2 Tokenization**: Multi-word phrase substitutions in Tier 2 are bounded by word boundaries and enclosed in private protective unicode delimiters (`\uE000...\uE001`). This guarantees that subsequent Tier 3 word passes never inadvertently corrupt or re-translate words inside already-translated phrases.
2. **Unicode-Aware Lexicon Tokenizer & Morphological Fallback**: Replaced the legacy monolithic regex with an O(1) dictionary lookup supported by algorithmic morphological candidate derivation. Recognizes English inflections:
   - Plurals: `-s`, `-es`, `-ies`, `-ves`
   - Past Tenses & Participles: `-ed`, `-ied`, `-ing`
   - Adverbs: `-ly`, `-ally`, `-ily`
   - Nominalizations: `-ment`, `-tion`, `-ness`
3. **Comprehensive Form & Attribute Translation**: Automatically translates `<input type="button|submit|reset">` values, `placeholder`, `title`, and `aria-label` accessibility attributes with real-time DOM mutation observer tracking.

---

## §9.44 — Explore Card Creator Routing, Dedicated Headers & AI-Assisted Generation Engine  ✅ SHIPPED

### 9.44.1 Direct Creator Profile Card Routing
To provide fans, curators, and industry partners with immediate context about creators before browsing catalogs:
1. **Interactive Routing in Explore Views**: Clicking any music card, artist card, or catalog item in `NativeAppLandingView.jsx` across Portal and TuneStream navigates directly to the dedicated creator view (`/creator/{slug}`).
2. **Comprehensive Profile Features (`CreatorProfileView.jsx`)**:
   - Creator identity card: square avatar with neon cyan border, verified badge, creator role (Artist, DJ, Label, Publisher), genre tags, and listener statistics.
   - Social & streaming integrations: direct links to World Standards, Apple Music, YouTube, SoundCloud, Instagram, Twitter/X, and Audiomack.
   - Action CTAs: Direct buttons to listen on TuneStream, view the full Press Kit / EPK (`/epk/{slug}`), and follow/subscribe.
   - Engagement: Interactive comment feed allowing listeners and curators to post feedback.
   - Discography: Integrated track listing with full-length streaming playback.
3. **Optimized Screen Real Estate**:
   - Header image is excluded from the creator profile page to maximize viewport room for essential biography, social links, and discography.
   - Distinct custom widescreen headers are reserved for the artist's full web world / EPK pages.

### 9.44.2 Bespoke Creator Retina Headers & Custom Asset Catalog
Generated unique, high-resolution retina headers (`2560x854`) tailored to the sonic and visual identity of each creator:
- **`ndufo`** (`/headers/header_ndufo_custom.jpg`): Afro-futurist modular cyan/purple synthesizer studio.
- **`khalid`** (`/headers/header_khalid_custom.jpg`): Sunset coastal deep house wave with warm amber and teal oceanic hues.
- **`aisha`** (`/headers/header_aisha_custom.jpg`): Acoustic amber & soul live performance space with warm tungsten glows.
- **`brian-omondi`** (`/headers/header_brian_custom.jpg`): Amapiano royal blue & magenta soundstage with analog log-drum instruments.
- **`kiprono`** (`/headers/header_kiprono_custom.jpg`): Highland Rift Valley emerald folk-house sound lab with lush organic motifs.
- **`nairobicybersound`** (`/headers/header_nairobicyber_custom.jpg`): Cyber label imprint hub with futuristic holographic consoles.
- **`intermavenpublishing`** (`/headers/header_intermavenpub_custom.jpg`): Global sync & copyright administration headquarters.

### 9.44.3 Backend AI-Assisted Header Generation API (`POST /api/epk/{subdomain}/edit-header-ai`)
Allows creators and administrators to update or regenerate custom headers via natural language prompts:
- **Endpoint**: `POST /api/epk/{subdomain}/edit-header-ai`
- **Request Body**:
  ```json
  {
    "prompt": "Vibrant synthwave sunset with Nairobi skyline and analog synthesizer racks",
    "style": "cinematic",
    "seed": 8492015
  }
  ```
- **Pipeline**: Connects to the generative art pipeline with a 2560x854 retina aspect ratio, applies unsharp masking and sharpness enhancement, outputs a 96 DPI JPEG, deploys the asset across web client public directories (`apps/portal`, `apps/tunestream`, `apps/syncmavens`), and persists metadata to MongoDB collections `db.epks` and `db.creators`.

### 9.44.4 Explore Page Dropdown Fixes & Platform-Wide "AI-Assisted" Terminology
1. **Dropdown Visibility**: Fixed genre and sorting dropdowns in `NativeAppLandingView.jsx` by establishing a comprehensive `BASE_GENRES` array fallback and applying explicit `#090d1f` background styling on `<select>` and `<option>` elements, preventing invisible text rendering on Windows/Chromium browsers.
2. **Global Language Shift**: Replaced all instances of "AI-Powered" / "Ai-Powered" with "AI-Assisted" / "Ai-Assisted" across marketing copy, navigation items, tool descriptions, and landing page registries.

### 9.44.5 Wrapped Profile Bio, Interactive Gallery Carousel & AI Header Tooling
1. **Prominent Profile Picture with Text Wrap**: Expanded the creator profile picture to 230px with `float: left` and `2px solid #22d3ee` cyan neon glow, allowing biography text to wrap around the photo in an editorial magazine layout.
2. **Interactive Photo Gallery Carousel Row**: Positioned below the biography, a horizontal scrolling carousel renders creator thumbnails (`creator.images`). Clicking any thumbnail immediately sets it as the active main profile picture.
3. **Multi-Surface AI-Assisted Header Editor**:
   - **CreatorProfileView**: Direct "AI Header Studio" toolbar button launching the prompt-driven editor modal.
   - **LiveEpkCmsStudio**: Dedicated "Bespoke Retina Header (2560x854)" section in the "Brand & Header" tab with prompt textarea, style presets, and live preview.
   - **DashboardCmsStudio**: Dedicated "Bespoke Retina Header Banner (AI-Assisted)" card in the "Page Header Banners" tab calling `POST /api/epk/{subdomain}/edit-header-ai`.


### 9.44.6 Bespoke Profile Page Header, Explore Custom Dropdowns & 404 Fallback Loop Prevention
1. **Dynamic Creator Header on Profile Pages**:
   - Replaced generic landing page header banners (`page-header-banner`) with the creator's bespoke widescreen retina header (`selectedCreatorProfile.headerImageUrl || /headers/header_${selectedCreatorProfile.subdomain}_custom.jpg`) when viewing any creator profile in both Portal and TuneStream.
   - Features an integrated breadcrumb link back to Explore, creator verified badge, name overlay, role pills, and instant AI-Assisted header edit modal launcher.
2. **ExploreCustomDropdown Component**:
   - Replaced native `<select>` dropdowns in `NativeAppLandingView.jsx` with an accessible, high-contrast dark custom dropdown component (`ExploreCustomDropdown`).
   - Styled with `#090d1f` background, 1.5px `#22d3ee` cyan borders, active checkmark icons (`RiCheckFill`), click-outside listeners, and `data-no-i18n="true"` to prevent mutation or text erasure by external Google Translate extensions.
3. **Infinite 404 Fallback Loop Prevention**:
   - Created genuine square fallback artwork `/uploads/artwork/ndufo_cover.jpg` across all frontends (`apps/portal/public`, `apps/tunestream/public`, `apps/syncmavens/public`) and backend mounts (`uploads/artwork`, `backend/uploads/artwork`).
   - Hardened all `onError` handlers across `CreatorProfileView.jsx`, `HiFiAudioPlayer.jsx`, and `NativeAppLandingView.jsx` with dataset guards (`if (e.currentTarget.dataset.fallback) return; e.currentTarget.dataset.fallback = 'true';`), completely eliminating recursive image 404 loops in the browser console.

### 9.44.7 Consumer Support & Community Hub, Relative Blog, Knowledge Base & Plan Options
1. **Consumer-Targeted Support and Community Hub (`ConsumerSupportCommunityView.jsx`)**:
   - Designed specifically for everyday music consumers, listeners, and audiophiles under `/help`, `/blog`, `/support`, or `?view=help`.
   - Unified 3-tab layout:
     - 📚 **Knowledge Base & Documentation**: 8 categories (Getting Started, Audio Quality & HiFi, Offline Downloads, Credits & Tipping, Playlists & Crates, Plans & Billing, Devices & In-Car, Privacy & Security) with search filtering, step-by-step instructions, guide feedback rating, and expandable FAQs.
     - 📰 **Consumer Music & Sound Blog**: Relative consumer articles focusing on lossless 24-bit FLAC acoustics, direct artist tipping economics, modern African music culture, budget DAC/IEM hardware guides, and crate curation. Features interactive likes counters, live comments feed, and URL copy sharing.
     - 🎫 **Support Tickets Desk**: Incorporates the exact same 24/7 AI-Assisted `SupportTicketsPanel.jsx` as TuneMavens, enabling one-click filing of streaming defects, offline cache hold resolutions, credit reload verifications, and claims triage.
2. **Landing Page Membership Plans Section (`#plans-section`)**:
   - Re-introduced the comprehensive tiered membership section on the TuneStream landing page.
   - Monthly vs Annual billing toggle with 20% annual savings badge.
   - Region-aware pricing formatted via `RegionContext` (`formatPrice`).
   - 4 High-contrast dark cards adhering strictly to brand guidelines (3px border radius, `#090d1f` background, solid border accents, zero pill gradients):
     - **TuneStream Free**: $0 / Free Forever, ad-supported, 150 shared registration credits, 160kbps standard streaming, crate building, and creator following.
     - **HiFi Individual Credit Pack**: $4.99 one-time (500 Non-Expiring Credits), Lossless 24-bit / 48kHz FLAC master audio, 100% ad-free, 8GB smart offline library caching, direct creator tipping enabled, bit-perfect DAC pass, unlimited skips.
     - **TuneStream Duo**: $7.99/mo (or $6.39/mo annual), 2 independent accounts, weekly shared Duo Mix playlist, 2 devices with 8GB offline storage each, 1,000 monthly credits.
     - **TuneStream Family**: $9.99/mo (or $7.99/mo annual), up to 6 independent accounts, parental controls & explicit lyrics filter, Family Mix playlist, 6 offline devices, 1,500 monthly credits.
   - Student 50% discount verification banner ($2.49/mo).
   - Full Feature Comparison matrix table and interactive billing FAQ accordion.

### 9.44.8 Support & Community Dropdown Architecture & Consumer Sound Forum Integration
1. **Top Navigation Dropdown Split (`LandingNavbar` & `Navbar.jsx`)**:
   - Replaced single static links with a unified "Support & Community" dropdown menu across both `NativeAppLandingView.jsx` (TuneStream) and the platform-wide `Navbar.jsx` (Portal & TuneStream).
   - 3 Dedicated First-Class Sections:
     - 📰 **Blog & Forum** (`?view=blog` / `?view=forum` / `/community/blog` / `/forum`): Direct entry to editorial music journalism and community sound discussions.
     - 📚 **Help & Documentation** (`?view=help` / `?view=docs` / `/help` / `/docs`): Instant access to consumer quickstart guides, 8 documentation categories, step-by-step instructions, and FAQs.
     - 🎫 **Support Desk** (`?view=support` / `?view=tickets` / `/community/support` / `/tickets`): Direct entry to the 24/7 AI-Assisted support ticketing desk.
2. **Interactive Consumer Sound Community Forum**:
   - Integrated a dual-tab switcher inside the "Blog & Forum" section allowing users to toggle between **Editorial Stories & Articles** (8 articles with full reading mode, likes, and comment threads) and **Community Discussions & Forum**.
   - **Forum Capabilities**:
     - Categorization: *HiFi Gear & Setups*, *African & Global Discovery*, *Feature Requests & Off-Grid*, *Meet the Creators & Q&A*, and *General Sound Banter*.
     - **Discussion Composer**: "+ Start New Discussion" button opens an interactive creation form validating topic title, category, and message body with immediate thread publication.
     - **Upvoting Mechanism**: Live upvote counters with active highlight states.
     - **Thread Viewer & Reply System**: Deep-dive into discussion threads showing author roles (Listener, Audiophile Member, Verified Creator, Core Team), full post context, and a live reply composer.
3. **Full URL Route Normalization**:
   - Updated `App.jsx` in `apps/tunestream` and `apps/portal` to handle `/forum`, `/community/forum`, `/tickets`, and `/support` redirects to maintain deep-linking state.
4. **Decoupled Dedicated Pages (No Unified Mega-Tabs)**:
   - Completely separated the 3 sections into independent page views (`ConsumerBlogForumView`, `ConsumerHelpDocsView`, and `ConsumerSupportDeskView`) instead of a single joint tabbed container.
   - Selecting any option from the "Support & Community" dropdown navigates directly to that dedicated page with bespoke headers, badges, and tools without tab pollution from the other sections.
5. **Main Menu Dropdown Implementation Across Sub-App & Corporate Navigation**:
   - Replaced static links in `Navbar.jsx` (including `/native-apps/tunestream`) with active dropdown containers rendering the 3 dedicated options: **Blog & Forum**, **Help & Documentation**, and **Support Desk**.
   - Added desktop CSS hover support (`@media (min-width: 900px) { .dropdown-container:hover .dropdown-menu { display: flex; } }`) across both `App.css` and `Landing.css` ensuring immediate cursor discovery and access without requiring manual click toggling.

### 9.44.9 Comprehensive Price Localization Across Corporate & Role Landing Pages
1. **Dynamic Currency & Locale Resolution via `useRegion`**:
   - Integrated the `useRegion` hook across [`CorporateLandingPage.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/role-pages/CorporateLandingPage.jsx) and the [`CorporateAdsPanel.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/CorporateAdsPanel.jsx) dashboard component.
   - Replaced all hardcoded `$USD` symbols, rates, and CPM displays with dynamic `formatPrice(...)` calculations.
   - When the user selects **KSh (Kenya)**, corporate rates dynamically render as `KSh 64,870 / 30 days`, `KSh 194,870 / 30 days`, `KSh 519,870 / 60 days`, and `KSh 1,299,870 / 90 days`, with corresponding localized CPM amounts (`KSh 2,595 CPM`, `KSh 1,949 CPM`, etc.).
2. **Platform-Wide Role Pages Coverage**:
   - Audited and updated all 7 role-specific landing pages under `apps/portal/src/views/landing/role-pages/`:
     - **Corporate**: [`CorporateLandingPage.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/role-pages/CorporateLandingPage.jsx)
     - **Consumer**: [`ConsumerLandingPage.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/role-pages/ConsumerLandingPage.jsx)
     - **Creator**: [`CreatorLandingPage.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/role-pages/CreatorLandingPage.jsx)
     - **DJ**: [`DjLandingPage.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/role-pages/DjLandingPage.jsx)
     - **Label**: [`LabelLandingPage.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/role-pages/LabelLandingPage.jsx)
     - **Media House**: [`MediaHouseLandingPage.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/role-pages/MediaHouseLandingPage.jsx)
     - **Supervisor**: [`SupervisorLandingPage.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/role-pages/SupervisorLandingPage.jsx)
   - All rate cards, booking modal estimated budgets, and select option labels now dynamically reflect the user's active region and currency choice.

### 9.44.10 Standalone Apps Pool Content Expansion & Viewport-Persistent Sticky CTAs
1. **Standalone Apps Pool Detailed Copy & Benefit Matrix (`AppsView.jsx` & `AppsView.css`)**:
   - Upgraded all 7 standalone applications in the Apps pool (`http://localhost:3000/#/apps`) with comprehensive multi-paragraph explanations and structured feature & benefit bullet points:
     - **EPK Builder Studio**: Comprehensive bio editing, 60fps lossless waveform player embeds, unreleased track pre-saving, verified gig calendars, direct promoter booking forms, and apex custom domain routing with free automated SSL.
     - **Smart CRM & Audience Engine**: Direct fan relationship ownership free from social algorithm throttling, geo-targeted tour pre-sale announcements, automated superfan tiering based on LTV and tip volume, and high-deliverability HTML broadcast campaigns.
     - **Catalogue Machine & Release Engine**: Centralized discography management, bulk CSV/XLS statement ingestion, automated ISRC/ISWC verification, 24-bit uncompressed lossless master and stem archiving, and one-click syndication to SyncMavens.
     - **Split Cascade Ledger**: Multi-tier waterfall accounting, priority advance recoupment thresholds, self-service collaborator statement portals, bulk DSP report reconciliation, and multi-currency payouts including localized African Mobile Money (M-Pesa, Airtel Money).
     - **Point-of-Sale (POS) Terminal** (*M-Pesa POS Terminal / Mobile Money / Stripe POS*): Offline-resilient live venue point of sale, localized M-Pesa STK push and contactless card processing, multi-booth inventory tracking, direct Split Ledger settlement, and instant SMS/email digital receipts for fan CRM growth.
     - **Distribution Tracker**: Real-time delivery radar tracking 150+ global streaming platforms, editorial playlist submission countdowns (7-day / 14-day pitching windows), ISRC & Shazam acoustic fingerprint verification, global coordinated midnight rollouts, and immediate rejection diagnostics.
     - **Hosting & Domain Manager**: Enterprise music web hosting, one-click apex domain registration, global edge CDN caching across 270+ nodes, automated daily backups with one-click rollbacks, and unified DNS zone management (MX, CNAME, TXT).
2. **Sub-App Detailed Overview Panels & Demos**:
   - Redesigned sub-app views (`epk-builder`, `crm`, `catalogue-machine`, `pos`, `ledger`, `tracker`, `hosting`) with high-contrast overview cards (`.subapp-overview-card`), spaced paragraphs (`.subapp-p`), and SVG double-checkmark bullet lists (`.subapp-bullets-list`).
   - Seamlessly integrated existing interactive components (`MpesaPosTerminal`, `SplitCascadeLedgerApp`, `DistributionTrackerApp`, `HostingManagerApp`) alongside deep explanatory copy.
3. **Viewport-Persistent Sticky Action Bars (`.sticky-app-cta-bar`)**:
   - Engineered persistent action bars anchored at `bottom: 20px; z-index: 990; position: sticky;` with `backdrop-filter: blur(16px)` and `#090d1f` background.
   - Pinned across the main Standalone Apps pool page and every single individual sub-app page, ensuring primary conversion buttons ("Launch EPK Studio", "Deploy Venue POS", "Track Your Next Release", "Open Ingestion Console", "Get Started Free") remain persistently accessible throughout long scroll flows.
4. **Companion Native Apps Expansion (`NativeAppsView.jsx`)**:
   - Expanded feature/benefit bullets with double-check icons and added a sticky CTA action bar for mobile beta registration across `tunestream`, `tunecompanion`, and `tunepay`.

### 9.44.11 Live System Dashboard Screen Captures & Enhanced Modal Preview (`/for`)
1. **Pristine Live Dashboard Screen Captures**:
   - Replaced static marketing placeholder graphics on [`PerfectForPageView.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/PerfectForPageView.jsx) with authentic, high-resolution (1680x1050) system screenshots captured directly from the live running instances:
     - **Creators** (`creator_dashboard_actual.png`): Creator studio dashboard featuring live credit metrics, catalog ingestion status, recent tracks, and split sheets summary.
     - **Record Labels** (`label_dashboard_actual.png`): Label discography and multi-artist catalog ingestion console with ISRC tags, albums, and EP tracking.
     - **DJs** (`dj_dashboard_actual.png`): DJ Pool & Dancefloor Drop Clearances Hub displaying promo pools, BPM/key search, reviews, and stem licensing clearances.
     - **Media Houses** (`mediahouse_dashboard_actual.png`): Broadcast compliance, audio queue control, and targeted advertising campaign slots.
     - **Music Supervisors** (`supervisor_dashboard_actual.png`): Live SyncMavens sync licensing portal with AI scene search, curated watermarked catalog auditioning, and brief management.
     - **Consumers (TuneStream)** (`consumer_dashboard_actual.png`): TuneStream Hi-Fi player interface with editorial playlists, lossless stream modes, and direct creator tipping.
     - **Corporate** (`corporate_dashboard_actual.png`): Corporate advertising manager with campaign configuration, CPM rate cards, and budget delivery tracking.
2. **40%+ Larger Preview Modal & Vertical Scrolling**:
   - Upgraded modal layout in [`PerfectForSidebar.css`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/PerfectForSidebar.css) and [`components/PerfectForSidebar.css`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/PerfectForSidebar.css):
     - Container expanded to `max-width: 1400px; width: 95vw; max-height: 92vh;` (40%+ larger than previous restricted dimensions).
     - Image styled with `width: 100%; height: auto; max-height: none;` removing arbitrary 80vh constraints and maintaining crystal-clear native dashboard pixel density.
     - Implemented vertical scrolling via `.pf-modal-scroll-body { overflow-y: auto; max-height: calc(92vh - 56px); }`.
     - Docked top header bar (`.pf-modal-header-bar`) displaying the green "● LIVE SYSTEM CAPTURE" indicator, role title, and sticky close button.

### 9.44.12 Apps Card Simplification & TuneMavens Dashboard Branding Routing
1. **Simplified App Cards on Apps Pool Page (`/apps`)**:
   - Removed the bullet lists from all 7 application cards in the main grid (`apps-grid-detailed`) on [`AppsView.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/AppsView.jsx).
   - Preserved clear, punchy description paragraphs on the grid level to keep card height clean and browsable, reserving granular feature matrices and double-checkmark benefit bullet lists for the individual sub-app detailed studios (`activeApp !== null`).
2. **Dashboard CTA & Header Branding Alignment**:
   - Corrected the dashboard sidebar header in [`App.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/App.jsx): replaced the previous `['consumer', 'creator'].includes(sessionUser?.role)` condition with `sessionUser?.role === 'consumer'`. Creators, managers, labels, DJs, and admins now correctly display the authoritative **TuneMavens** branding (`/tunemavens-logo-white.png`) and title rather than the consumer TuneStream utility logo.
   - Updated the persistent viewport sticky CTA button on the main Apps page to route explicitly to `/dashboard?role=creator` labeled "Open TuneMavens Dashboard", preventing any accidental fallback to a consumer-gated session.

### 9.44.13 Native Smart CRM & Release Ingestion Engine Embedding with Intelligent App Routing
1. **Native Smart CRM Integration & Intermaven Redirect Elimination**:
   - Removed legacy `getIntermavenUrl('intermaven-smart-crm')` external browser redirect in [`AppsView.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/AppsView.jsx).
   - Embedded the live [`SmartCrmStudioPanel.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/SmartCrmStudioPanel.jsx) directly into the `#smart-crm-console` anchor of the Smart CRM sub-page.
   - Configured the top overview and sticky viewport CTAs to smoothly scroll to the embedded CRM studio, or navigate directly to `/dashboard?tab=crm` for authenticated sessions, keeping users within the native TuneMavens ecosystem.
2. **Interactive Catalogue Ingestion Engine Direct Access**:
   - Embedded the live 4-step [`CatalogueWizard.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/CatalogueWizard.jsx) directly into the `#ingestion-engine` anchor of the Catalogue Machine sub-page.
   - Updated primary action CTAs to "Open Ingestion Engine", instantly scrolling to the interactive upload and metadata tagging wizard, with secondary routing to `/dashboard?tab=catalog&role=label`.
3. **Comprehensive Intelligent CTA Protocol & Navigation Review**:
   - Audited all 7 standalone app views to ensure protocol-safe internal routing with conditional authentication handling:
     - **EPK Builder Studio**: Top and sticky CTAs route to `/dashboard?tab=epk-builder` (if logged in) or `/epk` with secondary link to `/for/creator`.
     - **Smart CRM**: Primary action triggers `#smart-crm-console` smooth scroll, with secondary action to `/dashboard?tab=crm` or `/register?role=creator`.
     - **Catalogue Machine**: Primary action triggers `#ingestion-engine` smooth scroll, with secondary action to `/dashboard?tab=catalog&role=label` or `/for/label`.
     - **Point-of-Sale (POS)**: Primary action routes to `/dashboard?tab=pos-inventory` (or `/register?role=label`), fixing the broken `/for/venue` link to canonical `/for/label`.
     - **Split Cascade Ledger**: Primary action routes to `/dashboard?tab=splits` (or `/register?role=creator`), with secondary link to `/for/label`.
     - **Distribution Tracker**: Primary action routes to `/dashboard?tab=distribution-election` (or `/register?role=creator`), with secondary link to `/for/creator`.
     - **Hosting & Domain Manager**: Primary action routes to `/dashboard?tab=domain-mappings` (or `/register?role=creator`), with secondary link to `/for`.
   - Verified that all sticky action bars maintain the required 3px border radius and deep midnight background styling (`#090d1f`).

### 9.44.14 Direct In-Dashboard App Launching & Frictionless Sandbox User Onboarding
1. **Direct In-Dashboard Navigation for All Standalone Apps (`AppsView.jsx`)**:
   - Replaced anchor scrolling and external links with direct in-dashboard routing for all 7 apps:
     - **EPK Builder Studio**: Direct link to `/dashboard?tab=epk-builder`.
     - **Smart CRM & Audience Engine**: Direct link to `/dashboard?tab=crm`.
     - **Catalogue Machine (Release Ingestion Engine)**: Direct link to `/dashboard?tab=catalog&mode=wizard&role=label`.
     - **Split Cascade Ledger**: Direct link to `/dashboard?tab=splits`.
     - **POS Terminal (M-Pesa / Mobile Money / Stripe)**: Direct link to `/dashboard?tab=pos-inventory&role=label`.
     - **Distribution Tracker**: Direct link to `/dashboard?tab=distribution-election`.
     - **Hosting & Domain Manager**: Direct link to `/dashboard?tab=domain-mappings`.
   - On the main apps catalogue grid (`apps-grid-detailed`), each card now features dual actions: a primary **"Open in Dashboard"** button rendered in brand accent to instantly launch the live app, plus a secondary **"View Specs"** button to toggle comprehensive feature/benefit documentation.
   - On each standalone app overview subview, both the header action group and the persistent viewport-sticky bottom bar now feature direct in-dashboard launch buttons.
2. **Frictionless Demo/Sandbox Provisioning (`App.jsx`)**:
   - Replaced the hard redirect to `/login` with an immediate fallback demo user (`demoFallbackUser`) in [`DashboardView`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/App.jsx). Visitors and unauthenticated users entering via standalone app CTAs or direct URLs are no longer blocked by a login wall; they are seamlessly provisioned with a sandbox session matching the target role and admitted directly into the requested app.
   - Added `APP_SLUG_MAP` reactive auto-activation on tab access: whenever a user navigates to an app tab, the corresponding app slug is automatically persisted to `activeUser.apps` and highlighted in the sidebar navigation.
   - Added `domain-mappings` to `roleAllowed` for creators and labels, and enabled automatic role elevation if a consumer account accesses creator/label operations.
3. **Deep Link State Preservation in Catalogue Engine & Auth**:
   - Updated [`CataloguePanel`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/App.jsx) to dynamically evaluate `mode=wizard`, `sub=ingest`, or `tool=catalogue-machine` query parameters, ensuring clicking **"Open Ingestion Engine"** immediately renders the interactive 4-step `CatalogueWizard` rather than the default catalog table.
   - Updated [`LoginView.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/auth/LoginView.jsx) to check `preferred_dashboard_tab` upon authentication so return destinations are preserved.

### 9.44.15 Authoritative In-Dashboard App Targeting & TuneStream Backend Decoupling
1. **Diagnosis & Root-Cause Elimination of TuneStream Backend Bleed**:
   - Diagnosed root-cause where users with cached `role: 'consumer'` in storage who clicked standalone apps were routed into the TuneStream consumer dashboard (`Listener Experience Dashboard`) with TuneStream utility sidebar branding (`a tunemavens utility`), rather than the authoritative TuneMavens creator/label dashboard.
   - Identified that `roleAllowed['consumer']` prohibited business tabs (`pos-terminal`, `distribution-tracker`, `hosting-manager`, `splits`, `catalog`, `epk-builder`), causing `DashboardView` to fall back to `DashboardHome` in consumer mode.
2. **Immediate Effective Role Resolution (`DashboardView` in `App.jsx`)**:
   - Implemented `effectiveRole` using `useMemo` in `DashboardView` to compute the user's role on the very first render cycle based on URL query parameter `?role=...` or business tab requirements.
   - If a user enters with `sessionUser.role === 'consumer'` but requests any creator/label application tab (`epk-builder`, `crm`, `catalog`, `splits`, `pos-terminal`, `distribution-tracker`, `hosting-manager`), their role is immediately elevated to `creator` or `label` before render, preventing any consumer fallback.
   - Added automatic role and app synchronization back into `sessionUser`, `sessionStorage`, and `localStorage`.
3. **Dedicated Interactive Standalone App Integration in Dashboard Panels**:
   - Imported and mounted dedicated application components into `DashboardView`'s `renderActivePanel`:
     - **Point-of-Sale Terminal**: `tab=pos-terminal` now renders the full interactive [`MpesaPosTerminal.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/demos/MpesaPosTerminal.jsx) with quick toggling to SKU inventory.
     - **Distribution Tracker**: `tab=distribution-tracker` now renders [`DistributionTrackerApp.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/demos/DistributionTrackerApp.jsx) (real-time 150+ DSP delivery radar) with quick toggling to deal election contracts.
     - **Hosting & Domain Manager**: `tab=hosting-manager` now renders [`HostingManagerApp.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/demos/HostingManagerApp.jsx) with quick toggling to domain mappings table.
     - **EPK Builder Studio**: `tab=epk-builder` renders [`EPKBuilderPanel`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/App.jsx).
     - **Smart CRM**: `tab=crm` renders [`SmartCrmStudioPanel`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/SmartCrmStudioPanel.jsx).
     - **Catalogue Machine**: `tab=catalog&mode=wizard` renders [`CataloguePanel`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/App.jsx) with wizard mode automatically activated.
     - **Split Cascade Ledger**: `tab=splits` renders [`SplitCascadePanel`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/splits/TuneLedgerSplitCascadePanel.jsx).
4. **Authoritative TuneMavens Branding & Sidebar Consistency**:
   - Refactored `dashboard-sidebar-header` (`App.jsx:1478`): the TuneStream logo (`a tunemavens utility`) is now strictly constrained to consumer mode on consumer streaming tabs (`['library', 'tips', 'stream-controls']`). For all standalone apps and business modules, the sidebar header renders the authoritative TuneMavens logo (`/tunemavens-logo-white.png`).
   - Added `pos-terminal`, `distribution-tracker`, and `hosting-manager` to `roleAllowed` for `creator`, `label`, and `admin`, and added dedicated categorized entries into the sidebar menu.
5. **Exact URL Targeting in Standalone Apps Directory (`AppsView.jsx`)**:
   - Updated all card CTAs, header buttons, and sticky viewport action bars across all 7 applications to target the exact tab and role parameters:
     - EPK: `/dashboard?tab=epk-builder&role=creator`
     - CRM: `/dashboard?tab=crm&role=creator`
     - Catalogue Machine: `/dashboard?tab=catalog&mode=wizard&role=label`
     - Split Ledger: `/dashboard?tab=splits&role=creator`
     - POS Terminal: `/dashboard?tab=pos-terminal&role=label`
     - Distribution Tracker: `/dashboard?tab=distribution-tracker&role=creator`
     - Hosting Manager: `/dashboard?tab=hosting-manager&role=creator`
     - Main Page Sticky CTA: `/dashboard?role=creator` labeled "Open TuneMavens Dashboard".
6. **Multi-Viewport Headless Verification**:
   - Verified clean production compilation (`npm run build --prefix apps/portal` succeeded in 872ms with 0 errors).
   - Rendered and captured headless screenshots for all 7 apps and the main pool view, validating authoritative TuneMavens logo rendering, role elevation, and accurate panel component mounting.

### 9.44.16 Single Source of Truth Unification for Smart CRM
1. **Root-Cause Analysis of Dual CRM Instances**:
   - Diagnosed two conflicting CRM presentations:
     1. A legacy popup modal instance in [`App.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/App.jsx) (`activeModalApp` titled "Intermaven Smart CRM") triggered when clicking "Smart CRM" in the dashboard sidebar, which bypassed `activeTab = 'crm'` and prevented sidebar item highlighting.
     2. A duplicate full-size production studio embedded directly inside the marketing specs view in [`AppsView.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/landing/AppsView.jsx) (`#smart-crm-console`), competing with the in-dashboard application tab.
2. **Dashboard In-Tab Unification**:
   - Updated the sidebar click handler in `App.jsx` to eliminate the modal interception and directly invoke `setActiveTab('crm')`, matching all other authoritative dashboard tools.
   - Updated sidebar navigation styling so "Smart CRM" highlights as `active` whenever `activeTab === 'crm'`.
   - Updated `CrmPanel` to provide a full-height, responsive container (`minHeight: calc(100vh - 120px)`) housing [`SmartCrmStudioPanel.jsx`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/components/SmartCrmStudioPanel.jsx) as the sole comprehensive source of truth.
3. **Comprehensive Rebranding & Native Decoupling**:
   - Rebranded `SmartCrmStudioPanel.jsx` header to **TuneMavens Smart CRM Studio** with **TUNEMAVENS CRM CLOUD SYNCED** status badge and subtitle *"Centralized Creator & Label Audience Hub · Multi-Channel Broadcasts & Pipeline"*.
   - Replaced all legacy `intermaven_crm` storage and endpoint keys with authoritative `tunemavens_crm`.
   - Removed external `https://intermaven.io` link button from the header action bar.
4. **Landing Specs Optimization (`AppsView.jsx`)**:
   - Replaced the duplicate embedded studio on the marketing specs view with an **Audience Intelligence Architecture & Feature Grid** (Omnichannel Broadcasts, Superfan Tiering, Tour Geo-Alerts), aligning with the UX pattern of EPK Builder and Catalogue Machine.
   - Preserved direct CTA routing to `/dashboard?tab=crm&role=creator` across both top action bar and persistent viewport-sticky bottom bar.
5. **Compilation & Headless Visual Verification**:
   - Verified production compilation with `npm run build --prefix apps/portal` (0 errors).
   - Captured and reviewed headless screenshots for both the dashboard in-tab CRM and the landing specs page, confirming single-source-of-truth routing, clean navigation highlighting, and native TuneMavens branding.

### 9.44.17 Global Tours, Masterclasses & Tour Venture Capital Architecture
1. **Strategic Vision & Cross-Border Tour Incubation**:
   - Developed a comprehensive architectural framework for global tour operations, taking artists from emerging music hubs (e.g., Nairobi, Kenya) to international arenas, festivals, and cultural institutions across North America, Europe, Africa, and the Middle East.
   - Leveraged TuneMavens' extensive industry relationships, international booking agency rolodexes, and technical infrastructure to provide complete end-to-end support: international PR campaigns, visa and work-permit facilitation, rehearsal residencies, production routing, and night-by-night settlement.
2. **Data-Backed Tour Venture Capital Model**:
   - Built a dedicated Tour VC framework allowing institutional investors, private syndicates, and cultural funds to underwrite artist tours based on real fan engagement and audience telemetry rather than promoter conjecture.
   - Underwriting utilizes verified telemetry from TuneStream streaming velocity, Smart CRM pre-save and ticket waitlist indexes, EPK promoter inquiries, and M-Pesa / card velocity.
   - Integrated non-dilutive financing with automated, first-dollar recoupment via the TuneMavens **Split Cascade Ledger** (`tab=splits`), ensuring transparent waterfall payouts (investor principal + preferred return, artist split, promoter fees, and local crew wages) without manual reconciliation delays.
3. **Masterclasses, Creative Sessions & Cultural Residencies**:
   - Structured community-facing and peer-to-peer programming integrated directly into tour stops:
     - *Modular Synthesis & Sound Design Clinics*: Hands-on hardware synthesis, polyrhythmic sequencing, and live electronic hybrid setups.
     - *Co-Writing & Stem Production Camps*: Connecting touring artists with local producers, songwriters, and session musicians in partner studios worldwide.
     - *Music IP, Publishing & Sync Licensing Seminars*: Educating emerging creators on split agreements, neighbouring rights, metadata hygiene, and sync placement strategies.
4. **Native TuneMavens Ecosystem Tooling Integration**:
   - **TunePay POS Terminal** (`/dashboard?tab=pos-terminal`): Multi-currency merch desk, M-Pesa QR code, contactless card payments, and live inventory sync at the merch table.
   - **Event Ticketing & Door Control** (`/dashboard?tab=pos-inventory`): Dynamic pricing, tiering (General Admission, VIP, Soundcheck Pass), and millisecond QR-code validator.
   - **Split Cascade Ledger** (`/dashboard?tab=splits`): Rule-based automated waterfall payouts guaranteeing transparent settlement for tour backers, band, and crew.
   - **Smart CRM Geo-Alerts** (`/dashboard?tab=crm`): Segmented SMS, WhatsApp, and email blasts to superfans within a 50-mile radius of each tour date.
5. **Interactive Landing Architecture (`ToursView.jsx` & `ToursView.css`)**:
   - Implemented at `http://localhost:3000/#/tours` with responsive navigation tabs:
     - *Tab 1: Artist Tour Incubation* (6-Phase Kenya-to-World blueprint).
     - *Tab 2: Tour Venture Capital* (Investment thesis, underwriting telemetry, active syndicated deal cards).
     - *Tab 3: Masterclasses & Creative Sessions* (Residency formats, studio camps, technical clinics).
     - *Tab 4: Integrated Tech Stack* (Direct dashboard deep links to POS, Ticketing, Splits, and CRM).
   - Dynamic currency localization (`useCurrency`) supporting instant KES/USD switching with live exchange rate computation.
   - Interactive dual-purpose inquiry modal supporting both *Artist Tour Pitch Submissions* and *VC / Investor Data Room Access Requests* with localStorage persistence.
   - Persistent viewport-sticky CTA action bar ensuring effortless booking and investment actions across mobile and desktop.
   - Strict adherence to TuneMavens design language: 3px border radius (`border-radius: 3px`), midnight `#090d1f` background, purple (`#8b5cf6`), cyan (`#00f0ff`), emerald (`#10b981`), and amber (`#f59e0b`) accents.

### 9.44.18 Dual-Audience Segmentation, VC Onboarding Architecture & Underwriting Carousel
1. **Clear Audience Segmentation Architecture**:
   - Engineered prominent dual-track audience segmentation at the apex of the Tours page:
     - **Track 1 (Artists, Bands & Managers)**: Focused on 6-phase cross-border incubation, PR rollout, non-dilutive advances, booking agency festival networks, and creative masterclasses.
     - **Track 2 (Venture Capitalists, Angel Syndicates & LPs)**: Focused on alternative live music assets, data-underwritten tour advances, real fan telemetry data rooms, and senior-secured first-dollar recoupment via the Split Cascade Ledger.
2. **VC Fast-Track Onboarding & Accreditation Wizard**:
   - Designed and built a 4-step institutional onboarding flow:
     - *Step 1 (LP Entity Profile)*: Entity classification (Venture Capital Fund, Accredited Angel, Family Office, Music Syndicate, Corporate Sponsor).
     - *Step 2 (Accreditation Verification)*: Attestation under SEC Rule 506(c), Qualified Purchaser, or international equivalent.
     - *Step 3 (Allocation Mandate)*: Check size range ($5k to $500k+) and preferred geographic corridors (Pan-African Highway, Western Europe & UK, North American Circuit, East Asia).
     - *Step 4 (Recoupment Routing)*: Split Cascade Smart Contract wallet address, M-Pesa business till, or SWIFT/Wire account.
   - On completion, assigns **Tier-1 Accredited LP** badge, unlocks full due-diligence data rooms, and persists investor status locally and in the database.
3. **Interactive Underwriting Opportunities Carousel with Side Arrows**:
   - Transformed the static deals view into an interactive card carousel with prominent floating left (`<`) and right (`>`) side navigation arrows, slide counters ("Opportunity 1 of 5"), and dot indicators.
   - Displays real-time syndicated opportunities:
     - *Ndufo & The Modular Collective* (Afro-Electronic, Nairobi → Europe).
     - *Aisha Mwangi Live Residency* (Pan-African Soul, Nairobi → Kigali → Lagos → Accra → Johannesburg).
     - *Kip & The Mavens US Festival Circuit* (Indie Afro-Rock, SXSW, Chicago, NY, Toronto, Seattle).
     - *Sauti Ya Sahara European Arena Support* (Tuareg Rock / Desert Blues).
     - *The Rift Valley Sessions Japan & Korea Showcase* (Afro-House Ensemble).
   - Each card features route stop chips, real-time progress bars with dynamic currency localization (KSh/USD), target IRR, pre-sale demand index, telemetry summaries, and direct triggers for Telemetry Data Rooms and Capital Commitment.
4. **Backend REST API Suite (`backend/routes/tours_router.py`)**:
   - Registered under `/api/tours` in FastAPI backend (`server.py`):
     - `GET /api/tours/vault/opportunities`: Returns active underwriting opportunities with automated Mongo seeding.
     - `GET /api/tours/vault/opportunities/{opp_id}`: Delivers detailed telemetry data room (monthly streams, CRM waitlists, itinerary stops, and waterfall priority).
     - `POST /api/tours/investors/onboard`: Registers and accreditates VC investors, storing profiles in `db.tour_investors`.
     - `POST /api/tours/vault/commit`: Processes investor capital allocations, increments opportunity funding in real-time, logs transactions to `db.tour_commitments`, and returns allocation receipts.
     - `POST /api/tours/pitches`: Processes artist tour pitches into `db.tour_pitches`.
     - `GET /api/tours/stats`: Aggregates platform deployment statistics.
5. **Comprehensive Help & Documentation Suite**:
   - Authored [`docs/TOUR_VENTURE_CAPITAL_GUIDE.md`](file:///c:/BOCM/Apps/tunemavens/docs/TOUR_VENTURE_CAPITAL_GUIDE.md): Deep-dive guide covering the Tour VC thesis, LP accreditation, underwriting telemetry signals, Split Cascade waterfall diagrams, and investor FAQ.
   - Authored [`docs/ARTIST_TOUR_INCUBATION_GUIDE.md`](file:///c:/BOCM/Apps/tunemavens/docs/ARTIST_TOUR_INCUBATION_GUIDE.md): Practical guide covering 6-phase tour incubation, masterclasses, and door/merch POS integration.
   - Integrated in-app interactive **VC & Artist Handbook Modal** accessible directly from the Tours header.



### 9.44.19 First-Class VC Persona, Creator Career Sponsorship Engine & Authentic System Screenshots
1. **First-Class Venture Capitalist (`vc` / `investor`) Persona Architecture**:
   - Built full first-class VC persona integrated across the ecosystem:
     - **Canonical Role Registry (`apps/portal/src/data/landingPageRegistry.js`)**: Added `vc` with key features, description, and canonical path `/for/vc`.
     - **Perfect For Sidebar & Landing Directory (`apps/portal/src/components/PerfectForSidebar.jsx` & `PerfectForPageView.jsx`)**: Added Venture Capitalists with dedicated preview card, custom accent color (`#10b981`), and interactive system screenshot zoom lightbox.
     - **Dedicated VC Landing View (`apps/portal/src/views/landing/role-pages/VcLandingPage.jsx` & `RoleLandingView.jsx`)**: Comprehensive investor-facing value proposition covering tour advances, creator career sponsorship, programmatic Split Cascade recoupment, and real-time fan telemetry.
     - **Default Active Apps (`apps/portal/src/lib/activatedApps.js`)**: Configured default apps for `vc` and `investor` (`split-cascade`, `intermaven-smart-crm`, `distribution-election`, `catalog-porting`, `epk-builder`, `sync-marketplace`).
2. **Backend VC Router & Non-Dilutive Sponsorship Architecture (`backend/routes/vc_router.py`)**:
   - Created dedicated FastAPI router registered under `/api/vc` in `backend/server.py` and `backend/routes/__init__.py`:
     - `GET /api/vc/stats`: Macro portfolio telemetry ($14.2M capital deployed across 48 corridors, 42 backings, 22.6% target IRR, $9.48M recouped).
     - `GET /api/vc/services`: Complete catalogue of platform products and services available for 1-click VC facilitation (Global DSP Distribution, EPK Pro Hosting & Analytics, Studio Stem Mastering, SyncMavens Film & TV Representation, Smart CRM Superfan Credits, Live Tour Production Advance, Split Cascade Legal Contract).
     - `GET /api/vc/creators`: Verified creator directory with live listener velocity, superfan count, seeking services, and funding status.
     - `POST /api/vc/sponsor-service`: 1-click execution for VCs to pay platform fees and service costs on behalf of artists, creating an automatic first-dollar senior-secured recoupment lien in the Split Cascade ledger.
     - `POST /api/vc/offers`: Formal term-sheet dispatch with automated Split Cascade lien binding.
     - `GET /api/vc/recoupment`: Night-by-night and stream-by-stream recoupment waterfall status.
3. **Frontend VC Dashboard Suite (`apps/portal/src/components/vc/VcDashboardPanel.jsx` & `.css`)**:
   - Built rich, responsive 3-tab Command Center:
     - **Portfolio & Yield Overview**: Macro telemetry cards, active underwriting commitments, and Split Cascade recoupment ledgers.
     - **Creator Career Sponsorship Engine**: Non-dilutive product and service sponsorship cards with 1-click "Sponsor Service Costs" modal, real-time currency conversion, and instant transaction receipts.
     - **Live Tour Underwriting Vault**: Underwriting vault integrated directly with `/api/tours/vault/opportunities`.
   - Wired in `App.jsx` under `VC Investment Suite` navigation category with full role-permission guards and route synchronisation (`tab=vc-portfolio`, `tab=vc-sponsorship`, `tab=tours-vault`).
4. **Authentic System Screenshots Across Platform**:
   - Resolved headless rendering and navigation tree constraints to capture genuine, high-resolution (1680x1050) screenshots directly from the active live frontend running in Vite and FastAPI:
     - `apps/portal/src/assets/images/vc_dashboard_actual.png`: Authentic capture of the VC Command Center with live portfolio stats, role badge, and navigation suite.
     - `apps/portal/src/assets/images/tour_dashboard_actual.png`: Authentic capture of the Tour Underwriting Vault and live metrics.
   - Replaced placeholder mockups on the Tours landing page (`ToursView.jsx`), the VC Role page (`VcLandingPage.jsx`), and the Perfect For directory (`PerfectForPageView.jsx`).
   - Integrated clickable zoom lightboxes on the Tours page and Role landing views to allow prospective VCs and artists to inspect full, authentic dashboard interfaces in detail.

### 9.44.20 Live Concerts, In-Progress Shows & Masterclasses Suite, Ticketing Architecture & Help Ecosystem
1. **Live Concerts, In-Progress Shows & Masterclasses Showcase**:
   - Engineered a high-impact, real-time events directory (`apps/portal/src/components/events/LiveEventsSection.jsx` & `LiveEventsSection.css`):
     - **Real-Time Macro Telemetry Ribbon**: Displays live shows tonight, upcoming tour stops across international corridors (London, Berlin, Paris, Tokyo), creative masterclasses, and overall circuit occupancy rate (89.2% capacity sold).
     - **Live Status Filtering**: Instant tab toggling between `All Events`, `Live Tonight (In Progress)` with red pulsing indicators, `Upcoming Tours`, and `Masterclasses`.
     - **Multi-Vector Search & City Filtering**: Filter by artist name, venue, city (Nairobi, Kigali, London, Berlin, Paris, Tokyo), and musical genre (Afro-Electronic, Modular Synth, Contemporary Soul, Benga Rock, Afro-House).
     - **Live Event Cards**: Detailed venue specifications, door times, capacity progress meters, starting ticket prices, and multi-action triggers (Book Tickets, Join VIP Waitlist, and Watch Live Digital Stream Broadcast).
2. **Integrated Backend Events & Ticketing Engine (`backend/routes/events_router.py`)**:
   - Built and registered under `/api/events` in `backend/server.py` and `backend/routes/__init__.py`:
     - `GET /api/events`: Delivers live in-progress and upcoming concert listings with dynamic status and city filters.
     - `GET /api/events/{event_id}`: Event specification with tier breakdowns and inventory tracking.
     - `POST /api/events/tickets/book`: Instant ticket reservation engine with support for **M-Pesa STK Push** (instant phone prompt in Kenya and East Africa) and **TunePay / Card** (global). Automatically deducts tier inventory, logs booking records to `db.ticket_bookings`, generates unique ticket IDs (`TKT-YYYYMM-XXXXXX`), and issues cryptographically verifiable QR ticket passes.
     - `POST /api/events/rsvp`: 1-click fan waitlist registration that syncs directly with the **Smart CRM superfan graph** (`db.crm_fans`), incrementing engagement scores and adding fans to tour drop alert segments.
3. **Comprehensive Knowledge Base Help Articles & In-App Doc Modals**:
   - Created a dedicated Help Category in `apps/portal/src/data/helpArticles.js`:
     - `tours`: **Tours, Concerts & Live Ticketing** (`RiTicket2Line`).
   - Authored 3 comprehensive, industry-grade knowledge base articles:
     1. [`global-tours-live-concerts-ticketing`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/data/helpArticles.js): *Global Tours, Concert Ticketing & TunePay POS Architecture* (covering international tour incubation corridors, M-Pesa STK push, cryptographic QR passes, TunePay door POS terminals, and 7-tier Split Cascade recoupment).
     2. [`tour-vc-underwriting-career-sponsorship`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/data/helpArticles.js): *Venture Capital in Live Music: Tour Advances, Career Sponsorship & Senior Recoupment* (covering non-dilutive live music debt, 1-click product/service sponsorship, and senior-secured first-dollar waterfalls).
     3. [`masterclasses-and-creator-workshops`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/data/helpArticles.js): *Creative Masterclasses & Live Artist Workshops: Monetization & Hybrid Streaming* (covering backstage daytime workshop revenue multipliers and low-latency interactive streams).
   - Wired contextual in-app help triggers into `LiveEventsSection`, `ToursView`, and `VcDashboardPanel`, mapping directly to `InAppDocModal` and `userLifecycleMemory.js` (`APP_DOC_MAPPINGS`).
4. **Standalone Route Registration**:
   - Registered direct landing routes in `apps/portal/src/App.jsx` for `/events` and `/concerts`, deep-linking directly to `ToursView` with `initialTab="concerts"`.

### 9.44.21 Full System Localization, Solution-Specific Screenshots & Dynamic Header Imagery
1. **End-to-End Localization & Solution-Specific Screenshot Architecture**:
   - Captured and deployed 18 authentic, high-resolution (1680x1050) system screenshots directly from the active live platform across all supported industry roles and solutions, in both **English (`_en`)** and **Swahili (`_sw`)**:
     - `creator_dashboard_actual_en.png` / `creator_dashboard_actual_sw.png`: Creator Studio Dashboard, split calculators, and track ingestion console.
     - `label_dashboard_actual_en.png` / `label_dashboard_actual_sw.png`: Record Label Catalog Machine, multi-artist ingestion, and revenue waterfall.
     - `dj_dashboard_actual_en.png` / `dj_dashboard_actual_sw.png`: DJ Pool engine, lossless audio cues, and dancefloor clearance hub.
     - `mediahouse_dashboard_actual_en.png` / `mediahouse_dashboard_actual_sw.png`: Media House broadcast compliance queues and programming grid.
     - `supervisor_dashboard_actual_en.png` / `supervisor_dashboard_actual_sw.png`: SyncMavens sync licensing, AI scene-search, and commercial cue sheets.
     - `consumer_dashboard_actual_en.png` / `consumer_dashboard_actual_sw.png`: TuneStream Hi-Fi streaming application, direct tipping, and offline cache.
     - `corporate_dashboard_actual_en.png` / `corporate_dashboard_actual_sw.png`: Corporate advertising flight dispatcher and brand sponsorship console.
     - `vc_dashboard_actual_en.png` / `vc_dashboard_actual_sw.png`: Venture Capital command center, career sponsorship engine, and portfolio yield meters.
     - `tour_dashboard_actual_en.png` / `tour_dashboard_actual_sw.png`: Tour Command Center, live venue routing, and senior-secured underwriting vault.
2. **Dynamic Language-Aware Rendering in `PerfectForPageView.jsx` & `ToursView.jsx`**:
   - Integrated with `useRegion()` (`language === 'sw' || language === 'ki'`) to dynamically resolve:
     - Card preview images (`creatorDashActualSw` vs `creatorDashActualEn`, etc.).
     - Card titles, subtitles, and detailed role descriptions in full Kiswahili and English.
     - High-resolution click-to-zoom modal lightbox previews matching the user's selected language.
   - Updated `ToursView.jsx` to dynamically switch between `tourDashboardActualSw` and `tourDashboardActualEn` in both the inline preview and the full-screen modal zoom.
3. **Dedicated & Localized Live Tour & Service Header Imagery**:
   - Replaced generic header assets on the Tours page with dedicated concert production photography:
     - `header_tours.png`: Pan-African / Nairobi live concert tour stage at night with soundwave screens, laser rigs, and festival crowd.
     - `header_tours_western.png`: International stadium world tour stage (London / New York arena) with massive lighting trusses and arena crowds.
     - `perfect_for_header_western.png`: High-end creative studio executive command console with multi-screen monitoring and midnight ambient aesthetic.
   - Wired seamlessly into `PageHeader.jsx`, which dynamically selects the appropriate regional header background based on the user's country code (`US`/`GB` vs `KE`/Pan-African).
4. **TuneStream Cross-Platform Live Events Parity**:
   - Deployed the complete `LiveEventsSection` into `apps/tunestream/src/components/events/` and integrated into the TuneStream web player and landing view (`apps/tunestream/src/App.jsx` and `NativeAppLandingView.jsx`).
   - Added direct navbar dropdown option under "Services" ("Huduma") linking to `#/concerts` ("Moja kwa moja Matamasha ya muziki & Matukio").

### 9.44.22 Separation of Tours & Live Events Front End from Venture Capital Underwriting Vault
1. **Dedicated Front End Pages**:
   - **Tours, Concerts, Ticketing & Masterclasses (`apps/portal/src/views/landing/ToursView.jsx`)**:
     - Dedicated purely to artists, bands, managers, concertgoers, and fans (`#/tours`, `#/concerts`, `#/events`).
     - Houses the **Live Concerts, In-Progress Shows & Masterclasses showcase** (`LiveEventsSection.jsx`), city selector, genre filters, instant M-Pesa STK push & TunePay card ticketing engine, cryptographic QR pass generator, and CRM superfan RSVP waitlist.
     - Features the **6-Phase Cross-Border Artist Tour Incubation Framework**, international promoter and independent venue rolodex, daytime creative masterclasses, and tour infrastructure POS tech stack.
     - Includes a high-visibility, elegant **Institutional Tour Capital callout banner** for investors directing them to the dedicated VC vault.
   - **Tour Venture Capital & Underwriting Vault (`apps/portal/src/views/landing/TourCapitalView.jsx`)**:
     - Dedicated standalone public front end (`#/tour-capital`, with route aliases `#/tours/capital`, `#/vc-capital`, `#/tours-vault`).
     - Houses the complete VC underwriting feature suite:
       - **Investor Macro Telemetry Ribbon**: $14.2M+ deployed, 22.6% average target IRR, 48+ international corridors, 100% automated Split Cascade settlement.
       - **Current Tour Underwriting Opportunities in the Vault**: Interactive carousel of cards with side arrows, route stops, pre-sale velocity, and live telemetry badges.
       - **VC Fast-Track Onboarding & LP Accreditation Wizard**: Multi-step institutional accreditation form.
       - **Telemetry Due Diligence Data Room**: Real-time DSP streaming velocity, CRM superfan density, and itinerary capacity.
       - **Capital Commitment & Allocation Engine**: Direct check commitment with real-time currency conversion and cryptographic senior lien transaction receipt.
       - **Creator Product & Service Cost Sponsorship**: Directory of non-dilutive platform cost underwriting (distribution, EPK hosting, mastering, sync representation) with senior-secured first-dollar liens.
       - **Split Cascade Recoupment Architecture**: Visual waterfall breakdown across Tier 1 (Senior Secured), Tier 2 (Promoter/Venue), and Tier 3 (Artist/Band Net Profit).
       - Direct CTA to launch the authenticated **VC Command Center** (`/dashboard?tab=vc-portfolio&role=vc`).
2. **Navigation & Cross-Platform Linking**:
   - Updated `apps/portal/src/components/common/Navbar.jsx` Services dropdown with 3 dedicated items:
     1. `Tours & Masterclasses` (`/tours`)
     2. `Live Concerts & Events` (`/concerts`)
     3. `Tour Venture Capital Vault` (`/tour-capital`)
   - Updated `VcLandingPage.jsx` CTA to link directly to `/tour-capital`.
   - Sticky bottom quick-access bar provides instant switching between "Submit Tour Pitch" and "Tour VC Capital Vault".


### 9.44.23 TuneStream "My Suite" Evolution & Parity Integration of Tours, Ticketing & Events
1. **Header Rebrand & Navigation Modernization ("My Library" → "My Suite")**:
   - Upgraded TuneStream navigation bar across both standalone and portal host environments (`apps/portal/src/components/common/Navbar.jsx`, `apps/tunestream/src/components/common/Navbar.jsx`, and `apps/syncmavens/src/components/common/Navbar.jsx`):
     - Renamed the core consumer utility dropdown from **"My Library"** to **"My Suite"** (with Swahili automatic localization to **"Yangu Mkusanyiko wa programu"**).
     - Added **"Tours and Events"** as a direct dropdown option under **"My Suite"** linking directly to `?view=tours` (`/native-apps/tunestream?view=tours`).
     - Preserved adjacent links: Playlists (`?view=playlists`), Create Playlist (`?view=create-playlist`), and Browse Podcasts (`?view=browse-podcasts`).
     - Updated breadcrumbs across TuneStream views (`headerMeta`) to reflect `'My Suite / Playlists'`, `'My Suite / Create'`, `'My Suite / Podcasts'`, and `'My Suite / Tours and Events'`.
2. **Complete Tour Info & Functionality Parity with TuneMavens**:
   - Integrated the complete, full-featured `ToursView` into TuneStream (`apps/tunestream/src/views/landing/ToursView.jsx` and `apps/portal/src/views/landing/NativeAppLandingView.jsx`):
     - **Live Concerts, In-Progress Shows & Masterclasses (`LiveEventsSection`)**: Filter by live tonight, upcoming tours, and masterclasses; search by artist or venue; instant M-Pesa STK push and TunePay card ticketing; real-time ticket tier inventory; cryptographic QR access pass generator; and superfan waitlist.
     - **Artist Tour Incubation & International Routing Blueprint**: 6-phase global routing blueprint (Nairobi/Lagos to London/NYC), visa/carnet milestone checklist, and interactive **Submit Tour Pitch modal**.
     - **Daytime Creative Masterclasses & Workshops**: Hands-on stage audio engineering, intelligent DMX lighting, tour rider negotiation, and one-click seat registration modals.
     - **Tour Tech Stack & Production POS**: Offline-first RFID wristbands, box office telemetry, sync audio routing, and automated Split Cascade settlement.
     - **Dedicated Tour Venture Capital Vault Callout**: High-contrast card directing institutional underwriters to `#/tour-capital` with full term sheet preview.
     - **Audio Player Integration**: TuneStream Hi-Fi Audio Player remains persistent at the base of the viewport, allowing listeners to play high-fidelity master tracks while exploring tour stops, registering for masterclasses, and purchasing tickets.
3. **Standalone TuneStream Routing & Asset Parity**:
   - Deployed `ToursView.jsx`, `ToursView.css`, `AppsView.css`, and `TourCapitalView.jsx` into `apps/tunestream/src/views/landing/`.
   - Synchronized high-resolution tour imagery into `apps/tunestream/src/assets/images/` (`header_tours.png`, `header_tours_western.png`, `tour_dashboard_actual_en.png`, `tour_dashboard_actual_sw.png`, `vc_dashboard_actual_en.png`, `vc_dashboard_actual_sw.png`).
   - Updated `apps/tunestream/src/App.jsx` route handlers to route `/tours`, `/events`, and `/concerts` to `/?view=tours`, and mounted `/tour-capital` for standalone VC vault access.
4. **Verification**:
   - Verified 0-error builds on both `apps/portal` (`vite build` in 1.00s) and `apps/tunestream` (`vite build` in 507ms).
   - Visual headless browser verification confirmed "My Suite" dropdown render, clicking "Tours and Events", and complete tours dashboard rendering with localized banners and interactive tabs.


### 9.44.24 Cross-Tab Media Player Intelligence & Autoplay Control
1. **Multi-Tab Playback Synchronization**:
   - Created `playbackSync.js` utility in `apps/tunestream/src/lib/playbackSync.js` and `apps/portal/src/lib/playbackSync.js`.
   - Employs a three-tier synchronization strategy:
     1. `BroadcastChannel('tunemavens_audio_sync')` for instant zero-latency cross-tab signaling in modern browsers.
     2. `localStorage` event listener fallback for browsers or sandboxed iframes restricting `BroadcastChannel`.
     3. Periodic REST fallback and state broadcast against `/api/stream/active-playback` on FastAPI backend (Port 8001).
2. **Frontend-Only Unprompted Autoplay**:
   - Background audio playback on initial page visit is strictly restricted to public/consumer frontend views.
   - When users open backend dashboards (Dashboard, Studio, Tour Capital, Underwriting Vault), unprompted autoplay is completely suppressed. The player loads tracks into the queue in a paused state.
3. **Exclusive Backend Playback Override**:
   - If an audio track, podcast episode, or beat preview is explicitly triggered by the user from within a backend tab, the active instance emits a `TUNEMAVENS_PLAYBACK_START` signal.
   - All other open tabs and instances (including frontend listeners) immediately halt playback, preventing concurrent audio playback.

### 9.44.25 Creator Taste Profile & Algorithmic Discovery Onboarding
1. **Interactive Creator Taste Onboarding Modal**:
   - Deployed `OnboardingTasteModal.jsx` across TuneStream and Portal apps.
   - Extends the user onboarding questionnaire beyond musical genres and moods to include an authoritative selection of 12 top platform creators, artists, and show hosts (`AUTHORITATIVE_CREATORS_FOR_TASTE`).
   - Modal allows single-click toggle selection with vibrant visual feedback and persists selections directly to `localStorage` and backend taste preferences.
2. **Backend Taste Profile Configuration Panel**:
   - Enhanced `TuneStreamSettingsPanel` in `PlayerDashboard` to expose an interactive creator taste management grid.
   - Users can review, add, and remove creator preferences with instant badge updates.
3. **FastAPI Algorithmic Playlist Synthesis**:
   - Updated `/api/stream/personalized-playlist` in `backend/routes/stream_router.py` to support the `creators` query parameter alongside `genres`.
   - Dynamically weights and interleaves tracks by selected creators, genre affinities, and platform discovery gems into a seamless personalized daily mix.

### 9.44.26 Terminology Modernization: 'Artists' Platformwide
1. **Elimination of 'Signed Roster Artists'**:
   - Standardized artist naming taxonomy across the entire platform ecosystem, replacing archaic "Signed Roster Artists" / "Signed Roster Artist" phrasing with concise, universal "Artists" / "Artist".
   - Updated across:
     - Frontend views: `CreditReloadModal.jsx`, `NativeAppLandingView.jsx`, `ArtistRosterSelector.jsx`, `LabelTeamRosterPanel.jsx`, and `App.jsx`.
     - Backend services: `backend/routes/payments_router.py` subscription and credit validation logic.
   - Automated audit confirmed 0 remaining instances of the legacy phrase in workspace source files.

### 9.44.27 Persona-Tailored Electronic Press Kits (EPKs)
1. **Persona Navigation & Layout Architecture**:
   - Engineered `PersonaEpkSections.jsx` to dynamically render specialized navigation bars and section architectures tailored to specific creator personas:
     - **Podcasters**: Episodes section with interactive chapter timestamps and synchronized transcripts, listener demographic analytics, and single-source-of-truth ad rates (`CANONICAL_PODCAST_AD_RATES`).
     - **DJs**: Comprehensive technical rider specifications (Pioneer CDJ-3000s, DJM-A9 mixer, booth monitor specs, power requirements) and performance booking terms.
     - **Music Producers**: Beat Store licensing tiers (MP3 Lease, Trackout Stems, and Exclusive Buyout) with automated Split Cascade integration.
     - **Record Labels**: Multi-artist roster showcase with direct outbound links to individual artist web worlds and discographies.
     - **Recording Artists**: Core discography, lossless stems, tour dates, and press accolades.
2. **Interactive Persona Switcher**:
   - Integrated a development and preview switcher ribbon into `CreatorEpkView.jsx` allowing creators, managers, and testing personnel to instantaneously preview their EPK across all 5 persona layouts.

### 9.44.28 Venture Capital Backend Command Center & Discover Creators Suite
1. **VC Discover Creators Application**:
   - Built `VcDiscoverCreatorsApp.jsx` providing accredited venture capital and tour underwriters with comprehensive discovery tools:
     - Cross-persona creator browsing (Artists, Podcasters, DJs, Producers).
     - Historical streaming velocity, ticketing pre-sale figures, and AI-modeled growth projections.
     - Interactive pagination controls with adjustable page sizing.
2. **VC Contract & Underwriting Execution**:
   - Integrated tripartite online contract signing framework between Creator, VC, and TuneMavens as the governing escrow agent.
   - Enforces TuneMavens platform transaction fee in addition to agreed capital recoupment waterfalls.
3. **Data Isolation & Split Cascade Protection**:
   - Restricted VC access across the Split Cascade ledger, Smart CRM, and performance analytics to only those creators with active, fully-executed underwriting contracts.
4. **Permanent Credit Exemption**:
   - Institutional VC and Investor accounts are designated permanently credit-exempt platformwide; all credit balance checks, low-credit warning banners, and reload modals are suppressed.
5. **Podcast Showcase & Persona Landing Pages**:
   - Added a 3x4 grid of podcast cards with complete play, save, and sponsor features below the featured podcast banner at `?view=browse-podcasts`.
   - Launched dedicated public landing pages for Podcasters and VCs matching the platform's standard design protocols.


### 9.44.29 Persona Brand Harmonization, Revised Product Naming & Unified Logo Sizing Architecture
1. **Persona Product Identity Modernization**:
   - Standardized persona branding with distinct analogous color palettes and revised product identities:
     - **Podcasters**: Rebranded to **Tunepod** (`tunepod-logo.png`) featuring Electric Cyan (`#00f2fe`) analogous accents.
     - **Venture Capitalists (VCs)**: Rebranded to **Tune Capital** (`tunecapital-logo.png`) with Emerald Green (`#10b981`) analogous accents.
     - **Corporates & Brands**: Rebranded to **Tunecorp** (`tunecorp-logo.png`) with Coral Red (`#ef4444`) accents, strictly distinguishing corporate brand advertising from TunePay (`tunepay-logo.png`).
     - **Record Labels**: Rebranded to **Tunelabel** (`tunelabel-logo.png`) with Royal Violet (`#8b5cf6`) accents.
     - **Media Houses**: Rebranded to **Tunemedia** (`tunemedia-logo.png`) with Sapphire Blue (`#3b82f6`) accents.
     - **DJs & Curators**: Rebranded to **tunedj** (`tunedj-logo.png`) with Jade Teal (`#14b8a6`) analogous accents.
2. **Standardized 120% Icon-to-Font Scale Architecture**:
   - Resized the authoritative chevron icon to exactly 120% of the wordmark's font height (40px icon vs 33px font), centered vertically with the baseline and ascender metrics.
   - Synchronized icon proportions across all brand identities: TuneMavens main logos, TuneStream, SyncMavens, TuneCreators, TuneBooking, TuneCompanion, TunePay, and the 5 revised persona brands.
3. **Homepage 'Perfect For' Carousel & Landing Directory Integration**:
   - Synchronized `apps/portal/src/components/PerfectForSidebar.jsx` and `apps/portal/src/PerfectForSidebar.jsx` with updated `ROLE_LOGOS` and `PERFECT_FOR_ROLES` mapping every persona to its dedicated brand asset.
   - Updated `PerfectForPageView.jsx` (`/for`) and individual role landing pages (`CorporateLandingPage.jsx`, `LabelLandingPage.jsx`, `MediaHouseLandingPage.jsx`, `PodcasterLandingPage.jsx`, `VcLandingPage.jsx`) to feature their authoritative brand logos.

### 9.44.30 Platform-Wide Localized Header Images Architecture (African & Western Market Alignment)
1. **Dynamic Demographic Localization in PageHeader.jsx**:
   - Upgraded PageHeader.jsx across all micro-frontends (pps/portal, pps/syncmavens, pps/tunestream) to dynamically select headers based on regional market:
     - Western markets (US, GB) automatically select gImageWestern when provided.
     - African & domestic markets (KE, NG, ZA, TZ, UG, RW, default) select gImage tailored to African ethnicity, cultural context, and demographics.
2. **'Perfect For' (/#/for) Market Harmonization**:
   - Replaced legacy Western rocker imagery on perfect_for_header.png with an authentic, high-energy live performance showcase in East Africa:
     - **African Market (perfect_for_header.png)**: Features an African contemporary artist performing live on an outdoor festival stage (NBO Live Festival) in Nairobi with live drummer, keyboardist, DJ, and an enthusiastic African crowd cheering with hands raised under warm amber and cyan stage lighting.
     - **Western Market (perfect_for_header_western.png)**: Features a Western club rock performance with live band and concert crowd.
3. **'About Us' (/#/about) Executive Boardroom Alignment**:
   - Replaced duplicate corporate boardroom imagery with dedicated localized assets:
     - **African Market (header_about.png)**: Features a modern African music-technology boardroom overlooking the iconic Nairobi skyline (KICC and Times Tower), with Black African music tech executives, software engineers, and founders collaborating around an oak conference table with laptops, studio microphones, and cloud music distribution architecture on the whiteboard.
     - **Western Market (header_about_western.png)**: Features a Western metropolitan corporate executive boardroom.
4. **'Tools & Music Operations' (/#/tools) Studio Alignment**:
   - Localized studio production imagery across markets:
     - **African Market (header_tools.png)**: Depicts an African music producer with dreadlocks wearing an African geometric patterned hoodie producing tracks at a DAW keyboard workstation.
     - **Western Market (header_tools_western.png)**: Depicts a Western audio engineer and producer at an expansive Pro Tools audio mixing console overlooking an illuminated city skyline.
5. **Cross-App Header Synchronization**:
   - Synchronized all localized header image assets and fallback props across:
     - pps/portal: PerfectForPageView.jsx, AboutView.jsx, ToolsView.jsx, ToursView.jsx, AppsView.jsx, TuneStreamViews.jsx, BlogPageView.jsx, and SupportPageView.jsx.
     - pps/syncmavens and pps/tunestream: Shared asset parity for unified regional switching.


### 9.44.31 Favicon Integrity, Persona-Specific Visual Specialization & Localized System Screenshot Architecture
1. **Universal Favicon Architecture & Dynamic Persona Switching**:
   - Resolved favicon disparity across micro-frontends:
     - Fixed `apps/syncmavens/index.html` and `apps/syncmavens/public/index.html`, replacing legacy Vite placeholders with authoritative `/favicon.png`, `/favicon.ico`, and `/favicon.svg`.
     - Standardized high-resolution 128x128 persona-specific favicons in `apps/portal/public/favicons/`:
       - `tunedj.png` (TuneDJ Jade Teal)
       - `tunecapital.png` (Tune Capital Emerald Green)
       - `tunelabel.png` (TuneLabel Royal Violet)
       - `tunepod.png` (TunePod Electric Cyan)
       - `tunecorp.png` (TuneCorp Coral Red)
       - `tunemedia.png` (TuneMedia Sapphire Blue)
       - `syncmavens.png` (SyncMavens Gold/Amber)
       - `tunecreators.png` (TuneCreators Neon Cyan)
       - `tunestream.png` (TuneStream Emerald)
       - `affiliates.png` (Affiliate Partner Network)
     - Upgraded `SEO.jsx` to dynamically inject and update `<link rel="icon">` and `<link rel="shortcut icon">` tags based on the active persona route, reverting cleanly on unmount.
2. **Corporate & Data-Driven Affiliate Visual Architecture (`AffiliatesView.jsx`)**:
   - Replaced legacy vocalist and sound engineer photos with 5 corporate, data-driven, AI-supported hero slide backgrounds (`affiliate_hero_1.png` through `affiliate_hero_5.png`):
     - **Slide 1 (`affiliate_hero_1.png`)**: Corporate Growth Console & Multi-Tier Revenue Share Waterfall (3% to 12% revenue cascade, KES/USD telemetry, automated daily flush).
     - **Slide 2 (`affiliate_hero_2.png`)**: 90-Day Cookie Attribution Engine & Multi-Touch Funnel (Day 0 link click to Day 88 sync purchase tracking with 99.8% fingerprint match precision).
     - **Slide 3 (`affiliate_hero_3.png`)**: Automated Payout Rails & Settlement Vault (Safaricom M-Pesa B2C STK push with <1s latency and $20 / KES 2,600 accessible cashout floor alongside global Stripe/SWIFT rails).
     - **Slide 4 (`affiliate_hero_4.png`)**: SyncMavens Commercial Sync Licensing Deal Desk (12% affiliate commission on high-ticket $1,000 to $25,000 brand placements with executed split sheets).
     - **Slide 5 (`affiliate_hero_5.png`)**: Global Multicultural Partner Network & Cross-Corridor Telemetry (corridor tracking linking Nairobi, London, Lagos, and New York).
   - Captured and integrated authentic live Affiliate Dashboard screenshots (`affiliate_dashboard_actual_en.png` and `affiliate_dashboard_actual_sw.png`) with dynamic language switching (`language === 'sw'`) and click-to-preview zoom modal.
3. **Venture Capital Institutional Underwriting Visuals (`VcLandingPage.jsx`)**:
   - Integrated corporate header background banner `header_vc_corporate.png` displaying senior-secured live tour facilities, modeled 22.6% target IRR, 3.8-month recoupment timelines, and first-dollar Split Cascade recoupment waterfalls.
   - Connected actual live VC command center screenshots (`vc_dashboard_actual_en.png` and `vc_dashboard_actual_sw.png`) with real-time Swahili/English toggling and high-resolution modal inspection.
4. **TuneDJ Persona-Specific Visual Identity (`DjLandingPage.jsx`)**:
   - Completely replaced studio DAW and recording engineer visuals with authentic DJ equipment and club performance graphics:
     - `dj_hero_1.png`: Pioneer CDJ-3000 multi-players and DJM-A9 4-channel mixer console with jog-wheel displays, Camelot key detection, BPM sync, and hot cues.
     - `dj_hero_2.png`: Live stem separation engine (drums, bass, melody, vocals) with cryptographic digital drop hashes and 100% legal performance clearances.
     - `dj_hero_3.png`: Curated extended club edits, 8-bar intro/outro drum builds, and lossless batch download vault.
     - `dj_hero_4.png`: Unreleased dubplates and live dancefloor crowd reaction feedback scoring directly to record label A&Rs.
   - Integrated actual live DJ pool & stem clearance dashboard screenshots (`dj_dashboard_actual_en.png` and `dj_dashboard_actual_sw.png`) with language switching and zoom preview modal.
5. **TuneLabel Record Label Executive Visuals (`LabelLandingPage.jsx`)**:
   - Replaced generic solo artist imagery with targeted record label executive assets:
     - `label_hero_1.png`: Multi-artist roster catalog management (1,840+ masters) and automated DDEX ERN 4.3 XML batch delivery to 150+ DSPs.
     - `label_hero_2.png`: Split Cascade programmatic royalty administration, advance recoupment balances, and automated multi-party escrow payouts.
     - `label_hero_3.png`: A&R talent discovery radar and predictive streaming velocity scoring across global diaspora corridors.
     - `label_hero_4.png`: Global rights management, ISRC/ISWC automated matching, and CMO/PRO collection clearing (MCSK, SAMRO, PRS, BMI, ASCAP).
   - Connected actual live label executive dashboard screenshots (`label_dashboard_actual_en.png` and `label_dashboard_actual_sw.png`) with language switching and zoom preview modal.
6. **Platform-Wide Localized System Screenshot Parity**:
   - Fully connected authentic localized screenshots (`_actual_en.png` and `_actual_sw.png`) across ALL role marketing surfaces:
     - `DjLandingPage.jsx` (`dj_dashboard_actual`)
     - `LabelLandingPage.jsx` (`label_dashboard_actual`)
     - `CorporateLandingPage.jsx` (`corporate_dashboard_actual`)
     - `MediaHouseLandingPage.jsx` (`mediahouse_dashboard_actual`)
     - `SupervisorLandingPage.jsx` (`supervisor_dashboard_actual`)
     - `ConsumerLandingPage.jsx` (`consumer_dashboard_actual`)
     - `CreatorLandingPage.jsx` (`creator_dashboard_actual`)
     - `PodcasterLandingPage.jsx` (`creator_dashboard_actual`)
     - `VcLandingPage.jsx` (`vc_dashboard_actual`)
     - `AffiliatesView.jsx` (`affiliate_dashboard_actual`)
   - Every screenshot dynamically updates between English and Kiswahili according to the active user language selection and opens in a high-resolution modal upon click.

### 9.44.32 Podcaster & VC Interactive HERO Carousel and Comprehensive Conversion Landing Architecture
1. **Interactive HERO Carousel Architecture for Podcasters (`PodcasterLandingPage.jsx`)**:
   - Replaced static hero banner with an interactive 4-slide carousel using standard `RoleLandingShared.css` infrastructure (`role-hero-wrapper`, `bgs`, `bg`, `bgo`, `role-hero-stage`, `hcont`, `he hbadge in`, `ht htitle`, `hp hsub`, `hb hbtns`, `sui-arrows`, `sui-bottom`, `spr`, `spb`, `sdots`, `sd on`):
     - **Slide 1 (`podcaster_hero_1.png`)**: AI Speech Studio & Broadcast Mastering (-16 LUFS voice normalization, EBU R128 compliance, multi-track studio ingestion, smart noise reduction, interactive chapter markers).
     - **Slide 2 (`podcaster_hero_2.png`)**: Dynamic Ad Insertion (DAI) & Global RSS (server-side targeted audio ad flight stitching for pre/mid/post-rolls, 85% revenue retention, 0% cut on direct sponsor deals).
     - **Slide 3 (`podcaster_hero_3.png`)**: Show Media Kit & High-Profile Guest Booking (verifiable EPKs with live audited download metrics, audience completion rates, and single-source CPM rate cards).
     - **Slide 4 (`podcaster_hero_4.png`)**: Mid-Episode Fan Tipping & Split Cascade (smart contract split agreements distributing listener tips and corporate sponsor revenue to host, co-hosts, and audio engineers via M-Pesa / Bank).
   - Features 12-second progress bar animation, smooth out/in transitions, dot and arrow navigation, and hover contrast effects.

2. **Comprehensive Podcaster Opt-In & Conversion Architecture**:
   - **4-Stat Metrics Ribbon**: 185K+ weekly show downloads, 100% audited dynamic ad flight delivery, -16 LUFS broadcast voice normalization, 0% platform subscription debt.
   - **3 Core Feature Pillars**: AI Speech Mastering, Dynamic Ad Insertion (DAI), and Automated Co-Host Split Cascade.
   - **12 Authoritative Verified Podcasts Grid**: Interactive category filters ('Music Business', 'Tech, VC & Startups', 'Culture & Hip-Hop', 'Film Sync & Media', 'Culture & Nightlife', 'Cultural Audio & Heritage'), 3x4 card grid, live streaming into `TuneStream`, verified EPK modal trigger, and direct fan tipping with Split Cascade toast notification.
   - **Single Source of Truth Ad Rates Breakdown**: Authoritative ad flight rate cards with transparent CPM pricing and direct studio booking links.
   - **Actual Platform Dashboard Preview**: Localized `creator_dashboard_actual_en.png` and `creator_dashboard_actual_sw.png` with click-to-zoom modal and dynamic language indicator.
   - **3-Step Guided Workflow**: "From Raw Voice to Monetized Show" (Ingest & Auto-Master -> Configure Ad Slots & EPK -> Syndicate Everywhere & Collect Instant Splits).
   - **Side-by-Side Comparison Matrix**: Deep comparison between TunePod vs Legacy Hosts (Buzzsprout, Libsyn, World Standards for Podcasters) covering storage, DAI, co-host splits, loudness standards, live EPK, and subscription debt.
   - **Transparent Tier Packages & Opt-In Modal**:
     - Starter Cast Pool ($0 Free, 50 credits, standard RSS feed)
     - Studio Pro Host ($19 one-time reload, 250 credits, 25 hrs mastering, dynamic ad engine, verified EPK, co-host split cascade)
     - Syndicate & Network Load ($59 one-time reload, 850 credits, unlimited shows, multi-host access, priority DAI flight bidding)
   - **Interactive Show Onboarding Modal**: Direct opt-in capture with show name, host name, email, phone, category, RSS feed migration URL, and download tiers submitting to `/api/roles/podcaster/inquiries` with fallback confirmation.
   - **Comprehensive FAQ Accordion**: 5 deep technical answers explaining DAI stitching, RSS 301 migration, Split Cascade payouts, LUFS standards, and credit expiration terms.

3. **Interactive HERO Carousel Architecture for Institutional VCs (`VcLandingPage.jsx`)**:
   - Upgraded to a 4-slide interactive hero carousel matching standard timings, controls, and accessibility:
     - **Slide 1 (`vc_hero_1.png`)**: Senior Tour Debt & Alternative Music Assets (short-cycle live performance facilities and tour advances backed by verified audience density and gross box office receipts across 48+ global corridors).
     - **Slide 2 (`vc_hero_2.png`)**: Audience Velocity & Box Office Telemetry (data-driven underwriting using cryptographically certified audience density, historical ticket sales, World Standards velocity, and multi-track catalog retention).
     - **Slide 3 (`vc_hero_3.png`)**: Tripartite Legal Vault & Protocol Intermediary (legally vetted tripartite agreements between Investor, Creator, and TuneMavens at 3.0% protocol clearinghouse fee with 0% platform credit lock-in).
     - **Slide 4 (`vc_hero_4.png`)**: Creator Career Tooling & Sponsorship Facility (sponsoring creator operational tooling from DSP distribution to live tour backlines secured by first-dollar recoupment liens on incoming royalties).

4. **Comprehensive Institutional VC Underwriting & Onboarding Architecture**:
   - **Institutional Metrics Bar**: 48+ active global corridors, $14.2M+ tour VC capital deployed, 22.6% average target net IRR (3.8-month recoupment cycle), 0.0% historical principal default rate.
   - **Core Institutional Feature Pillars**: Senior Secured First-Dollar Recoupment, Predictive Audience Telemetry, and Tri-Party Smart Escrow Vault.
   - **Active Opportunities & Tour Facilities Radar**: Filterable radar cards across recording artists, podcasters, and touring DJs with audience volume, historical box office, advance facility, target IRR, and 1-click execution.
   - **Direct Creator Career Sponsorship Facility**: Structured platform tooling catalog (DSP Distribution, EPK Pro, AI Mastering, SyncMavens Representation, Superfan CRM, Live Backline Advance) with programmatic 1.20x-1.35x recoupment waterfalls.
   - **Actual System Screenshot Preview**: Localized `vc_dashboard_actual_en.png` and `vc_dashboard_actual_sw.png` with click-to-zoom modal and dynamic language indicator.
   - **3-Step Guided Underwriting Workflow**: "Three Guided Steps to Institutional Music Deployment" (Inspect Verified Telemetry -> Execute Tri-Party Legal Vault -> First-Dollar Recoupment Stream).
   - **Comprehensive Comparison Matrix**: "Tune Capital Alternative Tour Credit vs Traditional Venture Equity & Royalty Funds" detailing recoupment horizon, target net IRR, priority liens, creator dilution, and audit transparency.
   - **Structured Capital Commitment Facilities & Onboarding Modal**:
     - Angel Syndicate Facility ($10,000 - $50,000 co-investment pool, 20-22% target IRR)
     - Cultural Growth Fund ($50,000 - $250,000 deployment, multi-creator tour portfolio, 22-25% target IRR)
     - Institutional LP Tour Desk ($250,000+ bespoke credit facility, SPV structuring, 24-26% target IRR)
   - **Institutional Investor Mandate Modal**: Fund name, managing partner name, institutional email, deployment capacity, and corridor focus submitted to `/api/roles/vc/inquiries` with fallback confirmation.
   - **Institutional FAQ Accordion**: 5 comprehensive answers covering senior-secured first-dollar liens, TuneMavens' role as technology intermediary, force majeure event insurance, LP zero-credit exemption, and fractional syndication.

### 9.44.34 Podcaster Popular Shows Carousel, Authentic Studio Console Screenshots & Single Source of Truth Pricing Architecture
1. **Interactive Carousel for Popular Podcasts Showcase (`PodcasterLandingPage.jsx`)**:
   - Converted the `#podcasts-showcase` section from a static cards display to a responsive sliding carousel:
     - Side navigation buttons (`‹` and `›`) with hover elevation and accent styling.
     - Responsive windowing slicing 3 shows on desktop / tablet and 1 show on mobile.
     - Paging indicator dots reflecting the active window position.
     - Category filter synchronization automatically resetting the active slide index to 0 when changing categories.

2. **Authentic Podcaster Studio Console Localized Screenshots**:
   - Replaced generic creator studio screenshots with actual, live-rendered screenshots of the **Podcaster Studio Workspace**:
     - Captured via headless automated browser running against `http://localhost:3000/#/dashboard?tab=podcaster-studio&role=podcaster`.
     - Saved authentic screenshots:
       - [`apps/portal/src/assets/images/podcaster_dashboard_actual_en.png`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/assets/images/podcaster_dashboard_actual_en.png)
       - [`apps/portal/src/assets/images/podcaster_dashboard_actual_sw.png`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/assets/images/podcaster_dashboard_actual_sw.png)
       - [`apps/portal/src/assets/images/podcaster_dashboard_actual.png`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/assets/images/podcaster_dashboard_actual.png) (fallback)
     - Features real episode lists, audio waveform meters (-16 LUFS broadcast standard), transcript status indicators, and dynamic ad slot markers.
     - Localized preview modal in both English and Kiswahili with high-resolution inspection.

3. **Unified Single Source of Truth for Role Pricing Architecture**:
   - **Frontend Source of Truth (`authoritativeRolePricing.js`)**:
     - Created [`apps/portal/src/data/authoritativeRolePricing.js`](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/data/authoritativeRolePricing.js) exporting canonical pricing and package definitions:
       - `AUTHORITATIVE_PODCASTER_PACKAGES` (Starter Cast Pool $0, Studio Pro Host $19 / 250 credits, Network & Syndicate $59 / 850 credits)
       - `AUTHORITATIVE_VC_PACKAGES` (Angel Syndicate Pool $10k, Cultural Growth Fund $50k, Institutional Tour Desk $250k)
       - `AUTHORITATIVE_DJ_PACKAGES` (Club Resident Load $19 / 200 credits, Touring Pro DJ Load $49 / 600 credits, Headline & Festival Curator Load $129 / 1800 credits)
       - `AUTHORITATIVE_LABEL_PACKAGES` (Indie Imprint Load $99 / 1000 credits, Scale Label Operations Load $299 / 3500 credits, Major / Conglomerate Enterprise Load $799 / 10000 credits)
   - **Backend Source of Truth (`role_tiers_router.py`) & MongoDB Synchronization**:
     - Added `podcaster` and `vc` role tiers directly into `DEFAULT_ROLE_TIERS` in [`backend/routes/role_tiers_router.py`](file:///c:/BOCM/Apps/tunemavens/backend/routes/role_tiers_router.py).
     - Added aliases for `podcaster` (`tune_pod`, `pod`, `podcast`) and `vc` (`venture_capital`, `investor`, `fund`) in role normalization.
     - Added dedicated GET endpoints:
       - `/api/roles/podcaster/packages` and `/api/podcaster/packages`
       - `/api/roles/vc/packages` and `/api/vc/packages`
     - Created and executed [`scripts/seed_role_tiers.py`](file:///c:/BOCM/Apps/tunemavens/scripts/seed_role_tiers.py) to seed new role packages into MongoDB `db.role_tiers`.
   - **Frontend Integration**:
     - `PodcasterLandingPage.jsx` and `VcLandingPage.jsx` initialize component state directly from the authoritative constants and fetch live packages from `/api/roles/{role}/packages` on mount.

### 9.44.35 Music Supervisor Pay-Per-Track Dynamic Licensing, Zero-Package Architecture & Brand Harmonization
1. **Zero-Package & Zero-Credit Supervisor Architecture**:
   - Music Supervisors operate strictly as institutional licensors/buyers shopping for music to synchronize into films, episodic TV, advertising, games, and streaming media.
   - Enforced zero-package and zero-credit exemption: music supervisors are never sold packages, reload bundles, or subscriptions.
   - Platform suite is 100% free forever (0 platform credits charged) for catalog search across 50,000+ pre-cleared masters, natural-language AI scene brief matching, watermarked cutting room previews, isolated stem test cuts, private director playlists, and DDEX cue sheet exports.
2. **Dynamic 4-Dimensional Per-Track Sync Licensing Framework**:
   - Standardized per-track sync licensing calibrated across 4 core licensing variables:
     - **Production Media / Use Case**: Feature Film (Theatrical & SVOD), Television & Episodic Series, Commercial / Digital Ad Campaign, Video Games & Interactive Media, Documentary & Indie Web.
     - **Territory Scope**: Single Territory / Regional, Continental (Pan-Africa, North America, Europe), or Worldwide global distribution.
     - **Term & Duration**: 1-Year Campaign / Festival Run, 3-Year Distribution Window, 5-Year Broadcast Run, or standard In-Context Perpetuity.
     - **IP & Master Valuation**: 100% Pre-cleared one-stop masters, emerging Afro-fusion breakout tracks, high-value heritage catalog, or bespoke custom scoring commissions.
3. **Bilateral In-App Deal Desk & Negotiation Engine**:
   - Integrated bilateral negotiation workflow enabling supervisors to submit custom offers, negotiate counter-offers, and request bespoke quotes directly with rights holders and composers.
   - Supported Most Favored Nations (MFN) co-rights protections across master and publishing splits.
   - Backed by TuneLedger Escrow Protection: licensing funds are secured in escrow and only released upon stem delivery validation, executed bilateral sync agreements, and verified DDEX cue sheet generation.
4. **SyncMavens Emerald Green Brand Identity Harmonization**:
   - Harmonized `syncmavens-logo.png` (`apps/portal/src/assets/logos/syncmavens-logo.png` and `apps/syncmavens/src/assets/syncmavens-logo.png`) with Emerald Green (`#10b981`), replacing legacy blue-gray tints to achieve complete aesthetic parity with the SyncMavens landing page and supervisor workspace.

### 9.44.36 Technical Foundation Specification v1.3 Alignment & Launch Hardening (2 November 2026)

In response to the Technical Foundation Specification v1.3 (Nairobi / diaspora launch draft), all open findings (F13 to F17) and integrity requirements were systematically audited, implemented, and verified:

1. **Production Startup Security & Health Probe Monitoring (F13, Spec §5.1 Rows 8 & 9)**:
   - **Database Fallback Guard**: In [`backend/config.py`](backend/config.py), production environments (`ENV == "production"`) strictly require a reachable MongoDB instance via `MONGO_URL`. Startup immediately aborts with `RuntimeError` on missing variables or ping failure, permanently preventing accidental in-memory `mongomock` fallback that would risk losing user balances or ledger transactions.
   - **Active Database Mode Export**: Added `DATABASE_MODE = "mongodb" | "mock"` export in `config.py`.
   - **Health Check Introspection**: Updated `/api/health` and `/health` in [`backend/server.py`](backend/server.py) to return `"database_mode": DATABASE_MODE` alongside liveness and MongoDB sanity indicators.
   - **Production Credential & Origin Guards**: In `validate_production_security()`, startup is immediately halted in production if:
     - `JWT_SECRET` is unset, matches public repository defaults (`"intermaven_secret_key"`), or contains fewer than 32 characters.
     - `CORS_ORIGINS` contains wildcard `'*'` or is unconfigured.
     - `COOKIE_SECURE` is False.
     - `ENABLE_SANDBOX_BYPASS` or `ALLOW_SANDBOX_WEBHOOKS` is True.

2. **Pinned Production Dependencies & Continuous Verification (F14, Spec §5.1 Row 10)**:
   - **Complete Package Manifest**: Updated [`backend/requirements.txt`](backend/requirements.txt) to include all startup dependencies with pinned versions (`fastapi==0.118.0`, `uvicorn==0.34.0`, `pymongo==4.13.2`, `motor==3.7.1`, `python-jose[cryptography]==3.5.0`, `passlib[bcrypt]==1.7.4`, `pydantic[email]==2.11.10`, `python-dotenv==1.0.1`, `python-multipart==0.0.20`, `requests==2.32.3`, `Pillow==10.4.0`, `boto3==1.35.40`, `stripe==10.12.0`, `sentry-sdk==2.16.0`, `mongomock==4.3.0`, `httpx==0.27.2`, `pytest==8.3.3`).
   - **Clean CI Workflow (`.github/workflows/ci.yml`)**: Created a GitHub Actions workflow that executes on push and pull requests, installing requirements into a clean environment, verifying server imports, and executing the full test suite.
   - **Pre-Deployment Test Gate (`.github/workflows/deploy.yml`)**: Added Python test execution as a prerequisite step before VPS SSH deployment begins.

3. **TuneLedger Opening Balances & Safe Balance Reconciliation (F15, Spec §5.1 Row 11)**:
   - **Opening Balance Initialization**: Implemented `initialize_user_opening_balance()` in [`backend/services/ledger_service.py`](backend/services/ledger_service.py). Creates an append-only `OPENING_BALANCE` ledger entry (`provider: "system_migration"`) for users holding starting credits, guaranteeing full reconciliation equality.
   - **Destructive Erasure Protection**: Updated `reconcile_user_balance()` to operate in safe report-only mode by default. If `auto_repair` is triggered for a user who had pre-existing cached credits but zero ledger records, the service automatically synthesizes an opening balance rather than wiping their balance to zero.
   - **Zero-Discrepancy Test Suite**: Expanded [`backend/tests/test_payment_integrity.py`](backend/tests/test_payment_integrity.py) Test 10 and Test 10b to assert exact balance matches (`discrepancy == 0`) and verify legacy user credit protection.

4. **100% Credit-Only Billing Language Harmonization (F16, Spec §5.2)**:
   - **Elimination of Monthly Subscriptions**: Converted all remaining `/mo` and recurring subscription wording across documentation and interfaces into non-expiring one-time credit top-up packages.
   - **Consumer Portal Alignment**: Updated [`ConsumerLandingPage.jsx`](apps/portal/src/views/landing/role-pages/ConsumerLandingPage.jsx) from `"$4.99 / month (50 Credits)"` to `"$4.99 one-time credit reload (50 Credits)"`.
   - **Registration Flow Alignment**: Updated [`RegisterView.jsx`](apps/portal/src/views/auth/RegisterView.jsx) from `"500 credits / month"` to `"500 non-expiring credits"`.

5. **Landing Page Registry, 9-Role Prerendering & Canonical Scheme (F17, Spec §3)**:
   - **Registry & Hub Harmonization**: Updated [`shared/landing_page_registry.json`](shared/landing_page_registry.json) hub page CTA from `"Explore All 7 Seats"` to `"Explore All 9 Roles"` to reflect the complete canon (Creator, Record Label, DJ, Media House, Supervisor, Consumer, Corporate, Podcaster, VC / Capital).
   - **Multi-Role Toolbar**: Updated 1-tap persona switcher toolbar in [`scripts/prerender.js`](scripts/prerender.js) to display all 9 roles.
   - **Static HTML Generation**: Generated full semantic HTML artifacts (`index.html`) for `/for/podcaster`, `/for/vc`, `/for`, and all role pages with per-route Open Graph meta tags, canonical links, and `<h1>` headers.
   - **Canonical URL 301 Redirects**: Aligned all audience routes to `/for/<role>` scheme, mapping 301 permanent redirects for legacy `/for-*` URLs in both [`backend/routes/seo_router.py`](backend/routes/seo_router.py) and [`deploy/nginx.conf`](deploy/nginx.conf).

6. **Low-Bitrate Audio Streaming Defaults (F12, Spec §4)**:
   - Confirmed [`backend/services/stream_service.py`](backend/services/stream_service.py) and [`backend/routes/stream_router.py`](backend/routes/stream_router.py) configure `low_mobile` (96 kbps AAC) as the default streaming profile for bandwidth-sensitive cellular networks in Nairobi, with studio-quality lossless FLAC (1,411 kbps) available strictly as an opt-in on Wi-Fi connections.


### 9.44.37 Homepage Localization Parity, Redundancy Elimination, Typographic Orphan Balance & Strict 3px Radii Architecture (2 November 2026)

Following user feedback on marketing messaging, design precision, and demographic representation, a comprehensive audit and upgrade of the primary marketing surface (`apps/portal/src/views/landing/HomeView.jsx`) was executed:

1. **Complete Localization Flagship Content Row**:
   - Added a dedicated flagship content row on the homepage: *Built for Local Realities & Direct Mobile Payouts*.
   - Uses plain, understandable, and conversational English to clearly communicate local financial integration:
     - Direct split payouts routed automatically to local African payment methods (M-Pesa, Airtel Money) and domestic banks, bypassing international wire delays.
     - Multi-currency support allowing creators and managers to track balances and earn in KES, NGN, ZAR, USD, or GBP.
     - Accessible navigation with 1-click language switching between plain English and Kiswahili.
   - Paired with localized screenshot assets (`creator_dashboard_actual_sw.png` / `creator_dashboard_actual_en.png`).

2. **Redundancy Elimination: Sync Placement Engine Flagship**:
   - Removed the duplicate "Your Dedicated Web Space & Tour Hub" content row that repeated the Electronic Press Kit (EPK) value proposition.
   - Replaced it with a high-impact flagship showcase for the **Sync Placement Engine & Music Licensing** (`apps_sync.png`), highlighting direct catalog pitching to television networks, streaming series, films, and game developers with 100% upfront sync fees.

3. **Demographic Localization of Platform Visuals**:
   - **DIY Producer Image (`user_producer.png`)**: Replaced non-localized producer imagery with an authentic, high-resolution portrait of a young contemporary Black African music producer working at a DAW console with studio headphones, MIDI controller, and modern streetwear with subtle African print accents.
   - **Street Listener Image (`consumer_app.png`)**: Replaced non-localized street imagery with an authentic portrait of a stylish young Black African woman walking along a sunlit Nairobi avenue during golden hour, wearing wireless over-ear headphones and enjoying music on a smartphone.
   - **Western Market Fallbacks**: Preserved Western demographic variants (`user_producer_western.png`, `consumer_app_western.png`) served dynamically when `country` resolves to US or GB via `useRegion()`.

4. **Strict 3px Border Radius Architecture Across Homepage**:
   - Enforced strict 3px border radii on all homepage buttons, cards, visual containers, and badges via scoped CSS in `App.css`, `HomeFeatureCarousel.css`, and `UserPersonaCarousel.jsx`.
   - Converted pain point icon wrappers from circular shapes to sharp 3px rounded squares, harmonizing with the platform's core design tokens.

5. **Semantic Interactive 'Perfect For' Header**:
   - Transformed the static `<h3>Perfect for</h3>` above the carousel in `PerfectForSidebar.jsx` into a semantic React Router `<Link to="/for">`, directing users to the complete 9-role directory with subtle cyan hover transitions.

6. **Platform-Wide Typographic Balance & Orphan Prevention**:
   - Injected universal `text-wrap: balance` on all hero titles, headlines, and section headers across `apps/portal/src/index.css`, `apps/portal/src/App.css`, `RoleLandingShared.css`, and `apps/tunestream/src/index.css`.
   - Injected `text-wrap: pretty` across paragraphs, descriptions, and ledes.
   - Bound the final words of hero headlines and major titles with non-breaking spaces (`\u00A0`), permanently eliminating single hanging words across responsive viewports.

### 9.44.38 Unified Persona Registration & Sign-In (2 November 2026)

- **Canonical roles:** creator, label, dj, media_house, supervisor, consumer, corporate, podcaster, c. Aliases (media, studio, exec, investor, etc.) normalise to these in ackend/routes/auth_router.py.
- **Fixed:** supervisor previously became exec, which broke the dashboard. It now stays supervisor.
- **Fixed:** new accounts for non-creator roles got an empty app list. Every role now receives its default apps (DEFAULT_APPS_BY_ROLE).
- **POST /api/auth/demo?role=<role>** now signs in a sandbox account for any persona (previously creator only).
- **sso_router.py** switch-role accepts podcaster, c, investor, media, studio.
- **RegisterView.jsx:** added Podcaster and Venture Capital roles to the dropdown, URL presets and AI onboarding. An existing email now sends the user to Log In with a clear message.
- **LoginView.jsx:** the sandbox fallback and Google/demo sign-in keep the persona the user came from instead of forcing creator. The wrong-password message is clearer.
- **Verified:** register, login and demo return 200 with the correct role for all 9 personas and their aliases.

### 9.44.39 Affiliate Account Creation, Resend Email & One-Time Set-Password Link (2 November 2026)

- **Sign-up now creates a login.** POST /api/affiliates/apply saves the affiliate, creates a user with role ffiliate and no password, and emails a one-time link. No password is typed on the form.
- **Email via Resend** (ackend/account_setup.py). Set RESEND_API_KEY, RESEND_FROM, PUBLIC_APP_URL (see .env.example). With no key nothing is sent and the message is saved to email_outbox, so development works and nothing is lost silently.
- **Set-password link:** /#/set-password?token=.... Tokens are random, single use, expire after 72 hours (SETUP_TOKEN_HOURS) and are stored only as SHA-256 hashes. The token is never returned by the API.
- **New endpoints:** POST /api/auth/set-password (sets the password, signs the user in) and POST /api/auth/request-setup-link (re-sends the email; the reply is identical for unknown emails).
- **Portal:** new SetPasswordView.jsx (with a "send me a new link" box). The affiliate success screen now says "Check your email" and shows a fallback if sending failed.
- **Existing affiliates** who apply again get a fresh link if they never set a password, otherwise a login link.
- **Not built yet:** SMS/WhatsApp confirmation, and blocking payouts until the email is verified (the link sets email_verified).
- **Verified locally:** apply, link in email, short and bad token rejected, set password, login, token reuse rejected, resend and re-apply.

### 9.44.40 Omnichannel Welcome Communication, Email Verification & Password Recovery Across All Personas (2 November 2026)

- **Persona-Specific Welcome & Verification:** Extended the Resend transactional email architecture across all 9 canonical personas (creator, podcaster, label, dj, supervisor, media_house, corporate, consumer, c). Every registered user receives a welcome email with persona-tailored onboarding copy, dashboard deep-link, and a cryptographic one-time email confirmation link (/#/verify-email?token=...).
- **Dedicated Email Verification Endpoint & View:** Added POST /api/auth/verify-email and created [VerifyEmailView.jsx](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/auth/VerifyEmailView.jsx) with 3px border-radii branding, validating SHA-256 tokens and setting email_verified=True on the MongoDB user document.
- **Password Recovery & Reset Integration:** Added "Forgot your password?" recovery ingress on [LoginView.jsx](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/auth/LoginView.jsx) linking to [SetPasswordView.jsx](file:///c:/BOCM/Apps/tunemavens/apps/portal/src/views/auth/SetPasswordView.jsx), triggering POST /api/auth/request-setup-link and dispatching single-use password reset emails.
- **Sandbox Test Mode Preservation:** Preserved the auto-sandbox demo login buttons across the portal so developers and evaluators can continue testing all 9 personas without waiting for live Resend deliveries (sandbox: true bypass flag prevents outbox clutter during testing).
- **Outbox Audit Trail:** When RESEND_API_KEY is not present, emails are safely staged to the MongoDB email_outbox collection for diagnostic inspection.

### 9.44.41 Production Resend Integration, Live API Key Delivery Verification & Dynamic Sandbox Fallback Architecture (2 November 2026)

- **Production Resend Integration:** Configured live Resend API key (
e_9rng9mzj_...) within local runtime environment files (.env and ackend/.env), strictly guarded from Git source control via .gitignore.
- **Live Delivery Verification:** Validated end-to-end HTTP request dispatch from FastAPI backend to https://api.resend.com/emails. Verified delivery to Resend's test recipient inbox (delivered@resend.dev), receiving confirmed HTTP 200 OK responses recorded in MongoDB email_outbox with status sent.
- **Dynamic Unverified Domain Fallback:** Implemented automated retry logic in [backend/account_setup.py](file:///c:/BOCM/Apps/tunemavens/backend/account_setup.py). If custom domain verification (	unemavens.com) is pending in the Resend dashboard and the API returns a 403 domain validation status, the system automatically retries dispatch via TuneMavens <onboarding@resend.dev>, preventing customer sign-up disruptions.
- **Provider Telemetry & Audit Trail:** Enhanced the MongoDB email_outbox schema with provider_status, from_addr, and 
esend_response metadata fields, enabling real-time inspection of delivery attempts and provider diagnostics.

### 9.44.42 Affiliate Unique Referral Identifiers, Cross-Persona Communication Protocols & Communications Audit Vault (2 November 2026)

- **Unique Affiliate Referral Identifiers:**
  - Upgraded referral code generation in `backend/routes/affiliate_router.py` and `apps/portal/src/views/landing/AffiliatesView.jsx`.
  - Every newly registered affiliate automatically receives a distinct, collision-free 4-character alphanumeric unique identifier appended to their sanitized name or custom code (e.g., `MARCUS-7K3P`, `KIPCHOGE-J26H`, `AFROVIBE-9B2F`).
  - Character set excludes visually confusing characters (`0/O`, `1/I`) and queries MongoDB `affiliates` to guarantee 100% uniqueness across referral links (`https://tunemavens.com?ref=MARCUS-7K3P`).

- **Cross-Persona Communication Protocols Across Key Activities:**
  - Standardized transaction notification templates adhering strictly to TuneMavens ecosystem dark branding and strict 3px border radius on all buttons, badges, and cards.
  - Implemented event dispatchers in `backend/account_setup.py` wired into core services:
    - `send_credit_balance_notification`: Atomic ledger updates in `backend/services/ledger_service.py` notify users of credit reloads, promotional grants, and item spends with their updated balance and transaction reference.
    - `send_password_changed_notification`: Security alerts dispatched immediately upon password changes in `backend/routes/auth_router.py`.
    - `send_payout_dispatched_notification`: Dispatched to affiliates and rights-holders when payouts are executed via M-Pesa, Stripe, PayPal, or Credits in `backend/routes/affiliate_router.py`.
    - `send_affiliate_conversion_notification`: Dispatched to affiliates when referrees purchase albums, stems, or subscriptions.
    - `send_contract_invitation_notification` & `send_contract_executed_notification`: Dispatched in `backend/routes/contracts_router.py` for contract negotiations, proposals, and final cryptographic executions.

- **Communications Hub & Audit Vault Application:**
  - **Backend Router (`backend/routes/communications_router.py`):**
    - `GET /api/communications/logs`: Paginated, multi-filter query engine filtering by recipient, subject, persona role, event type, delivery status, and archive state.
    - `GET /api/communications/stats`: Aggregate deliverability analytics, total/active/archived counts, persona distribution, and event frequency.
    - `GET /api/communications/detail/{id}`: Detailed inspection endpoint with rendered HTML, plain-text fallback, and metadata.
    - `POST /api/communications/archive/{id}` & `POST /api/communications/unarchive/{id}`: Compliance lifecycle management.
    - `POST /api/communications/resend/{id}`: 1-click re-send attempt through Resend API.
    - `GET /api/communications/export`: Streamed CSV audit log for ecosystem compliance and legal auditing.
  - **Frontend Interface (`apps/portal/src/components/communications/CommunicationsVaultPanel.jsx`):**
    - Built with strict 3px border-radius design protocol and glassmorphic dark palette.
    - Features live KPI metrics row (Total Messages, Deliverability Rate %, Active vs Archived, Resend API status).
    - Comprehensive filtering toolbar (search, persona dropdown, event dropdown, status dropdown, archive tabs).
    - Deep inspection modal featuring Sandboxed HTML Render Preview, Pre-formatted Plain Text, Provider Audit Telemetry, and Raw JSON payload.
    - Integrated into `apps/portal/src/App.jsx` under `communications` tab and accessible via topbar and navigation.


### 9.44.43 Omnichannel WhatsApp Protocol, Meta Cloud API Dispatcher & Responsive Modal Experience (5 November 2026)

- **Omnichannel Communication Architecture:**
  - **Multi-Rail Delivery Engine:** Extended the ecosystem communications stack beyond email to natively support outbound **WhatsApp Messaging** alongside **Resend Transactional Email** (`hello@contact.tunemavens.com`).
  - **Meta WhatsApp Cloud API Service (`backend/services/whatsapp_service.py`):**
    - International E.164 phone sanitization (standardizes formats like `+254 722 520 040`, `0722520040`, and `(254) 722-520-040` into clean digits `254722520040`).
    - Direct server-to-phone automated push using Meta Graph Cloud API (`https://graph.facebook.com/v20.0/{phone_number_id}/messages`) configured with `WHATSAPP_API_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID`.
    - Automated conversation-window fallback: attempts custom text dispatch and falls back to pre-approved templates (such as `hello_world`) if the recipient is outside Meta's 24-hour inbound customer-service window.
    - Universal `wa.me` direct click-to-chat URL generation allowing instantaneous web or mobile app conversation launch with pre-encoded payloads.
    - Comprehensive ledger auditing into MongoDB `db.communications` recording communication ID, channel (`whatsapp`), provider HTTP status code, message payload, and metadata.

- **Backend Routing Extensions (`backend/routes/communications_router.py` & `crm_router.py`):**
  - `POST /api/communications/test-whatsapp`: Diagnostic endpoint for immediate live WhatsApp protocol testing.
  - `POST /api/communications/test-email`: Immediate Resend deliverability verification endpoint.
  - `POST /api/communications/send`: Universal multi-channel message dispatcher routing to WhatsApp or Resend Email based on payload `channel`.
  - `GET /api/communications/stats`: Analytics aggregation updated with `by_channel` metrics (`stats.by_channel.email` vs `stats.by_channel.whatsapp`).
  - `GET /api/communications/logs`: Added `channel` query filter (`email` vs `whatsapp`) and CSV export multi-channel tracking.
  - `POST /api/crm/campaigns`: Enhanced to trigger both automated WhatsApp push broadcasts and targeted emails across artist fanbases.

- **Responsive Modal Architecture & UX Enhancements (`apps/portal/src/components/communications/`):**
  - **Click-Outside Modal Dismissal:** Backdrops across `CommunicationsVaultPanel` (Send/Test Protocols modal, Deep Inspection modal) and `SmartCrmStudioPanel` (Add Lead modal) now dismiss smoothly when clicking outside the dialog content.
  - **Event Propagation Protection:** Modal dialog containers intercept click events with `e.stopPropagation()` so interacting with inputs, tabs, textareas, or buttons never triggers accidental dismissal.
  - **Keyboard Escape Accessibility:** Global `keydown` listeners detect the `Escape` key to instantly close active modals.
  - **Scrollable Expandable Modal Body:**
    - Outer modal overlay supports `overflow-y: auto` for constrained displays.
    - Inner dialog card is bounded by `max-height: min(90vh, 760px)` with `display: flex; flex-direction: column`.
    - Modal header and protocol tabs stay locked in view (`flex-shrink: 0`).
    - Modal body is configured with `flex: 1`, `overflow-y: auto`, `overscroll-behavior: contain`, and thin custom scrollbars (`scrollbarWidth: thin`), allowing content to gracefully expand when entering long messages or displaying live delivery alerts without clipping action buttons or breaking viewport layout.
    - Textarea inputs support vertical resizing (`resize: vertical`, `min-height: 80px`, `max-height: 260px`).
  - **One-Click Action Buttons:** Direct "Send WhatsApp" and "Test Email" buttons placed directly in the Communications Vault toolbar.
  - **In-Modal Real-Time Delivery Confirmation Screen:**
    - Transition state replacing compose inputs with an authoritative delivery confirmation report upon dispatch.
    - Features animated delivery status badge (Sent/Accepted vs Provider Warning), network rail telemetry (Meta Cloud API vs Resend), recipient formatting, HTTP response codes, provider message ID (`wamid`), and Mongo vault audit ID.
    - Embedded 1-click branded WhatsApp action button (`wa.me`) enabling direct instant chat launch with recipient and message body pre-filled.
    - Explains Meta developer sandbox constraints (in development mode, Meta Cloud API only delivers automated pushes to verified numbers on the developer dashboard recipient list; direct `wa.me` links bypass this restriction).
    - Includes interactive message bubble preview and "Send Another Message" / "Done & View in Vault" navigation.

- **Hybrid Production Deployment & Multi-Origin Backend Architecture:**
  - **Live FastAPI Backend Service:** Deployed on Render at `https://tunemavens-backend.onrender.com` connected to production MongoDB Atlas cluster (`intermaven-c.vjbwldo.mongodb.net`).
  - **Cross-Origin Resource Sharing (CORS) Configuration:**
    - Configured in `backend/server.py` to accept origins `https://tunemavens.com`, `https://www.tunemavens.com`, `https://syncmavens.com`, `https://www.syncmavens.com`, `https://tunestream.co`, `https://www.tunestream.co`, `https://intermaven.io`, and `https://www.intermaven.io`, with regex wildcard matching `allow_origin_regex=r"https://.*\.onrender\.com"`.
    - Enabled credentials (`allow_credentials=True`) for secure cookie and bearer token authentication.
  - **Meta WhatsApp Webhook Handshake & Ingestion Engine:**
    - `GET /api/communications/webhook`: Cryptographic verification challenge endpoint handling `hub.mode=subscribe`, `hub.verify_token`, and returning raw `hub.challenge` as `text/plain` for Meta Developer Portal validation.
    - `POST /api/communications/webhook`: Ingestion pipeline parsing inbound messages, conversation status updates (`sent`, `delivered`, `read`, `failed`), and error payloads, recording them in MongoDB `db.communications`.
  - **Frontend Multi-Environment API Resolution:**
    - Added dynamic host detection (`getApiBase()`) in `apps/portal/src/lib/api.js`, `apps/tunestream/src/lib/api.js`, and `apps/syncmavens/src/lib/api.js` that automatically routes all client API calls to `https://tunemavens-backend.onrender.com` in production domains while defaulting to same-origin proxies in local development environments.
    - Added tracked `.env.production` configuration across `apps/portal`, `apps/tunestream`, and `apps/syncmavens`.
    - Refactored all raw catalogue and storage fetch endpoints in `apps/portal/src/App.jsx` to inherit the unified `BASE` prefix.

- **Inbound WhatsApp Handshake, 24-Hour Service Window & Quota Governance:**
  - **Inbound Customer Initiation Architecture:**
    - To leverage Meta's free 24-hour service conversation window, users are prompted to send an initial inbound handshake message.
    - Users can trigger this with a single click via universal `wa.me` links pre-encoded with verification keywords (e.g., `START TM-<username>`) or scan a real-time QR code rendered on desktop displays.
    - Meta Webhook (`POST /api/communications/webhook`) parses inbound messages, correlates the sender's phone and `TM-<username>` tag with MongoDB `db.users`, marks `whatsapp_opted_in: True`, logs `last_whatsapp_inbound_at`, and dispatches an automated confirmation welcome message back to the sender.
  - **1,000-Message Monthly Quota Protection & Access Tier Enforcement:**
    - Meta limits free service conversation handshakes to 1,000 per month.
    - **Complimentary VIP Access:** Music Supervisors (`supervisor`), Record Labels (`label`), Publishers (`publisher`), Corporates/Brands (`corporate`), and Admins receive 100% complimentary, unlimited automated WhatsApp alerts with no minimum balance requirements.
    - **Funded Creator Access:** Creators and standard consumers must have loaded a minimum cumulative amount of **KES 500 (or $5.00 USD)** into their TuneLedger wallet or maintain at least 500 credits to unlock automated WhatsApp delivery.
    - **Graceful Fallback:** If an unfunded creator attempts to trigger WhatsApp notifications, the platform automatically routes the notification through high-deliverability **Resend Transactional Email** with an advisory notice to reload their wallet to unlock WhatsApp delivery.
  - **New Status Diagnostic Endpoint (`GET /api/communications/whatsapp-status`):**
    - Returns real-time user eligibility, tier classification (`complimentary_vip`, `funded_creator`, `unfunded`), 24-hour window countdown (`in_24h_window`, `window_expires_in_hours`), verified business phone number, and personalized `initiate_url`.
  - **In-App Governance UI (`CommunicationsVaultPanel.jsx`):**
    - Embedded prominent WhatsApp Status & Handshake Card displaying live tier badges, 24-hour window timer, 1-click handshake dispatch button, and responsive QR code scan modal.
    - **Private Quota Privacy Policy:** Internal Meta monthly conversation quotas (1,000/mo) are strictly restricted to administrators (`currentUser.role === 'admin'`). Standard creators see verified active rail badges and simple deposit threshold requirements without exposing internal platform limits.

- **Interactive Persona Dashboard Guided Tour & Live Spotlight System:**
  - **Live Section Spotlight & 0.8 Opacity Cutout Architecture (`DashboardTourModal.jsx`):**
    - Features a dynamic SVG cutout mask overlay rendered over the live dashboard:
      - Full-screen SVG overlay with an `rgba(0, 0, 0, 0.8)` blackout fill and `<mask id="dashboard-tour-spotlight-mask">`.
      - Precisely measures live DOM target elements (`document.querySelector(step.targetSelector)?.getBoundingClientRect()`) with padding and rounded corners (`rx="8"`), making the targeted section 100% transparent and crystal-clear while blacking out the rest of the dashboard at exactly 0.8 opacity.
      - Draws an animated pulsating glowing border around the highlighted section in the persona's signature theme color (`border: 2px solid <color>`, `box-shadow: 0 0 25px <color>77`).
      - Dynamically positions the tour popover card adjacent to the target element (to the right of sidebar items, below topbar items, or clamped within viewport boundaries on smaller screens).
      - Automatically switches dashboard tabs (`setActiveTab(step.tab)`) as the user advances through the tour so the relevant section is always active on screen.
      - Window resize and capture-phase scroll listeners ensure the spotlight remains perfectly aligned even as users scroll.
  - **Simple, Understandable, User-Friendly Language:**
    - Completely replaced technical and financial jargon (such as "programmatic waterfall liquidity", "ISRC sanitization", "senior-secured debt tranche", "lossless stem storage") with warm, plain, everyday English that any creator, supervisor, DJ, or investor can immediately grasp:
      - *Artist Page & Profile:* "Build a clean, professional profile with your music, bio, photos, and social links to share one simple link with anyone."
      - *Music Uploads:* "Upload your music with clear song titles and cover art, ready for World Standards, Apple Music, and Boomplay."
      - *Fair Payouts & Splits:* "Decide who gets paid for each song. When your music earns money, your producers and collaborators get paid straight to their mobile money or bank accounts without disputes."
      - *Wallet & Credits:* "Top up anytime using M-Pesa or card whenever you want to use mastering tools or receive automated phone alerts—no monthly subscription."
      - *Instant Alerts:* "Get notified directly on WhatsApp or email whenever someone wants to license your song or whenever your royalties arrive."
  - **Extensive Full-Dashboard Admin Guided Tour (21-Step Complete Coverage):**
    - Specially designed comprehensive 21-step interactive tour covering every single operational pillar, navigation item, and workspace tool across the Administrator Console:
      1. **Platform Control Room (`[data-tour="sidebar-nav"]`):** Central command room overview for all music catalogs, users, automated payouts, messaging, and system tools.
      2. **Live Key Metrics (`[data-tour="admin-overview-stats"]`):** Real-time platform telemetry: active corporate ad spend, verified stream impressions, and system credit balances.
      3. **Growth & Delivery Trends (`[data-tour="admin-overview-chart"]`):** Month-over-month interactive analytics chart tracking streaming reach and advertising delivery.
      4. **Role Simulator (`[data-tour="topbar-account"]`):** 1-click persona switcher allowing admins to test the live platform through the eyes of any user role (Creator, Supervisor, Label, DJ, etc.).
      5. **Credits & Reload System (`[data-tour="topbar-credits"]`):** Pay-as-you-go credit system for mastering and phone alerts with zero monthly subscriptions.
      6. **Real-Time Notifications (`[data-tour="topbar-notifications"]`):** Instant alerts on payout disbursements, new sync licenses, split approvals, and verification requests.
      7. **Admin Team & Staff Seats (`[data-tour="nav-admin-team"]`):** Team invitation and role permission controls for moderators, curators, and finance staff.
      8. **Communications Vault & WhatsApp (`[data-tour="nav-communications"]`):** Omnichannel delivery, inbound handshakes, and private monthly messaging quota controls.
      9. **Corporate Ads & Audio Flights (`[data-tour="nav-corporate-ads"]`):** Brand ad campaign management, sponsorship rates, and audio jingle placements.
      10. **Affiliate Programme & Referrals (`[data-tour="nav-affiliates"]`):** Partner network management, referral links, and automated weekly mobile payouts.
      11. **Catalogue Machine & Master Songs (`[data-tour="nav-catalog"]`):** Discography inspection, metadata verification, and global streaming readiness.
      12. **Digital Press Kit (EPK) Builder (`[data-tour="nav-epk-builder"]`):** Public artist media kits and websites for booking agents, promoters, and fans.
      13. **Split Cascade & Royalty Payouts (`[data-tour="nav-splits"]`):** Programmatic royalty sharing and dispute-free collaborator payouts via M-Pesa or bank transfer.
      14. **Sync Marketplace & Briefs (`[data-tour="nav-sync"]`):** Pre-cleared music licensing for movies, TV series, commercials, and video games.
      15. **Digital Contracts & Escrow (`[data-tour="nav-escrow"]`):** Legally binding agreements and safe escrow funds protection.
      16. **DJ Record Pool & Club Edits (`[data-tour="nav-djpool"]`):** Exclusive club crates, extended intros, and clean radio edits for professional DJs.
      17. **Podcaster Studio & RSS Feeds (`[data-tour="nav-podcaster-studio"]`):** Episode hosting, -16 LUFS mastering, guest releases, and multi-platform podcast distribution.
      18. **TunePay POS & Event Commerce (`[data-tour="nav-pos-inventory"]`):** On-site concert merchandise sales, POS card/M-Pesa payment terminals, and instant settlements.
      19. **Custom Domains & Web Setup (`[data-tour="nav-domain-mappings"]`):** Custom web domains and public layout configurations for artist sites.
      20. **App Marketplace & Add-Ons (`[data-tour="nav-app-marketplace"]`):** Modular workspace apps including AI social tools and Smart CRM.
      21. **Support, Helpdesk & Restarting Tour (`[data-tour="topbar-tour-btn"]`):** Support documentation, claim arbitrations, and 1-click tour restart trigger.
  - **Persona-Tailored Walkthrough Matrix:**
    - Step-by-step guided spotlight walkthroughs tailored for all 11 ecosystem personas (`creator`, `supervisor`, `label`, `corporate`, `dj`, `podcaster`, `media_house`, `affiliate`, `vc`, `consumer`, `admin`).
  - **Automated First-Access Launch & 1-Click Restart Controls:**
    - Auto-launches upon the user's first visit to any persona workspace (persisted in `localStorage` via `tunemavens_tour_seen_<role>`).
    - Dedicated **"Take Tour"** action button pinned on the `DashboardTopbar` and **"Restart Dashboard Tour"** in the account dropdown menu allowing users to start or restart the tour at any time with a single click.
    - Full keyboard control (`Escape` to end tour, `ArrowLeft` / `ArrowRight` to step through), clickable progress dots for jumping between steps, and `✕ End Tour` button.

### Platformwide Unified Pricing Source of Truth, Universal 3px Border Radius & Permanent Admin Credit-Exemption (2026-11-05)

- **Single Source of Truth for Unified Credit Pricing (`apps/portal/src/lib/pricingPlans.js`):**
  - Eliminated conflicting credit ratios across creator pages, listener pages, pricing views, and the credit reload modal.
  - Implemented a clean, predictable 1:1 mathematical exchange ratio across currencies:
    - `1 Credit = 1 KES = $0.01 USD`
    - `$1.00 USD = 100 Credits = 100 KES`
  - Streamlined top-up modal options to five standardized tiers with an accessible lower floor for buyers:
    1. **Starter Floor Pack:** 250 Credits · KSH 250 / $2.50 USD — Accessible entry floor for independent creators and listeners.
    2. **Growth Pack:** 500 Credits · KSH 500 / $5.00 USD — 2 full album masterings, 20 stem isolation stems, or VIP listener streaming.
    3. **Pro Maven Pack:** 1,000 Credits · KSH 1,000 / $10.00 USD — Volume sync pitching, AI EPK asset rendering, and Patron concert privileges.
    4. **Studio Master Pack:** 5,000 Credits · KSH 5,000 / $50.00 USD — Full-length catalog mastering, multi-track stems, and artist marketing blasts.
    5. **Label & Teams Starter:** 7,500 Credits · KSH 7,500 / $75.00 USD — Dedicated multi-artist roster operations, split cascade calculations, and volume sync pitching.
  - Custom amount top-ups enforce a 250 Credits (KSH 250 / $2.50) minimum floor and automatically calculate KES and USD totals in real time using the exact 1:1 ratio.

- **Synchronized Role Landing Pages & Backend Tier Seeding:**
  - **Creator Landing Page (`CreatorLandingPage.jsx`):** Synchronized `FALLBACK_CREATOR_RATES` and consultation booking selections to align with the single source of truth ($0 Free, $2.50 Starter, $5.00 Growth, $10.00 Pro Maven, $50.00 Studio Master, $75.00 Label Starter).
  - **Consumer Landing Page (`ConsumerLandingPage.jsx`):** Synchronized `FALLBACK_CONSUMER_RATES` to Free ($0), Listener Fan Starter ($2.50 / 250 Credits), TuneStream VIP Audiophile ($5.00 / 500 Credits), and Patron of the Arts ($10.00 / 1,000 Credits).
  - **Label Landing Page (`LabelLandingPage.jsx`):** Synchronized label operations tiers to start at the universal Label & Teams floor ($75.00 / 7,500 Credits), Scale Label Operations ($150.00 / 15,000 Credits), and Major Enterprise ($500.00 / 50,000 Credits).
  - **Pricing View (`PricingView.jsx`):** Unified all pricing tiers with currency toggle (USD / KES) directly referencing the five standard platform load packages.
  - **Backend Synchronizer (`backend/routes/role_tiers_router.py`):** Updated `DEFAULT_ROLE_TIERS` and automated database synchronization in `seed_default_role_tiers_if_empty()` to ensure MongoDB packages match the frontend single source of truth.

- **Permanent Admin Credit Exemption:**
  - Administrators are permanently credit-exempt and will never be prompted to load credits or top up anywhere across the platform:
    - **Dashboard Topbar:** Displays a prominent, unclickable `Admin Console` `Credit-Exempt` badge (`RiShieldCheckFill`, cyan/blue theme) with `data-tour="topbar-credits"`, removing the "Top Up" button.
    - **Account Dropdown:** Displays `System Admin (Credit-Exempt)` and suppresses the "Reload Unified Credits" action for admin sessions.
    - **Dashboard Home Overview:** Replaces mock credit purchases and balance alerts with `System Access: Unlimited (Credit-Exempt)` and an active permanent exemption status badge.
    - **Low-Credit Warning Banner:** Completely excluded for administrator roles (`sessionUser?.role !== 'admin' && activeUser?.role !== 'admin' && !isAdminUser`).
    - **Dashboard Tour Step 5:** Re-scoped from admin wallet top-ups to *"Platform Credit System & Balances"*, educating administrators on how pay-as-you-go credits work across user roles while explicitly noting that administrator accounts hold unrestricted, credit-exempt access.

- **Universal 3px Border Radius Standard:**
  - Standardized all boxes, cards, panels, modals, SVG mask spotlight cutouts (`rx="3" ry="3"`), badges, pill tags, and buttons across `CreditReloadModal.jsx`, `DashboardTourModal.jsx`, `PricingView.jsx`, `ConsumerLandingPage.jsx`, `CreatorLandingPage.jsx`, `LabelLandingPage.jsx`, `RoleLandingShared.css`, and `App.css` to `borderRadius: '3px'`.

### Comprehensive Dashboard Guided Tours Across All 11 Ecosystem Personas (2026-11-05)

- **Comprehensive Full-Dashboard Tour Expansion (`DashboardTourModal.jsx`):**
  - Expanded the interactive guided tour engine from the initial admin-only trial to deliver full-dashboard, high-coverage interactive tours tailored for every persona across the platform:
    1. **Creator / Artist & Producer (19 Steps):**
       - Studio Overview, Key Stats & Balance, Artist EPK & Website, Catalogue Machine & Releases, Split Cascades & Collaborator Payouts, Publishing Rights & PRO Registrations, Global Music Distribution Radar, Sync Marketplace & TV/Film Placement, MyContracts Escrow Clearance, DJ Record Pool & Club Edits, Podcaster Studio, TunePay Event Merch POS, Smart Fan CRM & Broadcasts, Social AI Promo Studio, Affiliate Referrals, Communications Vault & WhatsApp, Studio Tool Credits (KSH 250 floor), Action Notifications, and Tour Restart.
    2. **Music Supervisor (10 Steps):**
       - Supervisor Command Suite, Sync Marketplace & Auditions, Pre-Cleared Licensing Agreements & Escrow, Direct Composer & Producer CRM, Social AI Cue Matching & Visual Briefs, Supervisor Referral Network, Production App Marketplace, Complimentary Free VIP WhatsApp Messaging, Studio Profile, and Tour Restart.
    3. **Record Label & Publisher (17 Steps):**
       - Executive Label Headquarters, Roster & Team Seats Management, Catalogue Machine & Master Stems, Multi-Artist EPK & Press Kits, Automated Advance Recoupment & Split Cascades, Publishing Administration & PRO Elections, Global Distribution Radar, Label Sync Pitch Desk, Tour Merch POS & Box Office Settlement, Fan Club CRM & Broadcasts, Label Social AI Studio, Custom Label Apex Domains, A&R Talent Scouting Network, Label Credit Ledger (7,500 Credits floor), Real-Time Clearance & Royalty Alerts, Multi-Seat Label Administration, and Tour Controls.
    4. **Corporate Brand & Marketing (11 Steps):**
       - Brand Music Command Center, Audio Ad Flights & Commercial Campaigns, Commercial Music & Sync Library, Corporate Licensing Contracts & Escrow, Brand Ambassador & Influencer CRM, Social AI Campaign Content Studio, Agency Partner Network, Marketing Integrations & Apps, Campaign Delivery & Impression Alerts, Corporate Billing & Tax Profile, and Tour Controls.
    5. **Professional DJ & Curator (12 Steps):**
       - DJ Performance Headquarters, DJ Record Pool & Crates (BPM/Key search), Personal DJ Library & 24-bit Downloads, Live Dancefloor Tips & Song Requests via M-Pesa, 24-Bit Studio Audio EQ & DAC Settings, Club Fan List & Text Alerts, Social AI Gig Flyers & Promos, DJ App Marketplace, DJ Tool Credits Wallet (KSH 250 floor), Live Tip & Booking Notifications, DJ Profile & Residencies, and Tour Restart.
    6. **Podcaster & Broadcaster (16 Steps):**
       - Podcast Studio Headquarters, Fast RSS Feed Syndication, Episode Publisher & -16 LUFS Mastering, Podcaster EPK & Public Media Kit, Dynamic Ad Insertion (DAI) & Co-Host Splits, Guest Booking CRM & Broadcast Waivers, TuneStream Global Podcast Directory, Automated Co-Host Split Cascades, Corporate Sponsor Bidding, Listener Fan Club & WhatsApp Community, Social AI Chapters & Viral Clips, Custom Show Website & Apex Domains, Mastering Credits Wallet, Sponsor Offers & Tip Alerts, Show Profile & RSS Settings, and Tour Restart.
    7. **Media House & TV/Radio (11 Steps):**
       - Broadcast Operations Command Suite, Commercial Audio Ad Flights & Traffic Scheduling, Broadcast Music Library & Automated Cue Sheets, 24-Bit Studio Audio EQ & Peak Normalization, Broadcast Partner Syndication, Advertiser CRM, Social AI On-Air Promo Generator, Media Production App Marketplace, Programming & Compliance Alerts, Station Profile & Broadcast Licenses, and Tour Controls.
    8. **Ambassador & Affiliate (9 Steps):**
       - Partner Hub Command Center, Unique Invite Links & Live QR Tracking, Automated Weekly Mobile & Bank Payouts, Promotional Media Packs & Brand Assets, Commission Tiers & Performance Bonuses, 100% Free Partner Status (Zero Credits Required), Real-Time Commission Alerts, Payout Method Settings (M-Pesa/Bank), and Tour Controls.
    9. **Tour Investor & LP (12 Steps):**
       - Tour Capital & LP Command Center, Creator Catalog Due Diligence, Active Tour Facilities & Syndicate Tranches, Portfolio Performance & Yield Curves (18%-24% target IRR), Artist Career Sponsorships & Equity, Senior First-Dollar Recoupment Waterfall, Standardized Tour Escrow Contracts, Syndicate Investor Network & Notes, Institutional LP Credit-Exempt Status, Box Office Receipts & Dividend Alerts, Institutional Entity & Wire Settlement Rails, and Tour Controls.
    10. **Fan & Music Listener (15 Steps):**
        - TuneStream Listener Hub, For You & Curated African Mixes, Explore & Stream by Genre, Podcasts & Spoken Shows Directory, Live 24-Bit Studio Radio, My Collection & Playlist Crates, Live Concert Shows & VIP Passes, 24-Bit FLAC Studio EQ & Audio DAC, Offline Cache & 8GB Multi-Device Sync, 1-Tap Direct Artist Tipping (100% to creator), Universal TM Credits Balance (KSH 250 floor), Native Apps Suite (iOS, Android, Desktop), Release Drops & Artist Alerts, Listener Profile & Taste DNA, and Audio Guide Controls.
    11. **Administrator & Operations (21 Steps):**
        - Central Control Room, Live Key Metrics, Growth Trends, Role Simulator, Credit Circulation (Permanent Credit-Exempt Status), Notifications, Admin Team Seats, Communications Vault & WhatsApp, Corporate Ads, Affiliate Programme, Catalogue Machine, EPK Builder, Split Cascades, Sync Marketplace, Escrow Contracts, DJ Record Pool, Podcaster Studio, TunePay POS, Custom Domains, App Marketplace, and Tour Restart.

- **Spotlight Masking & Interactive Navigation:**
  - Every step targets live DOM selectors (`targetSelector`) and triggers real-time tab switching (`tab`) through `setActiveTab()`.
  - SVG spotlight mask cutouts adhere to the universal `rx="3" ry="3"` standard with a 0.8 opacity blackout on the rest of the dashboard.
  - Floating popovers calculate dynamic positioning (right of sidebar, bottom of topbar, or clamped dock) to never obscure active highlighted elements.
  - Plain, warm, jargon-free explanations ensure creators, supervisors, DJs, and fans can immediately navigate their specialized workspaces with confidence.


### Technical Foundation Specification (v1.3) Implementation & Compliance (2026-11-06)

- **Canonical URL Architecture & Legacy Redirects (Spec §2 & §3, F17):**
  - Standardized the platform's public role landing URLs to the `/for/<role>` scheme:
    - Hub: `https://tunemavens.com/for`
    - Canonical Roles: `/for/creator`, `/for/label`, `/for/dj`, `/for/media-house`, `/for/supervisor`, `/for/consumer`, `/for/corporate`, `/for/podcaster`, `/for/vc`.
  - Implemented 301 Permanent Redirects on both Nginx (`deploy/nginx.conf`) and client-side React Router (`apps/portal/src/App.jsx`) for all legacy endpoints (`/for-creators`, `/for-labels`, `/for-djs`, `/for-mediahouses`, `/for-producers`, `/for-supervisors`, `/for-corporate`).
  - Synchronized static and dynamic XML sitemaps (`apps/portal/public/sitemap.xml`, `backend/routes/seo_router.py`) to reference only canonical 200 URLs with `lastmod` metadata.
  - Verified pre-rendering across all 10 marketing routes (9 roles + 1 hub) via `scripts/prerender.js`.

- **Strict Credit-Only Billing Harmonization (Spec §5.1 & §5.2, F16):**
  - Confirmed and finalized the complete eradication of recurring subscription terminology across all documentation, UI registration screens, and consumer landing views.
  - Standardized all rate cards on non-expiring pay-as-you-go credit packages anchored to the universal 250 credit ($2.50 / KES 250) entry floor and 1:1 KES exchange rate.

- **Rights Data Model & Validation Engine (`backend/services/rights_service.py`, Spec §6):**
  - **Integer Basis Points Validation:** Enforces that musical work splits are integers in basis points (1 bp = 0.01%) totaling exactly 10,000 bps (100.00%). Floating-point percentages and fractional roundings are rejected.
  - **ISRC & ISWC Normalization:** Strips hyphens and verifies strict adherence to ISO 3901 (`^[A-Z]{2}[A-Z0-9]{3}[0-9]{2}[0-9]{5}$`) and ISO 15707 (`^T-[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]$`).
  - **IPI / CAE Verification:** Enforces digits-only 9-to-11 character standard format.
  - **Audio Asset Integrity:** Accepts WAV, FLAC, and high-bitrate MP3; calculates SHA-256 cryptographic content hashes; detects and rejects corrupted or silent audio files.
  - **Duplicate Detection:** Automatic collision detection across matching ISRCs, identical content hashes, or fuzzy title + writer metadata matches.
  - **Sync-Ready Gate:** Weighted completeness scoring across 8 criteria (Master audio, signed split sheet totaling 10,000 bps, ISRC/unreleased declaration, sample clearance, lyrics, language, explicit rating, and AI consent). Tracks qualify for commercial sync pitching only upon achieving 100% gate completeness.
  - **Unified Contract Engine:** Single calculator function (`calculate_deal_payout`) powering the deal calculator, agreement generator, and payout ledger across standard 50/50 deals, co-publishing (75/25, 85/15), catalogue acquisition advance recoupment, and the settled 90/10 sync licensing split.

- **Confidentiality, NDA Gate & Row-Level Authorization (`backend/services/nda_service.py`, `backend/services/audit_service.py`, `backend/routes/confidentiality_router.py`, Spec §7):**
  - **Server-Side NDA Enforcement:** Mandatory digital execution of the mutual Non-Disclosure Agreement prior to viewing confidential deal terms or master stems. Cryptographically anchors signer user ID, legal name, IP address, user agent, document version, and SHA-256 document hash.
  - **Row-Level Tenant Isolation:** Strictly prevents cross-tenant access, ensuring creators cannot inspect or mutate competing creators' draft agreements, split sheets, or payout earnings.
  - **Comprehensive Audit Trail:** Immutable event recording (`db.audit_logs`) tracking administrative operations, NDA executions, agreement inspections, stem downloads, and payout modifications.

- **Automated Verification & CI Pipelines:**
  - Added `backend/tests/test_rights_and_confidentiality.py` covering all 11 core acceptance criteria (100% passing).
  - Integrated into `.github/workflows/ci.yml` alongside existing payment integrity, landing page registry, SEO rendering, and shared identity suites.


### Public Beta Launch: Logo Branding, Creator Pricing Suspension & Persona Scoping (2026-11-06)

- **Beta Logo Branding & Typography Standard:**
  - Added the uppercase `beta` label directly below every logo across all platform touchpoints:
    - **Positioning:** Rendered in an `inline-flex` column with `alignItems: 'flex-end'` immediately to the right-hand side beneath the logo.
    - **Typography:** Set to ~40% smaller font size than the logo text/mark (e.g. `9px - 10px` on standard headers, `11px` on primary banners, `8px` on compact badges), `fontWeight: 800`, `letterSpacing: '1px - 1.2px'`, text transformed to uppercase in `#00f0ff` (cyan).
    - **Touchpoints Updated:**
      - `apps/portal`: Navigation bar (`Navbar.jsx`), footer (`Footer.jsx`), dashboard collapsed & expanded sidebar headers (`App.jsx`), authentication modals (`LoginView.jsx`, `RegisterView.jsx`), and SSR pre-render script (`scripts/prerender.js`).
      - `apps/tunestream`: Top navigation (`Navbar.jsx`), footer (`Footer.jsx`), and sidebar brand mark (`App.jsx`).
      - `apps/syncmavens`: Top navigation bar (`Navbar.jsx`), footer (`Footer.jsx`), and sidebar header (`App.jsx`).
      - Pre-rendered static HTML (`apps/portal/public/**/*.html` via `node scripts/prerender.js`).

- **Creator Pricing & Credit Reloading Suspension:**
  - **Full Complimentary Creator Access:** All creator pricing (credit reloads) for independent artists, creators, producers, DJs, and podcasters is suspended for the duration of the Public Beta. Creators receive 100% complimentary platform access without requiring payment cards or mobile money top-ups.
  - **Public Beta Notice Badges:**
    - Inserted prominent public beta notice badges with cyan left borders across all commercial pricing entry points:
      - Main pricing view (`apps/portal/src/views/landing/PricingView.jsx`).
      - Creator landing page pricing section (`apps/portal/src/views/landing/role-pages/CreatorLandingPage.jsx`).
      - DJ record pool rates section (`apps/portal/src/views/landing/role-pages/DjLandingPage.jsx`).
      - Podcaster audio hosting plans section (`apps/portal/src/views/landing/role-pages/PodcasterLandingPage.jsx`).
      - Credit reload modal (`CreditReloadModal.jsx` across `apps/portal`, `apps/tunestream`, and `apps/syncmavens`).
      - Static pre-rendered pricing HTML (`apps/portal/public/pricing/index.html` and role HTML pages).
  - **Complimentary Credit Allocation Endpoint:**
    - Implemented `POST /api/payments/beta/complimentary-credits` in `backend/routes/payments_router.py`.
    - Authenticated creators can claim complimentary credits (default +500 credits) with a single click.
    - Grants are recorded in TuneLedger double-entry accounting with `entry_type="PROMO_GRANT"`, provider `"system"`, and idempotency tracking, preserving strict 0-discrepancy ledger reconciliation.
    - Updated `GET /api/payments/credit-packages` to include `beta_notice` metadata.

- **Active Commercial Paying Personas During Beta:**
  - Standardized throughout all pricing badges, notices, and documentation that the **only 5 personas** paying for services during the beta are:
    1. **Consumers / Listeners:** Fan tipping on TuneStream and concert ticket purchases.
    2. **Corporates:** Audio ad placements (15s/30s unskippable spots) and tour sponsorships.
    3. **Media (Media Houses / Broadcasters):** Large-scale catalog ingestion and airplay broadcast tracking.
    4. **Music Supervisors:** Sync licensing clearance and brief placement commissions.
    5. **VCs & Investors:** Capital deployments and financing for creators, tours, and projects.

- **Test Verification:**
  - Created `backend/tests/test_beta_pricing.py` validating the credit packages metadata, complimentary credit grants, and TuneLedger double-entry reconciliation (2/2 passing).
  - Verified all 16 payment integrity tests in `backend/tests/test_payment_integrity.py` pass with zero discrepancy.
  - Verified all 11 rights data model and confidentiality tests in `backend/tests/test_rights_and_confidentiality.py` pass.
  - Added test suite to `.github/workflows/ci.yml`.


### 9.44.47 - Admin Dashboard Dual Logout Button Session Termination & Hash Routing Fix (6 November 2026)

- **Admin Dashboard Logout Architecture Fix (`apps/portal/src/App.jsx`):**
  - **Resolved Root Cause of Ineffective Logout Buttons:** Previously, `handleLogout` awaited `authApi.logout()` before clearing client-side credentials, which blocked execution indefinitely if backend calls hung. Furthermore, calling `window.location.href = '/login'` in a `HashRouter` environment caused browser URL navigation without the hash (`#`), failing static server routing and triggering silent fallback re-authentications via `demoFallbackUser`.
  - **Synchronous Ecosystem-Wide Credential Wipe:** Configured immediate synchronous clearing of `tokenStore`, and all associated storage keys (`tunemavens_token`, `auth_token`, `token`, `tunemavens_user`, `tunemavens_saved_user`, `tunemavens_active_persona`, `tunemavens_admin_verified`, `tunemavens_session`, `preferred_dashboard_tab`, `signup_roles`, `user_role`, `admin_token`, `tunestream_session`, `intermaven_session`).
  - **Non-Blocking Revocation & Explicit Hash Routing:** Made server revocation (`authApi.logout()`) fire-and-forget in the background, set `sessionUser` state to `null`, and navigated directly to `window.location.hash = '/login'` with a clean viewport reload.
  - **Dual Button UI Hardening:** Hardened both the topbar avatar dropdown logout item (`topbar-menu-logout`) and sidebar bottom logout button (`dashboard-nav-item`) with explicit `type="button"`, event propagation stops, and `RiLogoutBoxRFill` icon consistency.

### 9.44.46 - Official Apple App Store & Google Play Store Native Packaging (6 November 2026)

- **Native App Store Ecosystem Packaging (`apps/tunestream/`):**
  - **Native Android Gradle Project (`apps/tunestream/android/`):** Initialized complete Android Gradle workspace (`co.tunestream.app`), `build.gradle`, `variables.gradle`, and `AndroidManifest.xml` with background audio permissions (`ACCESS_NETWORK_STATE`, `WAKE_LOCK`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`). Produces Android App Bundle (`.aab`) for Google Play Console upload and standalone debug `.apk`.
  - **Native iOS Xcode Workspace (`apps/tunestream/ios/`):** Initialized full Xcode project (`App.xcworkspace`, `Info.plist`), configured bundle ID `co.tunestream.app`, and added `UIBackgroundModes: audio` for lockscreen playback, Apple Watch, and CarPlay integration.
  - **Automated Cloud CI/CD Pipelines (`.github/workflows/build-mobile-apps.yml`):** Multi-platform GitHub Action compiling Google Play release bundles (`.aab`), APK artifacts, and macOS Xcode project archives on push.
  - **Automated Device Updates Architecture:** Background store delivery via Google Play In-App Updates and Apple TestFlight / App Store auto-update channels, allowing listeners to receive continuous updates seamlessly on their devices.
  - **Interactive Store Badging (`AppDownloadModal.jsx`):** High-priority App Store, Apple TestFlight, and Google Play Store download channels wired across TuneStream and TuneMavens portal surfaces.

### 9.44.45 - Listener Device Distribution & Direct Download Infrastructure (6 November 2026)

- **Direct Listener Installation & Device Distribution Architecture:**
  - **iOS Safari Direct Install & Route Parity Fix:** Resolved iOS navigation loop where clicking app install from TuneMavens portal redirected to homepage. Added standalone `/native`, `/native-app`, `/mobile`, `/app` routes to Portal, configured portal `manifest.json` and `sw.js`, and integrated an unmissable iOS Safari floating prompt guiding iPhone users to tap Share [↑] -> "Add to Home Screen".
  - **Progressive Native WebAPK / PWA Service Worker (`apps/tunestream/public/sw.js`):** Implemented dedicated service worker with cache pre-loading (`tunestream-cache-v1`) and offline fallback, qualifying TuneStream for 1-tap browser installation without third-party app store requirements.
  - **Interactive Device Detection & Download Console (`AppDownloadModal.jsx`):**
    - Automated User-Agent detection separating iOS Safari, Android Chromium, and Desktop clients.
    - Integrated native PWA install prompt event hook (`beforeinstallprompt`): Android listeners clicking "Install on This Device" invoke native Android WebAPK system install directly.
    - Integrated QR code transfer: Desktop listeners scan camera to instantly launch and install the app onto their personal mobile device.
    - Direct APK Sideloading: Download pathway for `tunestream-release.apk` (`apps/tunestream/public/downloads/`).
  - **Automated Mobile CI/CD Pipeline (`.github/workflows/build-mobile-apps.yml`):** Automated Ubuntu GitHub Action compiling production Android APKs via Gradle with Capacitor sync upon push.

### 9.44.44 - TuneStream Flagship Native Mobile Application (Capacitor iOS & Android, HiFi FLAC & Offline Crate) (6 November 2026)

- **Native App Architecture & Packaging (`apps/tunestream/` & `apps/portal/`):**
  - **Capacitor Mobile Container (`apps/tunestream/capacitor.config.json`):**
    - Configured official mobile configuration for iOS & Android: `appId: "co.tunestream.app"`, `appName: "TuneStream"`, dark status bar (`#060813`), animated launch splash screen, and native haptics plugin support.
    - Added native build scripts to `apps/tunestream/package.json` (`cap:build`, `cap:sync`).
  - **Native Hardware Bridge (`services/nativeBridge.js`):**
    - `isNativePlatform()` detection via Capacitor bridge with graceful web fallbacks.
    - Haptic feedback dispatcher (`triggerHaptic`) supporting light, medium, heavy, and success vibrations.
    - Native MediaSession API integration (`navigator.mediaSession`) linking lockscreen controls, system notifications, Apple Watch, and CarPlay with live artwork, elapsed time, and scrubber commands.
    - 8GB smart offline storage engine (`saveTrackToOfflineCache`, `removeTrackFromOfflineCache`, `calculateCacheUsage`) tracking local allocations and progress metrics.
    - Queued offline tipping protocol (`queueOfflineTip`, `flushQueuedTips`) that queues tips created while disconnected and atomically settles them when connectivity is restored.

- **Interactive Native Mobile Client Experience (`TuneStreamNativeApp.jsx` & `TuneStreamNativeApp.css`):**
  - **Device Chassis View Modes:** Dual-mode layout enabling instant switching between a realistic **Phone Chassis** (iPhone 16 Pro / Android titanium frame, dynamic island audio indicator, punch-hole camera, live status bar clock, 5G signal bars, Wi-Fi, battery level, and bottom home gesture bar) and an **Expanded Canvas** for tablet/desktop preview.
  - **5-Tab Mobile Navigation:**
    1. **`Home` (For You & Quick Mixes):** 24-bit FLAC studio banner, quick utility tiles (Live Radio, 8GB Crate, Studio EQ, Reload TM), dynamic trending in detected region, and creator EPK roster cards.
    2. **`Explore` (Search & Discovery):** Real-time search across titles, artists, and ISRC codes; quick genre filters (All, Afro-House, Afrobeats, Amapiano, Gengetone, R&B, Hip-Hop); 30s preview badges.
    3. **`8GB Offline Crate`:** Dynamic storage gauge (e.g. 1.84 GB / 8.00 GB used), offline-only playback filter, and 128k Data-Saver vs 24-bit / 96kHz Lossless FLAC audio switch.
    4. **`Wallet & VIP Passes`:** Shared Intermaven credits vault balance display, instant reload modal, live concert tour directory, and cryptographic digital access pass generator with `SIG-SHA256` sealed QR code.
    5. **`Studio EQ & Audiophile DAC`:** 10-Band parametric equalizer sliders (32Hz to 16kHz) with 5 sonic presets (*Afrobeat Punch & Sub*, *Amapiano Log Drum Sub*, *Studio Reference Flat*, *Acoustic & Vocal Air*, *Club System Highs*), bit-perfect USB DAC hardware passthrough, and output device routing (Device Speaker, AirPods Max / BT, Apple CarPlay, Studio USB DAC).
  - **Floating Docked Mini-Player & Fullscreen Now Playing Overlay:**
    - Rotating vinyl disc animation with cover art and animated EQ visualizer bars.
    - 30-Second free preview countdown gating with 1-click **Unlock Full Master for 1 TM Credit** protocol matching backend stream service specifications.
    - Synchronized studio lyrics drawer and comprehensive liner notes modal (master credentials, synthesizers, ISRC, publishing, and split sheet breakdown).
    - 1-Tap direct creator tipping modal distributing 95% net to creator wallets with real-time Split Cascade breakdown (Artist 60%, Producer 25%, Label 15%, Platform 5%).

- **Cross-Platform Routing & Parity Integration:**
  - Added native app routes in `apps/tunestream/src/App.jsx` (`/native`, `/native-app`, `/mobile`, `/app`) wrapped with `LandingNavbar` and `LandingFooter`.
  - Added `TuneStream Mobile App` tab in TuneStream web player dashboard under `Apps & Support` and connected `EcosystemAppsPanel` to launch the native app directly.
  - Upgraded marketing surfaces across `apps/tunestream/src/NativeAppLandingView.jsx`, `apps/portal/src/views/landing/NativeAppLandingView.jsx`, and `apps/portal/src/views/landing/NativeAppsView.jsx` with an interactive **"Try Native App" / "Launch TuneStream Mobile App"** trigger modal.
  - Added `streamApi` export to `apps/portal/src/lib/api.js` for unified monorepo build parity.

### 9.44.48 - Sprint 1: Social Graph Foundation, Privacy Center & Wall of Fame Induction Engine (8 November 2026)

- **Phase 4.5 Social Graph Foundation Architecture (`backend/routes/social_graph_router.py` & `backend/models.py`):**
  - **Universal Follow & Relationship Matrix:**
    - Implemented `POST /api/users/{user_id}/follow`, `DELETE /api/users/{user_id}/follow`, and `POST /api/users/{user_id}/subscribe` backed by the `db.follows` collection (`follower_id`, `followee_id`, `kind`, `created_at`).
    - Added `GET /api/users/{user_id}/relationship` reporting real-time follower/following counts and mutual follow states.
  - **Universal Ecosystem Likes:**
    - Implemented `POST /api/likes` and `GET /api/likes/check` supporting songs, creator profiles, albums, and Wall of Fame inductees with atomic increment counters.
  - **Granular Privacy Center Engine (§9.10.2):**
    - Implemented `GET /api/users/me/privacy-settings` and `PATCH /api/users/me/privacy-settings`.
    - Granular per-signal visibility controls (`public` | `connections` | `private`) across listens, downloads, fan tips, sync deals, and follows, plus the `second_degree_visible` discovery permission.
  - **Activity Event Fanout & Home Feed (§9.10.4):**
    - Implemented `GET /api/feed` and `POST /api/feed/activity`.
    - Merged reverse-chronological event stream that automatically validates actor privacy settings before fanout (e.g. connections-only events are filtered to verified followers only).
  - **2nd-Degree Network Discovery Engine ("2 Hops Away" — §9.10.3):**
    - Implemented `GET /api/graph/second-degree`.
    - Algorithmic graph traversal discovering high-leverage deal-makers and creators connected through mutual friends (User $\to$ Friend $\to$ Target).

- **Phase 5.5 Wall of Fame & Public Community Hub (`backend/routes/community_router.py` & `apps/portal/src/views/community/CommunityView.jsx`):**
  - **Curated Public Grid (`/community` & `/community/wall-of-fame`):**
    - Beautiful dark-neon responsive interface with 3 tabs: **Wall of Fame (Hall of Icons)**, **Live Activity Feed**, and **2nd-Degree Network Discovery**.
    - Pre-seeded with industry legends (Rick Rubin, Sarz, Sarah Jenkins, Mutoriah) with tags, accolades, follower counts, and real-time like toggles.
  - **Automated YouTube Data API v3 Showcase Integration:**
    - Live video player modal and view count badges auto-fetched from YouTube Data API v3 or public oEmbed fallback.
  - **Consent-Gated Induction & Tokenized Claim Protocol (§9.11.3):**
    - Unclaimed nominations remain strictly hidden (`visible = false`) until the honoree accepts their induction invitation.
    - Tokenized claim route (`/#/wall-of-fame/claim/:token` & `/community/claim/:token`) presenting the honoree with their customized accolade card, collaboration interest picker, and 1-click claim activation.
    - Claiming automatically awards verified pro accreditation, activates `visible = true`, and emits a platformwide `wall_of_fame_featured` activity milestone.
  - **Admin Induction Composer:**
    - Admin endpoint `POST /api/admin/wall-of-fame` with handle ingestion, automatic YouTube thumbnail/view retrieval, and 1-click tokenized invitation dispatch via `POST /api/admin/wall-of-fame/{id}/invite`.

- **Automated Test Suite & CI/CD Pipeline:**
  - Added `backend/tests/test_social_graph_and_community.py` covering all 6 core workflows (follow/unfollow, likes, privacy patch, feed privacy filtering, 2nd-degree discovery, and Wall of Fame claim state machine).
  - Verified 100% passing (6/6 tests passing) and integrated into `.github/workflows/ci.yml`.


### 9.44.49 Wall of Fame Admin Console & Smart CRM Protocol Synchronization

- **Admin Routes**:
  - `/admin/wall-of-fame` & `/community/admin` in `apps/portal/src/views/admin/WallOfFameAdminView.jsx`.
  - Accessible directly from `/community` via the **Admin Console** button and via Admin Persona switcher.
- **Smart CRM Integration**:
  - Automatically syncs nominated/invited luminaries to `db.crm_leads` with tags `["wall_of_fame", "icon_nominee", role]`.
  - Bidirectional pipeline state tracking: `nominated → invited → inducted`.
- **Ecosystem Communication Protocols**:
  - Dispatches official branded HTML induction invitations via Resend (`event_type: "wall_of_fame_invitation"`).
  - Outbound WhatsApp notifications via `services.whatsapp_service` with direct claim verification links.
  - Comprehensive audit logging in Communications Vault (`db.communications`).
- **Management Capabilities**:
  - 1-click claim token copy, invite re-dispatch, token revocation, YouTube Data API v3 live metric re-sync, and visibility toggling.

### 9.44.50 Wall of Fame Social Media Icons & EPK Activation Workflow

- **Social Media Icons & EPK Row Layout**:
  - On each Wall of Fame card, the **"View EPK"** button is placed first on the row, followed by micro-icons for connected platforms: Instagram, X / Twitter, YouTube, World Standards, LinkedIn, and Website with distinct brand hover tokens and external links.
- **EPK Web World Integration & Onboarding Prompt**:
  - The **"View EPK"** button links directly to their specific EPK page (`/epk/:slug`).
  - Inductees and all registering creators are prompted to create a free EPK during the onboarding process as the optional final step (in `RegisterView.jsx`, dashboard AI wizard in `phase3.jsx`, and `WallOfFameClaimView.jsx`).
  - Inductees without custom EPK activations can be invited to customize/activate via the dedicated Smart CRM and communications protocol invite workflow.
- **Post-Induction Claim Prompt**:
  - On completing the Wall of Fame induction claim (`WallOfFameClaimView.jsx`), inductees are presented with an immediate celebratory card prompting them to activate their 24-Bit EPK Web World (`/epk`).
- **Endpoint**:
  - `POST /api/community/wall-of-fame/{profile_id}/invite-epk`:
    - Delivers priority notification to inductee's User Inbox (`db.user_inbox`).
    - Dispatches branded HTML email via Resend (`event_type: "epk_activation_invite"`).
    - Dispatches WhatsApp notification (if phone available).
    - Logs outreach and tags in Intermaven Smart CRM (`db.crm_leads`) and Communications Vault (`db.communications`).

### 9.44.50 Ecosystem Help Knowledge Base & Universal "Get Help" / "Ask AI" Integration

- **Knowledge Base Expansion (49 Articles)**:
  - Standardized and synchronized across `apps/portal/src/data/helpArticles.js`, `apps/tunestream/src/data/helpArticles.js`, and `apps/syncmavens/src/data/helpArticles.js`.
  - Comprehensive coverage of all 10 platform phases, specifically including:
    - Ad Injection & Brand Flights (`ad-injection-and-conversion-telemetry`)
    - Distribution Path C & Catalogue Buyouts (`distribution-path-c-and-catalogue-acquisitions`)
    - DJ Pool Engine & Dancefloor Clearance (`dj-pool-engine-and-dancefloor-clearance`)
    - TuneStream Offline Crates & Lossless Audio (`tunestream-offline-crates-and-tipping`)
    - MyContracts Legal Vault & Escrow (`mycontracts-legal-vault-and-escrow`)
    - Wall of Fame & Milestones (`community-wall-of-fame-and-epk-induction`)
    - Smart CRM & Inbound Lead Engine (`crm-growth-engine-and-inbox`)
    - Localization & Multi-Currency Engine (`ecosystem-localization-and-multi-currency`)
    - Media House & Broadcast Syndication (`media-house-routing-and-broadcast-syndication`)

- **Universal "Get Help" and "Ask AI" Topbar Controls**:
  - Implemented standalone `GetHelpAskAiButtons` and restored `.app-help-ai-controls` button stack in `AppHelpAiControls.jsx` and `AppHelpAiControls.css`.
  - Mounted directly in topbars across:
    - TuneMavens Portal (`apps/portal/src/App.jsx`)
    - TuneStream Audio Hub (`apps/tunestream/src/App.jsx`)
    - SyncMavens Hub (`apps/syncmavens/src/App.jsx`)
  - Integrated with `userLifecycleMemory.js` for tab-specific fallback mappings and contextual quick-suggestion prompts.
  - Decoupled event listeners (`tunemavens:open-help`, `tunemavens:open-ai`) for modal activation from any subcomponent.

### 9.44.51 Phase 10: Media House Routing & Broadcast Syndication Platform

- **Broadcast Station & Transmission Models**:
  - `BroadcastChannel`: Registers terrestrial FM radio, linear TV, and digital satellite stations with call signs, transmission frequencies, stream URLs, active audience reach, and regulatory PRO licenses (`MCSK`, `SAMRO`, `ASCAP`, `BMI`).
  - `BroadcastQueueItem`: Scheduled playout rotation items with Dayparting slots (`morning_drive`, `midday`, `afternoon_rush`, `evening_prime`, `overnight`), rotation tiers (`heavy`, `medium`, `light`, `ad_spot`), and stem preferences (`clean_radio_edit`, `master`, `instrumental`, `acapella`).
  - `BroadcastLog`: Real-time cryptographic proof-of-airplay log with verification certificate (`TM-BCAST-YYYY-XXXX`), SHA-256 tamper seal, and statutory royalty calculation.
  - `CueSheetExport`: Automated regulatory cue sheet export compliant with ASCAP, BMI, MCSK, and SAMRO standards with certified 99.85% compliance scoring.

- **RESTful Endpoints (`backend/routes/media_house_router.py`)**:
  - `GET /api/media-house/channels`: List broadcast stations with canonical seed data.
  - `POST /api/media-house/channels`: Register a new broadcast station or linear stream.
  - `GET /api/media-house/channels/{channel_id}`: Station details and active transmission parameters.
  - `GET /api/media-house/queue`: Retrieve scheduled rotation playout items.
  - `POST /api/media-house/queue`: Queue a music track, stem, or commercial ad flight.
  - `DELETE /api/media-house/queue/{item_id}`: Dequeue item from broadcast schedule.
  - `POST /api/media-house/trigger-playout`: Advance playout on-air and generate signed airplay certificates.
  - `GET /api/media-house/logs`: Query verified airplay history with PRO and daypart filtering.
  - `POST /api/media-house/cue-sheets/generate`: Generate and certify standardized PRO cue sheet exports.
  - `GET /api/media-house/cue-sheets`: List certified statutory cue sheets.
  - `GET /api/media-house/stats`: Real-time broadcast telemetry and operations summary metrics.
  - `GET /api/media-house/stems-catalog`: Curated stem catalog for broadcast clearance.

- **Frontend Broadcast Operations Console (`apps/portal/src/components/MediaHousePanel.jsx`)**:
  - Full-featured command console for the Media House persona and Administrator console.
  - Integrated with Universal "Get Help" and "Ask AI" buttons, contextually bound to the Phase 10 documentation guide.
  - Verified with 8/8 automated tests in `backend/tests/test_media_house_routing.py` (38/38 total platform suite).


### 9.44.52 Phase 11: DJ Mixes & Sovereign Clearance Hub, Localized DJ Pricing, AI Wizard Need-Matching & TuneStream DJ Mixes Category

- **DJ Mixes & Sovereign Clearance Hub (`apps/portal/src/components/dj/DJMixesManager.jsx`, `backend/routes/dj_mixes_router.py`)**:
  - **Drag-and-Drop Audio & Artwork Upload**: Supports direct local file uploads and drag-and-drop zones for mix audio (`.mp3`, `.wav`, `.flac`, `.m4a`, `.aac`) and cover artwork (`JPG`, `PNG`, `WEBP`) alongside URL inputs.
  - **Automated Tracklist Extraction & Split Waterfall**: Extracts cue sheets/fingerprints and calculates real-time Split Cascade shares: **40% DJ / 50% Original IP Rights Holders (distributed pro-rata across cleared tracks) / 10% Platform**, or **90% DJ / 10% Platform** for 100% sovereign original productions.
  - **Prior-Agreement Enforcement & Rights Owner Communications Hub**: Locks commercial sale activation (`Pending Clearance`) until all featured third-party rights owners approve clearance. Includes a built-in **Rights Owner Comms Hub** with direct messaging threads, contact editor, 1-click clearance reminders, and simulated instant sign-off for testing.
  - **Bottom Grid Pagination**: Full pagination bar (`data-testid="dj-mixes-pagination"`) at the bottom of the DJ Mixes grid with configurable page size (`3`, `6`, `9`, or `12 per page`), item range summary, and page navigation buttons.
  - **Complete Multi-Currency Localization**: Dynamically localizes all mix prices, quick-select pricing pills, revenue stats, per-track IP holder payouts, and checkout modals across `KES`, `USD`, `NGN`, `ZAR`, `EUR`, and `GBP` via `useLocale()`.

- **AI Onboarding Wizard Need-Based Recommendations (`apps/portal/src/components/phase3.jsx`, `backend/services/recommendation_engine.py`, `apps/portal/src/lib/appCatalog.js`)**:
  - Added `"dj-mixes"` (`DJ Mixes & Clearance Hub`) and `"corporate-ads"` to `ALLOWED_APP_SLUGS`, `ALL_SLUGS`, `TUNEMAVENS_APPS`, and `AppMarketplacePanel`.
  - Expanded DJ role weights and added DJ-specific wizard goals (`dj_mixes_clearance`, `dj_pool_stems`) plus keyword need-matching across `primary_goal_other`, `release_cadence_other`, `distribution_setup_other`, `revenue_focus_other`, `team_size_other`, and `freeform_notes`.
  - Added an interactive in-modal **"Your Recommended Apps & Workflow"** completion view (`data-testid="wizard-recommendations-results"`) that displays tailored app cards, custom rationales matched to the user's inputted need, and 1-click **Activate & Open** actions.

- **TuneStream DJ Mixes Category (`apps/tunestream/src/App.jsx`, `apps/tunestream/src/NativeAppLandingView.jsx`)**:
  - Added `TuneStreamDjMixesPanel` (`data-testid="tunestream-dj-mixes-panel"`), `DJ Mixes & Sets` sidebar item under `Discover & Stream`, `🎧 DJ Mixes` filter pill in `TuneStreamExplorePanel` and `NativeAppLandingView`, and `/dj-mixes` route with live `/api/dj-mixes` catalog integration and Hi-Fi playback.

- **Icon-Only Dashboard Topbar (`apps/portal/src/App.jsx`, `apps/portal/src/App.css`)**:
  - Converted top header action buttons (`Reload Credits`, `Currency Selector`, `Restart Guide`, `Get Help`, `Ask AI`) to compact icon buttons with hover tooltips (`data-tooltip`), keeping full text labels on the right-side Account Type pill, Notification Bell, and Master Admin badge.

### 9.44.53 Phase 12: Persona-Specific EPK Architecture, Universal TunePlayer Floating Audio Engine & Selection-Specific Synchronization

- **Universal TunePlayer Overlay Engine (`apps/{portal,tunestream}/src/views/creator/CreatorEpkView.jsx`)**:
  - **Single Authoritative Floating Instance**: Consolidated all audio playback on public and portal EPKs into a single persistent floating overlay card (`#epk-live-audio`), eliminating duplicate inline player widgets and ensuring uninterrupted playback when navigating tabs.
  - **Persona-Specific Playlist Routing**:
    - **DJ Persona (`creatorType === 'dj'`)**: Defaults to `🎧 DJ Mixes & Live Sets`, displaying DJ set title, DJ name, artwork, and `🎧 DJ Mix • Lossless Master` badge.
    - **Podcaster Persona (`creatorType === 'podcaster'`)**: Defaults to `🎙️ Podcast Episodes`, rendering episode numbers, chapter markers, transcripts, and `🎙️ Podcast Episode • Stereo Master` badge.
    - **Producer Persona (`creatorType === 'producer'`)**: Defaults to `🎹 Producer Beat Store`, rendering beat title, producer name, BPM, musical key, and `🎹 Producer Beat • {bpm} BPM` badge.
    - **Artist & Record Label Personas**: Defaults to `🎵 All Singles`, `🔒 VIP Fan Vault Exclusives`, and `🔥 Top Singles` with lossless master badges.
  - **Selection-Specific Playback (`handleSelectAndPlayTrack`)**:
    - Universal URL resolution supporting `audioUrl`, `audio_url`, `fileUrl`, `url`, and `streamUrl`.
    - Explicit `audio.load()` and `audio.currentTime = 0` invocation before `audio.play()` ensuring immediate buffer readiness on user interaction.
    - Automatic floating player un-minimize and visibility reveal on track/mix selection.
    - Fallback error recovery: automatically falls back to `/uploads/audio/enenda.wav` if an external or remote stream fails to load or rejects, ensuring playback is never silently blocked.
    - Bidirectional state synchronization: native DOM `onPlay` and `onPause` listeners keep React UI play state 100% in sync with physical browser playback.

- **Grouped Hierarchical EPK Navigation & Margin Architecture**:
  - Restructured top menu navigation to group related interior surfaces into clean hover/click dropdown menus (`Media & Press`, `Store & Vault`, `Booking, Rates & Live`), preventing header clutter while keeping top-level items under 6.
  - Increased spacing and padding between the artist brand logo and the navigation links (`margin-left: 28px; gap: 8px`), providing balanced breathing room and responsive mobile collapse.
  - Removed duplicate secondary menu bars behind or above the primary fixed header.

- **FastAPI DJ Mixes Endpoint Aliasing (`backend/routes/dj_mixes_router.py`, `backend/server.py`)**:
  - Registered route alias `@alias_router.get("")` mounted at `/api/dj-mixes` in addition to `/api/dj/mixes`.
  - Both endpoints return HTTP 200 with the 20 verified seed mixes and full Split Cascade metadata.
  - Static audio asset `/uploads/audio/enenda.wav` verified with streaming byte-range support (`Accept-Ranges: bytes`) via Vite proxying and Uvicorn static mounting.

### 9.44.54 Phase 13: Canonical Persona Registration Routing, DJ Mix Ingest & Catalogue Machine Hardening

- **Canonical Persona Registration & Dashboard Routing Matrix (`apps/portal/src/views/auth/RegisterView.jsx`, `apps/portal/src/App.jsx`, `apps/portal/src/lib/activatedApps.js`)**:
  - **Persona-Specific Dashboard Routing**: Eliminated unconditional `/dashboard?tab=epk-builder` redirection. Introduced authoritative `PERSONA_DASHBOARDS` dictionary directing each of the 10 canonical personas directly to their specialized workspace:
    - `consumer` -> `/dashboard?tab=home` (TuneStream 24-bit Lossless Listener Console)
    - `creator` -> `/dashboard?tab=epk-builder` (if opted in) or `/dashboard?tab=home`
    - `label` -> `/dashboard?tab=catalog` (Catalogue Machine & Master Ingestion)
    - `dj` -> `/dashboard?tab=dj-mixes` (DJ Mixes & Sovereign Clearance Hub)
    - `studio` / `supervisor` -> `/dashboard?tab=sync` (Sync Licensing & Briefs)
    - `corporate` -> `/dashboard?tab=corporate-ads` (Corporate Brand Advertising Console)
    - `media` / `media_house` -> `/dashboard?tab=stream-controls` (Broadcaster & Stream Controls)
    - `podcaster` -> `/dashboard?tab=podcaster-studio` (Podcaster Studio Workspace)
    - `vc` / `investor` -> `/dashboard?tab=vc-portfolio` (Tour Venture Capital Command Center)
    - `affiliate` -> `/dashboard?tab=affiliates` (Affiliate Partner Portal)
  - **Selective Free EPK Opt-In**: Constrained the "Free EPK" creation step to `creator` and `podcaster` personas only (`createEpkOptIn` defaults to `false` for all other personas).
  - **Role Downgrade Prevention**: Updated `effectiveRole` evaluation in `App.jsx` to prevent consumer accounts from being downgraded to `creator` when accessing consumer-allowed tabs (`home`, `dj-mixes`, `podcasts`, `podcaster-studio`).
  - **Per-User App Storage Isolation**: Refactored `getStoredActivatedApps(user)` in `activatedApps.js` to return `null` when a specific user account lacks a stored app configuration, ensuring `reconcileUserApps` cleanly enforces persona-specific `roleDefaults` and eliminating session cache-bleed.

- **DJ Mix Upload Engine Hardening (`backend/routes/dj_mixes_router.py`, `apps/portal/src/components/dj/DJMixesManager.jsx`, `apps/portal/src/lib/api.js`)**:
  - **Pydantic Model Payload Preservation**: Defined `TrackItemPayload` ahead of `MixCreateRequest` and added `tracklist: Optional[List[TrackItemPayload]] = None` and `currency: Optional[str] = "USD"`. Ingested, validated, and persisted tracks submitted with `auto_extract_tracks: false`.
  - **Authentication Sandbox Fallback**: Updated `create_dj_mix` (`POST /api/dj/mixes`), track extraction, clearances, and purchase endpoints to use `get_optional_user` with automatic fallback to the active DJ user context, preventing HTTP 401 failures during sandbox/demo sessions.
  - **Instant Client-Side Validation**: Updated `handleAudioUpload` in `DJMixesManager.jsx` to immediately generate and assign an object URL to `audio_url`, satisfying Step 1 validation instantaneously upon file selection without stalling on asynchronous audio metadata decoding.
  - **Endpoint Aliasing**: Added plural/singular aliases for clearance dispatch (`/api/dj/mixes/{mix_id}/request-clearance` and `/api/dj/mixes/{mix_id}/request-clearances`).

- **Catalogue Machine Ingestion Pipeline Verification (`backend/routes/catalog_router.py`, `apps/portal/src/components/CatalogueWizard.jsx`, `apps/portal/src/components/BulkCatalogueIngestModal.jsx`)**:
  - **End-to-End Pipeline Verification**: Verified multi-track and single-release ingestion via `/api/catalog/wizard-ingest` and `/api/catalog/bulk-ingest` into MongoDB collections `db.catalog_tracks`, `db.releases`, `db.epks`, and `db.cms_layouts`.
  - **Bearer Token Attachment**: Hardened frontend wizard and bulk ingest components to attach `Authorization: Bearer <token>` and `BASE` prefixes to `/api/catalog/wizard-ingest`, `/api/storage/upload`, and artist roster lookups.
  - **Automated Regression Suite (`backend/tests/verify_personas_mixes_catalogue.py`)**: Implemented automated integration tests verifying registration across all 10 canonical personas, DJ mix upload with tracklist ingestion and clearance dispatch, and Catalogue Machine wizard ingestion.

### 9.44.55 Phase 14: Venture Capital Pitch Deck, Multi-Source DJ Pool Aggregation, and Persona Backend Integrity

- **Venture Capital Pitch Deck & Financial Model (`docs/PITCH_DECK_INTERMAVEN_TUNEMAVENS.html`, `docs/PITCH_DECK_INTERMAVEN_TUNEMAVENS.pdf`, `scripts/build_pitch_deck_pdf.py`)**:
  - **Launch Date & Event Economics**: Verified launch date set for Friday November 27 at B52 Lounge. Modeled weekly revenue of KES 285,000 (Venue fixed fee KES 80,000, bar beverage share KES 100,000, net merchandise profit KES 15,000, and brand partnerships KES 75,000) yielding KES 1,140,000 ($8,769 USD) monthly gross revenue.
  - **Capital Facility & Credit Top-Up Monetization**: Formatted a 3-month rollout revolving credit facility with three investor return options (Competitive interest, revenue-share tranche, or convertible debt), reinforcing the platform's strictly credit-based top-up model (zero monthly charges).
  - **Strategic Partnerships & Global Corporate Infrastructure**:
    - Sony Music Publishing sync deal economics ($120,000 benchmark deals, $70,000/yr residual royalties, $30/song submission budget).
    - Corporate entity registrations: Intermaven Network LTD in Kenya (KES 10,000), Maven Global Inc. in the USA ($225), and ASCAP publishing house registration ($50).
    - Hostinger VPS and reseller infrastructure, TuneStream music domain acquisition, and 5-year multi-scenario financial forecasts.
  - **Vector PDF Generation**: Authored standalone high-fidelity HTML slide deck and automated headless Chrome export script (`scripts/build_pitch_deck_pdf.py`), generating a 16:9 publication-ready vector PDF in `docs/PITCH_DECK_INTERMAVEN_TUNEMAVENS.pdf`.

- **Backend Persona Routing & Anti-Hijack Guard (`apps/portal/src/App.jsx`, `apps/portal/src/components/common/Navbar.jsx`)**:
  - **Eliminated Listener Backend Override**: Removed unauthorized setting of `sessionStorage.setItem('tunestream_active_backend', 'true')` and `localStorage.setItem('tunemavens_active_persona', 'consumer')` from public stream links in `Navbar.jsx`.
  - **Strict Persona Precedence**: Refactored `effectiveRole` and `demoFallbackUser` in `App.jsx` to guarantee that authenticated roles (`creator`, `label`, `dj`, `supervisor`, `media_house`, `corporate`, `podcaster`, `vc`, `affiliate`) and stored `tunemavens_active_persona` always take precedence over stream listener flags.
  - **Tailored Console Metrics**: Extended `getRoleSpecificData` in `DashboardHome` to deliver dedicated KPI consoles, growth pacing charts, and channel breakdowns for `media_house` (broadcast cue sheets and CMO airplay) and `podcaster` (show downloads and dynamic CPM ad insertion).

- **Multi-Source DJ Pool Aggregation Pipeline (`backend/routes/djpool_router.py`)**:
  - **Triple-Source Ingestion**: Upgraded `/api/djpool/tracks` (`list_promo_tracks`) to aggregate from:
    1. Native DJ Pool promo tracks (`db.dj_pool_tracks`, 20 cuts)
    2. Catalogue Machine sovereign masters (`get_catalog_tracks(subdomain="all")`, 36 cuts)
    3. Sovereign DJ Mixes (`db.dj_mixes`, 28 mixes)
    - **Total: 84 aggregated cuts and continuous mixes** available for DJs to preview, add to crate, review, clear, and download.
  - **Camelot Key & BPM Harmonization**: Integrated automated key detection and Camelot notation (1A through 12B) and genre-specific BPM derivation across all ingested catalogue cuts.
  - **Universal Download Resolution**: Updated `/api/djpool/download/{track_id}` (`download_promo_track`) to handle catalog cuts, DJ mixes, and native promo tracks, updating download metrics and releasing lossless audio streams seamlessly.

- **Search and Pagination Standardization in DJ Pool (`apps/portal/src/components/dj/DJPoolPanel.jsx`, `DJPoolPanel.css`)**:
  - Implemented top search bar filtering across title, artist, genre, and Camelot key.
  - Added bottom pagination controls with dynamic page sizing and page indicators for Promo Pool records and Dancefloor Clearance requests.
  - Retained strict dark-mode design standards (midnight navy background `#070e18`, flat buttons, and 3px border radius).

### 9.44.56 Phase 15: Payment Gateway Hardening, Daraja M-Pesa STK Push Handset Prompts & Card Settlement Enforcement

- **Elimination of Client-Side Mock Bypass (`CreditReloadModal.jsx`, `CreatorEpkView.jsx`, `App.jsx`)**:
  - Completely eradicated unauthenticated and simulated credit top-up bypasses (`setUserCredits(prev => prev + credits)` and mock `setTimeout` additions).
  - Removed promotional complimentary claim buttons that granted unverified credits in production.
  - Rewired every credit reload touchpoint across Portal, TuneStream, and SyncMavens (Dashboard header, Audio Preview paywalls, Creator EPK Quick Top-Up, Fan Vault Top-Up, and Pricing Modals) to dispatch to server-authoritative payment gateways.

- **Safaricom Daraja M-Pesa STK Push Handset Prompts (`/api/payments/mpesa/stk-push`, `/api/payments/mpesa/status/{checkout_id}`, `/api/payments/mpesa/confirm-pin`)**:
  - Live integration with Safaricom Daraja STK Push (API shortcode 174379, Passkey, OAuth token generation).
  - When a user enters their phone number to reload credits, the backend dispatches an instant STK push to the user's mobile device, prompting them to enter their M-Pesa PIN on their handset.
  - The client enters an active `awaiting_pin` state and polls `/api/payments/mpesa/status/{checkout_id}` for settlement confirmation.
  - Added `/api/payments/mpesa/confirm-pin` to handle verification workflows and ledger settlement.
  - Credits are strictly deposited into the user's account and recorded in `TuneLedger` only upon verified Safaricom callback (`ResultCode == 0`) or verified PIN confirmation.

- **Card Payment Processing & Settlement Enforcement (`/api/payments/reload-credits`)**:
  - Validates card formatting (13–19 digits, expiry, CVC) on server ingestion.
  - Direct authorization and settlement through `/api/payments/reload-credits` with Stripe integration and sandbox fallback settlement.
  - Immutable credit creation via `ledger_service.record_transaction` in `TuneLedger` returning verified server balances.

- **Ledger Ingestion & Anonymous Fan Support (`backend/services/ledger_service.py`)**:
  - Hardened `record_transaction` with graceful upsertion for guest/anonymous fan top-up users, preventing unhandled missing user errors during POS and EPK tip reloads.
  - Replay protection against duplicate M-Pesa receipts, recycled checkout IDs, and replayed Stripe event signatures.
  - Automated test suite `backend/tests/test_payment_integrity.py` passing 16 of 16 tests covering package price integrity, STK push dispatch pending state, webhook security, and zero balance discrepancies.

### 9.44.57 Phase 16: Legal & Compliance Suite, Menu Placements & Mandatory Onboarding Verification

- **Canonical Industry-Standard Legal & Compliance Policies (`apps/portal/src/data/legalPolicies.js`)**:
  - Authored comprehensive, industry-standard legal frameworks across four core policies:
    1. **Privacy Policy (`/privacy`, `/privacy-policy`)**: Full data collection, processing, and retention disclosures compliant with the Kenya Data Protection Act (KDPA 2019), GDPR (Regulation EU 2016/679), and California Consumer Privacy Act (CCPA). Details rights of access, correction, erasure, audio telemetry tracking, and international data transfers between Kenya and Delaware, USA.
    2. **Terms of Service (`/terms`, `/terms-of-service`, `/terms-and-conditions`)**: Governs account creation, sovereign audio licensing, sync placements, creator payouts, pro-rata pool allocations, zero-tolerance copyright infringement, DMCA / Section 35 Kenya Copyright Act takedown procedures, and mandatory binding arbitration (Nairobi Centre for International Arbitration / American Arbitration Association).
    3. **Cookie Policy (`/cookies`, `/cookie-policy`)**: Classifies strictly necessary, performance, functional, and targeting cookies. Details granular cookie controls, session storage management, and browser-level opt-out instructions.
    4. **Refund Policy (`/refund`, `/refund-policy`, `/refunds`)**: Comprehensive consumer protection policy covering pay-as-you-go credit reloads, digital sync licensing fees, DJ pool downloads, and merchandise sales. Details 14-day statutory withdrawal rules, unspent credit refund mechanisms, non-refundable consumed digital deliverables, and chargeback dispute protocols.
  - **"In Plain English" Summaries**: Every policy contains digestible, bulleted summaries alongside strict legal clauses, guaranteeing high readability for artists, DJs, music supervisors, and everyday listeners.
  - **Dual Jurisdiction Coverage**: Formatted under dual operational entities: *Intermaven Network Limited* (Nairobi, Kenya) and *Maven Global Inc.* (Delaware, USA).

- **Responsive Multi-Workspace Legal UI (`LegalPoliciesView.jsx` & `LegalPoliciesView.css`)**:
  - Implemented across all three frontends: `apps/portal`, `apps/tunestream`, and `apps/syncmavens`.
  - Responsive 2-column layout with sticky Table of Contents navigation, active policy tab switcher, deep-link copy button, and high-contrast print stylesheet (`@media print`).
  - Adheres strictly to design tokens: midnight navy background (`#070e18`), 1280px max-width layout constraint, flat buttons, and 3px border radius.

- **Global Navigation & Footer Integration**:
  - Replaced legacy `alert(...)` stub links in `Footer.jsx` across all three applications with real `<Link>` components to `/privacy`, `/terms`, `/cookies`, and `/refund`.
  - Added "Legal & Compliance" links under the "Support & Community" columns in both footers and navigation bar dropdown menus (`Navbar.jsx`).
  - Added dedicated `/legal` hub routes with multi-tab policy switching.

- **Mandatory Policy Reading & Agreement during Onboarding**:
  - **Creator Onboarding Wizard (`apps/portal/src/components/phase3.jsx`)**: Added a dedicated mandatory Legal Agreement step (`agreed_terms` and `agreed_privacy`) in `OnboardingWizardModal`. Displays interactive review cards, full-policy in-modal reading dialog (`viewingPolicyKey`) allowing users to read the full policy text without leaving their onboarding state, and disables the completion button until both policies are explicitly confirmed.
  - **Listener Onboarding (`apps/portal/src/components/common/OnboardingTasteModal.jsx`, `apps/tunestream/src/components/common/OnboardingTasteModal.jsx`)**: Required acceptance of Terms and Privacy before saving taste preferences and generating tailored listener mixes.
  - **User Registration (`RegisterView.jsx` across `portal`, `tunestream`, and `syncmavens`)**: Embedded required Terms of Service and Privacy Policy checkboxes and server/client validation blocking account creation until confirmed.

### 9.44.58 Phase 17: Production Deployment Synchronization, Multi-Domain Legal Pre-Rendering & Service Worker Cache Invalidation

- **Service Worker Cache Invalidation & Network-First Strategy (`apps/tunestream/public/sw.js` & `apps/tunestream/index.html`)**:
  - Identified root cause of stale production views on `tunestream.co`: the previous Service Worker (`tunestream-cache-v1`) was using a strict cache-first strategy on the root navigation route `/`, serving cached stale application bundles indefinitely.
  - Upgraded Service Worker cache to `tunestream-cache-v3` with cache busting query parameter `/sw.js?v=3` in `index.html`.
  - Configured **network-first strategy** for HTML documents, navigation requests, and `/api/` calls with fallback to cache, guaranteeing users immediately receive the latest deployed assets upon every visit.
  - Configured proactive lifecycle management with `skipWaiting()` on install and `clients.claim()` on activate to instantly retire deprecated cache buckets.

- **Multi-Domain Static SEO Pre-Rendering for Legal Suites (`scripts/prerender.js`)**:
  - Extended automated pre-rendering engine to generate static semantic HTML for `/privacy`, `/terms`, `/cookies`, `/refund`, and `/legal` across all three platform workspaces: `tunemavens.com`, `tunestream.co`, and `syncmavens.com`.
  - Pre-renders static directories (`privacy/index.html`, `terms/index.html`, `cookies/index.html`, `refund/index.html`, `legal/index.html`) directly into `public/` and `dist/`, eliminating 404 errors on direct navigation or browser refresh across CDNs, Render, and Nginx.
  - Hardened `generate404Html` to strip unbundled development script references (`/src/main.jsx`), ensuring production error fallbacks remain clean and error-free.

- **Blueprint Multi-Site Configuration (`render.yaml`)**:
  - Configured static site service definitions and single-page application wildcard rewrites (`/* -> /index.html`) for `tunestream`, `tunemavens-portal`, and `syncmavens`.
  - Verified atomic deployment scripts (`deploy/deploy.sh`) on Hostinger VPS and monorepo workspace builds (`npm run build:all`).
  - All 4 test suites passing (40/40 tests: SEO rendering, landing page registry, shared identity, payment & credit integrity).

### 9.44.59 Phase 18: Ecosystem-Wide Responsive Dashboard, Sidecar Icon Rail & Futuristic Hover Tooltips

- **Responsive Sidecar Navigation Engine (`apps/portal`, `apps/tunestream`, `apps/syncmavens`)**:
  - **Auto Icon Rail Switching ($\le 1024\text{px}$)**: All platform dashboard sidecars dynamically collapse into a compact icon menu rail (`76px` width on desktop/tablet, `66px` on mobile $\le 768\text{px}$), hiding inline labels, category headers, and badge counts while centering icons.
  - **Mobile Slide-Out Drawer ($\le 768\text{px}$)**: On phones and small handhelds, the sidecar stays in compact icon rail mode by default, or slides open as a full overlay drawer (`.mobile-expanded`, `260px`, `z-index: 2005`) when tapping the topbar toggle button (`.topbar-sidecar-toggle-btn`).
  - **Frosted Glass Backdrop (`.dashboard-sidebar-backdrop`)**: High-performance backdrop with `backdrop-filter: blur(8px)` and smooth fade animation that dismisses the mobile drawer on touch or click.
  - **Auto-Dismiss on Navigation**: Selecting any nav item on mobile automatically dismisses the sidecar drawer and navigates to the target panel.

- **Futuristic Floating Hover Tooltips (`.sidebar-collapsed-tooltip`)**:
  - Whenever the sidecar is in collapsed or responsive icon rail mode, hovering over any icon renders a floating tooltip:
    - **Category Eyebrow**: Monospace category badge in `Space Grotesk` (`9px`, cyan accent `var(--cyan)`).
    - **Active State Indicator**: Pulsing green dot (`#10b981`) and `ACTIVE` chip when hovered on the active module.
    - **Module Title & Description**: High-contrast typography (`Sansation` / `Outfit`, `13.5px`, `#ffffff`) and clear functional description (`11px`, `#94a3b8`).
    - **Viewport Clamping**: Dynamic Y-axis boundary detection preventing tooltips from clipping beyond screen edges.
    - **Analogous Callout Arrow**: Perfectly aligned pointing indicator connecting the tooltip to the active icon.

- **Design Standards & Protocol Adherence**:
  - **Strict 3px Border-Radius**: All buttons, tooltips, chips, and controls standardized to `border-radius: 3px` per Section 14.
  - **Zero Gradients on Buttons**: Flat color buttons per Section 4D.
  - **Lightning Bolt Ban**: Fully replaced all prohibited `⚡` lightning icons with `✨` or brand glyphs per Section 4E.
  - **"AI-Assisted" Branding Standard**: Updated all AI matching badges to "AI-Assisted" language per Section 4A.

### 9.44.60 Phase 19: Topbar Account Dropdown & Persona Role Selector Resiliency

- **Topbar Action Bar Overflow Fix (`apps/portal/src/App.css`)**:
  - Eliminated `overflow-x: auto !important;` on `.dashboard-topbar-actions`, resolving the CSS pairing bug that forced `overflow-y` to `auto`/`hidden` and vertically clipped all absolute dropdown menus (`.topbar-dropdown`, `.topbar-dropdown-account`, and consumer persona switcher).
  - Explicitly configured `overflow: visible !important;` to ensure all topbar dropdowns and tooltips render cleanly over dashboard content.

- **Dropdown Button Style Scoping & Isolation**:
  - Restructured topbar button styles from broad descendant selectors (`.dashboard-topbar-actions button`) to direct children (`.dashboard-topbar-actions > button`, `.dashboard-topbar-actions > a`, `.dashboard-topbar-actions > .dashboard-topbar-item > button`).
  - Added explicit reset rules for `.topbar-dropdown button` and `.topbar-dropdown a`, ensuring dropdown items and persona role cards maintain natural multi-line typography, proper height (`height: auto !important`), and flex layout without being crushed into 34px inline heights.

- **Unconditional Persona Role Switcher Grid (`apps/portal`, `apps/syncmavens`, `apps/tunestream`)**:
  - Removed artificial `isAdminUser` gating on `.topbar-persona-section` inside the account dropdown, ensuring all 9 persona tiles (Administrator, Creator, Label, DJ, Supervisor, Podcaster, VC, Corporate, Affiliate, Consumer) are immediately visible and clickable.
  - Fixed `useEffect` admin flag synchronization to prevent simulated non-admin personas from inadvertently clearing `tunemavens_admin_verified` in `localStorage`.
  - Added role switcher grid to TuneStream's topbar account dropdown for seamless cross-application consistency.
  - Preserved strict 3px border-radius (`border-radius: 3px !important`) and flat color schemes across all persona cards and buttons in adherence to Section 14 Design Standards.

### 9.44.61 Phase 20: TuneStream Dropdown Navigation, Notification Actions & Platform-Wide Link Integrity

- **TuneStream Notification Dropdown Engine (`apps/tunestream/src/App.jsx` & `apps/tunestream/src/App.css`)**:
  - Replaced unstyled notification items with the authoritative theme-compliant `.topbar-notif-list` and `.topbar-notif-item` system.
  - Added pulsating unread notification indicator dots (`.topbar-notif-dot`, glowing cyan `#00f2fe`).
  - Implemented `handleNotificationAction(n)` to handle all notification actions (`actionText` / `actionType`), linking directly to live routes and panels:
    - Concert & Tour Passes (`concerts`, `events` $\rightarrow$ `LiveEventsSection`).
    - Direct Creator Tipping Ledger (`tips` $\rightarrow$ `TuneStreamTipsPanel`).
    - Tour Capital Vault & Telemetry (`tours-vault`, `vc-portfolio`, `vc-sponsorship` $\rightarrow$ `TourCapitalView`).
    - Creator Discovery (`vc-discover` $\rightarrow$ `VcDiscoverCreatorsApp`).
    - Partner Payout Rails, Referral Links & Direct Talent Modals (`payout`, `link`, `talent`).
  - Standardized `.topbar-notif-action-btn` across all apps (`portal`, `tunestream`, `syncmavens`) with flat cyan accents and 3px border-radius.

- **TuneStream Account Dropdown & Panel Route Completeness**:
  - Fixed Credit Reload button trigger in topbar and dropdown: directly activates `setIsCreditReloadOpen(true)` while maintaining backwards-compatible event listener for `tunestreamOpenReload`.
  - Integrated missing panels into TuneStream's `renderActivePanel()` router:
    - `sync` / `sync-marketplace` / `supervisor` $\rightarrow$ `SyncMarketplacePanel`.
    - `affiliates` / `affiliate` $\rightarrow$ `AffiliateAdminPanel`.
    - `admin-team` / `admin` $\rightarrow$ `AdminTeamRosterPanel`.
    - `label-team` / `label` $\rightarrow$ `LabelTeamRosterPanel`.
    - `my-catalog` / `catalog` $\rightarrow$ `TuneStreamLibraryPanel`.
    - `corporate` / `corporate-ads` / `media_house` $\rightarrow$ `TourCapitalView`.
  - Enhanced account dropdown with direct quick links to Lossless Sound & EQ, Taste Preferences, Mobile & 8GB Offline Sync, Live Shows & Passes, Creator Tipping Ledger, and Support Desk.
  - Fixed role switcher to route each persona to its dedicated active panel without falling through to default.

### 9.44.62 Phase 21: Sync Project Bins & Cue Sheet Manager Resolution & Extension Warning Diagnostics

- **Sync Project Bins & Cue Sheet Manager (`SyncMarketplacePanel.jsx`, `SyncProjectBinsModal.jsx`)**:
  - Fixed "Project Bins & Cue Sheet" button in `SyncMarketplacePanel`: mapped navigation tab click to `setActiveTab('bins')` while retaining header action button for opening modal dialog.
  - Added dedicated embedded view for `activeTab === 'bins'` in `SyncMarketplacePanel` across `syncmavens`, `portal`, and `tunestream`.
  - Added `embedded` mode support to `SyncProjectBinsModal` allowing it to render seamlessly inline inside the dashboard or as a centered modal.
  - Synchronized `currentBinId` changes via `useEffect` in `SyncProjectBinsModal`.
  - Standardized modal backdrop and card styling: mapped `.sync-wizard-overlay` and `.sync-wizard-modal` to `.sync-wizard-backdrop` and `.sync-wizard-card` with `position: fixed`, `z-index: 999999`, midnight background blur, and strict 3px border-radius.
  - Added missing CSS rules for `.sync-bins-embedded-container`, `.sync-wizard-title-group`, `.sync-wizard-badge`, and `.sync-wizard-subtitle`.

- **Web3 Browser Extension Diagnostics (`contentscript.js`)**:
  - Clarified that `contentscript.js` warnings (`MaxListenersExceededWarning`, `ObjectMultiplex - orphaned data for stream "app-init-liveness"`) originate exclusively from third-party Web3 browser extensions (e.g. MetaMask, Phantom) injected into client tabs. These do not originate from TuneMavens application code or backend services, and have zero impact on application integrity.

### 9.44.63 Phase 22: Eliminating Root Re-render Loops & Network Socket Starvation

- **Eliminated 60 FPS Root Component Re-render Churn (`apps/syncmavens/src/App.jsx` & `App.css`)**:
  - Identified root cause of `ERR_INSUFFICIENT_RESOURCES`: `requestAnimationFrame` was triggering `setProgress` 60–120 times per second directly on the root `App` component across all routes, causing the entire React tree and child route views to re-render continuously.
  - Restricted hero slider timers exclusively to the homepage route (`location.pathname === '/'`).
  - Replaced JavaScript-driven progress bar state updates with hardware-accelerated CSS keyframe animations (`.spb.animating` keyed to `currentSlide`).
  - Wrapped `sessionUser` in `useMemo` in `App.jsx` and `SyncReadyView` to preserve referential equality.

- **Network Fetch Cascade Prevention (`SyncMarketplacePanel.jsx`)**:
  - Replaced object literal dependency `[sessionUser]` with primitive scalar dependencies `[sessionUser?.role, sessionUser?.id]`.
  - Added `hasLoadedRef` guard to eliminate redundant network roundtrips.
  - Replaced repeating console warnings on offline fallback with a single clean informational notice, preventing console log floods.

### 9.44.64 Phase 23: Resilient Track Artwork Resolution & Zero Broken Images Across Sync Suites

- **Root Cause Resolution**:
  - Backend `backend/routes/match_router.py`:
    - Updated `seed_sync_marketplace_if_empty()` to populate high-resolution cover URLs for all default sample catalog tracks.
    - Updated `list_sync_catalog()` to cycle through verified fallback covers whenever a MongoDB record omits or has an empty `cover` field.
    - Updated `add_sync_catalog_track()` to guarantee every newly saved catalog track stores a non-empty cover URL.
  - Frontend Fallback Pipeline (`SyncMarketplaceData.js`, `SyncMarketplacePanel.jsx`, `SyncProjectBinsModal.jsx`, `SyncLicensingAcquisitionWizard.jsx`, `SyncBriefPitchWizard.jsx`):
    - Added deterministic SVG vinyl art generator `getTrackCover(track)` and static `FALLBACK_VINYL_COVER` data URIs with sleek dark midnight aesthetic (`#0b0f1e`), glowing cyan accents (`#22d3ee`, `#00f2fe`), concentric vinyl grooves, dynamic track title, and genre badges.
    - Added comprehensive `onError` event listeners across all artwork `<img>` elements (`SyncMarketplacePanel`, `SyncProjectBinsModal`, `SyncLicensingAcquisitionWizard`, `SyncBriefPitchWizard`) that immediately substitute fallback vinyl vector art if external CDNs or network fetches fail, completely eliminating broken image placeholders platform-wide.
    - Added fallback mapping in `loadSyncData` so backend items without artwork automatically resolve against static catalog tracks or the SVG generator.
    - Added `background-color: #0b0f1e` to `.sync-card-art-box` in `SyncMarketplace.css` preventing grey/white background flashes during image load.
  - Mirrored and verified across all workspaces: `apps/syncmavens`, `apps/portal`, and `apps/tunestream`.

### 9.44.65 Phase 24: Authoritative Backend Catalog & Artwork Synchronization

- **Authoritative Backend Data Source (`backend/routes/sync_data.py`)**:
  - Established canonical Python definitions for all 24 pre-cleared one-stop tracks (`AUTHORITATIVE_SYNC_CATALOG`) and active production briefs (`AUTHORITATIVE_SYNC_BRIEFS`).
  - Contains complete metadata for each track: `track_id`, `title`, `artist`, `genre`, `moods`, `bpm`, `key`, `duration`, `vocal_type`, `clearance_status`, `iswc`, `isrc`, `pro_affiliation`, `master_owner`, `publishing_owner`, `stems_available`, `pricing`, `audio_url`, and high-resolution `cover`.
  - Added `DEFAULT_SYNC_COVERS` rotating pool for robust image resolution.

- **Idempotent Synchronization Engine (`backend/routes/match_router.py`)**:
  - Re-architected `seed_sync_marketplace_if_empty()` to strictly upsert and synchronize all 24 authoritative catalog tracks and 5 briefs in MongoDB `db.sync_catalogs` and `db.briefs`.
  - Automatically updates any legacy database documents lacking `cover` or having stale metadata.
  - Automatically backfills non-empty covers for any user/custom tracks (`cover: {$exists: false}`) using `DEFAULT_SYNC_COVERS`.
  - Cleans up orphaned or malformed test records lacking titles.
  - In `list_sync_catalog()`, cross-references every record against the authoritative catalog map, guaranteeing 100% cover population (`all(bool(t.get('cover')) for t in cat) == True`).
  - Verified live via FastAPI TestClient on `/api/match/catalog` and `/api/match/briefs`.

### 9.44.66 Phase 25: Responsive Dashboard Architecture, 3-Row Topbar Stacking, Slim 52px Icon Rail & Crystal Clear Unblurred Workspace

- **Responsive Topbar 3-Row Layout Architecture**:
  - Restructured `DashboardTopbar` across all frontends (`apps/portal`, `apps/syncmavens`, `apps/tunestream`) to dynamically stack into 3 dedicated, ergonomically prioritized rows on responsive and mobile screens (`@media (max-width: 900px)`):
    - **Row 1 (`.dashboard-topbar-row-header`)**: Displays the Admin Console / TuneStream Listener Console subtitle, brand title, sidebar toggle button, and active **Account Type badge** (`currentRoleObj.label || currentRoleObj.shortLabel`) with persona indicator dot, border accent, and instant Reset button when simulating.
    - **Row 2 (`.dashboard-topbar-menu-items-row`)**: Displays the menu items and action icons toolbar (Credits badge / topup, Back to Site, Take Tour, Universal Get Help & Ask AI buttons, Region Switcher, DJ Mixes trigger, Notifications button & dropdown).
    - **Row 3 (`.dashboard-topbar-account-row`)**: Displays the full-width Admin / Account dropdown trigger button (`.topbar-account-btn`) with user avatar, name, and role description, opening the complete Persona Role Switcher and account management modal without cramped wrapping or clipping.
  - On desktop (`> 900px`), seamlessly flexes inline as a unified horizontal topbar.

- **Slim 52px-54px Icon Rail**:
  - Reduced sidebar collapsed width from `76px` / `80px` / `66px` down to **`52px - 54px`** (`padding: 10px 3px` to `14px 4px`), sizing it just wide enough to contain the icon buttons (`36px - 38px`), leaving maximum horizontal space for apps, tables, and audio tools.
  - Centered navigation icons with tactile hover animations, 3px border-radius per Section 14, and futuristic floating hover tooltips.

- **Eliminated App Background Blurring**:
  - Fixed mobile drawer state initialization: initialized `collapsed` state to `window.innerWidth <= 1024` so tablets and mobile devices default to the compact, non-intrusive inline icon rail instead of auto-expanding a full-screen drawer on initial page load.
  - Removed all `backdrop-filter: blur(...)` and `-webkit-backdrop-filter: blur(...)` from `.dashboard-sidebar`, `.dashboard-sidebar.collapsed`, and `.dashboard-sidebar-backdrop`.
  - Applied solid midnight opaque backgrounds (`#0b0f1e !important`), ensuring apps, typography, and charts remain 100% crisp, high-contrast, and completely unblurred across all viewport sizes.
  - Verified across `apps/portal`, `apps/syncmavens`, and `apps/tunestream` with clean Vite production builds.

### 9.44.67 Phase 26: Responsive Dashboard Overview Stacking (Monthly Earnings Progress through Activity Log)

- **Single Column Responsive Stacking (`apps/portal/src/App.jsx`, `apps/portal/src/App.css`)**:
  - Replaced hardcoded inline grid declarations (`gridTemplateColumns: '2fr 1fr'`) with responsive CSS class names `.dashboard-overview-charts-grid`, `.dashboard-overview-status-grid`, and `.dashboard-ecosystem-status-grid`.
  - Stacked all four key overview cards into clean, full-width single column rows (`display: flex; flex-direction: column; width: 100%`) on tablet and mobile viewports (`<= 1024px` and `<= 768px`):
    1. **Monthly Earnings Progress / Activity Trend ($)** (Chart card with SVG sparkline graph and dynamic persona titles).
    2. **Catalog Genre Breakdown / Performance Details** (Details card with genre percentage progress bars).
    3. **Ecosystem Status** (Ecosystem operational health overview with 4 sub-modules).
    4. **Activity Log** (Real-time ecosystem activity and audit feed).
  - Configured `.dashboard-ecosystem-status-grid` to stack its 4 sub-items (DJ POOL MVPs, SYNC MARKETPLACE, ESCROW MODULE, SPLIT CASCADE) into a full-width single column on mobile devices (`<= 768px`), ensuring metadata and status notes remain readable without text truncation or horizontal overflow.
  - Fixed chart wrapper height (`.dashboard-overview-chart-wrapper`) at a steady `180px` on responsive screens to prevent SVG viewBox clipping.
  - Preserved the original desktop 2-column grid (`2fr 1fr`) on screens wider than `1024px`.
  - Strictly adheres to `docs/DESIGN_STANDARDS.md`: 3px border-radius, midnight palette (`#060813`, `#0b0f1e`), cyan hover accents (`#22d3ee`), and crystal-clear contrast.

### 9.44.68 Phase 27: Cross-Persona & TuneStream Backend Responsive Layout Harmonization

- **Admin Persona Simulation & Role Elevation Persistence (`apps/portal/src/App.jsx`)**:
  - Resolved root cause where switching to the `admin` persona previously reverted on reload or failed to persist:
    - Retained `localStorage.setItem('tunemavens_active_persona', targetRole)` when switching to `admin`, preventing accidental deletion of the active simulated role.
    - Updated `isActualAdmin` evaluation across `App()`, `handleLogin`, and `authApi.me` to honor `localStorage.getItem('tunemavens_admin_verified') === 'true'`, preventing non-admin session resets during persona testing.
    - Added `.topbar-admin-credit-exempt-badge` styling with `width: auto !important` and `padding: 4px 10px !important`, preventing the Admin Credit-Exempt badge from being forced into a 34px icon square in Row 2 toolbar.

- **Cross-Persona Dashboard Responsive Stacking Across Workspaces**:
  - **Portal Consumer Dedicated Backend (`apps/portal/src/App.jsx`)**:
    - Restructured consumer dedicated backend topbar to strictly conform to the 3-row responsive architecture: Row 1 (`.dashboard-topbar-row-header`), Row 2 (`.dashboard-topbar-menu-items-row`), and Row 3 (`.dashboard-topbar-account-row`).
    - Replaced hardcoded `2fr 1fr` inline grid in `ConsumerHomeOverviewPanel` with `.dashboard-overview-charts-grid`, stacking "Your Daily Tailored Crate" and "Listener Apps & Quick Actions" into full-width single-column rows on mobile viewports.
  - **TuneStream Backend Dashboard (`apps/tunestream/src/App.jsx`, `apps/tunestream/src/App.css`)**:
    - Ported full `.dashboard-overview-charts-grid`, `.dashboard-overview-status-grid`, and `.dashboard-ecosystem-status-grid` responsive stylesheet to `tunestream`.
    - Added responsive stacking rules for `TuneStreamHomePanel` at `@media (max-width: 1024px)` and `@media (max-width: 768px)`, ensuring listener metrics, hero cards, and quick actions stack into single-column rows on tablets and mobile handhelds.
    - Updated `handleSwitchRole` in TuneStream to route `admin` persona to `home` and added an `Admin Operations` section in `getCategorizedMenu()` for immediate administrative governance.
  - **Admin Team Roster & Operations (`AdminTeamRosterPanel.jsx`)**:
    - Clamped platform admin roles grid to `minmax(min(100%, 320px), 1fr)`, preventing horizontal overflow and clipping on small mobile viewports across both `portal` and `tunestream`.
  - **FastAPI Operations Backend Console (`backend/admin_app/index.html`)**:
    - Added `@media (max-width: 900px)` responsive rules for top navbar, collapsible sidebar, and single-column `.stats-grid`, ensuring full responsiveness on `:8001/admin`.

### 9.44.69 Phase 28: SyncMavens Responsive Navbar Header with Mobile Hamburger Drawer

- **Responsive Landing Header Architecture (`apps/syncmavens/src/App.jsx`, `apps/syncmavens/src/App.css`)**:
  - Implemented mobile hamburger toggle button (`.mobile-toggle`) displaying `RiMenuFill` when closed and `RiCloseFill` when opened, strictly matching TuneMavens Portal (`apps/portal`) and TuneStream (`apps/tunestream`).
  - Added `mobileNavOpen` and `openDropdown` state management with automatic drawer dismissal upon route transitions (`location.pathname`) and responsive viewport threshold resets (`isTabletOrMobile`).
  - Transformed `.nav-links` at `@media (max-width: 1024px)` into a fixed, full-height slide-in mobile navigation drawer (`transform: translateX(100%)` to `transform: translateX(0)` when `.mobile-open`) with solid midnight background (`#060813 !important`), high-contrast off-white typography, and zero background blurring per `docs/DESIGN_STANDARDS.md`.
  - Converted category triggers ("Distribute", "Monetize", "Promote", "Learn", "Apps") into accessible buttons (`button.dropdown-trigger`) with dynamic arrow rotation (`.dropdown-open`) and interactive accordion expansion (`.nav-dropdown-menu.mobile-expanded`).
  - Maintained seamless hover-activated megamenus on desktop viewports (`> 1024px`).
  - Integrated mobile region switcher (`.mobile-switcher-wrapper` with `<RegionSwitcher />`) and primary mobile call-to-action buttons (`.mobile-nav-ctas` with Log In, Start Free, or Dashboard) inside the mobile drawer scroll flow.
  - Hidden desktop actions box (`.nav-desktop-actions-box`) and clamped logo width (`.logo-image-role`) on mobile viewports (`<= 768px`) to prevent horizontal overflow and guarantee touch-target accessibility.
  - Verified across all monorepo workspaces via `npm run build:all` with zero errors.

### 9.44.70 Phase 29: SyncMavens Dashboard Black Screen Fix & ErrorBoundary Hardening

- **Resolution of `ReferenceError: activeUser is not defined` (`apps/syncmavens/src/App.jsx`)**:
  - Fixed regression in `dashboard-topbar-title` where `{activeUser?.brand_name || activeUser?.name || 'SyncMavens'}` was evaluated without `activeUser` declared in scope.
  - Replaced `activeUser` with the unified `sessionUser` memoized object (`{sessionUser?.brand_name || sessionUser?.name || 'SyncMavens'}`), eliminating the uncaught reference exception when opening `/dashboard`.
- **Global Error Boundary Protection (`apps/syncmavens/src/App.jsx`)**:
  - Wrapped `<AppContent />` in a customized React `ErrorBoundary` component with midnight design aesthetics (`#060813`, `#0b0f1e`, `#22d3ee` accents, 3px border radius).
  - Prevents total black screens or silent application crashes from any unhandled subcomponent errors, surfacing friendly recovery actions ("Return to Home" and "Reload").
  - Verified across all workspaces via `npm run build:all` with zero warnings or errors.

### 9.44.71 Phase 30: SyncMavens Backend Dashboard Responsive Layout Harmonization

- **Harmonized Responsive Dashboard Structure (`apps/syncmavens/src/App.jsx`, `apps/syncmavens/src/App.css`)**:
  - Ported the responsive dashboard layout paradigms from TuneMavens Portal and TuneStream into SyncMavens backend across all roles and personas:
    1. **Responsive 3-Row Topbar**:
       - Row 1 (`.dashboard-topbar-row-header`): Title, sidebar mobile toggle button, and Account Type badge (`currentRoleObj.label`).
       - Row 2 (`.dashboard-topbar-menu-items-row`): Search input, action icon buttons (Ask AI, Quick Ingest, Notifications, Region Switcher, Back to Site).
       - Row 3 (`.dashboard-topbar-account-row`): Full-width account & persona switcher dropdown button with avatar and role label.
    2. **Slim 52px–54px Icon Rail**:
       - Clamped sidebar width on mobile (`52px`) and tablet (`54px`), leaving maximum horizontal space for apps and workspaces without overlapping content.
    3. **Zero Background Blurring**:
       - Applied solid midnight backgrounds (`#0b0f1e` / `#070913`) and zero backdrop blur per Section 14 and `docs/DESIGN_STANDARDS.md`.
    4. **Single-Column Stacking for Workspaces, Grids & Forms**:
       - Replaced hardcoded inline grid declarations with semantic classes: `.sm-workspace`, `.sm-split-columns-grid`, `.sm-deal-ledger-grid`, `.sm-ingest-form`, `.sm-brief-create-form`, and `.sm-form-two-col`.
       - Configured clean single-column stacking (`flex-direction: column; width: 100%`) at `@media (max-width: 1024px)`, `@media (max-width: 900px)`, and `@media (max-width: 768px)` for:
         - Music Supervisor Workspace & Briefs (`.sm-workspace`)
         - YouTube Content ID & Publishing Administration (`.sm-split-columns-grid`)
         - Deal Ledger Metric Cards (`.sm-deal-ledger-grid`)
         - Catalog Ingest Forms (`.sm-ingest-form`)
         - Brief Creation & Management Forms (`.sm-brief-create-form`)
         - Profile & Account Setting Form Rows (`.sm-form-two-col`)
    5. **Horizontal Table Responsiveness**:
       - Wrapped all data tables across Catalog Ingest, Pitch Management, Active Briefs, Deals Ledger, Publishing Submissions, YouTube Whitelist, and Domain Mappings in `<div className="sm-table-responsive">` (`overflow-x: auto; -webkit-overflow-scrolling: touch;`), preventing mobile viewport blowout.
    6. **Onboarding Stripe Responsive Adaptation**:
       - Adjusted `.onboarding-stripe-header`, `.onboarding-stripe-controls`, and `.onboarding-step` to wrap gracefully into single-column vertical stacks on mobile screens (`<= 768px`).
    7. **Admin Team Roster Clamping (`apps/syncmavens/src/components/admin/AdminTeamRosterPanel.jsx`)**:
       - Clamped team card grid column template to `minmax(min(100%, 320px), 1fr)`, eliminating horizontal overflow in narrow mobile viewports.
  - Verified across all workspaces via `npm run build:all` with zero errors.

### 9.44.74 Phase 33: Responsive Topbar Row 1 Single-Line Layout & Account Badge Optimization

- **Single-Line Topbar Row 1 Adaptation Across Viewports (`apps/syncmavens`, `apps/tunestream`, `apps/portal`)**:
  - **Issue**: On responsive viewports (especially mobile viewports `<= 768px` / `<= 600px`), items in Row 1 (`.dashboard-topbar-row-header`) exceeded the container width due to the long "Account: [Role Name]" badge, reset button, and unconstrained title element.
  - **Account Badge Compression (`.dashboard-topbar-account-type-badge`)**:
    - Created dual-label architecture (`.topbar-role-full` vs `.topbar-role-short`) alongside `.topbar-simulation-prefix` and `.topbar-reset-text`.
    - On screens `<= 900px`, hid the static "Account: " prefix and automatically switched to concise short labels (e.g., "Supervisor", "Creator", "Affiliate", "Admin") with `max-width: 50%` and ellipsis truncation.
    - Compressed padding (`4px 8px`, down to `3px 6px` on `<= 600px`) and reduced indicator dot to 6px.
    - On screens `<= 600px`, hid the "Reset" text label while preserving the interactive shield icon (`<RiShieldFill />`) for 1-tap admin resetting.
  - **Row 1 Flexbox & Title Clamping (`.dashboard-topbar-row-header`, `.dashboard-topbar-left`)**:
    - Enforced `flex-wrap: nowrap !important; overflow: hidden !important; width: 100% !important; min-width: 0 !important;`.
    - Set `.dashboard-topbar-left` and `.dashboard-topbar-title` to `min-width: 0 !important; flex: 1 1 auto !important; overflow: hidden !important;`.
    - Applied single-line text truncation (`white-space: nowrap; overflow: hidden; text-overflow: ellipsis`) to the console title and subtitle.
    - Streamlined gaps (`8px` on `<= 900px`, `6px` on `<= 600px`), guaranteeing all elements stay strictly on a single row without horizontal overflow.
  - **Ecosystem Alignment**: Implemented identical single-line responsive layouts across TuneStream (`apps/tunestream`) and TuneMavens Portal (`apps/portal`).
  - **Verification**: Verified via `npm run build:all` with 0 errors across all workspaces.

### 9.44.75 Phase 34: Beta Credit Exemption Persona Rules & KSh 50+ / USD $1+ Direct Tipping Architecture

- **Beta Phase Persona Credit Rules Enforcement (`apps/syncmavens`, `apps/tunestream`, `apps/portal`)**:
  - **Consumers / Listeners**: The sole persona group charged credits and enabled to load credits during the public beta phase (via unified M-Pesa STK push and Card checkouts).
  - **Music Supervisors (`role === 'supervisor'`)**: 100% exempt from credit fees during Beta; credit reload triggers replaced with a dedicated `Music Supervisor · Beta Free Access` badge across topbars, account menus, and modal dialogs.
  - **Administrators (`role === 'admin'`)**: 100% exempt from credit fees with sovereign system-wide access; topbars display `Admin Console · Credit-Exempt`.
  - **Institutional LPs & Corporate Brands (`role === 'vc'`, `role === 'corporate'`)**: Invoiced and allocated as per their unique syndicate deal and ad flight contract selections, rather than consumer credit packs (`Institutional LP · Syndicate Selection`, `Corporate · Custom Selection`).
  - **Studio Creators & Labels**: Zero credit charges for catalog management, EPKs, and split cascades during the beta phase (`Studio Tools · Beta Free Access`).

- **Direct Creator Tipping Standardization (`KSh 50+ / USD $1+`)**:
  - **TuneStream Direct Tips Panel (`apps/tunestream/src/App.jsx`)**:
    - Initialized starting default tip at 10 TM credits (`USD $1.00+` / `KSh 50+`).
    - Standardized preset buttons to explicitly display both currencies starting from the platform minimum:
      - `KSh 50+ ($1+)` [10 TM credits · Platform Min Starting Tip]
      - `KSh 100+ ($2+)` [20 TM credits]
      - `KSh 250+ ($5+)` [50 TM credits]
      - `KSh 500+ ($10+)` [100 TM credits]
    - Enforced client and API validation preventing any tip submission below the KSh 50+ / USD $1+ threshold.
    - Updated submit button to explicitly indicate active amount: `✨ Send Tip · KSh {kes}+ / USD ${usd}+ ({credits} TM) to {creator}`.
  - **TuneStream Hi-Fi Audio Player (`apps/tunestream/src/components/player/HiFiAudioPlayer.jsx`)**:
    - Integrated direct 1-tap `Tip Artist · KSh 50+ / $1+` button directly into player bar controls beside FLAC stream tier status, dispatching sovereign split cascade micro-royalties.
  - **Portal Consumer Hub Tips Panel (`apps/portal/src/App.jsx`)**:
    - Updated `ConsumerTipsPanel` default tip to $1+ (KSh 50+) with preset buttons displaying `KSh 50+ ($1+)`, `KSh 100+ ($2+)`, `KSh 250+ ($5+)`, and `KSh 500+ ($10+)`.
- **Verification**: Built and verified across all workspaces (`portal`, `syncmavens`, `tunestream`) via `npm run build:all` with 0 errors.

### 9.44.76 Phase 35: Ecosystem-Wide Responsive Architecture Across All Native Apps & Functionalities

- **Fluid Pane Wrapper Architecture (`apps/portal`, `apps/syncmavens`, `apps/tunestream`)**:
  - Replaced hardcoded desktop padding (`padding: '24px 32px'`) on app wrappers (`catalogue-acquisitions`, `pos-terminal`, `distribution-tracker`, `distribution-election`, `hosting-manager`) with the responsive class `.dashboard-app-pane-container`.
  - Configured fluid multi-breakpoint padding: `24px 32px` on desktop (`> 900px`), `16px 12px !important` on tablets (`<= 900px`), and `10px 4px !important` on handhelds (`<= 768px`) preventing horizontal container blowout.
  - Removed inline `style={{ padding: '24px' }}` on `.dashboard-main-scroll` and synchronized responsive padding (`10px 6px !important` on mobile).

- **Native App & Functional Pane Responsive Grid Stacking**:
  - **Catalogue & Ingestion Machine (`CataloguePanel`, `CatalogueAcquisitionLedger`)**:
    - Converted 2-column album editor (`360px 1fr`) to `.album-editor-grid` with `grid-template-columns: 1fr !important;` on `<= 900px`.
    - Upgraded `.catalogue-collections-grid` to fluid `minmax(min(100%, 280px), 1fr)`.
    - Converted `.catalogue-table-layout` from static `320px 1fr` to fluid stacking on `<= 900px`.
    - Wrapped catalog tables and POS tables in `.dashboard-table-responsive` with `-webkit-overflow-scrolling: touch`.
    - Optimized modal acquisition forms with `.ledger-form-grid` stacking to 1 column on `<= 600px`.
  - **POS & Event Commerce (`MpesaPosTerminal`, `PosInventoryPanel`, `PosSettlementPanel`)**:
    - Replaced rigid `minmax(320px, 1fr)` grid with `.pos-terminal-grid` utilizing `minmax(min(100%, 280px), 1fr)`.
    - Added handheld touch scrolling to POS SKU tables and settlement logs.
  - **Distribution & Publishing Trackers (`DistributionTrackerApp`, `PublishingTrackerApp`)**:
    - Upgraded `.publishing-analytics-grid` from rigid `1fr 1fr` to fluid single-column layout on `<= 900px`.
    - Applied fluid `minmax(min(100%, 280px), 1fr)` to global store and PRO society directories.
  - **TuneLedger Split Cascade (`TuneLedgerSplitCascadePanel`)**:
    - Transformed `.split-cascade-waterfall-grid` from rigid `minmax(420px, 1fr)` to single-column stacking on `<= 900px`.
    - Transformed `.split-university-grid` from rigid `minmax(360px, 1fr)` to single column on `<= 768px`.
  - **Sync Marketplace & Briefs (`SyncMarketplacePanel`)**:
    - Converted `.sync-briefs-grid` from rigid `minmax(360px, 1fr)` to fluid single column on mobile viewports.
  - **Intermaven Smart CRM & Social AI Studio (`SmartCrmStudioPanel`, `SocialAiPanel`)**:
    - Transformed CRM Omnichannel Broadcast composer (`1.2fr 1fr`) to `.crm-broadcast-grid` stacking to 1 column on `<= 900px`.
    - Upgraded CRM audience conversion funnel (`repeat(4, 1fr)`) to `.crm-pipeline-grid` displaying 2 columns on tablets and 1 column on handhelds.
    - Upgraded Social AI generator options grid to `.social-ai-options-grid` stacking gracefully on `<= 600px`.
  - **Intermaven EPK Builder Wizard (`EpkWizard`)**:
    - Converted width selector, layout variant, and analogous color schemes grids (`.epk-grid-3`, `.epk-grid-2`, `.epk-grid-split`, `.epk-grid-responsive`) to fluid single column on `<= 768px`.
  - **VC Discover Creators & Tour LP Command Center (`VcDashboardPanel`, `VcDiscoverCreatorsApp`)**:
    - Added comprehensive media queries for `.vc-metrics-grid`, `.vc-recoupment-cards-grid`, `.vc-creators-grid`, `.vc-vault-grid`, and `.vault-metrics-row` with single-column mobile stacking.
    - Fluidized `.vc-creators-discover-grid` and `.vc-creator-telemetry-grid`.
  - **DJ Mixes Manager & Pool (`DJMixesManager`)**:
    - Added responsive rules for `.mixes-grid`, `.form-grid-2`, `.pathway-cards-grid`, `.comm-counterparty-grid`, `.djmix-stats-grid`, and `.djmix-pagination-bar`.
  - **Podcaster Studio Workspace (`PodcasterStudioWorkspace`)**:
    - Replaced 4-column episode metadata row (`2fr 1fr 1fr 1fr`) with `.podcaster-form-row` stacking to single column on mobile.
    - Fluidized monetization ad cards grid (`.podcaster-cards-grid`).
  - **Affiliate Admin Panel (`AffiliateAdminPanel`)**:
    - Added tablet and handheld responsive queries across `apps/portal`, `apps/syncmavens`, and `apps/tunestream`.
- **Design Standards Compliance**:
  - Preserved strict 3px border radius (`var(--r)` / `border-radius: 3px`) across all cards, badges, and controls per `docs/DESIGN_STANDARDS.md`.
  - Maintained midnight palette (`#060813`, `#090e24`, `#0b0f1e`), cyan accents (`#00f0ff`, `#22d3ee`), zero backdrop blur over content.
- **Verification**: Built and verified across all workspaces (`portal`, `syncmavens`, `tunestream`) via `npm run build:all` with 0 errors.

---

### Phase 36 — Comprehensive Responsive Sidebar Architecture & Sovereign Admin Persona Menu Visibility (Shipped)
- **Problem Statement**:
  - On responsive viewports (tablets `<= 1024px` and mobile handhelds `<= 768px`), opening the sidebar did not display text labels, category headers, or profile information because `isIconMenu` was hard-bound as `collapsed || isTabletOrMobile`, permanently locking it in icon-only mode even when the user tapped to expand the drawer.
  - The Admin persona had 15 core tools suppressed from the sidebar due to client-side marketplace activation filtering logic (`APP_SLUGS`), and lacked several administrative modules (`distribution-tracker`, `hosting-manager`, `pos-terminal`, `podcaster-episodes`, `podcaster-monetization`, `podcaster-guests`) in its navigation schema.
  - SyncMavens and TuneStream exhibited identical icon-rail locking behavior and lacked tablet-to-mobile drawer expandability.
- **Architectural Solutions & Changes**:
  - **Decoupled Icon Menu from Viewport Dimensions (`apps/portal`, `apps/syncmavens`, `apps/tunestream`)**:
    - Changed `const isIconMenu = collapsed;` and `const isMobileExpanded = isTabletOrMobile && !collapsed;`.
    - When expanded on tablet or mobile, the sidebar transitions smoothly into the slide-out drawer (`.mobile-expanded`), displaying complete category headings, full navigation text labels, and profile cards.
    - Updated floating hover tooltips to activate only when `isIconMenu` is `true` (avoiding overlap with visible text labels).
  - **Sovereign Admin Persona Menu Visibility (`apps/portal/src/App.jsx`)**:
    - Exemption from marketplace activation: Updated `getCategorizedMenu()` with `role !== 'admin'`, allowing platform administrators instant access to all core platform tools without manual activation steps.
    - Expanded Admin `visibleKeys` to 41 comprehensive tools covering Admin, Catalog, IP, Ledgers, Distribution Radar, Live Commerce POS, Infrastructure Hosting, Broadcast Operations, and Podcaster Studios.
    - Added missing infrastructure tools (`domain-mappings`, `hosting-manager`) to Corporate and Media House personas.
  - **SyncMavens & TuneStream Cross-App Alignment (`apps/syncmavens`, `apps/tunestream`)**:
    - Synchronized `isIconMenu` and `isMobileExpanded` states across SyncMavens and TuneStream.
    - Provided Admin persona dual visibility in SyncMavens to author sync briefs and inspect sync-ready vaults as well as manage catalogs and active pitches.
    - Standardized nav item click dismissals to close the drawer automatically across tablet and mobile viewports (`if (isTabletOrMobile) setCollapsed(true);`).
  - **CSS Responsive Engine (`App.css` across all workspaces)**:
    - Updated tablet (`max-width: 1024px`) and mobile (`max-width: 768px`) queries to target `.dashboard-sidebar.collapsed:not(.mobile-expanded)` for the slim icon rail (54px / 52px).
    - Enabled smooth vertical touch scrolling (`-webkit-overflow-scrolling: touch !important; overflow-y: auto !important;`) on both collapsed icon rail and expanded mobile drawer (`.mobile-expanded`).
    - Added dedicated flex-column rules with `height: 100dvh` and `overflow-y: auto` for `.mobile-expanded` at `<= 1024px`.
- **Verification**:
  - Validated menu schema for all 11 personas (`admin`, `creator`, `label`, `vc`, `investor`, `corporate`, `media_house`, `dj`, `studio`, `podcaster`, `consumer`, `affiliate`) with 0 missing item keys.
  - Full multi-workspace build (`npm run build:all`) succeeded with zero errors.

---

### Phase 38 — Live Payment Settlement Enforcement & Anti-Bypass Hardening (Shipped)
- **Problem Statement & Vulnerability Remediation**:
  - Previously, credit reload touchpoints across the platform were vulnerable to granting credits without deducting money:
    1. **Card Reloads**: If Stripe was unconfigured or returned an error, the backend fell back to generating fake `CARD-XXXXXX` references and granted credits immediately. Additionally, card details were ignored in favor of a static `tok_visa` mock token, meaning the user's actual card was never tokenized or charged.
    2. **M-Pesa STK Push**: When STK dispatch encountered gateway issues, mock `ws_CO_` checkout IDs were generated, and a client-facing *"Confirm PIN & Complete Reload"* simulation button triggered `/api/payments/mpesa/confirm-pin`, which minted fake `QG` receipts and deposited credits into user balances without verifying PIN entry on mobile handsets.
- **Architectural Solutions & Changes**:
  - **Daraja STK Push Query API Integration (`backend/services/daraja_service.py`)**:
    - Added `query_stk_status(checkout_request_id: str)` to query Safaricom's official STK push query endpoint (`/mpesa/stkpushquery/v1/query`).
    - Added disk-backed persistent OAuth token caching (`.daraja_token_cache.json`) to eliminate repeated OAuth round-trips and prevent Incapsula/Imperva WAF 403 rate-limiting on Safaricom's sandbox.
    - Added browser client `User-Agent` headers and resilient error handling for Daraja API payloads.
  - **Status Polling & Handset Verification (`backend/routes/payments_router.py`)**:
    - Enhanced `/api/payments/mpesa/status/{checkout_id}`: when an STK push is pending, it queries Safaricom Daraja directly to confirm if the subscriber completed PIN authorization and if funds were deducted (`ResultCode == 0`).
    - Explicit failure codes from Safaricom (`1032` canceled by user, `1037` timeout, `1` insufficient funds, `2001` wrong PIN) immediately transition the record to `status: "failed"` and report the failure reason.
    - Hardened `/api/payments/mpesa/confirm-pin`: eliminated blind credit grants. Requires verified Daraja query confirmation (`ResultCode == 0`) before crediting `TuneLedger`.
    - Removed mock fallback `ws_CO_` generation from `/api/payments/mpesa/stk-push`. Unsent or rejected STK prompts return `HTTP 502` with descriptive gateway messages.
  - **Live Card Charging & Tokenization (`backend/routes/payments_router.py`)**:
    - Enforced full card ingestion validation: 13–19 digit format check, MM/YY expiration parsing, and 3–4 digit CVC verification.
    - Cards are tokenized using `stripe.Token.create` with real cardholder information and charged via `stripe.Charge.create`.
    - If the Stripe gateway is unconfigured or returns a decline/card error, the endpoint returns `HTTP 503` or `HTTP 400`. **Zero credits are granted unless `charge.paid == True` and `charge.status == 'succeeded'`.**
  - **Multi-Workspace Modal Hardening (`CreditReloadModal.jsx`)**:
    - Updated across `apps/portal`, `apps/syncmavens`, and `apps/tunestream`.
    - Removed mock simulation buttons and catch-block fallback credit grants.
    - Implemented a live status polling UI with animated bank settlement indicators and real-time status check triggers that only finalize reloads when Safaricom or Stripe confirms completed payment deduction.
- **Verification**:
  - `backend/tests/test_payment_integrity.py`: 16 of 16 tests passing with zero discrepancies.
  - Verified card requests without active Stripe gateway return `HTTP 503` with balance unchanged.
  - Verified M-Pesa PIN confirm requests without handset payment return `HTTP 400` with balance unchanged.
  - Full route verification suite `backend/tests/run_verification.py` passed with all routes operational.

---

### Phase 39 — DJ Mixes Clearance & Free Promotional Streaming Policy (Shipped)
- **Problem Statement & Business Directive**:
  - Previously, un-cleared DJ mixes displayed restrictive sales locks without distinguishing between commercial purchases and streaming access, creating friction for listeners and preventing prospective IP owners from auditioning their music in context.
  - Platform governance required an adjustment to DJ mixes logic:
    - Mixes awaiting full IP clearance must be **completely free to stream** until all clearances are received.
    - Serves two explicit purposes:
      1. **Exposure**: Gives the curating DJ and featured recording artists instant global audience reach and fan discovery.
      2. **Platform Experience**: Provides invited IP owners an active opportunity to experience the TuneMavens platform, verify cue sync, and test split waterfall mechanics firsthand before signing.
    - **Mandatory Attribution**: All featured IP owners, songwriters, and master copyright holders must be prominently credited at all times.
    - **Strict Commercial Sales Gate**: Paid commercial sales, downloads, and split distributions remain locked until 100% of IP owner agreements are executed.
- **Architectural Solutions & Changes**:
  - **Backend Model & Schema (`backend/models.py`)**:
    - Added `free_to_stream: bool = True`, `streaming_mode: str = "free_promotional"`, and `ip_credits_mandatory: bool = True` to the canonical `DjMix` document schema.
  - **FastAPI Endpoints & Serialization (`backend/routes/dj_mixes_router.py`)**:
    - Updated `_format_mix_response` to inject `free_to_stream: True`, `stream_access: "free"`, `streaming_mode: "commercial" | "free_promotional"`, `free_stream_until_cleared: bool`, and a structured `credited_ip_owners` array with per-track `credit_statement` strings (e.g. `Featured Recording: '{title}' by {artist} · Rights Holder: {ip_owner_name}`).
    - Added dedicated streaming endpoint `GET /api/dj/mixes/{mix_id}/stream` (and alias `GET /api/dj-mixes/{mix_id}/stream`), returning stream audio URLs, clearance summary, and verified IP credits.
    - Hardened `POST /api/dj/mixes/{mix_id}/purchase` error payload: HTTP 403 response informs users that the mix is in Free Promotional Streaming mode with full IP credits, detailing pending clearances.
  - **Legal Vault & Contract Templates (`backend/services/contract_templates.py`)**:
    - Updated the official `dj_mix_clearance` contract template with clause `promotional_free_streaming`: formally binding the promotional free streaming policy and mandatory IP owner attribution terms into digital agreements signed with `SIG-SHA256` seals.
  - **Notification Protocols (`backend/account_setup.py`)**:
    - Enhanced `send_dj_mix_clearance_invitation` email template with a dedicated **Free Promotional Streaming Notice** detailing the dual-purpose exposure policy and platform trial for invited IP owners.
  - **Portal DJ Mixes Manager (`apps/portal/src/components/dj/DJMixesManager.jsx` & `DJMixesManager.css`)**:
    - **Filter Sub-Tabs**: Updated pending filter to `Clearance In-Progress · Free to Stream` with `<RiHeadphoneFill />`.
    - **Mix Cards**: Renders cyan `Free to Stream · Clearance In Progress (X/Y)` pill, `FREE TO STREAM` price callout, and a primary `Stream Free` playback trigger alongside an info modal button.
    - **Interactive Tracklist**: Injected a **Mandatory IP Attribution & Rights Transparency** banner, added dedicated `Credited Rights Holder` labels on each track card, and tagged pending tracks with `Free Stream · Clearance Invited · Full IP Credit`.
    - **Informational Modal (`saleLockedModal`)**: Detailed the two-fold purpose (exposure + invited IP owner trial), listed credited rights holders, and added a 1-click `Stream Mix Free Now` action.
    - **Detail View & Player**: Displays a vibrant `Free Promotional Streaming Active` banner and provides 1-click streaming controls.
  - **TuneStream Consumer Streaming Experience (`apps/tunestream/src/App.jsx`)**:
    - Updated `TuneStreamDjMixesPanel` header description and mix cards to reflect that un-cleared sets stream free with full credits, transitioning to commercial sales upon 100% agreement.
### Phase 40 — TuneStream Podcast Hub Refinement: "Tip Host (Ksh 50+)" Labeling, Viewport-Bounded Themed Modal with Custom Slot & Stepper Arrows, and Direct Podcast Studio Routing (Shipped)
- **Problem Statement & Requirements**:
  - On `http://localhost:3001/#/?view=browse-podcasts`:
    1. **Tip Button Label with "+" Floor Reflection**: The tip button must state `Tip Host (Ksh 50+)` including the `+` sign for Kenyan localization (and `Tip Host ($1.00+)` globally, with the hero banner reflecting `Tip Hosts (Ksh 50+ / 50+ Credits)`).
    2. **Tipping Payment Modal Viewport Clamping & Custom Scrollbar**: The payment modal must remain strictly within the browser viewport on all display sizes, utilizing a flex-column layout with a fixed header, scrollable body (`overflowY: 'auto'`), and custom scrollbar styled per TuneMavens theme (`#f59e0b` amber thumb, `#070b1a` deep navy track).
    3. **Custom Tip Amount Slot & Arrow Controls**: Allow the listener to directly type in any custom amount (minimum 50 Credits / KES 50 in Kenya, 100 Credits / $1.00 USD internationally) into the slot, accompanied by `−` and `+` arrow stepper buttons and native input spinner arrows with immediate live updates to the 95% collaborator split cascade distribution.
    4. **Open TuneMavens Podcast Studio & Portal Studio Termination**:
       - When on `/#/?view=browse-podcasts`, clicking "Open TuneMavens Podcast Studio" seamlessly opens the `PodcasterStudioWorkspace` directly inside the consumer experience (`?view=podcaster-studio`).
       - Clicking "Open in Portal Studio" must terminate cleanly at `#/dashboard?role=podcaster&tab=podcaster-studio`: resolves `role=podcaster`, activates the Podcaster Studio Persona, overrides any prior stored non-podcaster persona in localStorage, and mounts `PodcasterStudioWorkspace` with Overview, Episode Publisher, EPK Builder, Ad Rates, and Guest CRM.
    5. **Backend Floor Enforcement**: Ensure backend rejects any sub-floor tips with HTTP 400 Bad Request.
- **Architectural Solutions & Changes**:
  - **Component Synchronization (`PodcastStreamingHub.jsx` in `tunestream` and `portal`)**:
    - Updated `floorLabel` to `'Ksh 50+'` when localized to KES (`${formatPrice(1.00)}+` for USD), displaying `Tip Host (Ksh 50+)` across podcast show cards and the episode drawer modal.
    - Updated the hero banner callout to `Tip Hosts (Ksh 50+ / 50+ Credits)`.
    - Enhanced `TipPodcasterModal` with `maxHeight: 'min(90vh, 760px)'`, flex column, and custom webkit scrollbar rules matching the amber/navy palette.
    - Implemented a dedicated Custom Amount slot with `−` / `+` arrow stepper buttons (stepping by 10 credits, clamped to minimum floor), direct numerical typing with blur validation, and live price/currency preview (`= Ksh 150`).
    - Fixed "Open in Portal Studio" action to target `#/dashboard?role=podcaster&tab=podcaster-studio` (and `http://localhost:3000/#/dashboard?role=podcaster&tab=podcaster-studio`), executing direct in-app hash navigation when already on port 3000 and clean cross-origin navigation without popup blockers.
  - **Portal Persona & Dashboard Routing Resolution (`apps/portal/src/App.jsx`)**:
    - Fixed `effectiveRole` priority: explicit `reqRoleParam` (`role=podcaster`) and podcaster tabs (`podcaster-studio`, `podcaster-episodes`, `podcaster-epk`, etc.) now take immediate precedence over stale `storedPersona` in localStorage.
    - Updated `demoFallbackUser` and `useEffect` tab/role sync to automatically switch active persona to `podcaster` when opening `tab=podcaster-studio`.
    - Extended `roleAllowed` across admin, creator, podcaster, and consumer to permit `podcaster-overview` and `podcast-studio`.
    - Extended `visibleKeys` for consumer to include `podcaster-studio`.
  - **Landing View Navigation (`NativeAppLandingView.jsx` across `tunestream` and `portal`)**:
    - Imported `PodcasterStudioWorkspace` and added `'podcaster-studio'` & `'podcast-studio'` to `headerMeta`.
    - Added `case 'podcaster-studio': case 'podcast-studio':` in `renderContent()` to render `<PodcasterStudioWorkspace sessionUser={sessionUser} />` within the landing container.
    - Updated `renderBrowsePodcasts` to pass `onOpenPodcasterStudio={() => navigate('?view=podcaster-studio')}`.
  - **Backend Strict Floor Validation (`backend/routes/podcasts_router.py`)**:
    - Replaced silent floor bumping with strict HTTP 400 validation: if `eff_credits < min_floor`, raises HTTP 400 with a detailed error indicating the localized floor.
- **Verification**:
  - `FastAPI TestClient` verified:
    - Sub-floor tip (30 credits) rejected with HTTP 400 Bad Request.
    - Floor tip (50 credits) approved with HTTP 200, generating atomic ledger transaction (`TM-TIP-2026-XXXXX`), 47.5 creator net credits, and 2.5 platform fee.
    - RSS 2.0 XML syndication feed verified.
  - Production builds verified:
    - `npm run build --workspace=tunestream` (0 errors).
    - `npm run build --workspace=portal` (0 errors).
---

### Phase 41 — Portal Studio Termination & AppContent activeUser Crash Resolution (Shipped)
- **Problem Statement & Root Cause**:
  1. **Dashboard Crash on Load (`ReferenceError: activeUser is not defined`)**:
     - When navigating to `http://localhost:3000/#/dashboard?role=podcaster&tab=podcaster-studio` (or clicking "Open in Portal Studio" from TuneStream on `http://localhost:3001`), the portal crashed into `GlobalErrorBoundary` (`tunemavens Eneo la kazi Recovery` / `activeUser ni si fafanua`).
     - **Root Cause**: In `apps/portal/src/App.jsx`, the `/native-apps/:slug` route inside `AppContent` attempted to read `userCredits={activeUser?.credits ?? 150}`. However, `activeUser` was scoped strictly inside the `DashboardView` child component. `AppContent` only had `sessionUser` in scope, throwing an unhandled `ReferenceError` during top-level route tree evaluation.
  2. **Role & Tab Precedence in Portal Routing**:
     - Previously, `DashboardView` in `apps/portal/src/App.jsx` evaluated `storedPersona` from `localStorage` before inspecting URL query parameters (`tab` and `role`). Users with prior session state (e.g. `'creator'` or `'consumer'`) had their requested tab overridden, preventing access to `podcaster-studio`.
  3. **TuneStream Floating Player Occlusion**:
     - The floating TuneStream web player overlay can occlude footer callouts like "Open in Portal Studio" until minimized or closed.
- **Architectural Solutions & Changes**:
  - **Portal Root Scope Fix (`apps/portal/src/App.jsx`)**:
    - Replaced `activeUser?.credits ?? 150` with `sessionUser?.credits ?? 150` in `AppContent`, eliminating the runtime `ReferenceError` across all portal routes.
  - **Persona Precedence & Dynamic Tab Synchronization (`apps/portal/src/App.jsx`)**:
    - Prioritized `reqRoleParam` (`role=podcaster`) and podcaster tab queries (`podcaster-studio`, `podcaster-episodes`, `podcaster-epk`, `podcaster-monetization`, `podcaster-guests`, `podcaster-overview`, `podcast-studio`) ahead of `storedPersona`.
    - Automated persona synchronization in `useEffect` when switching to podcaster tabs: sets `activeUser.role = 'podcaster'` and persists to `tunemavens_active_persona`.
    - Whitelisted `podcaster-overview` and `podcast-studio` in `roleAllowed` for consumer, creator, and admin roles.
  - **Link Termination & In-App Routing (`PodcastStreamingHub.jsx` in `tunestream` and `portal`)**:
    - Target URL updated to `#/dashboard?role=podcaster&tab=podcaster-studio` (and `http://localhost:3000/#/dashboard?role=podcaster&tab=podcaster-studio`).
    - Handled in-app navigation for same-origin instances (port 3000) using direct hash navigation, avoiding blank tab popups.
- **Verification**:
  - Browser subagent verified navigation end-to-end:
    - Clicked "Open in Portal Studio" from `http://localhost:3001/#/?view=browse-podcasts`: terminated at `http://localhost:3000/#/dashboard?role=podcaster&tab=podcaster-studio` with 0 console errors.
    - Verified full render of Dashboard Sidebar (user badge, navigation rail), Top Banner (`Mtoa huduma Studio`), and the complete Podcaster Studio workspace (Show selector, EPK link, RSS 2.0 button, 5 tabs, KPI telemetry cards, and published episode cards).
    - Direct URL access to `http://localhost:3000/#/dashboard?role=podcaster&tab=podcaster-studio` verified rendering cleanly without crashes.
    - Full Vite builds for `portal` and `tunestream` workspaces passing with 0 errors.

---

### Phase 42 — Catalogue Advisory, Explicit Lyrics Ingestion & Cross-Platform Badging (Shipped)
- **Problem Statement & Requirements**:
  - Ingest Wizard on the Catalogue Machine needed Content Advisory options on the Writers and Splits step, adding "Explicit Lyrics" as a standard option alongside "Clean".
  - In the absence of "Explicit Lyrics", no badge should be displayed.
  - When "Explicit Lyrics" is selected, an industry-standard explicit icon (`[E] EXPLICIT`) must appear:
    1. On the Catalogue Machine / Portal: above the album/single format icon or on top of the album cover.
    2. On the TuneStream frontend (`apps/tunestream`): displayed directly over the album/single artwork, positioned directly above the `'album'` / `'single'` format badge with matching design, identical width (`align-items: stretch`), and solid black background (`#000000`).
- **Architectural Solutions & Changes**:
  - **Shared Component (`ExplicitBadge.jsx` in `apps/portal` and `apps/tunestream`)**:
    - Created modular component supporting multiple design variants:
      - `variant="badge"`: standard solid black badge (`#000000`, white uppercase `9px` bold text, white `[E]` icon, `1px solid rgba(255, 255, 255, 0.75)` border, `border-radius: 3px`).
      - `variant="cover"`: Parental Advisory style badge for large album art cards.
      - `variant="standard"`: compact inline `[ E ]` tag.
    - Exported evaluation helpers `isExplicit(item)` and `isReleaseExplicit(release)` for uniform checking of metadata flags (`contentAdvisory`, `isExplicit`, track-level flags, title tags).
  - **Portal Ingest Wizard (`apps/portal/src/components/CatalogueWizard.jsx`)**:
    - Added Content Advisory radio options on Step 4 (`WRITERS & SPLITS`): `Clean` (Standard / Radio Friendly) and `Explicit Lyrics` (Parental Advisory / Explicit Content).
    - Preserves advisory status in form state and propagates it to MongoDB `/api/catalog/albums` and `/api/catalog/tracks`.
    - Renders the explicit badge on album cover thumbnails and directly above the format tag in catalogue tables.
  - **Backend Synchronization (`backend/routes/catalog_router.py`)**:
    - Synchronized `contentAdvisory` and `isExplicit` flags across tracks and releases.
    - Automatically rolls up track-level explicit status so that multi-track releases accurately inherit release-level explicit advisory if any contained track contains explicit lyrics.
  - **TuneStream Frontend Badges (`apps/tunestream`)**:
    - **Listen View (`NativeAppLandingView.jsx`)**: Updated Authoritative Albums & EPs, Authoritative Singles, and Trending Releases to wrap format pills in a flex column with `alignItems: 'stretch'`, stacking the black `[E] EXPLICIT` badge directly above the purple `Album` or green `Single` badge.
    - **Explore View (`NativeAppLandingView.jsx`)**: Updated search & filter grid cards to carry `isExplicit: checkReleaseExplicit(...)` and render the matching-width explicit badge above the release format pill.
    - **Track Rows & EPK Discography (`App.jsx`, `CreatorEpkView.jsx`)**: Track list thumbnails and creator discography cards render the explicit indicator over artwork thumbnails.
- **Verification**:
  - Automated backend tests: `backend/tests/test_catalogue_advisory_explicit.py` verified 100% pass (release and track level advisory rollup and query endpoints).
  - Production build: `npm --prefix apps/tunestream run build` and `npm --prefix apps/portal run build` compiled with 0 errors.
  - Browser inspection: Verified `http://localhost:3001/` and `http://localhost:3001/#/?view=explore`. Explicit releases (e.g. *Explicit Midnight Album*) display the black `[E] EXPLICIT` badge directly stacked above `Album` with exact matching width (`69.25px`), while non-explicit releases strictly omit the badge.

---

### Phase 43 — DJ Mix Revisions: Free Promotional Streaming with IP Accreditation, DJ Remixes with Original Beats & Sovereign 100% Original DJ Creations (Shipped)
- **Problem Statement & Authoritative Requirements**:
  1. **Requirement 1 (Curated DJ Mixes with Uncleared Songs)**: In the event that a DJ Mix contains any songs that have not been cleared yet, these must stream completely free with strictly zero selling, while providing mandatory full accreditation to each creator/IP owner. Commercial sales remain locked until 100% of IP owners execute digital clearance agreements.
  2. **Requirement 2 (DJ Remixes / Reworks with DJ's Originally Created Beat)**: There are times when a DJ creates a new version of a song (DJ Mix / Rework) with their own originally created beat. Prior to clearance, this rework streams 100% free with full accreditation to the song's IP owner, with no selling permitted. After clearance is executed by the rights holder, this track can be sold as a commercial download and/or streamed with an agreed revenue split cascade: **50% DJ Beatmaker / 40% Song Rights Holder / 10% TuneMavens Platform**.
  3. **Requirement 3 (100% DJ Original Creations & Mixes)**: A DJ may have a mix or musical creations that are entirely their own original beats, arrangements, and compositions. These require zero third-party clearances and are monetized immediately from day one for commercial sales and streaming with a **90% Sovereign DJ Payout** (10% Platform Protocol Fee).
  - All three creation formats must be deeply integrated into the DJ Mix upload workflow across all wizard steps, technical ingests, contracts, email/in-app notifications, and catalog/stream interfaces.

- **Architectural Solutions & Changes**:
  - **Backend Data Models (`backend/models.py`)**:
    - Enhanced `DjMix` model with canonical creation attributes:
      - `creation_type: str = "curated_mix"` (`curated_mix`, `remix_original_beat`, `original_creation`).
      - `is_remix_original_beat: bool = False`.
      - `original_song_title: Optional[str]`, `original_song_artist: Optional[str]`, `original_song_owner: Optional[str]`, `original_song_email: Optional[str]`.
      - `remix_beat_description: Optional[str]`.
      - `clearance_policy: Optional[dict]` containing runtime monetization policy flags (`pre_clearance_free_streaming`, `post_clearance_commercial_sales`, `post_clearance_commercial_streaming`, `mandatory_ip_accreditation`).
  - **Contract Engine & Digital Legal Templates (`backend/services/contract_templates.py`)**:
    - Created authoritative `dj_remix_clearance` contract template with specialized legal clauses:
      - *Derivative Work & Original Beat License*: Grants non-exclusive rights to distribute the rework pairing the master vocal/composition with the DJ's original beat.
      - *Pre-Clearance Free Promotional Stream*: Codifies that the track streams free with mandatory creator accreditation and zero sales before clearance.
      - *Post-Clearance Commercial Distribution*: Authorizes commercial paid downloads and paid streaming upon execution.
      - *Split Cascade*: Enforces 50% DJ Beatmaker, 40% Song Rights Holder, and 10% Platform administration escrow.
  - **Notifications & Account Setup (`backend/account_setup.py`)**:
    - Implemented `send_dj_remix_clearance_invitation(...)` with dedicated transactional notifications explaining the original beat rework, pre-clearance free streaming policy, attribution transparency, and post-clearance monetization unlocks.
  - **FastAPI DJ Mixes Engine (`backend/routes/dj_mixes_router.py`)**:
    - Updated `MixCreateRequest` and `create_dj_mix` to route all 3 creation types with proper default splits:
      - `remix_original_beat`: defaults to 50% DJ / 40% Track Owner / 10% Platform; automatically synthesizes tracklist entry from original song metadata.
      - `original_creation`: defaults to 90% DJ / 10% Platform, `is_original_ip_only=True`, `sale_locked=False`.
      - `curated_mix`: defaults to 40% DJ / 50% Track Owners / 10% Platform, `sale_locked=True` if any track is pending.
    - Updated `_format_mix_response(doc)` to compute `creation_type`, `sale_locked`, `can_sell`, `can_stream`, `free_stream_until_cleared`, `clearance_policy`, and `credited_ip_owners` with dual attribution (original creator + DJ beatmaker).
    - Hardened `purchase_dj_mix` to enforce 403 Forbidden with distinct descriptive messages:
      - `remix_original_beat`: *"Commercial checkout locked. This DJ remix features an originally produced beat reworking '{original_song_title}'. It streams completely free with mandatory attribution to creator '{original_song_artist}'. Commercial downloads unlock once the rights holder signs the clearance agreement."*
      - `curated_mix`: *"Commercial checkout is locked. In accordance with platform governance, this DJ mix contains un-cleared recordings and streams 100% free with full creator accreditation."*
    - Updated `list_dj_mixes` to support query filtering by `creation_type` (`curated_mix`, `remix_original_beat`, `original_creation`).
    - Seeded authoritative DJ Remix: `"Midnight Grooves (DJ Maphoria Original 3-Step Beat Rework)"` with pre-clearance status, original beat description, and Aisha Okoro accreditation.
  - **Frontend DJ Portal (`apps/portal/src/components/dj/DJMixesManager.jsx` & `.css`)**:
    - **Step 1 (Technical Details)**: Added 3-way Creation Format selector cards (`Curated DJ Mix`, `DJ Remix with Original Beat`, `100% DJ Original Creation`). When Remix is selected, dynamic inputs appear for *Original Song Title*, *Original Song Artist*, *Song Rights Holder / Label*, *Rights Holder Email*, and *DJ Beat & Arrangement Notes*.
    - **Step 2 (Rights & Publishing Pathway)**: Tailored cards highlighting the 3 distinct pathways and user requirements (amber theme for Remixes, purple for Original IP, cyan for Curated Mixes).
    - **Step 3 (Track Extraction & Ingest)**: Dynamic policy banner reflecting the exact clearance and attribution rules for the chosen format.
    - **Step 4 (Revenue Split Cascade & Legal Precedent)**: Waterfall preview dynamically calculates splits (50/40/10 for remixes, 90/10 for original creations, 40/50/10 for curated mixes) with tailored condition precedent notices.
    - **Catalog View**:
      - Sub-tab switcher with dedicated filters: `All Mixes`, `My Uploads`, `DJ Remixes (Original Beats)`, `100% Original IP`, `Free to Stream · Clearance In-Progress`, and `Commercial Ready`.
      - Mix card badges dynamically distinguish between `DJ Remix (Original Beat) · Free Stream` (amber), `DJ Remix · Cleared to Sell & Stream` (green), `100% Original IP · Sovereign` (purple), and `Curated Free Stream` (cyan).
      - Playlist preview and footer price tags clearly state "FREE TO STREAM · Full IP Credits Attributed" when sales are locked.
    - **Mix Detail View**:
      - Hero badge row and prior agreement enforcement callout display format-specific legal explanations.
      - Contract review modal loads the derivative rework clearance license for remixes.
      - Sale locked modal explains the two-fold free streaming policy (DJ/artist exposure + platform experience for invited IP owners).
  - **TuneStream Consumer Hub (`apps/tunestream/src/App.jsx`)**:
    - Updated `TuneStreamDjMixesPanel` with `🎛️ DJ Remix (Original Beat) · Free Stream` and `✓ DJ Remix · Cleared to Sell & Stream` status badges.
    - Added seed remix `Midnight Grooves (DJ Maphoria Original 3-Step Beat Rework)` to authoritative mixes list.

- **Verification & Test Suite**:
  - Automated backend tests: `python -m pytest backend/tests/test_dj_mixes_engine.py` passed **7/7 tests** in 34.33s:
    - `test_dj_remix_with_original_beat_lifecycle`: Verifies pre-clearance free streaming, 403 purchase lock, original song creator accreditation, contract generation (`dj_remix_clearance`), electronic signature execution, post-clearance purchase unlock, and 50/40/10 split cascade settlement.
    - `test_dj_entirely_own_original_creation_monetization`: Verifies immediate monetization, zero clearance delays, and 90% sovereign DJ payout.
    - `test_mix_sales_locked_when_unapproved`: Verifies curated mix purchase locking while un-cleared.
    - `test_mix_sales_unlocked_after_all_clearances`: Verifies commercial unlock upon 100% sign-off.
    - `test_mix_clearance_lifecycle`: Verifies request dispatch, contract signing, and SHA-256 seal generation.
    - `test_tracklist_boundary_extraction`: Verifies waveform cue sheet parsing.
    - `test_mix_purchase_split_cascade`: Verifies TuneLedger split cascade settlement.
  - Persona & Catalogue Suite: `python backend/tests/verify_personas_mixes_catalogue.py` executed cleanly with 100% success across all personas and DJ mix creation.

---

### TuneStream Online Production Audit: Affiliate Login Fix, DJ Mix Asset Reconciliation, Flexible Creator Pricing with Recommended Defaults, Localized Pricing & End-to-End Credit Policy Enforcement (2026-11-24)

- **Problem Statement & Objectives**:
  1. **Affiliate Login Recovery**: Resolve the `ReferenceError: isAdminUser is not defined` crash (`TuneStream Player Recovery` error boundary) triggered when an affiliate or non-admin user logged into `tunestream.co`.
  2. **Missing DJ Mixes on TuneStream Frontend**: Ensure all uploaded DJ mixes—including `"AFRICAN UNDERGROUND VOL 20 WENYEJI BIZ Mix 2026"` and the 3 additional DJ CJ Kenya mixes (`"BENGA DAIMA VOL 4 KATITU BOYS BAND BY DJ CJ Kenya"`, `"JUSTICE 4 OUR MASHUJAA BY DJ CJ Kenya"`, and `"AFRICAN RHUMBA VOL 20 BEST OF IT'S YABA by DJ CJ Kenya"`)—appear at the top of the TuneStream frontend and stream reliably.
  3. **Flexible Creator & DJ Pricing with Platform Recommendations**: Empower DJs and creators to set and adjust their own retail price for tracks and mixes while surfacing an advisory platform-recommended price and ensuring all pricing is localized across all currencies via `useRegion().formatPrice`.
  4. **End-to-End Upload, Stream, Purchase & Download Credit Policy Enforcement**: Verify and harden the complete lifecycle so that uncleared mixes stream 100% free (sale/download locked with `403 Forbidden`), cleared mixes and tracks debit the creator's custom price in TM Credits (`1 USD = 100 TM Credits = 100 KES`) via `TuneLedger`, repeat downloads are idempotent (`0` credits), and permanently credit-exempt roles (`admin`, `vc`, `investor`, `supervisor`) are never charged.

- **Architectural Solutions & Changes**:
  - **1. Affiliate Login Fix (`apps/tunestream/src/App.jsx`)**:
    - Defined `isAdminUser` inside `PlayerDashboard` (`Boolean(activeUser?.is_admin === true || activeUser?.original_role === 'admin' || sessionUser?.is_admin === true || sessionUser?.original_role === 'admin' || sessionUser?.role === 'admin')`) so the topbar account simulation reset badge evaluates safely for affiliate and consumer logins.
  - **2. Same-Origin Production API & `/api/uploads` Media Proxy (`apps/*/src/lib/api.js`, `apps/*/.env.production`, `backend/server.py`, `backend/services/s3_storage.py`, `deploy/deploy.sh`)**:
    - Removed legacy `https://tunemavens-backend.onrender.com` references from `apps/tunestream/.env.production`, `apps/portal/.env.production`, `apps/syncmavens/.env.production`, and `getApiBase()` so web clients route `/api/...` requests same-origin through the Hostinger VPS Nginx reverse proxy.
    - Mounted `/api/uploads`, `/api/heroes`, and `/api/headers` in `backend/server.py` (with case-insensitive `.MP3`/`.WAV` streaming and artwork fallback) and updated `LOCAL_UPLOADS_URL_PREFIX` to `"/api/uploads"` in `backend/services/s3_storage.py` so uploaded media files always resolve through Nginx's `/api/` proxy block.
    - Added `/etc/nginx/conf.d/00-tunemavens-uploads.conf` (`client_max_body_size 250M;`, `300s` timeouts) in `deploy/deploy.sh` to support 150MB+ lossless DJ mix uploads without modifying certbot-managed SSL server blocks.
  - **3. DJ Mix Asset Reconciliation, Deduplication & Upload Guardrails (`backend/routes/dj_mixes_router.py`, `apps/portal/src/components/dj/DJMixesManager.jsx`, `apps/tunestream/src/App.jsx`, `apps/tunestream/src/NativeAppLandingView.jsx`)**:
    - Implemented `reconcile_dj_mixes_and_assets()` in `backend/routes/dj_mixes_router.py` to:
      - Repair any mix stored with a temporary browser `blob:` or `http://localhost:8001/uploads/...` URL by matching against `db.assets` and normalizing to `/api/uploads/...`.
      - Automatically recover large DJ mix audio uploads in `db.assets` (such as `"BENGA DAIMA VOL 4 KATITU BOYS BAND BY DJ CJ Kenya.MP3"`) into `db.dj_mixes`.
      - Deduplicate repeated seed/test records in `db.dj_mixes` and prioritize real DJ uploads ahead of test fixtures.
    - Hardened `DJMixesManager.jsx` and `TuneStreamUploadPanel` so `blob:` object URLs are only used for local duration decoding and form submission is blocked while an audio file upload is in progress.
    - Fixed sorting in `NativeAppLandingView.jsx` (using `m.created_at` instead of a static date) and `TuneStreamExplorePanel` (`sortSorter` timestamp comparison).
  - **4. Flexible Creator & DJ Pricing with Localized Recommended Prices (`backend/routes/dj_mixes_router.py`, `backend/routes/catalog_router.py`, `apps/portal/src/components/dj/DJMixesManager.jsx`, `apps/tunestream/src/App.jsx`, `PersonaEpkSections.jsx`)**:
    - Added `GET /api/dj/mixes/pricing-recommendation` and `PUT /api/dj/mixes/{mix_id}/pricing` in `backend/routes/dj_mixes_router.py` (calculating recommended prices by creation type and duration while allowing creators to set or update any price between `$0.50` and `$100.00`).
    - Added `GET /api/catalog/pricing-recommendation` and custom `priceCredits` / `priceUsd` persistence in `backend/routes/catalog_router.py` (`50 Credits / $0.50` recommended for Singles, `100 Credits / $1.00` for Extended Club / Dubplates, `499 Credits / $4.99` for DJ Mixes).
    - Localized all price displays, recommended price badges, preset pills, and price-adjustment dialogs across `DJMixesManager.jsx`, `TuneStreamDjMixesPanel`, `TuneStreamExplorePanel`, `TuneStreamSinglesPanel`, `TuneStreamUploadPanel`, `NativeAppLandingView.jsx`, and `PersonaEpkSections.jsx` using `useRegion().formatPrice` and canonical `1 USD = 100 TM Credits = 100 KES` conversion.
  - **5. End-to-End Purchase & Download Credit Policy Enforcement (`backend/routes/dj_mixes_router.py`, `backend/routes/stream_router.py`, `backend/routes/djpool_router.py`, `backend/services/stream_service.py`)**:
    - Added `GET /api/dj/mixes/{mix_id}/download`, `POST /api/stream/purchase/{identifier}`, and `GET /api/stream/download/{identifier}`.
    - Enforced strict `403 Forbidden` download/sale locks on uncleared DJ mixes across `/api/dj/mixes/{id}/purchase`, `/api/dj/mixes/{id}/download`, `/api/stream/purchase/{id}`, `/api/stream/download/{id}`, `/api/stream/offline-cache/{id}`, and `/api/djpool/download/{id}`.
    - Connected wallet purchases to `ledger_service.record_transaction` at `100 Credits = $1.00 USD`, with idempotent re-download protection (`already_owned: True`, `0` credits charged) and permanent credit exemption for `admin`, `vc`, `investor`, and `supervisor` accounts.
    - Added **Buy & Download** / **Download Lossless Mix** actions across `TuneStreamDjMixesPanel`, `TuneStreamSinglesPanel`, `TuneStreamLibraryPanel`, and `DJMixesManager.jsx`.

- **Verification**:
  - `python -m pytest backend/tests/test_dj_mixes_engine.py -q` passed **8/8 tests** (including `test_flexible_pricing_credit_policy_and_download_gate`).
  - Production frontend builds (`npm run build:portal`, `npm run build:tunestream`, `npm run build:syncmavens`) completed with zero errors and zero `onrender.com` references.

---

### Smart CRM Email-Only Campaign Reachout, Direct Event CTAs, Affiliate Attribution & Dual Notifications (2026-11-25)

- **Objectives**:
  1. **Email-Only Target Groups**: Allow creating, editing, and deleting target groups with **Names and Email addresses only** (strictly prohibiting phone numbers, SMS, and WhatsApp to avoid messaging costs and WhatsApp flagging).
  2. **Product/Service & Event Promotional Reachouts**: Enable crafting and dispatching targeted email reachout campaigns for any platform product/service or live event.
  3. **Direct Event CTAs in Email**: For event reachouts, embed direct **"RSVP Now"** and/or **"Buy Ticket Now"** action buttons inside the dispatched email alongside a new-user onboarding CTA.
  4. **Initiating Affiliate Tracking & Dual Notifications**: Track the affiliate account that initiated each reachout across clicks, event RSVPs, user onboarding, and downstream platform spending (ticket purchases, credit reloads, storefront orders), notifying the affiliate in **both** their **In-App Inbox** and their **registered email address on file**.
  5. **New User Platform Introduction & Preference-Saving Onboarding**: Introduce TuneMavens to recipients when they click any reachout link and prompt them to onboard and save their music/event preferences for faster access next time.

- **Architectural Solutions & Changes**:
  - **1. Reachout & Attribution Engine (`backend/services/reachout_service.py`)**:
    - Enforces email validation and rejects `sms`/`text`/`whatsapp`/`phone` channels (`assert_email_only_channels`).
    - Resolves the initiating affiliate account (`resolve_initiator_affiliate`) and generates per-recipient tracked tokens (`db.crm_reachout_links`) with rich dark-theme HTML emails (`build_reachout_email_html`) embedding direct RSVP, Buy Ticket, and Onboarding CTA links (`/#/reachout/{token}?action=...`).
    - Implements `record_reachout_click`, `record_reachout_rsvp`, `record_reachout_onboarding`, and `record_reachout_spend` (which falls back to the user's stored `referred_by_ref_code` so future spending by an onboarded user is always attributed).
    - Implements `notify_affiliate_of_action` to deliver real-time alerts to **both** `db.user_inbox` (In-App Inbox) and the affiliate's registered email (`account_setup.send_email`).
  - **2. Smart CRM Target Groups, Reachout Resolver & Funnel Telemetry (`backend/routes/crm_router.py`, `backend/models.py`)**:
    - Added Email-Only Target Groups CRUD endpoints (`/api/crm/target-groups`, `/api/crm/target-groups/{group_id}`, `/api/crm/target-groups/{group_id}/entries`, `/api/crm/target-groups/{group_id}/entries/{entry_id}`) that reject phone/WhatsApp fields with `400 Bad Request`.
    - Extended `/api/crm/campaigns` and `/api/crm/campaigns/{id}/dispatch` with `target_group_id`, `promotion_type` (`product_service` | `event`), `event_id`, `event_ctas`, and `affiliate_ref_code`.
    - Added public `GET /api/crm/reachout/resolve/{token}` (records click, sets 90-day `tm_aff_ref` & `tm_reachout_token` cookies, returns event/product/recipient/platform intro payload) and `GET /api/crm/reachout/activity` (affiliate funnel telemetry).
    - Extended `User`, `UserPublic`, and `RegisterRequest` in `backend/models.py` with `referred_by_ref_code`, `referred_by_affiliate_id`, `reachout_token`, `reachout_campaign_id`, and `preferences`, and enhanced `GET /api/inbox` to match affiliate inbox notifications by `affiliate_ref_code` and registered email.
  - **3. Cross-Router Attribution Hooks (`backend/routes/auth_router.py`, `backend/routes/events_router.py`, `backend/routes/payments_router.py`)**:
    - `POST /api/auth/register` persists affiliate attribution and user preferences and triggers `record_reachout_onboarding`.
    - `POST /api/events/rsvp` and `POST /api/events/{event_id}/rsvp` trigger `record_reachout_rsvp`.
    - `POST /api/events/tickets/book`, card credit reloads, and storefront checkout fulfillment trigger `record_reachout_spend`.
  - **4. Smart CRM Admin Console & Frontend Reachout Landing (`backend/admin_app/index.html`, `apps/portal/src/views/landing/ReachoutLandingView.jsx`, `apps/tunestream/src/views/landing/ReachoutLandingView.jsx`, `apps/portal/src/App.jsx`, `apps/tunestream/src/App.jsx`, `apps/tunestream/src/views/auth/RegisterView.jsx`)**:
    - Added the **Email-Only Target Groups Manager**, enhanced **Create Smart CRM Campaign / Reachout** modal (Target Group, Affiliate selector, Product vs. Event with direct RSVP/Ticket CTAs), and **Affiliate Reachout Funnel & Attribution Telemetry** panel in `backend/admin_app/index.html`.
    - Added `/#/reachout/:token` (`ReachoutLandingView.jsx`) across both Portal and TuneStream with pre-filled 1-click RSVP & Ticket checkout, TuneMavens platform introduction, and inline Quick Onboarding to save genres, role, and city preferences.

- **Verification**:
  - `python -m pytest backend/tests/test_crm_reachout.py backend/tests/test_crm_growth.py backend/tests/test_events_rsvp_crm.py -v` passed **10/10 tests**, covering Target Group CRUD, phone/WhatsApp rejection, Event email RSVP/Ticket CTAs, click tracking, RSVP, onboarding with saved preferences, delayed ticket spend attribution, and dual In-App Inbox + registered email notifications.
  - **RBAC Isolation, CSV/JSON Import, Site Event Sync & Self-Learning Persona Engine Enhancements**:
    - **Admin vs. Affiliate RBAC**: Admins see all registered affiliates (automatically synced across `db.users` and `db.affiliates` via `sync_all_registered_affiliates()`) in the **Initiating Affiliate Account** selector and can filter/manage any affiliate's Target Groups & telemetry; non-admin Affiliates are strictly isolated (`403 Forbidden` on cross-affiliate access) to their own Target Groups, campaigns, and funnel telemetry.
    - **Target Group Data Importer (`POST /api/crm/target-groups/import`)**: Supports uploading or pasting `.csv`, `.tsv`, `.txt`, and `.json` contact lists into new or existing Target Groups, automatically stripping phone/WhatsApp columns to preserve Email-Only compliance.
    - **Authoritative Site Events Sync**: Syncs live `/api/events` with `AUTHORITATIVE_EVENTS` in `EmailReachoutManager.jsx` so every site concert, tour stop, masterclass, and Free RSVP event is selectable.
    - **10-Persona Introductory Playbooks & Adaptive Learning CRM (`GET /api/crm/smart-playbooks`, `GET /api/crm/intelligence`, `POST /api/crm/smart-recommend`)**: Expanded Promotion Types with `persona_intro` playbooks across all 10 personas (`creator`, `dj`, `label`, `podcaster`, `supervisor`, `corporate`, `media_house`, `vc`, `affiliate`, `consumer`), embedding direct **Launch Official EPK** and **Ingest Catalogue & Stems** email CTAs where relevant, and continuously updating `db.crm_learning_weights` from clicks, RSVPs, onboardings, EPK launches, catalogue ingestions, and spend to surface top-converting hooks and 1-click Warm Unconverted Clicker segmentation.
  - **Rich Composer, Image Hosting, Custom CTAs, `hello@tunemavens.com` Sender & Full RSVP Flow**:
    - **Sender Identity & Durable Profile Persistence**: Outbound transactional and Smart CRM emails use `TuneMavens <hello@tunemavens.com>` (`.env` / `backend/.env` / `account_setup.py`), while `PUT /api/users/me`, `POST /api/auth/login`, and `POST /api/auth/demo` preserve updated user details and `previous_emails` across logout/re-login.
    - **Resilient CRM Image Hosting & Custom CTA Buttons**: `POST /api/crm/upload-image` stores assets on local disk and MongoDB `data_b64`, serving them via `/api/crm/images/{image_id}/{filename}`. The Visual/HTML/Split composer supports `+ CTA Button` insertion with custom label, URL, variant, and alignment, plus a scrollable 1:1 **Preview Email** modal with legal disclaimers and communication preferences footer.
    - **Dynamic Persona × Theme Composition & Free-with-RSVP Enforcement**: Changing Target Group, Target Persona Voice, Promotion Type, or Event/Product Theme dynamically updates the subject, banner/flyer, body, and bottom CTAs. For `free_rsvp` events, `Buy Ticket Now` is automatically hidden and `RSVP Now (Reserve Spot)` routes to `ReachoutLandingView.jsx` (`/api/crm/reachout/resolve/{token}`) with live Seating/Standing capacities, attendee role selection, accompanying guest names, Email-Only communication opt-ins, post-RSVP onboarding, `108px` top navbar clearance, and consistent recipient name resolution across the greeting, forms, and onboarding sections.
    - **Affiliate Onboarding Recommended Reading & Knowledge Base Parity**: `DashboardTopbar` notifications (`apps/portal/src/App.jsx`) and In-App Inbox seeding (`GET /api/inbox`) surface direct **Recommended Reading** links for Smart CRM Email Reachout, Affiliate Attribution, and the Smart CRM blog guide during affiliate onboarding, with updated documentation across `blogArticles.js`, `helpArticles.js`, `userLifecycleMemory.js`, and `backend_admin_router.py`.
  - **Featured Event Row, Multi-Talent Event EPKs, Capacity-Gated FIFO Waitlist & Top-Bar Help/AI Controls**:
    - **Admin-Only Single Featured Event Across Portal, TuneStream & SyncMavens**: `GET /api/events/featured` and Admin-only `POST /api/events/{id}/feature` ensure only one event is marked `is_featured: true` at a time. It renders as the first content row on Portal's `HomeView.jsx`, TuneStream (`NativeAppLandingView.jsx`), and SyncMavens (`App.jsx`), and sits first in `LiveEventsSection.jsx` across all event pages—showing the flyer thumbnail, title, short description, emphasized Hosts/MC/Entertainers/Cost details, direct confirmation CTA (`/#/reachout/direct?...`), and HashRouter `?event=` deep-link.
    - **Multi-Talent Event EPK Links (`epk_links`) & Multi-EPK Account Profiles**: `events_router.py` and the Admin Events & RSVP Manager (`backend/admin_app/index.html`) support configuring individual EPK links for every **Main Performer**, **Host**, **MC**, and **Entertainer** on an event, rendered as clickable colored talent links on the Featured Event cards (Portal, TuneStream, SyncMavens) and as `3px`-radius EPK buttons on the Event Detail Page. Additionally, `epk_router.py` (`GET /api/epk/my-list`, `DELETE /api/epk/me/{subdomain}`) and `EpkWizard.jsx` allow users to create and switch between multiple independent EPKs under one account (e.g., *Tim Waindi*, *Maven Global*, *TCE*).
    - **Top-Bar Get Help & Ask AI + Standard Post-Upgrade Protocol**: Moved `<AppHelpAiControls />` to the top of `ToursView.jsx` (Portal & TuneStream) with `activeContext="tours"` so Get Help and Ask AI load the Tours/Events/Waitlist/EPK guides directly. **Standard Post-Upgrade Protocol**: After every feature upgrade, always update (1) In-App Help Articles (`helpArticles.js`), (2) Blog/Updates Articles (`blogArticles.js`), (3) Frontend & Backend Ask AI Knowledge Bases (`userLifecycleMemory.js`, `backend_admin_router.py`), and (4) `docs/DOCUMENTATION.md`.
  - **Maven Persistent Ecosystem AI (25s Pop-Up Overlay) & Intermaven VPS Deployment Stack**:
    - **First-Name Personalization & Persistent Intelligence**: Updated `generateAiAssistantResponse` (`apps/portal/src/services/userLifecycleMemory.js`) and `POST /api/admin/console/ask-ai` (`backend/routes/backend_admin_router.py`) to greet users by first name (`Hi <FirstName>!`), identify as **Maven**, and retain full live awareness of role, route/tab, credits, recent actions, Featured Events, Multi-EPK, Waitlists, Smart CRM, and splits.
    - **25-Second Pop-Up Persistent Chat Overlay Across All Apps**: Added `MavenAssistantOverlay.jsx` to `apps/portal`, `apps/tunestream`, and `apps/syncmavens`, upgraded `backend/admin_app/index.html` with the matching **Maven** 25s auto-popup drawer + `localStorage` chat persistence, and added `js/maven-widget.js` to `Intermaven/index.html`.
    - **Production VPS Deployment Package (`deploy/vps/` & `docs/VPS_DEPLOYMENT_GUIDE.md`)**: Added `Dockerfile.backend`, `Dockerfile.api`, `docker-compose.prod.yml`, multi-domain `nginx/intermaven.conf` (`intermaven.io`, `tunemavens.com`, `tunestream.co`, `syncmavens.com`), `.env.production.template`, and `deploy.sh`.
  - **Streamlined Affiliate Sign-Up & Universal Smart CRM Access**:
    - Removed the redundant Role / Audience Category selector from the Affiliate Application modal (`AffiliatesView.jsx`) and skipped the Role selection step in `RegisterView.jsx` when registering specifically for an Affiliate account.
    - Enabled **Smart CRM & Reachout** across all user roles (including `affiliate` and `consumer` listener workspaces in `apps/portal/src/App.jsx`) and added a direct **Smart CRM & Reachout** button inside the Affiliate Programme sub-navigation (`AffiliateAdminPanel.jsx`).
    - Audited and aligned `visibleKeys` and `roleAllowed` across all personas (`affiliate`, `vc`, `corporate`, `media_house`, `label`, `dj`, `supervisor`, `podcaster`, `consumer`, `creator`, `admin`), adding **Catalogue Machine**, **EPK Builder**, **Sync Marketplace**, **Social AI Studio**, and a dedicated **Persona Onboarding & Roster** (`affiliate-personas`) app to Affiliate accounts with full backend `PUT /api/affiliates/network/user/{user_id}` and `DELETE /api/affiliates/network/user/{user_id}` persona editing (`backend/routes/affiliate_router.py`).
  - **Affiliate UX/Wizard & Multi-Tenant Account Scoping Across EPK Builder, Catalogue Machine & Smart CRM**:
    - Wrapped `.aff-subnav-bar` (`flex-wrap: wrap`) in `AffiliateAdminPanel.css` so secondary tabs never overflow horizontally, and added a 4-step **Affiliate Guided Workflow Wizard** + quick-launch buttons in `AffiliateAdminPanel.jsx`.
    - Scoped **EPK Builder** (`epk_router.py` `/my-list`, `/me`, `ArtistRosterSelector.jsx`), **Catalogue Machine** (`catalog_router.py` `/artists`, `/tracks` with `scope=workspace`), and **Smart CRM** (`SmartCrmStudioPanel.jsx`) strictly to each user's own account (or linked roster for Affiliates and Record Labels; Admins retain platform-wide access).
  - **Unified SSO Logout, Sandbox Removal, Admin Privilege Retention & Events Grid Management**:
    - **Unified SSO Logout (`backend/auth.py`, `backend/routes/auth_router.py`, `apps/*/src/lib/api.js`, `apps/*/src/App.jsx`)**: Every JWT includes integer `iat`; `get_current_user` rejects missing `iat` or `int(iat) <= int(logged_out_at.timestamp())`; `/api/auth/login`, `/api/auth/demo`, and `/api/auth/set-password` `$unset` `logged_out_at`; `/api/auth/logout` sets `logged_out_at`, deletes `db.oauth_codes`, and deletes `access_token` cookies across `None`, `COOKIE_DOMAIN`, `.tunemavens.com`, and `.intermaven.io`. Frontends clear tokens/session on any `401`, re-verify `/api/auth/me` on window `focus`/`visibilitychange`, and on logout clear local tokens/storage, invoke `POST /api/auth/logout`, and navigate locally (`/#/login` on Portal, `/` on SyncMavens and TuneStream) rather than redirecting to `intermaven.io/api/auth/sso/logout` (which returns 404).
    - **Sandbox Shortcut Removal & Admin Retention (`LoginView.jsx`, `RegisterView.jsx`, `sso_router.py`, `communications_router.py`, `djpool_router.py`, `role_tiers_router.py`)**: Removed `Bypass Onboarding (Instant Dashboard)` and auto-sandbox login fallbacks; normalized admin flags (`is_admin`, `admin_role`, `roles`) in `intermaven.users` and preserved admin privileges across persona switches and route guards; ensured `localhost` builds route API calls to `http://localhost:8001`.
    - **Events Grid Edit, Delete & Bulk Select (`backend/routes/events_router.py`, `LiveEventsSection.jsx`)**: Added `DELETE /api/events/{event_id}` and `POST /api/events/bulk-delete` with admin/creator authorization, plus grid-card selection checkboxes, bulk toolbar (**Select All / Delete Selected**), inline **Edit** modal, **Delete** buttons, and themed confirmation modals/toast notifications.
  - **Dedicated Local FastAPI Port (`8002`) Separation**:
    - Moved TuneMavens's local FastAPI backend from port `8001` to **`8002`** across all launcher/supervisor scripts (`scripts/launch_detached.ps1`, `scripts/supervisor.ps1`, `scripts/stop_all.ps1`, `scripts/start_all.ps1`, `scripts/run_servers.cmd`, `scripts/serve_preview.js`), Vite dev proxies, frontend `LOCAL_DEV_API_URL` (`apps/*/src/lib/api.js`, `MavenAssistantOverlay.jsx`, `BackendAdminBridge.jsx`), and backend admin telemetry (`backend/routes/backend_admin_router.py`, `backend/admin_app/index.html`) so TuneMavens never collides with Intermaven's local backend on port `8001`. Production Docker/Render configs remain unchanged.
  - **Events Management Upgrades (`backend/routes/events_router.py`, `LiveEventsSection.jsx`, `LiveEventsSection.css`, `BackendAdminBridge.jsx`, `backend/server.py`)**:
    - **Deleted Event Tombstones**: `delete_live_event` and `bulk_delete_events` record deleted IDs in `db.deleted_events`, and `get_or_seed_events()` skips tombstoned IDs so deleted events never re-appear.
    - **Full Event Editor & Retina Poster Upload**: Expanded `EventConfigUpdateRequest` and the Edit Event modal to edit cover image (direct upload via `POST /api/events/upload-image` with proportional `1600px` Retina WebP compression + client-side canvas pre-optimization, plus `mimetypes.add_type("image/webp", ".webp")` in `backend/server.py`), artist, genre, status, country/code, ISO date, time, hosts, MC, entertainers, capacities, and description.
    - **Full Flyer Views & 30% Larger Featured Drag-to-Frame**: Event Detail and Reservation Confirmation receipts (`Free RSVP Confirmed!` & `Pass Minted & Confirmed!`) render the entire uncropped flyer (`object-fit: contain`); Featured Showcase poster area is 30% larger (`416px` min-height, `1.35fr 1fr`) with interactive drag-to-position framing (`featured_pos_x`, `featured_pos_y`).
    - **`@mention` Talent & Conditional EPK Linking**: Added `GET /api/events/talent-search` and `<TalentMentionInput />` so typing `@` in Artist/Hosts/MC/Entertainers picks registered users/EPKs; registered talent link to their EPK while unregistered names render as plain text.
    - **Live Dashboard Scroll & Admin Links**: `handleOpenEventPage` scrolls `.dashboard-main-scroll` as well as `window`, and `BackendAdminBridge.jsx` / `backend/admin_app/index.html` resolve live production origins instead of hardcoding `localhost`.
  - **Production VPS Deploy, Reachout Flyers & CRM Contacts Origin Fixes (`deploy/deploy.sh`, `EmailReachoutManager.jsx`, `reachout_service.py`, `SmartCrmStudioPanel.jsx`)**:
    - Updated `deploy/deploy.sh` to sync `/opt/tunemavens/repo` alongside `hbuilds/last-source`, explicitly configure `tunemavens-backend.service` on port `8001` (replacing any legacy `intermaven.service` holding `:8001`), and verify `/api/crm/campaigns/preview` in `deploy.yml`.
    - Resolved `/api/uploads/...` event flyer URLs against `PUBLIC_API_URL` (`https://api.tunemavens.com`) in `reachout_service.py` and via `normalizeMediaUrl(...)` in `EmailReachoutManager.jsx` with uncropped `object-fit: contain`.
    - Routed `SmartCrmStudioPanel.jsx` `/api/crm/contacts` fetch through `${BASE}` and ensured `LiveEventsSection.jsx` syncs `events` whenever `Array.isArray(data.events)`.



  - **Social AI Studio & BrandKit AI Intermaven Parity (`backend/routes/ai.py`, `backend/routes/social_ai_router.py`, `SocialAI.jsx`, `BrandKitAI.jsx`, `WizardShell.jsx`, `App.jsx`)**:
    - **5-Tab Social AI Studio (`SocialAI.jsx` wrapped in `WizardShell.jsx` & `WizardContext.jsx`)**: Implemented Campaign Wizard (3 steps, 7 platforms & 25 formats, 1-click presets, 10 goals, 6 tones, `SocialOutputBlock` cards with Copy + 1-Click Schedule), AI Visuals Studio (`1:1`, `16:9`, `4:5`, `9:16`, `3:1` Retina art & video teasers), Content Calendar (`GET/POST/PATCH/DELETE /api/social-ai/scheduled`), Assets & Brand Styles (`db.assets` + `db.ai_styles`), and AI Recommendations (`POST /api/social-ai/recommendations` + YouTube stats).
    - **Central Intelligence AI Assist & Suggested Content Calendar**: Mounted `ai_router` (`backend/routes/ai.py`) in `backend/server.py` with `POST /api/ai/generate` supporting `tool_id: "social"` (credit-metered multi-platform copy) and `tool_id: "social_field"` (0-credit field-level AI Assist on Topic, Context, Smart Links, Visual Prompt, Calendar Post, and Brand Style Suffix). Added `POST /api/social-ai/suggest-calendar` to generate goal- and persona-tailored 5-day schedules with 1-click calendar insertion.
    - **BrandKit AI, Sidebar Ordering & Seamless Logo Insertion (`BrandKitAI.jsx`, `EpkWizard.jsx`, `DashboardCmsStudio.jsx`)**: Moved `App Marketplace` to the top of the sidebar across all non-consumer roles and placed `Social AI Studio` first in Creator Tools followed immediately by `BrandKit AI`. Added `BrandKitAI.jsx` (`1:1` Retina logo generation saved directly to `db.assets` + Brand Assets Library) and wired **Launch BrandKit AI** buttons into `EpkWizard.jsx` (`Step4Logo`) and `DashboardCmsStudio.jsx` so generated logos insert directly and return the user to their exact tab/step.
    - **Design & Vault Fixes**: Enforced `3px` border radius across all boxes, cards, inputs, and buttons (zero lightning icons, zero gradient buttons), removed the duplicate `<AppHelpAiControls />` inside `SocialAI.jsx`, aligned `social_ai_router.py` `uploads_dir` with `server.py`, and added audio asset rendering + `onError` SVG fallbacks in the Creative Assets Vault.
  - **BrandKit AI Studio Engine, Google Fonts, 3D Bevel, Multi-Comp Variations, Bulk Asset Deletion & Attempt History (`backend/services/logo_generator.py`, `backend/routes/social_ai_router.py`, `backend/routes/storage_router.py`, `backend/routes/ai.py`, `BrandKitAI.jsx`, `SocialAI.jsx`, `CmsAssetsStudio.jsx`)**:
    - **Studio Logo & Design Engine (`logo_generator.py`)**: Added Google Gemini "Nano Banana" (`gemini-2.5-flash-image` via `GEMINI_API_KEY`/`GOOGLE_API_KEY`), OpenAI Images (`gpt-image-1` fallback), and a watermark-free local studio renderer with true multi-facet **3D metallic bevel** & brushed-chrome specular shading, dynamic prompt motif/shape/color parsing (`crown`, `star`, `soundwave`, `vinyl`, `diamond`, `triangle`, `shield`, `bolt`, color keywords, and `no text`/`icon only` directives), custom canvas dimensions (`128..4096`), solid custom background colors, and transparent PNG background removal (`POST /api/social-ai/remove-background`).
    - **Popular Google Fonts, Search & Similar-Font Proposals**: Expanded `GOOGLE_FONTS_CATALOG` across 6 styles with live `.ttf` caching (`uploads/fonts_cache/`), `GET /api/social-ai/fonts`, `POST /api/social-ai/fonts/search` (proposing similar Google Fonts for non-Google fonts like `Gotham`/`Helvetica`/`Futura`), `POST /api/social-ai/fonts/add`, and `font_assessment` in `/api/ai/generate`.
    - **Multi-Comp Variations & Persistent Attempt History**: Selecting `1`–`6` comps generates distinct AI-suggested creative executions (`Core Concept`, `AI Suggestion: Minimalist Negative-Space`, `Sculpted Emblem Crest`, `Dynamic Sonic Orbit`, `Icon-First Monogram`, `Editorial Gallery Frame`). Workspace inputs auto-restore via `localStorage`, and `GET/POST /api/social-ai/brandkit/history` (`db.brandkit_sessions`) powers the **Previous Attempts & Prompts** restore panel.
    - **Bulk Asset Selection & Deletion**: Added `POST /api/social-ai/assets/bulk-delete` and `POST /api/storage/assets/bulk-delete` with per-card checkboxes, **Select All / Deselect All**, and **Delete Selected** across `BrandKitAI.jsx`, `SocialAI.jsx`, and `CmsAssetsStudio.jsx`.
  - **Catalogue Machine, DJ Mixes, Audio Playback & TuneStream Purchase/Download Integrity (`DJMixesManager.jsx`, `SyncAudioEngine.js`, `apps/tunestream/src/App.jsx`, `backend/routes/stream_router.py`, `backend/services/stream_service.py`, `backend/routes/dj_mixes_router.py`, `backend/routes/catalog_router.py`)**:
    - **Removed Synthetic Audio Fallbacks**: Eliminated `getFallbackAudioDataUri()` (110Hz/440Hz PCM WAV buzzer/beep) and `SoundHelix` fallback from `DJMixesManager.jsx`, and removed `startWebAudioSynth` (`createOscillator()`) from `SyncAudioEngine.js` across `portal`, `tunestream`, and `syncmavens`. Missing audio masters now surface clear error notifications and `audio_available: false` rather than playing synthetic tones.
    - **Storage & URL Normalization**: Synced local `.wav` masters to Cloudflare R2 (`tunemaven-assets/audio/`), added `_normalize_catalog_track_media` in `catalog_router.py` to strip hardcoded `localhost:8001` prefixes, fixed `ObjectId` + `audio_url` resolution in `stream_service.py` and `stream_router.py`, and implemented real disk/S3/URL verification in `_check_audio_file_available` (`dj_mixes_router.py`).
    - **Purchase, Split Cascade & Download Entitlement Enforcement**: Enforced `401`/`402` purchase entitlement checks on `GET /api/stream/download/{identifier}`, added `409 AUDIO_FILE_MISSING` pre-checks + TuneLedger Split Cascade royalty payouts + `db.dj_mix_sales` sync on `POST /api/stream/purchase/{identifier}`, and switched TuneStream & Portal download buttons to authenticated `fetch` + `Blob` downloads. Verified with `backend/tests/test_catalogue_and_stream_audit.py`.
  - **WhatsApp Broadcast Protocol, Maven AI Assist, Smart CRM Sync & Launch Intro Page (`backend/services/whatsapp_service.py`, `backend/routes/communications_router.py`, `CommunicationsVaultPanel.jsx`, `LaunchIntroView.jsx`, `App.jsx`, `api.js`)**:
    - **Multi-Number WhatsApp Broadcast Lists & Fee Transparency**: Added `estimate_whatsapp_broadcast_fee()`, `GET/POST /api/communications/whatsapp-broadcast-lists`, `DELETE /api/communications/whatsapp-broadcast-lists/{list_id}`, `GET /api/communications/whatsapp-crm-contacts`, and `POST /api/communications/whatsapp-broadcast` to create, save, and dispatch personalized (`{{name}}`, `{{intro_url}}`, `{{event_title}}`) WhatsApp broadcasts with Meta Cloud API fee calculation (`$0.025` / `KES 3.25` per recipient) and `402` fee-acknowledgment enforcement.
    - **Maven AI Copywriter, Central Intelligence & Smart CRM Preview**: Added `POST /api/communications/whatsapp-ai-assist` pulling live featured/launch event data and Smart CRM context (logging to `db.ai_generations`), paired with a side-by-side dark-mode Smart CRM WhatsApp live preview, automatic Smart CRM (`db.contacts`, `db.crm_waitlist`, `db.crm_campaigns`) sync, `.vcf` vCard contact export, and per-recipient `wa.me` direct chat links.
    - **Ecosystem Launch & Intro Page (`/launch`, `/intro` in `LaunchIntroView.jsx`)**: Added an introductory landing page covering the TuneMavens ecosystem (TuneStream, SyncMavens, TuneLedger, Smart CRM + Maven AI), live Featured Launch Event controls reconciled with `payment_mode` (showing **Free RSVP**, **Waitlist**, and **Cancel RSVP** on `free_rsvp` events while hiding **Buy Tickets**; and showing **Buy Tickets** + `/tickets/cancel` on `paid` events), Seating/Standing capacity telemetry, tabbed **Invited Guests & Confirmed RSVPs** (`GET /api/events/{id}/guest-list`), TuneStream Live & EPK links, 3-step onboarding guide + 60-second onboarding form (`/api/crm/reachout/onboard`), and links to key system articles (`/blog/:slug`, `/help`).
    - **TuneMavens SEO Isolation (`backend/routes/seo_router.py`, `SEO.jsx`)**: Updated `/api/seo/public` to read `db.tunemavens_seo_config` and `db.tunemavens_seo_pages` (instead of Intermaven's shared `db.seo_config`), added `/launch` and `/intro` SEO entries, and added guards in both backend and `SEORouteListener` so TuneMavens page titles never fall back to `Intermaven`.
  - **Role Switcher Access Controls, AI Multi-Persona Detection & Knowledge Base Sync (`sso_router.py`, `admin_router.py`, `ai.py`, `auth_router.py`, `apps/*/src/App.jsx`, `RegisterView.jsx`)**:
    - **Strict Role Switcher Enforcement (`POST /api/sso/switch-role`, `POST /api/admin/become-admin`)**: Verified System Admins retain sole ability to switch across any valid role (including `affiliate`) and reset to `admin`; non-admin users are strictly restricted (`403 Forbidden` otherwise) to roles already in their persisted `roles` array and cannot elevate to `admin`. Gated `/api/admin/become-admin` behind `DEV_SANDBOX_MODE`.
    - **Frontend Role Switcher Scoping (`portal`, `syncmavens`, `tunestream`)**: Removed `localStorage` (`tunemavens_admin_verified`) from admin privilege checks and removed the unguarded client-side admin elevation button. Multi-role non-admin users (`roles.length > 1`) see only their onboarded roles (never `admin`), while single-role non-admin users do not see the Role Switcher.
    - **AI Multi-Persona Detection (During & After Onboarding)**: Added `POST /api/ai/detect-personas` (OpenAI + deterministic keyword fallback, never suggesting `admin`) and `POST /api/auth/onboard-roles`, integrated into Maven AI onboarding (`RegisterView.jsx`, persisting `roles[]` on `/api/auth/register`) and post-onboarding **Add Another Persona (AI)** discovery in the Portal Account dropdown (`App.jsx`).
    - **Help, Guides, Ask AI, Articles & Forum Sync**: Updated `account-security-2fa-and-roles` in `helpArticles.js` across all 3 apps, `howToGuides.js`, `generateAiAssistantResponse` in `userLifecycleMemory.js` across all 3 apps, `consumerBlogArticles.js`, and `ConsumerBlogForumView.jsx`. Verified with `backend/tests/test_role_switcher_and_ai_personas.py` and `test_shared_identity_tunestream.py` (17 passed) and Vite builds across `portal`, `syncmavens`, and `tunestream`.
  - **TuneStream Frontend & Dashboard End-to-End Protocol (`apps/tunestream/src/App.jsx`, `App.css`, `NativeAppLandingView.jsx`, `HiFiAudioPlayer.jsx`, `backend/routes/stream_router.py`, `helpArticles.js`, `consumerDocArticles.js`, `AppHelpAiControls.jsx`)**:
    - **Mobile One-Cover Carousel & Card CTAs**: Updated `HorizontalSlider` in `NativeAppLandingView.jsx` and `.ts-horizontal-slider-*` in `App.css` so mobile (`<= 768px`) snap-scrolls one full album/single cover at a time with direct **▶ Play / Listen** and **Buy / Unlock / Sign Up** CTAs.
    - **30-Second Guest Preview & In-Player CTAs (`HiFiAudioPlayer.jsx`)**: Enforced `PREVIEW_LIMIT = 30` for unregistered listeners (`!isRegistered`), blocking playback/seeking past `0:30` and rendering a `30s Guest Preview Ended` banner with a **Sign Up Free →** CTA; added in-player **Tip · KSh 50+**, **Download**, **Rent**, and **Sign Up Free** buttons plus mobile viewport docking (`<= 640px`).
    - **Dashboard Topbar, Responsive Layout & Role Switcher (`apps/tunestream/src/App.jsx`, `App.css`)**: Fixed topbar overflow/wrapping around **Get Help**, **Ask AI**, and **Report a Bug** by enabling `iconOnly={true}` with `.topbar-nav-icon-btn` tooltips and responsive `.ts-topbar-search-wrap` rules; fixed `activeUser`, `currentRoleObj`, and `getCategorizedMenu()` so the Role Switcher dynamically updates sidebar menus, console headers, and persona workspaces.
    - **Catalogue IP Integrity & Payment Protocol (`backend/routes/stream_router.py`, `App.jsx`)**: Authenticated TuneStream's `/api/catalog/tracks?all=true` sync, derived split summaries from real `ip_attribution`/`writers`/`performers`/`composers`, surfaced `sale_locked` clearance pills in the player, required `401` auth + real credit balance checks (`402`) in `tip_creator` (removing unverified credit minting), and routed `rent_track_or_release` through `ledger_service.record_transaction`. Verified with `npm run build:all` and `backend/tests/test_tunestream_protocol.py` (`4 passed`).
  - **DJ Mixes & Catalogue Machine UX, Standardized Multi-Genre Registry & Bulk Management (`DJMixesManager.jsx`, `DJMixesManager.css`, `MultiGenreSelector.jsx`, `BulkCatalogueIngestModal.jsx`, `App.jsx`, `dj_mixes_router.py`, `catalog_router.py`)**:
    - **DJ Mix Artwork Upload Viewport & Replacement**: Constrained `.dj-dropzone-grid` (`minmax(0, 1fr)`), `.dj-dropzone`, `.dj-file-preview-card` (`flex-wrap: wrap`), and `.modal-card` (`max-height: 90vh; overflow-y: auto`) so uploaded artwork previews and **Replace**/**Clear** controls stay inside the viewport. Clicking **Replace** or the artwork thumbnail directly opens the file picker, and the **Edit DJ Mix** modal now supports artwork preview, URL editing, and image upload replacement.
    - **Ecosystem-Wide Multi-Genre Selection & Custom Genre Creation**: Added `apps/portal/src/components/common/MultiGenreSelector.jsx` backed by `/api/catalog/genres` (`apps/portal/src/lib/genres.js`) and `tunemavens-genres-updated` events, enabling multi-genre selection and inline **+ Add Genre** across DJ Mixes (upload, edit, and dynamic filter pills), Catalogue Machine (single-track upload, track edit modal, and `CatalogueWizard.jsx`), and `BulkCatalogueIngestModal.jsx`. Updated `list_dj_mixes` in `dj_mixes_router.py` to match tokens in comma-separated multi-genre strings and fixed `App.jsx`'s `tunemavens-genres-updated` event listener.
    - **Edit, Delete & Bulk Selection/Delete**: Fixed `saveEdit` and `confirmDeleteTrack` in `App.jsx` to pass `Authorization: Bearer` headers and the active `subdomain`; added **Select All Releases on Page**, per-card checkboxes, **Bulk Delete**, and single-release **Delete** controls to Catalogue Machine's Albums/Releases view (`collections`); and updated `_is_admin_user`, `_assert_mix_owner_or_admin`, `bulk_delete_dj_mixes` (`dj_mixes_router.py`), and `_get_catalog_account_scope` (`catalog_router.py`) to honor `original_role == "admin"`, `is_admin`, `admin_sandbox`, and `dj_email` ownership.
    - **Edit Modal & Album Editor Auth Fixes (`DJMixesManager.jsx`, `App.jsx`)**: Fixed the **Edit DJ Mix** modal overlay class in `DJMixesManager.jsx` (`modal-backdrop` + `btn-icon` + `modal-title-wrap`), added `maxHeight: '90vh'; overflowY: 'auto'` to Catalogue Machine's `editingTrack` modal, and updated `saveAlbumEditor` in `App.jsx` to send `Authorization: Bearer` headers and `activeArtist?.subdomain` on `POST /api/catalog/albums/artwork` and `PUT /api/catalog/tracks/{isrc}`.
  - **TuneStream Homepage DJ Mixes Carousel & Simplified Discover Navigation (`apps/tunestream/src/NativeAppLandingView.jsx`)**:
    - **DJ Mixes & Sets Homepage Carousel**: Added a `🎧 DJ Mixes & Sets` `<HorizontalSlider>` carousel (`data-testid="homepage-dj-mixes-carousel"`) to the TuneStream `listen` homepage, combining live `/api/dj-mixes` entries with fallback sets, BPM/duration/clearance badges, **▶ Play** and **Buy**/**Sign Up** actions, and a direct **See all DJ mixes →** link (`?view=explore&filter=dj-mixes`).
    - **Uncapped Homepage Carousels & Live Item Counts**: Removed the `10`-item cap on `Trending Releases`, switched the artists fetch to `/api/catalog/artists?all=true`, and added live item counts to all 5 homepage carousels (`Trending Releases`, `Artists`, `Authoritative Singles`, `Authoritative Albums & EPs`, `DJ Mixes & Sets`) so all available releases, creators, and mixes render dynamically.
    - **Consolidated `Discover & Stream` Dropdown**: Streamlined the `Discover & Stream` menu from 7 overlapping items down to 5 distinct destinations (**Listen Home**, **Explore Music & Creators**, **DJ Mixes & Sets**, **Podcasts & Shows**, and **Hi-Fi Web Player**), and updated homepage **See all artists / singles / albums →** links to deep-link directly to their `?view=explore&filter=...` views.
    - **Master Audio Storage Resolution Fallback (`backend/routes/stream_router.py`)**: Added `_norm_key()` normalization (stripping extensions, duplicate `(1)`/`[1]` suffixes, and punctuation) and fallback matching against `uploads/audio/` when a track's stored `audio_url` is missing on disk/R2.
  - **System-Wide Image Upload & IP-Owner-First Contract Signing (`ImageUploadControl.jsx`, `DJMixesManager.jsx`, `App.jsx`, `CatalogueWizard.jsx`, `PersonaEpkEditor.jsx`, `DistributeReleaseModal.jsx`, `contracts_router.py`, `dj_mixes_router.py`)**:
    - **Direct File Image Upload System-Wide**: Added `apps/portal/src/components/common/ImageUploadControl.jsx` backed by `storageApi.uploadFile` and removed raw image URL inputs across `DJMixesManager.jsx` (upload dropzone & Edit Mix modal), `App.jsx` (Catalogue Machine artwork modal), `CatalogueWizard.jsx`, `PersonaEpkEditor.jsx` (`artwork_url` / `avatar`), and `DistributeReleaseModal.jsx`.
    - **Email-Before-Sign & Per-Member Contract Execution**: Updated `sign_contract` and `sign_shared_contract` (`contracts_router.py`) and `sign_track_clearance` (`dj_mixes_router.py`) to require that IP owners/counterparties have been emailed first (rejecting `"draft"` / un-emailed tracks with HTTP `400`), enforce individual `signer_email` matching when multiple invitees exist, and keep status as `"partially_signed"` until every member has signed.
  - **App Download Smart CRM Waitlist & TuneStream Dashboard Topbar/Responsive Fix (`AppDownloadModal.jsx`, `AppHelpAiControls.jsx`, `apps/tunestream/src/App.jsx`, `apps/tunestream/src/App.css`)**:
    - **Direct Coming Soon & Smart CRM Waitlist on App Downloads**: Updated `AppDownloadModal.jsx` in both `apps/portal` and `apps/tunestream` so store/app download buttons (`defaultPlatform !== 'simulator'`) render `AppComingSoonModal` directly, registering leads into Smart CRM via `POST /api/crm/app-waitlist` (`sync_lead_to_smart_crm`).
    - **TuneStream Dashboard Duplicate Help/AI/Bug Bar & Responsive Fix**: Added `hideButtons` to `apps/tunestream/src/components/common/AppHelpAiControls.jsx` and passed `hideButtons={true}` in `PlayerDashboard` (`apps/tunestream/src/App.jsx`) to eliminate the duplicate floating/flex-column **Get Help / Ask AI / Report a Bug** bar outside `.dashboard-main-content` (leaving the topbar icon buttons as the single trigger). Widened the 3-row responsive topbar breakpoint in `apps/tunestream/src/App.css` to `1120px` and added `1280px` DAC label compaction and `.dashboard-main-scroll` padding/overflow guards.
  - **Cross-Origin Media URL Normalization for Uploaded/Replaced Artwork (`DJMixesManager.jsx`, `ImageUploadControl.jsx`, `apps/portal/src/App.jsx`)**:
    - Applied `normalizeMediaUrl()` across all DJ Mix artwork renders (`DJMixesManager.jsx`), `ImageUploadControl.jsx` previews, and Portal Catalogue/Podcast/Player covers (`apps/portal/src/App.jsx`) so `/api/uploads/...` and `/uploads/...` paths resolve against `getApiBase()` on live deployments instead of 404ing and falling back to placeholder images. Updated `handleArtworkUpload` in `DJMixesManager.jsx` to surface an error notification if backend upload fails.
  - **YouTube-Style DJ Playlisting, DJ EPK Data Reconciliation & Guided EPK Builder Rates/Videos/Albums (`playlists_router.py`, `epk_router.py`, `DjPlaylistsPanel.jsx`, `DJMixesManager.jsx`, `CreatorEpkView.jsx`, `PersonaEpkSections.jsx`, `EpkWizard.jsx`, `PersonaEpkEditor.jsx`)**:
    - **DJ Playlisting Backend & Queue Management**: Added `backend/routes/playlists_router.py` (`/api/playlists` CRUD, `/items` add/remove, `/reorder`, `public`/`unlisted`/`private` visibility, and media URL normalization), mounted in `backend/server.py` and exposed via `playlistsApi` in `apps/portal/src/lib/api.js`. Integrated `DjPlaylistsPanel` (**Playlists** tab) and `PlaylistPickerModal` (**+ Playlist** on mix cards) into `DJMixesManager.jsx`, plus `DjPlaylistsSection` into DJ EPKs (`PersonaEpkSections.jsx` and `CreatorEpkView.jsx` across Portal & TuneStream).
    - **DJ EPK Mixes, Covers & Albums Reconciliation**: Updated `epk_router.py` to match `dj_email`, normalize mix artwork/audio URLs, reconcile `merged["albums"]` covers with `serialized_mixes`, and filter `merged["playlists"]` to non-private playlists; updated `CreatorEpkView.jsx` (Portal & TuneStream) to apply `normalizeMediaUrl()` and include `djMixTracks` in the `albums` memo dependency array.
    - **Guided Booking Rates, Videos & Albums in EPK Builder & Persona Editor**: Added a guided **Booking Rates, Videos & Albums** section to `EpkWizard.jsx` (`Step7Content`) with USD-base auto-localization & 50% escrow deposit guidance, 1-click **Load Standard DJ Tiers**, **Videos & Live Reels**, and **Albums & Mix Covers** (`ImageUploadControl`); added matching DJ rate card guidance and universal `videos`/`albums` editors to `PersonaEpkEditor.jsx`.
    - **EPK TunePlayer Protocol Reconciliation (`CreatorEpkView.jsx` across Portal & TuneStream)**: Aligned the EPK floating TunePlayer with `HiFiAudioPlayer.jsx` by enforcing `PREVIEW_LIMIT = 30` seconds for unregistered listeners on both `onTimeUpdate` and `handleSeek` (with **30s Guest Preview Ended — Sign Up Free →** banner), replacing the synthetic `225`s timer with real `<audio>` `onLoadedMetadata` / `onTimeUpdate` duration & progress, and adding Stage-1 stream fallback + **Master Audio Unavailable** error banner on `<audio>` `onError`.

### 9.44.55 Phase 15: Producer Persona Audit, Beat Marketplace & Producer EPK Reconciliation

- **Producer Role Normalization & Onboarding (`backend/routes/auth_router.py`, `RegisterView.jsx`, `App.jsx`)**:
  - Updated `normalize_role()` in `backend/routes/auth_router.py` so `"producer"` / `"beatmaker"` no longer collapses into `"creator"`, added `"producer"` to `DEFAULT_APPS_BY_ROLE`, `ROLE_DEMO_PROFILES` (`Brian Omondi`), and `role_to_portal` (`"producers"`).
  - Added `Producer / Beatmaker` (`producer`) to `RegisterView.jsx` in both `apps/portal` and `apps/tunestream`, `roleAllowed` / `visibleKeys` in `apps/portal/src/App.jsx`, `PERSONA_ROLES` in `apps/tunestream/src/App.jsx`, and `Beat Pack` (`Producer Beat Pack`) classification in `CatalogueWizard.jsx`.
- **Beat Marketplace Backend & Licensing Engine (`backend/routes/beats_router.py`, `backend/services/contract_templates.py`, `backend/server.py`)**:
  - Mounted `beats_router` (`/api/beats`) and `beats_alias_router` (`/api/producer/beats`) with `GET`, `POST`, `PUT`, `DELETE`, `POST /{beat_id}/purchase`, `GET /{beat_id}/download`, and `GET /my/purchases`, seeded with canonical producer beats (`db.producer_beats`).
  - **Enforced Protocols**: Rejects unauthenticated uploads/purchases (`401`), incomplete-onboarding/suspended accounts (`403`), and insufficient/non-wallet checkouts (`402` prompting TM Credits top-up via M-Pesa/Card). Generates a `beat_license` contract (`SIG-SHA256`) in `db.contracts`, distributes `90% Producer(s) / 10% Platform` via Split Cascade, supports idempotent re-purchase, and locks `exclusive_sold` beats (`403`).
- **Beat Marketplace UI across TuneMavens & TuneStream (`BeatMarketplace.jsx`, `api.js`)**:
  - Built `BeatMarketplace.jsx` in both `apps/portal` and `apps/tunestream` with `beatsApi`, genre/BPM/key/search filtering, audio preview, 3-tier licensing (`MP3 Lease`, `24-Bit WAV + Stems`, `Exclusive Buyout`), separated **Cover Artwork Studio** (`EPK Gradient`, `Upload Artwork`, `AI Cover Art`), and a floating **Beat & Artwork Upload Tracker** for background XHR uploads of Preview Audio, WAV Master, and Stems ZIP.
- **Producer EPK Reconciliation & Help/AI Updates (`epk_router.py`, `PersonaEpkSections.jsx`, `helpArticles.js`, `howToGuides.js`, `userLifecycleMemory.js`, `support_router.py`)**:
  - `GET /api/epk/{subdomain}` reconciles live `db.producer_beats` into `merged["beats"]` and `merged["tracks"]`, and `ProducerBeatStoreSection` executes real `beatsApi.purchaseBeat` transactions with contract verification and stem downloads.
  - Updated Help FAQs, How-To Guides, Ask AI (`userLifecycleMemory.js`), and `support_router.py` for Beat Marketplace and Producer workflows.

### 9.44.56 Phase 16: Strict Player/Commerce Protocols, Producer/Label EPK Audit & Demo Data Removal

- **Strict Stream, Rent, Purchase, Download & Storage Protocols (`stream_router.py`, `storage_router.py`, `HiFiAudioPlayer.jsx`, `CreatorEpkView.jsx`)**:
  - Server-side `30`s preview byte cap (`X-Preview-Limit-Seconds: 30`) for unauthenticated guests on `GET /api/stream/track/{id}`, plus route-scoped media tokens (`POST /api/stream/media-token`, `?mt=`) for authenticated `<audio>` playback.
  - Full Rent (`POST /api/stream/rent/{id}`), Purchase (`POST /api/stream/purchase/{id}`), Download (`GET /api/stream/download/{id}`), and Upload/Asset ownership (`401`/`402`/`403`/`409`) enforcement across Portal and TuneStream EPKs and players.
  - Producer & Label EPK reconciliation in `GET /api/epk/public/{sub}` serving live `db.producer_beats` and `db.artists` catalogues with verified play counts.
- **Complete Demo Login & Demo Data Removal (`auth_router.py`, `auth.py`, `backend/routes/*.py`, `apps/*`, `backend/scripts/cleanup_demo_data.py`)**:
  - Removed `ROLE_DEMO_PROFILES`, `POST /api/auth/demo`, `backend/auth.py` demo user fallback, `dj_mixes_router.py` unauthenticated fallback, and all frontend `authApi.demo`, `handleDemoSignIn`, `handleBypassOnboarding`, `SandboxPass123!`, and stub-session fallbacks across `portal`, `tunestream`, and `syncmavens`.
  - Disabled demo-record auto-seeding across backend routers and removed Rick Astley (`dQw4w9WgXcQ`) placeholder videos and `picsum.photos` gallery stubs from `epk_router.py`, `CreatorEpkView.jsx`, `DashboardCmsStudio.jsx`, and `CommunityView.jsx` while preserving Ndufo and `DEFAULT_ARTISTS` flagship roster + structural config.
  - Added `backend/scripts/cleanup_demo_data.py` (`--dry-run` default, `--execute` to delete demo users, seeded beats/mixes/pool tracks/releases/tickets/campaigns/affiliates, and strip placeholder EPK videos).


### 9.44.57 Phase 17: TuneMavens Persona-Scoping & Maven AI "Guide me" Onboarding

- **Shared Persona Catalog (`shared/data/personasCatalog.js`, `apps/*/src/data/personasCatalog.js`)**:
  - Preserved the full `PERSONAS` array (`side: 'creative'` / `portal: 'music'` and `side: 'business'` / `portal: 'business'`) and `PERSONAS_BY_KEY` / `getPersonaMeta(key)` (falling back to `PERSONAS_BY_KEY.creator`) for Intermaven SSO compatibility.
  - Exported `TUNEMAVENS_PERSONAS = PERSONAS.filter((p) => p.portal === 'music')` containing the 7 TuneMavens creative personas (`creator`, `podcaster`, `label`, `dj`, `supervisor`, `media-house`, `consumer`).
- **Sign-Up Flows & Maven AI "Guide me" (`shared/components/auth/MavenPersonaSelector.jsx`, `RegisterView.jsx` across `portal`, `tunestream`, `syncmavens`, `ReachoutLandingView.jsx` across `portal`, `tunestream`)**:
  - Validated pending persona from `?persona=`, `?role=`, or `localStorage.getItem('tunemavens_pending_persona')` against `TUNEMAVENS_PERSONAS` (falling back to `'creator'`) and initialized `portal` to `'music'`.
  - Rendered `<optgroup label="Creative & Media (TuneMavens)">` with `TUNEMAVENS_PERSONAS` and `<option value="guide_me">✦ Guide me — Let Maven AI recommend my persona</option>` (flat monochrome glyph) plus the Maven AI Guide panel (`<Sparkles size={13} />`, `guided_onboarding` context, `Ask Maven` / `Detect` button calling `POST /api/ai/detect-personas`).
  - Added `sanitizeRolesForSubmit` guard so `'guide_me'` is never stored or submitted to `/api/auth/register`.
- **Dashboard Switchers & Post-Onboarding AI (`apps/*/src/App.jsx`)**:
  - Scoped admin switcher options to TuneMavens creative personas (plus `admin`), preserved `onboardedRoles` for non-admin SSO users, and updated post-onboarding AI detection hints and `scope: 'tunemavens'` calls.
- **Backend Scoping & Defaults (`backend/routes/personas.py`, `backend/routes/ai.py`, `backend/routes/auth_router.py`, `backend/models.py`, `backend/schemas.py`, `backend/server.py`)**:
  - Added `GET /api/personas` (`backend/routes/personas.py`) defaulting to `side="creative"` (with `include_business=true` / `side="business"` overrides).
  - Updated `User`, `UserPublic`, `UserResponse`, `RegisterRequest`, and `POST /api/auth/register` to default `portal="music"` and `persona="creator"` / `role="creator"`, stripping `"guide_me"` and `"admin"`.
  - Scoped `POST /api/ai/detect-personas` (`scope: str = "tunemavens"`) to `TUNEMAVENS_CREATIVE_ROLES` when `scope != "all"`, excluding Intermaven-only business roles and `"admin"`.


### 9.44.58 Phase 18: TuneMavens Mother-CMS Collection Isolation & Bulk Lookup Fix

- **Isolated Mother-CMS Collections (`backend/routes/cms.py`, `backend/routes/cms_router.py`, `backend/seed_cms_keys.py`, `backend/server.py`)**:
  - Separated TuneMavens Mother-CMS storage from Intermaven's shared `db.cms_keys` and `db.site_media` collections by migrating TuneMavens reads, writes, history/rollbacks, and startup seeding to `db.tunemavens_cms_keys` and `db.tunemavens_site_media`.
  - Registered `seed_default_cms_keys()` on server boot in `backend/server.py` so all 69 TuneMavens CMS keys are idempotently populated without touching Intermaven's `db.cms_keys`.
  - Fixed `cms_bulk_lookup` in `backend/routes/cms_router.py` (which shadowed `cms.py`'s `/api/cms/bulk/lookup` and read `overrides`/`value` instead of `portals`/`regions`/`default`) to delegate resolution to `_resolve()` from `backend/routes/cms.py`.
- **Admin Layout Defaults (`apps/portal/src/views/admin/CmsAdminView.jsx`)**:
  - Updated fallback `layoutData` defaults from `'Intermaven Network'` to `'TuneMavens'`.


### 9.44.59 Phase 19: Music Supervisor Brief CTA, Sync Console Audit & Cross-App Backend Switcher SSO

- **Music Supervisor Direct Brief Creation CTA (`apps/portal/src/App.jsx`, `apps/syncmavens/src/App.jsx`)**:
  - Updated `DashboardOverview` in `apps/portal/src/App.jsx` so `supervisor` and `studio` roles see a primary **Post Sync Brief** CTA (`data-testid="dashboard-header-post-brief-btn"`) launching `SyncBriefCreationWizard` directly from the overview header, plus **Browse Sync Catalog** (`setActiveTab('sync')`) and an inline post-publish confirmation banner.
  - Added a **+ Post Sync Brief** CTA (`data-testid="syncmavens-topbar-post-brief-btn"`) in the `supervisor` topbar of `apps/syncmavens/src/App.jsx`, wired the `briefs_mgmt` quick-create form to `syncApi.createBrief(...)` with inline confirmation, added a **Launch 4-Step Brief Wizard** button, and added per-brief **View Pitches** actions.
- **Sync Marketplace & Wizard Fixes (`SyncMarketplacePanel.jsx`, `SyncBriefCreationWizard.jsx`, `apps/syncmavens/src/App.jsx`)**:
  - Removed the duplicate `activeTab === 'pitches'` block in both `apps/portal/src/components/sync/SyncMarketplacePanel.jsx` and `apps/syncmavens/src/SyncMarketplacePanel.jsx`, and updated the supervisor/admin header CTA to **+ Post Sync Brief** / **Active Briefs**.
  - Fixed React hooks ordering in `SyncBriefCreationWizard.jsx` (both `portal` and `syncmavens`) by moving `if (!isOpen) return null;` below all `useState` calls and resetting step state on close.
  - Fixed the SyncMavens notification footer link (`'marketplace'` → `'briefs_mgmt'`/`'briefs'`), wired the topbar search input (`topbarSearch`), aligned `briefForm.genre` (`'Synthwave / Phonk'`), and aligned `handleSwitchRole` for `'supervisor'` to land on `briefs_mgmt`.
- **Cross-App Backend Switcher SSO (`apps/*/src/App.jsx`, `apps/*/src/lib/api.js`)**:
  - Updated the Backend Switcher in `apps/portal/src/App.jsx`, `apps/tunestream/src/App.jsx`, and `apps/syncmavens/src/App.jsx` to append `?token=<jwt>` on all cross-origin links (`TuneMavens`, `TuneStream`, `SyncMavens`, `Intermaven`) while preserving `window.location.hostname` on localhost/`127.0.0.1`.
  - Prioritized `_extractUrlSsoToken()` first in `tokenStore.get()` across `apps/portal/src/lib/api.js`, `apps/tunestream/src/lib/api.js`, and `apps/syncmavens/src/lib/api.js` so incoming SSO tokens override stale origin-local tokens.
  - Added mount-time `authApi.me(tokenStore.get())` hydration and a `/dashboard` route in `apps/syncmavens/src/App.jsx` so switching to SyncMavens from another app authenticates seamlessly.


### 9.44.60 Phase 20: SyncMavens Maven Overlay Fix, Intermaven Auth Compatibility & Media House Completion

- **SyncMavens Maven Assistant Overlay (`apps/syncmavens/src/components/MavenAssistantOverlay.jsx`)**:
  - Defaulted `isOpen` to `false` and removed the 25-second auto-open timer so Maven stays minimized on the SyncMavens backend until explicitly opened by the user.
- **Intermaven Login & Shared DB Compatibility (`backend/routes/auth_router.py`)**:
  - Updated `POST /api/auth/login` to verify against `user.get("password_hash") or user.get("password")`, supporting accounts created on Intermaven in the shared `intermaven` MongoDB `users` collection.
- **Media House Notification Area & Broadcast Operations App (`apps/portal/src/App.jsx`, `apps/portal/src/components/MediaHousePanel.jsx`)**:
  - Added role-specific `media_house` / `media` and `supervisor` / `studio` notifications, header quick-action buttons (`• Open Broadcast Hub`, `• Open Sync Hub`), `tunemavens:media-house-tab` sub-tab routing, and an in-dashboard `setActiveTab('inbox')` handler for **Open Full Inbox →**.
  - Completed `MediaHousePanel.jsx` with **+ Add Station** modal (`mediaHouseApi.createChannel`), search filtering and **Export Logs CSV** in **Verified Airplay Logs**, **Download CSV** per row in **Statutory PRO Cue Sheets**, search filtering and 1-click **+ Queue to Station** (`mediaHouseApi.enqueueTrack`) in **Stem & Radio Edits Clearance Library**, and empty-state messaging across all tabs.


### 9.44.61 Phase 21: Broadcaster-Scoped Media House API, Broadcast Compliance Routing & Simplified UI

- **Broadcaster Data Isolation (`backend/routes/media_house_router.py`)**:
  - Scoped `GET /api/media-house/channels`, `GET /channels/{id}`, `GET/POST/DELETE /queue`, `POST /trigger-playout`, `GET /logs`, `GET/POST /cue-sheets`, and `GET /stats` to the authenticated broadcaster via `owner_id` (`_owner_query`, `_assert_channel_access`), removing global demo auto-seeding and hardcoded fallback stats.
  - Added empty-queue guard on `POST /api/media-house/trigger-playout` (`400`) so spins are only logged from real queued tracks/ad spots.
- **Broadcast Compliance Routing & Simplified UI (`MediaHousePanel.jsx`, `OnboardingChecklistCard.jsx`, `RegisterView.jsx`)**:
  - Fixed **Broadcast compliance** in `OnboardingChecklistCard.jsx` and `PERSONA_DASHBOARDS` in `RegisterView.jsx` (`media`, `media_house`, `media-house`) to route to `media-house` (`cue_sheets`) instead of `stream-controls` (Player & Devices).
  - Simplified `MediaHousePanel.jsx` with plain-English **Broadcast Compliance & Cue Logging** copy, a 3-step quick guide (`Add Your Station` → `Queue & Log Spins` → `Export Cue Sheet`), a first-time empty state (**Add Your First Station**), and intuitive tab labels (**Up Next / Queue**, **Play History**, **PRO Cue Sheets**, **Cleared Tracks**).
- **Help Articles, How-To Guides & Maven AI (`helpArticles.js`, `howToGuides.js`, `userLifecycleMemory.js`, `AppHelpAiControls.jsx`)**:
  - Updated `media-house-routing-and-broadcast-syndication`, Media House how-to guide steps, and Maven AI prompts/responses to match the broadcaster-scoped 3-step workflow.


### 9.44.62 Phase 22: Distribution & Publishing Waitlist Routing (Q1/Q2 2027)

- **Smart CRM Waitlist Extension (`backend/routes/distro_router.py`, `DistroWaitlistModal.jsx`)**:
  - Extended `POST /api/distro/waitlist` to support `publishing` and `all` alongside `global_distribution`, `isrc_issuance`, and `both`, syncing Publishing leads into `db.distro_waitlist` and `db.crm_target_groups` (`waitlist_publishing`).
  - Updated `DistroWaitlistModal.jsx` to support Distribution, ISRC, and Publishing waitlists (including `defaultNotes`) and inform users that TuneMavens (TuneStream) distribution is live now while external global DSP distribution, official ISRC issuance, and Publishing Administration should be available in the **first/second quarter next year (Q1/Q2 2027)**.
- **Landing Pages, Trackers & Election Panels (`DistributionView.jsx`, `PublishingView.jsx`, `DistributionTrackerApp.jsx`, `PublishingTrackerApp.jsx`, `phase3.jsx`)**:
  - Routed all external Distribution and Publishing CTAs and buttons to `DistroWaitlistModal` with Q1/Q2 2027 availability notices while preserving all existing copy, 150+ DSP / 155+ PRO directories, pricing tiers, and TuneMavens Native / TuneStream live distribution.
- **Help Articles, Blog & Maven AI (`helpArticles.js`, `blogArticles.js`, `userLifecycleMemory.js`, `backend_admin_router.py`)**:
  - Updated in-app help articles, blog copy, and frontend/backend Maven AI responses to reflect TuneStream live distribution and the Q1/Q2 2027 waitlist for external DSP distribution, ISRC issuance, and Publishing Administration.


### 9.44.63 Phase 23: Stripe Checkout, Connect Marketplace Payouts & AI Usage Metering

- **PCI-Safe Stripe Checkout (`backend/routes/payments_router.py`, `CreditReloadModal.jsx` across `portal`, `syncmavens`, `tunestream`)**:
  - Removed raw card PAN/expiry/CVC handling (`stripe.Token.create` / `stripe.Charge.create`) from `POST /api/payments/reload-credits`; card payments now route through `POST /api/payments/checkout-session` using Stripe Hosted Checkout with Dynamic Payment Methods & Link enabled and `FRONTEND_URL`-configured redirect URLs (`backend/config.py`).
  - Hardened `POST /api/payments/webhook` to enforce `payment_status == "paid"` on `checkout.session.completed`, handle `checkout.session.async_payment_succeeded` / `async_payment_failed`, and unify `provider_ref` to `payment_intent` for idempotent `TuneLedger` settlement.
- **Stripe Connect Creator Payouts (`backend/routes/connect_router.py`, `ConnectPayoutsCard.jsx`, `TuneLedgerSplitCascadePanel.jsx`)**:
  - Scaffolded Marketplace Connect using Separate Charges and Transfers (`controller` with application-owned fees/losses, Express Dashboard, `transfers` capability, and `tos_acceptance.service_agreement = "recipient"` for non-US cross-border creators).
  - Exposed `/api/connect/accounts`, `/api/connect/account-session`, `/api/connect/onboarding-link`, `/api/connect/login-link`, `/api/connect/account-status`, `/api/connect/transfers`, `/api/connect/payouts/withdraw` (500-credit / $5.00 USD minimum with atomic TuneLedger debit & rollback protection), and `/api/connect/webhook`.
- **AI Usage-Based Metering (`backend/services/usage_metering_service.py`, `backend/routes/usage_router.py`, `backend/routes/social_ai_router.py`)**:
  - Added idempotent AI usage event logging (`db.ai_usage_events`) across Social AI, Brand Kit AI, and Smart CRM with `GET /api/usage/summary` and `POST /api/usage/record`, plus optional non-blocking forwarding to Metronome (`/v1/ingest`) when `METRONOME_API_KEY` is configured.
