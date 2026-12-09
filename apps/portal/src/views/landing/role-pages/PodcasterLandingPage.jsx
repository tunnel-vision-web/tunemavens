import React from 'react'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/podcaster_hero_1.png'

export default function PodcasterLandingPage({ switcher }) {
  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="podcaster"
      roleLabel="Podcasters"
      bgImage={bgImage}
      headline="Publish your show and find sponsors."
      subheadline="Host your podcast episodes, share your media kit with brands, and split earnings with your co-hosts and editors."
      accent="#00f2fe"
      benefits={[
        {
          title: 'Simple episode hosting',
          desc: 'Upload episodes with cover art and show notes, and distribute your feed everywhere.',
        },
        {
          title: 'Match with audio sponsors',
          desc: 'Share verified download stats with brands looking to sponsor shows.',
        },
        {
          title: 'Automatic payouts to your team',
          desc: 'Split sponsor revenue and listener tips automatically with co-hosts and editors.',
        },
      ]}
      steps={[
        {
          title: 'Create your account',
          desc: 'Sign up with your name, email, and password.',
        },
        {
          title: 'Publish your first episode',
          desc: 'Upload your audio and set up your show profile from your dashboard.',
        },
        {
          title: 'Connect with sponsors',
          desc: 'Enable listener tipping and accept sponsor placements as your audience grows.',
        },
      ]}
      priceLine="Free starter hosting · Includes 50 starter credits (top up from 250 credits / $2.50)"
      ctaLabel="Start your show"
      ctaTo="/register?role=podcaster"
    />
  )
}
