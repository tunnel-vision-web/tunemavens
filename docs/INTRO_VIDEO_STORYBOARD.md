# TuneMavens & Intermaven Network — Shot-by-Shot Storyboard & Capture Guide

This guide maps every scene in [INTRO_VIDEO_SCRIPT.md](INTRO_VIDEO_SCRIPT.md) to live UI routes, components, and motion-graphics overlays so your video editor or screen-capture operator can record assets directly from the running apps.

---

## Scene Breakdown

| Time | Scene | Visual / Motion Type | Portal Route / UI Source | Key On-Screen Callouts |
|---|---|---|---|---|
| **0:00 – 0:50** | **Cold Open: One Ecosystem, Zero Silos** | Motion graphics + fast UI cuts | `/` (Portal Home), `PerfectForSidebar` | *"4 Platforms. 1 Operating System."* |
| **0:50 – 1:45** | **4-Platform Architecture & Zero-Subscription** | Animated node diagram + Wallet modal | `/pricing`, Network Credits Top-Up modal (Stripe + M-Pesa STK Push) | `intermaven.io` • `tunemavens.com` • `tunestream.co` • `syncmavens.com` • *"0 Monthly Fees"* |
| **1:45 – 2:30** | **Creators: Artists, Producers & Songwriters** | Screen capture + cursor highlights | `/for/creator`, `/epk/:slug` (`CreatorEpkView.jsx`), Beat Store & Smart CRM | *"Standalone Creator Web Worlds"*, *"Beat Store"*, *"Mastering Brief AI"*, *"Smart CRM"* |
| **2:30 – 3:10** | **DJs (`tunedj`)** | Screen capture | `/for/dj`, `/epk/:slug?persona=dj` (`PersonaEpkSections.jsx`) | *"Rights-Cleared Mixes"*, *"Rate Card One-Sheet"*, *"Escrow Gig Booking"* |
| **3:10 – 3:45** | **Podcasters (`Tunepod`)** | Screen capture | `/for/podcaster`, `/epk/:slug?persona=podcaster` | *"Chapters & Transcripts"*, *"Audience Demographics"*, *"Sponsorship Rate Card"* |
| **3:45 – 4:30** | **Record Labels & A&R (`Tunelabel`)** | Screen capture + waterfall animation | `/for/label`, `BulkCatalogueIngestModal`, TuneLedger & MyContracts | *"Bulk Catalogue Studio"*, *"7-Tier Waterfall • Zero Cross-Collateralization"*, *"MyContracts E-Sign"* |
| **4:30 – 5:00** | **Music Supervisors (`SyncMavens`)** | Screen capture | `/for/supervisor`, `/sync-placement`, `apps/syncmavens` | *"Sync Brief AI"*, *"Option 1: Agency / Option 2: 15% Direct"*, *"100% Publishing Retained"* |
| **5:00 – 5:15** | **Media Houses (`Tunemedia`)** | Screen capture | `/for/media-house` | *"Programmatic Content"*, *"Bulk Sync Licensing"* |
| **5:15 – 5:40** | **Corporate Brands (`Tunecorp`)** | Screen capture | `/for/corporate` (`CorporateLandingPage.jsx`) | *"15s / 30s Audio Spots"*, *"Live CPM Telemetry"* |
| **5:40 – 6:05** | **Venture Capitalists (`Tune Capital`)** | Screen capture | `/for/vc`, `/tour-capital` (`VcDiscoverCreatorsApp.jsx`) | *"VC Discover"*, *"Streaming Velocity"*, *"Contract-Isolated Underwriting"* |
| **6:05 – 6:20** | **Affiliates & Partners** | Screen capture / badge overlay | `/affiliates` | *"Ecosystem Referral Program"* |
| **6:20 – 7:05** | **Everyday Listeners (`TuneStream`)** | Desktop + Mobile screen capture | `/for/consumer`, `apps/tunestream` | *"Lossless Audio"*, *"Direct Artist Tipping"*, *"QR Event Tickets"* |
| **7:05 – 7:30** | **Closing CTA** | Motion graphics ring of all 10 logos | `/for` (`PerfectForSidebar.jsx` brand assets) | *"One Login. Zero Monthly Subscriptions. tunemavens.com"* |

---

## Visual & Design Consistency Checklist

- **Palette:** Dark midnight navy (`#071d2c` / `#0a0e20`) with crisp cyan (`#22d3ee` / `#00f0ff`), purple (`#8b5cf6`), emerald (`#10b981`), and amber (`#f59e0b`) persona accents.
- **Audio Bed:** Clean, upbeat instrumental groove (around 100–115 BPM) ducked to `-18 dB` under voiceover.
- **Lower-Thirds:** Use each persona's official brand badge (`Tunepod`, `tunedj`, `Tunelabel`, `SyncMavens`, `Tunemedia`, `Tunecorp`, `Tune Capital`, `TuneStream`) when their chapter begins.
