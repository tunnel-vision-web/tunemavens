// Configurable homepage copy for A/B testing headlines, CTAs, and messaging
// without requiring layout redesigns.

export const HOMEPAGE_COPY = {
  hero: {
    badge: 'Free Ad-Supported & Credit-Funded Music',
    headline: 'Discover music. Listen your way.',
    subtext:
      'Explore incredible music, enjoy free ad-supported listening, or load credits for an ad-free experience. And when a song moves you, show the artist some love.',
    primaryCtaLoggedOut: "JOIN TUNESTREAM — IT'S FREE",
    primaryCtaLoggedIn: 'EXPLORE MUSIC',
    secondaryCta: 'How TuneStream Works',
    reassurance: 'No subscription required. Sign up and start listening.',
  },
  twoExperiences: {
    heading: 'Your music. Your choice.',
    subtext: 'Everyone gets to enjoy TuneStream. Choose how you want to listen.',
    free: {
      badge: 'Free',
      title: 'Free Listening',
      priceLabel: 'KES 0',
      subtitle: 'Register and start listening.',
      bullets: [
        'Ad-supported music',
        'Discover artists and tracks',
        'No credit purchase required',
      ],
      cta: 'Create Your Free Account',
    },
    paid: {
      badge: 'Credit-funded',
      title: 'Ad-free Listening',
      priceLabel: 'Load Credits',
      subtitle: 'Top up when you want uninterrupted music.',
      bullets: [
        'Listen without advertisements',
        'Use credits to tip creators',
        'Control when you top up',
      ],
      usageNote:
        'Credits are deducted per track/stream (with separate rates for downloads and rentals). Unused credits never expire.',
      cta: 'See How Credits Work',
    },
  },
  discovery: {
    heading: 'Find your next favourite song.',
    subtext:
      'Explore music from emerging and established creators. Discover new sounds, revisit favourites and find artists worth following.',
    authNotice:
      'Free registration is required to play full tracks. Click Play on any track to create your free account and jump straight into listening.',
  },
  creditsExplainer: {
    heading: 'More music. No interruptions.',
    subtext:
      'Want to enjoy your music without advertisements? Load TuneStream Credits and unlock ad-free listening. You can also use your credits to send tips to the artists you love.',
    steps: [
      {
        step: '1',
        title: 'Load credits into your TuneStream wallet',
        desc: 'Top up anytime via M-Pesa or card. Unused credits never expire.',
      },
      {
        step: '2',
        title: 'Enjoy ad-free listening using your available credits',
        desc: 'Credits are deducted per track/stream, or at set download and rental rates.',
      },
      {
        step: '3',
        title: 'Use your credits to tip artists',
        desc: 'Support creators directly from the same balance — 95% goes to the artist.',
      },
    ],
    packages: [
      {
        id: 'listener-mini',
        name: 'Quick Top-Up',
        credits: 49,
        priceKes: 'KES 49',
        priceUsd: '$0.49',
        note: 'Great for trying ad-free listening & a quick tip',
      },
      {
        id: 'listener-starter',
        name: 'Starter Pack',
        credits: 99,
        priceKes: 'KES 99',
        priceUsd: '$0.99',
        note: 'Ad-free streams & artist tips',
      },
      {
        id: 'listener-fan',
        name: 'Fan Pack',
        credits: 199,
        priceKes: 'KES 199',
        priceUsd: '$1.99',
        popular: true,
        note: 'Most popular for regular listeners',
      },
      {
        id: 'listener-superfan',
        name: 'Superfan Pack',
        credits: 999,
        priceKes: 'KES 999',
        priceUsd: '$9.99',
        note: 'High-volume ad-free listening & tipping',
      },
    ],
  },
  tipping: {
    heading: 'Love the music? Let the artist know.',
    subtext:
      'Great music deserves recognition. Send a tip to the creators behind the songs you enjoy and help independent talent keep creating.',
    splitBadge: '95% goes directly to the creator · 5% platform fee',
    denominations: ['50', '100', '200', '1,000', 'Custom'],
    steps: [
      { step: '1', title: 'Find an artist', desc: 'Discover creators while streaming or browsing profiles.' },
      { step: '2', title: 'Choose how much you want to tip', desc: 'Pick 50, 100, 200, 1,000, or a custom credit amount.' },
      { step: '3', title: 'Confirm your tip', desc: 'Send straight from your TuneStream Credits balance.' },
      { step: '4', title: 'See the successful contribution', desc: '95% reaches the creator; 5% supports the platform.' },
    ],
  },
  faqs: [
    {
      q: 'Do I have to pay to join TuneStream?',
      a: 'No. Creating an account is free. You can listen to music with advertisements without purchasing credits.',
    },
    {
      q: 'Can I listen without advertisements?',
      a: 'Yes. Load TuneStream Credits to access ad-free listening.',
    },
    {
      q: 'Do I need credits to listen to music?',
      a: 'No. You can enjoy the free ad-supported listening experience without purchasing credits.',
    },
    {
      q: 'What are TuneStream Credits?',
      a: 'They are prepaid credits used for ad-free listening (deducted per track/stream, or at set download and rental rates) and tipping creators—all from one shared balance.',
    },
    {
      q: 'Can I use my credits to support artists?',
      a: 'Yes. You can use your available credits to send tips (50, 100, 200, 1,000, or custom credits) to creators. 95% goes directly to the creator and 5% covers the platform fee.',
    },
    {
      q: 'Do credits expire?',
      a: 'No. Unused TuneStream Credits never expire.',
    },
    {
      q: 'How do I pay for credits?',
      a: 'You can pay using M-Pesa or major debit/credit cards via Stripe.',
    },
    {
      q: 'Can I use TuneStream on my phone?',
      a: 'Yes! You can stream right from your mobile browser today. Native iOS and Android apps are Coming Soon — join our waitlist below to get notified at launch.',
      hasWaitlistCta: true,
    },
  ],
  finalCta: {
    heading: 'Ready to discover something new?',
    button: 'CREATE YOUR FREE ACCOUNT',
  },
};
