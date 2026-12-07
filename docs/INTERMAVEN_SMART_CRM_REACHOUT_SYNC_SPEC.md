# Intermaven Smart CRM & Reachout Wizard — Full Parity Technical Specification

**Purpose**: This document provides an engineering agent with exact architectural, API, database, UI/UX, deployment, and verification instructions to make the **Smart CRM & Reachout App** on **Intermaven (`intermaven.io`)** function identically to **TuneMavens (`tunemavens.com`)**.

**Reference Implementation (TuneMavens)**:
- Backend Router: `backend/routes/crm_router.py`
- Reachout & Attribution Service: `backend/services/reachout_service.py`
- Email Delivery Provider: `backend/account_setup.py` (`send_email`)
- Frontend CRM Studio Container: `apps/portal/src/components/SmartCrmStudioPanel.jsx`
- Frontend 5-Step Reachout Wizard & Campaign Tracker: `apps/portal/src/components/EmailReachoutManager.jsx`
- Public Reachout Landing Resolver: `apps/portal/src/views/landing/ReachoutLandingView.jsx` (`/reachout/:token`)
- Responsive Styles: `apps/portal/src/App.css`
- Design Standards: `docs/DESIGN_STANDARDS.md`
- Automated Verification Suite: `backend/tests/test_crm_reachout.py`

---

## 1. Core Architectural Principles

1. **Email-Only Target Group Policy**:
   - Target Groups (`db.crm_target_groups`) strictly enforce **email-only** contacts. Any payload containing `phone`, `phone_number`, `mobile`, `whatsapp`, `whatsapp_number`, `sms`, or `number` on Target Group creation/entry endpoints must be rejected with `HTTP 400`.
   - Campaign creation/dispatch for Target Groups must reject `sms` or `whatsapp` channels (`HTTP 400`, `"email only"`).
   - CSV/TSV/TXT/JSON bulk import (`POST /api/crm/target-groups/import`) strips any phone/WhatsApp columns automatically and validates email addresses before insertion.
2. **RBAC & Affiliate Isolation**:
   - **Admin** users (`role == "admin"`, `is_admin == True`, or `TM-ADMIN`) can view and initiate campaigns across all registered affiliates (`TM-ADMIN` or any affiliate `ref_code`), all system cohorts (`sys_all_users`, persona cohorts), and all custom Target Groups.
   - **Non-admin / Affiliate** users are strictly scoped to their own `affiliate_ref_code` for Target Groups, campaigns, funnel activity telemetry, and intelligence metrics.
3. **Full-Funnel Attribution & Dual Notifications**:
   - Every dispatched email generates a unique `reachout_token` stored in `db.crm_reachout_links` with 90-day attribution cookies (`tm_aff_ref`, `tm_reachout_token`) set on click (`GET /api/crm/reachout/resolve/{token}`).
   - Funnel stages tracked: `click` → `rsvp` → `onboarding` → `spend` (purchases & commissions).
   - Key actions (`rsvp`, `onboarding`, `spend`) trigger **dual notifications** to the initiating affiliate:
     1. In-App Inbox (`db.user_inbox`)
     2. Registered Email (`send_email`)
4. **Shared MongoDB & Cross-Portal Parity**:
   - Intermaven and TuneMavens share MongoDB (`DB_NAME=intermaven`) and `JWT_SECRET` (per `backend/config.py`). Collection names and document schemas must remain 100% compatible.

---

## 2. MongoDB Collections & Schemas

Ensure the following collections and key fields are used consistently:

