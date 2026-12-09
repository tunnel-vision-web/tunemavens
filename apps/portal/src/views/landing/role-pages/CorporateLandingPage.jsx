import React from 'react'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/header_vc_corporate.png'

export default function CorporateLandingPage({ switcher }) {
  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="corporate"
      roleLabel="Brands"
      bgImage={bgImage}
      headline="Sponsor music and reach listeners in audio."
      subheadline="Run audio sponsorships across podcasts, DJ sets, and curated playlists—with clear reach and spend reporting."
      accent="#ef4444"
      benefits={[
        {
          title: 'Sponsor artists, shows, and playlists',
          desc: 'Back creators and podcasters whose listeners match your audience.',
        },
        {
          title: 'Native audio placements',
          desc: 'Run host-read podcast spots and pre-roll audio ads without banner clutter.',
        },
        {
          title: 'Clear campaign reporting',
          desc: 'Track impressions, listener regions, and budget pacing from one dashboard.',
        },
      ]}
      steps={[
        {
          title: 'Create your brand account',
          desc: 'Sign up with your name, email, and password.',
        },
        {
          title: 'Set your campaign and budget',
          desc: 'Choose your target audience and budget level in your dashboard checklist.',
        },
        {
          title: 'Launch and measure',
          desc: 'Approve placements and monitor campaign results in real time.',
        },
      ]}
      priceLine="Free to join · Campaign credits start from 500 credits ($5.00)"
      ctaLabel="Join as a brand"
      ctaTo="/register?role=corporate"
    />
  )
}
