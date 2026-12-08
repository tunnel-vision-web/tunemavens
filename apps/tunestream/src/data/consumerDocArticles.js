/**
 * TuneStream Consumer Documentation & Help Guides
 * 
 * Exhaustive user guides, step-by-step walkthroughs, and FAQs targeting
 * listeners, music fans, and audiophiles using TuneStream across Web and Mobile.
 */

export const CONSUMER_DOC_CATEGORIES = [
  { id: 'all', label: 'All Guides' },
  { id: 'getting-started', label: 'Getting Started' },
  { id: 'audio-quality', label: 'Audio Quality & HiFi' },
  { id: 'offline-storage', label: 'Offline & Downloads' },
  { id: 'credits-tipping', label: 'Credits & Tipping' },
  { id: 'playlists-crates', label: 'Playlists & Library' },
  { id: 'plans-billing', label: 'Plans & Billing' },
  { id: 'devices-sync', label: 'Devices & In-Car' },
  { id: 'privacy-security', label: 'Privacy & Account' },
];

export const CONSUMER_DOC_ARTICLES = [
  {
    id: 'doc-get-started',
    slug: 'getting-started-quickstart-guide',
    categoryId: 'getting-started',
    category: 'Getting Started',
    title: 'Getting Started with TuneStream: The Listener\'s Quickstart Guide',
    updatedAt: 'October 2026',
    readTime: '4 min read',
    summary: 'A complete overview of navigating TuneStream, setting up your audio preferences, finding signed creators, and playing your first lossless master.',
    steps: [
      {
        title: 'Step 1: Create Your Free Account',
        detail: 'Sign up in minutes with your email or phone number—no credit card or subscription required. If you clicked Play on a track before signing in, TuneStream remembers your song and starts playback automatically as soon as you join.'
      },
      {
        title: 'Step 2: Choose Your Listening Quality',
        detail: 'Click on the HiFi Audio Player settings icon in the bottom playback bar. Select between Standard (160kbps), High (320kbps), or Lossless Studio FLAC (24-bit / 48kHz).'
      },
      {
        title: 'Step 3: Explore Roster Artists & Web Worlds',
        detail: 'Visit the Explore page to discover signed creators like Ndufo, Aisha, and Brian Omondi. Clicking any creator opens their bespoke web world, discography, and direct tipping portal.'
      },
      {
        title: 'Step 4: Build Your First Playlist Crate',
        detail: 'Tap "+ Create Playlist" from the top navigation or click the "..." menu on any song to add it to your personal library.'
      }
    ],
    faqs: [
      {
        q: 'Do I need a credit card to sign up?',
        a: 'No. TuneStream Free is a permanent, legitimate free tier with ad-supported listening—no credit card or subscription required.'
      },
      {
        q: 'Can I access TuneStream on both computer and smartphone?',
        a: 'Yes! TuneStream runs in your desktop and mobile browser today. Native iOS and Android apps are Coming Soon—you can join the Smart CRM Waitlist from the homepage FAQ or Apps menu to be notified at launch.'
      }
    ]
  },
  {
    id: 'doc-audio-quality',
    slug: 'audio-quality-hifi-lossless-settings',
    categoryId: 'audio-quality',
    category: 'Audio Quality & HiFi',
    title: 'Audio Quality & HiFi Playback: Configuring 24-Bit Lossless FLAC',
    updatedAt: 'October 2026',
    readTime: '6 min read',
    summary: 'Everything you need to know about streaming uncompressed 24-bit master audio, hardware DAC compatibility, volume normalization, and mobile data usage.',
    steps: [
      {
        title: 'Step 1: Selecting Lossless FLAC in Playback Bar',
        detail: 'Open the HiFi Audio Player at the bottom of the screen. Look for the "Lossless 24-Bit" badge. Ensure streaming tier is set to FLAC for master clarity.'
      },
      {
        title: 'Step 2: Connecting an External USB DAC',
        detail: 'Plug a supported USB-C DAC (such as Apple Adapter, Moondrop Dawn Pro, or AudioQuest DragonFly) into your device. TuneStream auto-detects hardware sample rates up to 96kHz.'
      },
      {
        title: 'Step 3: Configuring Dynamic Range Normalization',
        detail: 'In Audio Preferences, toggle "Studio Bit-Perfect Output" ON to disable all artificial compression and experience the exact mastering engineer loudness curves.'
      }
    ],
    faqs: [
      {
        q: 'How much cellular data does Lossless streaming use?',
        a: 'Lossless FLAC consumes approximately 15MB to 25MB per 4-minute song, or around 1GB per hour. Standard streaming uses only 4MB per song (150MB per hour).'
      },
      {
        q: 'Does Bluetooth support true 24-bit lossless audio?',
        a: 'Standard Bluetooth (SBC/AAC) re-encodes audio lossily. To hear true bit-perfect lossless, use wired headphones or Bluetooth with LDAC / aptX Lossless codecs.'
      }
    ]
  },
  {
    id: 'doc-offline-storage',
    slug: 'offline-downloads-8gb-storage-management',
    categoryId: 'offline-storage',
    category: 'Offline & Downloads',
    title: 'Offline Downloads: Managing Your 8GB Smart Local Storage',
    updatedAt: 'October 2026',
    readTime: '5 min read',
    summary: 'Learn how to download full albums, configure your device cache allocation (up to 8GB), and listen off-grid without mobile connectivity.',
    steps: [
      {
        title: 'Step 1: Downloading an Album or Single',
        detail: 'On any album card or single detail view, click the "Download Offline" icon (downward arrow). A progress ring will indicate caching completion.'
      },
      {
        title: 'Step 2: Accessing Offline Mode',
        detail: 'When your device loses Wi-Fi or cellular signal, TuneStream automatically switches into Offline Mode, displaying all cached tracks with a green checkmark badge.'
      },
      {
        title: 'Step 3: Configuring Storage Limits',
        detail: 'Go to Settings > Storage & Cache. Use the slider to set your device allocation between 2GB and 8GB. The auto-prune feature removes tracks unplayed for over 30 days.'
      }
    ],
    faqs: [
      {
        q: 'Do offline downloads expire?',
        a: 'Downloads remain cached indefinitely as long as your account connects to the internet at least once every 30 days to verify licensing tokens.'
      },
      {
        q: 'Can I export downloaded songs to MP3 files on my drive?',
        a: 'No. Downloads are stored in an encrypted sandboxed cache specifically optimized for instant playback within the TuneStream player.'
      }
    ]
  },
  {
    id: 'doc-credits-tipping',
    slug: 'shared-credits-direct-artist-tipping',
    categoryId: 'credits-tipping',
    category: 'Credits & Tipping',
    title: 'Intermaven Shared Credits: Mid-Listen Artist Tipping & Wallet Top-Ups',
    updatedAt: 'October 2026',
    readTime: '5 min read',
    summary: 'Discover how shared network credits empower you to directly tip independent creators, reload your vault via M-Pesa or Card, and trace your support impact.',
    steps: [
      {
        title: 'Step 1: Checking Your Credit Balance',
        detail: 'Your credit balance is always visible in the top navigation bar with the gold coin icon. Click it to view recent consumption, bonuses, and tip receipts.'
      },
      {
        title: 'Step 2: Sending a Tip to Any Artist',
        detail: 'While streaming any song or browsing an artist profile, tap "Tip Creator" and choose 50, 100, 200, 1,000, or a custom credit amount. 95% goes directly to the creator and 5% covers the platform fee.'
      },
      {
        title: 'Step 3: Reloading Credits with M-Pesa or Card',
        detail: 'Click "Wallet" or "Load Credits" to pick a non-expiring top-up pack: Quick Top-Up (49 Credits / KES 49 / $0.49), Starter Pack (99 Credits / KES 99 / $0.99), Fan Pack (199 Credits / KES 199 / $1.99), or Superfan Pack (999 Credits / KES 999 / $9.99). Pay instantly via M-Pesa STK push or card (Stripe).'
      }
    ],
    faqs: [
      {
        q: 'Do credits expire if I do not use them?',
        a: 'Never. Intermaven Network Credits are non-expiring and remain in your vault until consumed.'
      },
      {
        q: 'Can I use the same credits on other TuneMavens platforms?',
        a: 'Yes! Your credits are shared across TuneStream, SyncMavens, and all other Intermaven Network applications.'
      }
    ]
  },
  {
    id: 'doc-playlists-crates',
    slug: 'playlists-crates-collaborative-curation',
    categoryId: 'playlists-crates',
    category: 'Playlists & Library',
    title: 'Playlists & Crates: Organizing Tracks & Collaborative Mixes',
    updatedAt: 'October 2026',
    readTime: '4 min read',
    summary: 'Create custom color-coded crates, re-order your listening queues, and invite friends to curate shared collaborative playlists in real time.',
    steps: [
      {
        title: 'Step 1: Create a Custom Crate',
        detail: 'Click "My Library > Create Playlist" in the top menu. Enter a title, choose a vibrant background gradient, and write a mood descriptor.'
      },
      {
        title: 'Step 2: Add Songs While Listening',
        detail: 'Whenever you hear a track you love, tap the "+" button in the player bar and select the playlist you want to store it in.'
      },
      {
        title: 'Step 3: Invite Friends to Collaborate',
        detail: 'Open your playlist, click "Share & Collaborate", and copy your secret crate invite link. Anyone with the link can add their favorite tracks to your mix.'
      }
    ],
    faqs: [
      {
        q: 'Is there a limit on how many songs a playlist can hold?',
        a: 'Each playlist can store up to 5,000 tracks with instant search and filtering.'
      },
      {
        q: 'Can I make my playlist private so only I can see it?',
        a: 'Yes. Toggle "Private Crate" in playlist settings to prevent it from appearing on your public profile or in community searches.'
      }
    ]
  },
  {
    id: 'doc-plans-billing',
    slug: 'free-listening-vs-credit-funded-ad-free',
    categoryId: 'plans-billing',
    category: 'Listening & Credits',
    title: 'Free Listening vs. Credit-Funded Ad-Free Listening (No Subscriptions)',
    updatedAt: 'December 2026',
    readTime: '4 min read',
    summary: 'Understand TuneStream\'s two listening experiences: permanent free ad-supported streaming vs. prepaid, non-expiring TuneStream Credits.',
    steps: [
      {
        title: 'Step 1: Start with Free Ad-Supported Listening (KES 0)',
        detail: 'Every registered listener can stream music with advertisements at KES 0—no trial limits, no recurring subscriptions, and no payment details required.'
      },
      {
        title: 'Step 2: Load Credits When You Want Ad-Free Listening',
        detail: 'Top up 49, 99, 199, or 999 non-expiring credits via M-Pesa or card whenever you want uninterrupted playback. Credits are deducted per track/stream (or at set download and rental rates).'
      },
      {
        title: 'Step 3: Support Creators from the Same Balance',
        detail: 'Use your spendable credit balance to tip artists (50, 100, 200, 1,000, or custom credits). 95% goes directly to the artist and 5% covers the platform fee.'
      }
    ],
    faqs: [
      {
        q: 'Is TuneStream a monthly subscription?',
        a: 'No. TuneStream has zero recurring subscriptions. Free listening is permanent, and TuneStream Credits are prepaid, never expire, and are only topped up when you choose.'
      },
      {
        q: 'Do ad-free listening and tipping use the same credit balance?',
        a: 'Yes. Both ad-free listening (streams, downloads, rentals) and creator tipping draw from your single spendable TuneStream Credits balance.'
      }
    ]
  },
  {
    id: 'doc-devices-sync',
    slug: 'devices-sync-carplay-android-auto-bluetooth',
    categoryId: 'devices-sync',
    category: 'Devices & In-Car',
    title: 'Devices & In-Car Playback: Bluetooth, CarPlay & Android Auto',
    updatedAt: 'October 2026',
    readTime: '4 min read',
    summary: 'How to stream seamlessly in your car, connect to Bluetooth receivers, and sync your queue between computer, mobile, and tablet.',
    steps: [
      {
        title: 'Step 1: Bluetooth In-Car Pairing',
        detail: 'Turn on your vehicle\'s Bluetooth, pair your smartphone, and open TuneStream. Playback controls (Play, Pause, Skip, Track Title) appear automatically on your dashboard screen.'
      },
      {
        title: 'Step 2: Apple CarPlay & Android Auto',
        detail: 'Connect your device via USB or wireless CarPlay. Launch the TuneStream icon on your vehicle console to browse your cached playlists safely while driving.'
      },
      {
        title: 'Step 3: Cross-Device Remote Hand-Off',
        detail: 'Start listening on your desktop web player at home, then pick up your phone when leaving. Your active track and queue sync seamlessly.'
      }
    ],
    faqs: [
      {
        q: 'Does TuneStream support steering wheel media buttons?',
        a: 'Yes. TuneStream integrates natively with the Media Session API, supporting steering wheel skip, volume, and playback toggle keys.'
      }
    ]
  },
  {
    id: 'doc-privacy-security',
    slug: 'privacy-security-private-listening-sessions',
    categoryId: 'privacy-security',
    category: 'Privacy & Account',
    title: 'Privacy & Security: Private Sessions, Data Controls & Account Safety',
    updatedAt: 'October 2026',
    readTime: '3 min read',
    summary: 'Protect your listening privacy, turn on stealth private sessions, manage connected devices, and secure your account credentials.',
    steps: [
      {
        title: 'Step 1: Enabling Private Listening Session',
        detail: 'In the player menu, click "Start Private Session". Your listening activity during this session will not affect your public profile, recommendations, or friend feeds.'
      },
      {
        title: 'Step 2: Reviewing Connected Devices',
        detail: 'Go to Settings > Authorized Devices to view all browsers, phones, and tablets logged into your account. Click "Revoke" on any unrecognized session.'
      },
      {
        title: 'Step 3: Two-Factor Authentication',
        detail: 'Enable 2FA via SMS or Authenticator App in Account Security to protect your credit vault and personal playlists.'
      }
    ],
    faqs: [
      {
        q: 'Does TuneStream sell my personal listening data to advertisers?',
        a: 'Never. We respect listener privacy. Your listening history and tastes are never sold or shared with third-party tracking brokers.'
      }
    ]
  },
  {
    id: 'doc-streaming-rentals-previews',
    slug: 'guest-30s-previews-rentals-in-player-ctas',
    categoryId: 'credits-tipping',
    category: 'Credits & Tipping',
    title: '30s Guest Previews, In-Player CTAs, Hourly/Daily/Weekly Rentals & IP Integrity',
    updatedAt: 'December 2026',
    readTime: '5 min read',
    summary: 'How TuneStream enforces 30-second guest previews, unlocks full-length streaming on free signup, and powers in-player Tip, Download, and Release Rental workflows.',
    steps: [
      {
        title: 'Step 1: 30-Second Guest Preview & Free Sign-Up',
        detail: 'Unregistered visitors can sample any track or DJ mix for up to 30 seconds. At 0:30, the Hi-Fi Player pauses and displays a Sign Up Free CTA—creating a free account immediately unlocks full-length streaming.'
      },
      {
        title: 'Step 2: In-Player CTAs (Tip, Download, Rent, Sign Up)',
        detail: 'Right inside the TuneStream Hi-Fi Player, signed-in listeners can tip the creator (starting at KSh 50+ / 50 credits), purchase and download cleared lossless masters, or rent eligible releases.'
      },
      {
        title: 'Step 3: Hourly, Daily & Weekly Release Rentals',
        detail: 'For releases with rentals enabled by the IP owner, click Rent to choose Hourly, Daily, or Weekly access using TM Credits. Active rentals are tracked in your account until expiration.'
      },
      {
        title: 'Step 4: Purchase-Before-Download & Catalogue IP Integrity',
        detail: 'Lossless file downloads require purchasing the track or mix first (402 if unpaid). Releases with pending collaborator IP clearances stream free with attribution, while commercial purchases and rentals unlock once all attributed owners sign.'
      },
      {
        title: 'Step 5: Persona Role Switcher',
        detail: 'Multi-role creators, DJs, podcasters, labels, and admins can switch active personas from the top-right account menu to access persona-specific studios, catalogues, and operations.'
      }
    ],
    faqs: [
      {
        q: 'Why did my track stop at 30 seconds?',
        a: 'Unregistered guest listeners receive a 30-second preview per track. Click Sign Up Free in the player to register a free account and stream full-length tracks.'
      },
      {
        q: 'Can I download a track before purchasing it?',
        a: 'No. Lossless master downloads strictly require completing the purchase with TM Credits first, ensuring all attributed IP owners receive their TuneLedger split.'
      }
    ]
  }
];

export const FREQUENT_CONSUMER_FAQS = [
  {
    q: 'How does TuneStream differ from World Standards, Apple Music, or Tidal?',
    a: 'TuneStream is built on ethical music architecture: we stream 24-bit studio FLAC master audio, provide mid-listen direct artist tipping through TuneLedger split cascades, and share network credits across our entire creator and live event ecosystem.'
  },
  {
    q: 'What audio formats are supported for playback?',
    a: 'TuneStream natively streams Lossless FLAC (up to 24-bit / 48kHz), high-bitrate AAC (320kbps), and standard MP3 (160kbps). Offline caching downloads master files.'
  },
  {
    q: 'How do my credits get deducted when listening?',
    a: 'On TuneStream Free, streaming is 100% free with occasional visual sponsorships. On TuneStream Premium, standard listening deducts 1 credit per stream (or 0.1 credits in selected emerging regions). Tipping creators deducts credits equivalent to the tip amount.'
  },
  {
    q: 'Can I request a refund if I experience streaming problems?',
    a: 'Yes. If you experience technical defects, failed downloads, or billing discrepancies, you can file a ticket in our Support Desk for immediate review and credit reimbursement.'
  }
];
