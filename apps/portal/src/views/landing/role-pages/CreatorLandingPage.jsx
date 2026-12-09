import React from 'react'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/hero_music_1.png'
import bgImageWestern from '../../../assets/images/hero_music_1_western.png'

export default function CreatorLandingPage({ switcher }) {
  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="creator"
      roleLabel="Artists & Producers"
      bgImage={bgImage}
      bgImageWestern={bgImageWestern}
      headline="Upload your music and get paid, with splits sorted."
      subheadline="Release tracks, collect tips from listeners, and split payouts automatically with everyone who worked on the song."
      accent="#00f0ff"
      benefits={[
        {
          title: 'Automatic payouts to everyone who owns the song',
          desc: 'Set percentage splits once and every collaborator gets paid when money comes in.',
        },
        {
          title: 'Direct tips from listeners',
          desc: 'Fans can tip you directly while streaming your music, with payouts to mobile money or bank.',
        },
        {
          title: 'Ready for film, TV, and DJ sets',
          desc: 'Tag your tracks by mood, genre, and tempo so supervisors and DJs can find and license them.',
        },
      ]}
      steps={[
        {
          title: 'Create your account',
          desc: 'Sign up with your name, email, and password in under a minute.',
        },
        {
          title: 'Upload your tracks',
          desc: 'Add audio files, cover art, and collaborator split percentages from your dashboard.',
        },
        {
          title: 'Share and get paid',
          desc: 'Publish to listeners, pitch for sync requests, and withdraw earnings when ready.',
        },
      ]}
      priceLine="Free to join · Includes 50 starter credits (top up from 250 credits / $2.50 when you need tools)"
      ctaLabel="Join as an artist"
      ctaTo="/register?role=creator"
    />
  )
}
