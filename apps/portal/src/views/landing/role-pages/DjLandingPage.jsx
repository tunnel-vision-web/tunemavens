import React from 'react'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/dj_hero_1.png'

export default function DjLandingPage({ switcher }) {
  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="dj"
      roleLabel="DJs"
      bgImage={bgImage}
      headline="Get music for your sets with clearances sorted."
      subheadline="Download high-quality tracks and stems from the DJ pool with rights cleared for live shows and mixes."
      accent="#14b8a6"
      benefits={[
        {
          title: 'High-quality audio and stems',
          desc: 'Grab lossless WAVs, clean edits, and stems ready for club and radio sets.',
        },
        {
          title: 'Clearances handled upfront',
          desc: 'Play and record sets knowing track permissions are already documented.',
        },
        {
          title: 'Search by mood, genre, and tempo',
          desc: 'Find the right BPM and vibe for your next set in seconds.',
        },
      ]}
      steps={[
        {
          title: 'Create your DJ account',
          desc: 'Sign up with your name, email, and password.',
        },
        {
          title: 'Set up your DJ profile',
          desc: 'Pick your genres and music pool preferences from your dashboard checklist.',
        },
        {
          title: 'Download and play',
          desc: 'Pull tracks for your sets and log plays automatically.',
        },
      ]}
      priceLine="Free to join · Pool downloads and tools use credits starting from 250 credits ($2.50)"
      ctaLabel="Join as a DJ"
      ctaTo="/register?role=dj"
    />
  )
}
