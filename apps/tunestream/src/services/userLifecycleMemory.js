/**
 * TuneMavens User Lifecycle Memory Service
 * 
 * Persistently tracks and manages all user actions, activities, milestones,
 * and workspace interactions across the complete user lifecycle.
 * Provides rich memory context to the AI Prompt Assistant.
 */

const LIFECYCLE_STORAGE_KEY_PREFIX = 'tunemavens_lifecycle_memory_';
const CHAT_HISTORY_STORAGE_KEY_PREFIX = 'tunemavens_ai_chat_';

// Map workspace tabs/apps to contextual Help Knowledge Base article IDs
export const APP_DOC_MAPPINGS = {
  // Overview Dashboard
  'home': {
    articleId: 'master-vs-composition-copyright',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Master vs. Composition Rights Guide',
    appTitle: 'Overview Dashboard'
  },
  // Splits & Royalty Accounting
  'splits': {
    articleId: 'studio-split-sheets-guide',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Split Sheets & Royalty Waterfall Guide',
    appTitle: 'TuneLedger / Split Cascade'
  },
  // Publishing Administration
  'publishing-election': {
    articleId: 'publishing-deals-admin-vs-copub-vs-buyout',
    fallbackArticleId: 'master-vs-composition-copyright',
    label: 'Publishing Deals & Global Rights Guide',
    appTitle: 'TuneMavens Publishing'
  },
  'publishing': {
    articleId: 'master-vs-composition-copyright',
    fallbackArticleId: 'mechanical-royalties-and-mlc',
    label: 'Master vs. Composition Rights Guide',
    appTitle: 'Publishing Administration'
  },
  // AI Mastering
  'mastering': {
    articleId: 'masterlab-ai-mastering',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'MasterLab AI & Streaming LUFS Standards',
    appTitle: 'MasterLab AI Studio'
  },
  // Sync Placements & Clearances
  'sync': {
    articleId: 'sync-licensing-masterclass',
    fallbackArticleId: 'syncmavens-licensing-platform',
    label: 'Sync Placement & Supervisor Pitching Masterclass',
    appTitle: 'SyncMavens Licensing Marketplace'
  },
  'sync-placement': {
    articleId: 'sync-licensing-masterclass',
    fallbackArticleId: 'syncmavens-licensing-platform',
    label: 'Sync Briefs & Clearances Guide',
    appTitle: 'Sync Placement Hub'
  },
  // EPK & Web Worlds
  'epk': {
    articleId: 'epk-studio-and-custom-domains',
    fallbackArticleId: 'music-metadata-isrc-iswc-ipi-upc',
    label: 'EPK Studio & Custom Domain Setup',
    appTitle: 'TuneCreators EPK Studio'
  },
  'epk-builder': {
    articleId: 'epk-studio-and-custom-domains',
    fallbackArticleId: 'music-metadata-isrc-iswc-ipi-upc',
    label: 'EPK Studio & Custom Domain Setup',
    appTitle: 'EPK Builder'
  },
  // Corporate Ads & Sponsorships
  'corporate-ads': {
    articleId: 'corporate-ads-and-brand-flights',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Corporate Ad Rates & Brand Flights Guide',
    appTitle: 'Corporate Advertising Console'
  },
  // Record Label Administration & Team Seats
  'label-team': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'master-vs-composition-copyright',
    label: 'Team Roles & Label Roster Management',
    appTitle: 'Roster & Team Seats'
  },
  // Distribution
  'distribution': {
    articleId: 'music-metadata-isrc-iswc-ipi-upc',
    fallbackArticleId: 'mechanical-royalties-and-mlc',
    label: 'Metadata, ISRC & DSP Distribution Guide',
    appTitle: 'Music Distribution Hub'
  },
  'distribution-election': {
    articleId: 'music-metadata-isrc-iswc-ipi-upc',
    fallbackArticleId: 'mechanical-royalties-and-mlc',
    label: 'Metadata, ISRC & DSP Distribution Guide',
    appTitle: 'Distribution Portal'
  },
  // Tours & Live Bookings
  'tours': {
    articleId: 'live-touring-guarantees-riders-settlements',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'Live Touring, Riders & Settlements Guide',
    appTitle: 'TuneBookings & Tour Manager'
  },
  'booking': {
    articleId: 'live-touring-guarantees-riders-settlements',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'Tour Booking & Escrow Guide',
    appTitle: 'TuneBookings'
  },
  // Smart Contracts & Escrow
  'contracts': {
    articleId: 'studio-split-sheets-guide',
    fallbackArticleId: 'publishing-deals-admin-vs-copub-vs-buyout',
    label: 'Smart Contracts & Negotiation Guide',
    appTitle: 'Contracting & Deal Console'
  },
  'escrow': {
    articleId: 'studio-split-sheets-guide',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Escrow Contracts & Deal Waterfall Guide',
    appTitle: 'Escrow Contracts'
  },
  // Catalog Management
  'catalog': {
    articleId: 'music-metadata-isrc-iswc-ipi-upc',
    fallbackArticleId: 'master-vs-composition-copyright',
    label: 'Catalog Identifiers & Black Box Prevention',
    appTitle: 'Catalogue Manager'
  },
  // TuneStream & DJ Pool
  'tunestream': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'masterlab-ai-mastering',
    label: 'TuneStream Lossless Audio & Payouts',
    appTitle: 'TuneStream Lossless Player'
  },
  'companion': {
    articleId: 'tunecompanion-creator-operating-system',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'TuneCompanion Creator Copilot & Telemetry Guide',
    appTitle: 'TuneCompanion Operating System'
  },
  'tunecompanion': {
    articleId: 'tunecompanion-creator-operating-system',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'TuneCompanion Creator Copilot Guide',
    appTitle: 'TuneCompanion Operating System'
  },
  'djpool': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'sync-licensing-masterclass',
    label: 'DJ Pool & Track Streaming Guide',
    appTitle: 'DJ Pool MVP'
  },
  'library': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'masterlab-ai-mastering',
    label: 'Lossless Streaming & Personal Library',
    appTitle: 'TuneStream Library'
  },
  'stream-controls': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'masterlab-ai-mastering',
    label: 'Streaming Controls & Audio Fidelity',
    appTitle: 'TuneStream Audio Controls'
  },
  // Profile, Account & Tax
  'profile': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'legal-foundations-llc-trademark-tax-w8ben',
    label: 'Account Security & W-8BEN Tax Guide',
    appTitle: 'Profile & Settings'
  },
  'settings': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'legal-foundations-llc-trademark-tax-w8ben',
    label: 'Account Security & Permissions Guide',
    appTitle: 'Profile & Settings'
  },
  'account': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'legal-foundations-llc-trademark-tax-w8ben',
    label: 'Security, 2FA & Permissions',
    appTitle: 'Account Management'
  },
  // CRM, CMS & Social AI
  'crm': {
    articleId: 'smart-crm-email-reachout-and-target-groups',
    fallbackArticleId: 'smart-crm-affiliate-attribution-and-learning-engine',
    label: 'Smart CRM & Email Reachout Guide',
    appTitle: 'Smart CRM & Email Reachout'
  },
  'cms': {
    articleId: 'epk-studio-and-custom-domains',
    fallbackArticleId: 'music-metadata-isrc-iswc-ipi-upc',
    label: 'EPK & Web World CMS Guide',
    appTitle: 'TuneCreators CMS'
  },
  'social-ai': {
    articleId: 'epk-studio-and-custom-domains',
    fallbackArticleId: 'sync-licensing-masterclass',
    label: 'Social Media AI Strategy Guide',
    appTitle: 'Social Media AI Copilot'
  },
  // POS & Touring Merch
  'pos-inventory': {
    articleId: 'live-touring-guarantees-riders-settlements',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'Tour Merch & Settlement Guide',
    appTitle: 'POS Tour Merch Inventory'
  },
  'pos-settlement': {
    articleId: 'live-touring-guarantees-riders-settlements',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'Nightly Settlement & Accounting Guide',
    appTitle: 'POS Nightly Settlements'
  },
  'pos-devices': {
    articleId: 'live-touring-guarantees-riders-settlements',
    fallbackArticleId: 'account-security-2fa-and-roles',
    label: 'Card Readers & Hardware Setup',
    appTitle: 'POS Terminal Devices'
  },
  // Domain Mappings & Promoted Acts
  'domain-mappings': {
    articleId: 'epk-studio-and-custom-domains',
    fallbackArticleId: 'account-security-2fa-and-roles',
    label: 'DNS & Custom Domain Verification',
    appTitle: 'Domain Mappings'
  },
  'promoted-acts': {
    articleId: 'corporate-ads-and-brand-flights',
    fallbackArticleId: 'universal-credits-system-guide',
    label: 'Promoted Acts & Featured Sponsorships',
    appTitle: 'Promoted Acts Admin'
  },
  // Credits, Pricing & Marketplace
  'pricing': {
    articleId: 'universal-credits-system-guide',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Universal Credits & App Billing Guide',
    appTitle: 'Credits & Pricing'
  },
  'tips': {
    articleId: 'universal-credits-system-guide',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Fan Tips & Universal Credits Guide',
    appTitle: 'Consumer Tips & Payouts'
  },
  'app-marketplace': {
    articleId: 'universal-credits-system-guide',
    fallbackArticleId: 'master-vs-composition-copyright',
    label: 'App Subscriptions & Credits Guide',
    appTitle: 'App Marketplace'
  },
  // Support, Claims, Disputes & Audits
  'support': {
    articleId: 'how-support-ticketing-works',
    fallbackArticleId: 'tuneledger-escrow-dispute-locks',
    label: 'Support Claims & Dispute Resolutions Guide',
    appTitle: 'Support & AI Claims Desk'
  },
  'claims': {
    articleId: 'how-support-ticketing-works',
    fallbackArticleId: 'tuneledger-escrow-dispute-locks',
    label: 'Filing Claims & Warranty Clearances',
    appTitle: 'Support & AI Claims Desk'
  },
  'tickets': {
    articleId: 'how-support-ticketing-works',
    fallbackArticleId: 'tuneledger-escrow-dispute-locks',
    label: 'Support Ticketing & Resolution Guide',
    appTitle: 'Support & AI Claims Desk'
  },
  'audit': {
    articleId: 'tuneledger-escrow-dispute-locks',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'TuneLedger Audit Locks & Dispute Escrow',
    appTitle: 'TuneLedger Audit Console'
  },
  'diagnostics': {
    articleId: 'tunesupport-ai-diagnosis-and-resolution',
    fallbackArticleId: 'unified-credits-support-and-refunds',
    label: 'DDEX & Stems Health Diagnostics',
    appTitle: 'DDEX Health & Diagnostics'
  },
  'disputes': {
    articleId: 'tuneledger-escrow-dispute-locks',
    fallbackArticleId: 'how-support-ticketing-works',
    label: 'TuneLedger Escrow Dispute Locks',
    appTitle: 'Dispute Resolution Console'
  },
  'community': {
    articleId: 'how-support-ticketing-works',
    fallbackArticleId: 'tuneledger-escrow-dispute-locks',
    label: 'Community & Support Claims Desk',
    appTitle: 'TuneMavens Community'
  },  // Phase 9: Ad Injection & Telemetry
  'ad-injection': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Ad Flight Engine & Telemetry Guide',
    appTitle: 'Corporate Ads & Injection Engine'
  },
  'ads': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Ad Flight Engine & Telemetry Guide',
    appTitle: 'Corporate Advertising Console'
  },
  // Phase 4: Path C & Catalogue Acquisitions
  'catalogue-acquisitions': {
    articleId: 'distribution-path-c-and-catalogue-acquisitions',
    fallbackArticleId: 'music-metadata-isrc-iswc-ipi-upc',
    label: 'Path C & Catalogue Acquisition Guide',
    appTitle: 'Catalogue Acquisitions & Buyouts'
  },
  // Phase 5: DJ Pool Engine
  'dj-pool': {
    articleId: 'dj-pool-engine-and-dancefloor-clearance',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'DJ Pool & Dancefloor Clearance Guide',
    appTitle: 'DJ Pool Engine'
  },
  // Phase 8: MyContracts Vault
  'mycontracts': {
    articleId: 'mycontracts-legal-vault-and-escrow',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'MyContracts Legal Vault & Escrow Guide',
    appTitle: 'MyContracts Vault'
  },
  // Phase 5.5: Wall of Fame & EPK Induction
  'wall-of-fame': {
    articleId: 'community-wall-of-fame-and-epk-induction',
    fallbackArticleId: 'epk-studio-and-custom-domains',
    label: 'Wall of Fame & EPK Induction Guide',
    appTitle: 'Wall of Fame & Milestones'
  },
  // Phase 6.5: Smart CRM & Inbox
  'inbox': {
    articleId: 'crm-growth-engine-and-inbox',
    fallbackArticleId: 'epk-studio-and-custom-domains',
    label: 'Smart CRM & Communications Inbox Guide',
    appTitle: 'Smart CRM & Inbox'
  },
  // Phase 8.5: Localization & Multi-Currency
  'localization': {
    articleId: 'ecosystem-localization-and-multi-currency',
    fallbackArticleId: 'universal-credits-system-guide',
    label: 'Localization & Multi-Currency Guide',
    appTitle: 'Localization & Global Markets'
  },
  // Phase 10: Media House
  'media-house': {
    articleId: 'media-house-routing-and-broadcast-syndication',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Media House & Broadcast Syndication Guide',
    appTitle: 'Media House Syndicate'
  },
  // Phase 2: Offline Crates & Lossless Audio
  'offline-crates': {
    articleId: 'tunestream-offline-crates-and-tipping',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Offline Crates & Lossless Caching Guide',
    appTitle: 'Offline Crates Vault'
  },

  'dj-mixes': {
    articleId: 'dj-pool-engine-and-dancefloor-clearance',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'DJ Mix Continuous Audio Track Extraction & 100% Prior Clearance',
    appTitle: 'DJ Mixes & Sovereign Clearance'
  },

  // TuneStream Audiophile & Discovery Tabs
  'podcasts': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Podcasts & Shows Streaming Hub Guide',
    appTitle: 'Podcasts & Shows Hub'
  },
  'podcaster-studio': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Podcast Studio & Audio Ad Insertion Guide',
    appTitle: 'Podcaster Studio Workspace'
  },
  'radio': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'media-house-routing-and-broadcast-syndication',
    label: 'Live 24-Bit Radio Streaming Guide',
    appTitle: 'Live 24-Bit Radio'
  },
  'explore': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'universal-credits-system-guide',
    label: 'Explore Lossless Audio & Featured Releases Guide',
    appTitle: 'Explore & Stream'
  },
  'singles': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'masterlab-ai-mastering',
    label: 'Lossless Singles & Hi-Fi Streaming Guide',
    appTitle: 'Lossless Singles'
  },
  'favorites': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'tunestream-offline-crates-and-tipping',
    label: 'Favorited Tracks & Custom Crate Guide',
    appTitle: 'Favorite Tracks'
  },
  'my-catalog': {
    articleId: 'music-metadata-isrc-iswc-ipi-upc',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Artist Catalog & Ingestion Telemetry Guide',
    appTitle: 'My Catalog'
  },
  'artists': {
    articleId: 'epk-studio-and-custom-domains',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Creator Profiles & EPK Worlds Guide',
    appTitle: 'Featured Artists'
  },
  'concerts': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'live-touring-guarantees-riders-settlements',
    label: 'Live Concerts, Passes & Ticket Settlement Guide',
    appTitle: 'Live Concerts & Passes'
  },
  'events': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'live-touring-guarantees-riders-settlements',
    label: 'Live Events & Tour Bookings Guide',
    appTitle: 'Live Events'
  },
  'mobile': {
    articleId: 'tunestream-offline-crates-and-tipping',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'TuneStream Mobile & Offline Sync Guide',
    appTitle: 'Mobile App Suite'
  },
  'native-app': {
    articleId: 'tunestream-offline-crates-and-tipping',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'TuneStream Native iOS/Android Experience Guide',
    appTitle: 'TuneStream Native App'
  },
  'apps': {
    articleId: 'universal-credits-system-guide',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Intermaven Apps & Suite Guide',
    appTitle: 'Apps Suite'
  },
  'docs': {
    articleId: 'how-support-ticketing-works',
    fallbackArticleId: 'master-vs-composition-copyright',
    label: 'TuneMavens Documentation & Knowledge Base',
    appTitle: 'Developer & Creator Docs'
  },

  // Persona Scopes & Admin
  'admin': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'community-wall-of-fame-and-epk-induction',
    label: 'Backend Operations, RBAC & Security Guide',
    appTitle: 'Backend Admin Console'
  },
  'backend-admin': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'community-wall-of-fame-and-epk-induction',
    label: 'Backend Operations, RBAC & Security Guide',
    appTitle: 'Backend Admin Console'
  },
  'admin-team': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'account-security-2fa-and-roles',
    label: 'Platform Administration & Team Seats Guide',
    appTitle: 'Site Admin Team & Seats'
  },
  'affiliates': {
    articleId: 'affiliate-program-guide',
    fallbackArticleId: 'affiliate-payouts-mpesa-settlement',
    label: 'Affiliate Scheme & Multi-Stream Commissions Guide',
    appTitle: 'Affiliate Partner Network'
  },
  'affiliate': {
    articleId: 'affiliate-program-guide',
    fallbackArticleId: 'affiliate-payouts-mpesa-settlement',
    label: 'Affiliate Scheme & Multi-Stream Commissions Guide',
    appTitle: 'Affiliate Partner Network'
  },
  'corporate': {
    articleId: 'corporate-ads-and-brand-flights',
    fallbackArticleId: 'ad-injection-and-conversion-telemetry',
    label: 'Corporate Ads & Brand Flight Sponsorships Guide',
    appTitle: 'Corporate Sponsorships'
  },
  'media_house': {
    articleId: 'media-house-routing-and-broadcast-syndication',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Media House & Broadcast Syndication Guide',
    appTitle: 'Media House Syndicate'
  },
  'supervisor': {
    articleId: 'sync-licensing-masterclass',
    fallbackArticleId: 'syncmavens-licensing-platform',
    label: 'Music Supervisor Pitching & Sync Clearance Guide',
    appTitle: 'Music Supervisor Desk'
  },
  'tours-vault': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Live Tour Underwriting Vault Guide',
    appTitle: 'Tour Capital Vault'
  },
  'vc-discover': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Discover Creators & Catalog Underwriting Guide',
    appTitle: 'Discover Creators & Catalog'
  },
  'vc-portfolio': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Tour VC Underwriting & Career Sponsorship Guide',
    appTitle: 'VC Portfolio & Yield'
  },
  'vc-sponsorship': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Creator Career Sponsorship & Recoupment Guide',
    appTitle: 'VC Career Sponsorship'
  },

  'help': {
    articleId: 'how-support-ticketing-works',
    fallbackArticleId: 'master-vs-composition-copyright',
    label: 'TuneMavens Help & Industry Knowledge Base',
    appTitle: 'Help Center'
  },

  // Additional Workspace Tabs & Personas
  'overview': {
    articleId: 'master-vs-composition-copyright',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Overview & Ecosystem Rights Guide',
    appTitle: 'Overview Dashboard'
  },
  'creator': {
    articleId: 'master-vs-composition-copyright',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Creator Rights & Royalty Cascades Guide',
    appTitle: 'TuneCreators Studio'
  },
  'creator-companion': {
    articleId: 'tunecompanion-creator-operating-system',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'TuneCompanion Operating System & Cascades Guide',
    appTitle: 'TuneCompanion AI OS'
  },
  'admin': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'community-wall-of-fame-and-epk-induction',
    label: 'Platform Administration, RBAC & Security Guide',
    appTitle: 'Administration Console'
  },
  'label': {
    articleId: 'distribution-path-c-and-catalogue-acquisitions',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Record Label Console & Catalogue Acquisitions Guide',
    appTitle: 'Record Label Operations'
  },
  'dj': {
    articleId: 'dj-pool-engine-and-dancefloor-clearance',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'DJ Pool Engine & Dancefloor Clearance Guide',
    appTitle: 'DJ Crate & Live Set Hub'
  },
  'vc': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Tour VC Underwriting & Career Sponsorship Guide',
    appTitle: 'Venture Capital & LP Desk'
  },
  'investor': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Tour VC Underwriting & Career Sponsorship Guide',
    appTitle: 'Venture Capital & LP Desk'
  },
  'podcaster': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Podcast Dynamic Ad Injection & Telemetry Guide',
    appTitle: 'Podcaster Studio Hub'
  },
  'media': {
    articleId: 'media-house-routing-and-broadcast-syndication',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Media House & Broadcast Syndication Guide',
    appTitle: 'Media House & Broadcast Hub'
  },
  'media_house': {
    articleId: 'media-house-routing-and-broadcast-syndication',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Media House & Broadcast Syndication Guide',
    appTitle: 'Media House & Broadcast Hub'
  },
  'broadcast': {
    articleId: 'media-house-routing-and-broadcast-syndication',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Broadcast Operations & Syndication Guide',
    appTitle: 'Broadcast Operations Hub'
  },
  'syndication': {
    articleId: 'media-house-routing-and-broadcast-syndication',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Media House & Broadcast Syndication Guide',
    appTitle: 'Broadcast Syndication Hub'
  },
  'corporate': {
    articleId: 'corporate-ads-and-brand-flights',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Corporate Ads & Brand Flight Sponsorships Guide',
    appTitle: 'Corporate Brand Console'
  },
  'studio': {
    articleId: 'sync-licensing-masterclass',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'Recording Studio Splits & Sync Licensing Guide',
    appTitle: 'Recording Studio Partner'
  },
  'supervisor': {
    articleId: 'sync-licensing-masterclass',
    fallbackArticleId: 'syncmavens-licensing-platform',
    label: 'Music Supervisor Sync Placement Masterclass',
    appTitle: 'Sync Licensing Supervisor Desk'
  },
  'sync-master': {
    articleId: 'syncmavens-licensing-platform',
    fallbackArticleId: 'sync-licensing-masterclass',
    label: 'SyncMavens Licensing Marketplace Guide',
    appTitle: 'Sync Master App'
  },
  'tunepay': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'universal-credits-system-guide',
    label: 'TunePay Live Concert Merch POS Terminal Guide',
    appTitle: 'TunePay Universal Wallet'
  },
  'tunemavens': {
    articleId: 'universal-credits-system-guide',
    fallbackArticleId: 'master-vs-composition-copyright',
    label: 'Universal Credits & Intermaven Network Guide',
    appTitle: 'TuneMavens Ecosystem'
  },
  'audit-vault': {
    articleId: 'tuneledger-escrow-dispute-locks',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'TuneLedger Audit Vault & Escrow Locks Guide',
    appTitle: 'Audit Vault & Escrow'
  },
  'publishing-tracker': {
    articleId: 'publishing-deals-admin-vs-copub-vs-buyout',
    fallbackArticleId: 'pros-cmos-ascap-bmi-sesac-prs',
    label: 'Publishing Deals & Global Collection Tracking Guide',
    appTitle: 'Publishing Collection Tracker'
  },
  'wall-of-fame-admin': {
    articleId: 'community-wall-of-fame-and-epk-induction',
    fallbackArticleId: 'account-security-2fa-and-roles',
    label: 'Wall of Fame Nominations & EPK Induction Guide',
    appTitle: 'Wall of Fame Administration'
  },
  'consumer': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'tunestream-offline-crates-and-tipping',
    label: 'TuneStream Audiophile Streaming & Tipping Guide',
    appTitle: 'TuneStream Listener Suite'
  },
  'GB': { articleId: 'ecosystem-localization-and-multi-currency', fallbackArticleId: 'universal-credits-system-guide', label: 'Ecosystem Multi-Currency & Localized Settlement Guide', appTitle: 'Multi-Currency Settlement' },
  'NG': { articleId: 'ecosystem-localization-and-multi-currency', fallbackArticleId: 'universal-credits-system-guide', label: 'Ecosystem Multi-Currency & Localized Settlement Guide', appTitle: 'Multi-Currency Settlement' },
  'TZ': { articleId: 'ecosystem-localization-and-multi-currency', fallbackArticleId: 'universal-credits-system-guide', label: 'Ecosystem Multi-Currency & Localized Settlement Guide', appTitle: 'Multi-Currency Settlement' },
  'UG': { articleId: 'ecosystem-localization-and-multi-currency', fallbackArticleId: 'universal-credits-system-guide', label: 'Ecosystem Multi-Currency & Localized Settlement Guide', appTitle: 'Multi-Currency Settlement' },
  'US': { articleId: 'ecosystem-localization-and-multi-currency', fallbackArticleId: 'universal-credits-system-guide', label: 'Ecosystem Multi-Currency & Localized Settlement Guide', appTitle: 'Multi-Currency Settlement' },
  'ZA': { articleId: 'ecosystem-localization-and-multi-currency', fallbackArticleId: 'universal-credits-system-guide', label: 'Ecosystem Multi-Currency & Localized Settlement Guide', appTitle: 'Multi-Currency Settlement' }
};

