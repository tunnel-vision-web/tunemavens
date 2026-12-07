import React, { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api.js';
import {
  Globe, Search, Save, RotateCcw, History,
  Check, CircleAlert as AlertCircle, Trash2, Image, Upload,
  Bold, Italic, Underline, Link2,
  Folder, ChevronRight,
  Sparkles, Layers, Eye, Info, Repeat, WandSparkles as Wand2
} from 'lucide-react';

const TUNEMAVENS_LOGO = '/tunemavens-logo-white.png';

// Recommended Dimensions Mapping
const RECOMMENDED_DIMENSIONS = {
  hero: { dims: '1920 × 1080 px', aspect: '16:9 HD', format: 'JPG / WEBP', desc: 'Hero carousel background image' },
  headers: { dims: '1920 × 600 px', aspect: '3.2:1 Banner', format: 'JPG / WEBP', desc: 'Top page header banner graphic' },
  logos: { dims: '400 × 120 px', aspect: 'Transparent', format: 'PNG / SVG', desc: 'Primary site brand logo' },
  icons: { dims: '512 × 512 px', aspect: '1:1 Square', format: 'PNG / SVG', desc: 'Application & tool icon asset' },
  'site-assets': { dims: '1200 × 800 px', aspect: '3:2 Ratio', format: 'JPG / PNG', desc: 'General site media asset' }
};

// Structure of TuneMavens Site Pages & Sections
const SITE_PAGES = [
  {
    id: 'homepage',
    name: 'Homepage & Hero Carousel',
    icon: '🏠',
    description: 'Edit all 4 Hero Carousel slides, background images, titles, CTAs, and feature headers',
    sections: [
      {
        id: 'hero_slide_1',
        name: 'Slide 1 (Hero Main)',
        keys: [
          { id: 'homepage.hero.slide1.badge', label: 'Slide 1 Top Badge', type: 'text', default: 'Music Operations & AI Suite' },
          { id: 'homepage.hero.slide1.title', label: 'Slide 1 Headline Title (HTML enabled)', type: 'richtext', default: 'You make the art.<br/><em style="color:#10b981">We handle the rest.</em>' },
          { id: 'homepage.hero.slide1.subtitle', label: 'Slide 1 Subtitle Paragraph', type: 'richtext', default: 'Manage split sheets, distribute to 181+ DSPs, build interactive EPKs, and pitch for sync placements — all from one unified music operating system.' },
          { id: 'homepage.hero.slide1.b1', label: 'Primary Button Label', type: 'text', default: 'Explore AI Tools' },
          { id: 'homepage.hero.slide1.b1link', label: 'Primary Button Link', type: 'text', default: '/tools' },
          { id: 'homepage.hero.slide1.b2', label: 'Secondary Button Label', type: 'text', default: 'See Dashboard Apps' },
          { id: 'homepage.hero.slide1.b2link', label: 'Secondary Button Link', type: 'text', default: '/apps' },
          { id: 'homepage.hero.slide1.image', label: 'Background Image URL', type: 'image_url', default: '/heroes/hero_music_1.png' }
        ]
      },
      {
        id: 'hero_slide_2',
        name: 'Slide 2 (Royalty Splits & EPKs)',
        keys: [
          { id: 'homepage.hero.slide2.badge', label: 'Slide 2 Top Badge', type: 'text', default: 'Automated Split Cascade Ledgers' },
          { id: 'homepage.hero.slide2.title', label: 'Slide 2 Headline Title', type: 'richtext', default: 'Spreadsheet split sheets?<br/><em style="color:#22d3ee">Never again.</em>' },
          { id: 'homepage.hero.slide2.subtitle', label: 'Slide 2 Subtitle Paragraph', type: 'richtext', default: 'Set collaborator percentages once, ingest DSP statements, and route automatic payouts to local mobile wallets, banks, PayPal, or Stripe.' },
          { id: 'homepage.hero.slide2.b1', label: 'Primary Button Label', type: 'text', default: 'Learn Split Ledgers' },
          { id: 'homepage.hero.slide2.b1link', label: 'Primary Button Link', type: 'text', default: '/apps' },
          { id: 'homepage.hero.slide2.b2', label: 'Secondary Button Label', type: 'text', default: 'Explore Pricing' },
          { id: 'homepage.hero.slide2.b2link', label: 'Secondary Button Link', type: 'text', default: '/pricing' },
          { id: 'homepage.hero.slide2.image', label: 'Background Image URL', type: 'image_url', default: '/heroes/hero_music_2.png' }
        ]
      },
      {
        id: 'hero_slide_3',
        name: 'Slide 3 (Sync, Tours & Distribution)',
        keys: [
          { id: 'homepage.hero.slide3.badge', label: 'Slide 3 Top Badge', type: 'text', default: 'SyncMavens TV, Film & Game Licensing' },
          { id: 'homepage.hero.slide3.title', label: 'Slide 3 Headline Title', type: 'richtext', default: 'Pitches that hit.<br/><em style="color:#f59e0b">Get licensed globally.</em>' },
          { id: 'homepage.hero.slide3.subtitle', label: 'Slide 3 Subtitle Paragraph', type: 'richtext', default: 'Match pre-cleared masters and instrumental stems to live television, film, advertising, and gaming briefs on SyncMavens.' },
          { id: 'homepage.hero.slide3.b1', label: 'Primary Button Label', type: 'text', default: 'Explore Sync Hub' },
          { id: 'homepage.hero.slide3.b1link', label: 'Primary Button Link', type: 'text', default: '/sync-placement' },
          { id: 'homepage.hero.slide3.b2', label: 'Secondary Button Label', type: 'text', default: 'Publishing Admin' },
          { id: 'homepage.hero.slide3.b2link', label: 'Secondary Button Link', type: 'text', default: '/publishing' },
          { id: 'homepage.hero.slide3.image', label: 'Background Image URL', type: 'image_url', default: '/heroes/hero_music_3.png' }
        ]
      },
      {
        id: 'hero_slide_4',
        name: 'Slide 4 (Tri-Platform Ecosystem)',
        keys: [
          { id: 'homepage.hero.slide4.badge', label: 'Slide 4 Top Badge', type: 'text', default: 'Tri-Platform Music Ecosystem' },
          { id: 'homepage.hero.slide4.title', label: 'Slide 4 Headline Title', type: 'richtext', default: 'One login.<br/><em style="color:#10b981">Every music platform.</em>' },
          { id: 'homepage.hero.slide4.subtitle', label: 'Slide 4 Subtitle Paragraph', type: 'richtext', default: 'Single sign-on across TuneMavens, TuneStream, SyncMavens, and Intermaven — engineered for artists, DJs, producers, and labels.' },
          { id: 'homepage.hero.slide4.b1', label: 'Primary Button Label', type: 'text', default: 'Explore Marketplace' },
          { id: 'homepage.hero.slide4.b1link', label: 'Primary Button Link', type: 'text', default: '/apps' },
          { id: 'homepage.hero.slide4.b2', label: 'Secondary Button Label', type: 'text', default: 'Our Story' },
          { id: 'homepage.hero.slide4.b2link', label: 'Secondary Button Link', type: 'text', default: '/about' },
          { id: 'homepage.hero.slide4.image', label: 'Background Image URL', type: 'image_url', default: '/heroes/hero_music_4.png' }
        ]
      },
      {
        id: 'callouts',
        name: 'Marketplace & Feature Grid',
        keys: [
          { id: 'homepage.features.title', label: 'Features Section Title', type: 'text', default: 'AI & music operations tools for every stage of your career' },
          { id: 'homepage.marketplace.title', label: 'App Marketplace Title', type: 'text', default: 'TuneMavens Music & Creator App Marketplace' },
          { id: 'homepage.marketplace.subtitle', label: 'App Marketplace Subtitle', type: 'richtext', default: 'Modular music business applications powered by unified non-expiring credits.' }
        ]
      }
    ]
  },
  {
    id: 'about',
    name: 'About Page',
    icon: 'ℹ️',
    description: 'Executive heritage, tri-platform story, hours, and artist/label contact desks',
    sections: [
      {
        id: 'story',
        name: 'Our Story & Mission',
        keys: [
          { id: 'about.description', label: 'Header Tagline Paragraph', type: 'richtext', default: 'TuneMavens was founded by an executive team with over 50 years of combined experience in the music business, best-of-breed deep tech, and global entertainment branding.' },
          { id: 'about.story_title', label: 'Story Section Title', type: 'text', default: 'Built by an Executive Team with Over 50 Years Combined Experience' },
          { id: 'about.story_body_1', label: 'Story Paragraph 1', type: 'richtext', default: 'Having navigated major record label boardrooms, architected high-concurrency lossless streaming pipelines, and spearheaded international sync placements, we built TuneMavens to eliminate spreadsheet errors, delayed foreign payouts, and predatory middlemen.' },
          { id: 'about.story_body_2', label: 'Story Paragraph 2', type: 'richtext', default: 'Connected natively across TuneMavens, TuneStream, SyncMavens, and Intermaven, our tri-platform operating system lets catalog metadata, 24-bit audio, and Unified Credits flow seamlessly across continents.' }
        ]
      },
      {
        id: 'contact_info',
        name: 'Contact & Desk Info',
        keys: [
          { id: 'about.email_label', label: 'Email Card Label', type: 'text', default: 'EMAIL US' },
          { id: 'about.email', label: 'Primary Contact Email', type: 'text', default: 'hello@tunemavens.com' },
          { id: 'about.phone_label', label: 'Phone Card Label', type: 'text', default: 'ARTIST & LABEL DESK' },
          { id: 'about.business_hours', label: 'Business Hours Line', type: 'text', default: 'Mon–Sat, 9am–7pm EAT' },
          { id: 'about.based_in', label: 'Based In Location Line', type: 'text', default: 'Nairobi · Lagos · London · Atlanta' }
        ]
      }
    ]
  },
  {
    id: 'tools',
    name: 'AI / Studio Tools Page',
    icon: '🛠️',
    description: 'Music Operations & AI Studio headlines, mastering/split tools, and CTAs',
    sections: [
      {
        id: 'tools_header',
        name: 'Page Header & CTAs',
        keys: [
          { id: 'tools.header', label: 'Tools Page Main Title', type: 'text', default: 'Music Operations & AI Studio Engine' },
          { id: 'tools.subtitle', label: 'Tools Page Subtitle', type: 'richtext', default: 'Master tracks to broadcast LUFS, generate press-ready one-sheets, automate 10,000-bps split cascades, and pitch sync briefs.' },
          { id: 'tools.cta', label: 'CTA Button Text', type: 'text', default: 'Claim 50 Free Credits →' },
          { id: 'tools.cta_desc', label: 'CTA Description Note', type: 'richtext', default: 'Create a free TuneMavens account with 50 non-expiring signup credits. Zero monthly subscription lock-in.' }
        ]
      }
    ]
  },
  {
    id: 'apps',
    name: 'Apps / Distribution Page',
    icon: '📱',
    description: 'Music Operations App Suite & Distribution Marketplace titles and descriptions',
    sections: [
      {
        id: 'apps_header',
        name: 'Marketplace Header',
        keys: [
          { id: 'apps.header', label: 'Marketplace Header Title', type: 'text', default: 'Music Operations App Suite' },
          { id: 'apps.subtitle', label: 'Marketplace Subtitle', type: 'richtext', default: 'Activate specialized music operations apps inside your dashboard — EPK Builder, Catalogue Machine, Split Cascade, Distribution Radar, DJ Pool, and SyncMavens.' }
        ]
      }
    ]
  },
  {
    id: 'pricing',
    name: 'Pricing & Royalties',
    icon: '💳',
    description: 'Unified Non-Expiring Credits, pricing headlines, and localized payment callouts',
    sections: [
      {
        id: 'pricing_callouts',
        name: 'Payment Banners & Methods',
        keys: [
          { id: 'pricing.header', label: 'Pricing Page Header Title', type: 'text', default: 'Unified Non-Expiring Credits & Top-Ups' },
          { id: 'pricing.subtitle', label: 'Pricing Page Subtitle', type: 'richtext', default: '100% usage-based Unified Credits that never expire. Start with 50 free signup credits and top up from KSh 250 ($2.50 USD) anytime.' },
          { id: 'pricing.callout.title', label: 'Payment Callout Banner Title', type: 'text', default: 'Instant M-Pesa STK Push & Global Card Top-Ups' },
          { id: 'pricing.callout.body', label: 'Payment Callout Body', type: 'richtext', default: '1 Credit = KSh 1.00 ($0.01 USD). Credits load automatically the moment your M-Pesa STK push or card payment confirms — and never expire.' },
          { id: 'pricing.payment_methods', label: 'Supported Payment Methods', type: 'text', default: 'M-Pesa STK Push, Visa, Mastercard, PayPal' }
        ]
      }
    ]
  },
  {
    id: 'header_footer',
    name: 'Header & Footer',
    icon: '⚓',
    description: 'Global site address, support phone, tagline, and social media URLs',
    sections: [
      {
        id: 'footer_info',
        name: 'Footer Contact & Tagline',
        keys: [
          { id: 'footer.tagline', label: 'Footer Tagline', type: 'text', default: 'Next-generation music tools built on the shared Intermaven network.' },
          { id: 'footer.contact.phone', label: 'Support Phone Number', type: 'text', default: '+254 700 300 400' },
          { id: 'footer.contact.address', label: 'Postal / Hub Address', type: 'text', default: 'Nairobi, Kenya · Atlanta, USA' }
        ]
      },
      {
        id: 'social_handles',
        name: 'Social Media URLs',
        keys: [
          { id: 'social.instagram', label: 'Instagram URL', type: 'text', default: 'https://instagram.com/tunemavens' },
          { id: 'social.tiktok', label: 'TikTok URL', type: 'text', default: 'https://tiktok.com/@tunemavens' },
          { id: 'social.x', label: 'X (Twitter) URL', type: 'text', default: 'https://x.com/tunemavens' },
          { id: 'social.linkedin', label: 'LinkedIn URL', type: 'text', default: 'https://linkedin.com/company/tunemavens' },
          { id: 'social.youtube', label: 'YouTube URL', type: 'text', default: 'https://youtube.com/@tunemavens' },
          { id: 'social.facebook', label: 'Facebook URL', type: 'text', default: 'https://facebook.com/tunemavens' }
        ]
      }
    ]
  },
  {
    id: 'help_forum',
    name: 'Help & Community',
    icon: '❓',
    description: 'Knowledge Base, AI Claims Desk, and Living Community / Wall of Fame headers',
    sections: [
      {
        id: 'community_headers',
        name: 'Help & Community Headers',
        keys: [
          { id: 'help.header', label: 'Help Center Header', type: 'text', default: 'TuneMavens Knowledge Base & AI Support Desk' },
          { id: 'forum.header', label: 'Community & Wall of Fame Header', type: 'text', default: 'TuneMavens Living Community & Wall of Fame' }
        ]
      }
    ]
  }
];

// Rich Text Formatting Toolbar
function RichTextToolbar({ onFormat, textRef }) {
  const applyTag = (startTag, endTag = '') => {
    const el = textRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    const selected = val.substring(start, end);
    const replacement = `${startTag}${selected || 'text'}${endTag}`;
    onFormat(val.substring(0, start) + replacement + val.substring(end));
  };

  return (
    <div style={{ display: 'flex', gap: '4px', padding: '4px 8px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', borderBottom: 'none', borderRadius: '4px 4px 0 0', flexWrap: 'wrap' }}>
      <button type="button" onClick={() => applyTag('<b>', '</b>')} title="Bold" style={tbBtnStyle}><Bold size={13} /></button>
      <button type="button" onClick={() => applyTag('<i>', '</i>')} title="Italic" style={tbBtnStyle}><Italic size={13} /></button>
      <button type="button" onClick={() => applyTag('<u>', '</u>')} title="Underline" style={tbBtnStyle}><Underline size={13} /></button>
      <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
      <button type="button" onClick={() => applyTag('<em style="color:#c084fc">', '</em>')} title="Artists Purple" style={{ ...tbBtnStyle, color: '#c084fc' }}>Purple</button>
      <button type="button" onClick={() => applyTag('<em style="color:#22d3ee">', '</em>')} title="DJs Cyan" style={{ ...tbBtnStyle, color: '#22d3ee' }}>Cyan</button>
      <button type="button" onClick={() => applyTag('<em style="color:#f59e0b">', '</em>')} title="Labels Amber" style={{ ...tbBtnStyle, color: '#f59e0b' }}>Amber</button>
      <button type="button" onClick={() => applyTag('<em style="color:#f43f5e">', '</em>')} title="Producers Rose" style={{ ...tbBtnStyle, color: '#f43f5e' }}>Rose</button>
      <button type="button" onClick={() => applyTag('<em style="color:#10b981">', '</em>')} title="Global Emerald" style={{ ...tbBtnStyle, color: '#10b981' }}>Emerald</button>
      <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
      <button type="button" onClick={() => applyTag('<br/>', '')} title="Line Break" style={tbBtnStyle}>BR</button>
      <button type="button" onClick={() => applyTag('<a href="#">', '</a>')} title="Link" style={tbBtnStyle}><Link2 size={13} /></button>
    </div>
  );
}

const tbBtnStyle = {
  background: 'none',
  border: 'none',
  color: '#cbd5e1',
  padding: '4px 6px',
  borderRadius: '3px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '11px',
  fontWeight: 'bold'
};

export const PORTAL_META = {
  global: {
    id: 'global',
    label: '🌐 Global / Default',
    shortLabel: 'GLOBAL',
    accent: '#10b981',
    accentBg: 'rgba(16, 185, 129, 0.14)',
    accentBorder: 'rgba(16, 185, 129, 0.35)',
    desc: 'Base TuneMavens fallback content inherited by any portal or region without a specific override.'
  },
  artists: {
    id: 'artists',
    label: '🎤 Artists & Creators',
    shortLabel: 'ARTISTS',
    accent: '#c084fc',
    accentBg: 'rgba(192, 132, 252, 0.14)',
    accentBorder: 'rgba(192, 132, 252, 0.35)',
    desc: 'Independent musicians & vocalists — DSP distribution, interactive EPKs, release splits, tour routing, and fan growth.'
  },
  djs: {
    id: 'djs',
    label: '🎧 DJs & Curators',
    shortLabel: 'DJS',
    accent: '#22d3ee',
    accentBg: 'rgba(34, 211, 238, 0.14)',
    accentBorder: 'rgba(34, 211, 238, 0.35)',
    desc: 'DJs, selectors & event promoters — DJ promo pools, mix press kits, club/festival bookings, and VIP guest lists.'
  },
  labels: {
    id: 'labels',
    label: '💿 Labels & A&R',
    shortLabel: 'LABELS',
    accent: '#f59e0b',
    accentBg: 'rgba(245, 158, 11, 0.14)',
    accentBorder: 'rgba(245, 158, 11, 0.35)',
    desc: 'Record labels, managers & distributors — multi-artist rosters, ISRC/UPC catalog management, automated royalty statements, and bulk payouts.'
  },
  producers: {
    id: 'producers',
    label: '🎛️ Producers & Sync',
    shortLabel: 'PRODUCERS',
    accent: '#f43f5e',
    accentBg: 'rgba(244, 63, 94, 0.14)',
    accentBorder: 'rgba(244, 63, 94, 0.35)',
    desc: 'Beatmakers, studios & composers — split sheets, stem vaults, SyncMavens TV/film licensing briefs, and session invoicing.'
  }
};

// Built-in TuneMavens portal fallbacks matching seed_cms_keys.py
export const PORTAL_FALLBACKS = {
  artists: {
    'homepage.hero.slide1.badge': 'For Independent Artists & Vocalists · 181+ DSPs',
    'homepage.hero.slide1.title': 'Release worldwide.<br/><em style="color:#c084fc">Own 100% of your sound.</em>',
    'homepage.hero.slide1.subtitle': 'Deliver lossless masters to World Standards, Apple Music, Boomplay, and TuneStream, launch living EPK web worlds, and route tour dates from one artist studio.',
    'homepage.hero.slide1.b1': 'Launch Artist Studio',
    'homepage.hero.slide1.b1link': '/for/creator',
    'homepage.hero.slide1.b2': 'Build My EPK',
    'homepage.hero.slide1.b2link': '/apps',
    'homepage.hero.slide1.image': '/heroes/hero_music_1.png',
    'homepage.hero.slide2.badge': 'Interactive EPKs & Direct Fan Support',
    'homepage.hero.slide2.title': 'Living press kits.<br/><em style="color:#c084fc">Booked in one click.</em>',
    'homepage.hero.slide2.subtitle': 'Replace static PDFs with custom-domain EPK web worlds featuring 60fps lossless waveforms, verified tour riders, and instant M-Pesa or card fan tips.',
    'homepage.hero.slide2.b1': 'Create Artist EPK',
    'homepage.hero.slide2.b1link': '/epk',
    'homepage.hero.slide2.b2': 'Distribution Options',
    'homepage.hero.slide2.b2link': '/distribution',
    'homepage.hero.slide2.image': '/heroes/ndufo_hero_slide1_retina.jpg',
    'homepage.hero.slide3.badge': 'Global Tours, Concerts & VIP Ticketing',
    'homepage.hero.slide3.title': 'Sell out venues.<br/><em style="color:#c084fc">Fund your next tour.</em>',
    'homepage.hero.slide3.subtitle': 'Launch RSVP & paid concert passes, connect M-Pesa POS at the merch table, and unlock non-recourse Tour Capital advances.',
    'homepage.hero.slide3.b1': 'Explore Tours & Events',
    'homepage.hero.slide3.b1link': '/tours',
    'homepage.hero.slide3.b2': 'Tour Capital Vault',
    'homepage.hero.slide3.b2link': '/tour-capital',
    'homepage.hero.slide3.image': '/heroes/hero_music_4.png',
    'homepage.hero.slide4.badge': 'TuneStream 24-Bit Lossless Streaming',
    'homepage.hero.slide4.title': 'Zero monthly traps.<br/><em style="color:#c084fc">Direct fan economy.</em>',
    'homepage.hero.slide4.subtitle': 'Fans stream your 24-bit FLAC masters ad-free on TuneStream and tip you mid-track with non-expiring Unified Credits.',
    'homepage.hero.slide4.b1': 'Open TuneStream',
    'homepage.hero.slide4.b1link': '/stream',
    'homepage.hero.slide4.b2': 'Artist Pricing',
    'homepage.hero.slide4.b2link': '/pricing',
    'homepage.hero.slide4.image': '/heroes/hero_music_2.png',
    'homepage.features.title': 'Release, branding, EPK & tour tools built for independent artists',
    'homepage.marketplace.title': 'Artist & Vocalist Studio Marketplace',
    'homepage.marketplace.subtitle': 'Activate EPK Builder, Catalogue Machine, Split Cascade, Smart CRM, and Distribution Radar.',
    'about.description': 'TuneMavens equips independent recording artists and vocalists with major-label infrastructure — 181+ DSP delivery, dynamic EPK web worlds, and instant Split Cascade payouts — while preserving 100% master ownership.',
    'about.story_title': 'Why We Built TuneMavens for Independent Artists',
    'about.story_body_1': 'Too many brilliant artists lose momentum stitching together separate distributors, PDF press kits, manual royalty spreadsheets, and recurring SaaS subscriptions that drain budgets between releases.',
    'about.story_body_2': 'With TuneMavens, your release catalog powers your live EPK, streams in 24-bit FLAC on TuneStream with 1-tap fan tipping, and pitches directly to SyncMavens supervisors.',
    'about.email_label': 'ARTIST ONBOARDING',
    'about.email': 'artists@tunemavens.com',
    'about.phone_label': 'ARTIST RELATIONS DESK',
    'about.business_hours': 'Mon–Sat, 9am–7pm EAT',
    'about.based_in': 'Nairobi · Lagos · Johannesburg · London · Atlanta',
    'tools.header': 'AI Studio, Mastering & EPK Tools for Artists',
    'tools.subtitle': 'Generate Artist One-Sheets, master singles in 24-bit, design release artwork, and launch custom-domain EPKs.',
    'tools.cta': 'Launch Artist Studio Free →',
    'tools.cta_desc': 'Sign up free to test AI mastering, Artist One-Sheets, EPK themes, and global DSP release prep.',
    'apps.header': 'Artist & Creator Workspace Apps',
    'apps.subtitle': 'Everything an independent artist needs from bedroom demo to global DSP release and arena tour.',
    'pricing.header': 'Artist & Creator Credit Packs — Zero Monthly Subscriptions',
    'pricing.subtitle': 'Pay only when you master a single, launch a custom-domain EPK, or pitch a track — zero recurring subscription drain.',
    'pricing.callout.title': 'Instant Artist Top-Ups via M-Pesa or Card',
    'pricing.callout.body': 'Load 250 to 5,000 non-expiring credits via M-Pesa STK Push or card to unlock AI mastering, EPKs, and DSP delivery.',
    'pricing.payment_methods': 'M-Pesa STK Push, Visa, Mastercard, PayPal',
    'footer.tagline': 'Empowering independent recording artists & vocalists worldwide.',
    'footer.contact.phone': '+254 700 300 401',
    'footer.contact.address': 'TuneMavens Artist Studios · Nairobi & Atlanta',
    'social.instagram': 'https://instagram.com/tunemavens',
    'social.tiktok': 'https://tiktok.com/@tunemavens',
    'social.x': 'https://x.com/tunemavens',
    'social.linkedin': 'https://linkedin.com/company/tunemavens',
    'social.youtube': 'https://youtube.com/@tunemavens',
    'social.facebook': 'https://facebook.com/tunemavens',
    'help.header': 'Artist Release, EPK & Royalty Support Center',
    'forum.header': 'Artists, Vocalists & Songwriters Community'
  },
  djs: {
    'homepage.hero.slide1.badge': 'Verified DJ Promo Pool & Mix Clearances',
    'homepage.hero.slide1.title': 'Command the booth.<br/><em style="color:#22d3ee">Monetize every mix.</em>',
    'homepage.hero.slide1.subtitle': 'Access pre-cleared 24-bit club dubplates, run automated track extraction & IP clearances on continuous mixes, and manage festival bookings & VIP guest lists.',
    'homepage.hero.slide1.b1': 'Open DJ Promo Pool',
    'homepage.hero.slide1.b1link': '/for/dj',
    'homepage.hero.slide1.b2': 'Clear a DJ Mix',
    'homepage.hero.slide1.b2link': '/apps',
    'homepage.hero.slide1.image': '/heroes/hero_music_4.png',
    'homepage.hero.slide2.badge': 'Sovereign DJ Mix Monetization',
    'homepage.hero.slide2.title': 'Drop exclusive crates.<br/><em style="color:#22d3ee">Every producer paid.</em>',
    'homepage.hero.slide2.subtitle': 'Upload continuous mixes, extract tracklists automatically, secure 1-click IP owner clearances, and unlock legal commercial streaming & downloads.',
    'homepage.hero.slide2.b1': 'Upload DJ Mix',
    'homepage.hero.slide2.b1link': '/for/dj',
    'homepage.hero.slide2.b2': 'Explore DJ Pool',
    'homepage.hero.slide2.b2link': '/apps',
    'homepage.hero.slide2.image': '/heroes/hero_music_2.png',
    'homepage.hero.slide3.badge': 'Club Residencies, Festivals & VIP Guest Lists',
    'homepage.hero.slide3.title': 'Pack the dancefloor.<br/><em style="color:#22d3ee">Own the night.</em>',
    'homepage.hero.slide3.subtitle': 'Publish verified DJ press kits, coordinate promoter riders, run capacity-gated VIP RSVPs, and track global airplay spins.',
    'homepage.hero.slide3.b1': 'Book Events & RSVPs',
    'homepage.hero.slide3.b1link': '/events',
    'homepage.hero.slide3.b2': 'DJ EPK Studio',
    'homepage.hero.slide3.b2link': '/epk',
    'homepage.hero.slide3.image': '/heroes/ndufo_hero_slide3_retina.jpg',
    'homepage.hero.slide4.badge': 'Connected Club, Radio & Stream Network',
    'homepage.hero.slide4.title': 'From club crate<br/><em style="color:#22d3ee">to global stream.</em>',
    'homepage.hero.slide4.subtitle': 'Syndicate mixes across TuneStream 24-bit radio nodes, build Smart CRM fan lists, and earn affiliate partner commissions.',
    'homepage.hero.slide4.b1': 'Launch DJ Console',
    'homepage.hero.slide4.b1link': '/dashboard?role=dj',
    'homepage.hero.slide4.b2': 'Affiliate Network',
    'homepage.hero.slide4.b2link': '/affiliates',
    'homepage.hero.slide4.image': '/heroes/hero_music_1.png',
    'homepage.features.title': 'Lossless promo pools, mix clearances & booking tools for DJs',
    'homepage.marketplace.title': 'DJ Pool, Mix & Event App Suite',
    'homepage.marketplace.subtitle': 'Activate DJ Promo Pool, DJ Mix Extraction & Clearances, Smart CRM, and Live Event Ticketing.',
    'about.description': 'TuneMavens empowers club selectors, radio DJs, and festival curators with 24-bit WAV/FLAC promo pools, automated mix tracklist extraction, and sovereign IP clearance contracts.',
    'about.story_title': 'Building the First Sovereign DJ Mix & Promo Ecosystem',
    'about.story_body_1': 'DJs break hits across every continent yet face constant takedowns on mixes and fragmented promo links. TuneMavens solves mix monetization by routing automated micro-splits to every underlying rights holder.',
    'about.story_body_2': 'From Nairobi and Lagos club booths to London and Berlin festival stages, verified DJs curate crates, clear mixes legally, and build direct fan communities in one console.',
    'about.email_label': 'DJ CURATOR RELATIONS',
    'about.email': 'djs@tunemavens.com',
    'about.phone_label': 'DJ POOL & BOOKINGS DESK',
    'about.business_hours': 'Tue–Sun, 12pm–10pm EAT (Club & Event Support)',
    'about.based_in': 'Nairobi · Johannesburg · Lagos · London · Ibiza',
    'tools.header': 'Mix Extraction, Promo & Booking Tools for DJs',
    'tools.subtitle': 'Auto-extract set tracklists, generate festival flyers & show promos, and clear mixes with 1-click rights routing.',
    'tools.cta': 'Open DJ Tools Free →',
    'tools.cta_desc': 'Sign up free to access verified DJ pool drops, automated mix tracklist extraction, and event promotion.',
    'apps.header': 'DJ Pool, Mix Clearance & Live Commerce Apps',
    'apps.subtitle': 'Everything a modern DJ or curator needs to source lossless exclusives, clear mixes, and pack venues.',
    'pricing.header': 'DJ Crate, Mix Clearance & Promoter Credit Packs',
    'pricing.subtitle': 'Flexible non-expiring credits for lossless promo downloads, automated mix tracklist clearances, and event blasts.',
    'pricing.callout.title': 'Top Up DJ Crate Credits in Seconds via M-Pesa or Card',
    'pricing.callout.body': 'Load non-expiring credits via M-Pesa or card to clear DJ mixes, download 24-bit club stems, and promote events.',
    'pricing.payment_methods': 'M-Pesa STK Push, Visa, Mastercard, PayPal',
    'footer.tagline': 'Powering club selectors, radio curators & sovereign DJ mixes.',
    'footer.contact.phone': '+254 700 300 402',
    'footer.contact.address': 'TuneDJ Curator Lounge · Nairobi, Lagos & London',
    'social.instagram': 'https://instagram.com/tunedjpool',
    'social.tiktok': 'https://tiktok.com/@tunedj',
    'social.x': 'https://x.com/tunedj',
    'social.linkedin': 'https://linkedin.com/company/tunemavens',
    'social.youtube': 'https://youtube.com/@tunemavens',
    'social.facebook': 'https://facebook.com/tunemavens',
    'help.header': 'DJ Pool, Mix Clearance & Event Support Center',
    'forum.header': 'Global DJs, Selectors & Promoters Hub'
  },
  labels: {
    'homepage.hero.slide1.badge': 'Record Label Console · Multi-Artist Catalog OS',
    'homepage.hero.slide1.title': 'Scale your roster.<br/><em style="color:#f59e0b">Automate every royalty.</em>',
    'homepage.hero.slide1.subtitle': 'Onboard multi-artist rosters, govern ISRC/UPC catalogs, parse DSP statements automatically, and execute instant Split Cascade payouts with zero spreadsheets.',
    'homepage.hero.slide1.b1': 'Open Label Console',
    'homepage.hero.slide1.b1link': '/for/label',
    'homepage.hero.slide1.b2': 'Label Plans',
    'homepage.hero.slide1.b2link': '/pricing',
    'homepage.hero.slide1.image': '/heroes/hero_music_2.png',
    'homepage.hero.slide2.badge': 'Recoupment Waterfalls & Multi-Seat A&R',
    'homepage.hero.slide2.title': 'Transparent recoupment.<br/><em style="color:#f59e0b">Zero Cross-Collateral.</em>',
    'homepage.hero.slide2.subtitle': 'Track catalogue acquisitions, publishing advances, and master splits with double-entry ledger precision and instant partner statements.',
    'homepage.hero.slide2.b1': 'Manage Roster Splits',
    'homepage.hero.slide2.b1link': '/for/label',
    'homepage.hero.slide2.b2': 'Publishing Admin',
    'homepage.hero.slide2.b2link': '/publishing',
    'homepage.hero.slide2.image': '/heroes/hero_music_1.png',
    'homepage.hero.slide3.badge': '181+ DSP DDEX ERN 4.3 Distribution',
    'homepage.hero.slide3.title': 'Deliver everywhere.<br/><em style="color:#f59e0b">181+ global DSPs.</em>',
    'homepage.hero.slide3.subtitle': 'Batch-ingest entire label catalogs with automated ISRC/UPC validation, -14 LUFS loudness checks, and priority DSP pitching.',
    'homepage.hero.slide3.b1': 'Start Bulk Ingest',
    'homepage.hero.slide3.b1link': '/distribution',
    'homepage.hero.slide3.b2': 'Catalogue Machine',
    'homepage.hero.slide3.b2link': '/apps',
    'homepage.hero.slide3.image': '/heroes/hero_music_3.png',
    'homepage.hero.slide4.badge': 'Unified Label, Publishing & Sync Infrastructure',
    'homepage.hero.slide4.title': 'One executive OS.<br/><em style="color:#f59e0b">Total catalog clarity.</em>',
    'homepage.hero.slide4.subtitle': 'Connect distribution, global PRO/CMO publishing administration, corporate brand flights, and M-Pesa/Stripe settlements.',
    'homepage.hero.slide4.b1': 'Explore Label Suite',
    'homepage.hero.slide4.b1link': '/dashboard?role=label',
    'homepage.hero.slide4.b2': 'Executive Heritage',
    'homepage.hero.slide4.b2link': '/about',
    'homepage.hero.slide4.image': '/heroes/hero_music_4.png',
    'homepage.features.title': 'Multi-artist catalog, split ledger & DSP tools for record labels',
    'homepage.marketplace.title': 'Record Label & A&R Operations Suite',
    'homepage.marketplace.subtitle': 'Activate Multi-Seat Roster Management, Catalogue Acquisitions, Bulk DDEX Distro, and Publishing Admin.',
    'about.description': 'TuneMavens provides record labels, distributors, and artist managers with double-entry royalty ledgers, bulk DDEX catalog operations, recoupment tracking, and instant multi-rail payouts.',
    'about.story_title': 'Institutional Clarity for Independent & Major Labels',
    'about.story_body_1': 'Modern record labels need real-time visibility across master splits, publishing mechanicals, advance recoupment, and 181+ DSP deliveries without waiting quarters for opaque spreadsheets.',
    'about.story_body_2': 'Whether managing 5 breakout acts or 5,000 catalog ISRCs, TuneMavens automates partner statements, enforces zero cross-collateralization, and settles payouts in seconds.',
    'about.email_label': 'LABEL & DISTRIBUTION DESK',
    'about.email': 'labels@tunemavens.com',
    'about.phone_label': 'LABEL & A&R EXECUTIVE DESK',
    'about.business_hours': 'Mon–Fri, 8am–6pm EAT / GMT',
    'about.based_in': 'Nairobi · London · New York · Atlanta · Lagos',
    'tools.header': 'A&R, Catalog & Royalty Automation Tools for Labels',
    'tools.subtitle': 'Validate bulk DDEX metadata, generate A&R release rollouts, draft deal contracts, and audit roster statements.',
    'tools.cta': 'Start Label Workspace →',
    'tools.cta_desc': 'Open your label console to test multi-artist catalog ingestion, Split Cascade ledgers, and contract templates.',
    'apps.header': 'Record Label, Distro & Royalty Ledger Apps',
    'apps.subtitle': 'Enterprise multi-artist roster governance, DDEX distribution, recoupment waterfalls, and Smart CRM.',
    'pricing.header': 'Multi-Seat Record Label & Enterprise Roster Packages',
    'pricing.subtitle': 'Scale from 5-seat indie label floors (5,000 credits) to 20,000-credit enterprise catalog & bulk B2C payout tiers.',
    'pricing.callout.title': 'Corporate Label Billing via M-Pesa B2B, Bank Wire, or Card',
    'pricing.callout.body': 'Fund team seats, bulk ISRC catalog ingests, and automated artist split disbursements with instant tax-ready receipts.',
    'pricing.payment_methods': 'M-Pesa B2B/B2C, Corporate Card, Bank Wire / ACH, PayPal',
    'footer.tagline': 'Institutional catalog & royalty infrastructure for modern record labels.',
    'footer.contact.phone': '+254 700 300 403',
    'footer.contact.address': 'TuneLabel Executive Desk · Nairobi, London & Atlanta',
    'social.instagram': 'https://instagram.com/tunelabel',
    'social.tiktok': 'https://tiktok.com/@tunemavens',
    'social.x': 'https://x.com/tunemavens',
    'social.linkedin': 'https://linkedin.com/company/tunemavens',
    'social.youtube': 'https://youtube.com/@tunemavens',
    'social.facebook': 'https://facebook.com/tunemavens',
    'help.header': 'Record Label, DDEX & Bulk Payout Support Center',
    'forum.header': 'Label Executives, Managers & A&R Network'
  },
  producers: {
    'homepage.hero.slide1.badge': 'Beatmakers, Studios & SyncMavens Licensing',
    'homepage.hero.slide1.title': 'Clear your stems.<br/><em style="color:#f43f5e">Land global syncs.</em>',
    'homepage.hero.slide1.subtitle': 'Lock in studio split sheets before leaving the session, store 24-bit/96kHz multitrack stems, and pitch pre-cleared cues directly to TV, film, and game supervisors.',
    'homepage.hero.slide1.b1': 'Browse Sync Briefs',
    'homepage.hero.slide1.b1link': '/sync-placement',
    'homepage.hero.slide1.b2': 'Open Stem Vault',
    'homepage.hero.slide1.b2link': '/apps',
    'homepage.hero.slide1.image': '/heroes/hero_music_3.png',
    'homepage.hero.slide2.badge': '10,000-Basis-Point Session Split Sheets',
    'homepage.hero.slide2.title': 'Sign studio splits.<br/><em style="color:#f43f5e">Protect your points.</em>',
    'homepage.hero.slide2.subtitle': 'Execute cryptographically audited split agreements with vocalists and co-writers so your producer royalties flow automatically from day one.',
    'homepage.hero.slide2.b1': 'Draft Split Sheet',
    'homepage.hero.slide2.b1link': '/apps',
    'homepage.hero.slide2.b2': 'Session Contracts',
    'homepage.hero.slide2.b2link': '/apps',
    'homepage.hero.slide2.image': '/heroes/ndufo_hero_slide2_retina.jpg',
    'homepage.hero.slide3.badge': 'Direct Hollywood, Netflix & Gaming Sync Briefs',
    'homepage.hero.slide3.title': 'One-stop clearance.<br/><em style="color:#f43f5e">Instant sync escrow.</em>',
    'homepage.hero.slide3.subtitle': 'Deliver broadcast-ready main, instrumental, acapella, and 24-bit stem bundles with PRO-ready cue sheets and milestone escrow.',
    'homepage.hero.slide3.b1': 'Pitch SyncMavens',
    'homepage.hero.slide3.b1link': '/sync-placement',
    'homepage.hero.slide3.b2': 'Supervisor Desk',
    'homepage.hero.slide3.b2link': '/for/supervisor',
    'homepage.hero.slide3.image': '/heroes/hero_music_1.png',
    'homepage.hero.slide4.badge': 'AI Mastering, Stems & Publishing Collection',
    'homepage.hero.slide4.title': 'Master in 24-bit.<br/><em style="color:#f43f5e">Collect worldwide.</em>',
    'homepage.hero.slide4.subtitle': 'Register compositions across global PROs/CMOs with CWR export while monetizing beat packs, stems, and sync placements.',
    'homepage.hero.slide4.b1': 'Register Works',
    'homepage.hero.slide4.b1link': '/publishing',
    'homepage.hero.slide4.b2': 'AI Studio Tools',
    'homepage.hero.slide4.b2link': '/tools',
    'homepage.hero.slide4.image': '/heroes/hero_music_3.png',
    'homepage.features.title': 'Stem vaults, studio split sheets & sync pitching for producers',
    'homepage.marketplace.title': 'Producer, Mastering & Sync App Suite',
    'homepage.marketplace.subtitle': 'Activate SyncMavens Briefs, Lossless Stem Vault, MyContracts Escrow, and CWR Publishing Registration.',
    'about.description': 'TuneMavens & SyncMavens connect music producers, beatmakers, and studio engineers directly to TV, film, advertising, and gaming sync briefs with pre-cleared stems and session escrow.',
    'about.story_title': 'Protecting Producer Points & Unlocking Global Sync',
    'about.story_body_1': 'Producers are the sonic architects of modern music, yet unexecuted split sheets and scattered stem drives cost beatmakers millions in unclaimed publishing and sync licensing fees.',
    'about.story_body_2': 'Every stem uploaded to TuneMavens is loud-checked, bound to verified basis-point splits, and ready for instant one-stop clearance on SyncMavens.',
    'about.email_label': 'SYNC & PRODUCER CLEARANCE',
    'about.email': 'sync@tunemavens.com',
    'about.phone_label': 'SYNCMAVENS & CLEARANCE DESK',
    'about.business_hours': 'Mon–Fri, 9am–7pm EAT / PT',
    'about.based_in': 'Los Angeles · Atlanta · London · Nairobi · Lagos',
    'tools.header': 'LUFS Mastering, Split Sheets & Sync Tools for Producers',
    'tools.subtitle': 'Calibrate studio stems, execute co-writer split agreements, export CWR publishing files, and craft supervisor pitches.',
    'tools.cta': 'Open Producer Studio →',
    'tools.cta_desc': 'Sign up free to lock in session split sheets, organize lossless stems, and audition live SyncMavens briefs.',
    'apps.header': 'SyncMavens, Stem Vault & Publishing Apps',
    'apps.subtitle': 'End-to-end stem management, co-writer split execution, PRO publishing registration, and sync escrow.',
    'pricing.header': 'Studio Mastering, Stem Vault & Sync Pitch Packages',
    'pricing.subtitle': 'Keep credits on standby for 24-bit stem storage, escrow split contracts, and priority SyncMavens supervisor submissions.',
    'pricing.callout.title': 'Instant Studio & Sync Credit Top-Ups via M-Pesa or Card',
    'pricing.callout.body': 'Unlock lossless multitrack stem hosting, escrow producer agreements, and priority TV/film sync brief submissions.',
    'pricing.payment_methods': 'M-Pesa, Stripe, Visa, Mastercard, PayPal',
    'footer.tagline': 'Connecting studio producers & beatmakers to global sync licensing.',
    'footer.contact.phone': '+254 700 300 404',
    'footer.contact.address': 'SyncMavens Licensing Suite · Los Angeles, London & Nairobi',
    'social.instagram': 'https://instagram.com/syncmavens',
    'social.tiktok': 'https://tiktok.com/@syncmavens',
    'social.x': 'https://x.com/syncmavens',
    'social.linkedin': 'https://linkedin.com/company/syncmavens',
    'social.youtube': 'https://youtube.com/@syncmavens',
    'social.facebook': 'https://facebook.com/syncmavens',
    'help.header': 'Producer Splits, Stems & Sync Licensing Help Desk',
    'forum.header': 'Producers, Engineers & Sync Supervisors Forum'
  }
};

// ── Interactive Live Hero Carousel Preview Component ────────────────
function LiveHeroPreview({ slideNum, slideData, activePortal }) {
  const portalMeta = PORTAL_META[activePortal] || PORTAL_META.global;
  const defaultImg = `/heroes/hero_music_${((slideNum - 1) % 4) + 1}.png`;
  const bgImg = slideData.image || defaultImg;

  return (
    <div style={{
      position: 'relative',
      borderRadius: '8px',
      overflow: 'hidden',
      border: `1px solid ${portalMeta.accentBorder}`,
      minHeight: '220px',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      backgroundImage: `linear-gradient(rgba(8, 9, 13, 0.72), rgba(8, 9, 13, 0.86)), url(${bgImg})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center top',
      marginBottom: '20px',
      transition: 'all 0.2s ease'
    }}>
      <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0,0,0,0.72)', border: `1px solid ${portalMeta.accentBorder}`, borderRadius: '4px', padding: '3px 8px', fontSize: '10px', fontWeight: 'bold', color: portalMeta.accent }}>
        <Eye size={12} /> LIVE PREVIEW (SLIDE {slideNum} · {portalMeta.shortLabel})
      </div>

      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: portalMeta.accentBg, border: `1px solid ${portalMeta.accentBorder}`, borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: 'bold', color: portalMeta.accent, width: 'fit-content', marginBottom: '10px' }}>
        <span>●</span> {slideData.badge || 'Now live'}
      </div>

      <h3
        style={{ fontSize: '22px', fontWeight: '800', margin: '0 0 8px', color: '#ffffff', lineHeight: 1.2 }}
        dangerouslySetInnerHTML={{ __html: slideData.title || 'Hero Slide Headline' }}
      />

      <p style={{ fontSize: '13px', color: '#cbd5e1', margin: '0 0 16px', maxWidth: '560px', lineHeight: 1.45 }}>
        {slideData.subtitle || 'Hero slide description paragraph preview.'}
      </p>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <span style={{ padding: '8px 16px', background: portalMeta.accent, color: '#000000', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
          {slideData.b1 || 'Primary CTA'} →
        </span>
        <span style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)', color: '#ffffff', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>
          {slideData.b2 || 'Secondary CTA'}
        </span>
      </div>
    </div>
  );
}

function CMSEditor({ addToast }) {
  const toastRef = useRef(addToast);
  toastRef.current = addToast;

  // Navigation & Portal Selection
  const [activePortal, setActivePortal] = useState('global');
  const [activeTab, setActiveTab] = useState('homepage');
  const [activeRegion, setActiveRegion] = useState('DEFAULT');
  const [previewSlideNum, setPreviewSlideNum] = useState(1);

  // CMS Keys & Media Data
  const [cmsKeys, setCmsKeys] = useState({});
  const [mediaList, setMediaList] = useState([]);
  const [mediaFilterCategory, setMediaFilterCategory] = useState('all');
  const [mediaSearch, setMediaSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingKeyId, setSavingKeyId] = useState(null);
  const [savedSuccessKeyId, setSavedSuccessKeyId] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Currently Focused Key in Editor
  const [focusedKeyId, setFocusedKeyId] = useState('homepage.hero.slide1.title');

  // Scoped Per-Key Draft Values (`${portal}::${region}::${keyId}`)
  const [keyDrafts, setKeyDrafts] = useState({});

  // Media Upload & Replace State
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [targetPickerKeyId, setTargetPickerKeyId] = useState(null);
  const [replacingAssetId, setReplacingAssetId] = useState(null);

  // AI Assistant Modal State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiTargetKeyId, setAiTargetKeyId] = useState(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState('hype');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');

  // History Modal
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyKeyId, setHistoryKeyId] = useState('homepage.hero.slide1.title');
  const [historyList, setHistoryList] = useState([]);

  // Raw Keys Search
  const [rawSearch, setRawSearch] = useState('');

  const textareaRef = useRef(null);
  const replaceFileInputRef = useRef(null);

  // Fetch CMS Keys & Media Catalog (NEVER pre-populate keyDrafts here!)
  const loadData = async () => {
    setLoading(true);
    try {
      const [keysRes, mediaRes] = await Promise.all([
        api.get('/api/admin/cms').catch(() => ({ data: { keys: [] } })),
        api.get('/api/admin/cms/media').catch(() => ({ data: { media: [] } }))
      ]);

      const keysArray = keysRes.data?.keys || [];
      const keysMap = {};
      keysArray.forEach((k) => {
        const id = k._id || k.key;
        keysMap[id] = k;
      });
      setCmsKeys(keysMap);
      setMediaList(mediaRes.data?.media || []);
    } catch (err) {
      console.error('Failed to load CMS data:', err);
      setMsg({ type: 'error', text: 'Error connecting to Mother-CMS backend' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectKey = (keyId) => {
    setFocusedKeyId(keyId);
  };

  const getDraftScopeKey = (kId, portal = activePortal, region = activeRegion) =>
    `${portal}::${region}::${kId}`;

  const setScopedDraft = (kId, val) => {
    const scopeKey = getDraftScopeKey(kId);
    setKeyDrafts((prev) => ({ ...prev, [scopeKey]: val }));
  };

  const clearScopedDraft = (kId, portal = activePortal, region = activeRegion) => {
    const scopeKey = getDraftScopeKey(kId, portal, region);
    setKeyDrafts((prev) => {
      if (!(scopeKey in prev)) return prev;
      const next = { ...prev };
      delete next[scopeKey];
      return next;
    });
  };

  const getResolvedInfo = (kId, fallbackDef = '') => {
    const scopeKey = getDraftScopeKey(kId);
    if (keyDrafts[scopeKey] !== undefined && keyDrafts[scopeKey] !== null) {
      return { value: keyDrafts[scopeKey], source: 'Unsaved Draft', isDraft: true };
    }
    const kObj = cmsKeys[kId];
    const reg = activeRegion === 'DEFAULT' ? '' : activeRegion;

    if (activePortal !== 'global') {
      const pObj = kObj?.portals?.[activePortal];
      if (pObj) {
        if (reg && pObj[reg] !== undefined && pObj[reg] !== '') {
          return { value: pObj[reg], source: `${activePortal.toUpperCase()} · ${reg} Override`, isDraft: false };
        }
        if (pObj.default !== undefined && pObj.default !== '') {
          return { value: pObj.default, source: `${activePortal.toUpperCase()} Portal`, isDraft: false };
        }
      }
      const builtinPortalVal = PORTAL_FALLBACKS[activePortal]?.[kId];
      if (builtinPortalVal !== undefined) {
        return { value: builtinPortalVal, source: `${activePortal.toUpperCase()} Default`, isDraft: false };
      }
    }

    if (kObj) {
      if (reg && kObj.regions?.[reg] !== undefined && kObj.regions[reg] !== '') {
        return { value: kObj.regions[reg], source: `Global · ${reg} Region`, isDraft: false };
      }
      if (kObj.default !== undefined && kObj.default !== null) {
        return {
          value: kObj.default,
          source: activePortal === 'global' ? 'Global Default' : 'Inherited from Global',
          isDraft: false
        };
      }
    }
    return { value: fallbackDef, source: 'System Fallback', isDraft: false };
  };

  const getResolvedValue = (kId, fallbackDef = '') => getResolvedInfo(kId, fallbackDef).value;

  const notifyPublicCmsUpdated = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tunemavens:cms-updated'));
    }
  };

  // 1-Click Per-Field Save Handler (strict portal isolation!)
  const handleSaveSingleKey = async (keyId, currentVal, fallbackDef = '') => {
    setSavingKeyId(keyId);
    setSavedSuccessKeyId(null);
    setMsg({ type: '', text: '' });
    try {
      const existingObj = cmsKeys[keyId] || {};
      const baseDefault = existingObj.default !== undefined ? existingObj.default : fallbackDef;
      const payload = {
        default: (activePortal === 'global' && activeRegion === 'DEFAULT') ? currentVal : baseDefault,
        description: existingObj.description || `Key for ${keyId}`,
        regions: { ...(existingObj.regions || {}) },
        portals: { ...(existingObj.portals || {}) }
      };

      if (activePortal !== 'global') {
        payload.portals = {
          ...payload.portals,
          [activePortal]: {
            ...(payload.portals?.[activePortal] || {}),
            [activeRegion === 'DEFAULT' ? 'default' : activeRegion]: currentVal
          }
        };
      } else if (activeRegion !== 'DEFAULT') {
        payload.regions = {
          ...payload.regions,
          [activeRegion]: currentVal
        };
      }

      const res = await api.put(`/api/admin/cms/${encodeURIComponent(keyId)}`, payload);
      const savedObj = res.data;
      setCmsKeys((prev) => ({ ...prev, [keyId]: savedObj }));
      clearScopedDraft(keyId);
      setSavedSuccessKeyId(keyId);
      notifyPublicCmsUpdated();
      if (toastRef.current) {
        toastRef.current('CMS Saved', `Updated ${keyId} (${activePortal.toUpperCase()})`, 'success');
      }
      setTimeout(() => setSavedSuccessKeyId(null), 3000);
    } catch (err) {
      const errMsg = err.response?.data?.detail || `Failed to save "${keyId}"`;
      setMsg({ type: 'error', text: errMsg });
      if (toastRef.current) toastRef.current('CMS Save Error', errMsg, 'error');
    } finally {
      setSavingKeyId(null);
    }
  };

  // Ask AI Generation Handler
  const handleOpenAiAssistant = (keyId) => {
    setAiTargetKeyId(keyId);
    setAiPrompt('');
    setAiSuggestion('');
    setAiModalOpen(true);
  };

  const handleGenerateAiCopy = async () => {
    if (!aiTargetKeyId) return;
    setAiGenerating(true);
    setAiSuggestion('');
    try {
      const currentVal = getResolvedValue(aiTargetKeyId, '');
      const payload = {
        key_id: aiTargetKeyId,
        current_text: currentVal,
        prompt: aiPrompt,
        tone: aiTone,
        target_portal: activePortal
      };
      const res = await api.post('/api/ai/cms-assist', payload);
      setAiSuggestion(res.data?.suggestion || '');
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'AI Generation failed.';
      setMsg({ type: 'error', text: errMsg });
      if (toastRef.current) toastRef.current('AI Copywriter Error', errMsg, 'error');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleApplyAiSuggestion = () => {
    if (!aiTargetKeyId || !aiSuggestion) return;
    setScopedDraft(aiTargetKeyId, aiSuggestion);
    setAiModalOpen(false);
  };

  const handleMediaFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingMedia(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const payload = {
          name: file.name,
          data_url: reader.result,
          file_type: file.type.startsWith('image/') ? 'image' : 'file',
          category: 'site-assets'
        };
        const res = await api.post('/api/admin/cms/media', payload);
        setMediaList((prev) => [res.data, ...prev]);
        setMsg({ type: 'success', text: `Uploaded site media asset "${file.name}"!` });
        if (toastRef.current) toastRef.current('Asset Uploaded', file.name, 'success');
      } catch (err) {
        setMsg({ type: 'error', text: 'Failed to upload site media file' });
      } finally {
        setUploadingMedia(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReplaceAssetTrigger = (assetId) => {
    setReplacingAssetId(assetId);
    if (replaceFileInputRef.current) {
      replaceFileInputRef.current.click();
    }
  };

  const handleReplaceAssetFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !replacingAssetId) return;

    const targetId = replacingAssetId;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const newUrl = reader.result;
        await api.put(`/api/admin/cms/media/${encodeURIComponent(targetId)}`, {
          data_url: newUrl,
          name: file.name
        }).catch(() => {});
        setMediaList((prev) => prev.map((m) => (m.id === targetId ? { ...m, url: newUrl } : m)));
        setMsg({ type: 'success', text: 'Replaced media asset image successfully!' });
        if (toastRef.current) toastRef.current('Asset Replaced', file.name, 'success');
      } catch (_) {
        setMsg({ type: 'error', text: 'Failed to replace image' });
      } finally {
        setReplacingAssetId(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteMedia = async (assetId) => {
    if (!window.confirm('Delete this site media asset from catalog?')) return;
    try {
      await api.delete(`/api/admin/cms/media/${encodeURIComponent(assetId)}`).catch(() => {});
      setMediaList((prev) => prev.filter((m) => m.id !== assetId));
      setMsg({ type: 'success', text: 'Deleted media asset from catalog' });
    } catch (_) {
      setMsg({ type: 'error', text: 'Failed to delete asset' });
    }
  };

  const pickMediaForField = (assetUrl) => {
    if (targetPickerKeyId) {
      setScopedDraft(targetPickerKeyId, assetUrl);
    }
    setMediaPickerOpen(false);
  };

  const fetchHistory = async (targetKey = focusedKeyId) => {
    if (!targetKey) return;
    setFocusedKeyId(targetKey);
    setHistoryKeyId(targetKey);
    setHistoryOpen(true);
    try {
      const res = await api.get(`/api/admin/cms/${encodeURIComponent(targetKey)}/history`);
      setHistoryList(res.data?.history || []);
    } catch (err) {
      setHistoryList([]);
      console.error(err);
    }
  };

  const handleRollback = async (revisionId) => {
    if (!historyKeyId) return;
    try {
      const res = await api.post(`/api/admin/cms/${encodeURIComponent(historyKeyId)}/rollback/${encodeURIComponent(revisionId)}`);
      const savedObj = res.data;
      setCmsKeys((prev) => ({ ...prev, [historyKeyId]: savedObj }));
      setKeyDrafts((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((k) => {
          if (k.endsWith(`::${historyKeyId}`)) delete next[k];
        });
        return next;
      });
      setHistoryOpen(false);
      notifyPublicCmsUpdated();
      setMsg({ type: 'success', text: `Rolled back "${historyKeyId}" successfully!` });
      if (toastRef.current) toastRef.current('Rollback Complete', `Restored prior snapshot for ${historyKeyId}`, 'success');
    } catch (_) {
      setMsg({ type: 'error', text: 'Rollback failed' });
      if (toastRef.current) toastRef.current('Rollback Failed', 'Could not restore snapshot', 'error');
    }
  };

  const currentPageObj = SITE_PAGES.find((p) => p.id === activeTab);
  const activePortalMeta = PORTAL_META[activePortal] || PORTAL_META.global;

  const getSlidePreviewData = (num) => {
    const prefix = `homepage.hero.slide${num}`;
    return {
      badge: getResolvedValue(`${prefix}.badge`, 'Music Operations & AI Suite'),
      title: getResolvedValue(`${prefix}.title`, 'You make the art.<br/><em style="color:#10b981">We handle the rest.</em>'),
      subtitle: getResolvedValue(`${prefix}.subtitle`, 'Manage split sheets, distribute to 181+ DSPs, and pitch sync placements from one studio.'),
      b1: getResolvedValue(`${prefix}.b1`, 'Explore AI Tools'),
      b2: getResolvedValue(`${prefix}.b2`, 'See Dashboard Apps'),
      image: getResolvedValue(`${prefix}.image`, `/heroes/hero_music_${((num - 1) % 4) + 1}.png`)
    };
  };

  const filteredMedia = mediaList.filter((m) => {
    const matchCat = mediaFilterCategory === 'all' || m.category === mediaFilterCategory;
    const matchSearch = (m.name || '').toLowerCase().includes(mediaSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div
      data-testid="mother-cms-editor"
      style={{ background: '#0b0c10', color: '#f0f0f5', borderRadius: '10px', padding: '24px', minHeight: '750px', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      {/* Hidden File Input for Image Replacement */}
      <input type="file" ref={replaceFileInputRef} accept="image/*" onChange={handleReplaceAssetFile} style={{ display: 'none' }} />

      {/* ── TOP HEADER BAR WITH OFFICIAL TUNEMAVENS LOGO & PORTAL SWITCHER ── */}
      <div style={{ background: `linear-gradient(135deg, ${activePortalMeta.accentBg}, rgba(34, 211, 238, 0.08))`, border: `1px solid ${activePortalMeta.accentBorder}`, borderRadius: '8px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', transition: 'all 0.2s ease' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img src={TUNEMAVENS_LOGO} alt="TuneMavens Logo" style={{ height: '34px', objectFit: 'contain' }} />
          <div style={{ borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: '14px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '800', margin: 0, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Globe size={18} style={{ color: activePortalMeta.accent }} /> Mother-CMS Control Center
            </h2>
            <p style={{ fontSize: '12px', color: '#9096b8', margin: '2px 0 0', maxWidth: '520px' }}>
              {activePortalMeta.desc}
            </p>
          </div>
        </div>

        {/* Portal Selector Pills */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.45)', padding: '4px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', flexWrap: 'wrap' }}>
          {Object.values(PORTAL_META).map((p) => {
            const isActive = activePortal === p.id;
            return (
              <button
                key={p.id}
                type="button"
                data-testid={`cms-portal-tab-${p.id}`}
                onClick={() => setActivePortal(p.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  border: isActive ? `1px solid ${p.accent}` : '1px solid transparent',
                  background: isActive ? p.accent : 'transparent',
                  color: isActive ? '#000000' : '#cbd5e1',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Region Target Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#60a5fa', textTransform: 'uppercase' }}>Target Region:</span>
          <select
            value={activeRegion}
            data-testid="cms-region-select"
            onChange={(e) => setActiveRegion(e.target.value)}
            style={{ padding: '6px 12px', background: '#12131a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '4px', color: '#ffffff', fontSize: '12px', fontWeight: 'bold', outline: 'none' }}
          >
            <option value="DEFAULT">Global (Fallback)</option>
            <option value="KE">🇰🇪 Kenya (KE)</option>
            <option value="US">🇺🇸 United States (US)</option>
            <option value="GB">🇬🇧 United Kingdom (GB)</option>
            <option value="CA">🇨🇦 Canada (CA)</option>
            <option value="NG">🇳🇬 Nigeria (NG)</option>
            <option value="ZA">🇿🇦 South Africa (ZA)</option>
          </select>
        </div>
      </div>

      {/* Global Status Notification */}
      {msg.text && (
        <div style={{
          padding: '12px 16px', borderRadius: '6px', marginBottom: '20px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px',
          background: msg.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          border: `1px solid ${msg.type === 'success' ? '#10b981' : '#ef4444'}`,
          color: msg.type === 'success' ? '#10b981' : '#ef4444'
        }}>
          {msg.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* ── MAIN WORKSPACE GRID: LEFT PAGE TREE SIDEBAR + RIGHT CONTENT EDITOR ── */}
      <div className="mother-cms-grid" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px' }}>

        {/* LEFT COLUMN: PAGE NAVIGATION TREE */}
        <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', alignSelf: 'start' }}>
          <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#9096b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
            Site Pages &amp; Sections
          </div>

          {SITE_PAGES.map((page) => (
            <button
              key={page.id}
              type="button"
              data-testid={`cms-page-nav-${page.id}`}
              onClick={() => {
                setActiveTab(page.id);
                if (page.sections?.[0]?.keys?.[0]?.id) {
                  selectKey(page.sections[0].keys[0].id);
                }
              }}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '6px',
                textAlign: 'left',
                border: activeTab === page.id ? `1px solid ${activePortalMeta.accent}` : '1px solid transparent',
                background: activeTab === page.id ? activePortalMeta.accentBg : 'transparent',
                color: activeTab === page.id ? activePortalMeta.accent : '#f0f0f5',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '13px',
                fontWeight: '600',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>{page.icon}</span>
                <span>{page.name}</span>
              </div>
              <ChevronRight size={14} style={{ opacity: activeTab === page.id ? 1 : 0.4 }} />
            </button>
          ))}

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '12px 0' }} />

          {/* Site Media Library Link */}
          <button
            type="button"
            data-testid="cms-page-nav-media"
            onClick={() => setActiveTab('media')}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '6px',
              textAlign: 'left',
              border: activeTab === 'media' ? '1px solid #60a5fa' : '1px solid transparent',
              background: activeTab === 'media' ? 'rgba(96, 165, 250, 0.15)' : 'transparent',
              color: activeTab === 'media' ? '#60a5fa' : '#cbd5e1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              fontWeight: '600'
            }}
          >
            <Image size={18} style={{ color: '#60a5fa' }} />
            <span>Site Media Assets ({mediaList.length})</span>
          </button>

          {/* Developer Raw Keys View Link */}
          <button
            type="button"
            data-testid="cms-page-nav-raw"
            onClick={() => setActiveTab('raw')}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '6px',
              textAlign: 'left',
              border: activeTab === 'raw' ? '1px solid #a855f7' : '1px solid transparent',
              background: activeTab === 'raw' ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
              color: activeTab === 'raw' ? '#c084fc' : '#cbd5e1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              fontWeight: '600'
            }}
          >
            <Layers size={18} style={{ color: '#c084fc' }} />
            <span>Developer Raw Keys View</span>
          </button>
        </div>

        {/* RIGHT COLUMN: CONTENT EDITOR & PREVIEW PANE */}
        <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '24px', minWidth: 0 }}>
          {loading ? (
            <div style={{ padding: '48px 0', textAlign: 'center', color: '#9096b8', fontSize: '13px' }}>
              Loading Mother-CMS keys &amp; TuneMavens media library...
            </div>
          ) : currentPageObj ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '14px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', margin: 0, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>{currentPageObj.icon}</span> Editing {currentPageObj.name}
                  </h3>
                  <p style={{ fontSize: '12px', color: '#9096b8', margin: '4px 0 0' }}>{currentPageObj.description}</p>
                </div>

                {/* Active Context Pill */}
                <div
                  data-testid="cms-active-context-pill"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    background: activePortalMeta.accentBg,
                    border: `1px solid ${activePortalMeta.accentBorder}`,
                    color: activePortalMeta.accent,
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  <span>{activePortalMeta.label}</span>
                  <span style={{ opacity: 0.5 }}>·</span>
                  <span style={{ color: '#f0f0f5' }}>{activeRegion === 'DEFAULT' ? 'Global Fallback' : activeRegion}</span>
                </div>
              </div>

              {/* INTERACTIVE HERO CAROUSEL LIVE PREVIEW (Homepage tab) */}
              {activeTab === 'homepage' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: activePortalMeta.accent, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Interactive Hero Carousel Live Preview ({activePortalMeta.shortLabel})
                    </span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {[1, 2, 3, 4].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setPreviewSlideNum(num)}
                          style={{
                            padding: '3px 10px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            borderRadius: '4px',
                            border: previewSlideNum === num ? `1px solid ${activePortalMeta.accent}` : '1px solid rgba(255,255,255,0.1)',
                            background: previewSlideNum === num ? activePortalMeta.accentBg : 'transparent',
                            color: previewSlideNum === num ? activePortalMeta.accent : '#9096b8',
                            cursor: 'pointer'
                          }}
                        >
                          Slide {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <LiveHeroPreview
                    slideNum={previewSlideNum}
                    slideData={getSlidePreviewData(previewSlideNum)}
                    activePortal={activePortal}
                  />
                </div>
              )}

              {/* Sections & Field Blocks */}
              {currentPageObj.sections.map((sec) => (
                <div key={sec.id} style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '18px' }}>
                  <h4 style={{ fontSize: '14px', fontWeight: '700', color: activePortalMeta.accent, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Folder size={16} /> {sec.name}
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {sec.keys.map((kDef) => {
                      const isFocused = focusedKeyId === kDef.id;
                      const resolved = getResolvedInfo(kDef.id, kDef.default);
                      const draftVal = resolved.value;
                      const isSaving = savingKeyId === kDef.id;
                      const isSaved = savedSuccessKeyId === kDef.id;

                      return (
                        <div
                          key={`${activePortal}-${activeRegion}-${kDef.id}`}
                          onClick={() => selectKey(kDef.id)}
                          data-testid={`cms-field-block-${kDef.id}`}
                          style={{
                            padding: '16px',
                            borderRadius: '6px',
                            background: isFocused ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255,255,255,0.01)',
                            border: isFocused ? `1px solid ${activePortalMeta.accentBorder}` : '1px solid rgba(255,255,255,0.05)',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {/* Block Header with Label + Action Buttons */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <span>{kDef.label}</span>
                              <span style={{ fontSize: '11px', color: '#9096b8', fontFamily: 'monospace' }}>({kDef.id})</span>
                              {resolved.isDraft && (
                                <span style={{ fontSize: '10px', padding: '1px 6px', borderRadius: '4px', background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b' }}>
                                  Unsaved edit
                                </span>
                              )}
                              {isSaved && (
                                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '2px' }}>
                                  <Check size={13} /> Saved!
                                </span>
                              )}
                            </label>

                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                              {resolved.isDraft && (
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); clearScopedDraft(kDef.id); }}
                                  style={{ padding: '5px 10px', fontSize: '11px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '4px', color: '#f59e0b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                >
                                  <RotateCcw size={11} /> Reset
                                </button>
                              )}
                              {kDef.type === 'image_url' && (
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); setTargetPickerKeyId(kDef.id); setMediaPickerOpen(true); }}
                                  style={{ padding: '5px 10px', fontSize: '11px', background: 'rgba(96, 165, 250, 0.15)', border: '1px solid rgba(96, 165, 250, 0.3)', borderRadius: '4px', color: '#60a5fa', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                >
                                  <Image size={12} /> Pick Image Asset
                                </button>
                              )}
                              <button
                                type="button"
                                data-testid={`cms-history-btn-${kDef.id}`}
                                onClick={(e) => { e.stopPropagation(); fetchHistory(kDef.id); }}
                                style={{ padding: '5px 10px', fontSize: '11px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '4px', color: '#cbd5e1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                              >
                                <History size={12} /> History
                              </button>

                              {/* 1-CLICK PORTAL-ISOLATED SAVE BUTTON */}
                              <button
                                type="button"
                                data-testid={`cms-save-btn-${kDef.id}`}
                                onClick={(e) => { e.stopPropagation(); handleSaveSingleKey(kDef.id, draftVal, kDef.default); }}
                                disabled={isSaving}
                                style={{
                                  padding: '6px 14px',
                                  fontSize: '12px',
                                  fontWeight: 'bold',
                                  background: activePortalMeta.accent,
                                  border: 'none',
                                  borderRadius: '4px',
                                  color: '#000000',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.3)'
                                }}
                              >
                                <Save size={13} /> {isSaving ? 'Saving...' : `Save (${activePortalMeta.shortLabel})`}
                              </button>

                              {/* ASK AI COPYWRITER BUTTON */}
                              <button
                                type="button"
                                data-testid={`cms-ask-ai-btn-${kDef.id}`}
                                onClick={(e) => { e.stopPropagation(); selectKey(kDef.id); handleOpenAiAssistant(kDef.id); }}
                                style={{
                                  padding: '5px 12px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.25), rgba(59, 130, 246, 0.25))',
                                  border: '1px solid #a855f7',
                                  borderRadius: '4px',
                                  color: '#c084fc',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <Sparkles size={12} /> Ask AI
                              </button>
                            </div>
                          </div>

                          {/* Rich Text Editor or Standard Input */}
                          {kDef.type === 'richtext' ? (
                            <div>
                              <RichTextToolbar
                                textRef={textareaRef}
                                onFormat={(newVal) => {
                                  setScopedDraft(kDef.id, newVal);
                                }}
                              />
                              <textarea
                                ref={isFocused ? textareaRef : null}
                                rows={3}
                                value={draftVal}
                                onChange={(e) => {
                                  setScopedDraft(kDef.id, e.target.value);
                                }}
                                placeholder={`Enter ${kDef.label}...`}
                                style={{ width: '100%', boxSizing: 'border-box', padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0 0 4px 4px', color: '#ffffff', fontSize: '13px', fontFamily: 'inherit' }}
                              />
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={draftVal}
                              onChange={(e) => {
                                setScopedDraft(kDef.id, e.target.value);
                              }}
                              placeholder={`Enter ${kDef.label}...`}
                              style={{ width: '100%', boxSizing: 'border-box', padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', color: '#ffffff', fontSize: '13px' }}
                            />
                          )}

                          {/* Live Portal & Region Resolution Line */}
                          <div style={{ marginTop: '8px', fontSize: '11px', color: '#9096b8', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <Eye size={12} style={{ color: activePortalMeta.accent }} />
                            <span>Source: <strong style={{ color: activePortalMeta.accent }}>{resolved.source}</strong></span>
                            <span style={{ opacity: 0.5 }}>·</span>
                            <span>Resolved for {activePortalMeta.shortLabel} ({activeRegion}):</span>
                            <span style={{ color: '#cbd5e1', fontStyle: 'italic' }}>&ldquo;{draftVal || '(Empty)'}&rdquo;</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === 'media' ? (
            /* TAB 2: SITE MEDIA ASSET LIBRARY */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', margin: 0, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Image size={22} style={{ color: '#60a5fa' }} /> Site Media Asset Library
                  </h3>
                  <p style={{ fontSize: '12px', color: '#9096b8', margin: '4px 0 0' }}>
                    View recommended Retina dimensions per category. Upload new assets or replace existing hero/banner visuals.
                  </p>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: '#3b82f6', color: '#ffffff', borderRadius: '4px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer' }}>
                  <Upload size={16} /> {uploadingMedia ? 'Uploading...' : 'Upload Site Asset'}
                  <input type="file" accept="image/*" onChange={handleMediaFileUpload} style={{ display: 'none' }} />
                </label>
              </div>

              {/* Category Filter Pills & Search Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {[
                    { id: 'all', label: 'All Assets' },
                    { id: 'hero', label: '🖼️ Hero Backgrounds' },
                    { id: 'headers', label: '🌄 Page Banners' },
                    { id: 'logos', label: '✨ Logos' },
                    { id: 'icons', label: '🧩 App Icons' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setMediaFilterCategory(cat.id)}
                      style={{
                        padding: '5px 12px',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        borderRadius: '4px',
                        border: mediaFilterCategory === cat.id ? '1px solid #60a5fa' : '1px solid rgba(255,255,255,0.1)',
                        background: mediaFilterCategory === cat.id ? 'rgba(96, 165, 250, 0.2)' : 'transparent',
                        color: mediaFilterCategory === cat.id ? '#60a5fa' : '#cbd5e1',
                        cursor: 'pointer'
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div style={{ position: 'relative' }}>
                  <Search size={14} style={{ position: 'absolute', left: '10px', top: '9px', color: '#9096b8' }} />
                  <input
                    type="text"
                    placeholder="Search media assets..."
                    value={mediaSearch}
                    onChange={(e) => setMediaSearch(e.target.value)}
                    style={{ padding: '6px 10px 6px 30px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', color: '#ffffff', fontSize: '12px', outline: 'none' }}
                  />
                </div>
              </div>

              {/* Media Assets Grid */}
              {filteredMedia.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', color: '#9096b8' }}>
                  <Image size={40} style={{ opacity: 0.3, marginBottom: '10px' }} />
                  <p style={{ margin: 0, fontSize: '14px' }}>No site media assets matching filter.</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                  {filteredMedia.map((asset) => {
                    const rec = RECOMMENDED_DIMENSIONS[asset.category] || RECOMMENDED_DIMENSIONS['site-assets'];
                    return (
                      <div
                        key={asset.id}
                        className="media-asset-card"
                        style={{
                          background: 'rgba(0,0,0,0.4)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '8px',
                          padding: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                          position: 'relative'
                        }}
                      >
                        <div style={{ height: '110px', background: '#000000', borderRadius: '4px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <img src={asset.url} alt={asset.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                        </div>

                        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '4px', padding: '4px 6px', fontSize: '10px', color: '#10b981', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Info size={11} /> Rec: {rec.dims} ({rec.format})
                        </div>

                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {asset.name}
                        </div>

                        <div style={{ display: 'flex', gap: '6px', marginTop: 'auto' }}>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(asset.url);
                              if (toastRef.current) toastRef.current('Copied URL', asset.url, 'success');
                            }}
                            style={{ flex: 1, padding: '5px', fontSize: '11px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', borderRadius: '3px', cursor: 'pointer', textAlign: 'center' }}
                          >
                            Copy URL
                          </button>

                          <button
                            type="button"
                            onClick={() => handleReplaceAssetTrigger(asset.id)}
                            style={{ padding: '5px 8px', fontSize: '11px', background: 'rgba(96, 165, 250, 0.15)', border: '1px solid rgba(96, 165, 250, 0.3)', color: '#60a5fa', borderRadius: '3px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
                          >
                            <Repeat size={12} /> Replace
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(asset.id)}
                            style={{ padding: '5px 8px', fontSize: '11px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', borderRadius: '3px', cursor: 'pointer' }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* TAB 3: DEVELOPER RAW KEYS VIEW */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', margin: 0, color: '#ffffff' }}>
                    Developer Raw Keys View ({activePortalMeta.shortLabel} · {activeRegion})
                  </h3>
                  <div style={{ fontSize: '12px', color: '#9096b8', marginTop: '2px' }}>
                    Showing live resolved values for {activePortalMeta.label} ({activeRegion}) across {Object.keys(cmsKeys).length} keys
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Filter keys..."
                  value={rawSearch}
                  onChange={(e) => setRawSearch(e.target.value)}
                  style={{ padding: '8px 12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', color: '#ffffff', fontSize: '12px', width: '220px' }}
                />
              </div>

              <div style={{ maxHeight: '550px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {Object.values(cmsKeys)
                  .filter((k) => (k._id || k.key || '').toLowerCase().includes(rawSearch.toLowerCase()))
                  .map((k) => {
                    const keyId = k._id || k.key;
                    const resolved = getResolvedInfo(keyId, k.default || '');
                    return (
                      <div
                        key={keyId}
                        onClick={() => selectKey(keyId)}
                        style={{ padding: '10px 14px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: 'monospace', fontWeight: 'bold', color: activePortalMeta.accent, fontSize: '13px' }}>{keyId}</span>
                            <span style={{ fontSize: '10px', padding: '1px 6px', borderRadius: '4px', background: activePortalMeta.accentBg, color: activePortalMeta.accent }}>{resolved.source}</span>
                          </div>
                          <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {resolved.value || '(no value)'}
                          </div>
                        </div>
                        <ChevronRight size={14} style={{ color: '#9096b8', flexShrink: 0 }} />
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── ✨ ASK AI COPYWRITER MODAL ────────────────────────────────────────── */}
      {aiModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}>
          <div style={{ background: '#12131a', border: '1px solid #a855f7', borderRadius: '10px', width: '560px', maxWidth: '100%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 0 30px rgba(168, 85, 247, 0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={18} style={{ color: '#c084fc' }} /> Ask AI Music Copywriter ({activePortalMeta.shortLabel})
              </h3>
              <button type="button" onClick={() => setAiModalOpen(false)} style={{ background: 'none', border: 'none', color: '#9096b8', fontSize: '18px', cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
              Editing Key: <span style={{ fontFamily: 'monospace', color: '#c084fc', fontWeight: 'bold' }}>{aiTargetKeyId}</span>
            </div>

            {/* Quick Tone & Style Presets */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#9096b8', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Select Copywriting Style</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                {[
                  { id: 'hype', label: '🚀 Hype & Release-Ready', desc: 'Energetic for artists, DJs & drops' },
                  { id: 'professional', label: '💿 Executive & Label Grade', desc: 'Polished for A&R, sync & rosters' },
                  { id: 'concise', label: '🎯 Concise & Punchy', desc: 'Shorten & sharpen existing copy' },
                  { id: 'kenya', label: '🌍 Africa & M-Pesa Native', desc: 'Tailored for Nairobi, Lagos & diaspora' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAiTone(t.id)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      border: aiTone === t.id ? '1px solid #a855f7' : '1px solid rgba(255,255,255,0.1)',
                      background: aiTone === t.id ? 'rgba(168, 85, 247, 0.2)' : 'rgba(0,0,0,0.3)',
                      color: aiTone === t.id ? '#c084fc' : '#cbd5e1',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 'bold' }}>{t.label}</div>
                    <div style={{ fontSize: '10px', color: '#9096b8' }}>{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Instruction Prompt */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: 'bold', color: '#9096b8', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Custom Instruction Prompt (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Highlight 181+ DSPs, 24-bit FLAC, or SyncMavens TV briefs..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', padding: '10px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', color: '#ffffff', fontSize: '13px' }}
              />
            </div>

            {/* Generate Button */}
            <button
              type="button"
              onClick={handleGenerateAiCopy}
              disabled={aiGenerating}
              style={{
                padding: '10px',
                background: 'linear-gradient(135deg, #a855f7, #3b82f6)',
                border: 'none',
                borderRadius: '4px',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Wand2 size={16} /> {aiGenerating ? 'Generating AI Copy...' : 'Generate AI Suggestion'}
            </button>

            {aiSuggestion && (
              <div style={{ background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '6px', padding: '14px' }}>
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#c084fc', textTransform: 'uppercase', marginBottom: '6px' }}>AI Suggested Output:</div>
                <div style={{ fontSize: '13px', color: '#ffffff', lineHeight: 1.4, background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '4px', fontFamily: 'monospace' }}>
                  {aiSuggestion}
                </div>
                <button
                  type="button"
                  onClick={handleApplyAiSuggestion}
                  style={{ width: '100%', marginTop: '12px', padding: '8px', background: '#10b981', border: 'none', borderRadius: '4px', color: '#000000', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                >
                  <Check size={14} /> Apply AI Suggestion to Field
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MEDIA PICKER MODAL ───────────────────────────────────────────────── */}
      {mediaPickerOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}>
          <div style={{ background: '#12131a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', width: '680px', maxWidth: '100%', maxHeight: '80vh', overflowY: 'auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: '#ffffff' }}>Select Asset from TuneMavens Site Media Catalog</h3>
              <button type="button" onClick={() => setMediaPickerOpen(false)} style={{ background: 'none', border: 'none', color: '#9096b8', fontSize: '18px', cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
              {mediaList.map((asset) => (
                <div
                  key={asset.id}
                  onClick={() => pickMediaForField(asset.url)}
                  style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', padding: '8px', cursor: 'pointer', textAlign: 'center' }}
                >
                  <div style={{ height: '90px', background: '#000', borderRadius: '4px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
                    <img src={asset.url} alt={asset.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  </div>
                  <div style={{ fontSize: '11px', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{asset.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── HISTORIC ROLLBACK MODAL ──────────────────────────────────────────── */}
      {historyOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '16px' }}>
          <div style={{ background: '#12131a', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', width: '520px', maxWidth: '100%', maxHeight: '80vh', overflowY: 'auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', color: '#ffffff' }}>Revision History ({historyKeyId})</h3>
              <button type="button" onClick={() => setHistoryOpen(false)} style={{ background: 'none', border: 'none', color: '#9096b8', fontSize: '18px', cursor: 'pointer' }}>×</button>
            </div>

            {historyList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: '#9096b8' }}>No historic revisions logged yet for this key.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {historyList.slice().reverse().map((h, i) => (
                  <div key={h.revision_id || i} style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '4px', fontSize: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ color: '#10b981', fontWeight: 'bold' }}>{h.by_name || 'Admin'}</span>
                      <span style={{ color: '#9096b8' }}>{h.at ? new Date(h.at).toLocaleString() : ''}</span>
                    </div>
                    {h.snapshot && (
                      <div style={{ fontSize: '11px', color: '#cbd5e1', background: 'rgba(0,0,0,0.28)', padding: '6px 8px', borderRadius: '3px', marginBottom: '8px', wordBreak: 'break-word' }}>
                        <div><strong style={{ color: '#9096b8' }}>Global Default:</strong> {h.snapshot.default || '(empty)'}</div>
                        {activePortal !== 'global' && h.snapshot.portals?.[activePortal] && (
                          <div style={{ marginTop: '3px' }}>
                            <strong style={{ color: activePortalMeta.accent }}>{activePortalMeta.shortLabel}:</strong>{' '}
                            {h.snapshot.portals[activePortal][activeRegion === 'DEFAULT' ? 'default' : activeRegion] || h.snapshot.portals[activePortal].default || '(inherited)'}
                          </div>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      data-testid={`cms-rollback-btn-${i}`}
                      onClick={() => handleRollback(h.revision_id)}
                      style={{ padding: '5px 12px', fontSize: '11px', fontWeight: 'bold', background: 'rgba(16,185,129,0.2)', border: '1px solid #10b981', color: '#10b981', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Rollback to this state
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CMSEditor;