| Collection | Key Fields | Purpose |
| :--- | :--- | :--- |
| `crm_target_groups` | `name`, `description`, `channel_policy: "email_only"`, `affiliate_ref_code`, `created_by_name`, `is_system_group`, `system_key`, `entries: [{ id, name, email }]`, `member_count` | Email-only audience lists & system persona cohorts |
| `crm_campaigns` | `title`, `name`, `target_group_id`, `affiliate_ref_code`, `promotion_type`, `target_persona`, `include_epk_cta`, `include_catalog_cta`, `event_id`, `event_ctas`, `product_name`, `cta_label`, `cta_url`, `subject`, `body`, `channels`, `status`, `dispatched_at`, `recipient_count`, `stats: { sent, delivered, not_configured, failed, opened, clicked, replied, rsvps, onboarded, conversions, total_spend_usd, commission_earned_usd }` | Campaign definitions & aggregated performance telemetry |
| `crm_reachout_links` | `token`, `campaign_id`, `recipient_name`, `recipient_email`, `affiliate_ref_code`, `affiliate_id`, `promotion_type`, `event_id`, `tracked_urls`, `clicks`, `rsvped`, `onboarded`, `total_spend_usd`, `total_commission_usd`, `first_clicked_at`, `last_clicked_at` | Per-recipient tracked reachout links |
| `campaign_sends` | `campaign_id`, `user_id`, `recipient_name`, `recipient_email`, `channel`, `status` (`sent` / `delivered` / `simulated` / `not_configured` / `failed` / `pending_manual_send`), `reachout_token`, `affiliate_ref_code`, `cta_url`, `tracked_urls`, `created_at` | Per-recipient delivery log |
| `crm_reachout_activity` | `action_type` (`click` / `rsvp` / `onboarding` / `spend`), `affiliate_ref_code`, `affiliate_id`, `campaign_id`, `reachout_token`, `actor_name`, `actor_email`, `amount_usd`, `commission_usd`, `details`, `created_at` | Real-time attribution event stream |
| `crm_leads` | `creator_username`, `first_name`, `last_name`, `name`, `email`, `phone`, `preferred_comm_method`, `message`, `source`, `status`, `tags`, `created_at` | Smart CRM general audience & fan leads |
| `crm_uploaded_images` | `id`, `filename`, `url`, `content_type`, `data_b64`, `uploaded_by_email`, `created_at` | Rich email image library |
| `email_outbox` & `communications` | `to`, `subject`, `html`, `text`, `status` (`sent` / `not_configured` / `failed`), `provider_status`, `resend_id`, `metadata`, `created_at` | Email audit vault & delivery diagnostics |

---

## 3. Backend API Endpoints Specification

Implement or verify all endpoints in `backend/routes/crm_router.py` (with `/api/admin/console/*` aliases where applicable):

### A. Target Groups & Contacts
- `GET /api/crm/target-groups` — Lists accessible target groups (syncs system cohorts `sys_all_users` and persona cohorts for admins).
- `POST /api/crm/target-groups` — Creates an email-only target group (rejects phone/WhatsApp fields with `400`).
- `POST /api/crm/target-groups/import` — Bulk imports CSV, TSV, TXT, or JSON (strips phone columns, deduplicates emails, supports `new` or `append` mode).
- `GET /api/crm/target-groups/{group_id}`, `PUT /api/crm/target-groups/{group_id}`, `DELETE /api/crm/target-groups/{group_id}`
- `POST /api/crm/target-groups/{group_id}/entries`, `PUT /api/crm/target-groups/{group_id}/entries/{entry_id}`, `DELETE /api/crm/target-groups/{group_id}/entries/{entry_id}`
- `GET /api/crm/contacts?creator_username=...` & `POST /api/crm/contacts` — Serves and persists general CRM leads in `db.crm_leads` (prevents 404s in `SmartCrmStudioPanel`).

### B. Campaign Creation, Preview, Dispatch & Retry
- `POST /api/crm/campaigns/preview` — Renders 1:1 HTML email preview using `build_reachout_email_html` with sample recipient `{{name}}` substitution, event flyer/CTAs (omitting `"Buy Ticket Now"` when `event.payment_mode == "free_rsvp"`), bottom action buttons, and legal/preferences footer.
- `POST /api/crm/campaigns` — Creates campaign; if `dispatch_now=True`, executes dispatch immediately.
- `POST /api/crm/campaigns/{campaign_id}/dispatch` — Dispatches (or **resends/retries**) an existing campaign:
  1. Resolves Target Group or segment cohort.
  2. Builds per-recipient `reachout_token` and tracked URLs (`/reachout/{token}?action=...`).
  3. Calls `send_email(...)` for non-sandbox recipients in non-test environments and **captures the exact return status** (`"sent"`, `"not_configured"`, `"failed"`). Uses `"simulated"` for `@example.com` / `@tunemavens.com` / `@syncmavens.com` or `PYTEST_CURRENT_TEST`.
  4. Before inserting new `campaign_sends`, deletes prior `status in ["not_configured", "failed"]` rows for `campaign_id` so **1-click Retry** produces a clean recipient log.
  5. Sets campaign `status` to `"not_configured"` (if `not_configured_count > 0` and `sent_count == 0`), `"failed"` (if `failed_count > 0` and `sent_count == 0`), or `"dispatched"`.
  6. Returns `status`, `campaign_id`, `recipient_count`, `sent_count`, `not_configured_count`, `failed_count`, `reachout_tokens`, and `stats`.