/**
 * Primary documentation article assigned to each persona role
 */
export const PERSONA_PRIMARY_DOCS = {
  creator: {
    articleId: 'master-vs-composition-copyright',
    label: 'Master vs. Composition Rights Guide',
    appTitle: 'TuneMavens Studio'
  },
  label: {
    articleId: 'distribution-path-c-and-catalogue-acquisitions',
    label: 'Record Label Console & Catalogue Acquisitions Guide',
    appTitle: 'TuneMavens Records'
  },
  dj: {
    articleId: 'dj-pool-engine-and-dancefloor-clearance',
    label: 'DJ Pool Engine & Dancefloor Clearance Guide',
    appTitle: 'DJ Crate & Live Set Console'
  },
  supervisor: {
    articleId: 'sync-licensing-masterclass',
    label: 'Sync Placement & Supervisor Pitching Masterclass',
    appTitle: 'Sync Licensing Supervisor'
  },
  studio: {
    articleId: 'studio-split-sheets-guide',
    label: 'Producer & Songwriter Split Sheets Guide',
    appTitle: 'Recording Studio Partner'
  },
  media_house: {
    articleId: 'media-house-routing-and-broadcast-syndication',
    label: 'Media House & Broadcast Syndication Guide',
    appTitle: 'Media House & Broadcast Sync'
  },
  media: {
    articleId: 'media-house-routing-and-broadcast-syndication',
    label: 'Media House & Broadcast Syndication Guide',
    appTitle: 'Media House & Broadcast Sync'
  },
  corporate: {
    articleId: 'corporate-ads-and-brand-flights',
    label: 'Corporate Ad Rates & Brand Flights Guide',
    appTitle: 'Corporate Brand Partner'
  },
  podcaster: {
    articleId: 'ad-injection-and-conversion-telemetry',
    label: 'Dynamic Audio Ad Injection & Episode Telemetry Guide',
    appTitle: 'Podcaster Studio & Ad Insertion'
  },
  vc: {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    label: 'Tour VC Underwriting & Career Sponsorship Guide',
    appTitle: 'Venture Capital & LP Desk'
  },
  investor: {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    label: 'Tour VC Underwriting & Career Sponsorship Guide',
    appTitle: 'Venture Capital & LP Desk'
  },
  affiliate: {
    articleId: 'affiliate-program-guide',
    label: 'The TuneMavens Affiliate Scheme Guide',
    appTitle: 'Affiliate Partner Network'
  },
  admin: {
    articleId: 'account-security-2fa-and-roles',
    label: 'Account Security, 2FA & Team Roles Guide',
    appTitle: 'TuneMavens SuperAdmin'
  },
  consumer: {
    articleId: 'tunestream-audiophile-streaming',
    label: 'TuneStream Audiophile Lossless Streaming Guide',
    appTitle: 'TuneStream Listener'
  }
};

