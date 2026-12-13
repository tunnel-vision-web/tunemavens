/**
 * TuneMavens Intelligent App-Specific How-To Guides
 *
 * Mirrors Intermaven's HOW_TO_GUIDES hybrid backbone (numbered step-by-step guides +
 * clickable AI prompt starters + intelligent workspace personalization), adapted for
 * every app and function across the TuneMavens music ecosystem.
 */

export const HOW_TO_GUIDES = {
  home: {
    appKey: 'home',
    appTitle: 'Overview Dashboard & TuneCompanion',
    category: 'Core Workspace',
    accent: '#22d3ee',
    intelligenceSummary: 'Coordinates your active persona, catalog health, split waterfall, and next-best release actions.',
    guides: [
      {
        title: 'Launch Your Release & Rights Workflow in 3 Steps',
        badge: 'Quickstart',
        steps: [
          'Sign up in one step from /for (name, email or phone, and password), then work through your dashboard setup checklist at your own pace.',
          'Upload your tracks, cover art, and collaborator split percentages inside Catalogue / TuneLedger (payout details are only needed at your first withdrawal).',
          'Publish your free EPK and make tracks searchable by mood, genre, and tempo for music supervisors and DJs.'
        ],
        prompts: [
          'Summarize my lifecycle history and recommend my next high-impact step',
          'How do master vs composition rights work for my catalog?',
          'How does the automatic royalty split payout work?'
        ]
      },
      {
        title: 'Use TuneCompanion AI Radar & Credit Balance',
        badge: 'AI Copilot',
        steps: [
          'Check your Universal Credits badge in the top bar before running MasterLab AI or DJ Pool downloads.',
          'Open Sync Placement Radar to see briefs matched to your BPM, genre, and One-Stop clearance status.',
          'Use Ask AI from any app to get answers grounded in your active tab and recorded catalog stats.'
        ],
        prompts: [
          'How many credits do I have left and what should I spend them on?',
          'How does the Sync Radar brief match work?'
        ]
      },
      {
        title: 'Switch Between Onboarded Personas & Discover New Roles with AI',
        badge: 'Multi-Persona',
        steps: [
          'If you onboarded for 2 or more roles (e.g., DJ + Affiliate + Record Label), open your top-right Account menu to switch between your onboarded personas—your data and tools stay strictly scoped to the active role.',
          'Single-role accounts do not see the Role Switcher. To add another persona after onboarding, click Add Another Persona (AI) in the Account menu and describe what else you do.',
          'Review Maven AI’s detected persona suggestions and click + Onboard to unlock that role in your Role Switcher.'
        ],
        prompts: [
          'How does the Role Switcher work for multi-persona accounts?',
          'How do I add another persona after onboarding?'
        ]
      }
    ]
  },

  epk: {
    appKey: 'epk',
    appTitle: 'EPK Studio & Custom Domains',
    category: 'Creator Identity',
    accent: '#c084fc',
    intelligenceSummary: 'Builds booking-ready Electronic Press Kits with live TuneStream audio, riders, and custom DNS.',
    guides: [
      {
        title: 'Build a Booking-Ready Interactive EPK',
        badge: 'Core Flow',
        steps: [
          'Select your creator persona template (Artist, DJ, Producer, or Label Roster) in EPK Builder.',
          'Write a crisp 2-sentence hook plus a 120-word press bio highlighting key festivals, streams, and collaborators.',
          'Attach your top 3 One-Stop or cleared tracks, high-res press photos (300 DPI), and stage/tech rider PDF.',
          'Click Publish EPK to generate your shareable slug and QR code for promoters and supervisors.'
        ],
        prompts: [
          'Draft a punchy 120-word press bio for my EPK based on my profile',
          'What essential elements do festival bookers look for in an EPK?',
          'How do I add tour riders and stage plots to my press kit?'
        ]
      },
      {
        title: 'Connect a Custom Domain with Auto-SSL',
        badge: 'Domains',
        steps: [
          'Open the Custom Domain / Hosting tab inside EPK Studio or Hosting Manager.',
          'Add an A record (@) or CNAME record (www) at your registrar pointing to TuneMavens edge servers.',
          'Click Verify DNS to trigger automatic SSL certificate provisioning and zero-downtime routing.'
        ],
        prompts: [
          'How to map custom domain DNS for my EPK',
          'How does automatic SSL certificate issuance work?'
        ]
      }
    ]
  },

  catalog: {
    appKey: 'catalog',
    appTitle: 'Catalogue Machine & IP Attribution',
    category: 'Rights & Catalog',
    accent: '#10b981',
    intelligenceSummary: 'Separates artwork from background audio uploads, enforces Writer/Performer/Composer IP attribution with annexes, and automates online clearance contracts.',
    guides: [
      {
        title: 'Upload Tracks with Background Tracker & Accurate IP Attribution',
        badge: 'Catalogue Wizard',
        steps: [
          'Step 1 (Release & Artwork): Enter release details and select EPK Gradient, AI Art, or upload custom artwork.',
          'Step 2 (Background Audio Uploads): Drop WAV/MP3/FLAC masters—uploads run in the background while you continue through the wizard. Open the floating Upload Tracker overlay anytime and get notified when complete.',
          'Step 3 (Attributed Creators & Annexes): Add Writers, Performers, and Composers with Name, required Email, Phone, and % Ownership. Attach supporting annexes (handwritten studio notes, split sheets, docs, images) per entry.',
          'Step 4 (Online Clearance & Commercial Launch): External attributed owners receive a TuneMavens email to review, negotiate, and sign online. Tracks stay free until all sign, then unlock as Commercial.'
        ],
        prompts: [
          'How does the Catalogue Machine background upload tracker work?',
          'How do I add Writers, Performers, and Composers with supporting annexes?',
          'When does a track move from Free to Commercial after attributed owners sign?'
        ]
      },
      {
        title: 'Manage Artist Roster & Upload Profile Images',
        badge: 'Artist Roster',
        steps: [
          'Open the Artist Roster selector in the top bar (or Label Team Roster) and click + Add New Artist or Edit.',
          'Upload a profile image directly from your device (no external URL required)—it is stored securely in your creator media vault.',
          'Save the profile to sync your artist across EPK Web Worlds, Catalogue Machine, and TuneStream.'
        ],
        prompts: [
          'How do I upload a profile image for an artist in my Artist Roster?'
        ]
      },
      {
        title: 'Evaluate Catalog Buyout & Acquisition Paths',
        badge: 'Acquisitions',
        steps: [
          'Review your trailing 12-month net streaming & licensing ARR inside Catalogue Acquisitions.',
          'Compare Path A/B partial advances vs. Path C 100% buyout multiples (3x to 5x ARR).',
          'Confirm all collaborator split sheets are signed in MyContracts before initiating escrow clearance.'
        ],
        prompts: [
          'How does Path C 100% buyout work?',
          'What is the 3x to 5x ARR multiple calculation?'
        ]
      }
    ]
  },

  splits: {
    appKey: 'splits',
    appTitle: 'TuneLedger & 7-Tier Split Cascade',
    category: 'Royalties & Legal',
    accent: '#f59e0b',
    intelligenceSummary: 'Automates recoupment waterfalls, producer bonuses, and instant multi-rail payouts.',
    guides: [
      {
        title: 'Set Up an Irrevocable Split Sheet & Waterfall',
        badge: 'Royalties',
        steps: [
          'Select the release in TuneLedger and add all master owners and songwriters by email or TuneMavens ID.',
          'Configure Tier 1–3 recoupment rules (studio advances, marketing spend, sample escrow) before net profit splits.',
          'Assign exact percentages totaling 100.00% across master and publishing sides.',
          'Send signature requests via MyContracts—payouts stay locked in escrow until every party signs.'
        ],
        prompts: [
          'Explain how the 7-tier split waterfall deducts recoupable debts',
          'When should collaborators sign split sheets relative to release day?',
          'How do M-Pesa & Stripe cashouts clear once splits are locked?'
        ]
      }
    ]
  },

  publishing: {
    appKey: 'publishing',
    appTitle: 'TuneMavens Publishing & PROs',
    category: 'Rights & Catalog',
    accent: '#a855f7',
    intelligenceSummary: 'Collects global mechanicals (MLC) and performance royalties (ASCAP/BMI/MCSK/PRS) worldwide.',
    guides: [
      {
        title: 'Choose Administrator Mode & Register Compositions',
        badge: 'Publishing',
        steps: [
          'Review Publishing Election options: Administrator Mode lets TuneMavens collect globally while you retain 100% copyright.',
          'Submit your PRO affiliation (ASCAP, BMI, PRS, MCSK, SAMRO) and IPI number.',
          'Register every co-written composition with accurate writer/publisher share splits (50/50 standard).'
        ],
        prompts: [
          'Why choose Administrator Mode over a traditional co-pub deal?',
          'How do mechanical royalties and The MLC work?',
          'Explain how ASCAP vs BMI performance splits are collected'
        ]
      }
    ]
  },

  distribution: {
    appKey: 'distribution',
    appTitle: 'Music Distribution & DSP Telemetry',
    category: 'Distribution',
    accent: '#38bdf8',
    intelligenceSummary: 'Distributes music live to TuneStream today. Global external DSP distribution (World Standards, Apple Music, Boomplay, Audiomack) and official ISRC issuance are Coming Soon via waitlist.',
    guides: [
      {
        title: 'Publish to TuneStream & Join the Global DSP Waitlist',
        badge: 'Release Ops',
        steps: [
          'Prepare 3000x3000px RGB cover art (no URLs, blurry logos, or unauthorized brand marks) and mastered WAVs or MP3s.',
          'Publish directly to TuneStream right away. Enter your own existing ISRC if you have one, or join the Smart CRM waitlist for official TuneMavens ISRC issuance (Coming Soon).',
          'External global DSPs (Spotify, Apple Music, Boomplay, Audiomack, etc.) are Coming Soon—join the waitlist inside Distribution Tracker to get early access.'
        ],
        prompts: [
          'Which platforms can I distribute to right now?',
          'How do I join the Global DSP & ISRC waitlist?',
          'How does TuneStream distribution work?'
        ]
      }
    ]
  },

  mastering: {
    appKey: 'mastering',
    appTitle: 'MasterLab AI Studio',
    category: 'Audio Production',
    accent: '#f43f5e',
    intelligenceSummary: 'Calibrates masters to -14 LUFS streaming / -1.0 dBFS true peak with zero clipping.',
    guides: [
      {
        title: 'Master a Track for Streaming & Club Systems',
        badge: 'Audio AI',
        steps: [
          'Export your final mix at 24-bit WAV with -6 dBFS headroom and no limiter on the master bus.',
          'Upload to MasterLab AI and pick your target profile (Streaming -14 LUFS, Apple Digital Masters -16 LUFS, or Club -9 LUFS).',
          'A/B compare the loudness-matched preview and download the 24-bit WAV + MP3 reference.'
        ],
        prompts: [
          'What is the difference between -14 LUFS and -16 LUFS for streaming?',
          'Why is a -1.0 dBFS true peak ceiling important for DSP transcoding?',
          'How much headroom should my unmastered mix have?'
        ]
      }
    ]
  },

  sync: {
    appKey: 'sync',
    appTitle: 'SyncMavens Licensing & Pitching',
    category: 'Sync & Licensing',
    accent: '#ec4899',
    intelligenceSummary: 'Matches cleared One-Stop tracks and stems directly to TV, film, gaming, and brand briefs.',
    guides: [
      {
        title: 'Pitch & Clear a Track for Film, TV & Brand Briefs',
        badge: 'Sync Briefs',
        steps: [
          'Filter active Sync Radar briefs by mood, BPM, vocal/instrumental requirement, and budget tier.',
          'Ensure your pitched track has full WAV, Instrumental, TV Mix, and Stems uploaded in Catalogue.',
          'Attach a pre-cleared One-Stop quote or confirm co-writer approval before submitting to the supervisor.',
          'Once placed, verify the cue sheet metadata so backend PRO performance royalties flow automatically.'
        ],
        prompts: [
          'How do I pitch effectively to music supervisors on SyncMavens?',
          'What deliverables (stems, TV mix, instrumental) do supervisors require?',
          'How do cue sheets generate ongoing sync backend royalties?'
        ]
      }
    ]
  },

  'dj-pool': {
    appKey: 'dj-pool',
    appTitle: 'DJ Pool MVP & Mix Clearances',
    category: 'DJs & Curators',
    accent: '#06b6d4',
    intelligenceSummary: 'Provides BPM/Camelot-indexed promo crates, 100% cleared DJ mix hosting, and CDJ exports.',
    guides: [
      {
        title: 'Download Cleared Crates & Publish Legal DJ Mixes',
        badge: 'DJ Workflow',
        steps: [
          'Browse DJ Pool crates filtered by BPM range, Camelot harmonic key, and intro/outro edit availability.',
          'Redeem 1 Universal Credit per cleared high-bitrate download with 30-day dancefloor telemetry.',
          'Upload your recorded DJ set to DJ Mixes for automatic 100% prior copyright clearance and tracklist attribution.',
          'Export cue-tagged crates straight to Rekordbox / Serato / CDJ USB.'
        ],
        prompts: [
          'Explain 100% prior copyright clearance for DJ sets on TuneMavens',
          'How does Camelot harmonic key matching improve my set flow?',
          'How does the 1 credit per download DJ Pool tier work?'
        ]
      }
    ]
  },

  mycontracts: {
    appKey: 'mycontracts',
    appTitle: 'MyContracts Escrow & Legal',
    category: 'Royalties & Legal',
    accent: '#fbbf24',
    intelligenceSummary: 'Enforces irrevocable split lock-in, counterparty escrow, and automated breach remedies.',
    guides: [
      {
        title: 'Execute Smart Split & Work-for-Hire Contracts',
        badge: 'Escrow',
        steps: [
          'Pick a verified template (Producer Agreement, Feature Split Sheet, Side-Artist Release, or Sync License).',
          'Populate party emails, advance/fee terms, and exact royalty percentages.',
          'Fund or link automated counterparty escrow so funds release only upon deliverable upload and signature.'
        ],
        prompts: [
          'How does automated counterparty escrow protect producers and artists?',
          'Explain irrevocable split sheet lock-in on MyContracts',
          'How are breach remedies enforced automatically?'
        ]
      }
    ]
  },

  tunestream: {
    appKey: 'tunestream',
    appTitle: 'TuneStream Free & Credit-Funded Listening, Real-Time Uploads & Tipping',
    category: 'Streaming & Fans',
    accent: '#10b981',
    intelligenceSummary: 'Delivers free ad-supported listening, non-expiring 99-ending credit top-ups, 95%/5% creator tipping, real-time catalog uploads, and Smart CRM mobile app waitlists.',
    guides: [
      {
        title: 'Listener Funnel: Free Ad-Supported Listening, Credits & 95% Creator Tipping',
        badge: 'Listener Hub',
        steps: [
          'Join free at /for/consumer or /register?role=consumer with just your name, email, and password, then pick your favorite genres and artists in your dashboard checklist.',
          'Load non-expiring TuneStream Credits anytime via M-Pesa or Stripe (49, 99, 199, or 999 Credits) to listen ad-free—credits are deducted per stream, download, or rental from one shared balance.',
          'Tip artists directly with 50, 100, 200, 1,000, or custom credits (95% goes to the creator, 5% platform fee), or join the iOS & Android Mobile App Waitlist via Smart CRM.'
        ],
        prompts: [
          'How do free listening and TuneStream Credits work?',
          'How are credits deducted and do they expire?',
          'How does the 95% / 5% creator tipping split work?'
        ]
      },
      {
        title: 'Publish Tracks to TuneStream in Real Time',
        badge: 'Real-Time Sync',
        steps: [
          'Upload your track during onboarding or from Catalogue Machine / DJ Pool / Podcaster Studio.',
          'Tracks are written directly to the live catalog and broadcast across open TuneStream tabs in real time—no manual refresh required.'
        ],
        prompts: [
          'How do newly uploaded tracks appear on TuneStream in real time?'
        ]
      }
    ]
  },

  pos: {
    appKey: 'pos',
    appTitle: 'TunePay POS & Live Merch Settlement',
    category: 'Live & Commerce',
    accent: '#22c55e',
    intelligenceSummary: 'Processes offline-resilient M-Pesa STK & card merch sales with instant concert settlement.',
    guides: [
      {
        title: 'Run Venue Merch & Ticket Sales with Instant Settlement',
        badge: 'Venue POS',
        steps: [
          'Load merch SKUs, sizes, and ticket tiers in POS Inventory before doors open.',
          'Accept M-Pesa STK Push or tap-to-pay card payments from POS Terminal (queues safely if venue Wi-Fi drops).',
          'Review automatic inventory decrement and trigger nightly concert settlement to your linked payout account.'
        ],
        prompts: [
          'How does offline M-Pesa STK push work at low-signal venues?',
          'How does real-time inventory decrement sync across devices?',
          'How do nightly concert settlements disburse?'
        ]
      }
    ]
  },

  crm: {
    appKey: 'crm',
    appTitle: 'Smart CRM & Email-Only Reachout Studio',
    category: 'Growth & Marketing',
    accent: '#a855f7',
    intelligenceSummary: 'Combines compliant Email-Only Target Groups, live event flyers, 90-day affiliate attribution, and AI copy optimization.',
    guides: [
      {
        title: 'Launch a High-Converting Email-Only Campaign',
        badge: 'Smart CRM',
        steps: [
          'Select an auto-synced persona cohort or import a CSV/JSON list (phone numbers are automatically stripped for email-only compliance).',
          'Choose your Persona Voice, Promotion Type, or Live Site Event to auto-populate flyers, subject lines, and RSVP/Ticket CTAs.',
          'Click Smart Auto-Optimize Copy to adapt messaging from Warm Clicker telemetry, preview 1:1 HTML, and dispatch.'
        ],
        prompts: [
          'How do Email-Only Target Groups & CSV imports work?',
          'How do Event Flyers, Preview Email & RSVP/Ticket CTAs work?',
          'How does the Self-Learning Persona CRM Engine optimize copy?'
        ]
      }
    ]
  },

  podcasts: {
    appKey: 'podcasts',
    appTitle: 'Podcaster Studio & Dynamic Ad Insertion',
    category: 'Broadcast & Podcasts',
    accent: '#f97316',
    intelligenceSummary: 'Automates RSS syndication, guest broadcast waivers, and host-read dynamic audio ad splits.',
    guides: [
      {
        title: 'Publish Syndicated Episodes & Monetize Host-Read Ads',
        badge: 'Podcast Ops',
        steps: [
          'Upload your edited episode WAV/MP3 in Podcaster Episodes and mark mid-roll ad cue points.',
          'Send one-click broadcast release waivers to guests inside Podcaster Guests before publishing.',
          'Enable Dynamic Audio Ad Insertion in Podcaster Monetization to split sponsor revenue automatically.'
        ],
        prompts: [
          'How does dynamic audio ad insertion work for my episodes?',
          'How are host-read sponsor splits calculated?',
          'What audio format is required for global RSS syndication?'
        ]
      }
    ]
  },

  'beat-marketplace': {
    appKey: 'beat-marketplace',
    appTitle: 'Producer Beat Marketplace & Stem Store',
    category: 'Pools & Sync',
    accent: '#ec4899',
    intelligenceSummary: 'Unites separated Artwork Studio, Background Upload Tracker, 3-tier Beat Licensing, and automatic Producer EPK reconciliation across TuneMavens and TuneStream.',
    guides: [
      {
        title: 'Upload Beats with Separated Artwork, Background Tracker & EPK Sync',
        badge: 'Producer Studio',
        steps: [
          'Choose your separated Cover Artwork mode (EPK Gradient, Upload Artwork, or AI Cover Art) independently of audio.',
          'Upload Preview Audio, 24-Bit WAV Master, and Multitrack Stems ZIP—monitor progress anytime in the floating Upload Tracker while entering BPM, Key, and 3-tier pricing.',
          'Publish to sync instantly with your Producer EPK and sell MP3 Leases, WAV + Stems, or Exclusive Buyouts with SIG-SHA256 contracts.'
        ],
        prompts: [
          'How does the Producer Beat Marketplace sync with my Producer EPK?',
          'How do MP3 Lease, 24-Bit WAV Stems, and Exclusive Buyout contracts work?',
          'What payment and sign-on protocols are enforced on the Beat Marketplace?'
        ]
      }
    ]
  },

  tours: {
    appKey: 'tours',
    appTitle: 'Live Events, Past Archive & Smart CRM Waitlists',
    category: 'Live & Commerce',
    accent: '#eab308',
    intelligenceSummary: 'Powers Featured Events (auto-hidden when past), multi-talent EPK lineups, Free-with-RSVP reservations, paginated Past Events, and Smart CRM Future Event Waitlists.',
    guides: [
      {
        title: 'Launch a Tour Date with Multi-Talent EPKs & Waitlists',
        badge: 'Live Events',
        steps: [
          'Create the event with venue capacity (Seating/Standing), ticket tiers or Free-with-RSVP rules, and guest limits.',
          'Attach Main Performers, Hosts, MCs, and Entertainers so every talent gets a classy EPK button on the event page.',
          'Enable the capacity-gated FIFO waitlist to auto-notify fans in order when spots open.'
        ],
        prompts: [
          'How does the capacity-gated FIFO waitlist work?',
          'How do Admin Featured Events and multi-talent EPKs work?',
          'How do Free-with-RSVP reservations and guest limits work?'
        ]
      },
      {
        title: 'Browse Past Events & Capture Future Event Waitlist Leads',
        badge: 'Archive & CRM',
        steps: [
          'Once an event date passes, it is automatically relegated to the paginated Past Events page (/events/past or the Past Events tab), with RSVP and Buy Tickets buttons disabled on its event page.',
          'If a featured event passes and no active events remain, the Featured Event section automatically disappears across all home pages.',
          'When no active events are listed, fans can join the Future Events Waitlist directly from the empty state to sync into Smart CRM (future_events_waitlist).'
        ],
        prompts: [
          'What happens when an event date passes?',
          'Why did the Featured Event section disappear on home pages?',
          'How does the Smart CRM Future Events Waitlist work?'
        ]
      }
    ]
  },

  vc: {
    appKey: 'vc',
    appTitle: 'VC Tour Vault & Career Sponsorship',
    category: 'Finance & Funding',
    accent: '#14b8a6',
    intelligenceSummary: 'Underwrites tour advances and career sponsorships against verified streaming yield and ticket velocity.',
    guides: [
      {
        title: 'Apply for Tour Advance Underwriting',
        badge: 'Tour Capital',
        steps: [
          'Connect your streaming telemetry and historical ticket sales in VC Discover / Tours Vault.',
          'Model your advance request and inspect the career sponsorship recoupment waterfall.',
          'Track live recoupment progress and net yield inside VC Portfolio.'
        ],
        prompts: [
          'How does tour advance underwriting work?',
          'What is the career sponsorship recoupment waterfall?',
          'How do investors evaluate catalog streaming yield?'
        ]
      }
    ]
  },

  ads: {
    appKey: 'ads',
    appTitle: 'Corporate Advertising & Media House',
    category: 'Broadcast & Ads',
    accent: '#6366f1',
    intelligenceSummary: 'Manages Amplified Tier CPM brand flights, linear TV/FM cue clearance, and satellite stem bundles.',
    guides: [
      {
        title: 'Broadcast Compliance & PRO Cue Sheet Workflow',
        badge: 'Media & Ads',
        steps: [
          'Open Broadcast Compliance (Media House) and click Add Station to register your FM, TV, or digital stream.',
          'Add tracks or ad spots in Up Next / Queue (or click + Queue to Station from Cleared Tracks) and click Log Next Spin on Air.',
          'Open PRO Cue Sheets, select your Target PRO (MCSK, SAMRO, ASCAP, BMI) and period, certify, and Download CSV.'
        ],
        prompts: [
          'How do I add my radio or TV station in Broadcast Compliance?',
          'How do I log a spin and export a PRO cue sheet CSV?',
          'Explain corporate ad rate packages and the Amplified Tier CPM'
        ]
      }
    ]
  },

  affiliates: {
    appKey: 'affiliates',
    appTitle: 'Affiliate Commission Matrix',
    category: 'Growth & Marketing',
    accent: '#ec4899',
    intelligenceSummary: 'Tracks 90-day referral cookies and pays 3%–12% commissions on onboarding, EPKs, tickets, and spend.',
    guides: [
      {
        title: 'Earn & Withdraw 3%–12% Ecosystem Commissions',
        badge: 'Affiliates',
        steps: [
          'Copy your unique referral link or pair it with Smart CRM Email-Only Reachout campaigns.',
          'Every click, RSVP, ticket, EPK launch, and catalog spend within 90 days is attributed to you with dual notifications.',
          'Withdraw cleared commissions via M-Pesa STK or Stripe from your Affiliate wallet.'
        ],
        prompts: [
          'How does the 3% to 12% commission matrix calculate?',
          'How do 90-day referral cookies and dual notifications work?',
          'How do I withdraw affiliate commissions via M-Pesa?'
        ]
      }
    ]
  },

  cms: {
    appKey: 'cms',
    appTitle: 'Mother-CMS Control Center',
    category: 'Admin & CMS',
    accent: '#10b981',
    intelligenceSummary: 'Manages 4-tier Portal × Region copy resolution, live hero previews, media assets, AI copywriting, and rollbacks.',
    guides: [
      {
        title: 'Edit Portal & Regional Copy with Live Preview & Rollback',
        badge: 'Mother-CMS',
        steps: [
          'Pick a Music Ecosystem Portal pill (Global, Artists, DJs, Labels, Producers) and Target Region (e.g. KE, US, GB, NG, ZA).',
          'Edit fields directly in the Live Hero Carousel Preview or Rich Text cards, or click Ask AI Copywriter to rewrite copy.',
          'Click Save on any field for instant live publishing; use Revision History anytime for 1-click rollback.'
        ],
        prompts: [
          'Explain how 4-tier Portal + Region CMS inheritance works',
          'How do I localize payment callouts (M-Pesa vs Stripe) per region?'
        ]
      }
    ]
  },

  seo: {
    appKey: 'seo',
    appTitle: 'SEO Manager & Search Visibility',
    category: 'Admin & CMS',
    accent: '#22d3ee',
    intelligenceSummary: 'Controls global meta defaults, per-route overrides, music JSON-LD @graph, consent-aware pixels, dynamic sitemap.xml, and 1-click SEO audit remediation.',
    guides: [
      {
        title: 'Run a Full SEO Audit & 1-Click Auto-Remediation',
        badge: 'SEO Audit',
        steps: [
          'Open SEO Manager from the pinned ADMIN & CMS sidebar dock (or navigate directly to /admin/seo).',
          'Click Run Full SEO Audit to inspect route titles, meta descriptions, canonicals, Schema.org sameAs links, JSX image alt-text coverage, and internal links.',
          'Click Auto-Fix All Issues (or fix individual rows) to optimize route metadata, tag missing alt attributes, and refresh your score to 100/100.'
        ],
        prompts: [
          'How does TuneMavens auto-generate sitemap.xml for public EPKs and events?',
          'How do consent-aware tracking pixels work under GDPR and Kenya DPA?'
        ]
      },
      {
        title: 'Configure Global Meta, AI Suggest & Consent-Aware Pixels',
        badge: 'Meta & Pixels',
        steps: [
          'Use Global Meta & Cards to set your canonical base URL (https://tunemavens.com), title template, Search Console/Bing tokens, and preview live Google SERP and Open Graph cards.',
          'In Page Overrides & AI, select any route and click AI Suggest Meta to generate conversion-ready titles, descriptions, and music Schema.org types (MusicGroup, MusicAlbum, MusicEvent).',
          'In Pixels & Consent, keep Require Cookie Consent enabled and configure GA4, GTM, Meta, TikTok, LinkedIn, PostHog, or Plausible IDs.'
        ],
        prompts: [
          'Generate optimized SEO title and meta description for /distribute',
          'How does Organization JSON-LD sameAs connect TuneMavens, TuneStream, SyncMavens & Intermaven?'
        ]
      }
    ]
  },

  admin: {
    appKey: 'admin',
    appTitle: 'Admin Console & Sentinel QA',
    category: 'Admin & CMS',
    accent: '#ef4444',
    intelligenceSummary: '7-module unified Admin Console (Users, Analytics, CMS Manager, SEO Manager, Sentinel QA, Audit Log, Settings) occupying the main sidebar with RBAC.',
    guides: [
      {
        title: 'Navigate the Unified Admin Console, Sentinel QA & Audit Logs',
        badge: 'Admin Ops',
        steps: [
          'Click Mother-CMS, SEO Manager, or Admin Console in the pinned bottom dock to switch the main sidebar into Admin & CMS mode (use Back to Dashboard at the bottom anytime to return).',
          'As a verified Admin, you have the sole ability to switch into any persona view via the top-right Account dropdown to verify apps and permissions, then click Reset to Admin.',
          'Search, filter, edit, or suspend accounts in Users and issue instant Credit Grants with audit-logged notes.',
          'Open Sentinel QA to run live local ASGI diagnostics on TuneMavens and remote HTTP health checks across Intermaven, TuneStream, and SyncMavens.'
        ],
        prompts: [
          'How does RBAC (super_admin, admin, support, finance) work across TuneMavens?',
          'How do I run Sentinel QA diagnostics across sibling platforms?',
          'How are Wall of Fame inductees and enterprise seats managed?'
        ]
      }
    ]
  },

  social: {
    appKey: 'social',
    appTitle: 'Social AI Studio',
    category: 'Creator Growth',
    accent: '#f43f5e',
    intelligenceSummary: '6-tab multi-platform campaign copywriter (7 platforms, 23+ formats), Retina AI visuals, Content Calendar, Assets & Brand Styles, AI Recommendations, and Connected Accounts (live Meta Facebook, Instagram & Threads OAuth publishing).',
    guides: [
      {
        title: 'Launch a Multi-Platform Campaign in 3 Steps',
        badge: 'Campaign Wizard',
        steps: [
          'Pick platforms & formats in Step 1 (or apply 1-click Meta Suite, Short-Form Video, or Persona-Matched presets).',
          'Set your Content Goal, Tones, Caption Length, Topic, and Smart Links in Step 2 (or click AI Assist on any field).',
          'Generate platform-native copy in Step 3 and click 1-Click Schedule to push posts directly to your Content Calendar.'
        ],
        prompts: [
          'Which platforms and formats convert best for a new single release?',
          'Write a scroll-stopping TikTok hook for my upcoming TuneStream drop',
          'What aspect ratios should I generate in AI Visuals Studio?'
        ]
      },
      {
        title: 'Connect Meta (Facebook, Instagram & Threads) & Publish Live',
        badge: 'Connected Accounts',
        steps: [
          'Open the Connected Accounts tab in Social AI Studio and click Connect Facebook & Instagram (or Connect Threads) to authorize via OAuth 2.0.',
          'Select your Active Facebook Page and linked Instagram Business account, then click Fetch Page Insights to view recent posts and follower metrics.',
          'Publish directly using the Publish Directly to Connected Meta Account form (Instagram requires a public HTTPS image URL) or click Publish Now on any Facebook/Instagram/Threads item in Content Calendar.'
        ],
        prompts: [
          'How do I connect my Facebook Page and Instagram Business account to Social AI?',
          'Why does Instagram publishing require a public HTTPS image URL?',
          'How do I disconnect my Meta account and delete stored OAuth tokens?'
        ]
      },
      {
        title: 'Generate Retina Visuals & Auto-Build a 5-Day Calendar',
        badge: 'Visuals & Calendar',
        steps: [
          'Open AI Visuals Studio, pick your aspect ratio (1:1, 4:5, 9:16, 16:9, or 3:1) and Brand Style, and generate cover art or promo clips.',
          'Open Content Calendar and click Suggest 5-Day Calendar to populate release posts tailored to your goal and persona.',
          'Save or edit posts in your calendar and publish Meta posts live with Publish Now.'
        ],
        prompts: [
          'Build a 5-day release rollout calendar for my new single',
          'How do I remove a background or save a custom Brand Style in Social AI?'
        ]
      }
    ]
  },

  brandkit: {
    appKey: 'brandkit',
    appTitle: 'BrandKit AI Studio',
    category: 'Creator Growth',
    accent: '#a855f7',
    intelligenceSummary: '2-tab visual identity studio: Logo & Identity Generator (5 styles, 6 Retina canvas presets, Google Fonts, background removal) and Brand Assets Library.',
    guides: [
      {
        title: 'Generate a Logo & Brand Identity Kit',
        badge: 'Logo Generator',
        steps: [
          'Open the Logo & Identity Generator tab and enter your artist, label, or brand name plus style direction.',
          'Pick one of 5 identity styles (Minimalist Monogram, Afro-Futurist Crest, Neon Synth Emblem, Editorial Wordmark, or 3D Metallic Badge), a color palette, and Google Font pairing.',
          'Choose a Retina canvas preset (2048x2048, 1024x1024, 512x512, 1200x630, 1920x1080, or Custom), generate, and optionally click Remove Background.'
        ],
        prompts: [
          'Which canvas preset should I use for my artist avatar vs social banner?',
          'How do I export a transparent PNG logo in BrandKit AI?'
        ]
      },
      {
        title: 'Manage Saved Logos in Brand Assets Library',
        badge: 'Assets Library',
        steps: [
          'Switch to the Brand Assets Library tab to view all generated emblems and color/font kits.',
          'Download high-resolution assets for your EPK, release cover art, or Social AI campaigns.'
        ],
        prompts: [
          'How do I reuse my BrandKit logo inside Social AI Studio?'
        ]
      }
    ]
  },

  beats: {
    appKey: 'beats',
    appTitle: 'Producer Beat Marketplace',
    category: 'Monetization',
    accent: '#f59e0b',
    intelligenceSummary: 'Upload beats with separated Cover Artwork, Preview Audio, 24-Bit WAV Master, and Stems ZIP; sell 3-tier licenses with automated MyContracts & Split Cascade payouts.',
    guides: [
      {
        title: 'Upload & License Beats in 3 Tiers',
        badge: 'Producers',
        steps: [
          'Upload Cover Artwork (or generate AI Cover Art), Preview Audio, 24-Bit WAV Master, and Multitrack Stems ZIP.',
          'Set pricing for MP3 Lease, 24-Bit WAV + Stems, and Exclusive Buyout (which locks the beat against duplicate sales).',
          'Published beats sync automatically to your Producer EPK and settle 90% Producer / 10% Platform via Split Cascade.'
        ],
        prompts: [
          'What happens to my beat listing when an Exclusive Buyout is purchased?',
          'How do Beat Marketplace contracts get generated in MyContracts?'
        ]
      }
    ]
  },

  djpool: {
    appKey: 'djpool',
    appTitle: 'DJ Pool & Mix Clearances',
    category: 'DJs & Broadcast',
    accent: '#06b6d4',
    intelligenceSummary: 'Dancefloor-cleared DJ crates, BPM/key-tagged promo downloads, and automated DJ mix clearance & Split Cascade attribution.',
    guides: [
      {
        title: 'Browse DJ Pool Crates & Clear Live Mixes',
        badge: 'DJ Pool',
        steps: [
          'Filter promo crates by BPM, musical key, genre, and clean/explicit tags.',
          'Upload DJ mixes for automated tracklist recognition and rights clearance so featured artists earn royalties.'
        ],
        prompts: [
          'How does DJ Mix clearance attribute royalties to original artists?'
        ]
      }
    ]
  }
};

