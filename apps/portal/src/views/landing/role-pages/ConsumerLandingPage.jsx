import React from 'react'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/tunestream_header.png'

export default function ConsumerLandingPage({ switcher }) {
  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="consumer"
      roleLabel="Listeners"
      bgImage={bgImage}
      headline="Stream music and tip the artists you love."
      subheadline="Listen to independent music and podcasts, save tracks offline, and send direct tips to support creators."
      accent="#10b981"
      benefits={[
        {
          title: 'Stream music and podcasts',
          desc: 'Discover new artists, DJ mixes, and shows in high-quality audio.',
        },
        {
          title: 'Tip artists directly',
          desc: 'Send tips to your favorite creators right from the player, with 95% going to the artist.',
        },
        {
          title: 'Listen offline anywhere',
          desc: 'Save playlists and episodes to your device for uninterrupted playback.',
        },
      ]}
      steps={[
        {
          title: 'Create your free account',
          desc: 'Sign up with your name, email, and password.',
        },
        {
          title: 'Pick your favorite genres',
          desc: 'Personalize your feed and follow artists from your dashboard checklist.',
        },
        {
          title: 'Press play',
          desc: 'Stream on web or mobile and support the artists you love.',
        },
      ]}
      priceLine="Free to listen · Optional credits from 100 credits ($1.00) for tipping and offline perks"
      ctaLabel="Join free"
      ctaTo="/register?role=consumer"
    />
  )
}
