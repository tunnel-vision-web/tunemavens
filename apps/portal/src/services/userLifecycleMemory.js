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
  // Public Landing & Role Pages
  'for-hub': {
    articleId: 'onboarding-creators-and-labels',
    fallbackArticleId: 'universal-credits-system-guide',
    label: 'Join TuneMavens Roles Guide',
    appTitle: 'Join TuneMavens (/for)'
  },
  'for-creator': {
    articleId: 'onboarding-creators-and-labels',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Artists & Producers Guide',
    appTitle: 'Artists & Producers (/for/creator)'
  },
  'for-podcaster': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'onboarding-creators-and-labels',
    label: 'Podcasters & Sponsors Guide',
    appTitle: 'Podcasters (/for/podcaster)'
  },
  'for-label': {
    articleId: 'onboarding-creators-and-labels',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Record Labels & Roster Guide',
    appTitle: 'Labels (/for/label)'
  },
  'for-dj': {
    articleId: 'dj-pool-engine-and-dancefloor-clearance',
    fallbackArticleId: 'onboarding-creators-and-labels',
    label: 'DJs & Pool Clearances Guide',
    appTitle: 'DJs (/for/dj)'
  },
  'for-supervisor': {
    articleId: 'sync-licensing-masterclass',
    fallbackArticleId: 'master-vs-composition-copyright',
    label: 'Music Supervisors & Licensing Guide',
    appTitle: 'Music Supervisors (/for/supervisor)'
  },
  'for-media-house': {
    articleId: 'media-house-routing-and-broadcast-syndication',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Media Houses & Broadcast Guide',
    appTitle: 'Media Houses (/for/media-house)'
  },
  'for-corporate': {
    articleId: 'corporate-ads-and-brand-flights',
    fallbackArticleId: 'podcast-monetization-and-sponsorships',
    label: 'Brands & Audio Sponsorships Guide',
    appTitle: 'Brands (/for/corporate)'
  },
  'for-consumer': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'universal-credits-system-guide',
    label: 'Listeners & TuneStream Guide',
    appTitle: 'Listeners (/for/consumer)'
  },
  'for-vc': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Investors & Tour Financing Guide',
    appTitle: 'Investors (/for/vc)'
  },
  'register': {
    articleId: 'onboarding-creators-and-labels',
    fallbackArticleId: 'universal-credits-system-guide',
    label: 'Account Sign-Up Guide',
    appTitle: 'Create Account (/register)'
  },
  'pricing': {
    articleId: 'universal-credits-system-guide',
    fallbackArticleId: 'onboarding-creators-and-labels',
    label: 'Credits & Pricing Guide',
    appTitle: 'Pricing (/pricing)'
  },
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
  // Tours & Live Bookings, Concerts & VC Underwriting
  'tours': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'tour-vc-underwriting-career-sponsorship',
    label: 'Global Tours, Concert Ticketing & TunePay POS Guide',
    appTitle: 'Tours & Concerts Suite'
  },
  'events': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'masterclasses-and-creator-workshops',
    label: 'Live Concerts & Ticketing Guide',
    appTitle: 'Live Events & Concerts'
  },
  'concerts': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'masterclasses-and-creator-workshops',
    label: 'Live Concerts & Ticketing Guide',
    appTitle: 'Live Events & Concerts'
  },
  'vc-portfolio': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Tour VC Underwriting & Career Sponsorship Guide',
    appTitle: 'VC Portfolio & Yield'
  },
  'vc-sponsorship': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Creator Career Sponsorship & Recoupment Guide',
    appTitle: 'VC Career Sponsorship'
  },
  'tours-vault': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Live Tour Underwriting Vault Guide',
    appTitle: 'Tour Capital Vault'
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
  'events': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'live-touring-guarantees-riders-settlement',
    label: 'Live Events, Ticketing & Free-RSVP Guide',
    appTitle: 'TuneMavens Event App'
  },
  'discover': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'live-touring-guarantees-riders-settlement',
    label: 'Live Events, Ticketing & Free-RSVP Guide',
    appTitle: 'TuneMavens Event App'
  },
  'my-passes': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'how-support-ticketing-works',
    label: 'QR Passes, Tickets & RSVP Management',
    appTitle: 'My Event Passes'
  },
  'create-event': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'live-touring-guarantees-riders-settlements',
    label: 'Event Setup, Capacities & Guest Limits',
    appTitle: 'Event Creator Studio'
  },
  'guest-lists': {
    articleId: 'smart-crm-email-reachout-and-target-groups',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Smart CRM Guest Lists & Invitations',
    appTitle: 'Event Guest Lists'
  },
  'door-scanner': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'how-support-ticketing-works',
    label: 'Door QR Check-In & Capacity Ops',
    appTitle: 'Door QR Scanner'
  },
  'tour-capital': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Tour Capital, Sponsorships & Affiliates',
    appTitle: 'Tour Capital & Sponsorships'
  },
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
    articleId: 'social-ai-studio-guide',
    fallbackArticleId: 'epk-studio-and-custom-domains',
    label: 'Social AI Studio Guide',
    appTitle: 'Social AI Studio'
  },
  'social': {
    articleId: 'social-ai-studio-guide',
    fallbackArticleId: 'epk-studio-and-custom-domains',
    label: 'Social AI Studio Guide',
    appTitle: 'Social AI Studio'
  },
  'brandkit-ai': {
    articleId: 'brandkit-ai-studio-guide',
    fallbackArticleId: 'epk-studio-and-custom-domains',
    label: 'BrandKit AI Studio Guide',
    appTitle: 'BrandKit AI Studio'
  },
  'brandkit': {
    articleId: 'brandkit-ai-studio-guide',
    fallbackArticleId: 'epk-studio-and-custom-domains',
    label: 'BrandKit AI Studio Guide',
    appTitle: 'BrandKit AI Studio'
  },
  'beat-marketplace': {
    articleId: 'producer-beat-marketplace-guide',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'Producer Beat Marketplace Guide',
    appTitle: 'Producer Beat Marketplace'
  },
  'producer': {
    articleId: 'producer-beat-marketplace-guide',
    fallbackArticleId: 'studio-split-sheets-guide',
    label: 'Producer Studio & Beat Marketplace',
    appTitle: 'Producer Studio'
  },
  'seo': {
    articleId: 'seo-manager-audit-pixels-guide',
    fallbackArticleId: 'mother-cms-portal-region-guide',
    label: 'SEO Manager & Audit Guide',
    appTitle: 'SEO Manager'
  },
  'careers': {
    articleId: 'careers-and-talent-guide',
    fallbackArticleId: 'onboarding-creators-and-labels',
    label: 'TuneMavens Careers & Talent Guide',
    appTitle: 'Careers & Talent Portal'
  },
  'affiliate-personas': {
    articleId: 'affiliate-program-guide',
    fallbackArticleId: 'affiliate-payouts-mpesa-settlement',
    label: 'Affiliate Partner Personas Guide',
    appTitle: 'Affiliate Partner Personas'
  },
  'exec': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Executive Management Desk Guide',
    appTitle: 'Executive Management Desk'
  },
  'manager': {
    articleId: 'account-security-2fa-and-roles',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Artist Management Desk Guide',
    appTitle: 'Artist Management Desk'
  },
  'legacy-cms': {
    articleId: 'mother-cms-portal-region-guide',
    fallbackArticleId: 'epk-studio-and-custom-domains',
    label: 'Legacy CMS Console Guide',
    appTitle: 'Legacy CMS Console'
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

  // Platform & Superuser Admin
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

  // Affiliate Partner Network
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

  // Communications & Audit Logs
  'communications': {
    articleId: 'crm-growth-engine-and-inbox',
    fallbackArticleId: 'whatsapp-messaging-alerts',
    label: 'Communications Vault & Audit Logs Guide',
    appTitle: 'Communications Vault'
  },
  'communications-vault': {
    articleId: 'crm-growth-engine-and-inbox',
    fallbackArticleId: 'whatsapp-messaging-alerts',
    label: 'Communications Vault & Audit Logs Guide',
    appTitle: 'Communications Vault'
  },

  // Podcaster Studio & Shows Hub
  'podcaster-studio': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Podcaster Studio & Audio Ad Insertion Guide',
    appTitle: 'Podcaster Studio Workspace'
  },
  'podcast-studio': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Podcaster Studio & Audio Ad Insertion Guide',
    appTitle: 'Podcaster Studio Workspace'
  },
  'podcaster-overview': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'corporate-ads-and-brand-flights',
    label: 'Podcaster Studio Overview Guide',
    appTitle: 'Podcaster Studio Workspace'
  },
  'podcaster-episodes': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Podcast Episode Management & Chapters Guide',
    appTitle: 'Podcast Episodes'
  },
  'podcaster-epk': {
    articleId: 'epk-studio-and-custom-domains',
    fallbackArticleId: 'music-metadata-isrc-iswc-ipi-upc',
    label: 'Podcaster Media Kit & Show EPK Guide',
    appTitle: 'Podcaster Show EPK'
  },
  'podcaster-monetization': {
    articleId: 'corporate-ads-and-brand-flights',
    fallbackArticleId: 'tuneledger-and-split-cascade',
    label: 'Podcast Ad Sponsorship Rates & Splits Guide',
    appTitle: 'Podcast Ad Rates & Splits'
  },
  'podcaster-guests': {
    articleId: 'mycontracts-legal-vault-and-escrow',
    fallbackArticleId: 'how-support-ticketing-works',
    label: 'Guest Booking CRM & Broadcast Waivers Guide',
    appTitle: 'Guest Booking CRM'
  },
  'podcasts': {
    articleId: 'ad-injection-and-conversion-telemetry',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Podcasts & Shows Streaming Hub Guide',
    appTitle: 'Podcasts & Shows Hub'
  },

  // Distribution Radar & Hosting
  'distribution-tracker': {
    articleId: 'music-metadata-isrc-iswc-ipi-upc',
    fallbackArticleId: 'mechanical-royalties-and-mlc',
    label: 'DSP Ingest Tracking & Delivery Telemetry Guide',
    appTitle: 'Distribution Radar'
  },
  'hosting-manager': {
    articleId: 'epk-studio-and-custom-domains',
    fallbackArticleId: 'account-security-2fa-and-roles',
    label: 'Creator Hosting & Custom Domain Provisioning Guide',
    appTitle: 'Hosting & Domains'
  },

  // TunePay POS Terminal
  'pos-terminal': {
    articleId: 'global-tours-live-concerts-ticketing',
    fallbackArticleId: 'live-touring-guarantees-riders-settlements',
    label: 'TunePay Live Concert Merch POS Terminal Guide',
    appTitle: 'POS Terminal'
  },

  // VC Underwriting & Discovery
  'vc-discover': {
    articleId: 'tour-vc-underwriting-career-sponsorship',
    fallbackArticleId: 'global-tours-live-concerts-ticketing',
    label: 'Discover Creators & Catalog Underwriting Guide',
    appTitle: 'Discover Creators & Catalog'
  },

  // Listener Suite & Devices
  'listener-apps': {
    articleId: 'tunestream-audiophile-streaming',
    fallbackArticleId: 'tunestream-offline-crates-and-tipping',
    label: 'Listener Apps Suite & Hi-Fi Audio Guide',
    appTitle: 'Listener Apps Suite'
  },
  'device-sync': {
    articleId: 'tunestream-offline-crates-and-tipping',
    fallbackArticleId: 'tunestream-audiophile-streaming',
    label: 'Mobile & Offline Crate Sync Guide',
    appTitle: 'Mobile & Offline Cache'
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
function getUserFirstName(user, memory) {
  const raw =
    user?.first_name ||
    user?.firstName ||
    (memory?.userName && memory.userName !== 'Creator' ? memory.userName : '') ||
    user?.name ||
    user?.full_name ||
    user?.brand_name ||
    '';
  const cleaned = String(raw).trim();
  if (cleaned) {
    const first = cleaned.split(/\s+/)[0];
    if (first && first.toLowerCase() !== 'creator' && first.toLowerCase() !== 'guest') {
      return first;
    }
  }
  if (user?.email) {
    const emailLocal = String(user.email).split('@')[0].split(/[._-]/)[0];
    if (emailLocal) return emailLocal.charAt(0).toUpperCase() + emailLocal.slice(1);
  }
  return 'there';
}

export function generateAiAssistantResponse(query, user, activeTab, conversationHistory) {
  const memory = loadUserLifecycleMemory(user);
  const firstName = getUserFirstName(user, memory);
  const q = query.toLowerCase().trim();
  const currentApp = APP_DOC_MAPPINGS[activeTab] || { appTitle: activeTab || 'Workspace' };

  if (
    q.includes('sign up') ||
    q.includes('signup') ||
    q.includes('register') ||
    q.includes('/for') ||
    q.includes('checklist') ||
    q.includes('join tunemavens') ||
    q.includes('how to start') ||
    q.includes('getting started')
  ) {
    return {
      reply: `Hey ${firstName}! Here is how **Joining & Onboarding on TuneMavens** works:
* **Join TuneMavens as… (/for):** Pick any of our 9 roles (Artists & Producers, Podcasters, Labels, DJs, Music Supervisors, Media Houses, Brands, Listeners, or Investors via invite request).
* **1-Step Sign-Up (/register?role=X):** Choosing a role takes you straight to account creation with just your **name, email or phone, and password** (no long forms upfront).
* **Dashboard Setup Checklist:** Once your account exists, your dashboard shows a checklist for your profile, tracks or show setup, and free EPK. **Payout details are only needed at your first withdrawal.**`,
      suggestedActions: [
        { label: 'Browse Roles (/for)', link: '/#/for' },
        { label: 'Account Settings', tab: 'profile' }
      ]
    };
  }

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
    const userRoles = Array.isArray(user?.roles) && user.roles.length > 0 ? user.roles : [user?.role || 'creator'];
    const isAdmin = Boolean(user?.is_admin || user?.role === 'admin');
    return {
      reply: `Hey ${firstName}! Here is how the **Role Switcher & Multi-Persona** system works:
* **Admins Only (Full Access):** Only verified System Admins can switch between **any** role in the ecosystem and return via **Reset to Admin**.
* **Multi-Role Users (Onboarded Roles Only):** If you have onboarded for 2+ personas (for example, **DJ**, **Affiliate**, and **Record Label**), your top-right Role Switcher shows **only** those onboarded roles—never \`admin\`—and every dashboard and API endpoint is strictly scoped to your active role's data.
* **Single-Role Users & AI Discovery:** If you currently have 1 role (${userRoles.join(', ')}), the switcher stays hidden. Use **Add Another Persona (AI)** in the Account dropdown (or AI onboarding) to describe what else you do and onboard into additional roles.${isAdmin ? '\n\n*(You currently have verified System Admin access.)*' : ''}`,
      suggestedActions: [
        { label: 'Roles & Security Guide', link: '/#/help?article=account-security-2fa-and-roles' },
        { label: 'Account Settings', tab: 'profile' }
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
      reply: `Hey ${firstName}! Here is how **TuneStream & TuneMavens Credits & Tipping** work:
* **Free Listening (KES 0):** Listeners can register for free with zero payment info or subscriptions and stream ad-supported music. Play intent is preserved across signup.
* **99-Ending Listener Credit Packs:** Load non-expiring credits via **M-Pesa** or **Card (Stripe)**: **49 Credits (KES 49 / \$0.49)**, **99 Credits (KES 99 / \$0.99)**, **199 Credits (KES 199 / \$1.99)**, or **999 Credits (KES 999 / \$9.99)**.
* **Usage & Shared Balance:** Credits are deducted per stream (or at set download/rental rates) and share the same spendable balance with tipping. **Unused credits never expire.**
* **Creator Tipping (95% / 5% Split):** Fans can tip **50, 100, 200, 1,000, or custom credits**—**95% goes directly to the creator** and **5%** covers the platform fee.
* **Real-Time Uploads & Mobile Waitlist:** Creator uploads sync live to TuneStream, and native iOS/Android apps are **Coming Soon** with a **Smart CRM Waitlist**.`,
      suggestedActions: [
        { label: 'TuneStream How-To Guide', link: '/#/help?article=universal-credits-system-guide' }
      ]
    };
  }

  if (q.includes('companion') || q.includes('tunecompanion') || activeTab === 'companion' || activeTab === 'tunecompanion') {
    return {
      reply: `Hey ${firstName}! **TuneCompanion** keeps your music business in one place:
* **Splits & Payouts:** Set collaborator percentages once and pay out via M-Pesa or Stripe.
* **Sync & Mastering:** Match tracks to open briefs and prep streaming-ready masters.

Use the top bar switcher anytime to preview mobile vs. desktop.`,
      suggestedActions: [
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
      reply: `You're in **Smart CRM & Reachout** — here's the quick flow:
* **Pick your audience:** Choose a Target Group or import a CSV/JSON list (emails only).
* **Build & preview:** Select an event or template, add images or CTA buttons, and check **Preview Email** before sending.
* **Track results:** Clicks, RSVPs, and ticket sales update automatically in your inbox.`,
      suggestedActions: [
        { label: 'Open Smart CRM Reachout', tab: 'crm' },
        { label: 'Read Reachout Guide', link: '/#/help?article=smart-crm-email-reachout-and-target-groups' }
      ]
    };
  }

  if (
    q.includes('discog') ||
    q.includes('album') ||
    q.includes('collection') ||
    q.includes('tip') ||
    q.includes('looking for') ||
    q.includes('tunestream')
  ) {
    return {
      reply: `Here's how **TuneStream Discography Pages, Guest Tipping & Catalogue Search** work:
* **Official Discography Pages (\`/discography/:albumId\`):** Every music collection has a dedicated page with high-res artwork, description, interactive tracklist, industry-standard CTAs (Play, Buy Lossless, License/Sync, Tip, Share, EPK, Contact), full credits (main artist, songwriters, producers, record label, publishing/distribution splits), a direct **Contact Creator** form, and **registered-user comments**.
* **Tip Without Signing Up:** Click **Tip** on the player or any discography page to tip creators directly via M-Pesa STK Push or Card—no account or sign-up required.
* **Hero Catalogue Search:** The first hero slide on TuneStream features an **"I am looking for..."** search bar that searches all albums, tracks, and artists instantly.`,
      suggestedActions: [
        { label: 'Explore TuneStream', link: '/#/stream' },
        { label: 'TuneStream Listener Guide', link: '/#/help?article=tunestream-offline-crates-and-tipping' }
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
      reply: `Here's how **Events & Tours** work here:
* **Automatic Past-Event Relegation & Archive:** Once an event's date passes, it automatically moves to the **Past Events** page (\`/events/past\` or the Past Events tab) with a paginated grid. Opening a past event shows its full event page with **RSVP** and **Buy Tickets** buttons disabled.
* **Featured Event Auto-Hide:** Pin one active show to appear at the top of TuneMavens, TuneStream, and SyncMavens. If a featured event becomes past (or no active events exist), it is automatically removed and the featured section hides across all home pages.
* **Empty-State Smart CRM Waitlist:** When no active events are listed, a friendly empty state appears with a **Future Events Waitlist** form linked directly to **Smart CRM** (\`future_events_waitlist\`) to notify fans as soon as new events launch.
* **Capacity Waitlist & Free RSVP:** Full active events unlock a FIFO waitlist, and Free-with-RSVP shows route straight to spot reservation.`,
      suggestedActions: [
        { label: 'Browse Live Events', link: '/#/events' },
        { label: 'View Past Events', link: '/#/events/past' },
        { label: 'Tours & Events Guide', link: '/#/help?article=global-tours-live-concerts-ticketing' }
      ]
    };
  }

  if (q.includes('split') || q.includes('ledger') || activeTab === 'splits') {
    return {
      reply: `In **TuneLedger**, you can set collaborator percentages once and let payouts run automatically:
* Import a royalty statement or enter earnings.
* Recoupment/advances settle first, then net splits go to each collaborator's M-Pesa or Stripe account.

Need help with a specific split sheet? Just ask.`,
      suggestedActions: [
        { label: 'Open TuneLedger Console', tab: 'splits' },
        { label: 'Split Sheet Guide', link: '/#/help#studio-split-sheets-guide' }
      ]
    };
  }

  if (q.includes('publishing') || q.includes('copyright') || q.includes('mechanical') || activeTab === 'publishing-election' || activeTab === 'publishing-tracker') {
    return {
      reply: `**TuneMavens Publishing Administration** (Administrator Mode 10% Fee, Co-Publishing, and 155+ PRO/CMO society & CWR 2.1 clearing) should be available in the **first/second quarter next year (Q1/Q2 2027)**.

All Publishing CTAs currently route to the **Smart CRM Waitlist** so you're notified first when onboarding opens. Want to review the publishing deal models or join the waitlist?`,
      suggestedActions: [
        { label: 'Join Publishing Waitlist', link: '/#/publishing' },
        { label: 'Publishing Deals Guide', link: '/#/help#publishing-deals-admin-vs-copub-vs-buyout' },
        { label: 'Mechanicals & The MLC', link: '/#/help#mechanical-royalties-and-mlc' }
      ]
    };
  }

  if (q.includes('credit') || q.includes('balance') || q.includes('wallet')) {
    return {
      reply: `You currently have **${memory.creditsBalance} Universal Credits** (no expiration):
* **AI Mastering:** 15 credits/track (enough for ${(memory.creditsBalance / 15).toFixed(0)} tracks)
* **Sync Pitching:** Free (0 credits)
* **Custom EPK Domain:** 50 credits/year`,
      suggestedActions: [
        { label: 'Manage Wallet', link: '/pricing' },
        { label: 'Credits Guide', link: '/#/help#universal-credits-system-guide' }
      ]
    };
  }

  if (q.includes('master') || q.includes('lufs') || activeTab === 'mastering') {
    return {
      reply: `For **MasterLab**, aim for **-14 LUFS** with a **-1.0 dBFS** ceiling for World Standards/YouTube (or **-16 LUFS** for Apple Music). That keeps your track loud and punchy without streaming platforms turning it down.`,
      suggestedActions: [
        { label: 'Open MasterLab Studio', tab: 'mastering' },
        { label: 'MasterLab Docs', link: '/#/help#masterlab-ai-mastering' }
      ]
    };
  }

  if (q.includes('beat') || q.includes('stems') || q.includes('buyout') || q.includes('lease') || q.includes('producer') || activeTab === 'beat-marketplace') {
    return {
      reply: `On the **Producer Beat Marketplace** (available on both **TuneMavens** and **TuneStream**), producers upload beats with **separated Cover Artwork** (EPK Gradient, Upload, or AI Cover Art) and a live **Background Upload Tracker** for Preview Audio, 24-Bit WAV Master, and Multitrack Stems ZIP.\n\nAll published beats automatically reconcile with your **Producer EPK** (\`/epk/<subdomain>?persona=producer\`). Buyers must be signed in and onboarded, and purchases settle via **TM Credits** (M-Pesa / Card top-up), generating a **SIG-SHA256 Beat License Contract** and **90/10 Split Cascade** payout.`,
      suggestedActions: [
        { label: 'Open Beat Marketplace', tab: 'beat-marketplace' },
        { label: 'Beat Marketplace Help', link: '/#/help' }
      ]
    };
  }

  if (q.includes('annex') || q.includes('attribution') || q.includes('writer') || q.includes('performer') || q.includes('composer') || q.includes('upload tracker') || q.includes('catalogue') || q.includes('catalog') || activeTab === 'catalog' || activeTab === 'catalogue') {
    return {
      reply: `In **Catalogue Machine**, artwork selection (Step 1) is separated from audio uploads (Step 2), which run in the background—check the floating **Background Upload Tracker** overlay anytime for live progress and completion alerts.\n\nIn **Step 3**, add all **Writers**, **Performers**, and **Composers** with Name, **required Email**, Phone, and **% Ownership**, plus supporting **Annexes** (handwritten studio notes, split sheets, docs, images). Every external attributed owner receives a TuneMavens email to negotiate and sign online; once all sign, the track unlocks from **Free** to **Commercial**.`,
      suggestedActions: [
        { label: 'Open Catalogue Machine', tab: 'catalog' },
        { label: 'Catalogue Help Guide', link: '/#/help' }
      ]
    };
  }

  if (q.includes('roster') || q.includes('profile image') || q.includes('avatar')) {
    return {
      reply: `In the **Artist Roster** selector (or **Label Team Roster**), you can add or edit an artist and upload a **Profile Image** directly from your device (file upload, no URL needed). Changes sync across EPKs, Catalogue Machine, and TuneStream.`,
      suggestedActions: [
        { label: 'Open Catalogue & Roster', tab: 'catalog' }
      ]
    };
  }

  if (q.includes('sync') || q.includes('placement') || q.includes('supervisor') || activeTab === 'sync' || activeTab === 'sync-placement') {
    return {
      reply: `You have **${memory.catalogStats.registeredTracks} tracks** ready in your catalog. To land sync placements faster on SyncMavens, make sure each track has an **instrumental** and **clean edit** uploaded so supervisors can test them right away.`,
      suggestedActions: [
        { label: 'Browse Active Briefs', link: '/sync-placement' },
        { label: 'Sync Licensing Guide', link: '/#/help#sync-licensing-masterclass' }
      ]
    };
  }

  if (q.includes('corporate') || q.includes('ad') || q.includes('flight') || activeTab === 'corporate-ads') {
    return {
      reply: `In **Corporate Ads**, you can book audio ad campaigns across four tiers starting at **Pulse (\$499 / 25k listens)** up to **Titan (\$9,999 / 1M listens)**, with live impression and click tracking built in.`,
      suggestedActions: [
        { label: 'Open Corporate Console', tab: 'corporate-ads' },
        { label: 'Ad Rates Guide', link: '/#/help#corporate-ads-and-brand-flights' }
      ]
    };
  }

  if (q.includes('affiliate') || activeTab === 'affiliates' || activeTab === 'affiliate') {
    return {
      reply: `As an **Affiliate Partner**, you earn **3%–12%** on referrals across streams, tracks, albums, stems, tour passes, and sync deals (90-day tracking), with cashouts to M-Pesa or Stripe.`,
      suggestedActions: [
        { label: 'Open Affiliate Console', tab: 'affiliates' },
        { label: 'Affiliate Guide', link: '/#/help#affiliate-program-guide' }
      ]
    };
  }

  if (q.includes('broadcast') || q.includes('media house') || q.includes('cue sheet') || activeTab === 'media-house') {
    return {
      reply: `In **Broadcast Compliance & Cue Logging**, your stations, queues, and logs are private to your broadcaster account:\n1. **Add Your Station** (FM Radio, Linear TV, or Digital Stream)\n2. **Queue & Log Spins** from **Up Next / Queue** or **Cleared Tracks** using **Log Next Spin on Air**\n3. **Export Cue Sheet** in **PRO Cue Sheets** (MCSK, SAMRO, ASCAP, BMI) as a ready-to-file CSV.`,
      suggestedActions: [
        { label: 'Open Broadcast Compliance', tab: 'media-house' },
        { label: 'Broadcast Guide', link: '/#/help#media-house-routing-and-broadcast-syndication' }
      ]
    };
  }

  if (q.includes('podcast') || activeTab === 'podcasts' || activeTab === 'podcaster-studio' || activeTab === 'podcaster-episodes' || activeTab === 'podcaster-monetization' || activeTab === 'podcaster-guests') {
    return {
      reply: `In **Podcaster Studio**, you can upload episodes, insert pre/mid/post-roll ads, split sponsor or tip revenue with co-hosts, and manage guest waivers.`,
      suggestedActions: [
        { label: 'Open Podcaster Studio', tab: 'podcaster-studio' },
        { label: 'Ad Insertion Guide', link: '/#/help#ad-injection-and-conversion-telemetry' }
      ]
    };
  }

  if (q.includes('backend admin') || q.includes('rbac') || activeTab === 'backend-admin' || activeTab === 'admin-team') {
    return {
      reply: `From **Backend Admin**, you can manage user roles, review incoming CRM leads, and check service health across the platform.`,
      suggestedActions: [
        { label: 'Launch Backend Admin', tab: 'backend-admin' },
        { label: 'Security & Roles Guide', link: '/#/help#account-security-2fa-and-roles' }
      ]
    };
  }

  if (q.includes('pos') || activeTab === 'pos-terminal' || activeTab === 'pos-inventory' || activeTab === 'pos-settlement') {
    return {
      reply: `**TunePay POS** lets you sell merch and tickets at shows via M-Pesa or card, track sizes/stock automatically, and settle nightly payouts.`,
      suggestedActions: [
        { label: 'Open POS Terminal', tab: 'pos-terminal' },
        { label: 'Live Tours & POS Guide', link: '/#/help#global-tours-live-concerts-ticketing' }
      ]
    };
  }

  if (q.includes('isrc') || q.includes('distribution radar') || q.includes('telemetry') || q.includes('distribute') || activeTab === 'distribution-tracker' || activeTab === 'distribution-election') {
    return {
      reply: `**TuneMavens (TuneStream)** distribution is live right now. **External global DSP distribution** (Spotify, Apple Music, Boomplay, Audiomack, and 150+ stores) and **Official ISRC code issuance** should be available in the **first/second quarter next year (Q1/Q2 2027)**—you can enter your own existing ISRC or join the **Smart CRM Waitlist** from Distribution or Distribution Radar to get notified when they launch.`,
      suggestedActions: [
        { label: 'Open Distribution Radar', tab: 'distribution-tracker' },
        { label: 'Metadata & ISRC Guide', link: '/#/help#music-metadata-isrc-iswc-ipi-upc' }
      ]
    };
  }

  if (q.includes('hosting') || q.includes('dns') || activeTab === 'hosting-manager') {
    return {
      reply: `In **Hosting & Domains**, connect your custom domain to your EPK, verify DNS records, and get free automatic SSL.`,
      suggestedActions: [
        { label: 'Open Hosting Manager', tab: 'hosting-manager' },
        { label: 'Custom Domains Guide', link: '/#/help#epk-studio-and-custom-domains' }
      ]
    };
  }

  if (activeTab === 'crm' || activeTab === 'inbox') {
    return {
      reply: `You're in **Smart CRM & Reachout**. Pick or import an email Target Group, choose an event or persona template, preview your email, and send — clicks and RSVPs track automatically.`,
      suggestedActions: [
        { label: 'Read Email Reachout Guide', link: '/#/help?article=smart-crm-email-reachout-and-target-groups' }
      ]
    };
  }

  if (q.includes('history') || q.includes('what did i do') || q.includes('activity') || q.includes('memory')) {
    const list = memory.activities.slice(0, 3).map(a => `• **${a.action}** (${a.app})`).join('\n');
    return {
      reply: `Here's what you did recently:\n${list}\n\nYou have **${memory.creditsBalance} credits** and **${memory.catalogStats.registeredTracks} tracks** on file. What would you like to do in **${currentApp.appTitle}**?`,
      suggestedActions: [
        { label: 'View Knowledge Base', link: '/#/help' }
      ]
    };
  }

  // Public-page context-aware response (when browsing /for/*, /register, /pricing, etc.)
  const PUBLIC_PAGE_AI_CONTEXTS = {
    'for-corporate': {
      reply: `Hi ${firstName}! You're on the **Brands** page (\`/for/corporate\`). Here brands can sponsor artists, podcasts, and curated playlists with native audio placements and clear campaign reporting.\n\nClick **Join as a brand** to create your account in one step (name, email, password), then set your campaign and budget from your dashboard checklist.`,
      actions: [
        { label: 'Join as a brand', link: '/#/register?role=corporate' },
        { label: 'Brands & Sponsorships Docs', link: '/#/help?article=corporate-ads-and-brand-flights' }
      ]
    },
    'for-label': {
      reply: `Hi ${firstName}! You're on the **Labels** page (\`/for/label\`). Labels manage their artist roster, automatic royalty splits, and licensing pitches from one dashboard.\n\nClick **Join as a label** to create your account in one step, then add your company and roster in your dashboard checklist.`,
      actions: [
        { label: 'Join as a label', link: '/#/register?role=label' },
        { label: 'Labels Onboarding Guide', link: '/#/help?article=onboarding-creators-and-labels' }
      ]
    },
    'for-creator': {
      reply: `Hi ${firstName}! You're on the **Artists & Producers** page (\`/for/creator\`). Upload your music, collect listener tips, and split payouts automatically with collaborators.\n\nClick **Join as an artist** to sign up in one step, and add your payout details only when you make your first withdrawal.`,
      actions: [
        { label: 'Join as an artist', link: '/#/register?role=creator' },
        { label: 'Artists Guide', link: '/#/help?article=onboarding-creators-and-labels' }
      ]
    },
    'for-podcaster': {
      reply: `Hi ${firstName}! You're on the **Podcasters** page (\`/for/podcaster\`). Publish episodes, match with audio sponsors, and split revenue with co-hosts.\n\nClick **Start your show** to create your account in one step.`,
      actions: [
        { label: 'Start your show', link: '/#/register?role=podcaster' }
      ]
    },
    'for-dj': {
      reply: `Hi ${firstName}! You're on the **DJs** page (\`/for/dj\`). Download tracks and stems from the DJ pool with clearances sorted for live sets and mixes.\n\nClick **Join as a DJ** to create your account in one step.`,
      actions: [
        { label: 'Join as a DJ', link: '/#/register?role=dj' }
      ]
    },
    'for-supervisor': {
      reply: `Hi ${firstName}! You're on the **Music Supervisors** page (\`/for/supervisor\`). Search by mood, genre, and tempo or post a music request to license tracks in days.\n\nClick **Join as a supervisor** to get started.`,
      actions: [
        { label: 'Join as a supervisor', link: '/#/register?role=supervisor' }
      ]
    },
    'for-media-house': {
      reply: `Hi ${firstName}! You're on the **Media Houses** page (\`/for/media-house\`). Access broadcast-cleared playlists and manage compliance logs for TV, radio, and digital channels.`,
      actions: [
        { label: 'Join as a media house', link: '/#/register?role=media-house' }
      ]
    },
    'for-consumer': {
      reply: `Hi ${firstName}! You're on the **Listeners** page (\`/for/consumer\`). Stream music and podcasts free, save offline, and tip artists directly (95% goes to the artist).`,
      actions: [
        { label: 'Join free', link: '/#/register?role=consumer' }
      ]
    },
    'for-vc': {
      reply: `Hi ${firstName}! You're on the **Investors** page (\`/for/vc\`). Investors can request an invite to review vetted tour and artist financing projects with automated recoupment.`,
      actions: [
        { label: 'Request an invite', link: '/#/for/vc#inquiry' }
      ]
    },
    'for-hub': {
      reply: `Hi ${firstName}! You're on **Join TuneMavens as…** (\`/for\`). Pick your role (Artists & Producers, Podcasters, Labels, DJs, Music Supervisors, Media Houses, Brands, Listeners, or Investors) to go straight to sign-up or learn more.`,
      actions: [
        { label: 'Create account', link: '/#/register' },
        { label: 'Credits & Pricing', link: '/#/pricing' }
      ]
    },
    'register': {
      reply: `Hi ${firstName}! You're on **Create Account** (\`/register\`). When you come from a role button on \`/for\`, sign-up is a single step (just your name, email or phone, and password). Profile and payout details live in your dashboard checklist.`,
      actions: [
        { label: 'Browse Roles (/for)', link: '/#/for' }
      ]
    },
    'pricing': {
      reply: `Hi ${firstName}! You're on **Pricing** (\`/pricing\`). TuneMavens uses **Universal Credits** with no monthly subscription fees—ask me about starter credits, tipping, or role pricing.`,
      actions: [
        { label: 'Browse Roles (/for)', link: '/#/for' },
        { label: 'Credits Guide', link: '/#/help?article=universal-credits-system-guide' }
      ]
    }
  };

  if (PUBLIC_PAGE_AI_CONTEXTS[activeTab]) {
    const pageCtx = PUBLIC_PAGE_AI_CONTEXTS[activeTab];
    return {
      reply: pageCtx.reply,
      suggestedActions: pageCtx.actions
    };
  }

  if (
    activeTab === 'social-ai' ||
    activeTab === 'social' ||
    q.includes('social ai') ||
    q.includes('connected accounts') ||
    q.includes('facebook page') ||
    q.includes('instagram business') ||
    q.includes('threads') ||
    q.includes('publish now') ||
    q.includes('meta oauth')
  ) {
    return {
      reply: `Hey ${firstName}! Here is how **Social AI Studio** works across its **6 tabs**:
* **Campaign Wizard:** Pick from 7 platforms (Instagram, Facebook, Threads, TikTok, X, LinkedIn, YouTube) and 23+ formats, enter your topic/smart link, and generate copy + hashtags + optimal times.
* **AI Visuals Studio & Assets:** Generate Retina cover art/videos, remove backgrounds, and manage your Brand Styles.
* **Content Calendar:** Click **Suggest 5-Day Calendar** or schedule posts manually; any Meta post can be sent live via **Publish Now**.
* **Connected Accounts (Meta OAuth 2.0):** Click **Connect Facebook & Instagram** or **Connect Threads** to authorize Pages/IG Business accounts, click **Fetch Page Insights**, or publish directly. *(Note: Instagram requires a public HTTPS image URL.)*`,
      suggestedActions: [
        { label: 'Read Social AI Studio Docs', link: '/#/help?article=social-ai-studio-guide' },
        { label: 'Open Social AI Studio', tab: 'social-ai' }
      ]
    };
  }

  if (
    activeTab === 'brandkit-ai' ||
    activeTab === 'brandkit' ||
    q.includes('brandkit') ||
    q.includes('brand kit') ||
    q.includes('logo generator') ||
    q.includes('remove background')
  ) {
    return {
      reply: `Hey ${firstName}! Here is how **BrandKit AI Studio** works across its **2 tabs**:
* **Logo & Identity Generator:** Enter your artist, label, or brand name, choose one of 5 styles (**Minimalist Monogram**, **Afro-Futurist Crest**, **Neon Synth Emblem**, **Editorial Wordmark**, **3D Metallic Badge**), pick a color palette and Google Font pairing, and select from 6 Retina canvas presets (\`2048×2048\`, \`1024×1024\`, \`512×512\`, \`1200×630\`, \`1920×1080\`, or Custom).
* **Background Removal & Brand Assets Library:** Use 1-click **Remove Background** for transparent PNG marks and manage all saved logos and kits in **Brand Assets Library**.`,
      suggestedActions: [
        { label: 'Read BrandKit AI Docs', link: '/#/help?article=brandkit-ai-studio-guide' },
        { label: 'Open BrandKit AI Studio', tab: 'brandkit-ai' }
      ]
    };
  }

  if (
    activeTab === 'beat-marketplace' ||
    activeTab === 'producer' ||
    q.includes('beat marketplace') ||
    q.includes('exclusive buyout') ||
    q.includes('mp3 lease')
  ) {
    return {
      reply: `Hey ${firstName}! Here is how **Producer Beat Marketplace** works:
* **Upload Beats & Stems:** Upload separated **Cover Artwork**, **Preview Audio**, **24-Bit WAV Master**, and **Multitrack Stems ZIP** (automatically synced to your Producer EPK).
* **3-Tier Licensing:** Sell **MP3 Leases**, **24-Bit WAV + Stems**, or **Exclusive Buyouts** (locks against duplicate sales), with instant SHA-256 Beat License Agreements in **MyContracts** and 90% Producer / 10% Platform Split Cascade settlement.`,
      suggestedActions: [
        { label: 'Read Beat Marketplace Docs', link: '/#/help?article=producer-beat-marketplace-guide' },
        { label: 'Open Beat Marketplace', tab: 'beat-marketplace' }
      ]
    };
  }

  // Default context-aware response
  return {
    reply: `Hi ${firstName}! Tell me what you're trying to get done — whether it's setting up your role, uploading music, splits, licensing, or payouts — and I'll point you right to it.`,
    suggestedActions: [
      { label: `Read ${currentApp.appTitle} Docs`, link: getRelevantDocLink(activeTab).url },
      { label: 'Explore Knowledge Base', link: '/#/help' }
    ]
  };
}
