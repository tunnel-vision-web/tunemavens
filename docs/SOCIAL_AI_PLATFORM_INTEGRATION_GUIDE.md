# TuneMavens Social AI — Platform API Integration & OAuth Setup Guide

> **Scope:** Step-by-step setup instructions for connecting TuneMavens Social AI (`apps/portal/src/components/SocialAI.jsx` & `backend/routes/social_ai_router.py`) to all 7 supported social platforms: **Meta (Facebook, Instagram, Threads)**, **YouTube**, **TikTok**, **X (Twitter)**, and **LinkedIn**.

---

## Table of Contents

1. [Architecture Overview & Current Status](#1-architecture-overview--current-status)
2. [Meta (Facebook Pages, Instagram & Threads)](#2-meta-facebook-pages-instagram--threads)
   - [2.1 Create & Configure Your Meta App](#21-create--configure-your-meta-app)
   - [2.2 App Settings → Basic (Icon, Domains & Policies)](#22-app-settings--basic-icon-domains--policies)
   - [2.3 Facebook Login for Business → Settings](#23-facebook-login-for-business--settings)
   - [2.4 Threads API → Settings](#24-threads-api--settings)
   - [2.5 Permissions & Scopes](#25-permissions--scopes)
   - [2.6 OAuth Token Exchange & Publishing Flow](#26-oauth-token-exchange--publishing-flow)
   - [2.7 App Review & Going Live](#27-app-review--going-live)
3. [YouTube (Google Data API v3)](#3-youtube-google-data-api-v3)
4. [TikTok (Login Kit & Content Posting API)](#4-tiktok-login-kit--content-posting-api)
5. [X / Twitter (OAuth 2.0 PKCE & v2 API)](#5-x--twitter-oauth-20-pkce--v2-api)
6. [LinkedIn (OpenID Connect & Share API)](#6-linkedin-openid-connect--share-api)
7. [TuneMavens Backend Environment Variables](#7-tunemavens-backend-environment-variables)
8. [Wiring OAuth & Auto-Publishing into TuneMavens](#8-wiring-oauth--auto-publishing-into-tunemavens)

---

## 1. Architecture Overview & Current Status

TuneMavens Social AI currently supports **7 platforms** in `apps/portal/src/components/SocialAI.jsx`:

| Platform | Provider | Current TuneMavens Status |
| :--- | :--- | :--- |
| **Facebook** | Meta | AI content generation + local scheduling; live Meta Data Deletion & Deauthorize callbacks active |
| **Instagram** | Meta | AI content generation + local scheduling; live Meta Data Deletion & Deauthorize callbacks active |
| **Threads** | Meta | AI content generation + local scheduling; live Meta Data Deletion & Deauthorize callbacks active |
| **YouTube** | Google | Read-only channel/video stats via `YOUTUBE_API_KEY` (`backend/services/youtube_service.py`); OAuth upload pending |
| **TikTok** | TikTok | AI content generation + local scheduling; OAuth & Content Posting API pending |
| **X (Twitter)** | X Corp | AI content generation + local scheduling; OAuth 2.0 PKCE & v2 publishing pending |
| **LinkedIn** | LinkedIn | AI content generation + local scheduling; OAuth 2.0 & Posts API pending |

### Live Meta Compliance Endpoints (Already Deployed)
Implemented in `backend/routes/social_ai_router.py`:
- **Data Deletion Callback (`GET` / `POST`):** `https://api.tunemavens.com/api/social-ai/meta/data-deletion`
- **Data Deletion Status Page (`GET`):** `https://api.tunemavens.com/api/social-ai/meta/data-deletion/status/{confirmation_code}`
- **Deauthorize Callback (`GET` / `POST`):** `https://api.tunemavens.com/api/social-ai/meta/deauthorize`

---

## 2. Meta (Facebook Pages, Instagram & Threads)

Meta covers three Social AI platforms (**Facebook**, **Instagram**, and **Threads**) from the **Meta for Developers** portal (`developers.facebook.com`).

> **Tip:** If you already created a Meta App for WhatsApp (`WHATSAPP_API_TOKEN` in `backend/services/whatsapp_service.py`), you can reuse the same **Meta Business Portfolio**, or create a dedicated app for Social AI.

### 2.1 Create & Configure Your Meta App
1. Go to **https://developers.facebook.com** → **My Apps** → **Create App**.
2. Select **Business** as the app type (required for Page publishing, Instagram Content Publishing, and Insights).
3. Link your **Meta Business Portfolio** (Business Manager).

### 2.2 App Settings → Basic (Icon, Domains & Policies)
1. **App Icon:** Upload a **1024 × 1024 PNG** (max 5 MB).
   - Ready-to-upload asset: `apps/portal/public/icon-512.png` upscaled to `1024 × 1024` PNG (`tunemavens-app-icon-1024.png`, ~208 KB).
2. **App Domains** *(bare hostnames without `https://`)*:
   ```text
   tunemavens.com
   api.tunemavens.com
   ```
3. **Privacy Policy URL & Terms of Service URL:** Add your live TuneMavens Privacy Policy and Terms URLs (required before switching to Live mode).
4. **User Data Deletion:** Select **Data Deletion Callback URL** and enter:
   ```text
   https://api.tunemavens.com/api/social-ai/meta/data-deletion
   ```
5. Save your **App ID** (`META_APP_ID`) and **App Secret** (`META_APP_SECRET`).

### 2.3 Facebook Login for Business → Settings
Add the **Facebook Login for Business** product to your app, then configure:

1. **Valid OAuth Redirect URIs** *(add one at a time)*:
   ```text
   https://api.tunemavens.com/api/social-oauth/meta/callback
   https://api.tunemavens.com/api/social-oauth/threads/callback
   ```
   *(Optionally add `http://localhost:8001/api/social-oauth/meta/callback` for local development.)*

2. **Redirect URI Validator:**
   Paste `https://api.tunemavens.com/api/social-oauth/meta/callback` and click **Check URI** to confirm it is valid.

3. **Allowed Domains for the JavaScript SDK:**
   > **Important UI Rule:** Enter **one full `https://` origin at a time** and press **Enter** after each so it becomes an individual pill/tag. Do **not** paste multiple lines at once, do **not** include trailing slashes, and do **not** use `http://` (otherwise Meta throws `js_sdk_redirect_domains[0] should represent a valid URL`).

   Primary TuneMavens origins:
   ```text
   https://tunemavens.com
   https://www.tunemavens.com
   https://djs.tunemavens.com
   https://labels.tunemavens.com
   https://producers.tunemavens.com
   https://mediahouses.tunemavens.com
   https://api.tunemavens.com
   ```
   Ecosystem origins (if connecting from sister portals):
   ```text
   https://tunestream.co
   https://www.tunestream.co
   https://syncmavens.com
   https://www.syncmavens.com
   https://intermaven.io
   https://www.intermaven.io
   ```

4. **Deauthorize Callback URL:**
   ```text
   https://api.tunemavens.com/api/social-ai/meta/deauthorize
   ```

5. **Data Deletion Request URL:**
   ```text
   https://api.tunemavens.com/api/social-ai/meta/data-deletion
   ```

### 2.4 Threads API → Settings
Add the **Threads API** product to your app, then configure:
1. **Redirect Callback URLs:**
   ```text
   https://api.tunemavens.com/api/social-oauth/threads/callback
   ```
2. **Uninstall Callback URL:**
   ```text
   https://api.tunemavens.com/api/social-ai/meta/deauthorize
   ```
3. **Delete Callback URL:**
   ```text
   https://api.tunemavens.com/api/social-ai/meta/data-deletion
   ```
4. Save the **Threads App ID** (`THREADS_APP_ID`) and **Threads App Secret** (`THREADS_APP_SECRET`) shown on that page.

### 2.5 Permissions & Scopes
In **App Review → Permissions and Features**, request Advanced Access for:
- **Facebook Pages:**
  - `pages_show_list` — list the user's Pages
  - `pages_read_engagement` — read Page engagement metrics
  - `pages_manage_posts` — publish posts, photos, videos, and Reels to a Page
- **Instagram (Business or Creator accounts linked to a Facebook Page):**
  - `instagram_basic`
  - `instagram_content_publish` — publish Feed posts, Carousels, Reels, and Stories
  - `instagram_manage_insights` *(optional)* — read IG analytics
- **Threads:**
  - `threads_basic`
  - `threads_content_publish`

### 2.6 OAuth Token Exchange & Publishing Flow
1. **Facebook & Instagram OAuth:**
   - Redirect user to `https://www.facebook.com/v21.0/dialog/oauth` with `client_id`, `redirect_uri`, `state`, and `scope`.
   - Exchange `code` at `GET https://graph.facebook.com/v21.0/oauth/access_token` for a short-lived user token.
   - Exchange for a **60-day Long-Lived User Token** using `grant_type=fb_exchange_token`.
   - Fetch Page tokens via `GET /me/accounts` (Page tokens derived from a long-lived user token do not expire unless revoked) and resolve `instagram_business_account.id` via `GET /{page_id}?fields=instagram_business_account`.
2. **Threads OAuth:**
   - Exchange code at `https://graph.threads.net/oauth/access_token`, then exchange for a 60-day token via `https://graph.threads.net/access_token?grant_type=th_exchange_token`.
3. **Publishing:**
   - **Facebook Page:** `POST https://graph.facebook.com/v21.0/{page_id}/feed` (or `/photos`, `/videos`).
   - **Instagram (2-step container flow):**
     1. `POST https://graph.facebook.com/v21.0/{ig_user_id}/media` with a public HTTPS `image_url` or `video_url` (e.g., from Cloudflare R2 / S3) and `caption`.
     2. `POST https://graph.facebook.com/v21.0/{ig_user_id}/media_publish` with `creation_id={id}`.
   - **Threads (2-step container flow):**
     1. `POST https://graph.threads.net/v1.0/{threads_user_id}/threads`
     2. `POST https://graph.threads.net/v1.0/{threads_user_id}/threads_publish`

### 2.7 App Review & Going Live
- While in **Development** mode, only **App Admins / Developers / Testers** listed under **App Roles** can connect and publish.
- Record screencasts showing TuneMavens connecting a Facebook Page / Instagram / Threads account and publishing a post, submit for **App Review**, and switch the app toggle from **Development** to **Live**.

---

## 3. YouTube (Google Data API v3)

> Note: `YOUTUBE_API_KEY` in `backend/services/youtube_service.py` only handles public read-only stats. Uploading videos/Shorts requires **OAuth 2.0**.

1. Open **Google Cloud Console** (`https://console.cloud.google.com`) and select/create your project.
2. Go to **APIs & Services → Library** and enable **YouTube Data API v3**.
3. Configure **OAuth consent screen** (User Type: **External**), add app name, support email, and scopes:
   - `https://www.googleapis.com/auth/youtube.upload` (upload videos & Shorts)
   - `https://www.googleapis.com/auth/youtube.readonly` (channel info & analytics)
4. Go to **Credentials → Create Credentials → OAuth client ID** → **Web application**:
   - Authorized redirect URI:
     ```text
     https://api.tunemavens.com/api/social-oauth/youtube/callback
     ```
   - Save `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
5. **OAuth & Publishing:**
   - Include `access_type=offline` and `prompt=consent` in the auth URL so Google returns a **`refresh_token`** (access tokens expire in 1 hour).
   - Upload videos/Shorts via `POST https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`.
6. **Verification:** Unverified Google OAuth apps have video uploads locked to **Private** until Google completes OAuth verification.

---

## 4. TikTok (Login Kit & Content Posting API)

1. Go to **TikTok for Developers** (`https://developers.tiktok.com`) → **Manage Apps** → **Connect an app**.
2. Add products:
   - **Login Kit**
   - **Content Posting API**
3. Set **Redirect URI**:
   ```text
   https://api.tunemavens.com/api/social-oauth/tiktok/callback
   ```
4. Request scopes:
   - `user.info.basic`
   - `video.publish` (direct post) and/or `video.upload` (send to TikTok drafts/inbox)
5. Save `TIKTOK_CLIENT_KEY` and `TIKTOK_CLIENT_SECRET`.
6. **OAuth & Publishing:**
   - Uses OAuth 2.0 with PKCE (`https://www.tiktok.com/v2/auth/authorize/`), exchanging codes at `https://open.tiktokapis.com/v2/oauth/token/`.
   - Initialize publishing via `POST https://open.tiktokapis.com/v2/post/publish/video/init/` using `PULL_FROM_URL` (requires domain verification in TikTok Developer Portal) or `FILE_UPLOAD`.
7. **Audit:** Unaudited apps can only post to private/sandbox accounts until approved via TikTok App Review.

---

## 5. X / Twitter (OAuth 2.0 PKCE & v2 API)

1. Go to **X Developer Portal** (`https://developer.x.com`) and create a **Project** and **App**.
   - Note: X's **Free** tier has strict monthly write limits; **Basic** or **Pro** is typically needed for multi-user SaaS publishing.
2. Under **User authentication settings → Set up**:
   - App permissions: **Read and write**
   - Type of App: **Web App, Automated App or Bot**
   - Callback URI:
     ```text
     https://api.tunemavens.com/api/social-oauth/twitter/callback
     ```
3. Save `TWITTER_CLIENT_ID` and `TWITTER_CLIENT_SECRET`.
4. **OAuth 2.0 PKCE & Publishing:**
   - Authorize at `https://twitter.com/i/oauth2/authorize` with scopes `tweet.read tweet.write users.read offline.access`.
   - Exchange code at `POST https://api.twitter.com/2/oauth2/token`.
   - Publish posts via `POST https://api.twitter.com/2/tweets`.

---

## 6. LinkedIn (OpenID Connect & Share API)

1. Go to **LinkedIn Developer Portal** (`https://www.linkedin.com/developers`) → **Create app** and link it to your **LinkedIn Company Page**.
2. Under **Products**, request:
   - **Share on LinkedIn** (`w_member_social` for personal profiles)
   - **Sign In with LinkedIn using OpenID Connect** (`openid`, `profile`, `email`)
   - *(Optional, for Company Pages)*: **Community Management API** (`w_organization_social`, requires separate review)
3. Under **Auth → OAuth 2.0 settings**, add Redirect URL:
   ```text
   https://api.tunemavens.com/api/social-oauth/linkedin/callback
   ```
4. Save `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET`.
5. **OAuth & Publishing:**
   - Access tokens last **60 days**.
   - Fetch user URN via `GET https://api.linkedin.com/v2/userinfo` (`sub` → `urn:li:person:{sub}`).
   - Publish posts via `POST https://api.linkedin.com/rest/posts` (include the `LinkedIn-Version` header).

---

## 7. TuneMavens Backend Environment Variables

Add these to your production environment (Hostinger VPS / Render / `backend/.env`):

```env
# --- Public API Base URL ---
PUBLIC_API_URL=https://api.tunemavens.com
OAUTH_TOKEN_ENCRYPTION_KEY=<32-byte-fernet-key>

# --- Meta (Facebook, Instagram, Threads) ---
META_APP_ID=
META_APP_SECRET=
THREADS_APP_ID=
THREADS_APP_SECRET=

# --- YouTube (Google OAuth) ---
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# --- TikTok ---
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=

# --- X (Twitter) ---
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=

# --- LinkedIn ---
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=
```

---

## 8. Wiring OAuth & Auto-Publishing into TuneMavens

To complete the end-to-end Social AI integration in TuneMavens:

1. **Create `backend/routes/social_oauth_router.py`** and mount it in `backend/server.py`:
   - `GET /api/social-oauth/{platform}/connect` — generates the provider authorization URL with a signed `state` parameter.
   - `GET /api/social-oauth/{platform}/callback` — exchanges the `code` for access/refresh tokens, encrypts and stores them in `db.social_connections` (keyed by `user_id`, `provider`, and `provider_user_id` so the existing Meta Data Deletion & Deauthorize callbacks automatically clean them up).
   - `GET /api/social-oauth/connections` & `DELETE /api/social-oauth/{platform}` — lets `SocialAI.jsx` display connected accounts and disconnect buttons.
2. **Add a Scheduled Post Publisher Worker:**
   - Poll `db.scheduled_posts` (managed by `backend/routes/social_ai_router.py`) where `status == "scheduled"` and `scheduled_at <= now`.
   - Refresh expired tokens (Google, TikTok, X), call the platform's publish endpoint, and update `status` to `"published"` (with external post ID/URL) or `"failed"` (with error details).
