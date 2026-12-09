import React from 'react'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/label_header_hero.jpg'

export default function LabelLandingPage({ switcher }) {
  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="label"
      roleLabel="Labels"
      bgImage={bgImage}
      headline="Manage your artists and catalog in one place."
      subheadline="Import your roster, set default royalty splits, and track releases and payouts across every artist."
      accent="#a855f7"
      benefits={[
        {
          title: 'One catalog for your whole roster',
          desc: 'Organize tracks, stems, and release dates across all your signed artists.',
        },
        {
          title: 'Automatic payouts to everyone who owns the song',
          desc: 'Track recoupment and send each artist and producer their exact share automatically.',
        },
        {
          title: 'Pitch for sync and DJ pools',
          desc: 'Make your catalog searchable by mood, genre, and tempo for licensing and club play.',
        },
      ]}
      steps={[
        {
          title: 'Create your label account',
          desc: 'Sign up with your name, email, and password.',
        },
        {
          title: 'Add your company and roster',
          desc: 'Complete your label profile, artist roster, and default splits in your dashboard.',
        },
        {
          title: 'Release and track earnings',
          desc: 'Publish tracks, approve sync requests, and monitor payouts in real time.',
        },
      ]}
      priceLine="Free to join · Credit packs from 500 credits ($5.00) for catalog tools"
      ctaLabel="Join as a label"
      ctaTo="/register?role=label"
    />
  )
}