- `DELETE /api/crm/campaigns/{campaign_id}` — Deletes a campaign.

### C. Campaign Tracking & Funnel Telemetry
- `GET /api/crm/campaigns?affiliate_ref_code=...`
  - RBAC-scoped (non-admin sees only their own `affiliate_ref_code`).
  - Serializes via `_serialize_campaign(doc)` and computes `tracking_rates`:
    - `ctr_pct`, `rsvp_rate_pct`, `onboard_rate_pct`, `conversion_rate_pct`.
- `GET /api/crm/campaigns/{campaign_id}/tracking`
  - Returns:
    - `campaign`: serialized campaign with `stats` and `tracking_rates`.
    - `summary`: `{ sent, delivered, clicks, rsvps, onboardings, purchases, total_spend_usd, total_commission_usd }`.
    - `recipients`: merged per-recipient rows from `db.campaign_sends` and `db.crm_reachout_links` (`send_id`, `name`, `email`, `channel`, `status`, `reachout_token`, `clicks`, `rsvped`, `onboarded`, `spend_usd`, `commission_usd`, `cta_url`, `sent_at`, `last_clicked_at`).
    - `activities`: recent `db.crm_reachout_activity` events for `campaign_id`.
- `GET /api/crm/sends?campaign_id=...` & `POST /api/crm/sends/{send_id}/mark-social-sent`
- `GET /api/crm/reachout/activity?affiliate_ref_code=...&campaign_id=...`

