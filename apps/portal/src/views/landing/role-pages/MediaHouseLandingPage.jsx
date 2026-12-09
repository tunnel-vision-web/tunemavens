import React from 'react'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/header_apps.png'
import bgImageWestern from '../../../assets/images/header_apps_western.png'

export default function MediaHouseLandingPage({ switcher }) {
  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="media-house"
      roleLabel="Media Houses"
      bgImage={bgImage}
      bgImageWestern={bgImageWestern}
      headline="Get cleared music for your broadcasts."
      subheadline="Access broadcast-ready playlists, manage compliance logs, and schedule music across TV, radio, and digital channels."
      accent="#0ea5e9"
      benefits={[
        {
          title: 'Broadcast-cleared catalog',
          desc: 'Schedule music with verified clearances and automatic cue sheet reporting.',
        },
        {
          title: 'Search by mood, genre, and tempo',
          desc: 'Build station rotations and show beds quickly from organized playlists.',
        },
        {
          title: 'Simple compliance tracking',
          desc: 'Export play logs and rights documentation for your broadcast team.',
        },
      ]}
      steps={[
        {
          title: 'Create your media house account',
          desc: 'Sign up with your name, email, and password.',
        },
        {
          title: 'Add your station or network',
          desc: 'Complete your broadcaster details and playlist compliance settings in your dashboard.',
        },
        {
          title: 'Schedule and broadcast',
          desc: 'Pull cleared music queues and track usage automatically.',
        },
      ]}
      priceLine="Free to join · Broadcast catalog access and tools priced in credits from 500 credits ($5.00)"
      ctaLabel="Join as a media house"
      ctaTo="/register?role=media-house"
    />
  )
}