/**
 * Get the relevant Help Knowledge Base URL for the current active app or tab,
 * with deep awareness of the user's active persona.
 */
export function getRelevantDocLink(activeContext, userOrRole = null) {
  // 1. If activeContext is a specific tab/app (other than generic home/overview), use direct mapping
  if (activeContext && activeContext !== 'home' && activeContext !== 'overview' && APP_DOC_MAPPINGS[activeContext]) {
    const mapping = APP_DOC_MAPPINGS[activeContext];
    return {
      url: `/help?article=${mapping.articleId}`,
      articleId: mapping.articleId,
      label: mapping.label,
      appTitle: mapping.appTitle
    };
  }

  // 2. If on 'home', 'overview', or no specific sub-tab, resolve via the active persona
  const role = typeof userOrRole === 'string'
    ? userOrRole
    : (userOrRole?.role || userOrRole?.simulated_role);

  if (role && PERSONA_PRIMARY_DOCS[role]) {
    const personaDoc = PERSONA_PRIMARY_DOCS[role];
    return {
      url: `/help?article=${personaDoc.articleId}`,
      articleId: personaDoc.articleId,
      label: personaDoc.label,
      appTitle: personaDoc.appTitle
    };
  }

  // 3. Fallback to mapped 'home' if present, or universal copyright core
  const homeMapping = APP_DOC_MAPPINGS['home'] || {
    articleId: 'master-vs-composition-copyright',
    label: 'Master vs. Composition Rights Guide',
    appTitle: 'TuneMavens Ecosystem'
  };

  return {
    url: `/help?article=${homeMapping.articleId}`,
    articleId: homeMapping.articleId,
    label: homeMapping.label,
    appTitle: homeMapping.appTitle
  };
}

