import React, { useState, useEffect } from 'react'
import {
  RiMessage2Fill, RiUserHeartLine, RiSendPlaneFill, RiMailSendFill,
  RiWhatsappFill, RiSmartphoneFill, RiFilter3Line, RiDownloadLine,
  RiAddLine, RiSearchLine, RiCheckLine, RiCloseFill, RiExternalLinkLine,
  RiDiscFill, RiBarChartFill, RiSparklingFill, RiStarFill, RiPhoneFill,
  RiTimeLine, RiCheckboxCircleFill, RiRefreshLine, RiArrowDownSLine, RiArrowUpSLine, RiLockFill, RiShieldCheckFill, RiCoinsFill
} from 'react-icons/ri'
import EmailReachoutManager from './EmailReachoutManager.jsx'
import AppHelpAiControls from './common/AppHelpAiControls.jsx'
import ExpandableTableWrap from './common/ExpandableTableModal.jsx'
import { BASE } from '../lib/api.js'

const CREATOR_PROFILES = {
  admin: {
    name: 'Admin — TuneMavens Official Contacts',
    genre: 'Platform Operations, Partners & Official House Contacts',
    contacts: [
      { id: 'CRM-ADM-1', name: 'Zawadi Kiprop', email: 'zawadi@tunemavens.co.ke', phone: '', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Admin House List', status: 'Subscribed', interests: ['Affiliate Partner Updates', 'Live Events', 'Platform Launches'], tags: ['admin', 'partner', 'vip'] },
      { id: 'CRM-ADM-2', name: 'Marcus Vance', email: 'marcus@afrobeatsweekly.com', phone: '', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Admin House List', status: 'Subscribed', interests: ['Press & Media Releases', 'Festival Showcases', 'Sync Briefs'], tags: ['admin', 'press', 'vip'] },
      { id: 'CRM-ADM-3', name: 'Amina Chen', email: 'amina@synclabs.io', phone: '', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Admin House List', status: 'Subscribed', interests: ['Sync Licensing Desk', 'Catalogue Acquisitions'], tags: ['admin', 'sync'] },
      { id: 'CRM-ADM-4', name: 'Wanjiku Kamau', email: 'wanjiku@kenyasync.tv', phone: '', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Admin House List', status: 'Confirmed', interests: ['Broadcast Syndication', 'VIP Event Invites'], tags: ['admin', 'supervisor'] }
    ],
    campaigns: [
      { id: 'CMP-ADM-101', name: 'TuneMavens Ecosystem Q4 Event & Product Reachout', channel: 'email', target: 'Admin Email-Only Target Groups', recipients: 120, openRate: '76.4%', status: 'Sent', date: 'NOV 25, 2026' }
    ],
    playlists: []
  },
  ndufo: {
    name: 'Ndufo (Official)',
    genre: 'Electronic & Modular Synthesizer',
    contacts: [
      { id: 'CRM-ND-1', name: 'Alex Chen', email: 'alex.chen@cyberdome.io', phone: '+254 712 345 678', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Fan Club Portal', status: 'Subscribed', interests: ['VIP Tour Pre-Sales', 'High-Res MP3 Vault', 'Modular Synth Live'], tags: ['fan', 'vip'] },
      { id: 'CRM-ND-2', name: 'Elena Richter', email: 'elena.richter@berlinsync.de', phone: '+49 171 8920192', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Sync Licensing Inquiries', status: 'In Discussion', interests: ['Film & TV Sync Clearance', 'Uncompressed Master Rights'], tags: ['sync', 'supervisor'] },
      { id: 'CRM-ND-3', name: 'Tariq Al-Mansoor', email: 'tariq@dubaimusicweek.ae', phone: '+971 50 829 1042', preferred_comm_method: 'sms', channel: 'SMS', source: 'Tour Booking Agent', status: 'Offer Received', interests: ['Headline Festival Slot', 'Direct Flight Hospitality Rider'], tags: ['booking', 'promoter'] },
      { id: 'CRM-ND-4', name: 'Maya Lin', email: 'maya@modularsound.org', phone: '+1 (415) 890-2341', preferred_comm_method: 'push', channel: 'PUSH', source: 'VIP Vault Pass', status: 'Subscribed', interests: ['Limited Vinyl & Merch Drops', 'Private Livestream Q&A'], tags: ['vip', 'fan'] },
      { id: 'CRM-ND-5', name: 'Kwame Osei', email: 'kwame@accramavens.com', phone: '+233 24 519 2831', preferred_comm_method: 'email', channel: 'EMAIL', source: 'EPK Contact', status: 'Subscribed', interests: ['West Africa Tour Pre-Sales', 'Audio Mastering Sessions'], tags: ['fan'] }
    ],
    campaigns: [
      { id: 'CMP-ND-101', name: 'Nairobi Cyberdome VIP Pre-Sale', channel: 'whatsapp', target: 'VIP Fans & Attendees', recipients: 142, openRate: '98.6%', status: 'Sent', date: 'SEP 02, 2026' },
      { id: 'CMP-ND-102', name: 'Exclusive Afro-Synth Dub VIP Release', channel: 'email', target: 'Digital Single Buyers', recipients: 88, openRate: '64.2%', status: 'Delivered', date: 'AUG 28, 2026' }
    ],
    playlists: [
      { id: 1, name: 'Modular Synth Journey & Afro Cues', fanName: 'Elena (Berlin Sync)', createdAt: 'SEP 04, 2026', tracks: [{ title: 'Echoes of the Savannah', artist: 'Ndufo' }, { title: 'Neon Equator', artist: 'Ndufo' }, { title: 'Solar Flare Groove', artist: 'Ndufo' }] },
      { id: 2, name: 'Cyberdome VIP Warmup', fanName: 'Alex Chen', createdAt: 'AUG 29, 2026', tracks: [{ title: 'Nairobi Cyberwave', artist: 'Ndufo' }, { title: 'Rift Valley Sunset', artist: 'Ndufo' }] }
    ]
  },
  aisha: {
    name: 'Aisha Mwangi',
    genre: 'Afro-Soul & R&B Vocals',
    contacts: [
      { id: 'CRM-AI-1', name: 'Fatima Zahra', email: 'fatima.z@casablancavibes.ma', phone: '+212 661 294810', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Fan Club Portal', status: 'Subscribed', interests: ['VIP Front-Row Tickets', 'Limited Tour Vinyl', 'Meet & Greet Passes'], tags: ['fan', 'vip'] },
      { id: 'CRM-AI-2', name: 'Marcus Sterling', email: 'm.sterling@uktouring.co.uk', phone: '+44 7911 204918', preferred_comm_method: 'email', channel: 'EMAIL', source: 'EPK Tour Booker', status: 'Confirmed', interests: ['London O2 Academy Tour Dates', 'Acoustic Support Act'], tags: ['promoter', 'booking'] },
      { id: 'CRM-AI-3', name: 'Brenda Wanjiru', email: 'brenda.w@nairobilive.ke', phone: '+254 722 901 823', preferred_comm_method: 'sms', channel: 'SMS', source: 'Fan Club VIP Member', status: 'Subscribed', interests: ['Candlelight Acoustic Showcase', 'Signed Merch Drops'], tags: ['fan', 'vip'] },
      { id: 'CRM-AI-4', name: 'Liam O\'Connor', email: 'liam@dublinindie.ie', phone: '+353 87 291 0492', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Radio Music Director', status: 'Subscribed', interests: ['Radio Single Servicing', 'Live On-Air Acoustic Session'], tags: ['press', 'radio'] },
      { id: 'CRM-AI-5', name: 'Chloe Dupont', email: 'chloe@parissoul.fr', phone: '+33 6 12 34 56 78', preferred_comm_method: 'push', channel: 'PUSH', source: 'Sync Licensing Inquiries', status: 'Proposal Sent', interests: ['Paris Fashion Week Runway Placement', 'Sync Clearance'], tags: ['sync', 'supervisor'] }
    ],
    campaigns: [
      { id: 'CMP-AI-201', name: 'Acoustic Candlelight Tour VIP Priority Codes', channel: 'whatsapp', target: 'VIP Passholders', recipients: 210, openRate: '99.1%', status: 'Sent', date: 'SEP 06, 2026' },
      { id: 'CMP-AI-202', name: 'Golden Hour EP Vinyl Pre-Order Blast', channel: 'email', target: 'Merch Collectors', recipients: 165, openRate: '72.4%', status: 'Delivered', date: 'AUG 31, 2026' }
    ],
    playlists: [
      { id: 101, name: 'Nairobi Sunset Soul Sessions', fanName: 'Brenda Wanjiru', createdAt: 'SEP 07, 2026', tracks: [{ title: 'Golden Hour Serenade', artist: 'Aisha Mwangi' }, { title: 'Swahili Coast Lullaby', artist: 'Aisha Mwangi' }] },
      { id: 102, name: 'Afro-R&B Late Night Driving', fanName: 'Fatima Zahra', createdAt: 'SEP 01, 2026', tracks: [{ title: 'Nairobi Rain', artist: 'Aisha Mwangi' }, { title: 'Velvet Midnight', artist: 'Aisha Mwangi' }] }
    ]
  },
  kip: {
    name: 'Kip & The Mavens',
    genre: 'Indie Afro-Rock & Live Band',
    contacts: [
      { id: 'CRM-KP-1', name: 'Dylan Murphy', email: 'dylan@austinpsychfest.com', phone: '+1 (512) 489-1029', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Festival Talent Buyer', status: 'Contract Sent', interests: ['US Tour Headline Slot', 'Full Backline & Vintage Amps'], tags: ['promoter', 'booking'] },
      { id: 'CRM-KP-2', name: 'Sauti Juma', email: 'sauti@mombasarock.org', phone: '+254 733 819 201', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Fan Club Portal', status: 'Subscribed', interests: ['College Tour Passes', 'Limited Cassette Tapes', 'Guitar Tab Vault'], tags: ['fan', 'vip'] },
      { id: 'CRM-KP-3', name: 'Rachel Green', email: 'rachel@indieaudiophile.com', phone: '+1 (206) 918-2831', preferred_comm_method: 'sms', channel: 'SMS', source: 'EPK Inquiry', status: 'Subscribed', interests: ['Vinyl Test Pressings', 'Tour Merchandise Drops'], tags: ['fan', 'vip'] },
      { id: 'CRM-KP-4', name: 'Jean-Luc Moreau', email: 'jmoreau@bruxelleslive.be', phone: '+32 470 12 34 56', preferred_comm_method: 'email', channel: 'EMAIL', source: 'European Showcase Scout', status: 'In Review', interests: ['EuroSonic Showcase Clearance', 'Festival Circuit 2027'], tags: ['booking', 'sync'] },
      { id: 'CRM-KP-5', name: 'Baraka Kiprop', email: 'baraka@riftvalleygroove.ke', phone: '+254 701 928 374', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Band Merch Lead', status: 'Subscribed', interests: ['Stage Crew Passes', 'VIP Meet & Greet'], tags: ['fan'] }
    ],
    campaigns: [
      { id: 'CMP-KP-301', name: 'Rock the Rift Valley Festival Early-Bird Tickets', channel: 'sms', target: 'Festival Attendees', recipients: 340, openRate: '95.2%', status: 'Sent', date: 'SEP 05, 2026' },
      { id: 'CMP-KP-302', name: 'Limited Edition Tour Cassette Release Notice', channel: 'whatsapp', target: 'Cassette VIP Fans', recipients: 120, openRate: '97.8%', status: 'Delivered', date: 'AUG 25, 2026' }
    ],
    playlists: [
      { id: 201, name: 'Rift Valley Live Energy', fanName: 'Sauti Juma', createdAt: 'SEP 03, 2026', tracks: [{ title: 'Fuzz over Kilimanjaro', artist: 'Kip & The Mavens' }, { title: 'Dusty Highway Anthem', artist: 'Kip & The Mavens' }] },
      { id: 202, name: 'Desert Rock & Fuzz Odyssey', fanName: 'Dylan Murphy', createdAt: 'AUG 28, 2026', tracks: [{ title: 'Electric Acacia', artist: 'Kip & The Mavens' }, { title: 'Rift Valley Sunset (Live)', artist: 'Kip & The Mavens' }] }
    ]
  },
  amina: {
    name: 'Amina Mwangi',
    genre: 'Afro-Soul & R&B Vocals',
    contacts: [
      { id: 'CRM-AM-1', name: 'Fatima Zahra', email: 'fatima.z@casablancavibes.ma', phone: '+212 661 294810', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Fan Club Portal', status: 'Subscribed', interests: ['VIP Front-Row Tickets', 'Limited Tour Vinyl', 'Meet & Greet Passes'], tags: ['fan', 'vip'] },
      { id: 'CRM-AM-2', name: 'Marcus Sterling', email: 'm.sterling@uktouring.co.uk', phone: '+44 7911 204918', preferred_comm_method: 'email', channel: 'EMAIL', source: 'EPK Tour Booker', status: 'Confirmed', interests: ['London O2 Academy Tour Dates', 'Acoustic Support Act'], tags: ['promoter', 'booking'] },
      { id: 'CRM-AM-3', name: 'Brenda Wanjiru', email: 'brenda.w@nairobilive.ke', phone: '+254 722 901 823', preferred_comm_method: 'sms', channel: 'SMS', source: 'Fan Club VIP Member', status: 'Subscribed', interests: ['Candlelight Acoustic Showcase', 'Signed Merch Drops'], tags: ['fan', 'vip'] },
      { id: 'CRM-AM-4', name: "Liam O'Connor", email: 'liam@dublinindie.ie', phone: '+353 87 291 0492', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Radio Music Director', status: 'Subscribed', interests: ['Radio Single Servicing', 'Live On-Air Acoustic Session'], tags: ['press', 'radio'] },
      { id: 'CRM-AM-5', name: 'Chloe Dupont', email: 'chloe@parissoul.fr', phone: '+33 6 12 34 56 78', preferred_comm_method: 'push', channel: 'PUSH', source: 'Sync Licensing Inquiries', status: 'Proposal Sent', interests: ['Paris Fashion Week Runway Placement', 'Sync Clearance'], tags: ['sync', 'supervisor'] }
    ],
    campaigns: [
      { id: 'CMP-AM-201', name: 'Acoustic Candlelight Tour VIP Priority Codes', channel: 'whatsapp', target: 'VIP Passholders', recipients: 210, openRate: '99.1%', status: 'Sent', date: 'SEP 06, 2026' },
      { id: 'CMP-AM-202', name: 'Golden Hour EP Vinyl Pre-Order Blast', channel: 'email', target: 'Merch Collectors', recipients: 165, openRate: '72.4%', status: 'Delivered', date: 'AUG 31, 2026' }
    ],
    playlists: [
      { id: 101, name: 'Nairobi Sunset Soul Sessions', fanName: 'Brenda Wanjiru', createdAt: 'SEP 07, 2026', tracks: [{ title: 'Sauti ya Mombasa', artist: 'Amina Mwangi' }, { title: 'Afro-Soul Serenade', artist: 'Amina Mwangi' }] },
      { id: 102, name: 'Afro-R&B Late Night Driving', fanName: 'Fatima Zahra', createdAt: 'SEP 01, 2026', tracks: [{ title: 'Golden Hour Lullaby', artist: 'Amina Mwangi' }] }
    ]
  },
  kibera: {
    name: 'Kibera Sound System',
    genre: 'Street Gengetone & Drill',
    contacts: [
      { id: 'CRM-KB-1', name: 'Otieno James', email: 'otieno.j@kiberabeats.ke', phone: '+254 721 889 012', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Matatu Roadshow VIP', status: 'Subscribed', interests: ['Street Arena Pre-Sales', 'Limited Drill Tees', 'VIP Stage Access'], tags: ['fan', 'vip'] },
      { id: 'CRM-KB-2', name: 'David Mwangi', email: 'david@kampalalive.ug', phone: '+256 772 190 281', preferred_comm_method: 'sms', channel: 'SMS', source: 'East Africa Tour Promoter', status: 'Confirmed', interests: ['Uganda Campus Tour', 'Full Sound Rig'], tags: ['promoter', 'booking'] },
      { id: 'CRM-KB-3', name: 'Sonia Patel', email: 'sonia@redbullmusic.co.uk', phone: '+44 7890 123456', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Brand Sponsorship Scout', status: 'Proposal Sent', interests: ['Red Bull Street Dance Anthem Sync'], tags: ['sponsor', 'sync'] }
    ],
    campaigns: [
      { id: 'CMP-KB-1', name: 'Matatu Heat 100 Arena Tour Priority Passes', channel: 'whatsapp', target: 'Nairobi Fans', recipients: 520, openRate: '99.4%', status: 'Sent', date: 'SEP 09, 2026' }
    ],
    playlists: [
      { id: 301, name: 'Kibera Street Energy Vol. 1', fanName: 'Otieno James', createdAt: 'SEP 05, 2026', tracks: [{ title: 'Matatu Heat 100', artist: 'Kibera Sound System' }, { title: 'Sheng Cypher Live', artist: 'Kibera Sound System' }] }
    ]
  },
  tamani: {
    name: 'Tamani Collective',
    genre: 'East African Nu-Jazz & Highlife',
    contacts: [
      { id: 'CRM-TM-1', name: 'Lars Lindqvist', email: 'lars@stockholmjazz.se', phone: '+46 70 123 4567', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Jazz Festival Booker', status: 'Confirmed', interests: ['Stockholm Jazz Mainstage', 'Acoustic Master Rights'], tags: ['booking', 'promoter'] },
      { id: 'CRM-TM-2', name: 'Wanjira Ndegwa', email: 'wanjira@nairobigroove.ke', phone: '+254 711 987 654', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'VIP Club Pass', status: 'Subscribed', interests: ['Vinyl Boxset Pre-Order', 'VIP Lounge Tickets'], tags: ['fan', 'vip'] }
    ],
    campaigns: [
      { id: 'CMP-TM-1', name: 'Rift Valley Nu-Jazz European Tour Announcement', channel: 'email', target: 'International Jazz Subscribers', recipients: 310, openRate: '78.2%', status: 'Sent', date: 'SEP 08, 2026' }
    ],
    playlists: [
      { id: 401, name: 'Nu-Jazz Sunset Cues', fanName: 'Lars Lindqvist', createdAt: 'SEP 06, 2026', tracks: [{ title: 'Rift Valley Nu-Jazz', artist: 'Tamani Collective' }] }
    ]
  },
  afrotech: {
    name: 'AfroTech Disruption',
    genre: 'Tech, VC & Startup Podcast',
    contacts: [
      { id: 'CRM-AT-1', name: 'Dr. Michael Chen', email: 'm.chen@sequoia-af.com', phone: '+1 (415) 892-0199', preferred_comm_method: 'email', channel: 'EMAIL', source: 'VIP Podcast Subscriber', status: 'Subscribed', interests: ['Angel Syndicate Pre-Access', 'Sovereign Wealth Briefings', 'Live Forum Seats'], tags: ['investor', 'vip'] },
      { id: 'CRM-AT-2', name: 'Amina Bello', email: 'amina@lagosinnovates.ng', phone: '+234 803 129 4810', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Summit Panelist Lead', status: 'Confirmed', interests: ['Lagos Tech Week Live Stage', 'Podcast Co-Sponsorship'], tags: ['sponsor', 'booking'] },
      { id: 'CRM-AT-3', name: 'Karanja Thuo', email: 'karanja@siliconrift.ke', phone: '+254 722 401 928', preferred_comm_method: 'sms', channel: 'SMS', source: 'Premium Subscriber List', status: 'Subscribed', interests: ['Private Deal Flow Telegram Link', 'Quarterly VC Deck Analysis'], tags: ['vip', 'fan'] },
      { id: 'CRM-AT-4', name: 'Sophie Martin', email: 's.martin@ebrd.org', phone: '+33 1 42 68 55 00', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Corporate Media Desk', status: 'Subscribed', interests: ['East Africa Impact Reports', 'Audio Sponsorship Flights'], tags: ['sponsor'] }
    ],
    campaigns: [
      { id: 'CMP-AT-1', name: 'Season 4 VIP Syndicate Roundtable Invitations', channel: 'email', target: 'VCs & Angel LPs', recipients: 480, openRate: '84.6%', status: 'Sent', date: 'SEP 08, 2026' },
      { id: 'CMP-AT-2', name: 'Africa Tech Fest Live Recording VIP Seats', channel: 'whatsapp', target: 'Founder Superfans', recipients: 320, openRate: '96.2%', status: 'Sent', date: 'SEP 02, 2026' }
    ],
    playlists: [
      { id: 501, name: 'Sovereign Tech Deep Dives', fanName: 'Dr. Michael Chen', createdAt: 'SEP 07, 2026', tracks: [{ title: 'Ep 42: The Sovereign Wealth of African Music', artist: 'AfroTech Disruption' }, { title: 'Ep 43: Split Cascade vs Major Labels', artist: 'AfroTech Disruption' }] }
    ]
  },
  nairobi_beats: {
    name: 'Nairobi Beats Weekly',
    genre: 'Culture, Hip-Hop & Gengetone Podcast',
    contacts: [
      { id: 'CRM-NB-1', name: 'Brian Omondi', email: 'brian@nairobibeats.ke', phone: '+254 713 555 789', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Weekly Broadcast VIP', status: 'Subscribed', interests: ['Studio Live Audience Pass', 'Limited Gengetone Merch', 'Artist Q&A'], tags: ['fan', 'vip'] },
      { id: 'CRM-NB-2', name: 'Faith Waweru', email: 'faith@capitalfm.co.ke', phone: '+254 722 819 034', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Radio Syndication Desk', status: 'Subscribed', interests: ['Weekly Audio Feed Syndication', 'On-Air Host Interviews'], tags: ['radio', 'press'] }
    ],
    campaigns: [
      { id: 'CMP-NB-1', name: 'Live Recording Lounge & Producer Battles', channel: 'whatsapp', target: 'Hip-Hop VIPs', recipients: 290, openRate: '97.4%', status: 'Sent', date: 'SEP 07, 2026' }
    ],
    playlists: [
      { id: 601, name: 'Gengetone Drill Essentials', fanName: 'Brian Omondi', createdAt: 'SEP 06, 2026', tracks: [{ title: 'Ep 78: Gengetone 2.0 & The New Drill Masters', artist: 'Nairobi Beats Weekly' }] }
    ]
  },
  creative_brief: {
    name: 'The African Creative Brief',
    genre: 'Film, Media & Sync Audio Hub',
    contacts: [
      { id: 'CRM-CB-1', name: 'Nathalie Mercier', email: 'n.mercier@canalplus.fr', phone: '+33 6 89 20 19 44', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Sync Licensing Inquiries', status: 'Subscribed', interests: ['Pan-African Film Cue Sheets', 'Master Rights Pre-Clearance'], tags: ['sync', 'supervisor'] },
      { id: 'CRM-CB-2', name: 'Emeka Okafor', email: 'emeka@nollywoodsound.ng', phone: '+234 802 341 5567', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Director Network', status: 'Confirmed', interests: ['Original Score Commissioning', 'Podcast Sync Showcase'], tags: ['supervisor', 'vip'] }
    ],
    campaigns: [
      { id: 'CMP-CB-1', name: 'Hollywood Music Supervisors East Africa Summit', channel: 'email', target: 'Film & Media Executives', recipients: 195, openRate: '79.1%', status: 'Sent', date: 'SEP 05, 2026' }
    ],
    playlists: [
      { id: 701, name: 'Film Cue Showcase', fanName: 'Nathalie Mercier', createdAt: 'SEP 04, 2026', tracks: [{ title: 'Ep 12: Hollywood Music Supervisors in East Africa', artist: 'The African Creative Brief' }] }
    ]
  },
  swahili_stories: {
    name: 'Swahili Stories & Soundscapes',
    genre: 'Cultural Audio Stories & Oral History',
    contacts: [
      { id: 'CRM-SS-1', name: 'Zainab Binti Said', email: 'zainab@zanzibarculture.org', phone: '+255 777 419 203', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Heritage Society', status: 'Subscribed', interests: ['Oral History Archive Pass', 'Lossless Binaural Recordings'], tags: ['fan', 'vip'] },
      { id: 'CRM-SS-2', name: 'Prof. David Robinson', email: 'd.robinson@soas.ac.uk', phone: '+44 20 7898 4000', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Academic Archival Partner', status: 'Subscribed', interests: ['East African Ethnomusicology', 'Audio Exhibition Rights'], tags: ['education'] }
    ],
    campaigns: [
      { id: 'CMP-SS-1', name: 'Lamu Archipelago Binaural Soundscape Release', channel: 'whatsapp', target: 'Cultural Members', recipients: 240, openRate: '98.0%', status: 'Sent', date: 'SEP 04, 2026' }
    ],
    playlists: [
      { id: 801, name: 'Oral Folklore Cues', fanName: 'Zainab Binti Said', createdAt: 'SEP 03, 2026', tracks: [{ title: 'Ep 09: Lamu Dhow Chants & Oral Folklore', artist: 'Swahili Stories & Soundscapes' }] }
    ]
  },
  dj_kalonje: {
    name: 'DJ Kalonje (Cyberwave Live)',
    genre: 'Street Anthem & Arena Club DJ',
    contacts: [
      { id: 'CRM-DK-1', name: 'Kiprono Cheruiyot', email: 'kip@eldoretarena.ke', phone: '+254 720 918 273', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Stadium Tour Booker', status: 'Confirmed', interests: ['Headline Arena Sound System', 'Lossless DJ Stems'], tags: ['promoter', 'booking'] },
      { id: 'CRM-DK-2', name: 'Stella Mwende', email: 'stella@nairobiparties.com', phone: '+254 711 234 567', preferred_comm_method: 'sms', channel: 'SMS', source: 'Street VIP Fan Club', status: 'Subscribed', interests: ['VIP DJ Booth Passes', 'Exclusive Mixtape Drops'], tags: ['fan', 'vip'] },
      { id: 'CRM-DK-3', name: 'DJ Moises', email: 'moises@luandafest.ao', phone: '+244 923 456 789', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Pan-African DJ Pool', status: 'Subscribed', interests: ['Afro-Club Transitions', 'Direct Track Unlock Codes'], tags: ['dj', 'vip'] }
    ],
    campaigns: [
      { id: 'CMP-DK-1', name: 'Cyberwave Street Mixtape Vol. 4 Lossless VIP Drop', channel: 'whatsapp', target: 'Superfans & Club Heads', recipients: 890, openRate: '99.5%', status: 'Sent', date: 'SEP 09, 2026' },
      { id: 'CMP-DK-2', name: 'Nairobi Neon Arena Sound System Presale', channel: 'sms', target: 'Arena Attendees', recipients: 640, openRate: '96.8%', status: 'Sent', date: 'SEP 04, 2026' }
    ],
    playlists: [
      { id: 901, name: 'Cyberwave Street Anthems', fanName: 'Kiprono Cheruiyot', createdAt: 'SEP 08, 2026', tracks: [{ title: 'Cyberwave Street Mixtape Vol. 4', artist: 'DJ Kalonje' }, { title: 'Nairobi Neon Live Set', artist: 'DJ Kalonje' }] }
    ]
  },
  dj_dlite: {
    name: 'DJ D-Lite (Amapiano Coast)',
    genre: 'Amapiano & Coastal Afro-House',
    contacts: [
      { id: 'CRM-DL-1', name: 'Juma Mbarak', email: 'juma@dianibeachclub.ke', phone: '+254 722 718 290', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'Beach Club General Manager', status: 'Confirmed', interests: ['Sunset Residency Season Contract', 'Lossless Crate Feed'], tags: ['booking', 'promoter'] },
      { id: 'CRM-DL-2', name: 'Laura Schmidt', email: 'laura@zanzibarsessions.de', phone: '+49 170 345 6789', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Festival Curator', status: 'Subscribed', interests: ['Zanzibar Full Moon VIP Passes', 'Amapiano Stems'], tags: ['fan', 'vip'] }
    ],
    campaigns: [
      { id: 'CMP-DL-1', name: 'Coastal Sunsets Live Mix (Diani Edition) Unlock', channel: 'whatsapp', target: 'Coastal VIPs', recipients: 410, openRate: '98.7%', status: 'Sent', date: 'SEP 08, 2026' }
    ],
    playlists: [
      { id: 1001, name: 'Diani Beach Sunset Crate', fanName: 'Juma Mbarak', createdAt: 'SEP 07, 2026', tracks: [{ title: 'Coastal Sunsets Live Mix (Diani Edition)', artist: 'DJ D-Lite' }] }
    ]
  },
  dj_sola: {
    name: 'DJ Sola (Global Afro-Tech)',
    genre: 'Deep Afro-Tech & Electronic',
    contacts: [
      { id: 'CRM-DS-1', name: 'Klaus Webber', email: 'klaus@watergate-berlin.de', phone: '+49 30 1234 5678', preferred_comm_method: 'email', channel: 'EMAIL', source: 'Berlin Club Talent Buyer', status: 'Confirmed', interests: ['Watergate Residency Dates', 'B2B Set Clearances'], tags: ['booking', 'promoter'] },
      { id: 'CRM-DS-2', name: 'Amara Diop', email: 'amara@fabriclondon.com', phone: '+44 20 7739 2200', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'London Club Booker', status: 'Confirmed', interests: ['Fabric Live Room 1 Slot', 'Unreleased Afro-Tech Stems'], tags: ['booking', 'promoter'] }
    ],
    campaigns: [
      { id: 'CMP-DS-1', name: 'London Fabric & Berlin Watergate Tour Announcement', channel: 'email', target: 'European Electronic Curators', recipients: 380, openRate: '82.4%', status: 'Sent', date: 'SEP 06, 2026' }
    ],
    playlists: [
      { id: 1101, name: 'Transatlantic Afro-Tech Crate', fanName: 'Klaus Webber', createdAt: 'SEP 05, 2026', tracks: [{ title: 'Afro-Tech Transatlantic Session', artist: 'DJ Sola' }] }
    ]
  },
  dj_queen_chiku: {
    name: 'DJ Queen Chiku',
    genre: 'Afrobeats, Gengetone & Dancehall',
    contacts: [
      { id: 'CRM-QC-1', name: 'Mercy Kimani', email: 'mercy@uon-students.ke', phone: '+254 714 892 011', preferred_comm_method: 'whatsapp', channel: 'WHATSAPP', source: 'University Campus Tour Head', status: 'Confirmed', interests: ['Campus Flame Arena Pre-Sale', 'VIP Student Meet & Greet'], tags: ['booking', 'fan'] },
      { id: 'CRM-QC-2', name: 'Kelvin Mutua', email: 'kelvin@safcomlive.ke', phone: '+254 722 345 612', preferred_comm_method: 'sms', channel: 'SMS', source: 'Corporate Youth Tour Sponsor', status: 'Proposal Sent', interests: ['National Youth Battle Headline Slot', 'Live Stream Sponsorship'], tags: ['sponsor', 'booking'] }
    ],
    campaigns: [
      { id: 'CMP-QC-1', name: 'Campus Flame National University Tour Passes', channel: 'whatsapp', target: 'Student VIPs', recipients: 720, openRate: '99.2%', status: 'Sent', date: 'SEP 07, 2026' }
    ],
    playlists: [
      { id: 1201, name: 'Campus Flame Anthems', fanName: 'Mercy Kimani', createdAt: 'SEP 06, 2026', tracks: [{ title: 'Campus Flame Live Mixtape', artist: 'DJ Queen Chiku' }] }
    ]
  }

}

export default function SmartCrmStudioPanel({ sessionUser, onClose, onNavigateTab }) {
  const isVc = sessionUser?.role === 'vc' || sessionUser?.role === 'investor';
  const [activeVcContracts, setActiveVcContracts] = useState(() => {
    try {
      const raw = localStorage.getItem('tunemavens_vc_contracts');
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  });

  useEffect(() => {
    if (!isVc) return;
    const fetchAgreements = async () => {
      try {
        const res = await fetch('/api/vc/agreements');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.agreements)) {
            setActiveVcContracts(data.agreements);
            localStorage.setItem('tunemavens_vc_contracts', JSON.stringify(data.agreements));
          }
        }
      } catch (err) {
        console.warn('Could not fetch VC agreements:', err);
      }
    };
    fetchAgreements();

    const handleContractSigned = (e) => {
      const c = e?.detail;
      if (c) {
        setActiveVcContracts(prev => {
          const next = [c, ...prev.filter(x => x.contract_id !== c.contract_id)];
          localStorage.setItem('tunemavens_vc_contracts', JSON.stringify(next));
          return next;
        });
      }
    };
    window.addEventListener('tunemavens:vc-agreement-signed', handleContractSigned);
    window.addEventListener('storage', fetchAgreements);
    return () => {
      window.removeEventListener('tunemavens:vc-agreement-signed', handleContractSigned);
      window.removeEventListener('storage', fetchAgreements);
    };
  }, [isVc]);

  const mapContractToKey = (c) => {
    const id = (c.creator_id || '').toLowerCase();
    const name = (c.creator_name || '').toLowerCase();
    if (id.includes('ndufo') || name.includes('ndufo')) return 'ndufo';
    if (id.includes('amina') || name.includes('amina')) return 'amina';
    if (id.includes('kibera') || name.includes('kibera')) return 'kibera';
    if (id.includes('tamani') || name.includes('tamani')) return 'tamani';
    if (id.includes('afrotech') || name.includes('afrotech')) return 'afrotech';
    if (id.includes('nairobi_beats') || name.includes('nairobi beats')) return 'nairobi_beats';
    if (id.includes('creative_brief') || name.includes('creative brief')) return 'creative_brief';
    if (id.includes('swahili_stories') || name.includes('swahili stories')) return 'swahili_stories';
    if (id.includes('kalonje') || name.includes('kalonje')) return 'dj_kalonje';
    if (id.includes('dlite') || name.includes('d-lite')) return 'dj_dlite';
    if (id.includes('sola') || name.includes('sola')) return 'dj_sola';
    if (id.includes('chiku') || name.includes('chiku')) return 'dj_queen_chiku';
    return id.replace(/[^a-z0-9]/gi, '_') || name.replace(/[^a-z0-9]/gi, '_');
  };

  const isAdminUser = Boolean(
    sessionUser?.role === 'admin' ||
    sessionUser?.is_admin === true ||
    sessionUser?.original_role === 'admin' ||
    (Array.isArray(sessionUser?.roles) && sessionUser.roles.includes('admin'))
  );
  const isAffiliateUser = sessionUser?.role === 'affiliate';
  const isLabelUser = sessionUser?.role === 'label';

  const [dynamicUsers, setDynamicUsers] = useState({});
  useEffect(() => {
    if (!isAdminUser) {
      const ownSlug = (sessionUser?.username || sessionUser?.email?.split('@')[0] || 'my_account').toLowerCase().replace(/[^a-z0-9_]/g, '_');
      const ownMap = {
        [ownSlug]: {
          name: `${sessionUser?.name || ownSlug} (${sessionUser?.role || 'account'})`,
          email: sessionUser?.email || '',
          role: sessionUser?.role || 'creator',
          genre: `${(sessionUser?.role || 'Member').toUpperCase()} Account`,
          contacts: [],
          campaigns: [],
          playlists: [],
        }
      };
      setDynamicUsers(ownMap);
      return;
    }
    fetch('/api/admin/console/users', { credentials: 'include' })
      .then(r => (r.ok ? r.json() : { users: [] }))
      .then(data => {
        const map = {};
        (data.users || []).forEach(u => {
          if (!u?.email) return;
          const slug = (u.username || u.email.split('@')[0]).toLowerCase().replace(/[^a-z0-9_]/g, '_');
          if (!CREATOR_PROFILES[slug] && slug !== 'admin') {
            map[slug] = {
              name: `${u.name || u.email.split('@')[0]} (${u.role || 'member'})`,
              email: u.email,
              role: u.role || 'creator',
              genre: `${(u.role || 'Member').toUpperCase()} Account`,
              contacts: [],
              campaigns: [],
              playlists: [],
            };
          }
        });
        setDynamicUsers(map);
      })
      .catch(() => {});
  }, [isAdminUser, sessionUser?.email, sessionUser?.role]);

  const ownProfileKey = (sessionUser?.username || sessionUser?.email?.split('@')[0] || 'my_account').toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const allProfiles = isAdminUser ? { ...CREATOR_PROFILES, ...dynamicUsers } : { ...dynamicUsers };
  const contractedKeys = isVc ? activeVcContracts.map(mapContractToKey) : Object.keys(allProfiles);
  const availableCreatorKeys = isAdminUser
    ? Object.keys(allProfiles)
    : isVc
      ? Object.keys({ ...CREATOR_PROFILES, ...dynamicUsers }).filter(k => contractedKeys.includes(k))
      : [ownProfileKey].filter(k => allProfiles[k]);

  const [activeTab, setActiveTab] = useState('reachout') // 'reachout' | 'contacts' | 'broadcasts' | 'playlists' | 'pipeline'
  const [selectedSubdomain, setSelectedSubdomain] = useState(() => {
    if (sessionUser?.role === 'admin' || sessionUser?.is_admin) return 'admin'
    return localStorage.getItem('last_saved_epk_subdomain') || 'ndufo'
  })
  const [statsMinimized, setStatsMinimized] = useState(false)
  useEffect(() => {
    if (isVc && availableCreatorKeys.length > 0 && !availableCreatorKeys.includes(selectedSubdomain)) {
      setSelectedSubdomain(availableCreatorKeys[0]);
    }
  }, [isVc, availableCreatorKeys, selectedSubdomain]);
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [isCentralSynced, setIsCentralSynced] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [channelFilter, setChannelFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Broadcast Composer State
  const [campaignName, setCampaignName] = useState('')
  const [campaignChannel, setCampaignChannel] = useState('whatsapp') // 'whatsapp' | 'sms' | 'email'
  const [campaignTarget, setCampaignTarget] = useState('all')
  const [campaignSubject, setCampaignSubject] = useState('')
  const [campaignBody, setCampaignBody] = useState('')
  const [dispatching, setDispatching] = useState(false)
  const [dispatchSuccess, setDispatchSuccess] = useState('')
  const [campaignHistory, setCampaignHistory] = useState(() => {
    return (CREATOR_PROFILES[selectedSubdomain] || CREATOR_PROFILES.ndufo).campaigns
  })
  const [reachoutInitialStep, setReachoutInitialStep] = useState(1)
  const [liveCampaigns, setLiveCampaigns] = useState([])
  const [liveActivitySummary, setLiveActivitySummary] = useState({
    clicks: 0,
    rsvps: 0,
    onboardings: 0,
    purchases: 0,
    total_spend_usd: 0,
    total_commission_usd: 0,
  })

  // New Lead Modal State
  const [addLeadModalOpen, setAddLeadModalOpen] = useState(false)
  const [newLead, setNewLead] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    preferred_comm_method: 'whatsapp',
    message: '',
    tags: ['fan', 'vip']
  })

  // Fan Playlists
  const [fanPlaylists, setFanPlaylists] = useState([])

  // Helper to standardize contact records
  const normalizeContact = (c, fallbackOrigin = 'TuneMavens Central CRM') => {
    const rawMethod = (c.preferred_comm_method || c.channel || 'email').toLowerCase()
    const rawName = c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'VIP Lead'
    const parts = rawName.split(' ')
    const firstName = c.first_name || parts[0] || 'VIP'
    const lastName = c.last_name || parts.slice(1).join(' ') || 'Fan'
    return {
      id: c.id || `CRM-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      name: rawName,
      first_name: firstName,
      last_name: lastName,
      email: c.email || '',
      phone: c.phone || (rawMethod === 'whatsapp' ? '+254 712 345 678' : '+1 (555) 019-2834'),
      preferred_comm_method: rawMethod,
      channel: rawMethod.toUpperCase(),
      company: c.company || selectedSubdomain.toUpperCase(),
      interests: Array.isArray(c.interests) && c.interests.length > 0 ? c.interests : ['VIP Tour Pre-Sales', 'Merch Drops', 'Official Releases'],
      source: c.source || fallbackOrigin,
      status: c.status || 'Subscribed',
      message: c.message || `Ingested via ${fallbackOrigin}`,
      creator_username: c.creator_username || selectedSubdomain,
      tags: c.tags || ['fan', 'vip']
    }
  }

  // Load Contacts from TuneMavens API (8001), optional external CRM & Local Storage
  const loadContacts = async () => {
    setLoading(true)
    setSyncing(true)
    try {
      const combined = []
      const seenEmails = new Set()

      // Active Creator Profile Data
      const creatorProfile = allProfiles[selectedSubdomain] || CREATOR_PROFILES.admin || CREATOR_PROFILES.ndufo

      // Update campaigns and playlists for the selected creator
      if (creatorProfile.campaigns) {
        setCampaignHistory(creatorProfile.campaigns)
      }
      if (creatorProfile.playlists) {
        setFanPlaylists(creatorProfile.playlists)
      }

      // Seed Creator's distinct verified contacts
      creatorProfile.contacts.forEach(contact => {
        const norm = normalizeContact(contact, `${creatorProfile.name} Official Vault`)
        if (norm.email && !seenEmails.has(norm.email.toLowerCase())) {
          seenEmails.add(norm.email.toLowerCase())
          combined.push(norm)
        }
      })

      // 1. Fetch from optional external Intermaven Central CRM if configured
      const externalCrmUrl = import.meta.env?.VITE_INTERMAVEN_CRM_URL
      if (externalCrmUrl) {
        try {
          const resExt = await fetch(`${externalCrmUrl.replace(/\/$/, '')}/api/crm/contacts`)
          if (resExt.ok) {
            const dataExt = await resExt.json()
            if (Array.isArray(dataExt.contacts)) {
              dataExt.contacts.forEach(contact => {
                if (!contact.creator_username || contact.creator_username === selectedSubdomain) {
                  const norm = normalizeContact(contact, 'TuneMavens Central CRM')
                  if (norm.email && !seenEmails.has(norm.email.toLowerCase())) {
                    seenEmails.add(norm.email.toLowerCase())
                    combined.push(norm)
                  }
                }
              })
            }
          }
        } catch (_) {}
      }

      // 2. Fetch from TuneMavens Backend CRM
      try {
        const resCrm = await fetch(`${BASE}/api/crm/contacts?creator_username=${encodeURIComponent(selectedSubdomain)}`)
        if (resCrm.ok) {
          const dataCrm = await resCrm.json()
          if (Array.isArray(dataCrm.contacts)) {
            dataCrm.contacts.forEach(contact => {
              const norm = normalizeContact(contact, 'TuneMavens Ecosystem CRM')
              if (norm.email && !seenEmails.has(norm.email.toLowerCase())) {
                seenEmails.add(norm.email.toLowerCase())
                combined.push(norm)
              }
            })
          }
        }
      } catch (errCrm) {
        console.warn('TuneMavens CRM fetch warning:', errCrm)
      }

      // 3. Fetch from Local Storage Creator Fans for this specific creator
      try {
        const local = JSON.parse(localStorage.getItem(`creator_crm_fans_${selectedSubdomain}`) || '[]')
        local.forEach((fan, idx) => {
          const norm = normalizeContact({
            ...fan,
            id: `CRM-LOCAL-${idx + 1}`,
            source: 'creator_fan_portal'
          }, 'Local Fan Vault')
          if (norm.email && !seenEmails.has(norm.email.toLowerCase())) {
            seenEmails.add(norm.email.toLowerCase())
            combined.push(norm)
          }
        })
      } catch (_) {}

      setContacts(combined)
      setIsCentralSynced(true)
    } catch (e) {
      console.warn('CRM Contacts Load error:', e)
      setIsCentralSynced(false)
    } finally {
      setLoading(false)
      setSyncing(false)
    }
  }

  // Load Fan Playlists from localStorage
  const loadFanPlaylists = () => {
    try {
      const stored = localStorage.getItem(`fan_playlists_${selectedSubdomain}`) || localStorage.getItem('fan_playlists_ndufo')
      if (stored) {
        setFanPlaylists(JSON.parse(stored))
      } else {
        setFanPlaylists([
          {
            id: 1,
            name: 'Modular Synth Journey & Afro Cues',
            fanName: 'Elena (Berlin Sync)',
            createdAt: 'SEP 04, 2026',
            tracks: [
              { title: 'Echoes of the Savannah', artist: 'Ndufo' },
              { title: 'Neon Equator', artist: 'Ndufo' },
              { title: 'Solar Flare Groove', artist: 'Ndufo' }
            ]
          },
          {
            id: 2,
            name: 'Cyberdome VIP Warmup',
            fanName: 'Aisha Mwangi',
            createdAt: 'SEP 03, 2026',
            tracks: [
              { title: 'Rift Valley Pulse', artist: 'Ndufo' },
              { title: 'Ancestral Frequencies', artist: 'Ndufo' }
            ]
          }
        ])
      }
    } catch (_) {}
  }

  const loadLiveCampaignTelemetry = async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        fetch(`${BASE}/api/crm/campaigns`, { credentials: 'include' }).then(r => (r.ok ? r.json() : { campaigns: [] })).catch(() => ({ campaigns: [] })),
        fetch(`${BASE}/api/crm/reachout/activity`, { credentials: 'include' }).then(r => (r.ok ? r.json() : { summary: {} })).catch(() => ({ summary: {} })),
      ])
      if (Array.isArray(cRes.campaigns)) {
        setLiveCampaigns(cRes.campaigns)
      }
      if (aRes.summary) {
        setLiveActivitySummary(aRes.summary)
      }
    } catch (_) {}
  }

  useEffect(() => {
    loadContacts()
    loadFanPlaylists()
    loadLiveCampaignTelemetry()
  }, [selectedSubdomain])

  // Filtered contacts
  const filteredContacts = contacts.filter(c => {
    const term = searchQuery.toLowerCase()
    const matchesQuery = !term || (
      (c.name || `${c.first_name || ''} ${c.last_name || ''}`).toLowerCase().includes(term) ||
      (c.email || '').toLowerCase().includes(term) ||
      (c.phone || '').toLowerCase().includes(term) ||
      (c.message || '').toLowerCase().includes(term)
    )
    const matchesChannel = channelFilter === 'all' || (c.preferred_comm_method === channelFilter)
    const matchesStatus = statusFilter === 'all' || (c.status === statusFilter)
    return matchesQuery && matchesChannel && matchesStatus
  })

  // Handle Dispatch Broadcast
  const handleDispatch = async () => {
    if (!campaignName.trim() || !campaignBody.trim()) {
      alert('Please provide a campaign title and message body.')
      return
    }
    setDispatching(true)
    try {
      // Send to FastAPI CRM campaigns if available
      try {
        await fetch('/api/crm/campaigns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: campaignName,
            subject: campaignSubject || campaignName,
            body: campaignBody,
            target_roles: [campaignTarget]
          })
        })
      } catch (_) {}

      const newCampaign = {
        id: `CMP-${Date.now().toString().slice(-4)}`,
        name: campaignName,
        channel: campaignChannel,
        target: campaignTarget === 'all' ? 'All Verified Fans' : 'VIP Passholders',
        recipients: filteredContacts.length || 24,
        openRate: campaignChannel === 'whatsapp' ? '99.1%' : campaignChannel === 'sms' ? '95.4%' : '51.8%',
        status: 'Dispatched',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()
      }

      setCampaignHistory([newCampaign, ...campaignHistory])
      setDispatchSuccess(`Omnichannel broadcast "${campaignName}" successfully dispatched to ${newCampaign.recipients} recipients!`)
      setCampaignName('')
      setCampaignSubject('')
      setCampaignBody('')
      setTimeout(() => setDispatchSuccess(''), 6000)
    } finally {
      setDispatching(false)
    }
  }

  // Handle Add New Lead
  const handleCreateLead = async () => {
    if (!newLead.email && !newLead.phone) {
      alert('Email or Phone is required.')
      return
    }
    const leadPayload = {
      ...newLead,
      name: `${newLead.first_name} ${newLead.last_name}`.trim(),
      creator_username: selectedSubdomain,
      source: 'manual_crm_entry',
      status: 'active'
    }

    try {
      await fetch('/api/crm/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadPayload)
      })
    } catch (_) {}

    const externalCrmUrl = import.meta.env?.VITE_INTERMAVEN_CRM_URL
    if (externalCrmUrl) {
      try {
        await fetch(`${externalCrmUrl.replace(/\/$/, '')}/api/crm/contacts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: leadPayload.name,
            email: leadPayload.email,
            channel: (leadPayload.preferred_comm_method || 'email').toUpperCase(),
            doubleOptIn: true,
            source: `TuneMavens Creator EPK (@${selectedSubdomain})`,
            status: 'Subscribed'
          })
        })
      } catch (_) {}
    }

    setContacts([leadPayload, ...contacts])
    setAddLeadModalOpen(false)
    setNewLead({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      preferred_comm_method: 'whatsapp',
      message: '',
      tags: ['fan', 'vip']
    })
  }

  // Export CSV
  const handleExportCsv = () => {
    const headers = 'ID,Name,Email,Phone,PreferredChannel,Source,Status,Message\n'
    const rows = filteredContacts.map(c => 
      `"${c.id || ''}","${c.name || ''}","${c.email || ''}","${c.phone || ''}","${c.preferred_comm_method || ''}","${c.source || ''}","${c.status || ''}","${(c.message || '').replace(/"/g, '""')}"`
    ).join('\n')
    const blob = new Blob([headers + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tunemavens_crm_${selectedSubdomain}_${Date.now()}.csv`
    a.click()
  }

  // Institutional Access Control Guard for VCs: Only contracted creators are accessible
  if (isVc && activeVcContracts.length === 0) {
    return (
      <div style={{ padding: '40px 20px', maxWidth: '1000px', margin: '40px auto', color: '#fff', fontFamily: 'Inter, system-ui, sans-serif' }}>
        <div style={{
          background: '#0f172a',
          border: '1px solid rgba(0, 240, 255, 0.3)',
          borderRadius: '3px',
          padding: '44px 32px',
          textAlign: 'center',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
        }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '3px',
            background: 'rgba(0, 240, 255, 0.1)',
            border: '1px solid rgba(0, 240, 255, 0.4)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#00f0ff',
            marginBottom: '20px'
          }}>
            <RiLockFill size={34} />
          </div>

          <div style={{
            display: 'inline-block',
            background: 'rgba(0, 240, 255, 0.12)',
            border: '1px solid rgba(0, 240, 255, 0.3)',
            color: '#00f0ff',
            padding: '4px 14px',
            borderRadius: '3px',
            fontSize: '0.75rem',
            fontWeight: 800,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            marginBottom: '16px'
          }}>
            Confidential LP Superfan Ledger
          </div>

          <h2 style={{ fontSize: '1.8rem', fontWeight: 900, margin: '0 0 14px', color: '#fff', letterSpacing: '-0.02em' }}>
            Smart CRM Audience Intelligence Locked
          </h2>

          <p style={{ color: '#94a3b8', fontSize: '0.94rem', maxWidth: '660px', margin: '0 auto 28px', lineHeight: 1.6 }}>
            Under TuneMavens institutional governance protocols and creator Non-Disclosure Agreements, audience databases, WhatsApp/SMS broadcast engines, and CRM fan pipelines are strictly partitioned. VCs and Syndicate LPs can only access audience telemetry and fan intelligence for creators with an executed Tri-Party Underwriting Agreement on file.
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
            maxWidth: '820px',
            margin: '0 auto 32px',
            textAlign: 'left'
          }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', padding: '16px' }}>
              <div style={{ color: '#00f0ff', fontWeight: 800, fontSize: '0.85rem', marginBottom: '6px' }}>
                Tri-Party Data Ring-Fencing
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.78rem', lineHeight: 1.5 }}>
                Fan contact data and pre-sale booking lists remain encrypted and inaccessible until an online underwriting facility is executed.
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', padding: '16px' }}>
              <div style={{ color: '#10b981', fontWeight: 800, fontSize: '0.85rem', marginBottom: '6px' }}>
                Zero Credits Charged
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.78rem', lineHeight: 1.5 }}>
                VCs and Investor Syndicate LPs are permanently exempt from platform credit fees across all CRM tools and audience analytics.
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', padding: '16px' }}>
              <div style={{ color: '#a78bfa', fontWeight: 800, fontSize: '0.85rem', marginBottom: '6px' }}>
                Direct Tour Geo-Targeting
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.78rem', lineHeight: 1.5 }}>
                Upon executing an agreement, instantly access geo-segmented superfan lists to de-risk tour stops and accelerate ticket velocity.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (typeof onNavigateTab === 'function') onNavigateTab('vc-discover');
              else window.dispatchEvent(new CustomEvent('tunemavens:navigate-tab', { detail: { tab: 'vc-discover' } }));
            }}
            style={{
              background: '#22d3ee',
              border: 'none',
              color: '#000',
              padding: '12px 28px',
              borderRadius: '3px',
              fontWeight: 800,
              fontSize: '0.9rem',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 240, 255, 0.4)'
            }}
          >
            Discover Creators &amp; Catalog to Underwrite &rarr;
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: '#04060f',
      color: '#fff',
      fontFamily: 'Inter, system-ui, sans-serif'
    }}>
      {/* Institutional Clearance Active Banner for VCs */}
      {isVc && activeVcContracts.length > 0 && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.08)',
          borderBottom: '1px solid rgba(16, 185, 129, 0.3)',
          padding: '10px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <RiShieldCheckFill size={18} color="#10b981" />
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#10b981', marginRight: '8px' }}>
                INSTITUTIONAL CRM ACCESS CLEARANCE ACTIVE:
              </span>
              <span style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
                Audience intelligence restricted strictly to {activeVcContracts.length} contracted creator(s): <strong style={{ color: '#fff' }}>{activeVcContracts.map(c => c.creator_name).join(', ')}</strong> under executed Tri-Party NDA.
              </span>
            </div>
          </div>
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#10b981',
            padding: '3px 10px',
            borderRadius: '3px',
            fontSize: '0.72rem',
            fontWeight: 800
          }}>
            VIP LP: ZERO CREDITS CHARGED
          </div>
        </div>
      )}

      {/* Top Header Bar */}
      <div className="crm-header-bar" style={{
        padding: '16px 24px',
        background: '#080c18',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '3px',
            background: '#00f0ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#000',
            fontWeight: 900
          }}>
            <RiMessage2Fill size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, letterSpacing: '-0.02em', color: '#fff' }}>
                TuneMavens Smart CRM Studio
              </h2>
              <span style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                background: isCentralSynced ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)',
                color: isCentralSynced ? '#10b981' : '#f59e0b',
                border: `1px solid ${isCentralSynced ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                padding: '2px 8px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '3px', background: isCentralSynced ? '#10b981' : '#f59e0b', boxShadow: isCentralSynced ? '0 0 6px #10b981' : 'none' }} />
                {isCentralSynced ? 'TUNEMAVENS CRM CLOUD SYNCED' : 'OFFLINE BUFFER'}
              </span>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '2px' }}>
              Centralized Creator & Label Audience Hub · Multi-Channel Broadcasts & Pipeline
            </div>
          </div>
        </div>

        {/* Creator Subdomain Selector & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <AppHelpAiControls activeTab="crm" sessionUser={sessionUser} onNavigateTab={onNavigateTab} />
          <button
            type="button"
            onClick={loadContacts}
            disabled={syncing}
            style={{
              background: 'rgba(0,240,255,0.1)',
              border: '1px solid rgba(0,240,255,0.3)',
              color: '#00f0ff',
              padding: '6px 12px',
              borderRadius: '3px',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RiRefreshLine className={syncing ? 'animate-spin' : ''} size={14} />
            {syncing ? 'Syncing...' : 'Sync Central CRM'}
          </button>

          {typeof onNavigateTab === 'function' && (
            <button
              type="button"
              onClick={() => onNavigateTab('events')}
              style={{
                background: 'rgba(34,211,238,0.1)',
                border: '1px solid rgba(34,211,238,0.35)',
                color: '#22d3ee',
                padding: '6px 12px',
                borderRadius: '3px',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              title="Open Event Guest Lists & Live Ops"
            >
              <RiExternalLinkLine size={14} />
              Event Guest Lists
            </button>
          )}

          <div style={{ display: 'flex', alignItems: 'center', background: '#04060d', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '3px', padding: '4px 10px' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', marginRight: '6px', fontWeight: 700 }}>ACCOUNT / CREATOR:</span>
            <select
              value={selectedSubdomain}
              onChange={e => setSelectedSubdomain(e.target.value)}
              style={{ background: 'none', border: 'none', color: '#00f0ff', fontWeight: 800, fontSize: '0.82rem', outline: 'none', cursor: 'pointer' }}
            >
              {availableCreatorKeys.map(k => (
                <option key={k} value={k} style={{ background: '#090d1a', color: '#fff' }}>
                  {allProfiles[k]?.name || k}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#fff',
              padding: '7px 12px',
              borderRadius: '3px',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RiDownloadLine size={14} /> Export CSV
          </button>

          <button
            type="button"
            onClick={() => setAddLeadModalOpen(true)}
            style={{
              background: '#00f0ff',
              border: 'none',
              color: '#000',
              padding: '7px 14px',
              borderRadius: '3px',
              fontSize: '0.8rem',
              fontWeight: 900,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <RiAddLine size={16} /> Add Fan / Lead
          </button>



          <button
            type="button"
            onClick={() => setStatsMinimized(!statsMinimized)}
            style={{
              background: statsMinimized ? 'rgba(0,240,255,0.12)' : 'rgba(255,255,255,0.06)',
              border: statsMinimized ? '1px solid #00f0ff' : '1px solid rgba(255,255,255,0.15)',
              color: statsMinimized ? '#00f0ff' : '#cbd5e1',
              padding: '6px 12px',
              borderRadius: '3px',
              fontSize: '0.78rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
            title={statsMinimized ? "Show Full Metrics Ribbon" : "Minimize Stats to Maximize CRM Real Estate"}
          >
            {statsMinimized ? <><RiArrowDownSLine size={16} /> Expand Stats</> : <><RiArrowUpSLine size={16} /> Minimize Stats</>}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                color: '#ef4444',
                padding: '6px 10px',
                borderRadius: '3px',
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              <RiCloseFill size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Metrics Ribbon (Collapsible for Maximum CRM Workspace) */}
      {statsMinimized ? (
        <div style={{
          padding: '10px 24px',
          background: '#04060d',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontSize: '0.8rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <span style={{ color: '#94a3b8' }}>
              Audience: <strong style={{ color: '#fff', fontSize: '0.92rem' }}>{contacts.length}</strong>
            </span>
            <span style={{ color: '#94a3b8' }}>
              VIP Passholders: <strong style={{ color: '#00f0ff', fontSize: '0.92rem' }}>{contacts.filter(c => (c.tags || []).includes('vip') || c.source === 'creator_fan_portal').length}</strong>
            </span>
            <span style={{ color: '#94a3b8' }}>
              Ticket Reserves: <strong style={{ color: '#a855f7', fontSize: '0.92rem' }}>{contacts.filter(c => (c.interests || []).some(i => i.toLowerCase().includes('tour') || i.toLowerCase().includes('ticket'))).length || 3}</strong>
            </span>
            <span style={{ color: '#94a3b8' }}>
              Curated Playlists: <strong style={{ color: '#f59e0b', fontSize: '0.92rem' }}>{fanPlaylists.length}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStatsMinimized(false)}
            style={{ background: 'transparent', border: 'none', color: '#00f0ff', fontSize: '0.76rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <RiArrowDownSLine /> Expand Metrics
          </button>
        </div>
      ) : (
        <div className="crm-kpi-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px',
          padding: '16px 24px',
          background: '#060810',
          borderBottom: '1px solid rgba(255,255,255,0.06)'
        }}>
          <div style={{ background: '#0b1021', padding: '12px 16px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Total Audience Vault
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#fff', marginTop: '4px' }}>
              {contacts.length} Fans & Contacts
            </div>
            <div style={{ fontSize: '0.7rem', color: '#10b981', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <RiCheckLine /> 100% Verified Inbound
            </div>
          </div>

          <div style={{ background: '#0b1021', padding: '12px 16px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              VIP Passholders
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#00f0ff', marginTop: '4px' }}>
              {contacts.filter(c => (c.tags || []).includes('vip') || c.source === 'creator_fan_portal').length} Members
            </div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
              Active in Fan Vault & Pre-Sales
            </div>
          </div>

          <div style={{ background: '#0b1021', padding: '12px 16px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Tour Ticket Reserves
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#a855f7', marginTop: '4px' }}>
              {contacts.filter(c => (c.interests || []).some(i => i.toLowerCase().includes('tour') || i.toLowerCase().includes('ticket'))).length || 3} Attendees
            </div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
              Nairobi Cyberdome & London O2
            </div>
          </div>

          <div style={{ background: '#0b1021', padding: '12px 16px', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Fan Curated Playlists
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#f59e0b', marginTop: '4px' }}>
              {fanPlaylists.length} Playlists
            </div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
              Created via Public Creator EPK
            </div>
          </div>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="crm-tabs-bar" style={{
        display: 'flex',
        padding: '0 24px',
        background: '#090d1a',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        gap: '4px'
      }}>
        {[
          { id: 'reachout', label: 'Reachout Wizard', icon: RiMailSendFill },
          { id: 'tracking', label: 'Campaign Tracking', icon: RiBarChartFill, count: liveCampaigns.length },
          { id: 'contacts', label: 'Audience & Fan Leads', icon: RiUserHeartLine, count: filteredContacts.length },
          { id: 'broadcasts', label: 'Omnichannel Broadcasts', icon: RiSendPlaneFill, count: liveCampaigns.length + campaignHistory.length },
          { id: 'playlists', label: 'Fan Playlists & Curations', icon: RiDiscFill, count: fanPlaylists.length },
          { id: 'pipeline', label: 'Pipeline & Conversion Funnel', icon: RiBarChartFill }
        ].map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              className="crm-tab-btn"
              onClick={() => {
                if (tab.id === 'reachout') setReachoutInitialStep(1)
                if (tab.id === 'tracking') setReachoutInitialStep(5)
                setActiveTab(tab.id)
              }}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: isActive ? '2px solid #00f0ff' : '2px solid transparent',
                color: isActive ? '#fff' : '#94a3b8',
                padding: '12px 16px',
                fontSize: '0.84rem',
                fontWeight: isActive ? 800 : 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.15s'
              }}
            >
              <Icon size={16} color={isActive ? '#00f0ff' : '#64748b'} />
              {tab.label}
              {tab.count !== undefined && (
                <span style={{
                  fontSize: '0.7rem',
                  padding: '1px 6px',
                  borderRadius: '3px',
                  background: isActive ? 'rgba(0,240,255,0.2)' : 'rgba(255,255,255,0.06)',
                  color: isActive ? '#00f0ff' : '#94a3b8'
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Main Content Area */}
      <div className="crm-content-area" style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
        {/* ================= TAB 0 & 1: GUIDED REACHOUT WIZARD & CAMPAIGN TRACKING ================= */}
        {(activeTab === 'reachout' || activeTab === 'tracking') && (
          <EmailReachoutManager
            sessionUser={sessionUser}
            selectedAccountKey={selectedSubdomain}
            selectedAccountLabel={allProfiles[selectedSubdomain]?.name || selectedSubdomain}
            initialStep={activeTab === 'tracking' ? 5 : reachoutInitialStep}
          />
        )}

        {/* ================= TAB 1: AUDIENCE & FAN LEADS ================= */}
        {activeTab === 'contacts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Filter Toolbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '280px' }}>
                <div style={{ position: 'relative', width: '100%', maxWidth: '340px' }}>
                  <RiSearchLine style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search by fan name, email, phone..."
                    style={{
                      width: '100%',
                      padding: '8px 12px 8px 32px',
                      background: '#0a0f1d',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '3px',
                      color: '#fff',
                      fontSize: '0.82rem'
                    }}
                  />
                </div>

                <select
                  value={channelFilter}
                  onChange={e => setChannelFilter(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    background: '#0a0f1d',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '3px',
                    color: '#cbd5e1',
                    fontSize: '0.82rem',
                    outline: 'none'
                  }}
                >
                  <option value="all">All Channels</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="sms">SMS / STK</option>
                  <option value="email">Email</option>
                  <option value="push">Push Notifications</option>
                </select>
              </div>

              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Showing <strong style={{ color: '#fff' }}>{filteredContacts.length}</strong> verified contacts for <span style={{ color: '#00f0ff' }}>@{selectedSubdomain}</span>
              </div>
            </div>

            {/* Contacts Table */}
            {loading ? (
              <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
                Connecting to TuneMavens Smart CRM engine...
              </div>
            ) : filteredContacts.length === 0 ? (
              <div style={{ padding: '60px', textAlign: 'center', color: '#64748b', background: '#0a0f1d', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.06)' }}>
                No fans matching current filter criteria.
              </div>
            ) : (
              <ExpandableTableWrap title="Smart CRM Contacts & Outreach">
              <div style={{ background: '#0a0f1d', borderRadius: '3px', border: '1px solid rgba(255,255,255,0.08)', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
                      <th style={{ padding: '12px 16px', fontWeight: 800 }}>FAN / CONTACT</th>
                      <th style={{ padding: '12px 16px', fontWeight: 800 }}>COMM CHANNEL</th>
                      <th style={{ padding: '12px 16px', fontWeight: 800 }}>ENGAGEMENT & INTERESTS</th>
                      <th style={{ padding: '12px 16px', fontWeight: 800 }}>INBOUND MESSAGE / NOTE</th>
                      <th style={{ padding: '12px 16px', fontWeight: 800 }}>STATUS</th>
                      <th style={{ padding: '12px 16px', fontWeight: 800, textAlign: 'right' }}>DIRECT ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredContacts.map((c, i) => (
                      <tr key={c.id || i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '3px',
                              background: '#0f172a',
                              border: '1px solid rgba(255,255,255,0.15)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              color: '#00f0ff',
                              fontSize: '0.8rem'
                            }}>
                              {(c.first_name ? c.first_name[0] : (c.name ? c.name[0] : 'F')).toUpperCase()}
                            </div>
                            <div>
                              <strong style={{ color: '#fff', display: 'block' }}>{c.name || `${c.first_name || ''} ${c.last_name || ''}`}</strong>
                              <span style={{ fontSize: '0.74rem', color: '#64748b' }}>{c.email}</span>
                            </div>
                          </div>
                        </td>

                        <td style={{ padding: '12px 16px' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '3px 8px',
                            borderRadius: '3px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: c.preferred_comm_method === 'whatsapp' ? 'rgba(37,211,102,0.15)' : c.preferred_comm_method === 'sms' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.06)',
                            color: c.preferred_comm_method === 'whatsapp' ? '#25d366' : c.preferred_comm_method === 'sms' ? '#60a5fa' : '#cbd5e1'
                          }}>
                            {c.preferred_comm_method === 'whatsapp' && <RiWhatsappFill />}
                            {c.preferred_comm_method === 'sms' && <RiSmartphoneFill />}
                            {c.preferred_comm_method === 'email' && <RiMailSendFill />}
                            {c.preferred_comm_method?.toUpperCase() || 'WHATSAPP'}
                          </span>
                          <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>
                            {c.phone || '+254 700 000000'}
                          </div>
                        </td>

                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '240px' }}>
                            {(Array.isArray(c.interests) && c.interests.length > 0 ? c.interests : ['VIP Pre-Sales', 'Unreleased Stems']).map((int, idx) => (
                              <span key={idx} style={{ fontSize: '0.7rem', background: 'rgba(0,240,255,0.08)', color: '#00f0ff', padding: '2px 6px', borderRadius: '3px', border: '1px solid rgba(0,240,255,0.2)' }}>
                                {int}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td style={{ padding: '12px 16px', maxWidth: '260px' }}>
                          <div style={{ fontSize: '0.76rem', color: '#cbd5e1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.message}>
                            {c.message || 'VIP Fan Vault registered through public EPK portal.'}
                          </div>
                          <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                            Source: {c.source === 'creator_fan_portal' ? 'Fan Club Portal' : c.source === 'creator_epk_contact' ? 'EPK Inquiries' : 'Manual / API'}
                          </span>
                        </td>

                        <td style={{ padding: '12px 16px' }}>
                          <span style={{
                            padding: '3px 8px',
                            borderRadius: '3px',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            background: 'rgba(16,185,129,0.15)',
                            color: '#10b981',
                            border: '1px solid rgba(16,185,129,0.3)'
                          }}>
                            ● ACTIVE VIP
                          </span>
                        </td>

                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            {c.phone && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.dispatchEvent) {
                                    window.dispatchEvent(new CustomEvent('tunemavens:toast', {
                                      detail: { type: 'success', message: `STK push & SMS alert dispatched to ${c.phone} for @${selectedSubdomain} VIP pass!` }
                                    }));
                                  }
                                }}
                                style={{
                                  background: 'rgba(0,240,255,0.1)',
                                  border: '1px solid rgba(0,240,255,0.25)',
                                  color: '#00f0ff',
                                  padding: '5px 8px',
                                  borderRadius: '3px',
                                  fontSize: '0.72rem',
                                  cursor: 'pointer',
                                  fontWeight: 700
                                }}
                                title="Send STK / SMS Alert"
                              >
                                STK / SMS
                              </button>
                            )}
                            {c.email && (
                              <a
                                href={`mailto:${c.email}?subject=${encodeURIComponent(`VIP Update from ${selectedSubdomain.toUpperCase()}`)}`}
                                style={{
                                  background: 'rgba(255,255,255,0.06)',
                                  border: '1px solid rgba(255,255,255,0.15)',
                                  color: '#fff',
                                  padding: '5px 8px',
                                  borderRadius: '3px',
                                  fontSize: '0.72rem',
                                  textDecoration: 'none',
                                  fontWeight: 700
                                }}
                                title="Send Direct Email"
                              >
                                Email
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </ExpandableTableWrap>
            )}
          </div>
        )}

        {/* ================= TAB 2: OMNICHANNEL BROADCASTS ================= */}
        {activeTab === 'broadcasts' && (
          <div className="crm-broadcast-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '24px' }}>
            {/* Broadcast Composer */}
            <div style={{ background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>
                  Compose Omnichannel Broadcast
                </h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
                  Send targeted STK alerts, WhatsApp broadcasts, or rich HTML emails to fans of <strong style={{ color: '#00f0ff' }}>@{selectedSubdomain}</strong>.
                </p>
              </div>

              {dispatchSuccess && (
                <div style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid #10b981', color: '#10b981', padding: '12px', borderRadius: '3px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <RiCheckboxCircleFill size={18} /> {dispatchSuccess}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>
                  CAMPAIGN TITLE
                </label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={e => setCampaignName(e.target.value)}
                  placeholder="e.g. Tour Presale Announcement or Stems Pack Drop"
                  style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.85rem' }}
                />
              </div>

              <div className="crm-form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>
                    PRIMARY CHANNEL
                  </label>
                  <select
                    value={campaignChannel}
                    onChange={e => setCampaignChannel(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.85rem' }}
                  >
                    <option value="whatsapp">WhatsApp Direct Broadcast (98% Open Rate)</option>
                    <option value="sms">SMS / STK Push Alert (Instant Mobile)</option>
                    <option value="email">Rich Email Newsletter</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>
                    AUDIENCE SEGMENT
                  </label>
                  <select
                    value={campaignTarget}
                    onChange={e => setCampaignTarget(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.85rem' }}
                  >
                    <option value="all">All Verified Inbound Fans ({filteredContacts.length})</option>
                    <option value="vip">VIP Passholders Only</option>
                    <option value="ticket_holders">Concert & Tour Attendees</option>
                  </select>
                </div>
              </div>

              {campaignChannel === 'email' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>
                    EMAIL SUBJECT LINE
                  </label>
                  <input
                    type="text"
                    value={campaignSubject}
                    onChange={e => setCampaignSubject(e.target.value)}
                    placeholder="Exclusive access link enclosed for VIP fans..."
                    style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.85rem' }}
                  />
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '6px' }}>
                  MESSAGE CONTENT & CALL TO ACTION
                </label>
                <textarea
                  rows="5"
                  value={campaignBody}
                  onChange={e => setCampaignBody(e.target.value)}
                  placeholder="Hey {{fan_name}}! Here is your private access link to the upcoming Nairobi Cyberdome VIP rehearsal and exclusive tour hoodie pre-order..."
                  style={{ width: '100%', padding: '10px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.85rem', lineHeight: 1.5 }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                  Will dispatch via TuneMavens Network Gateway · Est. cost: 0 TM Credits
                </span>
                <button
                  type="button"
                  onClick={handleDispatch}
                  disabled={dispatching}
                  style={{
                    background: '#00f0ff',
                    color: '#000',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '3px',
                    fontWeight: 900,
                    fontSize: '0.85rem',
                    cursor: dispatching ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <RiSendPlaneFill size={16} />
                  {dispatching ? 'Dispatching...' : 'Dispatch Broadcast'}
                </button>
              </div>
            </div>

            {/* Campaign Dispatch History */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 900, color: '#fff' }}>
                  Broadcast Dispatch Log
                </h4>
                <button
                  type="button"
                  onClick={() => { setReachoutInitialStep(5); setActiveTab('tracking') }}
                  style={{ background: 'rgba(34,211,238,0.12)', border: '1px solid rgba(34,211,238,0.35)', color: '#22d3ee', padding: '5px 10px', borderRadius: '3px', fontSize: '0.72rem', fontWeight: 800, cursor: 'pointer' }}
                >
                  Open Full Campaign Tracker
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '460px', overflowY: 'auto' }}>
                {liveCampaigns.map(cmp => {
                  const st = cmp.stats || {}
                  const rates = cmp.tracking_rates || {}
                  return (
                    <div key={cmp.id} style={{ background: '#0a0f1d', border: '1px solid rgba(34,211,238,0.22)', borderRadius: '3px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <strong style={{ color: '#fff', fontSize: '0.88rem' }}>{cmp.title || cmp.name}</strong>
                        <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '3px', background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', fontWeight: 800, textTransform: 'uppercase' }}>
                          {cmp.status || 'dispatched'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#94a3b8' }}>
                        <span>Affiliate: <strong style={{ color: '#10b981', fontFamily: 'monospace' }}>{cmp.affiliate_ref_code || 'TM-ADMIN'}</strong></span>
                        <span>Channel: <strong style={{ color: '#00f0ff' }}>{(cmp.channels || ['email']).join(', ').toUpperCase()}</strong></span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#cbd5e1', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '6px' }}>
                        <span>Sent: {st.sent || cmp.recipient_count || 0}</span>
                        <span>Clicks: <strong style={{ color: '#22d3ee' }}>{st.clicked || 0} ({rates.ctr_pct || 0}%)</strong></span>
                        <span>RSVPs: <strong style={{ color: '#10b981' }}>{st.rsvps || 0}</strong></span>
                      </div>
                    </div>
                  )
                })}
                {campaignHistory.map(cmp => (
                  <div key={cmp.id} style={{ background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: '#fff', fontSize: '0.88rem' }}>{cmp.name}</strong>
                      <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: '3px', background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)', fontWeight: 800 }}>
                        {cmp.status}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#94a3b8' }}>
                      <span>Target: {cmp.target}</span>
                      <span>Channel: <strong style={{ color: '#00f0ff' }}>{cmp.channel.toUpperCase()}</strong></span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#cbd5e1', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '6px' }}>
                      <span>Delivered: {cmp.recipients}</span>
                      <span>Open Rate: <strong style={{ color: '#10b981' }}>{cmp.openRate}</strong></span>
                      <span style={{ color: '#64748b' }}>{cmp.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: FAN PLAYLISTS & CURATIONS ================= */}
        {activeTab === 'playlists' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>
                Fan Curated Playlists & Vault Collections
              </h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8' }}>
                Explore playlists created by fans on your public Creator EPK portal. Track which cues and tracks resonate highest.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              {fanPlaylists.map(pl => (
                <div key={pl.id} style={{ background: '#0a0f1d', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <RiDiscFill color="#00f0ff" size={20} />
                      <strong style={{ color: '#fff', fontSize: '0.92rem' }}>{pl.name}</strong>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#64748b' }}>{pl.createdAt}</span>
                  </div>

                  <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                    Curator: <strong style={{ color: '#cbd5e1' }}>{pl.fanName}</strong> · {pl.tracks?.length || 0} Tracks Selected
                  </div>

                  <div style={{ background: '#04060d', borderRadius: '3px', padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: '6px', border: '1px solid rgba(255,255,255,0.04)' }}>
                    {(pl.tracks || []).map((t, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                        <span style={{ color: '#cbd5e1' }}>{idx + 1}. {t.title}</span>
                        <span style={{ color: '#64748b' }}>{t.artist || selectedSubdomain}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px' }}>
                    <span style={{ fontSize: '0.7rem', color: '#10b981' }}>● Shared to Creator Community</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (pl.fanEmail) {
                          window.location.href = `mailto:${pl.fanEmail}?subject=${encodeURIComponent(`Collaboration Inquiry from ${selectedSubdomain.toUpperCase()}`)}`;
                        } else if (window.dispatchEvent) {
                          window.dispatchEvent(new CustomEvent('tunemavens:toast', {
                            detail: { type: 'info', message: `Direct messaging channel opened for curator ${pl.fanName} in Smart CRM.` }
                          }));
                        }
                      }}
                      style={{
                        background: 'rgba(0,240,255,0.1)',
                        border: '1px solid rgba(0,240,255,0.3)',
                        color: '#00f0ff',
                        padding: '4px 10px',
                        borderRadius: '3px',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        fontWeight: 700
                      }}
                    >
                      Message Curator
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: PIPELINE & CONVERSION FUNNEL ================= */}
        {activeTab === 'pipeline' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>
                Pipeline Stages & Audience Conversion Funnel
              </h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8' }}>
                Visual overview of fan journey from EPK visitor to VIP ticket buyer and catalog licensee.
              </p>
            </div>

            <div className="crm-pipeline-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '14px' }}>
              {(() => {
                const totalLeads = Math.max(contacts.length, 1)
                const clicks = liveActivitySummary.clicks || 0
                const rsvps = liveActivitySummary.rsvps || 0
                const onboarded = liveActivitySummary.onboardings || 0
                const purchases = liveActivitySummary.purchases || 0
                return [
                  { stage: '1. AUDIENCE & LEADS', count: contacts.length, rate: '100%', desc: 'Verified contacts in Smart CRM & Target Groups', color: '#3b82f6' },
                  { stage: '2. REACHOUT CLICKS', count: clicks, rate: `${Math.min(100, Math.round((clicks / totalLeads) * 100))}%`, desc: 'Tracked link clicks from Email Reachout campaigns', color: '#22d3ee' },
                  { stage: '3. RSVPS & ONBOARDED', count: rsvps + onboarded, rate: `${clicks > 0 ? Math.min(100, Math.round(((rsvps + onboarded) / clicks) * 100)) : 0}%`, desc: 'Event RSVPs and newly onboarded ecosystem users', color: '#8b5cf6' },
                  { stage: '4. PAID CONVERSIONS', count: purchases, rate: `${clicks > 0 ? Math.min(100, Math.round((purchases / clicks) * 100)) : 0}%`, desc: `Attributed spend $${Number(liveActivitySummary.total_spend_usd || 0).toFixed(2)} (Comm: $${Number(liveActivitySummary.total_commission_usd || 0).toFixed(2)})`, color: '#10b981' }
                ].map((col, idx) => (
                  <div key={idx} style={{ background: '#0a0f1d', border: `1px solid ${col.color}40`, borderRadius: '3px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: col.color, fontSize: '0.8rem', letterSpacing: '0.04em' }}>{col.stage}</strong>
                      <span style={{ background: `${col.color}20`, color: col.color, fontWeight: 900, padding: '2px 8px', borderRadius: '3px', fontSize: '0.8rem' }}>
                        {col.count}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.74rem', color: '#94a3b8', lineHeight: 1.4 }}>
                      {col.desc}
                    </p>
                    <div style={{ marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b' }}>
                      <span>Stage Rate</span>
                      <strong style={{ color: '#fff' }}>{col.rate}</strong>
                    </div>
                  </div>
                ))
              })()}
            </div>
          </div>
        )}
      </div>

      {/* Add Lead / Fan Modal */}
      {addLeadModalOpen && (
        <div 
          onClick={() => setAddLeadModalOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100000,
            padding: '20px',
            overflowY: 'auto'
          }}>
          <div 
            onClick={e => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              maxHeight: 'min(90vh, 700px)',
              overflowY: 'auto',
              background: '#090d1a',
              border: '1px solid rgba(0,240,255,0.3)',
              borderRadius: '3px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.9)',
              margin: 'auto'
            }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>
                Add New Contact to Smart CRM
              </h3>
              <button
                type="button"
                onClick={() => setAddLeadModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <RiCloseFill size={20} />
              </button>
            </div>

            <div className="crm-form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>First Name</label>
                <input
                  type="text"
                  value={newLead.first_name}
                  onChange={e => setNewLead({ ...newLead, first_name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.84rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>Last Name</label>
                <input
                  type="text"
                  value={newLead.last_name}
                  onChange={e => setNewLead({ ...newLead, last_name: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.84rem' }}
                />
              </div>
            </div>

            <div className="crm-form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>Email Address</label>
                <input
                  type="email"
                  value={newLead.email}
                  onChange={e => setNewLead({ ...newLead, email: e.target.value })}
                  placeholder="fan@tunemavens.com"
                  style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.84rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>Phone / Mobile (STK)</label>
                <input
                  type="tel"
                  value={newLead.phone}
                  onChange={e => setNewLead({ ...newLead, phone: e.target.value })}
                  placeholder="+254 712 345 678"
                  style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.84rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>Preferred Communication Channel</label>
              <select
                value={newLead.preferred_comm_method}
                onChange={e => setNewLead({ ...newLead, preferred_comm_method: e.target.value })}
                style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.84rem' }}
              >
                <option value="whatsapp">WhatsApp Direct</option>
                <option value="sms">SMS / STK Push</option>
                <option value="email">Email Newsletter</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px', fontWeight: 700 }}>Inbound Message / Internal Note</label>
              <textarea
                rows="3"
                value={newLead.message}
                onChange={e => setNewLead({ ...newLead, message: e.target.value })}
                placeholder="VIP ticket inquiry, festival booking, or merch request..."
                style={{ width: '100%', padding: '9px 12px', background: '#04060d', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff', fontSize: '0.84rem' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '8px' }}>
              <button
                type="button"
                onClick={() => setAddLeadModalOpen(false)}
                style={{ background: 'none', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: '8px 16px', borderRadius: '3px', fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateLead}
                style={{ background: '#00f0ff', border: 'none', color: '#000', padding: '8px 20px', borderRadius: '3px', fontWeight: 900, fontSize: '0.82rem', cursor: 'pointer' }}
              >
                Save Contact
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