// Map every possible activeTab / context slug to a canonical HOW_TO_GUIDES key
const CONTEXT_TO_GUIDE_KEY = {
  home: 'home',
  social: 'social',
  'social-ai': 'social',
  companion: 'home',
  tunecompanion: 'home',
  epk: 'epk',
  'epk-builder': 'epk',
  'hosting-manager': 'epk',
  catalog: 'catalog',
  catalogue: 'catalog',
  'catalogue-acquisitions': 'catalog',
  splits: 'splits',
  'publishing-election': 'publishing',
  publishing: 'publishing',
  distribution: 'distribution',
  'distribution-election': 'distribution',
  'distribution-tracker': 'distribution',
  mastering: 'mastering',
  sync: 'sync',
  'sync-placement': 'sync',
  'dj-pool': 'djpool',
  'dj-mixes': 'djpool',
  djpool: 'djpool',
  dj: 'djpool',
  'brandkit-ai': 'brandkit',
  brandkit: 'brandkit',
  'beat-marketplace': 'beats',
  producer: 'beats',
  mycontracts: 'mycontracts',
  contracts: 'mycontracts',
  escrow: 'splits',
  'audit-vault': 'splits',
  'publishing-tracker': 'publishing',
  'sync-master': 'sync',
  supervisor: 'sync',
  studio: 'mastering',
  creator: 'catalog',
  'creator-companion': 'home',
  label: 'catalog',
  'app-marketplace': 'home',
  'domain-mappings': 'epk',
  'wall-of-fame-admin': 'admin',
  'promoted-acts': 'epk',
  'affiliate-personas': 'affiliates',
  booking: 'tours',
  broadcast: 'ads',
  media: 'ads',
  syndication: 'ads',
  corporate: 'ads',
  consumer: 'tunestream',
  tunestream: 'tunestream',
  tunemavens: 'home',
  tunepay: 'pos',
  tips: 'tunestream',
  vc: 'vc',
  investor: 'vc',
  podcaster: 'podcasts',
  'podcaster-overview': 'podcasts',
  exec: 'admin',
  manager: 'admin',
  'legacy-cms': 'cms',
  careers: 'home',
  profile: 'home',
  settings: 'admin',
  support: 'admin',
  'listener-apps': 'tunestream',
  'device-sync': 'tunestream',
  'stream-controls': 'tunestream',
  library: 'tunestream',
  radio: 'tunestream',
  explore: 'tunestream',
  'offline-crates': 'tunestream',
  'pos-terminal': 'pos',
  'pos-inventory': 'pos',
  'pos-settlement': 'pos',
  'pos-devices': 'pos',
  inbox: 'crm',
  crm: 'crm',
  'podcaster-studio': 'podcasts',
  'podcast-studio': 'podcasts',
  'podcaster-episodes': 'podcasts',
  'podcaster-monetization': 'podcasts',
  'podcaster-guests': 'podcasts',
  'podcaster-epk': 'podcasts',
  podcasts: 'podcasts',
  tours: 'tours',
  events: 'tours',
  concerts: 'tours',
  discover: 'tours',
  'my-passes': 'tours',
  'create-event': 'tours',
  'guest-lists': 'crm',
  'door-scanner': 'pos',
  'tour-capital': 'vc',
  'global-tours-live-concerts-ticketing': 'tours',
  'vc-discover': 'vc',
  'vc-portfolio': 'vc',
  'vc-sponsorship': 'vc',
  'tours-vault': 'vc',
  'corporate-ads': 'ads',
  ads: 'ads',
  'media-house': 'ads',
  affiliates: 'affiliates',
  affiliate: 'affiliates',
  'mother-cms': 'cms',
  cms: 'cms',
  seo: 'seo',
  'seo-manager': 'seo',
  'admin/seo': 'seo',
  sentinel: 'admin',
  'sentinel-qa': 'admin',
  'admin-console': 'admin',
  admin: 'admin',
  'backend-admin': 'admin',
  'admin-team': 'admin',
  'label-team': 'admin',
  'wall-of-fame': 'epk',
  localization: 'splits',
  communications: 'admin',
  'communications-vault': 'admin'
};

export const ALL_HOWTO_CATEGORIES = Object.values(HOW_TO_GUIDES);

export function resolveHowToKey(context) {
  const normalized = (context || 'home').toString().toLowerCase().trim();
  return CONTEXT_TO_GUIDE_KEY[normalized] || 'home';
}

export function getRelevantHowToGuides(context, sessionUser = null) {
  const key = resolveHowToKey(context);
  const primary = HOW_TO_GUIDES[key] || HOW_TO_GUIDES.home;
  const role = (sessionUser?.simulated_role || sessionUser?.role || '').toString().trim();

  // Suggest 2 complementary adjacent guides based on role/context
  const relatedKeys = Object.keys(HOW_TO_GUIDES).filter(k => k !== key).slice(0, 3);
  return {
    ...primary,
    roleLabel: role || 'Creator',
    related: relatedKeys.map(k => ({
      appKey: k,
      appTitle: HOW_TO_GUIDES[k].appTitle,
      accent: HOW_TO_GUIDES[k].accent
    }))
  };
}