/**
 * Get user identifier for lifecycle storage
 */
function getStorageKey(userId) {
  return `${LIFECYCLE_STORAGE_KEY_PREFIX}${userId || 'guest_user'}`;
}

/**
 * Load complete user lifecycle memory from persistent storage
 */
export function loadUserLifecycleMemory(user) {
  const userId = user?.id || user?._id || user?.email || 'guest';
  const key = getStorageKey(userId);

  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(key);
      if (raw) {
        return JSON.parse(raw);
      }
    }
  } catch (err) {
    console.warn('Error reading lifecycle memory from storage:', err);
  }

  // Initial seed lifecycle memory for new or uninitialized users
  const defaultMemory = {
    userId: userId,
    userEmail: user?.email || 'user@tunemavens.com',
    userName: user?.name || user?.brand_name || 'Creator',
    primaryRole: user?.role || 'creator',
    creditsBalance: user?.credits ?? 600,
    lifecycleStage: 'Active Creator / Pro Tier',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(), // ~30 days ago
    lastActiveAt: new Date().toISOString(),
    milestones: [
      { id: 'm1', title: 'Joined TuneMavens Network', date: '30 days ago', icon: 'check' },
      { id: 'm2', title: 'Provisioned Intermaven Universal Wallet (600 Credits)', date: '30 days ago', icon: 'wallet' },
      { id: 'm3', title: 'Configured Primary Creator Workspace', date: '25 days ago', icon: 'settings' }
    ],
    activities: [
      {
        id: 'act-1',
        type: 'splits',
        action: 'Configured Split Sheet',
        app: 'TuneLedger',
        summary: 'Created 50/50 songwriter & producer split for upcoming single release.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString()
      },
      {
        id: 'act-2',
        type: 'mastering',
        action: 'MasterLab AI Audio Analysis',
        app: 'MasterLab',
        summary: 'Mastered 24-bit WAV track to -14 LUFS integrated target with -1.0 dBFS true peak ceiling.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
      },
      {
        id: 'act-3',
        type: 'epk',
        action: 'Updated Press Kit & Custom Domain',
        app: 'TuneCreators',
        summary: 'Linked custom domain DNS and uploaded high-res artist press photography.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString()
      },
      {
        id: 'act-4',
        type: 'publishing',
        action: 'Selected Publishing Administrator Mode',
        app: 'TuneMavens Publishing',
        summary: 'Elected 10% Administrator Mode to retain 100% copyright ownership for global mechanical collection.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString()
      }
    ],
    catalogStats: {
      registeredTracks: 4,
      isrcCodesAllocated: 4,
      iswcCodesMatched: 3,
      oneStopVerified: true
    },
    activeWorkflows: {
      currentDraft: 'Single Release Campaign 2026',
      targetDSPs: ['World Standards', 'Apple Music', 'TuneStream Lossless', 'Tidal'],
      syncReadiness: 'High (Instrumentals & Stems Exported)'
    }
  };

  saveUserLifecycleMemory(userId, defaultMemory);
  return defaultMemory;
}

