# TuneMavens Social AI — Meta App Review Submission Package

> Prepared in accordance with Meta's **App Review Submission Guide** (`developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/app-review/submission-guide`).

---

## 1. App Settings → Basic (Ready-to-Enter Values)

| Field | Value |
| :--- | :--- |
| **App Icon (1024 × 1024 PNG)** | `apps/portal/public/tunemavens-app-icon-1024.png` |
| **App Domains** | `tunemavens.com`, `api.tunemavens.com` |
| **Privacy Policy URL** | `https://tunemavens.com/privacy` |
| **Terms of Service URL** | `https://tunemavens.com/terms` |
| **User Data Deletion** | Select **Data Deletion Callback URL** → `https://api.tunemavens.com/api/social-ai/meta/data-deletion` |
| **Data Deletion Instructions URL** *(if requested)* | `https://tunemavens.com/privacy#retention-and-deletion` |

---

## 2. Facebook Login for Business & Threads API Settings

### Facebook Login for Business → Settings
- **Valid OAuth Redirect URIs:**
  - `https://api.tunemavens.com/api/social-oauth/meta/callback`
- **Deauthorize Callback URL:**
  - `https://api.tunemavens.com/api/social-ai/meta/deauthorize`
- **Data Deletion Request URL:**
  - `https://api.tunemavens.com/api/social-ai/meta/data-deletion`
- **Allowed Domains for the JavaScript SDK:**
  - `https://tunemavens.com`
  - `https://www.tunemavens.com`
  - `https://api.tunemavens.com`

### Threads API → Settings
- **Redirect Callback URL:**
  - `https://api.tunemavens.com/api/social-oauth/threads/callback`
- **Uninstall Callback URL:**
  - `https://api.tunemavens.com/api/social-ai/meta/deauthorize`
- **Delete Callback URL:**
  - `https://api.tunemavens.com/api/social-ai/meta/data-deletion`

---

## 3. Permissions & Usage Descriptions (Copy-Paste for App Review)

### `pages_show_list`
- **Why we need it:** TuneMavens Social AI allows artists, DJs, and record labels to connect their Facebook Pages to our release marketing studio. We use `pages_show_list` solely to display a dropdown of the user's managed Facebook Pages inside **Social AI → Connected Accounts** so the user can choose which Page to publish to.
- **How to test:** Log in → open **Social AI** → click **Connected Accounts** → click **Connect Facebook & Instagram** → complete OAuth → observe the **Active Facebook Page** selector populated with your Pages.

### `pages_read_engagement`
- **Why we need it:** Creators use TuneMavens Social AI to monitor recent Page posts and engagement performance alongside their music release campaigns. We use `pages_read_engagement` to fetch recent Page post permalinks and engagement context inside **Social AI → Connected Accounts → Fetch Page Insights**.
- **How to test:** In **Social AI → Connected Accounts**, select a Facebook Page and click **Fetch Page Insights** to display recent Page posts.

### `pages_manage_posts`
- **Why we need it:** TuneMavens Social AI generates release announcements, tour updates, and promotional captions for musicians and labels. We use `pages_manage_posts` only when the user explicitly clicks **Publish Now** (from **Connected Accounts** or **Content Calendar**) to publish text or photo posts to their selected Facebook Page.
- **How to test:** In **Social AI → Connected Accounts**, select `facebook`, enter a caption (and optional HTTPS image URL), and click **Publish to facebook** — or click **Publish Now** on a Facebook item in **Content Calendar**.

### `instagram_basic`
- **Why we need it:** Artists connect their Instagram Business or Creator account (linked to a Facebook Page) to TuneMavens Social AI. We use `instagram_basic` to identify the linked Instagram Business account username and profile metadata so the user can select it as a publishing destination.
- **How to test:** Connect Facebook & Instagram in **Social AI → Connected Accounts** and observe the **Active Instagram Business** selector populated with the linked `@username`.

### `instagram_content_publish`
- **Why we need it:** Musicians and labels use TuneMavens Social AI to publish cover art, single announcements, and promotional graphics directly to their Instagram Business feed. We use `instagram_content_publish` exclusively upon explicit user action (**Publish Now**) via the 2-step Graph API container flow (`/media` → `/media_publish`).
- **How to test:** In **Social AI → Connected Accounts**, select `instagram`, enter a caption and a public HTTPS image URL (e.g. `https://tunemavens.com/tunemavens-app-icon-1024.png`), and click **Publish to instagram**.

### `instagram_manage_insights` *(if requested)*
- **Why we need it:** Displays basic Instagram Business account metrics (`followers_count`, `media_count`) in **Social AI → Connected Accounts → Fetch Page Insights** so creators can track audience growth alongside their release campaigns.

### `threads_basic` & `threads_content_publish` *(Threads API)*
- **Why we need it:** Allows creators to connect their Threads profile (`threads_basic`) and publish release updates or cover art directly to Threads (`threads_content_publish`) upon explicit user click.
- **How to test:** Click **Connect Threads** in **Social AI → Connected Accounts**, authorize, select `threads`, enter a caption, and click **Publish to threads**.

---

## 4. Data Handling Questions (Compliance Reference)

1. **How is Meta Platform Data stored?**
   - OAuth access tokens are encrypted at rest using Fernet symmetric encryption (`OAUTH_TOKEN_ENCRYPTION_KEY`) in MongoDB (`db.social_connections`) and are never returned to the browser in API responses.
2. **Is Meta Platform Data shared with third parties?**
   - **No.** TuneMavens never sells, rents, or shares Meta Platform Data with data brokers or third-party advertisers.
3. **How can users delete their data?**
   - Users can click **Disconnect** inside **Social AI → Connected Accounts** (immediately deletes their `db.social_connections` record), or remove the app in Facebook/Instagram **Apps and Websites** settings, which invokes our signed `POST /api/social-ai/meta/data-deletion` callback and returns a verifiable confirmation code + status URL.

---

## 5. Pre-Submission Verification Checklist

- [ ] Set `META_APP_ID`, `META_APP_SECRET`, `THREADS_APP_ID`, `THREADS_APP_SECRET`, `OAUTH_TOKEN_ENCRYPTION_KEY`, `PUBLIC_API_URL=https://api.tunemavens.com`, `FRONTEND_URL=https://tunemavens.com` in production environment.
- [ ] Deploy updated `backend` and `apps/portal` build.
- [ ] Verify `GET https://api.tunemavens.com/api/social-oauth/status` returns `configured: true`.
- [ ] Verify `GET https://api.tunemavens.com/api/social-ai/meta/data-deletion` and `/meta/deauthorize` return `200 OK` (`status: "ready"`).
- [ ] Make at least **one live API test call** with an App Admin/Tester account for every requested permission (Connect → Fetch Insights → Publish Post) within 30 days of submitting.
- [ ] Record English-language screencasts for each permission showing login → **Social AI → Connected Accounts** → OAuth consent → live action (Page list, Publish, Insights) and resulting post on Facebook/Instagram/Threads.
- [ ] Provide active **Reviewer Test Account** credentials (email + password on `tunemavens.com`) in the App Review submission notes.