### D. Intelligence, Playbooks, Images & Public Resolver
- `GET /api/crm/smart-playbooks`
- `GET /api/crm/intelligence?persona=...&affiliate_ref_code=...` — Returns `metrics`, `recommendations`, and `warm_unconverted_leads` (clickers who haven't onboarded/purchased).
- `POST /api/crm/smart-recommend` — Returns learned-weight subject/body/CTA recommendations.
- `POST /api/crm/upload-image`, `GET /api/crm/uploaded-images`, `GET /api/crm/images/{image_id}`, `DELETE /api/crm/uploaded-images/{image_id}`
- `GET /api/crm/reachout/resolve/{token}` — Logs click, sets 90-day cookies, returns campaign/event/persona intro data.
- `GET /api/crm/communication-preferences` & `POST /api/crm/communication-preferences`

### E. Supporting Zero-404 Portal Endpoints
- `GET /api/seo/public` (`backend/routes/seo_router.py`)
- `GET /api/cms/bulk/lookup` (`backend/routes/cms_router.py`)

---

## 4. Frontend Architecture (5-Step Wizard + Live Tracking)

### A. `SmartCrmStudioPanel.jsx`
1. **Tabs**:
   - `reachout`: **Reachout Wizard** (`<EmailReachoutManager initialStep={1} />`)
   - `tracking`: **Campaign Tracking** (`<EmailReachoutManager initialStep={5} />`, badge = `liveCampaigns.length`)
   - `contacts`: **Audience & Fan Leads** (filterable table + Add Lead Modal + CSV export)
   - `broadcasts`: **Omnichannel Broadcasts** (composer + live Dispatch Log hydrated from `/api/crm/campaigns` with "Open Full Campaign Tracker" bridge)
   - `playlists`: **Fan Playlists & Curations**
   - `pipeline`: **Pipeline & Conversion Funnel** (4-stage funnel bound to live `/api/crm/reachout/activity` + `contacts.length`, not hardcoded numbers)

### B. `EmailReachoutManager.jsx` (5-Step Guided Wizard)
Modeled after `EpkWizard.jsx` using `ReachoutStepIndicator` with clickable step tiles, progress connectors, **Save Session**, **Preview**, and **Refresh** buttons:

1. **Step 1 — Audience (`Audience`)**:
   - Initiating Affiliate Account selector (`TM-ADMIN` or registered affiliate).
   - Quick actions: **Import CSV / JSON** & **New Target Group**.
   - Email-Only Target Groups table (select group, manage contacts inline, delete custom groups).
   - Footer: Selected Audience summary + **Next: Goal & Theme**.
2. **Step 2 — Goal & Theme (`Theme`)**:
   - Promotion Type (`persona_intro`, `event`, `product_service`).
   - Target Persona Voice selector.
   - Mode-specific options:
     - `persona_intro`: Primary CTA, EPK & Catalogue button toggles, alternate subject hooks.
     - `event`: Live Event selector with flyer preview, `free_rsvp` vs paid ticket badge (hides Buy Ticket CTA on `free_rsvp`).
     - `product_service`: Product Theme selector, custom product name, CTA label & URL.
   - Footer: **Back to Audience** / **Next: Compose Email**.
3. **Step 3 — Compose (`Compose`)**:
   - **Smart Auto-Optimize Copy (Learned Weights)** button.
   - Campaign Title & Email Subject inputs.
   - **Visual Rich Editor / HTML Code / Split View** with formatting toolbar, link & CTA button inserters, and uploaded image gallery tray.
   - **Critical React Hydration Rule**: The Visual Rich Editor (`visualEditorRef`) only mounts when `wizardStep === 3`. The hydration `useEffect` MUST include `wizardStep` in its dependency array (`[bodyRevision, editorMode, wizardStep]`), and `getLiveEditorBody()` MUST only read `visualEditorRef.current.innerHTML` when `wizardStep === 3`. Use a `goToStep(nextStep)` helper to sync `visualEditorRef` to `campBody` before every step transition.
4. **Step 4 — Preview & Launch (`Launch`)**:
   - Pre-flight Readiness Checklist (Account, Group, Recipient count, Theme, Subject & Body).
   - Auto-rendered inline Live Email Preview (`previewData.html`) with **Refresh Live Preview**.
   - **Dispatch Reachout Campaign Now** button:
     - On success (`sent_count`), clears saved draft, selects the new `campaign_id`, loads `loadCampaignTracking(newCampaignId)`, and advances to **Step 5 (Tracking)**.
     - On `not_configured_count > 0` or `failed_count > 0`, displays an explicit error toast.
5. **Step 5 — Campaign Tracking (`Tracking`)**:
   - **Smart CRM Adaptive Learning Engine** bar (CTR%, Click-to-Onboard%, EPKs Activated, Catalogue Ingested, Warm Unconverted count, recommendations, and 1-click **Segment Warm Unconverted Clickers into Follow-Up Group**).
   - **Dispatched Campaigns Table** (`GET /api/crm/campaigns`):
     - Filter input (`trackingSearch`), Campaign title & subject, Affiliate Ref, Sent count, Clicks (CTR%), RSVPs / Onboarded, color-coded Status badge (`ef4444` for `not_configured`/`failed`, `10b981` for `dispatched`/`sent`).
     - Actions: **Inspect / Tracking**, **Retry / Resend** (1-click `POST /api/crm/campaigns/{id}/dispatch`), and **Delete**.
   - **Campaign Drill-Down** (`GET /api/crm/campaigns/{id}/tracking`):
     - 6 Funnel KPI cards (Delivered, Link Clicks, Event RSVPs, Onboarded, Attributed Spend, Commissions).
     - Per-Recipient Delivery & Engagement table (Name, Email, Channel, Clicks, RSVP, Onboarded, Spend, Status / Mark Sent).
   - **Global Affiliate Attribution Stream**: 5 summary KPI cards + live activity table (`click`, `rsvp`, `onboarding`, `spend`).

### C. Session Save & Resume
- Persist campaign setup snapshots in `localStorage` keyed by `tm_reachout_wizard_draft_${scope}` (`wizardStep`, `campGroupId`, `campPromoType`, `campPersona`, `campSubject`, `campBody`, `editorMode`, `savedAt`, etc.).
- Auto-save on `goToStep(...)` and provide an explicit **Save Session** button in `ReachoutStepIndicator`.
- Show a **Saved Session Found** banner with **Resume Session** and **Discard** buttons when a draft exists.

---

## 5. Design Standards & Responsiveness (`docs/DESIGN_STANDARDS.md` & `App.css`)

1. **Visual Tokens**:
   - Dark-mode first: `#060813` / `#080c18` / `#04070f` backgrounds, `#22d3ee` cyan primary, `#10b981` green success, `#7c3aed` / `#8b5cf6` purple AI/secondary, `#f59e0b` amber warning/retry, `#ef4444` red error.
   - Sharp/compact radii: `3px`–`4px`.
   - **Flat Colors Standard**: Zero `linear-gradient` fills on `<button>` elements or icon badges.
   - **Strict Lightning Icon Ban**: Zero lightning icons (`⚡`, `RiFlash*`, `FaBolt`, `HiLightningBolt`). Use `RiSparklingFill`, `RiSparkling2Fill`, `RiLightbulbFill`, `RiSendPlaneFill`, etc. from `react-icons/ri`.
2. **Responsive Breakpoints (`apps/portal/src/App.css`)**:
   - `@media (max-width: 900px)`: stack `.crm-broadcast-grid` & `.reachout-editor-split` to `1fr`; `.crm-pipeline-grid` & `.crm-kpi-grid` to `repeat(2, minmax(0, 1fr))`.
   - `@media (max-width: 768px)`: stack `.crm-form-row-2`, `.reachout-inline-form-3`, `.crm-pipeline-grid` to `1fr`; `.crm-tabs-bar` horizontally touch-scrollable (`overflow-x: auto`); `.reachout-stepper-actions` wrap cleanly; `.reachout-step-footer` full-width stacked buttons; all data tables wrapped in `.dashboard-table-responsive`.

---

## 6. Deployment & Email Provider Configuration

1. **Required GitHub / VPS Secrets**:
   - `RESEND_API_KEY`: Live Resend API key for `account_setup.send_email`.
   - `RESEND_FROM`: Sender identity (default `TuneMavens <hello@tunemavens.com>` or Intermaven equivalent).
2. **CI/CD Preservation**:
   - Ensure `.github/workflows/deploy.yml` passes `RESEND_API_KEY` and `RESEND_FROM` to `deploy/deploy.sh`.
   - Ensure `deploy/deploy.sh` preserves any existing `RESEND_API_KEY` / `RESEND_FROM` in `shared/backend.env` when CI variables are omitted, rather than overwriting the file with empty values.

---

## 7. Verification Checklist for the Implementing Agent

1. **Backend Pytest Suite**:
   - Run `python -m pytest backend/tests/test_crm_reachout.py -v` and confirm:
     - Email-only Target Group CRUD & phone/SMS/WhatsApp rejection.
     - CSV/JSON import sanitization & RBAC scoping.
     - Preview parity & `free_rsvp` ticket CTA hiding.
     - `GET /api/crm/campaigns` `tracking_rates` & `GET /api/crm/campaigns/{id}/tracking` per-recipient drill-down.
2. **Frontend Compilation & Standards Audit**:
   - Verify `EmailReachoutManager.jsx` and `SmartCrmStudioPanel.jsx` compile cleanly (`npm run build` / `vite`).
   - Grep for `RiFlash|FaBolt|HiLightning|linear-gradient|⚡` across CRM/Reachout components — must return **0 matches**.
3. **End-to-End Manual Smoke Test**:
   - Open Smart CRM → **Reachout Wizard**:
     - Step 1: Select/import Target Group → Next.
     - Step 2: Pick Persona/Event/Product → Next.
     - Step 3: Verify body text renders immediately in Visual Editor; test **Save Session**, reload page, click **Resume Session**.
     - Step 4: Verify inline Live Email Preview renders; click **Dispatch Reachout Campaign Now**.
     - Step 5: Verify campaign appears in **Dispatched Campaigns** with accurate status (`dispatched` or `not_configured` if key missing), test **Inspect** drill-down and **Retry / Resend** button.
   - Verify responsive layout at `375px` (mobile), `768px` (tablet), and `1280px+` (desktop).