/**
 * Save updated user lifecycle memory
 */
export function saveUserLifecycleMemory(userId, memory) {
  try {
    if (typeof localStorage !== 'undefined') {
      const key = getStorageKey(userId);
      localStorage.setItem(key, JSON.stringify(memory));
    }
  } catch (err) {
    console.warn('Error saving lifecycle memory to storage:', err);
  }
}

/**
 * Record a new user action into the persistent lifecycle memory
 */
export function logUserActivity(user, { type, action, app, summary, metadata = {} }) {
  if (!user) return;
  const userId = user?.id || user?._id || user?.email || 'guest';
  const memory = loadUserLifecycleMemory(user);

  const newActivity = {
    id: `act-${Date.now()}`,
    type: type || 'general',
    action: action || 'User Interaction',
    app: app || 'Workspace',
    summary: summary || 'User updated project workspace.',
    metadata,
    timestamp: new Date().toISOString()
  };

  // Prepend new activity and cap at 100 most recent items
  memory.activities = [newActivity, ...(memory.activities || [])].slice(0, 100);
  memory.lastActiveAt = new Date().toISOString();
  if (user.credits !== undefined) {
    memory.creditsBalance = user.credits;
  }
  if (user.role) {
    memory.primaryRole = user.role;
  }

  saveUserLifecycleMemory(userId, memory);
  return newActivity;
}

/**
 * Generate a comprehensive prompt context summary for the AI Assistant
 */
export function generateAiLifecycleContext(user, activeTab) {
  const memory = loadUserLifecycleMemory(user);
  const currentAppMapping = APP_DOC_MAPPINGS[activeTab] || { appTitle: activeTab || 'General Workspace' };

  const recentActivitiesText = (memory.activities || [])
    .slice(0, 8)
    .map(a => `- [${new Date(a.timestamp).toLocaleDateString()}] ${a.app}: ${a.action} (${a.summary})`)
    .join('\n');

  return `
USER LIFECYCLE MEMORY CONTEXT:
* User: ${memory.userName} (${memory.userEmail})
* Active Role: ${memory.primaryRole}
* Current Active App/Tool: ${currentAppMapping.appTitle} (tab: "${activeTab}")
* Credits Balance: ${memory.creditsBalance} Universal Credits
* Lifecycle Stage: ${memory.lifecycleStage}
* Catalog Stats: ${memory.catalogStats.registeredTracks} registered tracks, ${memory.catalogStats.isrcCodesAllocated} ISRCs, One-Stop Verified: ${memory.catalogStats.oneStopVerified}
* Active Workflows: Draft "${memory.activeWorkflows.currentDraft}", Sync Readiness: ${memory.activeWorkflows.syncReadiness}

RECENT USER LIFECYCLE ACTIVITIES & ACTIONS:
${recentActivitiesText || 'No recent activities recorded.'}
`.trim();
}

