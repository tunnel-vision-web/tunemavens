import React from 'react'
import OneScreenPersonaPage from './OneScreenPersonaPage.jsx'
import bgImage from '../../../assets/images/sync_header.png'

export default function SupervisorLandingPage({ switcher }) {
  return (
    <OneScreenPersonaPage
      switcher={switcher}
      roleKey="supervisor"
      roleLabel="Music Supervisors"
      bgImage={bgImage}
      headline="Post a music request and get tracks to license."
      subheadline="Find music you can license in days for film, TV, games, and trailers—without chasing down rights holders."
      accent="#f59e0b"
      benefits={[
        {
          title: 'Music you can license in days',
          desc: 'Every track in the catalog has verified rights and split sheets ready for fast clearance.',
        },
        {
          title: 'Search by mood, genre, and tempo',
          desc: 'Filter tracks by scene energy, instruments, BPM, and vocal style in seconds.',
        },
        {
          title: 'Direct quotes and one-click stems',
          desc: 'Post a project request and receive matched submissions with clean and instrumental versions.',
        },
      ]}
      steps={[
        {
          title: 'Create your supervisor account',
          desc: 'Sign up with your name, email, and password.',
        },
        {
          title: 'Post a request or search',
          desc: 'Describe your scene or filter the catalog by mood, genre, and tempo.',
        },
        {
          title: 'Clear and download',
          desc: 'Approve your license terms and download master and stem files immediately.',
        },
      ]}
      priceLine="Free to search and post requests · Licensing and stems priced in credits from 500 credits ($5.00)"
      ctaLabel="Join as a supervisor"
      ctaTo="/register?role=supervisor"
    />
  )
}