/**
 * Load AI conversation history for the user
 */
export function loadAiChatHistory(userId) {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(`${CHAT_HISTORY_STORAGE_KEY_PREFIX}${userId || 'guest'}`);
      if (raw) return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Error reading chat history:', err);
  }
  return [];
}

/**
 * Save AI conversation history for the user
 */
export function saveAiChatHistory(userId, history) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`${CHAT_HISTORY_STORAGE_KEY_PREFIX}${userId || 'guest'}`, JSON.stringify(history));
    }
  } catch (err) {
    console.warn('Error saving chat history:', err);
  }
}

/**
 * Generate an intelligent, context-aware AI response utilizing full lifecycle memory
 */
export function generateAiAssistantResponse(query, user, activeTab, conversationHistory) {
  const memory = loadUserLifecycleMemory(user);
  const q = query.toLowerCase().trim();
  const currentApp = APP_DOC_MAPPINGS[activeTab] || { appTitle: activeTab || 'Workspace' };

  if (
    q.includes('role switch') ||
    q.includes('switch role') ||
    q.includes('switch persona') ||
    q.includes('multi-persona') ||
    q.includes('multi-role') ||
    q.includes('multiple role') ||
    q.includes('add another persona') ||
    q.includes('add persona') ||
    q.includes('onboarded role')
  ) {
    return {
      reply: `Here is how the **Role Switcher & Multi-Persona** system works across TuneMavens & TuneStream:
* **Admins Only (Full Access):** Only verified System Admins can switch between **any** role in the ecosystem and return via **Reset to Admin**.
* **Multi-Role Users (Onboarded Roles Only):** Users onboarded for 2+ personas (e.g., **DJ**, **Affiliate**, **Record Label**) see the Role Switcher filtered **strictly** to their onboarded roles, with data and permissions scoped to the active role.
* **Single-Role Users & AI Discovery:** Single-role accounts do not see the Role Switcher. You can use **Add Another Persona (AI)** in the Portal account menu (or AI onboarding) to detect and onboard into additional roles.`,
      suggestedActions: [
        { label: 'Roles & Security Guide', link: '/#/help?article=account-security-2fa-and-roles' }
      ]
    };
  }

  if (
    q.includes('tip') ||
    q.includes('credit') ||
    q.includes('ad-free') ||
    q.includes('ad free') ||
    q.includes('free listening') ||
    q.includes('waitlist') ||
    q.includes('mobile app') ||
    q.includes('pricing') ||
    q.includes('expire')
  ) {
    return {
      reply: `Here is how **TuneStream Listening, Credits & Tipping** work:
* **Free Listening (KES 0):** Create a free account in minutes—no credit card or subscription required. Enjoy full ad-supported music discovery.
* **TuneStream Credits (No Subscriptions):** Load non-expiring prepaid credits anytime via **M-Pesa** or **Card (Stripe)** using our listener packs: **49 Credits (KES 49 / \$0.49)**, **99 Credits (KES 99 / \$0.99)**, **199 Credits (KES 199 / \$1.99)**, or **999 Credits (KES 999 / \$9.99)**.
* **Usage & Shared Balance:** Credits are deducted per track/stream (or at set download and rental rates) and share the same spendable balance with creator tipping. **Unused credits never expire.**
* **Direct Artist Tipping (95% / 5% Split):** Tip artists directly with **50, 100, 200, 1,000, or custom credits**—**95% goes directly to the creator** and **5%** covers the platform fee.
* **Mobile Apps (Coming Soon):** Stream in your mobile browser today or join the **iOS & Android Waitlist** (synced with Smart CRM) from the FAQ or Apps menu.`,
      suggestedActions: [
        { label: 'Load Credits', tab: 'plans' },
        { label: 'Credits & Tipping Guide', link: '/?view=help' }
      ]
    };
  }

  // Contextual intelligence based on lifecycle query & active tool
  if (q.includes('companion') || q.includes('tunecompanion') || activeTab === 'companion' || activeTab === 'tunecompanion') {
    return {
      reply: `Welcome to **TuneCompanion**—your real-time creator business operating system and live copilot across the TuneMavens ecosystem.

Here is what TuneCompanion coordinates for your catalog:
1. **Interactive Split Ledger & 7-Tier Waterfall**: Recoups recording advances first, then producer performance bonuses and sample escrow reserves, before perpetual writer/master equity distributes.
2. **Instant Multi-Rail Payouts**: Automated M-Pesa STK mobile wallet pushes (Kenya & East Africa) and Stripe direct bank deposits (global), with **95% of every fan tip going directly to the creator** (5% platform fee).
3. **Sync Placement Radar**: Live algorithmic matching against active SyncMavens briefs for Hollywood films, Netflix series, gaming, and brand commercials with one-tap stem and cue sheet dispatch.
4. **MasterLab AI Playbook**: Calibrates your streaming audio (-14 LUFS integrated / -1.0 dBFS true peak ceiling) and schedules your 6-week release timeline.
5. **Catalog Telemetry & Hotspots**: Real-time cross-platform listener metrics and streaming hotspot heatmaps (Nairobi, London, Lagos, New York).

*Dual Viewport Tip:* You can toggle between the **Desktop Studio Console** and the **Pocket Phone Frame** using the responsive switcher in the top bar.`,
      suggestedActions: [
        { label: 'TuneCompanion Guide', link: '/#/help#tunecompanion-creator-operating-system' },
        { label: 'Open Split Ledger', tab: 'splits' },
        { label: 'Sync Placement Radar', tab: 'sync' },
        { label: 'MasterLab AI Audio', tab: 'mastering' }
      ]
    };
  }

  if (
    q.includes('crm') ||
    q.includes('reachout') ||
    q.includes('target group') ||
    q.includes('csv') ||
    q.includes('preview email') ||
    q.includes('flyer') ||
    q.includes('poster') ||
    q.includes('rsvp') ||
    q.includes('persona') ||
    q.includes('auto-optimize') ||
    q.includes('learning engine') ||
    q.includes('dual notification')
  ) {
    return {
      reply: `**Smart CRM & Email-Only Reachout Studio** combines compliant audience segmentation, live event ticketing, affiliate attribution, and an adaptive self-learning engine:
* **Email-Only Target Groups & Pre-Built User Cohorts**: Stores strictly Names + Emails (phone numbers, SMS, and WhatsApp are stripped automatically on CSV/TSV/TXT/JSON import to eliminate text fees and anti-spam account flagging). Admins also get auto-synced **All Registered Platform Users** plus 10 role-specific registered user Target Groups out of the box.
* **Live Event Flyers, Preview Email & Direct CTAs**: Selecting any live site event automatically embeds the official **Event Flyer / Poster** from the event page into the email and Reachout Landing Page alongside direct **RSVP Now** and **Buy Ticket Now** CTAs. Click **Preview Email** in Step 2 to inspect the exact rendered HTML before dispatching.
* **Admin Global Scope vs. Strict Affiliate Isolation**: Administrators can inspect and manage all registered affiliates and their Target Groups, whereas individual Affiliates only access their own cohorts, campaigns, and conversions (enforced server-side).
* **90-Day Attribution & Dual Notifications**: Every click, RSVP, ticket purchase, onboarding registration, EPK launch, catalogue upload, and platform spend is attributed to the initiating affiliate, triggering instant alerts to both their **In-App Inbox** and **Registered Email on File**.
* **10-Persona Playbooks & Self-Learning CRM**: Introductory templates tailor messaging for all 10 platform personas (encouraging onboarding, EPK creation, and catalogue ingestion where relevant) while **Smart Auto-Optimize Copy** adapts subject lines and Warm Clicker segments from real conversion telemetry.`,
      suggestedActions: [
        { label: 'Email Reachout & Target Groups Guide', link: '/#/help?article=smart-crm-email-reachout-and-target-groups' },
        { label: 'Attribution & Learning Engine Guide', link: '/#/help?article=smart-crm-affiliate-attribution-and-learning-engine' },
        { label: 'Open Smart CRM Reachout', tab: 'crm' }
      ]
    };
  }

  if (
    q.includes('discog') ||
    q.includes('album') ||
    q.includes('collection') ||
    q.includes('tip') ||
    q.includes('looking for') ||
    q.includes('native')
  ) {
    return {
      reply: `Here's how **TuneStream Discography Pages, Guest Tipping & Catalogue Search** work:
* **Official Discography Pages (\`/discography/:albumId\`):** Every music collection has a dedicated page featuring album artwork, liner notes, interactive tracklist, industry-standard CTAs, main artist bio, collaborators (writers/producers), record label & publishing splits, a direct **Contact Creator** form, and **registered-user comments**.
* **Tip Without Signing Up:** Clicking **Tip** on the player or Discography page opens direct M-Pesa STK Push / Card tipping with zero sign-up required (95% routes to the creator).
* **Hero Catalogue Search:** The first hero slide includes an **"I am looking for..."** search form that searches the entire catalogue of collections, tracks, and artists.
* **Native App Player:** Streams live catalog tracks via \`resolveAudioStreamUrl\` with repeat/shuffle, offline cache, and guest tipping.`,
      suggestedActions: [
        { label: 'Browse Catalogue', link: '/#/stream' },
        { label: 'Listener & Tipping Guide', link: '/#/help?article=tunestream-offline-crates-and-tipping' }
      ]
    };
  }

  if (
    q.includes('event') ||
    q.includes('waitlist') ||
    q.includes('featured') ||
    q.includes('past') ||
    q.includes('tour') ||
    activeTab === 'tours' ||
    activeTab === 'events'
  ) {
    return {
      reply: `Here's how **Events & Tours** work across TuneStream & TuneMavens:
* **Automatic Past-Event Relegation & Archive:** Once an event's date passes, it automatically moves to the **Past Events** tab with a paginated grid. Opening a past event shows its full event page with **RSVP** and **Buy Tickets** buttons disabled.
* **Featured Event Auto-Hide:** Active featured events appear across TuneStream, SyncMavens, and TuneMavens home pages. When a featured event passes (or no active events exist), the featured section automatically disappears across all home pages.
* **Empty-State Smart CRM Waitlist:** When no active events are listed, fans see a friendly message with a **Future Events Waitlist** form synced to **Smart CRM** to get notified when new shows are announced.
* **Capacity Waitlist & Free RSVP:** Full active events unlock a FIFO waitlist, and Free-with-RSVP shows route straight to spot reservation.`,
      suggestedActions: [
        { label: 'Browse Live Events', link: '/#/events' },
        { label: 'Tours & Events Guide', link: '/#/help?article=global-tours-live-concerts-ticketing' }
      ]
    };
  }

  if (q.includes('split') || q.includes('ledger') || activeTab === 'splits') {
    return {
      reply: `I see from your lifecycle history that you recently configured a **50/50 songwriter & producer split** in TuneLedger for your upcoming single release.

Here is how your current setup functions:
1. **Gross Distribution Ingestion**: When statements import from DSPs, gross revenues land in your TuneLedger cascade.
2. **Recoupment First**: Any designated advance or recording costs are deducted before collaborator payouts.
3. **Automated Payouts**: The remaining 50/50 net splits disburse automatically to your collaborators' Stripe or M-Pesa accounts.

*Tip for your current session:* You can review our [Split Sheets & Royalty Waterfall Guide](/#/help#studio-split-sheets-guide) to ensure you have proper sample clearance warranties locked in.`,
      suggestedActions: [
        { label: 'View Split Sheet Docs', link: '/#/help#studio-split-sheets-guide' },
        { label: 'Open TuneLedger Console', tab: 'splits' }
      ]
    };
  }

  if (q.includes('publishing') || q.includes('copyright') || q.includes('mechanical') || activeTab === 'publishing-election') {
    return {
      reply: `Based on your lifecycle records, you elected **Option A: Administrator Mode (10% Fee)** with TuneMavens Publishing.

Here is why this is advantageous for your catalog:
* **100% Ownership Retained**: You did not assign your copyrights away.
* **Global Mechanicals Captured**: The MLC in the US and mechanical CMOs in Europe/Africa are tracking interactive streams that standard distributors miss.
* **Writer's Share Safeguarded**: Your 50% Writer's Share performance royalties flow direct to your PRO (ASCAP/BMI/PRS), while we collect the 50% Publisher's Share and mechanicals for you.

Would you like me to inspect your ISRC/ISWC mapping to make sure no royalties are caught in the black box?`,
      suggestedActions: [
        { label: 'Publishing Deals Guide', link: '/#/help#publishing-deals-admin-vs-copub-vs-buyout' },
        { label: 'Mechanicals & The MLC Guide', link: '/#/help#mechanical-royalties-and-mlc' }
      ]
    };
  }

  if (q.includes('beat') || q.includes('stems') || q.includes('buyout') || q.includes('lease') || q.includes('producer') || activeTab === 'beat-marketplace') {
    return {
      reply: `On the **Producer Beat Marketplace** (synced across **TuneStream** and **TuneMavens**), producers upload instrumentals with **separated Cover Artwork** and a live **Background Upload Tracker** for Preview Audio, 24-Bit WAV Master, and Multitrack Stems ZIP.\n\nPublished beats sync automatically to the **Producer EPK**. Licensing enforces sign-on, onboarding, and **TM Credits** checkout (M-Pesa / Card), generating a **SIG-SHA256 Beat License Contract** and unlocking instant stem downloads.`,
      suggestedActions: [
        { label: 'Open Beat Marketplace', tab: 'beat-marketplace' },
        { label: 'Knowledge Base', link: '/#/help' }
      ]
    };
  }

  if (q.includes('credit') || q.includes('balance') || q.includes('wallet')) {
    return {
      reply: `Your universal balance currently stands at **${memory.creditsBalance} Universal Credits**.

You can spend these credits seamlessly across the network:
* **MasterLab AI Mastering**: 15 credits per track master (you have enough for ${(memory.creditsBalance / 15).toFixed(0)} more masters).
* **SyncMavens Brief Submission**: 0 platform credits (supervisors shop for music; pitching is 100% free).
* **Custom Domain Link**: 50 credits/year for zero-config SSL.
* **Smart Contract Execution**: 10 credits per contract.

All credits are shared universally between TuneMavens native utilities and Intermaven partner apps.`,
      suggestedActions: [
        { label: 'Credits Guide', link: '/#/help#universal-credits-system-guide' },
        { label: 'Manage Universal Wallet', link: '/pricing' }
      ]
    };
  }

  if (q.includes('master') || q.includes('lufs') || activeTab === 'mastering') {
    return {
      reply: `Looking at your lifecycle logs, you recently analyzed a 24-bit WAV file in **MasterLab** targeting **-14 LUFS integrated** with a **-1.0 dBFS true peak ceiling**.

For optimal streaming distribution:
* **World Standards & YouTube**: Target -14 LUFS. Going louder causes their normalization algorithm to turn down the digital fader, reducing dynamic punch.
* **Apple Music & TIDAL**: Target -16 LUFS for maximum preservation of transient acoustic detail.
* **True Peak Protection**: Keeping your ceiling at -1.0 dBFS ensures no inter-sample distortion occurs during lossy transcoding to AAC/Ogg Vorbis.`,
      suggestedActions: [
        { label: 'MasterLab AI Docs', link: '/#/help#masterlab-ai-mastering' },
        { label: 'Open MasterLab Studio', tab: 'mastering' }
      ]
    };
  }

  if (q.includes('sync') || q.includes('placement') || q.includes('supervisor') || activeTab === 'sync' || activeTab === 'sync-placement') {
    return {
      reply: `Your catalog currently has **${memory.catalogStats.registeredTracks} tracks**, and is marked as **One-Stop Verified** (${memory.activeWorkflows.syncReadiness}).

Because you control 100% of both the Master and Publishing rights, music supervisors on SyncMavens can license your catalog in hours with zero clearance delays. 

I recommend ensuring you have your **Instrumental mixes** and **clean TV edits** uploaded for all 4 tracks so supervisors can audition dialogue-ready cuts immediately.`,
      suggestedActions: [
        { label: 'Sync Licensing Masterclass', link: '/#/help#sync-licensing-masterclass' },
        { label: 'Browse Active Briefs', link: '/sync-placement' }
      ]
    };
  }

  if (q.includes('corporate') || q.includes('ad') || q.includes('flight') || activeTab === 'corporate-ads') {
    return {
      reply: `In the Corporate Advertising & Flights Console, brands book across 4 established rate tiers:
* **Pulse (\$499)**: 25,000 verified listens (\$19.96 CPM) with audio prerolls.
* **Amplified (\$1,499)**: 100,000 verified listens (\$14.99 CPM) with midrolls and playlist takeover (Most Popular).
* **Culture Lead (\$3,999)**: 350,000 verified listens (\$11.43 CPM) with branded curated station.
* **Titan (\$9,999)**: 1,000,000 verified listens (\$10.00 CPM) with roadblock & category exclusivity.

All campaigns feature live impression telemetry, click-through tracking, and automatic lead injection into the Smart CRM.`,
      suggestedActions: [
        { label: 'Review Ad Rates Guide', link: '/#/help#corporate-ads-and-brand-flights' },
        { label: 'Open Corporate Console', tab: 'corporate-ads' }
      ]
    };
  }

  if (activeTab === 'crm' || activeTab === 'inbox') {
    return {
      reply: `You are working inside **Smart CRM & Email-Only Reachout**. Here is what you can execute right here:
* **Step 1 — Manage Email-Only Target Groups**: Select pre-populated **All Registered Platform Users** / persona cohorts (Admin) or create/edit/delete custom Email-Only Target Groups and bulk-import **CSV, TSV, TXT, or JSON** lists (phone numbers are automatically stripped).
* **Step 2 — Compose, Preview & Dispatch**: Promote **Live Site Events** (with the official event flyer/poster and **RSVP Now** + **Buy Ticket Now** buttons), **Products/Services**, or **10-Persona Introductory Playbooks** (with direct **Build EPK** & **Ingest Catalogue** CTAs). Use **Preview Email** to verify the live HTML layout before sending.
* **Step 3 — Adaptive Attribution & Dual Alerts**: Track clicks, RSVPs, ticket buys, onboarding, and 90-day downstream spend per affiliate, with automatic notifications delivered to both the affiliate's **In-App Inbox** and **Registered Email**.`,
      suggestedActions: [
        { label: 'Read Email Reachout Guide', link: '/#/help?article=smart-crm-email-reachout-and-target-groups' },
        { label: 'Self-Learning CRM Docs', link: '/#/help?article=smart-crm-affiliate-attribution-and-learning-engine' }
      ]
    };
  }

  if (q.includes('history') || q.includes('what did i do') || q.includes('activity') || q.includes('memory')) {
    const list = memory.activities.slice(0, 5).map(a => `• **${a.action}** (${a.app}): ${a.summary}`).join('\n');
    return {
      reply: `Here is a summary of your recent lifecycle activities tracked across TuneMavens:

${list}

I retain persistent memory of your catalog (${memory.catalogStats.registeredTracks} tracks), your 10% Publishing Administrator election, your 50/50 split configs, and your current balance of ${memory.creditsBalance} Universal Credits. How can I assist you with your current work in **${currentApp.appTitle}**?`,
      suggestedActions: [
        { label: 'View Knowledge Base', link: '/#/help' }
      ]
    };
  }

  // Default context-aware response
  return {
    reply: `Hello ${memory.userName}! I am your **TuneMavens AI Copilot**, equipped with full memory of your creator lifecycle, recent actions, and catalog assets.

You are currently working in **${currentApp.appTitle}**. Based on your profile (${memory.primaryRole} with ${memory.creditsBalance} credits and ${memory.catalogStats.registeredTracks} registered tracks), I can help you with:
* Verifying split sheets and collaborator payout cascades.
* Reviewing global mechanical & performance royalty collection status.
* Analyzing loudness targets for streaming and sync deliverables.
* Preparing one-stop metadata for music supervisor briefs.

How would you like to proceed with your current project?`,
    suggestedActions: [
      { label: `Read Docs for ${currentApp.appTitle}`, link: getRelevantDocLink(activeTab).url },
      { label: 'Explore Knowledge Base', link: '/#/help' }
    ]
  };
}
