import PodcastStreamingHub, { AUTHORITATIVE_PODCAST_SHOWS, PodcasterEpkModal } from './components/podcasts/PodcastStreamingHub.jsx';
import PodcasterStudioWorkspace from './components/podcasts/PodcasterStudioWorkspace.jsx';
import ConsumerBlogForumView from './components/community/ConsumerBlogForumView.jsx';
import ConsumerHelpDocsView from './components/community/ConsumerHelpDocsView.jsx';
import ConsumerSupportDeskView from './components/community/ConsumerSupportDeskView.jsx';
import ConsumerSupportCommunityView from './components/community/ConsumerSupportCommunityView.jsx';
import HiFiAudioPlayer from './components/player/HiFiAudioPlayer.jsx';
import CreatorProfileView from './components/creator/CreatorProfileView.jsx';
import { 
  AUTHORITATIVE_CATALOG_TRACKS, 
  AUTHORITATIVE_CATALOG_ARTISTS, 
  AUTHORITATIVE_CATALOG_ALBUMS 
} from './data/authoritativeCatalog';
import { normalizeMediaUrl, resolveAudioStreamUrl, getApiBase } from './lib/api';
import React, { useState, useEffect, useRef } from 'react'
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom'
import { RiHeadphoneFill, RiLineChartFill, RiBankCardFill, RiAppleFill, RiDownloadFill, RiArrowRightFill, RiSmartphoneFill, RiPlayFill, RiDiscFill, RiDatabase2Fill, RiMicFill, RiCpuFill, RiGlobalFill, RiTicket2Fill, RiEqualizerFill, RiLinksFill, RiRadioFill, RiWifiFill, RiMusicFill, RiResetLeftFill, RiPauseFill, RiArrowRightSFill, RiExternalLinkFill, RiSettings3Fill, RiFolderAddFill, RiCoinsFill, RiVolumeMuteFill, RiCloseFill, RiMenuFill, RiSearchLine, RiArrowDownSLine, RiCheckFill } from 'react-icons/ri'
import tsLogo from './assets/tunestream-logo.png'
import tcLogo from './assets/tunecompanion-logo.png'
import tpLogo from './assets/tunepay-logo.png'
import RegionSwitcher from './RegionSwitcher'
import { useRegion } from './RegionContext'
import './Landing.css'
import TuneStreamNativeApp from './components/native/TuneStreamNativeApp.jsx';
import AppDownloadModal from './components/common/AppDownloadModal.jsx';
import AppComingSoonModal from './components/common/AppComingSoonModal.jsx';
import { HOMEPAGE_COPY } from './data/homepageCopy.js';
import BetaBadge from './components/common/BetaBadge.jsx';
import ExplicitBadge, { isExplicit, isReleaseExplicit } from './components/common/ExplicitBadge.jsx';
import LiveEventsSection from './components/events/LiveEventsSection.jsx'
import FeaturedEventRow from './components/events/FeaturedEventRow.jsx'
import ToursView from './views/landing/ToursView.jsx';
import TourCapitalView from './views/landing/TourCapitalView.jsx';

const ROLE_LOGOS = {
  consumer: tsLogo,
  companion: tcLogo,
  tunepay: tpLogo,
};

// Inline FaqItem definition
import { RiArrowDownSFill, RiFileList3Line, RiBookOpenFill, RiCustomerService2Fill } from 'react-icons/ri'
function FaqItem({ q, a, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`landing-faq-item ${open ? 'open' : ''}`} style={{ background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.06)', borderRadius: 0 }}>
      <button
        type="button"
        className="landing-faq-q"
        onClick={() => setOpen(o => !o)}
        data-testid="landing-faq-toggle"
        style={{ width: '100%', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', color: '#fff', cursor: 'pointer', textAlign: 'left' }}
      >
        <span style={{ fontSize: '15px', fontWeight: '600' }}>{q}</span>
        <RiArrowDownSFill size={16} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease', color: '#10b981' }} />
      </button>
      {open && <p className="landing-faq-a" style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: '1.6', margin: '0 0 16px 0', padding: 0 }}>{a}</p>}
    </div>
  );
}

import tunestreamHeaderImg from './assets/images/tunestream_header.png'
import tunestreamHeader2Img from './assets/images/tunestream_header_2.png'
import tunestreamHeader3Img from './assets/images/tunestream_header_3.png'

import listenHeroImg from './assets/images/listen_hero.png'
import heroMusic1Img from './assets/images/hero_music_1.png'
import heroMusic2Img from './assets/images/hero_music_2.png'
import heroMusic3Img from './assets/images/hero_music_3.png'
import heroMusic4Img from './assets/images/hero_music_4.png'
import distributeHeroImg from './assets/images/distribute_hero.png'

import userSupervisorImg from './assets/images/user_supervisor.png'
import consumerAppImg from './assets/images/consumer_app.png'
import appsLedgerImg from './assets/images/apps_ledger.png'
import userManagerImg from './assets/images/user_manager.png'
import appsSyncImg from './assets/images/apps_sync.png'

const NATIVE_APP_LANDING_DATA = {
  tunestream: {
    slug: 'tunestream',
    name: 'tunestream',
    target: 'For listeners',
    accent: '#10b981',
    accentGlow: 'rgba(16, 185, 129, 0.18)',
    icon: 'Headphones',
    heroSlides: [
      {
        dot: '#10b981',
        badge: 'Streaming & Library · iOS / Android',
        hLine1: 'Carry the catalogue.',
        hLine2: 'Even off-grid.',
        hLine2Color: '#10b981',
        s: 'Cache 8GB of HQ FLAC locally. Stream cellular-aware. Your library follows you between Wi-Fi, 4G, and no-signal subways.',
        b1: 'Download on App Store',
        b1action: 'appstore',
        b2: 'Use the Web Player',
        b2link: '/stream',
        bgKey: 'listenHero',
      },
      {
        dot: '#10b981',
        badge: 'Direct Creator Support',
        hLine1: 'Skip the middleman.',
        hLine2: 'Tip mid-track.',
        hLine2Color: '#10b981',
        s: 'One tap mid-listen sends value through the Compensation Engine straight to the creator’s wallet within 24 hours.',
        b1: 'Get on Google Play',
        b1action: 'googleplay',
        b2: 'How tipping works',
        b2link: '/help',
        bgKey: 'heroMusic1',
      },
      {
        dot: '#c084fc',
        badge: 'Shared Credits Vault',
        hLine1: 'One account,',
        hLine2: 'every surface.',
        hLine2Color: '#c084fc',
        s: 'Your credits, follow list and tip history sync between web, iOS, Android, and the wider intermaven.io toolset.',
        b1: 'Start Listening Free',
        b1link: '/register',
        b2: 'Browse Pricing',
        b2link: '/pricing',
        bgKey: 'distributeHero',
      },
    ],
    lede: 'A consumer music app built around the African catalogue  -  offline HQ audio, region-aware editorial playlists, and a tip jar that pays the creator directly through the shared tunestream / Intermaven split ledger.',
    webEquivalent: { label: 'Use the web player', to: '/stream' },
    adminLink: { label: 'Manage your library', to: '/dashboard' },
    features: [
      { title: 'HQ offline cache', desc: 'Up to 8GB of FLAC / 320 kbps audio stored locally for low-bandwidth listening.' },
      { title: 'One-tap creator tipping', desc: 'Send a tip mid-track  -  it flows through the Compensation Engine and lands in the creator’s wallet within 24h.' },
      { title: 'Region-aware playlists', desc: 'Editorial picks tailored to your detected market: Naija, EA, SA, US/UK and beyond.' },
      { title: 'Smart discovery', desc: 'AI surfaces tracks that pair with what you already love, weighted by your follow list.' },
      { title: 'Shared credits vault', desc: 'Your tunestream credits work on intermaven.io tools too  -  one account, one balance.' },
      { title: 'Live event drops', desc: 'Get notified when an artist you follow lists tickets or merch on the tunepay network.' },
    ],
    howItWorks: [
      { step: '01', title: 'Sign in once', body: 'Use your existing tunestream / Intermaven account  -  no separate native-app credentials.' },
      { step: '02', title: 'Pick three creators', body: 'During onboarding you follow 3 creators; your home feed seeds from their catalogue and collaborators.' },
      { step: '03', title: 'Stream or download', body: 'Tap to stream, long-press to cache offline. Toggle data-saver in regions where bandwidth is metered.' },
      { step: '04', title: 'Support directly', body: 'Tip, buy, or pre-save. Every interaction is logged in the creator’s ledger you can verify in their EPK.' },
    ],
    testimonials: [
      { quote: 'I tipped my favourite producer mid-listen and it showed up in their split ledger the same day. That’s the future.', author: 'Lerato, Johannesburg', role: 'Listener · 2026' },
      { quote: 'Offline mode survived my whole 6-hour matatu ride. Bandwidth-aware caching actually works.', author: 'Brian, Nairobi', role: 'Daily commuter' },
    ],
    faq: [
      { q: 'Is tunestream free to use?', a: 'Yes  -  listening and tipping are free. The free tier includes 150 signup credits used across the wider Intermaven network.' },
      { q: 'How are creators paid when I tip?', a: 'Tips enter the Compensation Engine cascade (Commission → Label → Artist → Manager → Investor). The split is governed by the creator’s signed contract on file.' },
      { q: 'Can I switch between web and native?', a: 'Yes  -  the web player lives at /stream and shares the same session, library, and tip history.' },
      { q: 'Which devices are supported?', a: 'iOS 15+ and Android 9+. The native shells are Capacitor-wrapped, so the same engine runs on both platforms.' },
      { q: 'Does it work without reliable internet?', a: 'Yes  -  cache up to 8GB locally. Tips queue offline and settle when you reconnect.' },
    ],
    pricingLine: 'Always-Free (Ad-Supported) · 150 Welcome Credits · 100% Ad-Free Top-Ups from KSh 250 / $2.50 (250 Credits)',
  },
  'creator-companion': {
    slug: 'creator-companion',
    name: 'tunecompanion',
    target: 'For artists & managers',
    accent: 'var(--purple)',
    accentGlow: 'rgba(139, 92, 246, 0.18)',
    icon: 'TrendingUp',
    heroSlides: [
      {
        dot: '#8b5cf6',
        badge: 'Split Cascade · Live',
        hLine1: 'Watch every cent settle.',
        hLine2: 'From green room to wire.',
        hLine2Color: '#8b5cf6',
        s: 'See Commission → Label → Artist → Manager → Investor resolve in real time, on the phone in your pocket.',
        b1: 'Download Companion',
        b1action: 'appstore',
        b2: 'Open the Web Admin',
        b2link: '/dashboard',
        bgKey: 'heroMusic2',
      },
      {
        dot: '#22d3ee',
        badge: 'Sync Brief Alerts',
        hLine1: 'Close placements',
        hLine2: 'before soundcheck.',
        hLine2Color: '#22d3ee',
        s: 'Push notifications the moment a film, ad, or playlist brief matches your catalogue. Approve, counter, or pitch  -  in two taps.',
        b1: 'Get on Google Play',
        b1action: 'googleplay',
        b2: 'See Sync Marketplace',
        b2link: '/tools',
        bgKey: 'heroMusic3',
      },
      {
        dot: '#f59e0b',
        badge: 'Manager Mode',
        hLine1: 'Every artist you rep.',
        hLine2: 'One switcher.',
        hLine2Color: '#f59e0b',
        s: 'Toggle between every artist on your roster  -  no separate logins. Approve cascade settlements while they’re on stage.',
        b1: 'Start 14-Day Trial',
        b1link: '/register',
        b2: 'View Pricing',
        b2link: '/pricing',
        bgKey: 'distributeHero',
      },
    ],
    lede: 'A mobile-first admin for the people who make the music: split-cascade ledger live on your phone, sync-brief alerts, AI release playbooks, and payout balances you can verify the moment a stream pays out.',
    webEquivalent: { label: 'Open the web dashboard', to: '/dashboard' },
    adminLink: { label: 'Full admin console', to: '/dashboard' },
    features: [
      { title: 'Live split cascade', desc: 'Watch a transaction resolve through Commission → Label → Artist → Manager → Investor in real time.' },
      { title: 'Payout balance ticker', desc: 'Net to wallet, recoupment runoff and pending escrow, refreshed every minute.' },
      { title: 'Sync brief alerts', desc: 'Push notification the moment a film or ad-house brief matches your catalogue.' },
      { title: 'AI release playbook', desc: 'Drafts a 6-week rollout: pre-save windows, pitch targets, sync openings, content calendar.' },
      { title: 'Catalogue overview', desc: 'ISRC status, DSP ingestion checks, and per-track stream counts  -  all on one screen.' },
      { title: 'Manager mode', desc: 'Managers see every artist they represent in a single switcher  -  no separate logins.' },
    ],
    howItWorks: [
      { step: '01', title: 'Sign in', body: 'Same JWT as your TuneMavens.com profile. No separate native credentials.' },
      { step: '02', title: 'Pin your dashboard', body: 'Re-order panels  -  payout, splits, sync alerts, contacts  -  to match how you actually work.' },
      { step: '03', title: 'Act on alerts', body: 'Accept a sync brief, approve a split, or e-sign a contract amendment in two taps.' },
      { step: '04', title: 'Settle in the field', body: 'Approve M-Pesa POS settlements from the same app  -  no laptop required.' },
    ],
    testimonials: [
      { quote: 'I approved a sync brief from a green room ten minutes before stage time. Closed a placement that would have died in email.', author: 'Caleb, Lagos', role: 'Producer' },
      { quote: 'My manager and I watch the same split cascade resolve, on two phones, at the same time. No more spreadsheets.', author: 'Aisha Okoro', role: 'Artist · Okoro Sounds' },
    ],
    faq: [
      { q: 'Is Creator Companion separate from the web dashboard?', a: 'No  -  it’s the same admin, sized for mobile. Every action you take in either surface mirrors instantly.' },
      { q: 'Can I sign contracts on mobile?', a: 'Yes. E-signature works on any phone, tap-optimised, and every party gets their own signed copy.' },
      { q: 'Does it support multi-artist managers?', a: 'Yes  -  see "Manager mode" above. One switcher, every artist you represent.' },
      { q: 'How are notifications delivered?', a: 'Pick a primary channel (push, email, WhatsApp, SMS). If it fails, we’ll try the next one automatically so you never miss anything.' },
      { q: 'Will my data sync if I switch phones?', a: 'Your data lives in the cloud, not on the device. Sign in on a new phone and everything is right where you left it.' },
    ],
    pricingLine: 'Included with Creator Tiers · Top-Ups from KSh 250 / $2.50 (250 Credits) · Zero Subscriptions',
  },
  tunepay: {
    slug: 'tunepay',
    name: 'tunepay',
    target: 'For labels & venues',
    accent: '#10b981',
    accentGlow: 'rgba(16, 185, 129, 0.18)',
    icon: 'CreditCard',
    heroSlides: [
      {
        dot: '#10b981',
        badge: 'tunepay STK · Daraja',
        hLine1: 'Sell at the show.',
        hLine2: 'Settle by morning.',
        hLine2Color: '#10b981',
        s: 'tunepay STK Push closes in under 10 seconds. Settlement runs the Compensation Engine cascade overnight  -  artist payouts hit by 7am.',
        b1: 'Provision POS App',
        b1action: 'appstore',
        b2: 'Open the Web POS',
        b2link: '/apps',
        bgKey: 'heroMusic3',
      },
      {
        dot: '#22d3ee',
        badge: 'Multi-Rail · Geo-Routed',
        hLine1: 'Tap, scan, or text.',
        hLine2: 'Every payment rail.',
        hLine2Color: '#22d3ee',
        s: 'Stripe Terminal in US/UK. Flutterwave in Nigeria. tunepay in Kenya. The app picks the rail by detected country  -  zero config.',
        b1: 'Get on Google Play',
        b1action: 'googleplay',
        b2: 'See Bulk Label Pricing',
        b2link: '/pricing',
        bgKey: 'heroMusic4',
      },
      {
        dot: '#f59e0b',
        badge: 'Per-Event Settlement',
        hLine1: '240 t-shirts. 60 vinyls.',
        hLine2: 'Cleared by 7am.',
        hLine2Color: '#f59e0b',
        s: 'Close an event session and the cascade fires automatically. Per-SKU, per-method, per-artist commissions settled within 24h.',
        b1: 'Book a Demo',
        b1link: '/help',
        b2: 'Manage From Admin',
        b2link: '/dashboard',
        bgKey: 'heroMusic2',
      },
    ],
    lede: 'A portable point-of-sale for live events: merch, ticket scans, CD/vinyl. tunepay STK Push, card-present, and digital-wallet acceptance  -  all geo-routed to the right settlement rail per region.',
    webEquivalent: { label: 'Open the web POS', to: '/apps' },
    adminLink: { label: 'Manage inventory & settlements', to: '/dashboard' },
    features: [
      { title: 'tunepay STK Push', desc: 'Live Daraja integration. Customers enter PIN on their phone  -  checkout completes in under 10 seconds.' },
      { title: 'Card present + wallet', desc: 'Tap-to-pay via Stripe Terminal for Western markets; Flutterwave for Nigeria; mobile money for EA.' },
      { title: 'Merch & ticket modes', desc: 'Switch between SKU-based merch sales and barcode/QR ticket validation per event session.' },
      { title: 'Per-event settlement', desc: 'Daily settlement reports broken down by SKU, payment method, and per-artist commission cascade.' },
      { title: 'Offline queue', desc: 'Lose signal mid-show? Sales queue locally and settle the instant connectivity returns.' },
      { title: 'Geo-gated routing', desc: 'The app picks the right settlement rail by detected country  -  no manual configuration.' },
    ],
    howItWorks: [
      { step: '01', title: 'Provision a device', body: 'Issue a POS profile per device from the admin console. Lost devices can be remote-wiped.' },
      { step: '02', title: 'Pick an event', body: 'Tap to open the event session: merch SKUs, ticket lists, and price tier are auto-loaded.' },
      { step: '03', title: 'Take payment', body: 'STK push, card tap, or wallet QR. Receipt prints via the connected thermal printer or emails to the buyer.' },
      { step: '04', title: 'Close out', body: 'Close the event session to trigger the settlement cascade. Artist payouts settle within 24h.' },
    ],
    testimonials: [
      { quote: 'We sold 240 t-shirts and 60 vinyls in one night with two phones. The settlement report was in my inbox by 7am.', author: 'DJ Afro’s tour ops', role: 'Live event · Nairobi' },
      { quote: 'Switched from a clunky Square terminal. The tunepay flow alone closed the gap on every cash-only segment of our crowd.', author: 'Lagos label ops', role: 'Independent label' },
    ],
    faq: [
      { q: 'Do I need special hardware?', a: 'No  -  runs on any iOS 15+ or Android 9+ device. Optional thermal printer, barcode scanner, and Stripe BBPOS reader if you want them.' },
      { q: 'Which countries are supported today?', a: 'Kenya (tunepay Daraja), Nigeria (Flutterwave), and US/UK (Stripe Terminal) at launch. ZA / UG / TZ ship in the next sprint.' },
      { q: 'How does the artist get paid?', a: 'Every sale fires the Compensation Engine cascade. Artist + manager + label shares are settled per the signed contracts on file.' },
      { q: 'Can I manage POS devices from the web?', a: 'Yes  -  the admin console has a dedicated POS Devices panel for provisioning, monitoring, and remote-wipe.' },
      { q: 'What happens if the device goes offline?', a: 'Payments queue locally with cryptographic receipts. They settle the instant the device reconnects.' },
    ],
    pricingLine: 'Included with Label Tiers · Top-Ups from KSh 5,000 / $50.00 (5,000 Credits) up to 20,000 Credits · Instant Settlements',
  },
};

function getLandingBackground(slug) {
  switch (slug) {
    case 'tunestream':
    case 'tunemavens':
      return '#070e1b';
    case 'creator-companion':
      return '#0e071a';
    case 'tunepay':
      return '#05120e';
    case 'sync-master':
      return '#080816';
    default:
      return '#0b0f20';
  }
}

// ─── HorizontalSlider ────────────────────────────────────────────────────────
// Must be defined at module level so React doesn't treat it as a new component
// type on every render (which would destroy the scroll ref each time).
function HorizontalSlider({ items, renderItem }) {
  const scrollRef = useRef(null);
  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
      const step = isMobile ? clientWidth : clientWidth * 0.85;
      const scrollAmount = direction === 'left' ? -step : step;
      scrollRef.current.scrollTo({
        left: scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="ts-horizontal-slider-wrap">
      <button
        type="button"
        onClick={() => scroll('left')}
        aria-label="Previous items"
        className="slider-arrow-btn ts-slider-arrow-prev"
      >‹</button>

      <div
        ref={scrollRef}
        className="hide-scrollbar ts-horizontal-slider-track"
      >
        {items.map((item, idx) => (
          <div key={idx} className="ts-horizontal-slider-item">
            {renderItem(item)}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scroll('right')}
        aria-label="Next items"
        className="slider-arrow-btn ts-slider-arrow-next"
      >›</button>
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────


// Custom accessible high-contrast dropdown avoiding OS-level light popup bugs
function ExploreCustomDropdown({ label, value, options, onChange }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(o => o.value === value) || options[0];

  return (
    <div ref={dropdownRef} data-no-i18n="true" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
      {label && <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 'bold' }}>{label}</span>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '8px 14px',
          background: '#090d1f',
          backgroundColor: '#090d1f',
          border: isOpen ? '1.5px solid #22d3ee' : '1px solid rgba(0, 240, 255, 0.45)',
          borderRadius: '3px',
          color: '#ffffff',
          fontSize: '12.5px',
          fontWeight: '700',
          cursor: 'pointer',
          minWidth: '155px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.6)',
          transition: 'all 0.2s ease',
          outline: 'none'
        }}
      >
        <span style={{ color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedOption?.label || value}
        </span>
        <RiArrowDownSLine size={16} color="#22d3ee" style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease', flexShrink: 0 }} />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            zIndex: 9999,
            background: '#070c1e',
            backgroundColor: '#070c1e',
            border: '1.5px solid #22d3ee',
            borderRadius: '3px',
            boxShadow: '0 12px 36px rgba(0,0,0,0.95), 0 0 16px rgba(34, 211, 238, 0.25)',
            maxHeight: '260px',
            overflowY: 'auto',
            minWidth: '190px',
            padding: '4px 0'
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                style={{
                  padding: '9px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  fontSize: '12px',
                  fontWeight: isSelected ? '800' : '600',
                  color: isSelected ? '#22d3ee' : '#ffffff',
                  background: isSelected ? 'rgba(34, 211, 238, 0.15)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.color = '#22d3ee';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#ffffff';
                  }
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <RiCheckFill size={14} color="#22d3ee" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


export default function NativeAppLandingView({ 
  creatorEpk = {}, 
  catalogTracks = [], 
  sessionUser = null, 
  onLogout = null,
  onPlayTrack = null,
  onOpenPersonalization = null,
  userCredits = 150,
  setUserCredits = null,
  onOpenCreditReload = null
}) {
  const { slug: paramSlug } = useParams();
  const slug = paramSlug || 'tunestream';
  const normalizedSlug = (slug === 'tunestream' || slug === 'tunemavens') ? 'tunestream' : slug;
  const data = NATIVE_APP_LANDING_DATA[normalizedSlug];
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const view = searchParams.get('view') || 'listen';
  let pageContent;

  const [selectedEpk, setSelectedEpk] = useState(null);
  const [isNativeAppOpen, setIsNativeAppOpen] = useState(false);
  const [downloadModalPlatform, setDownloadModalPlatform] = useState(null);
  const [waitlistModalOpen, setWaitlistModalOpen] = useState(false);
  const [discoveryTab, setDiscoveryTab] = useState('trending');
  const [discoveryPage, setDiscoveryPage] = useState(1);
  const [tracks, setTracks] = useState(() => (catalogTracks && catalogTracks.length > 0) ? catalogTracks : AUTHORITATIVE_CATALOG_TRACKS);
  const [artists, setArtists] = useState(AUTHORITATIVE_CATALOG_ARTISTS);
  const [albums, setAlbums] = useState(AUTHORITATIVE_CATALOG_ALBUMS);
  const [podcastsList, setPodcastsList] = useState(AUTHORITATIVE_PODCAST_SHOWS);
  const [djMixes, setDjMixes] = useState([]);
  const [activePodcasterEpkShow, setActivePodcasterEpkShow] = useState(null);
  const [exploreSearch, setExploreSearch] = useState(() => searchParams.get('q') || '');
  const [heroSearchQuery, setHeroSearchQuery] = useState(() => searchParams.get('q') || '');
  const [heroSearchFocused, setHeroSearchFocused] = useState(false);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null && qParam !== exploreSearch) {
      setExploreSearch(qParam);
    }
  }, [location.search]);

  const heroSearchResults = React.useMemo(() => {
    const q = heroSearchQuery.trim().toLowerCase();
    if (!q) return { albums: [], tracks: [], artists: [], podcasts: [] };
    const albumPool = (albums && albums.length > 0) ? albums : AUTHORITATIVE_CATALOG_ALBUMS;
    const trackPool = (tracks && tracks.length > 0) ? tracks : AUTHORITATIVE_CATALOG_TRACKS;
    const artistPool = (artists && artists.length > 0) ? artists : AUTHORITATIVE_CATALOG_ARTISTS;
    const podcastPool = (podcastsList && podcastsList.length > 0) ? podcastsList : AUTHORITATIVE_PODCAST_SHOWS;

    const matchedAlbums = albumPool.filter((a) =>
      String(a.title || '').toLowerCase().includes(q) ||
      String(a.artist || '').toLowerCase().includes(q) ||
      String(a.genre || '').toLowerCase().includes(q) ||
      String(a.type || '').toLowerCase().includes(q) ||
      String(a.year || '').includes(q) ||
      (a.tracks || []).some((t) => String(t.title || '').toLowerCase().includes(q))
    ).slice(0, 5);
    const matchedTracks = trackPool.filter((t) =>
      String(t.title || '').toLowerCase().includes(q) ||
      String(t.artist || '').toLowerCase().includes(q) ||
      String(t.genre || '').toLowerCase().includes(q) ||
      String(t.album || t.release || '').toLowerCase().includes(q) ||
      (t.writers || []).some((w) => String(w.name || '').toLowerCase().includes(q)) ||
      (t.producers || []).some((p) => String(p.name || '').toLowerCase().includes(q))
    ).slice(0, 5);
    const matchedArtists = artistPool.filter((art) =>
      String(art.name || '').toLowerCase().includes(q) ||
      String(art.genre || '').toLowerCase().includes(q) ||
      String(art.location || '').toLowerCase().includes(q) ||
      String(art.role || '').toLowerCase().includes(q)
    ).slice(0, 4);
    const matchedPodcasts = podcastPool.filter((p) =>
      String(p.title || '').toLowerCase().includes(q) ||
      String(p.host || '').toLowerCase().includes(q) ||
      String(p.genre || '').toLowerCase().includes(q)
    ).slice(0, 3);
    const djMixPool = (djMixes && djMixes.length > 0) ? djMixes : [];
    const matchedDjMixes = djMixPool.filter((m) =>
      String(m.title || '').toLowerCase().includes(q) ||
      String(m.dj_name || m.artist || '').toLowerCase().includes(q) ||
      String(m.genre || '').toLowerCase().includes(q)
    ).slice(0, 3);
    return { albums: matchedAlbums, tracks: matchedTracks, artists: matchedArtists, podcasts: matchedPodcasts, djMixes: matchedDjMixes };
  }, [heroSearchQuery, albums, tracks, artists, podcastsList, djMixes]);

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    const q = heroSearchQuery.trim();
    if (!q) return;
    setExploreSearch(q);
    navigate(`/?view=explore&q=${encodeURIComponent(q)}`);
  };
  const [exploreFilter, setExploreFilter] = useState(() => {
    const f = searchParams.get('filter');
    return (f && ['all', 'creators', 'singles', 'albums', 'dj-mixes', 'playlists'].includes(f)) ? f : 'all';
  });
  const [exploreGenre, setExploreGenre] = useState('all');
  const [exploreSort, setExploreSort] = useState('newest');
  const [explorePage, setExplorePage] = useState(1);
  const [podcastPage, setPodcastPage] = useState(1);
  const [activeHiFiTrack, setActiveHiFiTrack] = useState(null);
  const [isHiFiPlaying, setIsHiFiPlaying] = useState(false);
  const creatorSlugParam = searchParams.get('creator');
  const filterParam = searchParams.get('filter');

  const checkReleaseExplicit = (item) => {
    if (!item) return false;
    if (isExplicit(item) || isReleaseExplicit(item)) return true;
    const title = (item.title || item.release || '').toLowerCase().trim();
    if (title.includes('explicit')) return true;
    if (Array.isArray(tracks)) {
      return tracks.some(t => {
        const rel = (t.release || t.album || '').toLowerCase().trim();
        const trkTitle = (t.title || '').toLowerCase().trim();
        return (rel === title || trkTitle === title) && isExplicit(t);
      });
    }
    return false;
  };

  useEffect(() => {
    if (filterParam && ['all', 'creators', 'singles', 'albums', 'dj-mixes', 'playlists'].includes(filterParam)) {
      setExploreFilter(filterParam);
      setExplorePage(1);
    }
  }, [filterParam]);
  const [selectedCreatorProfile, setSelectedCreatorProfile] = useState(null);
  const { formatPrice, currencyInfo, regionalMessaging, getRegionalMessaging } = useRegion();
  const [planBillingCycle, setPlanBillingCycle] = useState('monthly');
  const [planFaqOpenIndex, setPlanFaqOpenIndex] = useState(-1);

  useEffect(() => {
    if (creatorSlugParam) {
      const match = (artists && artists.length > 0 ? artists : AUTHORITATIVE_CATALOG_ARTISTS).find(a => 
        a.subdomain?.toLowerCase() === creatorSlugParam.toLowerCase() ||
        a.id?.toLowerCase() === creatorSlugParam.toLowerCase() ||
        a.name?.toLowerCase().replace(/[^a-z0-9]/g, '') === creatorSlugParam.toLowerCase()
      );
      if (match) {
        setSelectedCreatorProfile(match);
      }
    }
  }, [creatorSlugParam, artists]);

  useEffect(() => {
    const apiBase = getApiBase();
    const refreshLiveCatalog = () => {
      fetch(`${apiBase}/api/catalog/tracks?all=true`)
        .then(res => res.json())
        .then(data => {
          if (data && data.tracks && Array.isArray(data.tracks) && data.tracks.length > 0) {
            setTracks(data.tracks);
          }
        })
        .catch(() => {});

      fetch(`${apiBase}/api/catalog/artists?all=true`)
        .then(res => res.json())
        .then(data => {
          if (data && data.artists && Array.isArray(data.artists) && data.artists.length > 0) {
            const incoming = data.artists.map(a => {
              const isDj = a.creator_type === 'dj' ||
                (a.role && (a.role.toLowerCase().includes('dj') || a.role.toLowerCase().includes('turntablist') || a.role.toLowerCase().includes('selector'))) ||
                (a.subdomain && (a.subdomain.includes('dj') || a.subdomain.includes('khalid') || a.subdomain.includes('selector'))) ||
                (a.name && (a.name.toLowerCase().startsWith('dj') || a.name.toLowerCase().includes('khalid') || a.name.toLowerCase().includes('selector')));
              return {
                ...a,
                creator_type: isDj ? 'dj' : (a.creator_type || 'artist')
              };
            });
            const merged = [...incoming];
            for (const authArtist of AUTHORITATIVE_CATALOG_ARTISTS) {
              if (!merged.some(m => (m.id && m.id === authArtist.id) || (m.subdomain && m.subdomain.toLowerCase() === authArtist.subdomain?.toLowerCase()))) {
                merged.push(authArtist);
              }
            }
            setArtists(merged);
          }
        })
        .catch(() => {});

      fetch(`${apiBase}/api/catalog/albums`)
        .then(res => res.json())
        .then(data => {
          if (data && data.albums && Array.isArray(data.albums) && data.albums.length > 0) {
            setAlbums(data.albums);
          }
        })
        .catch(() => {});

      fetch(`${apiBase}/api/dj-mixes`)
        .then(res => res.json())
        .then(data => {
          const arr = Array.isArray(data) ? data : data?.data;
          if (Array.isArray(arr) && arr.length > 0) {
            setDjMixes(arr);
          }
        })
        .catch(() => {});
    };

    refreshLiveCatalog();
    const onCatalogEvent = () => refreshLiveCatalog();
    window.addEventListener('tunestreamCatalogUpdated', onCatalogEvent);
    window.addEventListener('focus', onCatalogEvent);
    let bc = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('tunestream_catalog_sync');
        bc.onmessage = () => refreshLiveCatalog();
      }
    } catch (_) {}
    const pollTimer = setInterval(refreshLiveCatalog, 30000);

    return () => {
      window.removeEventListener('tunestreamCatalogUpdated', onCatalogEvent);
      window.removeEventListener('focus', onCatalogEvent);
      clearInterval(pollTimer);
      try { bc?.close(); } catch (_) {}
    };
  }, []);

  const [playlists, setPlaylists] = useState(() => {
    try {
      const saved = localStorage.getItem('tunestream_playlists');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      { id: 1, name: 'Afrobeat Essentials', desc: 'The hottest tracks from Lagos and Accra.', tracks: 12, bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
      { id: 2, name: 'Acoustic Chill Africa', desc: 'Unplugged guitar and soul vibes.', tracks: 8, bg: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)' },
      { id: 3, name: 'Amapiano Heat', desc: 'Pretoria and Johannesburg club starters.', tracks: 15, bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
    ];
  });

  const savePlaylists = (newList) => {
    setPlaylists(newList);
    try {
      localStorage.setItem('tunestream_playlists', JSON.stringify(newList));
    } catch (e) {}
  };

  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [newPlaylistBg, setNewPlaylistBg] = useState('linear-gradient(135deg, #10b981 0%, #059669 100%)');

  const TUNESTREAM_HERO_SLIDES = [
    {
      img: tunestreamHeader2Img,
      dot: '#22d3ee',
      badge: 'FLAC · Lossless · Zero Ads',
      headline1: 'Hear every detail.',
      headline2: 'Nothing compressed.',
      headline2Color: '#22d3ee',
      sub: 'Studio-grade audio quality for listeners who refuse to settle. TuneStream delivers lossless audio straight from the source — free, forever.',
    },
    {
      img: tunestreamHeaderImg,
      dot: '#10b981',
      badge: 'Free Download · No Credit Card',
      headline1: 'Carry the catalogue.',
      headline2: 'Even off-grid.',
      headline2Color: '#10b981',
      sub: 'High-fidelity FLAC audio with cellular-aware streaming. Tip creators mid-track, share your credit vault across every device.',
    },
    {
      img: tunestreamHeader3Img,
      dot: '#f59e0b',
      badge: (regionalMessaging && regionalMessaging.badge) || 'African Artists · Global Reach',
      headline1: (regionalMessaging && regionalMessaging.headline1) || 'Feel the crowd.',
      headline2: (regionalMessaging && regionalMessaging.headline2) || 'Anywhere on earth.',
      headline2Color: '#f59e0b',
      sub: (regionalMessaging && regionalMessaging.sub) || 'From Lagos to London, Nairobi to New York — stream the full depth of African music culture with built-in creator tipping and direct support.',
    },
  ];
  const INTERIOR_HEADER_MAP = {
  explore: tunestreamHeader2Img,
  playlists: tunestreamHeader3Img,
  'create-playlist': tunestreamHeader2Img,
  'browse-podcasts': tunestreamHeader3Img,
  apps: tunestreamHeaderImg,
  free: tunestreamHeader2Img,
  premium: tunestreamHeader3Img,
  help: tunestreamHeaderImg,
  };
  const [autoplay, setAutoplay] = useState(true);
  const [playerPlaying, setPlayerPlaying] = useState(true);
  const [playerProgress, setPlayerProgress] = useState(0);
  const playerTimer = useRef(null);

  useEffect(() => {
    if (!autoplay || !playerPlaying) { clearInterval(playerTimer.current); return; }
    playerTimer.current = setInterval(() => {
      setPlayerProgress(p => {
        if (p >= 100) { clearInterval(playerTimer.current); return 0; }
        return p + 100 / 212;
      });
    }, 1000);
    return () => clearInterval(playerTimer.current);
  }, [autoplay, playerPlaying]);

  const scrollToSection = (id) => {
    if (view !== 'listen') {
      const sp = new URLSearchParams(location.search);
      sp.set('view', 'listen');
      navigate(`?${sp.toString()}`);
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const ICONS = { Headphones: RiHeadphoneFill, TrendingUp: RiLineChartFill, CreditCard: RiBankCardFill };
  const HERO_IMAGE_MAP = {
    listenHero: listenHeroImg,
    heroMusic1: heroMusic1Img,
    heroMusic2: heroMusic2Img,
    heroMusic3: heroMusic3Img,
    heroMusic4: heroMusic4Img,
    distributeHero: distributeHeroImg,
  };

  const [currentSlide, setCurrentSlide] = useState(0);
  const [slideState, setSlideState] = useState('in');
  const [progress, setProgress] = useState(0);
  const [titleHovered, setTitleHovered] = useState(false);
  const progressRef = useRef(null);
  const timerRef = useRef(null);
  const SLIDE_DURATION = 36000;
  const TRANSITION_OUT_MS = 400;

  const slides = normalizedSlug === 'tunestream' ? TUNESTREAM_HERO_SLIDES : (data?.heroSlides || []);
  const slideCount = slides.length;
  const currentSlideData = slides[currentSlide] || null;

  const goToSlide = (index) => {
    if (index === currentSlide) return;
    if (progressRef.current) cancelAnimationFrame(progressRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);
    setSlideState('out');
    setTimeout(() => {
      setCurrentSlide(index);
      setProgress(0);
      setSlideState('in');
    }, TRANSITION_OUT_MS);
  };
  const goToPrevSlide = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    goToSlide((currentSlide - 1 + slideCount) % slideCount);
  };
  const goToNextSlide = (e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    goToSlide((currentSlide + 1) % slideCount);
  };

  useEffect(() => {
    if (!slideCount || heroSearchFocused || heroSearchQuery.trim()) return undefined;
    const startTime = Date.now();
    const updateProgress = () => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / SLIDE_DURATION) * 100, 100);
      setProgress(newProgress);
      if (newProgress < 100) {
        progressRef.current = requestAnimationFrame(updateProgress);
      }
    };
    progressRef.current = requestAnimationFrame(updateProgress);
    timerRef.current = setTimeout(() => {
      setSlideState('out');
      setTimeout(() => {
        setCurrentSlide((prev) => (prev + 1) % slideCount);
        setProgress(0);
        setSlideState('in');
      }, TRANSITION_OUT_MS);
    }, SLIDE_DURATION);
    return () => {
      if (progressRef.current) cancelAnimationFrame(progressRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentSlide, slideCount, heroSearchFocused, heroSearchQuery]);

  if (!data) {
    return (
      <div className="container" style={{ padding: '120px 24px', textAlign: 'center' }}>
        <h2 style={{ color: '#f1f5f9' }}>App not found</h2>
        <Link to="/native-apps" className="btn-primary" style={{ display: 'inline-block', marginTop: '20px' }}>
          See all native apps
        </Link>
      </div>
    );
  }

  const HeroIcon = ICONS[data.icon];

  const renderHeroCta = (slide, which) => {
    const label = which === 'b1' ? slide.b1 : slide.b2;
    const link = which === 'b1' ? slide.b1link : slide.b2link;
    const action = which === 'b1' ? slide.b1action : slide.b2action;
    const cls = which === 'b1' ? 'hbp' : 'hbg';
    const normalizedSlug = 'tunestream';
    const testId = `landing-hero-${which}-${normalizedSlug}`;
    if (action === 'appstore' || action === 'googleplay') {
      const storeName = action === 'appstore' ? 'App Store' : 'Google Play';
      return (
        <button
          type="button"
          className={cls}
          onClick={() => setDownloadModalPlatform(action === 'appstore' ? 'ios' : 'android')}
          data-testid={testId}
          style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
        >
          {label}
        </button>
      );
    }
    return (
      <Link to={link} className={cls} data-testid={testId}>{label}</Link>
    );
  };

  if (normalizedSlug === 'tunestream') {

    const renderTopHeader = () => {
      if (view === 'listen') {
        const slide = TUNESTREAM_HERO_SLIDES[currentSlide] || TUNESTREAM_HERO_SLIDES[0];
        const portalOrigin = (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'))
          ? `${window.location.protocol}//${window.location.hostname}:3000`
          : 'https://tunemavens.com';
        return (
          <>
            <div className="hw">
              <div className="bgs">
                {TUNESTREAM_HERO_SLIDES.map((s, idx) => (
                  <div
                    key={idx}
                    className={`bg ${currentSlide === idx ? 'on' : ''}`}
                    style={{
                      backgroundImage: `url(${s.img})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      filter: currentSlide === idx
                        ? (titleHovered ? 'brightness(1.05) blur(0px)' : 'brightness(0.7) blur(1.5px)')
                        : 'none',
                      transform: currentSlide === idx && titleHovered ? 'scale(1.04)' : 'scale(1)',
                      transition: 'filter 0.8s cubic-bezier(0.25, 1, 0.5, 1), transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
                    }}
                  />
                ))}
                <div
                  className="bgo"
                  style={{
                    opacity: titleHovered ? 0.3 : 0.8,
                    transition: 'opacity 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
                  }}
                />
              </div>

              <div className="hs">
                <div
                  className="hcont"
                  key={currentSlide}
                  onMouseEnter={() => setTitleHovered(true)}
                  onMouseLeave={() => setTitleHovered(false)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={`he hbadge ${slideState}`}>
                    <span
                      className="bdot"
                      style={{
                        background: '#10b981',
                        animation: 'pulseGlow 2s infinite',
                      }}
                    />
                    <span>{HOMEPAGE_COPY.hero.badge}</span>
                  </div>

                  <h1 className="ht htitle" data-testid="landing-hero-headline">
                    <span className={`ht-line ht-line-1 ${slideState}`}>{HOMEPAGE_COPY.hero.headline}</span>
                  </h1>

                  <p className={`hp hsub ${slideState}`} style={{ maxWidth: '640px' }}>
                    {HOMEPAGE_COPY.hero.subtext}
                  </p>

                  <div className={`hb hbtns ${slideState}`} style={{ flexWrap: 'wrap', alignItems: 'center', gap: '12px', position: 'relative', zIndex: 30 }}>
                    {sessionUser ? (
                      <button
                        type="button"
                        onClick={() => navigate('?view=explore')}
                        className="hbp"
                        data-testid="hero-primary-cta"
                        style={{ border: 'none', fontFamily: 'inherit', background: '#10b981', color: '#06120e', fontWeight: 800, padding: '14px 26px', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        {HOMEPAGE_COPY.hero.primaryCtaLoggedIn}
                      </button>
                    ) : (
                      <Link
                        to="/register"
                        className="hbp"
                        data-testid="hero-primary-cta"
                        style={{ background: '#10b981', color: '#06120e', fontWeight: 800, padding: '14px 26px', borderRadius: '6px', textDecoration: 'none' }}
                      >
                        {HOMEPAGE_COPY.hero.primaryCtaLoggedOut}
                      </Link>
                    )}
                    <a
                      href="#how-it-works"
                      className="hbg"
                      data-testid="hero-secondary-cta"
                      onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }}
                    >
                      {HOMEPAGE_COPY.hero.secondaryCta}
                    </a>
                  </div>
                  <p style={{ marginTop: '12px', fontSize: '12.5px', color: '#cbd5e1', fontWeight: 600 }}>
                    {HOMEPAGE_COPY.hero.reassurance}
                  </p>
                </div>
              </div>

              <div className={`sui-arrows ${slideState}`}>
                <button type="button" className="slide-nav prev" onClick={goToPrevSlide} aria-label="Previous slide" data-testid="landing-hero-prev">‹</button>
                <button type="button" className="slide-nav next" onClick={goToNextSlide} aria-label="Next slide" data-testid="landing-hero-next">›</button>
              </div>

              <div className={`sui-bottom ${slideState}`}>
                <div className="spr">
                  <div className="spb" style={{ width: `${progress}%` }} />
                </div>
                <div className="sdots">
                  {TUNESTREAM_HERO_SLIDES.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`sd ${index === currentSlide ? 'on' : ''}`}
                      onClick={() => goToSlide(index)}
                      aria-label={`Go to slide ${index + 1}`}
                      data-testid={`landing-hero-dot-${index}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div
              data-testid="tunestream-artist-strip"
              style={{
                background: '#0b0f1e',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                borderBottom: '1px solid rgba(34, 211, 238, 0.22)',
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                flexWrap: 'wrap',
                fontSize: '13px',
                color: '#e2e8f0'
              }}
            >
              <span>Are you an artist?</span>
              <Link
                to="/register?persona=creator"
                style={{
                  color: '#22d3ee',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px'
                }}
              >
                Upload free
              </Link>
              <span style={{ color: '#64748b' }}>·</span>
              <Link
                to="?view=explore&filter=creators"
                style={{ color: '#94a3b8', fontSize: '12.5px', textDecoration: 'none' }}
              >
                For Creators
              </Link>
            </div>
          </>
        );
      }

      // If viewing a Creator Profile, render the creator's bespoke retina header in place of the page header!
      if (selectedCreatorProfile) {
        const creatorHeaderImg = selectedCreatorProfile.headerImageUrl || selectedCreatorProfile.banner || `/headers/header_${selectedCreatorProfile.subdomain}_custom.jpg`;
        return (
          <div 
            className="page-header-banner creator-profile-page-header" 
            style={{ 
              backgroundImage: `url(${creatorHeaderImg})`, 
              backgroundSize: 'cover', 
              backgroundPosition: 'center', 
              borderRadius: '0px', 
              overflow: 'hidden', 
              marginBottom: '32px',
              boxShadow: '0 12px 36px rgba(0,0,0,0.85)',
              position: 'relative',
              minHeight: '340px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%'
            }}
          >
            <div className="page-header-overlay" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(6, 8, 19, 0.35) 0%, rgba(6, 8, 19, 0.88) 100%)', zIndex: 1 }} />
            <div className="page-header-content" style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '60px 24px 20px', maxWidth: '850px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(34, 211, 238, 0.16)', border: '1px solid rgba(34, 211, 238, 0.45)', padding: '4px 14px', borderRadius: '3px', marginBottom: '14px' }}>
                <span style={{ fontSize: '11px', fontWeight: '800', color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {selectedCreatorProfile.role || 'Verified Creator'}
                </span>
                <span style={{ color: 'rgba(255,255,255,0.4)' }}>•</span>
                <span style={{ fontSize: '11px', color: '#10b981', fontWeight: '700' }}>
                  Verified Profile
                </span>
              </div>
              <h1 className="page-header-title" style={{ fontSize: 'clamp(32px, 5vw, 50px)', fontWeight: '800', color: '#ffffff', margin: '0 0 12px', textShadow: '0 4px 20px rgba(0,0,0,0.85)', letterSpacing: '-0.02em' }}>
                {selectedCreatorProfile.name}
              </h1>
              <div className="page-header-breadcrumb" style={{ marginTop: '12px', fontSize: '13px', color: '#94a3b8', display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCreatorProfile(null);
                    const sp = new URLSearchParams(location.search);
                    sp.delete('creator');
                    navigate(`?${sp.toString()}`, { replace: true });
                  }}
                  style={{ background: 'none', border: 'none', color: '#22d3ee', cursor: 'pointer', fontWeight: '600', padding: 0, fontSize: '13px' }}
                >
                  Explore Creators
                </button>
                <span>/</span>
                <span style={{ color: '#fff', fontWeight: '600' }}>{selectedCreatorProfile.name}</span>
                <span>•</span>
                <span style={{ color: '#10b981', fontFamily: 'monospace', fontWeight: '700' }}>@{selectedCreatorProfile.subdomain}</span>
              </div>
            </div>
          </div>
        );
      }

      const headerMeta = {
        explore: { title: 'Explore Creators', breadcrumb: 'Explore' },
        playlists: { title: 'My Playlists', breadcrumb: 'My Suite / Playlists' },
        'create-playlist': { title: 'Create Playlist', breadcrumb: 'My Suite / Create' },
        'browse-podcasts': { title: 'Browse Podcasts', breadcrumb: 'My Suite / Podcasts' },
        'podcaster-studio': { title: 'TuneMavens Podcast Studio & EPK', breadcrumb: 'My Suite / Podcast Studio' },
        'podcast-studio': { title: 'TuneMavens Podcast Studio & EPK', breadcrumb: 'My Suite / Podcast Studio' },
        tours: { title: 'Tours, Ticketing & Masterclasses', breadcrumb: 'My Suite / Tours and Events' },
        events: { title: 'Tours, Ticketing & Masterclasses', breadcrumb: 'My Suite / Tours and Events' },
        concerts: { title: 'Tours, Ticketing & Masterclasses', breadcrumb: 'My Suite / Tours and Events' },
        apps: { title: 'TuneStream Apps', breadcrumb: 'Apps' },
        free: { title: 'TuneStream Free', breadcrumb: 'Plans / Free' },
        premium: { title: 'TuneStream Premium', breadcrumb: 'Plans / Premium' },
        plans: { title: 'Membership & Access Plans', breadcrumb: 'Plans' },
        help: { title: 'Help & Documentation', breadcrumb: 'Support / Documentation' },
        docs: { title: 'Help & Documentation', breadcrumb: 'Support / Documentation' },
        blog: { title: 'TuneStream Blog & Sound Forum', breadcrumb: 'Community / Blog & Forum' },
        forum: { title: 'Community Discussions & Sound Forum', breadcrumb: 'Community / Forum' },
        support: { title: 'Support Desk & Claims Resolution', breadcrumb: 'Support / Support Desk' },
        tickets: { title: 'Support Desk & Claims Resolution', breadcrumb: 'Support / Support Desk' }
      };

      const meta = headerMeta[view] || { title: 'TuneStream', breadcrumb: 'Portal' };

      return (
        <div 
          className="page-header-banner" 
          style={{ 
            backgroundImage: `url(${INTERIOR_HEADER_MAP[view] || tunestreamHeaderImg})`, 
            backgroundSize: 'cover', 
            backgroundPosition: 'center', 
            borderRadius: '0px', 
            overflow: 'hidden', 
            marginBottom: '40px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            position: 'relative',
            minHeight: '280px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%'
          }}
        >
          <div className="page-header-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(7, 14, 27, 0.8)', zIndex: 1 }} />
          <div className="page-header-content" style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '80px 24px 0' }}>
            <h1 className="page-header-title" style={{ fontSize: '32px', fontWeight: '800', color: '#fff', margin: 0 }}>{meta.title}</h1>
            <div className="page-header-breadcrumb" style={{ marginTop: '12px', fontSize: '13px', color: 'var(--mu)', display: 'flex', justifyContent: 'center', gap: '6px', alignItems: 'center' }}>
              <Link to="/native-apps/tunestream?view=listen" style={{ color: 'var(--cyan)', textDecoration: 'none' }}>TuneStream</Link>
              <span>/</span>
              <span style={{ color: '#fff' }}>{meta.breadcrumb}</span>
            </div>
          </div>
        </div>
      );
    };


    const Pagination = ({ currentPage, totalItems, itemsPerPage, onPageChange }) => {
      const totalPages = Math.ceil(totalItems / itemsPerPage);
      if (totalPages <= 1) return null;

      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginTop: '40px' }}>
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            style={{
              padding: '8px 16px',
              background: currentPage === 1 ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '3px',
              color: currentPage === 1 ? 'rgba(255,255,255,0.3)' : '#fff',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              fontSize: '13px'
            }}
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              style={{
                width: '36px',
                height: '36px',
                background: currentPage === page ? 'var(--green)' : 'rgba(255,255,255,0.05)',
                border: currentPage === page ? 'none' : '1px solid rgba(255,255,255,0.08)',
                borderRadius: '3px',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 'bold'
              }}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            style={{
              padding: '8px 16px',
              background: currentPage === totalPages ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '3px',
              color: currentPage === totalPages ? 'rgba(255,255,255,0.3)' : '#fff',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              fontSize: '13px'
            }}
          >
            Next
          </button>
        </div>
      );
    };


    const renderPlansSection = () => {
      const topUpPacks = [
        {
          id: 'free-listener',
          name: 'TuneStream Free (Always Free)',
          badge: 'Always Free • Ad-Supported',
          badgeColor: '#10b981',
          border: '1px solid rgba(16, 185, 129, 0.45)',
          price: 0,
          priceDisplay: formatPrice ? formatPrice(0) : '$0',
          period: '/ always free',
          subtext: 'Ad-supported via Corporate Ad Services • Plus 150 Welcome Credits',
          desc: 'Stream music and podcasts for free forever, supported by brief Corporate Ad audio spots played at intervals between tracks (similar to World Standards Free). Any paid account automatically transitions back here once credits run out.',
          credits: 150,
          features: [
            'Always Free forever — no credit card required',
            'Ad-supported streaming via TuneMavens Corporate Ad Services between tracks',
            'Includes 150 Welcome Credits on signup to test ad-free 24-bit FLAC',
            'Full access to Podcasts, Podcaster EPKs & custom playlist crates',
            'Automatic fallback: Paid accounts transition here when credits hit 0'
          ],
          cta: 'Start Listening Free',
          ctaStyle: {
            background: 'rgba(16, 185, 129, 0.16)',
            border: '1px solid rgba(16, 185, 129, 0.5)',
            color: '#10b981'
          },
          isFree: true
        },
        {
          id: 'starter-floor',
          name: 'Casual Listener Floor',
          badge: 'Accessible Floor',
          badgeColor: '#06b6d4',
          border: '1px solid rgba(6, 182, 212, 0.45)',
          price: 2.50,
          priceDisplay: formatPrice ? formatPrice(2.50) : '$2.50',
          period: '/ one-time top-up',
          subtext: '250 Listener Credits (KSh 250 / $2.50) • Accessible Floor',
          desc: '250 Listener Credits. Enjoy 100% ad-free 24-bit lossless music & podcasts, offline caching, and direct artist/podcaster tipping. Transitions back to TuneStream Free when credits reach 0.',
          credits: 250,
          features: [
            '250 Non-Expiring Listener Credits (KSh 250 / $2.50)',
            '100% Ad-Free 24-bit / 96kHz FLAC lossless music & podcasts',
            'Direct artist & podcaster tipping (95% to creator · 5% platform fee)',
            'Smart offline cache on mobile and desktop',
            'Seamless fallback to Always-Free tier if credits reach 0'
          ],
          cta: 'Top-Up 250 Credits',
          ctaStyle: {
            background: 'rgba(6, 182, 212, 0.15)',
            border: '1px solid #06b6d4',
            color: '#06b6d4'
          },
          suggestedPkg: 'starter-floor'
        },
        {
          id: 'growth-pack',
          name: 'Music & Podcast Fan Pack',
          badge: 'Fan Favorite',
          badgeColor: '#22d3ee',
          border: '1px solid rgba(34, 211, 238, 0.45)',
          price: 5.00,
          priceDisplay: formatPrice ? formatPrice(5.00) : '$5.00',
          period: '/ one-time top-up',
          subtext: '500 Listener Credits (KSh 500 / $5.00) • 100% Ad-Free',
          desc: '500 Listener Credits. Ample credits for active daily streaming, offline playlist storage, and tipping multiple creators.',
          credits: 500,
          features: [
            '500 Non-Expiring Listener Credits (KSh 500 / $5.00)',
            '100% Ad-Free 24-bit / 96kHz FLAC lossless playback',
            '8GB Smart offline mobile & desktop caching',
            'Direct fan tips and WhatsApp release notifications',
            'Reverts seamlessly to Always-Free tier if credits deplete'
          ],
          cta: 'Top-Up 500 Credits',
          ctaStyle: {
            background: 'rgba(34, 211, 238, 0.15)',
            border: '1px solid #22d3ee',
            color: '#22d3ee'
          },
          suggestedPkg: 'growth-pack'
        },
        {
          id: 'pro-maven',
          name: 'Superfan & Audiophile Pack',
          badge: 'Most Popular • Best Value',
          badgeColor: '#00f2fe',
          border: '2px solid #00f2fe',
          boxShadow: '0 0 28px rgba(0, 242, 254, 0.28)',
          price: 10.00,
          priceDisplay: formatPrice ? formatPrice(10.00) : '$10.00',
          period: '/ one-time top-up',
          subtext: '1,000 Listener Credits (KSh 1,000 / $10.00) • Studio Hi-Fi',
          desc: '1,000 Listener Credits. Built for dedicated music fans and audiophiles who want bit-perfect 24-bit sound, permanent downloads, and VIP fan badges.',
          credits: 1000,
          popular: true,
          features: [
            '1,000 Non-Expiring Listener Credits (KSh 1,000 / $10.00)',
            'Bit-perfect DAC output & 10-band audiophile EQ',
            'Download lossless tracks, albums & podcast episodes to keep',
            'VIP Supporter badge on Artist & Podcaster EPK walls',
            'Early access to live concert tickets & secret drops',
            'Automatically reverts to Always-Free tier if credits deplete'
          ],
          cta: 'Top-Up 1,000 Credits',
          ctaStyle: {
            background: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',
            border: 'none',
            color: '#060813',
            boxShadow: '0 0 20px rgba(0, 242, 254, 0.45)',
            fontWeight: '900'
          },
          suggestedPkg: 'pro-maven'
        },
        {
          id: 'studio-master',
          name: 'Duo & Friends Pack',
          badge: '2 Listener Profiles',
          badgeColor: '#ec4899',
          border: '1px solid rgba(236, 72, 153, 0.45)',
          price: 50.00,
          priceDisplay: formatPrice ? formatPrice(50.00) : '$50.00',
          period: '/ one-time top-up',
          subtext: '5,000 Shared Credits (KSh 5,000 / $50.00) • 2 Profiles',
          desc: '5,000 Listener Credits. Share one credit balance across two private listener accounts with blended playlists, ad-free podcasts, and offline storage.',
          credits: 5000,
          features: [
            '5,000 Shared Listener Credits (100% Ad-Free for both)',
            '2 private listener profiles with separate music & podcast libraries',
            'Auto-generated Shared Duo Mix playlist',
            '8GB smart offline storage per listener device',
            'Reverts seamlessly to Always-Free tier when credits reach 0'
          ],
          cta: 'Top-Up 5,000 Credits',
          ctaStyle: {
            background: 'rgba(236, 72, 153, 0.15)',
            border: '1px solid #ec4899',
            color: '#f472b6'
          },
          suggestedPkg: 'studio-master'
        },
        {
          id: 'label-team-starter',
          name: 'Family & Household Vault',
          badge: 'Up to 6 Listeners',
          badgeColor: '#a855f7',
          border: '1px solid rgba(168, 85, 247, 0.45)',
          price: 75.00,
          priceDisplay: formatPrice ? formatPrice(75.00) : '$75.00',
          period: '/ one-time top-up',
          subtext: '7,500 Shared Credits (KSh 7,500 / $75.00) • Team Tier',
          desc: '7,500 Listener Credits. Power your entire household with up to 6 individual listener accounts, kid-safe filters, and home Hi-Fi casting.',
          credits: 7500,
          team: true,
          features: [
            '7,500 Household Credits for up to 6 accounts (KSh 7,500 / $75.00)',
            '100% Ad-Free music & podcast streaming for the whole house',
            'Blended Family Mix crate & parental lyrics filter',
            'Multi-room Hi-Fi casting (Sonos, AirPlay 2, CarPlay)',
            'Automatic transition to Always-Free tier if credits hit 0'
          ],
          cta: 'Top-Up 7,500 Credits',
          ctaStyle: {
            background: 'rgba(168, 85, 247, 0.15)',
            border: '1px solid #a855f7',
            color: '#c084fc'
          },
          suggestedPkg: 'label-team-starter'
        }
      ];

      const comparisonMatrix = [
        { feature: 'Account Cost', starter: '$0 Forever (Always Free)', creator: '$2.50 Starter Top-Up (KSh 250)', pro: '$10.00 Pro Top-Up (KSh 1,000)', studio: '$50.00+ Studio Top-Up (KSh 5,000+)' },
        { feature: 'Ad Experience', starter: 'Ad-Supported (Corporate Ad Intervals)', creator: '100% Ad-Free (While Credits Active)', pro: '100% Ad-Free (While Credits Active)', studio: '100% Ad-Free (2–6 Listeners)' },
        { feature: 'When Credits Expire / Hit 0', starter: 'Continues Streaming Free (Ad-Supported)', creator: 'Auto-Transitions to Always-Free Tier', pro: 'Auto-Transitions to Always-Free Tier', studio: 'Auto-Transitions to Always-Free Tier' },
        { feature: 'Music & Podcast Quality', starter: 'Standard + 150 Lossless Welcome Credits', creator: 'Lossless 24-Bit / 96kHz FLAC', pro: 'Studio Master 24/96kHz + 10-Band EQ', studio: 'Multi-Room 24/96kHz Hi-Fi' },
        { feature: 'Offline Library & Podcast Cache', starter: 'Web & Mobile Streaming', creator: '8GB Smart Offline Cache', pro: '8GB Cache + Permanent Downloads', studio: '8GB Cache per Listener' },
        { feature: 'Direct Artist & Podcaster Tipping', starter: 'Via Welcome Credits', creator: '100% Direct to Creator Wallet', pro: '100% Direct + VIP Fan Badge', studio: '100% Direct + Group Gifting' },
        { feature: 'Monthly Subscription Bills', starter: 'Zero ($0/mo forever)', creator: 'Zero ($0/mo forever)', pro: 'Zero ($0/mo forever)', studio: 'Zero ($0/mo forever)' }
      ];

      const planFaqs = [
        {
          q: 'How does the TuneStream Always-Free account work?',
          a: 'TuneStream Free is 100% free forever. Just like World Standards Free, you can stream full songs, albums, and podcasts on demand, supported by brief 15-to-30 second audio spots from TuneMavens Corporate Ad Services played at intervals between tracks. Every ad impression still pays the artists and podcasters you listen to!'
        },
        {
          q: 'What happens to my paid account when my credits run out or expire?',
          a: 'You are never locked out of your music or podcasts! The moment a paid account reaches 0 credits, it automatically and seamlessly transitions back to a TuneStream Free (Ad-Supported) account. You keep all your playlists, saved podcasts, and history, and you can top up credits again whenever you want to return to 100% ad-free 24-bit lossless playback.'
        },
        {
          q: 'Why does TuneStream use credit top-ups instead of monthly subscriptions?',
          a: 'Subscriptions charge you every month whether you listen or not. With TuneStream, our base tier is Always Free (Ad-Supported), and topping up credits unlocks 100% ad-free 24-bit FLAC streaming, offline caching, and direct artist/podcaster tipping with zero recurring monthly bills.'
        },
        {
          q: 'How do Corporate Ad Services support artists and podcasters on Free streams?',
          a: 'Corporate brands book targeted audio campaigns through TuneMavens Corporate Ad Services. Whenever a Free-tier listener hears an ad spot between tracks or podcast chapters, the ad revenue is routed directly into the Split Cascade ledger of the artists and podcasters streamed in that session.'
        }
      ];

      const handlePackSelect = (pack) => {
        if (pack.isFree) {
          navigate('/register');
        } else {
          window.dispatchEvent(new CustomEvent('tunestreamOpenReload', {
            detail: {
              packName: pack.name,
              credits: pack.credits,
              price: pack.price,
              suggestedPkg: pack.suggestedPkg
            }
          }));
          window.dispatchEvent(new CustomEvent('tunemavens-prompt-credit-reload', {
            detail: {
              reason: `Top-Up ${pack.name} (${pack.credits.toLocaleString()} Listener Credits)`,
              suggestedPackageId: pack.suggestedPkg
            }
          }));
        }
      };

      return (
        <section id="plans-section" style={{ marginTop: '70px', marginBottom: '60px', textAlign: 'center', scrollMarginTop: '100px' }}>
          {/* Section Header */}
          <div style={{ maxWidth: '880px', margin: '0 auto 36px auto' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              padding: '6px 14px',
              borderRadius: '3px',
              fontSize: '11px',
              fontWeight: '700',
              color: '#10b981',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '14px'
            }}>
              <RiCoinsFill size={14} /> Always-Free Ad-Supported Tier • Or Ad-Free Credit Top-Ups
            </div>

            <h2 style={{ fontSize: '32px', fontWeight: '900', color: '#fff', margin: '0 0 12px 0', letterSpacing: '-0.02em' }}>
              Listen Free Forever (Ad-Supported) or Top Up Credits for 100% Ad-Free Hi-Fi.
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6', margin: '0 0 24px 0' }}>
              Enjoy our <strong>Always-Free Account</strong> powered by Corporate Ad Services played at intervals between tracks (just like World Standards Free), or top up Listener Credits anytime for 100% ad-free 24-bit lossless audio. When a paid account's credits run out, it automatically transitions back to Free—never locking you out.
            </p>

            {/* Zero Subscription & Auto-Transition Guarantee Banner */}
            <div style={{
              background: 'rgba(0, 240, 255, 0.05)',
              border: '1px solid rgba(0, 240, 255, 0.25)',
              borderRadius: '3px',
              padding: '12px 20px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              color: '#00f2fe',
              fontSize: '12.5px',
              fontWeight: '600'
            }}>
              <span>🛡️ Listener Promise: Zero monthly subscriptions ever. Paid accounts seamlessly revert to Always-Free (Ad-Supported) when credits expire.</span>
            </div>
          </div>

          {/* Top-Up Packs Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '20px',
            marginBottom: '40px',
            textAlign: 'left'
          }}>
            {topUpPacks.map((p) => (
              <div
                key={p.id}
                role="button"
                tabIndex={0}
                onClick={() => handlePackSelect(p)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePackSelect(p);
                  }
                }}
                style={{
                  background: '#090d1f',
                  border: p.border,
                  boxShadow: p.boxShadow || '0 8px 24px rgba(0, 0, 0, 0.5)',
                  borderRadius: '3px',
                  padding: '24px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  cursor: 'pointer'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: '800',
                      color: p.badgeColor,
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: `1px solid ${p.badgeColor}40`,
                      padding: '3px 8px',
                      borderRadius: '3px',
                      textTransform: 'uppercase'
                    }}>
                      {p.badge}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#fff', margin: '0 0 8px 0' }}>
                    {p.name}
                  </h3>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '28px', fontWeight: '900', color: '#fff' }}>
                      {p.priceDisplay}
                    </span>
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                      {p.period}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '14px' }}>
                    {p.subtext}
                  </div>

                  <p style={{ fontSize: '12.5px', color: '#cbd5e1', lineHeight: '1.5', margin: '0 0 20px 0', minHeight: '38px' }}>
                    {p.desc}
                  </p>

                  <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '16px', marginBottom: '20px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '10px' }}>
                      Listener Perks Included:
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {p.features.map((feat, fIdx) => (
                        <li key={fIdx} style={{ fontSize: '12px', color: '#e2e8f0', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <RiCheckFill size={14} color={p.badgeColor} style={{ flexShrink: 0, marginTop: '2px' }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handlePackSelect(p)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '3px',
                    fontWeight: '800',
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    ...p.ctaStyle
                  }}
                >
                  {p.cta}
                </button>
              </div>
            ))}
          </div>

          {/* Corporate Ad Services & Seamless Transition Strip */}
          <div style={{
            background: 'rgba(34, 211, 238, 0.04)',
            border: '1px solid rgba(34, 211, 238, 0.2)',
            borderRadius: '3px',
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '50px',
            textAlign: 'left'
          }}>
            <div style={{ flex: 1, minWidth: '280px' }}>
              <span style={{ fontSize: '13px', fontWeight: '800', color: '#22d3ee' }}>
                📢 Powered by TuneMavens Corporate Ad Services:
              </span>
              <span style={{ fontSize: '13px', color: '#cbd5e1', marginLeft: '8px' }}>
                Free accounts hear brief sponsor audio spots between tracks &amp; podcasts so artists and podcasters still get paid. Top up credits anytime to remove ads instantly!
              </span>
            </div>
            <button
              type="button"
              onClick={() => handlePackSelect(topUpPacks[2])}
              style={{
                background: 'rgba(34, 211, 238, 0.12)',
                border: '1px solid #22d3ee',
                color: '#22d3ee',
                padding: '6px 14px',
                borderRadius: '3px',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Go 100% Ad-Free with Credits &rarr;
            </button>
          </div>

          {/* Feature Comparison Table */}
          <div style={{
            background: '#090d1f',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '3px',
            padding: '32px',
            maxWidth: '1000px',
            margin: '0 auto 50px auto',
            overflowX: 'auto',
            textAlign: 'left'
          }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#fff', margin: '0 0 20px 0', textAlign: 'center' }}>
              Always-Free (Ad-Supported) vs. Ad-Free Credit Top-Up Packs
            </h3>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <th style={{ padding: '12px 16px', color: '#94a3b8', textAlign: 'left' }}>Listener Benefit</th>
                  <th style={{ padding: '12px 16px', color: '#10b981', textAlign: 'center' }}>Always-Free ($0)</th>
                  <th style={{ padding: '12px 16px', color: '#22d3ee', textAlign: 'center' }}>Casual Floor ($2.50 / KSh 250)</th>
                  <th style={{ padding: '12px 16px', color: '#00f2fe', textAlign: 'center' }}>Superfan ($10.00 / KSh 1,000)</th>
                  <th style={{ padding: '12px 16px', color: '#a855f7', textAlign: 'center' }}>Duo & Family ($50.00+ / KSh 5,000+)</th>
                </tr>
              </thead>
              <tbody>
                {comparisonMatrix.map((row, rIdx) => (
                  <tr key={rIdx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                    <td style={{ padding: '12px 16px', color: '#e2e8f0', fontWeight: '600' }}>{row.feature}</td>
                    <td style={{ padding: '12px 16px', color: '#94a3b8', textAlign: 'center' }}>{row.starter}</td>
                    <td style={{ padding: '12px 16px', color: '#22d3ee', fontWeight: '700', textAlign: 'center' }}>{row.creator}</td>
                    <td style={{ padding: '12px 16px', color: '#00f2fe', fontWeight: '800', textAlign: 'center' }}>{row.pro}</td>
                    <td style={{ padding: '12px 16px', color: '#c084fc', textAlign: 'center' }}>{row.studio}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Plan FAQs Accordion */}
          <div style={{
            background: '#090d1f',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '3px',
            padding: '32px',
            maxWidth: '860px',
            margin: '0 auto',
            textAlign: 'left'
          }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#fff', margin: '0 0 20px 0', textAlign: 'center' }}>
              Free Ad-Supported &amp; Credit Top-Up FAQs
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {planFaqs.map((faq, fIdx) => {
                const isOpen = planFaqOpenIndex === fIdx;
                return (
                  <div
                    key={fIdx}
                    style={{
                      background: isOpen ? 'rgba(34, 211, 238, 0.04)' : 'rgba(255, 255, 255, 0.02)',
                      border: isOpen ? '1px solid rgba(34, 211, 238, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)',
                      borderRadius: '3px',
                      overflow: 'hidden'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setPlanFaqOpenIndex(isOpen ? -1 : fIdx)}
                      style={{
                        width: '100%',
                        padding: '14px 18px',
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        textAlign: 'left',
                        color: '#fff',
                        fontSize: '13.5px',
                        fontWeight: '700',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <span>{faq.q}</span>
                      <span style={{ color: '#22d3ee', fontSize: '16px', fontWeight: 'bold' }}>
                        {isOpen ? '−' : '+'}
                      </span>
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 18px 14px 18px', fontSize: '13px', color: '#cbd5e1', lineHeight: '1.6' }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    };


    const renderListen = () => {
      const singlesList = tracks.filter(t => t.releaseType === 'Single' || (t.release && t.release.toLowerCase().includes('single')));
      const trendingSongs = tracks.map((t, idx) => ({
        id: t.id || t.isrc || `t_${idx}`,
        title: t.title,
        artist: t.artist || 'Ndufo',
        streams: `${t.streams || t.plays || '1.2M'} plays`,
        cover: normalizeMediaUrl(t.coverArt || t.cover) || `https://picsum.photos/seed/${t.id || idx}/400/400`,
        track: t
      }));

      const popularCreators = artists.map(a => ({
        id: a.id,
        name: a.name,
        role: a.role || (a.creator_type === 'dj' ? 'Club & Festival DJ' : 'Signed Creator'),
        genre: a.genre || 'Afro-fusion',
        listeners: a.listeners || (a.name === 'Ndufo' ? '3.4M listeners' : '1.2M listeners'),
        avatar: normalizeMediaUrl(a.avatar) || `https://picsum.photos/seed/${a.id}/400/400`,
        banner: a.banner,
        bio: a.bio,
        location: a.location,
        socials: a.socials,
        followers_count: a.followers_count,
        subscribers_count: a.subscribers_count,
        creator_type: a.creator_type || 'artist',
        subdomain: a.subdomain || (a.name ? a.name.toLowerCase().replace(/[^a-z0-9]/g, '') : 'ndufo')
      }));

      const popularSingles = singlesList.map((t, idx) => ({
        ...t,
        id: t.id || t.isrc || `s_${idx}`,
        title: t.title,
        artist: t.artist || 'Ndufo',
        dls: `${t.streams || t.plays || '1.0M'} streams`,
        cover: normalizeMediaUrl(t.coverArt || t.cover) || `https://picsum.photos/seed/${t.id || idx}/400/400`,
        isrc: t.isrc,
        track: t,
        isExplicit: checkReleaseExplicit(t)
      }));

      const popularAlbums = albums.map((a, idx) => ({
        ...a,
        id: a.id || `alb_${idx}`,
        title: a.title,
        artist: a.artist || 'Ndufo',
        year: a.year || '2026',
        tracksCount: a.tracksCount || (a.tracks ? a.tracks.length : 1),
        cover: normalizeMediaUrl(a.cover || a.coverArt) || `https://picsum.photos/seed/${a.id || idx}/400/400`,
        type: a.type || 'Album',
        isExplicit: checkReleaseExplicit(a)
      }));

      const fallbackListenDjMixes = [
        {
          id: 'djmix_kilifi_sunrise',
          title: 'Kilifi New Year Sunrise Ritual (Afro-Tech Set)',
          artist: 'DJ K-Souldier',
          genre: 'Afro-Tech',
          bpm: 122,
          duration: '45:00',
          streams: '1.5K plays',
          cover: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80',
          audioUrl: '/api/stream/track/KE-TM1-DJ-001',
          sale_locked: false,
          commercial_price: 4.99
        },
        {
          id: 'djmix_jozi_lagos',
          title: 'Jozi to Lagos Private School Amapiano Vol. 4',
          artist: 'DJ Zinhle Vibes',
          genre: 'Amapiano',
          bpm: 113,
          duration: '40:00',
          streams: '2.1K plays',
          cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
          audioUrl: '/api/stream/track/KE-TM1-DJ-002',
          sale_locked: true,
          commercial_price: 4.99
        },
        {
          id: 'djmix_maphoria_techno',
          title: 'All-Original High-Voltage Techno Experience',
          artist: 'DJ Maphoria',
          genre: 'Electronic',
          bpm: 130,
          duration: '30:00',
          streams: '890 plays',
          cover: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop&q=80',
          audioUrl: '/api/stream/track/KE-TM1-DJ-003',
          sale_locked: false,
          commercial_price: 4.99
        },
        {
          id: 'djmix_accra_highlife',
          title: 'Accra Highlife & Afrobeats Golden Hour Mix',
          artist: 'Selector Kofi',
          genre: 'Afrobeats',
          bpm: 106,
          duration: '35:00',
          streams: '1.2K plays',
          cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
          audioUrl: '/api/stream/track/KE-TM1-DJ-004',
          sale_locked: true,
          commercial_price: 4.99
        }
      ];

      const liveListenDjMixes = (djMixes || []).map((m, idx) => ({
        id: m.id || m._id || `mix_${idx}`,
        title: m.title,
        artist: m.dj_name || 'Verified DJ',
        genre: m.genre || 'Afro-House',
        bpm: m.bpm_avg || 122,
        duration: m.duration || `${Math.round((m.duration_seconds || 2400) / 60)}:00`,
        streams: `${(m.plays_count || 0).toLocaleString()} plays`,
        cover: normalizeMediaUrl(m.artwork_url || m.coverArt || m.cover || m.cover_url) || [
          'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
        ][idx % 6],
        audioUrl: resolveAudioStreamUrl(m.audio_url || m.id || m.title),
        is_dj_mix: true,
        sale_locked: m.sale_locked,
        commercial_price: m.commercial_price,
        price_credits: m.price_credits
      }));

      const homepageDjMixes = [
        ...liveListenDjMixes,
        ...fallbackListenDjMixes.filter(
          (dm) => !liveListenDjMixes.some((dyn) => dyn.title?.toLowerCase() === dm.title?.toLowerCase() || dyn.id === dm.id)
        )
      ];

      return (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '64px' }}>
            {/* SECTION 2: Two Listening Experiences Clear */}
            <section id="how-it-works" data-testid="section-two-experiences" style={{ paddingTop: '8px' }}>
              <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 28px' }}>
                <h2 style={{ color: '#fff', fontSize: '28px', fontWeight: 800, margin: '0 0 10px' }}>
                  {HOMEPAGE_COPY.twoExperiences.heading}
                </h2>
                <p style={{ color: '#cbd5e1', fontSize: '15px', margin: 0, lineHeight: 1.55 }}>
                  {HOMEPAGE_COPY.twoExperiences.subtext}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', maxWidth: '920px', margin: '0 auto' }}>
                {/* Free Listening Card */}
                <div
                  data-testid="card-free-listening"
                  style={{
                    background: '#0b1022',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    borderRadius: '8px',
                    padding: '26px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <span style={{ display: 'inline-block', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', color: '#10b981', background: 'rgba(16, 185, 129, 0.14)', padding: '4px 10px', borderRadius: '4px', marginBottom: '12px' }}>
                      {HOMEPAGE_COPY.twoExperiences.free.badge}
                    </span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                      <h3 style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#fff' }}>
                        {HOMEPAGE_COPY.twoExperiences.free.title}
                      </h3>
                      <span style={{ fontSize: '20px', fontWeight: 900, color: '#10b981' }}>
                        {HOMEPAGE_COPY.twoExperiences.free.priceLabel}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 16px', fontSize: '13.5px', color: '#94a3b8' }}>
                      {HOMEPAGE_COPY.twoExperiences.free.subtitle}
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 22px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {HOMEPAGE_COPY.twoExperiences.free.bullets.map((b, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#e2e8f0' }}>
                          <RiCheckFill size={16} color="#10b981" style={{ flexShrink: 0 }} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {!sessionUser ? (
                    <Link
                      to="/register"
                      style={{
                        display: 'block',
                        textAlign: 'center',
                        padding: '12px 16px',
                        background: 'rgba(16, 185, 129, 0.16)',
                        border: '1px solid rgba(16, 185, 129, 0.55)',
                        borderRadius: '6px',
                        color: '#10b981',
                        fontWeight: 800,
                        fontSize: '13.5px',
                        textDecoration: 'none',
                      }}
                    >
                      {HOMEPAGE_COPY.twoExperiences.free.cta}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('?view=explore')}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        background: 'rgba(16, 185, 129, 0.16)',
                        border: '1px solid rgba(16, 185, 129, 0.55)',
                        borderRadius: '6px',
                        color: '#10b981',
                        fontWeight: 800,
                        fontSize: '13.5px',
                        cursor: 'pointer',
                      }}
                    >
                      Explore Free Catalogue
                    </button>
                  )}
                </div>

                {/* Credit-funded Ad-free Listening Card */}
                <div
                  data-testid="card-credit-listening"
                  style={{
                    background: 'linear-gradient(160deg, #0d162c 0%, #091224 100%)',
                    border: '2px solid rgba(34, 211, 238, 0.65)',
                    borderRadius: '8px',
                    padding: '26px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 12px 34px rgba(34, 211, 238, 0.12)',
                  }}
                >
                  <div>
                    <span style={{ display: 'inline-block', fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px', color: '#22d3ee', background: 'rgba(34, 211, 238, 0.14)', padding: '4px 10px', borderRadius: '4px', marginBottom: '12px' }}>
                      {HOMEPAGE_COPY.twoExperiences.paid.badge}
                    </span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                      <h3 style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#fff' }}>
                        {HOMEPAGE_COPY.twoExperiences.paid.title}
                      </h3>
                      <span style={{ fontSize: '16px', fontWeight: 800, color: '#22d3ee' }}>
                        {HOMEPAGE_COPY.twoExperiences.paid.priceLabel}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 16px', fontSize: '13.5px', color: '#94a3b8' }}>
                      {HOMEPAGE_COPY.twoExperiences.paid.subtitle}
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {HOMEPAGE_COPY.twoExperiences.paid.bullets.map((b, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#e2e8f0' }}>
                          <RiCheckFill size={16} color="#22d3ee" style={{ flexShrink: 0 }} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <p style={{ margin: '0 0 20px', fontSize: '12px', color: '#94a3b8', lineHeight: 1.5, background: 'rgba(255,255,255,0.03)', padding: '8px 10px', borderRadius: '4px' }}>
                      {HOMEPAGE_COPY.twoExperiences.paid.usageNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('credits-explainer')}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background: '#22d3ee',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#060813',
                      fontWeight: 800,
                      fontSize: '13.5px',
                      cursor: 'pointer',
                    }}
                  >
                    {HOMEPAGE_COPY.twoExperiences.paid.cta}
                  </button>
                </div>
              </div>
            </section>

            {/* SECTION 3: Music Discovery Intro */}
            <section data-testid="section-discovery-intro" style={{ textAlign: 'center', maxWidth: '760px', margin: '0 auto -28px' }}>
              <h2 style={{ color: '#fff', fontSize: '28px', fontWeight: 800, margin: '0 0 10px' }}>
                {HOMEPAGE_COPY.discovery.heading}
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '15px', margin: '0 0 14px', lineHeight: 1.55 }}>
                {HOMEPAGE_COPY.discovery.subtext}
              </p>
              {!sessionUser && (
                <div style={{ display: 'inline-block', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '6px', padding: '8px 14px', fontSize: '12.5px', color: '#a7f3d0' }}>
                  {HOMEPAGE_COPY.discovery.authNotice}
                </div>
              )}
            </section>

            {/* Tabbed Music Discovery Grid (replaces stacked carousels; prevents button overlap) */}
            <section data-testid="homepage-tabbed-discovery">
              {(() => {
                const djCreators = popularCreators.filter((a) => a.creator_type === 'dj');
                const djFromMixes = [];
                const seenDjNames = new Set(djCreators.map((d) => String(d.name || '').toLowerCase()));
                for (const mix of homepageDjMixes) {
                  const djName = String(mix.artist || '').trim();
                  if (djName && !seenDjNames.has(djName.toLowerCase())) {
                    seenDjNames.add(djName.toLowerCase());
                    djFromMixes.push({
                      id: `dj_${mix.id || djName}`,
                      name: djName,
                      genre: mix.genre || 'Afro-Tech / Amapiano',
                      listeners: mix.streams || 'Featured DJ',
                      avatar: mix.cover,
                      creator_type: 'dj',
                      subdomain: djName.toLowerCase().replace(/[^a-z0-9]/g, ''),
                      latestMix: mix,
                    });
                  }
                }
                const popularDjs = [...djCreators, ...djFromMixes];

                const labelMap = new Map();
                for (const c of popularCreators) {
                  if (c.creator_type === 'label' || String(c.role || '').toLowerCase().includes('label')) {
                    const key = String(c.name || '').toLowerCase();
                    if (key && !labelMap.has(key)) {
                      labelMap.set(key, {
                        id: c.id || key,
                        name: c.name,
                        genre: c.genre || 'Independent Label',
                        releasesCount: 1,
                        cover: c.avatar,
                        subdomain: c.subdomain,
                      });
                    }
                  }
                }
                for (const item of [...popularAlbums, ...trendingSongs]) {
                  const lbl = String(item.label || item.record_label || item.imprint || '').trim();
                  if (lbl && lbl.toLowerCase() !== 'independent') {
                    const key = lbl.toLowerCase();
                    const existing = labelMap.get(key);
                    if (existing) {
                      existing.releasesCount += 1;
                    } else {
                      labelMap.set(key, {
                        id: `lbl_${key.replace(/[^a-z0-9]/g, '_')}`,
                        name: lbl,
                        genre: item.genre || 'Multi-Genre',
                        releasesCount: 1,
                        cover: item.cover,
                      });
                    }
                  }
                }
                if (labelMap.size === 0) {
                  [
                    { id: 'lbl_tunemavens', name: 'TuneMavens Collective', genre: 'Afrobeats & Amapiano', releasesCount: popularAlbums.length || 4, cover: popularAlbums[0]?.cover || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80' },
                    { id: 'lbl_ndufo', name: 'Ndufo Sound Imprint', genre: 'Afro-Fusion & Soul', releasesCount: 3, cover: popularCreators[0]?.avatar || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80' },
                    { id: 'lbl_ea_indie', name: 'East Africa Indie', genre: 'Bongo, Gengetone & Afro-House', releasesCount: 5, cover: homepageDjMixes[0]?.cover || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80' },
                  ].forEach((d) => labelMap.set(d.name.toLowerCase(), d));
                }
                const popularLabels = Array.from(labelMap.values());
                const popularPodcasters = Array.isArray(podcastsList) ? podcastsList : [];

                const DISCOVERY_PAGE_SIZE = 8;
                const activeList =
                  discoveryTab === 'trending' ? trendingSongs
                  : discoveryTab === 'artists' ? popularCreators
                  : discoveryTab === 'djs' ? popularDjs
                  : discoveryTab === 'labels' ? popularLabels
                  : discoveryTab === 'podcasters' ? popularPodcasters
                  : discoveryTab === 'singles' ? popularSingles
                  : discoveryTab === 'albums' ? popularAlbums
                  : homepageDjMixes;
                const totalItems = activeList.length;
                const totalPages = Math.max(1, Math.ceil(totalItems / DISCOVERY_PAGE_SIZE));
                const safePage = Math.min(discoveryPage, totalPages);
                const startIdx = (safePage - 1) * DISCOVERY_PAGE_SIZE;
                const visibleItems = activeList.slice(startIdx, startIdx + DISCOVERY_PAGE_SIZE);

                const seeAllTarget =
                  discoveryTab === 'trending' ? '?view=explore'
                  : discoveryTab === 'podcasters' ? '?view=browse-podcasts'
                  : discoveryTab === 'artists' || discoveryTab === 'djs' || discoveryTab === 'labels' ? '?view=explore&filter=creators'
                  : `?view=explore&filter=${discoveryTab}`;

                return (
                  <>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '14px' }}>
                      <div role="tablist" aria-label="Music discovery categories" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {[
                          { id: 'trending', label: `Trending Releases (${trendingSongs.length})` },
                          { id: 'artists', label: `Artists (${popularCreators.length})` },
                          { id: 'djs', label: `DJs (${popularDjs.length})` },
                          { id: 'labels', label: `Labels (${popularLabels.length})` },
                          { id: 'podcasters', label: `Podcasters (${popularPodcasters.length})` },
                          { id: 'singles', label: `Singles (${popularSingles.length})` },
                          { id: 'albums', label: `Albums & EPs (${popularAlbums.length})` },
                          { id: 'dj-mixes', label: `DJ Mixes & Sets (${homepageDjMixes.length})` },
                        ].map((tab) => {
                          const active = discoveryTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              data-testid={`discovery-tab-${tab.id}`}
                              onClick={() => { setDiscoveryTab(tab.id); setDiscoveryPage(1); }}
                              style={{
                                padding: '9px 15px',
                                borderRadius: '6px',
                                border: active ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                                background: active ? 'rgba(16, 185, 129, 0.16)' : 'rgba(255,255,255,0.03)',
                                color: active ? '#10b981' : '#cbd5e1',
                                fontSize: '13px',
                                fontWeight: active ? 800 : 600,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                      <Link
                        to={seeAllTarget}
                        onClick={() => {
                          if (discoveryTab !== 'podcasters') {
                            setExploreFilter(
                              discoveryTab === 'trending' ? 'all'
                              : (discoveryTab === 'artists' || discoveryTab === 'djs' || discoveryTab === 'labels') ? 'creators'
                              : discoveryTab
                            );
                          }
                        }}
                        style={{ color: 'var(--cyan)', fontSize: '12.5px', fontWeight: 700, whiteSpace: 'nowrap' }}
                      >
                        See all &rarr;
                      </Link>
                    </div>
                    {discoveryTab === 'trending' && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                        {visibleItems.map((song) => (
                    <div
                      key={song.id}
                      className="landing-feature-card"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', padding: '16px', borderRadius: '6px', transition: 'all 0.2s ease', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}
                      onClick={() => handlePlaySong(song)}
                    >
                      <div style={{ width: '100%', paddingBottom: '100%', borderRadius: '4px', position: 'relative', marginBottom: '12px', overflow: 'hidden', background: '#0e1424' }}>
                        <img
                          src={song.cover}
                          alt={song.title}
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${song.id}/400/400`; }}
                        />
                        <div style={{ position: 'absolute', bottom: '6px', right: '6px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', zIndex: 2 }}>
                          {isExplicit(song.track || song) && (
                            <ExplicitBadge size="xs" variant="badge" label="explicit" />
                          )}
                          <div style={{ background: 'rgba(0,0,0,0.75)', borderRadius: '3px', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <RiPlayFill size={10} color="#00f2fe" />
                            <span style={{ fontSize: '9px', color: '#fff', fontWeight: 'bold' }}>Lossless</span>
                          </div>
                        </div>
                      </div>
                      <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</h3>
                      <p data-no-i18n="true" style={{ fontSize: '12px', color: 'var(--mu)', margin: '0 0 8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.artist}</p>
                      <div style={{ fontSize: '11px', color: 'var(--cyan)', marginBottom: '10px' }}>{song.streams}</div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handlePlaySong(song); }}
                        style={{ marginTop: 'auto', width: '100%', background: '#10b981', color: '#06120e', border: 'none', borderRadius: '4px', padding: '8px 10px', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        ▶ Play Track
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {discoveryTab === 'artists' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                  {visibleItems.map((artist) => (
                    <div
                      key={artist.id}
                      className="landing-feature-card"
                      style={{ background: 'rgba(255,255,255,0.02)', border: artist.creator_type === 'dj' ? '1px solid rgba(168,85,247,0.35)' : '1px solid rgba(255,255,255,0.06)', padding: '16px', borderRadius: '6px', textAlign: 'center', transition: 'all 0.2s ease', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}
                      onClick={() => handleArtistClick(artist)}
                    >
                      <div style={{ width: '96px', height: '96px', borderRadius: '6px', margin: '0 auto 12px', overflow: 'hidden', background: '#0e1424', border: artist.creator_type === 'dj' ? '1.5px solid #a855f7' : '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
                        <img
                          src={artist.avatar}
                          alt={artist.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${artist.id}/400/400`; }}
                        />
                        {artist.creator_type === 'dj' && (
                          <span style={{ position: 'absolute', bottom: '4px', left: '4px', right: '4px', background: 'rgba(124,58,237,0.92)', color: '#fff', fontSize: '8px', fontWeight: 900, padding: '2px 4px', borderRadius: '2px', textTransform: 'uppercase' }}>
                            🎧 DJ
                          </span>
                        )}
                      </div>
                      <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{artist.name}</h3>
                      <span style={{ fontSize: '11px', color: artist.creator_type === 'dj' ? '#c084fc' : 'var(--cyan)', display: 'block', marginBottom: '4px' }}>{artist.genre}</span>
                      <span style={{ fontSize: '11px', color: 'var(--mu)', marginBottom: '12px', display: 'block' }}>{artist.listeners}</span>
                      <button
                        type="button"
                        data-testid={`listen-creator-epk-btn-${artist.subdomain}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/epk/${artist.subdomain}?persona=${artist.creator_type || 'artist'}`);
                        }}
                        style={{
                          marginTop: 'auto',
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: '4px',
                          border: artist.creator_type === 'dj' ? '1px solid rgba(168,85,247,0.5)' : '1px solid rgba(0,242,254,0.35)',
                          background: artist.creator_type === 'dj' ? 'rgba(168,85,247,0.15)' : 'rgba(0,242,254,0.1)',
                          color: artist.creator_type === 'dj' ? '#c084fc' : '#00f2fe',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        {artist.creator_type === 'dj' ? '🌐 DJ EPK & Book' : '🌐 Open EPK'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {discoveryTab === 'djs' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                  {visibleItems.map((dj) => (
                    <div
                      key={dj.id}
                      className="landing-feature-card"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(168,85,247,0.35)', padding: '16px', borderRadius: '6px', textAlign: 'center', transition: 'all 0.2s ease', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}
                      onClick={() => dj.latestMix ? handlePlaySong(dj.latestMix) : handleArtistClick(dj)}
                    >
                      <div style={{ width: '96px', height: '96px', borderRadius: '6px', margin: '0 auto 12px', overflow: 'hidden', background: '#0e1424', border: '1.5px solid #a855f7', position: 'relative' }}>
                        <img
                          src={dj.avatar || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400'}
                          alt={dj.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400'; }}
                        />
                        <span style={{ position: 'absolute', bottom: '4px', left: '4px', right: '4px', background: 'rgba(124,58,237,0.92)', color: '#fff', fontSize: '8px', fontWeight: 900, padding: '2px 4px', borderRadius: '2px', textTransform: 'uppercase' }}>
                          🎧 DJ
                        </span>
                      </div>
                      <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dj.name}</h3>
                      <span style={{ fontSize: '11px', color: '#c084fc', display: 'block', marginBottom: '4px' }}>{dj.genre}</span>
                      <span style={{ fontSize: '11px', color: 'var(--mu)', marginBottom: '12px', display: 'block' }}>{dj.listeners}</span>
                      <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (dj.latestMix) handlePlaySong(dj.latestMix);
                            else navigate(`/epk/${dj.subdomain}?persona=dj`);
                          }}
                          style={{ flex: '1 1 80px', padding: '7px 8px', borderRadius: '4px', border: 'none', background: '#00f2fe', color: '#050914', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
                        >
                          {dj.latestMix ? '▶ Play Mix' : '🌐 DJ EPK'}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/epk/${dj.subdomain}?persona=dj`);
                          }}
                          style={{ flex: '1 1 80px', padding: '7px 8px', borderRadius: '4px', border: '1px solid rgba(168,85,247,0.5)', background: 'rgba(168,85,247,0.15)', color: '#c084fc', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          DJ EPK
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {discoveryTab === 'labels' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                  {visibleItems.map((lbl) => (
                    <div
                      key={lbl.id}
                      className="landing-feature-card"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(34,211,238,0.22)', padding: '16px', borderRadius: '6px', transition: 'all 0.2s ease', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}
                      onClick={() => navigate(`?view=explore&q=${encodeURIComponent(lbl.name)}`)}
                    >
                      <div style={{ width: '100%', paddingBottom: '72%', borderRadius: '4px', position: 'relative', marginBottom: '12px', overflow: 'hidden', background: '#0e1424' }}>
                        <img
                          src={lbl.cover || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80'}
                          alt={lbl.name}
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80'; }}
                        />
                        <span style={{ position: 'absolute', bottom: '6px', right: '6px', background: 'rgba(34,211,238,0.9)', color: '#050914', fontSize: '9px', fontWeight: 900, padding: '2px 7px', borderRadius: '3px', textTransform: 'uppercase' }}>
                          Record Label
                        </span>
                      </div>
                      <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lbl.name}</h3>
                      <p style={{ fontSize: '12px', color: 'var(--cyan)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lbl.genre}</p>
                      <div style={{ fontSize: '11px', color: 'var(--mu)', marginBottom: '12px' }}>{lbl.releasesCount} release{lbl.releasesCount === 1 ? '' : 's'}</div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`?view=explore&q=${encodeURIComponent(lbl.name)}`);
                        }}
                        style={{ marginTop: 'auto', width: '100%', padding: '8px 10px', borderRadius: '4px', border: '1px solid rgba(34,211,238,0.45)', background: 'rgba(34,211,238,0.12)', color: '#22d3ee', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        Explore Roster &rarr;
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {discoveryTab === 'podcasters' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                  {visibleItems.map((pod) => (
                    <div
                      key={pod.id || pod.slug}
                      className="landing-feature-card"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(236,72,153,0.28)', padding: '16px', borderRadius: '6px', transition: 'all 0.2s ease', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}
                      onClick={() => navigate('?view=browse-podcasts')}
                    >
                      <div style={{ width: '100%', paddingBottom: '100%', borderRadius: '4px', position: 'relative', marginBottom: '12px', overflow: 'hidden', background: '#0e1424' }}>
                        <img
                          src={normalizeMediaUrl(pod.cover || pod.cover_url) || 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&q=80'}
                          alt={pod.title}
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&q=80'; }}
                        />
                        <span style={{ position: 'absolute', bottom: '6px', right: '6px', background: 'rgba(236,72,153,0.9)', color: '#fff', fontSize: '9px', fontWeight: 900, padding: '2px 7px', borderRadius: '3px', textTransform: 'uppercase' }}>
                          🎙 Podcast
                        </span>
                      </div>
                      <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pod.title}</h3>
                      <p data-no-i18n="true" style={{ fontSize: '12px', color: '#f472b6', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pod.host || 'TuneStream Host'}</p>
                      <div style={{ fontSize: '11px', color: 'var(--mu)', marginBottom: '12px' }}>{(pod.episodes || []).length} episode{(pod.episodes || []).length === 1 ? '' : 's'}</div>
                      <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const ep = pod.episodes?.[0];
                            if (ep) {
                              handlePlaySong({
                                id: ep.id || `${pod.id}_ep1`,
                                title: ep.title || pod.title,
                                artist: pod.host || pod.title,
                                cover: pod.cover || pod.cover_url,
                                audioUrl: ep.audioUrl || ep.audio_url,
                              });
                            } else {
                              navigate('?view=browse-podcasts');
                            }
                          }}
                          style={{ flex: '1 1 80px', padding: '7px 8px', borderRadius: '4px', border: 'none', background: '#00f2fe', color: '#050914', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
                        >
                          ▶ Listen
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/discography/${encodeURIComponent(pod.id || pod.slug || pod.title)}`, {
                              state: { collection: { ...pod, type: 'Podcast Show', artist: pod.host, tracks: pod.episodes } },
                            });
                          }}
                          style={{ flex: '1 1 80px', padding: '7px 8px', borderRadius: '4px', border: '1px solid rgba(236,72,153,0.45)', background: 'rgba(236,72,153,0.12)', color: '#f9a8d4', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          Episodes
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {discoveryTab === 'singles' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                  {visibleItems.map((single) => (
                    <div
                      key={single.id}
                      className="landing-feature-card"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', padding: '16px', borderRadius: '6px', transition: 'all 0.2s ease', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}
                      onClick={() => handlePlaySong(single)}
                    >
                      <div style={{ width: '100%', paddingBottom: '100%', borderRadius: '4px', position: 'relative', marginBottom: '12px', overflow: 'hidden', background: '#0e1424' }}>
                        <img
                          src={single.cover}
                          alt={single.title}
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${single.id}/400/400`; }}
                        />
                        <div style={{ position: 'absolute', bottom: '6px', right: '6px', display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', gap: '4px', zIndex: 2 }}>
                          {checkReleaseExplicit(single) && (
                            <span aria-label="Explicit Lyrics Advisory" style={{ fontSize: '9px', fontWeight: 'bold', background: '#000', color: '#fff', border: '1px solid rgba(255,255,255,0.75)', padding: '2px 6px', borderRadius: '3px', textTransform: 'uppercase' }}>
                              explicit
                            </span>
                          )}
                          <div style={{ background: 'rgba(16, 185, 129, 0.85)', borderRadius: '3px', padding: '2px 6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '9px', color: '#fff', fontWeight: 'bold' }}>Single</span>
                          </div>
                        </div>
                      </div>
                      <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{single.title}</h3>
                      <p data-no-i18n="true" style={{ fontSize: '12px', color: 'var(--mu)', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{single.artist}</p>
                      <div style={{ fontSize: '11px', color: 'var(--cyan)', fontWeight: 700, marginBottom: '10px' }}>{single.dls}</div>
                      <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handlePlaySong(single); }}
                          style={{ flex: '1 1 80px', background: '#00f2fe', color: '#050914', border: 'none', borderRadius: '4px', padding: '7px 10px', fontSize: '11.5px', fontWeight: 900, cursor: 'pointer' }}
                        >
                          ▶ Play
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!sessionUser) {
                              navigate('/register');
                            } else {
                              window.dispatchEvent(new CustomEvent('tunestreamQuickDownload', { detail: { track: single } }));
                            }
                          }}
                          style={{ flex: '1 1 80px', background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '4px', padding: '7px 10px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          {sessionUser ? 'Buy' : 'Sign Up'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {discoveryTab === 'albums' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                  {visibleItems.map((album) => (
                    <div
                      key={album.id}
                      className="landing-feature-card"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', padding: '16px', borderRadius: '6px', transition: 'all 0.2s ease', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}
                      onClick={() => handlePlayAlbum(album)}
                    >
                      <div style={{ width: '100%', paddingBottom: '100%', borderRadius: '4px', position: 'relative', marginBottom: '12px', overflow: 'hidden', background: '#0e1424' }}>
                        <img
                          src={album.cover}
                          alt={album.title}
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${album.id}/400/400`; }}
                        />
                        <div style={{ position: 'absolute', bottom: '6px', right: '6px', display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', gap: '4px', zIndex: 2 }}>
                          {checkReleaseExplicit(album) && (
                            <span aria-label="Explicit Lyrics Advisory" style={{ fontSize: '9px', fontWeight: 'bold', background: '#000', color: '#fff', border: '1px solid rgba(255,255,255,0.75)', padding: '2px 6px', borderRadius: '3px', textTransform: 'uppercase' }}>
                              explicit
                            </span>
                          )}
                          <div style={{ background: 'rgba(168, 85, 247, 0.85)', borderRadius: '3px', padding: '2px 6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '9px', color: '#fff', fontWeight: 'bold' }}>{album.type || 'Album'}</span>
                          </div>
                        </div>
                      </div>
                      <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{album.title}</h3>
                      <p data-no-i18n="true" style={{ fontSize: '12px', color: 'var(--mu)', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{album.artist} · {album.year}</p>
                      <div style={{ fontSize: '11px', color: 'var(--mu)', marginBottom: '10px' }}>{album.tracksCount} tracks</div>
                      <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handlePlayAlbum(album); }}
                          style={{ flex: '1 1 72px', background: '#00f2fe', color: '#050914', border: 'none', borderRadius: '4px', padding: '7px 8px', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
                        >
                          ▶ Listen
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/discography/${encodeURIComponent(album.id || album.title)}`);
                          }}
                          data-testid={`album-discography-btn-${album.id}`}
                          style={{ flex: '1 1 90px', background: 'rgba(34, 211, 238, 0.14)', color: '#22d3ee', border: '1px solid rgba(34, 211, 238, 0.4)', borderRadius: '4px', padding: '7px 8px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          Discography
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {discoveryTab === 'dj-mixes' && (
                <div data-testid="homepage-dj-mixes-carousel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
                  {visibleItems.map((mix) => (
                    <div
                      key={mix.id || mix.title}
                      className="landing-feature-card"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(34,211,238,0.16)', padding: '16px', borderRadius: '6px', transition: 'all 0.2s ease', cursor: 'pointer', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}
                      onClick={() => handlePlaySong(mix)}
                    >
                      <div style={{ width: '100%', paddingBottom: '100%', borderRadius: '4px', position: 'relative', marginBottom: '12px', overflow: 'hidden', background: '#0e1424' }}>
                        <img
                          src={mix.cover}
                          alt={mix.title}
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80'; }}
                        />
                        <div style={{ position: 'absolute', bottom: '6px', right: '6px', display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', zIndex: 2 }}>
                          <div style={{ background: 'rgba(0,0,0,0.78)', borderRadius: '3px', padding: '2px 6px', fontSize: '9px', color: '#22d3ee', fontWeight: 800 }}>
                            {mix.bpm} BPM · {mix.duration}
                          </div>
                          <div style={{ background: mix.sale_locked ? 'rgba(34,211,238,0.9)' : 'rgba(16,185,129,0.9)', borderRadius: '3px', padding: '2px 6px', fontSize: '9px', color: '#050914', fontWeight: 900 }}>
                            {mix.sale_locked ? 'Free Stream' : 'Cleared Mix'}
                          </div>
                        </div>
                      </div>
                      <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: 'bold', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mix.title}</h3>
                      <p data-no-i18n="true" style={{ fontSize: '12px', color: 'var(--mu)', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mix.artist} · {mix.genre}</p>
                      <div style={{ fontSize: '11px', color: 'var(--cyan)', fontWeight: 700, marginBottom: '10px' }}>{mix.streams}</div>
                      <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handlePlaySong(mix); }}
                          style={{ flex: '1 1 70px', background: '#00f2fe', color: '#050914', border: 'none', borderRadius: '4px', padding: '7px 8px', fontSize: '11px', fontWeight: 900, cursor: 'pointer' }}
                        >
                          ▶ Play
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/discography/${encodeURIComponent(mix.id || mix.title)}`, {
                              state: { collection: { ...mix, type: 'DJ Mix', tracks: mix.tracklist || mix.tracks } },
                            });
                          }}
                          data-testid={`dj-mix-discography-btn-${mix.id || mix.title}`}
                          style={{ flex: '1 1 85px', background: 'rgba(34, 211, 238, 0.14)', color: '#22d3ee', border: '1px solid rgba(34, 211, 238, 0.4)', borderRadius: '4px', padding: '7px 8px', fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          Discography
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <div data-testid="discovery-pagination" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>
                    Showing {startIdx + 1}–{Math.min(startIdx + visibleItems.length, totalItems)} of {totalItems}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setDiscoveryPage((p) => Math.max(1, p - 1))}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '4px',
                        border: '1px solid rgba(255,255,255,0.14)',
                        background: 'rgba(255,255,255,0.04)',
                        color: safePage <= 1 ? '#475569' : '#e2e8f0',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setDiscoveryPage(pageNum)}
                        style={{
                          minWidth: '32px',
                          padding: '6px 10px',
                          borderRadius: '4px',
                          border: pageNum === safePage ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.12)',
                          background: pageNum === safePage ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.03)',
                          color: pageNum === safePage ? '#10b981' : '#cbd5e1',
                          fontSize: '12px',
                          fontWeight: pageNum === safePage ? 800 : 600,
                          cursor: 'pointer',
                        }}
                      >
                        {pageNum}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setDiscoveryPage((p) => Math.min(totalPages, p + 1))}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '4px',
                        border: '1px solid rgba(255,255,255,0.14)',
                        background: 'rgba(255,255,255,0.04)',
                        color: safePage >= totalPages ? '#475569' : '#e2e8f0',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                      }}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          );
        })()}
            </section>

            {/* Localized Regional Pain Points & Direct Engagement Section */}
            <div style={{
              margin: '36px 0 48px',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(9, 14, 28, 0.95) 100%)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '8px',
              padding: '36px 32px',
              boxShadow: '0 15px 40px rgba(0,0,0,0.6)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '18px' }}>
                <span style={{
                  background: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  color: '#10b981',
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  padding: '5px 12px',
                  borderRadius: '20px'
                }}>
                  Localized For: {regionalMessaging?.regionLabel || 'Global Diaspora'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '12px', color: '#00f0ff', fontWeight: 700 }}>
                    {regionalMessaging?.localCurrencyText || 'Non-expiring TM Credits · Zero subscriptions'}
                  </span>
                  {onOpenPersonalization && (
                    <button
                      onClick={onOpenPersonalization}
                      style={{
                        background: 'rgba(0, 240, 255, 0.15)',
                        border: '1px solid rgba(0, 240, 255, 0.35)',
                        borderRadius: '4px',
                        color: '#00f0ff',
                        padding: '4px 10px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      ✨ Personalize Taste
                    </button>
                  )}
                </div>
              </div>

              <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '0 0 12px', fontFamily: 'Sansation, sans-serif' }}>
                {regionalMessaging?.painPointQuestion || 'Exhausted by unfair royalties, expensive data, and monthly subscription drains?'}
              </h2>
              <p style={{ fontSize: '14.5px', color: '#cbd5e1', lineHeight: 1.6, margin: '0 0 24px', maxWidth: '880px' }}>
                {regionalMessaging?.painPointAnswer || 'TuneStream brings 8GB offline caching so you never burn metered data on commutes. Instant micro-tipping flows directly to creators with zero monthly subscription traps.'}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '18px' }}>
                  <h4 style={{ color: '#00f0ff', fontSize: '14px', fontWeight: 700, margin: '0 0 6px' }}>
                    No Subscriptions Ever
                  </h4>
                  <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: 1.5 }}>
                    Pay only for what you stream with non-expiring TM Credits. No recurring card charges or surprise renewals.
                  </p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '18px' }}>
                  <h4 style={{ color: '#10b981', fontSize: '14px', fontWeight: 700, margin: '0 0 6px' }}>
                    Direct-to-Artist Payouts
                  </h4>
                  <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: 1.5 }}>
                    Tips enter the Split Cascade waterfall: Commission → Label → Artist → Manager within 24 hours via mobile money or bank wire.
                  </p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '18px' }}>
                  <h4 style={{ color: '#a855f7', fontSize: '14px', fontWeight: 700, margin: '0 0 6px' }}>
                    Lossless Studio Fidelity
                  </h4>
                  <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: 1.5 }}>
                    Experience 24-bit / 96kHz FLAC audio direct from the mastering studio with 8GB offline cellular-aware caching.
                  </p>
                </div>
              </div>
            </div>

            {/* Featured Podcasts & Podcaster EPK Spotlight Section */}
            <div style={{ marginTop: '48px', marginBottom: '40px', background: '#090d1f', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '3px', padding: '28px 24px', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(16, 185, 129, 0.4)', padding: '3px 9px', borderRadius: '3px', fontSize: '10.5px', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', marginBottom: '6px' }}>
                    <RiMicFill size={12} /> TuneStream Podcasts &amp; Podcaster EPKs
                  </div>
                  <h3 style={{ fontSize: '24px', fontWeight: 900, color: '#fff', margin: 0 }}>
                    Original Podcasts, Deep-Dive Interviews &amp; Show EPKs
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('?view=browse-podcasts')}
                  style={{
                    padding: '10px 18px',
                    background: '#10b981',
                    color: '#060813',
                    border: 'none',
                    borderRadius: '3px',
                    fontSize: '12.5px',
                    fontWeight: 900,
                    cursor: 'pointer'
                  }}
                >
                  Explore All Podcasts &amp; Podcaster EPKs &rarr;
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                {AUTHORITATIVE_PODCAST_SHOWS.slice(0, 4).map((pod) => (
                  <div
                    key={pod.id}
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '3px',
                      padding: '18px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '10px', fontWeight: 800, color: pod.accentColor, background: 'rgba(255,255,255,0.05)', padding: '2px 7px', borderRadius: '3px', textTransform: 'uppercase' }}>
                          {pod.category}
                        </span>
                        <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 700 }}>{pod.subscribers} subs</span>
                      </div>
                      <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>{pod.title}</h4>
                      <div style={{ fontSize: '11.5px', color: '#00f2fe', fontWeight: 700, marginBottom: '8px' }}>By {pod.host}</div>
                      <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5, margin: 0 }}>{pod.description}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          if (pod.episodes?.[0]) {
                            handlePlaySong({ ...pod.episodes[0], artist: pod.host }, pod.episodes);
                          }
                        }}
                        style={{ flex: 1, padding: '8px 10px', background: '#00f2fe', color: '#060813', border: 'none', borderRadius: '3px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                      >
                        <RiPlayFill size={14} /> Stream Ep. {pod.episodes?.[0]?.episodeNumber || 1}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/discography/${encodeURIComponent(pod.id || pod.slug || pod.title)}`, {
                          state: { collection: { ...pod, type: 'Podcast Show', artist: pod.host, tracks: pod.episodes } },
                        })}
                        data-testid={`podcast-discography-btn-${pod.id}`}
                        style={{ padding: '8px 10px', background: 'rgba(34,211,238,0.12)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.35)', borderRadius: '3px', fontSize: '11.5px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        Discography
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('?view=browse-podcasts')}
                        style={{ padding: '8px 10px', background: 'rgba(255,255,255,0.06)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Show EPK
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION 4: Explain Credits in Plain Language */}
            <section id="credits-explainer" data-testid="section-credits-explainer" style={{ background: '#090e1f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '32px 24px' }}>
              <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 28px' }}>
                <h2 style={{ color: '#fff', fontSize: '26px', fontWeight: 800, margin: '0 0 10px' }}>
                  {HOMEPAGE_COPY.creditsExplainer.heading}
                </h2>
                <p style={{ color: '#cbd5e1', fontSize: '14.5px', margin: 0, lineHeight: 1.6 }}>
                  {HOMEPAGE_COPY.creditsExplainer.subtext}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                {HOMEPAGE_COPY.creditsExplainer.steps.map((st) => (
                  <div key={st.step} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '6px', padding: '18px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(34, 211, 238, 0.16)', color: '#22d3ee', fontWeight: 900, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                      {st.step}
                    </div>
                    <h4 style={{ margin: '0 0 6px', fontSize: '15px', fontWeight: 800, color: '#fff' }}>{st.title}</h4>
                    <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8', lineHeight: 1.5 }}>{st.desc}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px' }}>
                {HOMEPAGE_COPY.creditsExplainer.packages.map((pkg) => {
                  const openPackModal = () => {
                    window.dispatchEvent(new CustomEvent('tunestreamOpenReload', {
                      detail: { suggestedPkg: pkg.id, packName: pkg.name, credits: pkg.credits }
                    }));
                  };
                  return (
                  <div
                    key={pkg.id}
                    role="button"
                    tabIndex={0}
                    onClick={openPackModal}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openPackModal();
                      }
                    }}
                    style={{
                      background: pkg.popular ? 'rgba(34, 211, 238, 0.08)' : '#060a17',
                      border: pkg.popular ? '1px solid rgba(34, 211, 238, 0.6)' : '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '6px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>{pkg.name}</span>
                        {pkg.popular && (
                          <span style={{ fontSize: '10px', fontWeight: 800, color: '#060813', background: '#22d3ee', padding: '2px 6px', borderRadius: '3px' }}>
                            Popular
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '22px', fontWeight: 900, color: '#22d3ee', marginBottom: '2px' }}>
                        {pkg.credits.toLocaleString()} Credits
                      </div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#e2e8f0', marginBottom: '8px' }}>
                        {pkg.priceKes} ({pkg.priceUsd})
                      </div>
                      <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8' }}>{pkg.note}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPackModal();
                      }}
                      style={{
                        marginTop: '12px',
                        width: '100%',
                        padding: '8px 10px',
                        background: 'rgba(34, 211, 238, 0.14)',
                        border: '1px solid rgba(34, 211, 238, 0.45)',
                        borderRadius: '4px',
                        color: '#22d3ee',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Top Up {pkg.credits} Credits
                    </button>
                  </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 5: Make Supporting Artists Emotionally Compelling */}
            <section id="tipping-section" data-testid="section-tipping" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(11, 16, 34, 0.96) 100%)', border: '1px solid rgba(16, 185, 129, 0.28)', borderRadius: '8px', padding: '32px 24px' }}>
              <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 24px' }}>
                <span style={{ display: 'inline-block', fontSize: '11.5px', fontWeight: 800, color: '#10b981', background: 'rgba(16, 185, 129, 0.14)', padding: '5px 12px', borderRadius: '999px', marginBottom: '10px' }}>
                  {HOMEPAGE_COPY.tipping.splitBadge}
                </span>
                <h2 style={{ color: '#fff', fontSize: '26px', fontWeight: 800, margin: '0 0 10px' }}>
                  {HOMEPAGE_COPY.tipping.heading}
                </h2>
                <p style={{ color: '#cbd5e1', fontSize: '14.5px', margin: 0, lineHeight: 1.6 }}>
                  {HOMEPAGE_COPY.tipping.subtext}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                {HOMEPAGE_COPY.tipping.steps.map((st) => (
                  <div key={st.step} style={{ background: 'rgba(6, 8, 19, 0.65)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#10b981', marginBottom: '6px' }}>STEP {st.step}</div>
                    <div style={{ fontSize: '14.5px', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>{st.title}</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: 1.45 }}>{st.desc}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                <span style={{ fontSize: '13px', color: '#cbd5e1', fontWeight: 700, marginRight: '4px' }}>Supported tip amounts:</span>
                {HOMEPAGE_COPY.tipping.denominations.map((amt) => (
                  <span
                    key={amt}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '4px',
                      background: 'rgba(16, 185, 129, 0.14)',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      color: '#6ee7b7',
                      fontSize: '12.5px',
                      fontWeight: 800,
                    }}
                  >
                    {amt === 'Custom' ? 'Custom Credits' : `${amt} Credits`}
                  </span>
                ))}
              </div>
            </section>

            {/* Live Concerts, Tours & Masterclasses in Progress */}
            <div style={{ marginTop: '10px' }}>
              <LiveEventsSection sessionUser={sessionUser} />
            </div>

            {/* SECTION 6: Trust & Frequently Asked Questions + Mobile Waitlist + Final CTA */}
            <section id="faq-section" data-testid="section-trust-faqs" style={{ background: '#090d1f', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '32px 24px' }}>
              <div style={{ maxWidth: '820px', margin: '0 auto' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '0 0 20px', textAlign: 'center' }}>
                  Frequently Asked Questions
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {HOMEPAGE_COPY.faqs.map((faq, idx) => (
                    <div key={idx}>
                      <FaqItem q={faq.q} a={faq.a} defaultOpen={idx === 0} />
                      {faq.hasWaitlistCta && (
                        <div style={{ padding: '4px 0 14px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                          <button
                            type="button"
                            data-testid="faq-app-waitlist-btn"
                            onClick={() => setWaitlistModalOpen(true)}
                            style={{
                              padding: '8px 14px',
                              background: 'rgba(0, 240, 255, 0.12)',
                              border: '1px solid rgba(0, 240, 255, 0.45)',
                              borderRadius: '4px',
                              color: '#00f0ff',
                              fontSize: '12.5px',
                              fontWeight: 800,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <RiSmartphoneFill size={15} /> Add to Mobile App Waitlist (iOS &amp; Android)
                          </button>
                          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                            Coming Soon — synced with TuneMavens Smart CRM
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Final CTA */}
                <div style={{ marginTop: '32px', paddingTop: '28px', borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center' }}>
                  <h3 style={{ margin: '0 0 14px', fontSize: '24px', fontWeight: 800, color: '#fff' }}>
                    {HOMEPAGE_COPY.finalCta.heading}
                  </h3>
                  {!sessionUser ? (
                    <Link
                      to="/register"
                      data-testid="homepage-final-cta"
                      style={{
                        display: 'inline-block',
                        padding: '14px 28px',
                        background: '#10b981',
                        color: '#06120e',
                        borderRadius: '6px',
                        fontWeight: 900,
                        fontSize: '14px',
                        textDecoration: 'none',
                      }}
                    >
                      {HOMEPAGE_COPY.finalCta.button}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('/stream')}
                      style={{
                        padding: '14px 28px',
                        background: '#10b981',
                        color: '#06120e',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 900,
                        fontSize: '14px',
                        cursor: 'pointer',
                      }}
                    >
                      Open Web Player
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>
        </>
      );
    };
    const renderExplore = () => {
      if (selectedCreatorProfile) {
        const resolvedSub = selectedCreatorProfile.subdomain || (selectedCreatorProfile.name ? selectedCreatorProfile.name.toLowerCase().replace(/[^a-z0-9]/g, '') : 'ndufo');
        const resolvedPersona = selectedCreatorProfile.creator_type || (resolvedSub.includes('dj') || resolvedSub.includes('khalid') || resolvedSub.includes('selector') ? 'dj' : 'artist');
        return (
          <CreatorProfileView
            creator={selectedCreatorProfile}
            subdomain={resolvedSub}
            tracks={tracks}
            onBack={() => {
              setSelectedCreatorProfile(null);
              const sp = new URLSearchParams(location.search);
              sp.delete('creator');
              navigate(`?${sp.toString()}`, { replace: true });
            }}
            onPlayTrack={handlePlaySong}
            onNavigateToEpk={(sub, persona) => navigate(`/epk/${sub || resolvedSub}?persona=${persona || resolvedPersona}`)}
            sessionUser={sessionUser}
          />
        );
      }
      const popularCreators = (artists && artists.length > 0 ? artists : AUTHORITATIVE_CATALOG_ARTISTS).map(a => {
        const isDj = a.creator_type === 'dj' ||
          (a.role && (a.role.toLowerCase().includes('dj') || a.role.toLowerCase().includes('turntablist') || a.role.toLowerCase().includes('selector'))) ||
          (a.subdomain && (a.subdomain.includes('dj') || a.subdomain.includes('khalid') || a.subdomain.includes('selector'))) ||
          (a.name && (a.name.toLowerCase().startsWith('dj') || a.name.toLowerCase().includes('khalid') || a.name.toLowerCase().includes('selector')));
        return {
          id: a.id,
          name: a.name,
          role: a.role || (isDj ? 'Resident Club & Festival DJ' : 'Signed Creator'),
          genre: a.genre || (isDj ? 'Afro-Tech / Amapiano' : 'Afro-fusion'),
          listeners: a.listeners || (a.name === 'Ndufo' ? '3.4M listeners' : isDj ? '1.4M listeners' : '1.2M listeners'),
          avatar: normalizeMediaUrl(a.avatar) || `/uploads/artwork/ndufo_cover.jpg`,
          banner: a.banner,
          bio: a.bio,
          location: a.location,
          socials: a.socials,
          followers_count: a.followers_count || (isDj ? 75000 : 50000),
          subscribers_count: a.subscribers_count || (isDj ? 25000 : 15000),
          creator_type: isDj ? 'dj' : (a.creator_type || 'artist'),
          subdomain: a.subdomain
        };
      });

      const popularDjs = popularCreators.filter(c => c.creator_type === 'dj');

      const singlesList = tracks.filter(t => t.releaseType === 'Single' || (t.release && t.release.toLowerCase().includes('single')));
      const popularSingles = singlesList.map((t, idx) => ({
        ...t,
        id: t.id || t.isrc || `s_${idx}`,
        title: t.title,
        artist: t.artist || 'Ndufo',
        dls: `${t.streams || t.plays || '1.0M'} streams`,
        cover: normalizeMediaUrl(t.coverArt || t.cover) || `/uploads/artwork/ndufo_cover.jpg`,
        isrc: t.isrc,
        genre: t.genre || 'Afrobeats',
        year: t.year || 2026,
        releaseDate: t.releaseDate || '2026-03-01',
        track: t,
        isExplicit: checkReleaseExplicit(t)
      }));

      const popularAlbums = albums.map((a, idx) => ({
        ...a,
        id: a.id || `alb_${idx}`,
        title: a.title,
        artist: a.artist || 'Ndufo',
        year: a.year || '2026',
        genre: a.genre || 'Afro-Fusion',
        tracksCount: a.tracksCount || (a.tracks ? a.tracks.length : 1),
        cover: normalizeMediaUrl(a.cover || a.coverArt) || `/uploads/artwork/ndufo_cover.jpg`,
        type: a.type || 'Album',
        isExplicit: checkReleaseExplicit(a)
      }));

      const activePodcastShows = (podcastsList && podcastsList.length > 0) ? podcastsList : AUTHORITATIVE_PODCAST_SHOWS;

      const popularPodcasters = activePodcastShows.map((show, idx) => ({
        id: show.id || `podcaster_${idx}`,
        name: show.host,
        showTitle: show.title,
        role: show.hostRole || 'Verified Podcaster & Show Host',
        genre: `Podcast • ${show.category || 'Culture'}`,
        subscribers: `${show.subscribers || '100K'} subscribers`,
        cover: normalizeMediaUrl(show.coverArt) || `/uploads/artwork/ndufo_cover.jpg`,
        subdomain: show.subdomain || show.slug,
        year: 2026,
        show
      }));

      const popularPodcastEpisodes = activePodcastShows.flatMap((show) =>
        (show.episodes || []).map((ep, idx) => ({
          id: ep.id || `${show.id}_ep_${idx}`,
          title: ep.title,
          artist: ep.artist || show.host,
          podcastTitle: show.title,
          genre: ep.genre || `Podcast • ${show.category || 'Culture'}`,
          duration: ep.duration || '42:15',
          streams: ep.streams || show.totalStreams || '95K',
          isrc: ep.isrc || 'KE-POD-26-00101',
          cover: normalizeMediaUrl(ep.coverArt || show.coverArt) || `/uploads/artwork/ndufo_cover.jpg`,
          year: 2026,
          episode: ep,
          show
        }))
      );

      const dynamicDjMixes = (djMixes || []).map((m, idx) => ({
        id: m.id || m._id || `mix_${m.title}`,
        title: m.title,
        artist: m.dj_name || 'Verified DJ',
        genre: m.genre ? (m.genre.startsWith('DJ Mix') ? m.genre : `DJ Mix • ${m.genre}`) : 'DJ Mix • Afro-House',
        bpm: m.bpm_avg || 120,
        duration: m.duration || `${Math.round((m.duration_seconds || 2400) / 60)}:00`,
        streams: `${(m.plays_count || 0).toLocaleString()} plays`,
        cover: normalizeMediaUrl(m.artwork_url || m.coverArt || m.cover || m.cover_url) || [
          'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
        ][idx % 6],
        audioUrl: resolveAudioStreamUrl(m.audio_url || m.id || m.title),
        is_dj_mix: true,
        year: 2026,
        date: m.created_at || '2026-03-14',
        commercial_price: m.commercial_price,
        recommended_price: m.recommended_price,
        price_credits: m.price_credits,
        is_original_ip_only: m.is_original_ip_only,
        creation_type: m.creation_type,
        sale_locked: m.sale_locked,
        free_to_stream: m.free_to_stream,
        credited_ip_owners: m.credited_ip_owners || []
      }));

      const defaultDjMixes = [
        {
          id: 'djmix_kilifi_sunrise',
          title: 'Kilifi New Year Sunrise Ritual (Afro-Tech Set)',
          artist: 'DJ K-Souldier',
          genre: 'DJ Mix • Afro-House',
          bpm: 122,
          duration: '45:00',
          streams: '1.5K plays',
          cover: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80',
          audioUrl: '/api/stream/track/KE-TM1-DJ-001',
          year: 2026
        },
        {
          id: 'djmix_jozi_lagos',
          title: 'Jozi to Lagos Private School Amapiano Vol. 4',
          artist: 'DJ Zinhle Vibes',
          genre: 'DJ Mix • Amapiano',
          bpm: 113,
          duration: '40:00',
          streams: '2.1K plays',
          cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
          audioUrl: '/api/stream/track/KE-TM1-DJ-002',
          year: 2026
        },
        {
          id: 'djmix_maphoria_techno',
          title: 'All-Original High-Voltage Techno Experience',
          artist: 'DJ Maphoria',
          genre: 'DJ Mix • Electronic',
          bpm: 130,
          duration: '30:00',
          streams: '890 plays',
          cover: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop&q=80',
          audioUrl: '/api/stream/track/KE-TM1-DJ-003',
          year: 2026
        },
        {
          id: 'djmix_accra_highlife',
          title: 'Accra Highlife & Afrobeats Golden Hour Mix',
          artist: 'Selector Kofi',
          genre: 'DJ Mix • Afrobeats',
          bpm: 106,
          duration: '35:00',
          streams: '1.2K plays',
          cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
          audioUrl: '/api/stream/track/KE-TM1-DJ-004',
          year: 2026
        }
      ];

      const popularDjMixes = [
        ...dynamicDjMixes,
        ...defaultDjMixes.filter(dm => !dynamicDjMixes.some(dyn => dyn.title?.toLowerCase() === dm.title?.toLowerCase() || dyn.id === dm.id))
      ];

      const q = exploreSearch.toLowerCase().trim();

      // Collect available unique genres for filter dropdown
      const BASE_GENRES = [
        '🎧 DJ Mixes & Resident Sets',
        '🎧 Resident DJs & Turntablists',
        'Afrobeats',
        'Afro-House',
        'Deep-House',
        'Afro-fusion',
        'Amapiano',
        'Afro-Tech',
        'Kalenjin Folk-House',
        'Contemporary Soul',
        'Electronic',
        'Hip-Hop',
        'Pan-African',
        'Podcast • Music Business',
        'Podcast • Sound & Culture',
        'Podcast • Culture & Nightlife',
        'Podcast • Audio Engineering'
      ];

      const allGenres = Array.from(new Set([
        ...BASE_GENRES,
        ...popularCreators.map(a => a.genre),
        ...popularSingles.map(s => s.genre),
        ...popularAlbums.map(al => al.genre),
        ...popularPodcasters.map(p => p.genre),
        ...popularPodcastEpisodes.map(pe => pe.genre),
        ...popularDjMixes.map(dm => dm.genre)
      ].filter(Boolean))).sort();

      // Build unified collection
      let combinedItems = [];

      if (exploreFilter === 'all' || exploreFilter === 'creators') {
        combinedItems = combinedItems.concat(popularCreators.map(c => ({
          kind: c.creator_type === 'dj' ? 'dj' : 'creator',
          id: c.id,
          title: c.name,
          subtitle: `${c.genre} · ${c.role}`,
          genre: c.genre || (c.creator_type === 'dj' ? 'Deep-House & Club' : 'Afrobeats'),
          metaLeft: c.listeners,
          metaRight: c.creator_type === 'dj' ? '🎧 DJ EPK & Rates →' : 'Enter Web World 🌐 →',
          cover: c.avatar,
          year: 2026,
          date: c.creator_type === 'dj' ? '2026-03-15' : '2026-01-01',
          data: c
        })));
      }

      if (exploreFilter === 'djs') {
        combinedItems = combinedItems.concat(popularDjs.map(c => ({
          kind: 'dj',
          id: c.id,
          title: c.name,
          subtitle: `${c.genre} · ${c.role}`,
          genre: c.genre || 'Deep-House & Club',
          metaLeft: c.listeners,
          metaRight: '🎧 DJ EPK & Rates →',
          cover: c.avatar,
          year: 2026,
          date: '2026-03-15',
          data: c
        })));
        combinedItems = combinedItems.concat(popularDjMixes.map(dm => ({
          kind: 'dj-mix',
          id: dm.id,
          title: dm.title,
          subtitle: `Curated by ${dm.artist} · ${dm.bpm} BPM`,
          genre: dm.genre,
          metaLeft: `${dm.duration} · ${dm.streams}`,
          metaRight: dm.sale_locked ? 'Free Stream ▶' : `Stream / Buy (${formatPrice ? formatPrice(Number(dm.commercial_price || 4.99)) : `$${Number(dm.commercial_price || 4.99).toFixed(2)}`}) ▶`,
          cover: dm.cover,
          year: 2026,
          date: dm.date || '2026-03-14',
          data: dm
        })));
      }

      if (exploreFilter === 'all' || exploreFilter === 'singles') {
        combinedItems = combinedItems.concat(popularSingles.map(s => ({
          kind: 'single',
          id: s.id,
          title: s.title,
          subtitle: s.artist,
          genre: s.genre || 'Afrobeats',
          metaLeft: s.isrc,
          metaRight: 'Listen ▶',
          cover: s.cover,
          year: Number(s.year) || 2026,
          date: s.releaseDate || '2026-02-15',
          isExplicit: checkReleaseExplicit(s),
          data: s
        })));
      }

      if (exploreFilter === 'all' || exploreFilter === 'albums') {
        combinedItems = combinedItems.concat(popularAlbums.map(al => ({
          kind: 'album',
          id: al.id,
          title: al.title,
          subtitle: `${al.artist} · ${al.year}`,
          genre: al.genre || 'Afro-Fusion',
          metaLeft: `${al.tracksCount} tracks`,
          metaRight: 'Play Collection ▶',
          cover: al.cover,
          year: Number(al.year) || 2026,
          date: `${al.year || 2026}-01-01`,
          isExplicit: checkReleaseExplicit(al),
          data: al
        })));
      }

      if (exploreFilter === 'all' || exploreFilter === 'podcasts') {
        combinedItems = combinedItems.concat(popularPodcastEpisodes.map(pe => ({
          kind: 'podcast',
          id: pe.id,
          title: pe.title,
          subtitle: `${pe.podcastTitle} · Hosted by ${pe.artist}`,
          genre: pe.genre,
          metaLeft: `${pe.duration} · ${pe.streams} listens`,
          metaRight: 'Podcaster EPK 🌐 →',
          cover: pe.cover,
          year: 2026,
          date: '2026-03-10',
          data: pe
        })));
      }

      if (exploreFilter === 'all' || exploreFilter === 'podcasters') {
        combinedItems = combinedItems.concat(popularPodcasters.map(pod => ({
          kind: 'podcaster',
          id: pod.id,
          title: pod.name,
          subtitle: `${pod.showTitle} · ${pod.role}`,
          genre: pod.genre,
          metaLeft: pod.subscribers,
          metaRight: 'Podcaster EPK 🌐 →',
          cover: pod.cover,
          year: 2026,
          date: '2026-03-12',
          data: pod
        })));
      }

      if (exploreFilter === 'all' || exploreFilter === 'dj-mixes') {
        combinedItems = combinedItems.concat(popularDjMixes.map(dm => ({
          kind: 'dj-mix',
          id: dm.id,
          title: dm.title,
          subtitle: `Curated by ${dm.artist} · ${dm.bpm} BPM`,
          genre: dm.genre,
          metaLeft: `${dm.duration} · ${dm.streams}`,
          metaRight: dm.sale_locked ? 'Free Stream ▶' : `Stream / Buy (${formatPrice ? formatPrice(Number(dm.commercial_price || 4.99)) : `$${Number(dm.commercial_price || 4.99).toFixed(2)}`}) ▶`,
          cover: dm.cover,
          year: 2026,
          date: dm.date || '2026-03-14',
          data: dm
        })));
      }

      // 1. Text Search Filter (q)
      if (q) {
        combinedItems = combinedItems.filter(item => {
          return (
            (item.title && item.title.toLowerCase().includes(q)) ||
            (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
            (item.genre && item.genre.toLowerCase().includes(q)) ||
            (item.metaLeft && String(item.metaLeft).toLowerCase().includes(q))
          );
        });
      }

      // 2. Genre Filter (Inclusive of DJ mixes, DJ artists & subgenres)
      if (exploreGenre !== 'all') {
        const targetG = exploreGenre.toLowerCase();
        combinedItems = combinedItems.filter(item => {
          const itemG = (item.genre || '').toLowerCase();
          const itemTitle = (item.title || '').toLowerCase();
          const itemSubtitle = (item.subtitle || '').toLowerCase();

          if (targetG.includes('dj') || targetG.includes('mix')) {
            if (item.kind === 'dj' || item.kind === 'dj-mix' || item.data?.creator_type === 'dj') return true;
            if (itemG.includes('dj') || itemG.includes('mix')) return true;
            if (itemTitle.startsWith('dj ') || itemSubtitle.includes('dj ') || itemSubtitle.includes('curated by dj')) return true;
          }

          return itemG.includes(targetG) || targetG.includes(itemG);
        });
      }

      // 3. Sorting (Date, Genre, Title, Popularity, DJs First)
      const parsePopularityScore = (item) => {
        const str = `${item.metaLeft || ''} ${item.subtitle || ''} ${item.data?.listeners || ''} ${item.data?.streams || ''} ${item.data?.followers_count || ''}`;
        let score = 0;
        const mMatch = str.match(/([\d.]+)\s*M/i);
        if (mMatch) score += parseFloat(mMatch[1]) * 1000000;
        const kMatch = str.match(/([\d.]+)\s*K/i);
        if (kMatch) score += parseFloat(kMatch[1]) * 1000;
        if (item.data?.followers_count) score += Number(item.data.followers_count);
        if (item.data?.subscribers_count) score += Number(item.data.subscribers_count);
        return score;
      };

      combinedItems.sort((a, b) => {
        if (exploreSort === 'djs-first') {
          const isDjA = (a.kind === 'dj' || a.kind === 'dj-mix' || a.data?.creator_type === 'dj') ? 1 : 0;
          const isDjB = (b.kind === 'dj' || b.kind === 'dj-mix' || b.data?.creator_type === 'dj') ? 1 : 0;
          return isDjB - isDjA || (a.title || '').localeCompare(b.title || '');
        }
        if (exploreSort === 'newest') {
          const dateA = new Date(a.date || `${a.year || 2026}-01-01`).getTime();
          const dateB = new Date(b.date || `${b.year || 2026}-01-01`).getTime();
          return dateB - dateA || (a.title || '').localeCompare(b.title || '');
        }
        if (exploreSort === 'oldest') {
          const dateA = new Date(a.date || `${a.year || 2026}-01-01`).getTime();
          const dateB = new Date(b.date || `${b.year || 2026}-01-01`).getTime();
          return dateA - dateB || (a.title || '').localeCompare(b.title || '');
        }
        if (exploreSort === 'genre') {
          return (a.genre || '').localeCompare(b.genre || '');
        }
        if (exploreSort === 'title') {
          return (a.title || '').localeCompare(b.title || '');
        }
        if (exploreSort === 'popularity') {
          return parsePopularityScore(b) - parsePopularityScore(a) || (a.title || '').localeCompare(b.title || '');
        }
        return 0;
      });

      // 4. Pagination: 4 columns x 4 rows = 16 items per page
      const ITEMS_PER_PAGE = 16;
      const totalItems = combinedItems.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
      const currentPage = Math.min(Math.max(1, explorePage), totalPages);
      const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
      const pageItems = combinedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);

      const handleCardClick = (item) => {
        if (item.kind === 'single') {
          handlePlaySong(item.data);
          return;
        }
        if (item.kind === 'album') {
          handlePlayAlbum(item.data);
          return;
        }
        if (item.kind === 'dj-mix') {
          handlePlaySong(item.data);
          return;
        }
        if (item.kind === 'podcast') {
          handlePlaySong(item.data.episode || item.data);
          return;
        }
        if (item.kind === 'podcaster') {
          const targetShow = item.data?.show || activePodcastShows[0];
          setActivePodcasterEpkShow(targetShow);
          return;
        }
        if (item.kind === 'dj' || item.data?.creator_type === 'dj') {
          const sub = item.data?.subdomain || (item.title || 'khalid').toLowerCase().replace(/[^a-z0-9]/g, '');
          navigate(`/epk/${sub}?persona=dj`);
          return;
        }
        let targetCreator = null;
        if (item.kind === 'creator') {
          targetCreator = item.data;
        } else {
          const artistName = item.data?.artist || item.title || '';
          const cleanSlug = artistName.toLowerCase().replace(/[^a-z0-9]/g, '');
          const isDj = item.kind === 'dj-mix' || cleanSlug.startsWith('dj') || cleanSlug.startsWith('selector') || cleanSlug.includes('khalid');
          targetCreator = popularCreators.find(c => 
            c.name.toLowerCase() === artistName.toLowerCase() ||
            (c.subdomain && c.subdomain.toLowerCase() === cleanSlug) ||
            (isDj && cleanSlug.includes('khalid') && c.subdomain === 'khalid')
          );
          if (!targetCreator) {
            targetCreator = {
              id: `${isDj ? 'dj' : 'art'}_${cleanSlug}`,
              name: artistName,
              creator_type: isDj ? 'dj' : 'artist',
              role: isDj ? 'Resident Club & Festival DJ' : 'Signed Recording Artist',
              genre: item.genre || (isDj ? 'Afro-Tech / Amapiano' : 'Afro-fusion'),
              bio: isDj
                ? `${artistName} is a verified TuneMavens club & festival DJ curating 100% split-cleared master sets with instant M-Pesa & TM Credit downloads, official rate cards, and direct gig booking.`
                : `${artistName} is an active creator in the TuneMavens ecosystem, producing high-fidelity lossless masters with automated split contracts and international sync clearance.`,
              avatar: item.cover,
              banner: item.cover,
              location: 'Nairobi, Kenya',
              listeners: '1.2M listeners',
              followers_count: 85000,
              subscribers_count: 22000,
              subdomain: cleanSlug.includes('khalid') ? 'khalid' : cleanSlug
            };
          }
        }
        setSelectedCreatorProfile(targetCreator);
        const sp = new URLSearchParams(location.search);
        sp.set('creator', targetCreator.subdomain || targetCreator.id);
        navigate(`?${sp.toString()}`, { replace: true });
        window.scrollTo({ top: 320, behavior: 'smooth' });
      };

      return (
        <div style={{ textAlign: 'center', width: '100%', maxWidth: '1240px', margin: '0 auto', boxSizing: 'border-box' }}>
          <p style={{ color: 'var(--mu)', fontSize: '14px', marginBottom: '20px', textAlign: 'center' }}>
            Discover, filter, and stream across signed creators, singles, albums, podcasts, and verified podcaster EPKs.
          </p>

          {/* Working Search Bar */}
          <div style={{ marginBottom: '16px', position: 'relative', maxWidth: '480px', margin: '0 auto 16px' }}>
            <RiSearchLine size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input 
              type="text" 
              placeholder="Search creators, tracks, podcasts, podcasters, albums, genres..." 
              value={exploreSearch}
              onChange={(e) => {
                setExploreSearch(e.target.value);
                setExplorePage(1);
              }}
              style={{
                width: '100%',
                padding: '12px 38px 12px 44px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '3px',
                color: '#fff',
                outline: 'none',
                textAlign: 'left',
                fontSize: '13px',
                boxSizing: 'border-box'
              }}
            />
            {exploreSearch && (
              <button
                type="button"
                data-no-i18n="true"
                aria-label="Clear search"
                data-testid="clear-search-btn"
                onClick={() => {
                  setExploreSearch('');
                  setExplorePage(1);
                }}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  fontSize: '14px',
                  padding: 0
                }}
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="ts-explore-filter-pills">
            <button
              type="button"
              onClick={() => { setExploreFilter('all'); setExplorePage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: exploreFilter === 'all' ? '1px solid #00f2fe' : '1px solid rgba(255,255,255,0.1)',
                background: exploreFilter === 'all' ? '#00f2fe' : 'rgba(255,255,255,0.03)',
                color: exploreFilter === 'all' ? '#000' : '#fff',
                fontWeight: '700',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              All Results
            </button>
            <button
              type="button"
              onClick={() => { setExploreFilter('creators'); setExplorePage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: exploreFilter === 'creators' ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                background: exploreFilter === 'creators' ? '#10b981' : 'rgba(255,255,255,0.03)',
                color: exploreFilter === 'creators' ? '#000' : '#fff',
                fontWeight: '700',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Signed Artists ({popularCreators.length})
            </button>
            <button
              type="button"
              onClick={() => { setExploreFilter('djs'); setExplorePage(1); }}
              data-testid="landing-explore-filter-djs"
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: exploreFilter === 'djs' ? '1px solid #c084fc' : '1px solid rgba(255,255,255,0.1)',
                background: exploreFilter === 'djs' ? '#c084fc' : 'rgba(255,255,255,0.03)',
                color: exploreFilter === 'djs' ? '#060813' : '#fff',
                fontWeight: '800',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              🎧 Resident DJs ({popularDjs.length})
            </button>
            <button
              type="button"
              onClick={() => { setExploreFilter('dj-mixes'); setExplorePage(1); }}
              data-testid="landing-explore-filter-dj-mixes"
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: exploreFilter === 'dj-mixes' ? '1px solid #00f2fe' : '1px solid rgba(255,255,255,0.1)',
                background: exploreFilter === 'dj-mixes' ? '#00f2fe' : 'rgba(255,255,255,0.03)',
                color: exploreFilter === 'dj-mixes' ? '#060813' : '#fff',
                fontWeight: '800',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              🎧 DJ Mixes ({popularDjMixes.length})
            </button>
            <button
              type="button"
              onClick={() => { setExploreFilter('singles'); setExplorePage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: exploreFilter === 'singles' ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.1)',
                background: exploreFilter === 'singles' ? '#f59e0b' : 'rgba(255,255,255,0.03)',
                color: exploreFilter === 'singles' ? '#000' : '#fff',
                fontWeight: '700',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Singles ({popularSingles.length})
            </button>
            <button
              type="button"
              onClick={() => { setExploreFilter('albums'); setExplorePage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: exploreFilter === 'albums' ? '1px solid #a855f7' : '1px solid rgba(255,255,255,0.1)',
                background: exploreFilter === 'albums' ? '#a855f7' : 'rgba(255,255,255,0.03)',
                color: exploreFilter === 'albums' ? '#fff' : '#fff',
                fontWeight: '700',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Albums &amp; EPs ({popularAlbums.length})
            </button>
            <button
              type="button"
              onClick={() => { setExploreFilter('podcasts'); setExplorePage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: exploreFilter === 'podcasts' ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.1)',
                background: exploreFilter === 'podcasts' ? '#22d3ee' : 'rgba(255,255,255,0.03)',
                color: exploreFilter === 'podcasts' ? '#000' : '#fff',
                fontWeight: '700',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Podcasts &amp; Episodes ({popularPodcastEpisodes.length})
            </button>
            <button
              type="button"
              onClick={() => { setExploreFilter('podcasters'); setExplorePage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: '3px',
                border: exploreFilter === 'podcasters' ? '1px solid #ec4899' : '1px solid rgba(255,255,255,0.1)',
                background: exploreFilter === 'podcasters' ? '#ec4899' : 'rgba(255,255,255,0.03)',
                color: exploreFilter === 'podcasters' ? '#fff' : '#fff',
                fontWeight: '700',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Podcasters &amp; EPKs ({popularPodcasters.length})
            </button>
          </div>

          {/* Filtering & Sorting Controls (Genre & Date/Title/Popularity) */}
          <div className="ts-explore-controls-row">
            <ExploreCustomDropdown
              label="Genre / Category:"
              value={exploreGenre}
              options={[
                { value: 'all', label: 'All Genres & Categories' },
                ...allGenres.map(g => ({ value: g, label: g }))
              ]}
              onChange={(val) => {
                setExploreGenre(val);
                setExplorePage(1);
              }}
            />

            <ExploreCustomDropdown
              label="Sort By:"
              value={exploreSort}
              options={[
                { value: 'newest', label: 'Newest Releases (Date)' },
                { value: 'oldest', label: 'Oldest Releases (Date)' },
                { value: 'popularity', label: 'Most Popular' },
                { value: 'djs-first', label: '🎧 Resident DJs & Mixes First' },
                { value: 'title', label: 'Title (A – Z)' },
                { value: 'genre', label: 'Genre (A – Z)' }
              ]}
              onChange={(val) => {
                setExploreSort(val);
                setExplorePage(1);
              }}
            />

            <span style={{ fontSize: '13px', color: 'var(--cyan)', fontWeight: 'bold' }}>
              {totalItems} {totalItems === 1 ? 'item' : 'items'} found
            </span>
          </div>

          {/* 4 Columns x 4 Rows = 16 Items Grid */}
          {pageItems.length === 0 ? (
            <div style={{ padding: '48px 20px', background: 'rgba(255,255,255,0.02)', borderRadius: '3px', border: '1px dashed rgba(255,255,255,0.1)', marginBottom: '32px' }}>
              <p style={{ color: '#94a3b8', margin: '0 0 12px' }}>No catalogue entries matched your current filter.</p>
              <button
                type="button"
                onClick={() => {
                  setExploreSearch('');
                  setExploreGenre('all');
                  setExploreFilter('all');
                  setExplorePage(1);
                }}
                style={{
                  padding: '6px 14px',
                  borderRadius: '3px',
                  border: '1px solid #00f2fe',
                  background: 'transparent',
                  color: '#00f2fe',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="ts-explore-grid">
              {pageItems.map((item, idx) => (
                <div 
                  key={`${item.kind}_${item.id}_${idx}`} 
                  className="landing-feature-card" 
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', padding: '16px', borderRadius: '3px', transition: 'all 0.2s ease', cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }} 
                  onClick={() => handleCardClick(item)}
                >
                  <div style={{ width: '100%', paddingBottom: '100%', borderRadius: '3px', overflow: 'hidden', position: 'relative', marginBottom: '12px', background: '#0e1424' }}>
                    <img 
                      src={item.cover} 
                      alt={item.title} 
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', borderRadius: '3px' }} 
                      onError={(e) => { if (e.currentTarget.dataset.fallback) return; e.currentTarget.dataset.fallback = 'true'; e.currentTarget.src = '/uploads/artwork/ndufo_cover.jpg'; }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      display: 'inline-flex',
                      flexDirection: 'column',
                      alignItems: 'stretch',
                      gap: '4px',
                      zIndex: 3
                    }}>
                      {(checkReleaseExplicit(item) || checkReleaseExplicit(item.data) || checkReleaseExplicit(item.data?.track)) && (
                        <span
                          aria-label="Explicit Lyrics Advisory"
                          style={{
                            fontSize: '9px',
                            fontWeight: 'bold',
                            background: '#000000',
                            color: '#ffffff',
                            border: '1px solid rgba(255, 255, 255, 0.75)',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '3px',
                            width: '100%',
                            boxSizing: 'border-box',
                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.85)'
                          }}
                        >
                          <span style={{
                            background: '#ffffff',
                            color: '#000000',
                            fontWeight: 900,
                            fontSize: '7.5px',
                            width: '10px',
                            height: '10px',
                            borderRadius: '1.5px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            lineHeight: 1
                          }}>E</span>
                          <span>explicit</span>
                        </span>
                      )}
                      <span style={{ 
                        fontSize: '9px', 
                        fontWeight: 'bold', 
                        background: (item.kind === 'dj' || item.data?.creator_type === 'dj') ? 'rgba(168,85,247,0.92)' : item.kind === 'creator' ? 'rgba(0,0,0,0.75)' : item.kind === 'dj-mix' ? 'rgba(0,242,254,0.9)' : item.kind === 'podcaster' ? 'rgba(236,72,153,0.9)' : item.kind === 'podcast' ? 'rgba(34,211,238,0.9)' : item.kind === 'single' ? 'rgba(16,185,129,0.85)' : 'rgba(168,85,247,0.85)', 
                        color: (item.kind === 'podcast' || item.kind === 'dj-mix') ? '#000' : '#fff', 
                        padding: '2px 6px', 
                        borderRadius: '3px',
                        width: '100%',
                        boxSizing: 'border-box',
                        textAlign: 'center',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {(item.kind === 'dj' || item.data?.creator_type === 'dj') ? '🎧 RESIDENT DJ EPK' : item.kind === 'creator' ? 'CREATOR WEB WORLD' : item.kind === 'dj-mix' ? 'CLEARED DJ MIX' : item.kind === 'podcaster' ? 'PODCASTER EPK' : item.kind === 'podcast' ? 'PODCAST EPISODE' : item.kind === 'single' ? 'SINGLE RELEASE' : (item.data.type || 'ALBUM')}
                      </span>
                    </div>
                    {item.kind !== 'creator' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.kind === 'album') {
                            handlePlayAlbum(item.data);
                          } else if (item.kind === 'podcast') {
                            handlePlaySong(item.data.episode || item.data);
                          } else if (item.kind === 'podcaster') {
                            const firstEp = item.data?.show?.episodes?.[0];
                            if (firstEp) handlePlaySong(firstEp);
                          } else if (item.kind === 'dj') {
                            const normTarget = (item.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                            const djMix = popularDjMixes.find(m => {
                              const normArtist = (m.artist || m.dj_name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                              return normTarget && normArtist && (normArtist.includes(normTarget) || normTarget.includes(normArtist));
                            });
                            if (djMix) {
                              handlePlaySong(djMix);
                            } else {
                              const sub = item.data?.subdomain || normTarget || 'djcjkenya';
                              navigate(`/epk/${sub}?persona=dj`);
                            }
                          } else {
                            handlePlaySong(item.data);
                          }
                        }}
                        style={{ position: 'absolute', bottom: '8px', right: '8px', width: '28px', height: '28px', borderRadius: '3px', background: 'rgba(0,0,0,0.75)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                        title="Quick Audio Stream"
                      >
                        <RiPlayFill size={15} color="#00f2fe" />
                      </button>
                    )}
                  </div>
                  <h3 data-no-i18n="true" style={{ fontSize: '15px', color: '#fff', margin: '0 0 4px', fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</h3>
                  <p data-no-i18n="true" style={{ fontSize: '12px', color: 'var(--mu)', margin: '0 0 10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.subtitle}</p>
                  <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.04)', gap: '6px', flexWrap: 'wrap' }}>
                    <span style={{ color: 'var(--mu)', fontFamily: item.kind === 'single' ? 'monospace' : 'inherit', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.metaLeft}</span>
                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                      {(item.kind === 'album' || item.kind === 'dj-mix' || item.kind === 'podcast' || item.kind === 'creator' || item.kind === 'dj' || item.kind === 'podcaster') && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const colId = item.data?.id || item.data?.subdomain || item.title;
                            navigate(`/discography/${encodeURIComponent(colId)}`, {
                              state: {
                                collection: item.kind === 'dj-mix'
                                  ? { ...item.data, type: 'DJ Mix', tracks: item.data?.tracklist || item.data?.tracks }
                                  : item.kind === 'podcast'
                                  ? { ...item.data, type: 'Podcast Show', artist: item.data?.host, tracks: item.data?.episodes }
                                  : item.data,
                              },
                            });
                          }}
                          style={{
                            background: 'rgba(34,211,238,0.12)',
                            border: '1px solid rgba(34,211,238,0.35)',
                            color: '#22d3ee',
                            padding: '3px 7px',
                            borderRadius: '3px',
                            fontSize: '10.5px',
                            fontWeight: 800,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Discography
                        </button>
                      )}
                      {(item.kind === 'dj-mix' || item.kind === 'dj' || item.kind === 'creator') ? (
                      <button
                        type="button"
                        data-testid={`explore-open-epk-btn-${item.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.kind === 'dj-mix') {
                            const rawDj = (item.data?.artist || 'khalid').toLowerCase().replace(/[^a-z0-9]/g, '');
                            const djSlug = rawDj.includes('khalid') ? 'khalid' : rawDj;
                            navigate(`/epk/${djSlug}?persona=dj`);
                          } else {
                            const sub = item.data?.subdomain || (item.title || 'ndufo').toLowerCase().replace(/[^a-z0-9]/g, '');
                            const isDj = item.kind === 'dj' || item.data?.creator_type === 'dj' || sub.includes('dj') || sub.includes('khalid') || sub.includes('selector');
                            const persona = isDj ? 'dj' : (item.data?.creator_type || 'artist');
                            navigate(`/epk/${sub}?persona=${persona}`);
                          }
                        }}
                        style={{
                          background: (item.kind === 'dj-mix' || item.kind === 'dj' || item.data?.creator_type === 'dj') ? 'rgba(168,85,247,0.18)' : 'rgba(0,242,254,0.12)',
                          border: (item.kind === 'dj-mix' || item.kind === 'dj' || item.data?.creator_type === 'dj') ? '1px solid rgba(168,85,247,0.5)' : '1px solid rgba(0,242,254,0.35)',
                          color: (item.kind === 'dj-mix' || item.kind === 'dj' || item.data?.creator_type === 'dj') ? '#c084fc' : 'var(--cyan)',
                          padding: '3px 8px',
                          borderRadius: '3px',
                          fontSize: '10.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {(item.kind === 'dj-mix' || item.kind === 'dj' || item.data?.creator_type === 'dj') ? '🎧 DJ EPK & Rates →' : '🌐 Open EPK →'}
                      </button>
                    ) : (
                      <span style={{ color: (item.kind === 'podcaster' || item.kind === 'podcast') ? '#ec4899' : item.kind === 'single' ? 'var(--green)' : '#c084fc', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                        {(item.kind === 'podcaster' || item.kind === 'podcast') ? 'Open Podcaster EPK →' : 'View Creator Profile →'}
                      </span>
                    )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls (4 Columns x 4 Rows = 16 Items) */}
          {totalItems > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '20px', marginBottom: '40px', flexWrap: 'wrap' }}>
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setExplorePage(p => Math.max(1, p - 1))}
                style={{
                  padding: '7px 14px',
                  borderRadius: '3px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: currentPage <= 1 ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.06)',
                  color: currentPage <= 1 ? '#64748b' : '#fff',
                  cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
              >
                ‹ Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setExplorePage(page)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '3px',
                    border: currentPage === page ? '1px solid #00f2fe' : '1px solid rgba(255,255,255,0.15)',
                    background: currentPage === page ? '#00f2fe' : 'rgba(255,255,255,0.04)',
                    color: currentPage === page ? '#000' : '#fff',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setExplorePage(p => Math.min(totalPages, p + 1))}
                style={{
                  padding: '7px 14px',
                  borderRadius: '3px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: currentPage >= totalPages ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.06)',
                  color: currentPage >= totalPages ? '#64748b' : '#fff',
                  cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
              >
                Next ›
              </button>
              <span style={{ fontSize: '12px', color: 'var(--mu)', marginLeft: '12px' }}>
                Showing {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, totalItems)} of {totalItems} items (4 × 4)
              </span>
            </div>
          )}
        </div>
      );
    };

    

    
    const renderPlaylists = () => {
      return (
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '24px' }}>
            <p style={{ color: 'var(--mu)', fontSize: '14px', margin: '0 0 16px' }}>Access your personalized streams and custom crates.</p>
            <Link to="/native-apps/tunestream?view=create-playlist" className="btn-primary" style={{ padding: '10px 16px', textDecoration: 'none' }}>
              + Create Playlist
            </Link>
          </div>

          {playlists.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: 'rgba(255,255,255,0.01)', borderRadius: '3px', border: '1px dashed rgba(255,255,255,0.1)', maxWidth: '500px', margin: '0 auto' }}>
              <RiFolderAddFill size={48} style={{ color: 'var(--mu)', margin: '0 auto 16px', display: 'block' }} />
              <h3 style={{ color: '#fff', fontSize: '18px', marginBottom: '8px' }}>No playlists yet</h3>
              <p style={{ color: 'var(--mu)', fontSize: '13px', marginBottom: '20px' }}>Create your first custom listening collection.</p>
              <Link to="/native-apps/tunestream?view=create-playlist" className="btn-primary">Create Now</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
              {playlists.map(p => (
                <div key={p.id} className="landing-feature-card" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', padding: '20px', borderRadius: '3px', transition: 'all 0.2s ease', cursor: 'pointer', textAlign: 'center' }} onClick={() => alert(`Streaming playlist: ${p.name}`)}>
                  <div style={{ width: '100%', height: '140px', borderRadius: '3px', background: p.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: '#fff' }}>
                    <RiHeadphoneFill size={42} style={{ opacity: 0.9 }} />
                  </div>
                  <h3 style={{ fontSize: '16px', color: '#fff', margin: '0 0 4px', fontWeight: '700' }}>{p.name}</h3>
                  <p style={{ fontSize: '13px', color: 'var(--mu)', margin: '0 0 12px', minHeight: '36px', overflow: 'hidden', display: '-webkit-box', WebkitLineBreak: 'after-white-space', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{p.desc}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                    <span style={{ color: 'var(--mu)' }}>{p.tracks} tracks</span>
                    <span style={{ color: 'var(--green)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}><RiPlayFill size={10} fill="currentColor" /> Play</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    };

    const renderCreatePlaylist = () => {
      const handleCreate = (e) => {
        e.preventDefault();
        if (!newPlaylistName.trim()) {
          alert('Please enter a playlist name.');
          return;
        }
        const newPlaylist = {
          id: Date.now(),
          name: newPlaylistName,
          desc: newPlaylistDesc || 'Custom listening collection.',
          tracks: 0,
          bg: newPlaylistBg,
        };
        const newList = [...playlists, newPlaylist];
        savePlaylists(newList);
        
        setNewPlaylistName('');
        setNewPlaylistDesc('');
        
        alert('Playlist created successfully!');
        navigate('/native-apps/tunestream?view=playlists');
      };

      const bgOptions = [
        { label: 'Teal/Green', val: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' },
        { label: 'Purple/Indigo', val: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)' },
        { label: 'Amber/Orange', val: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
        { label: 'Cyan/Blue', val: 'linear-gradient(135deg, #22d3ee 0%, #1d4ed8 100%)' },
        { label: 'Pink/Rose', val: 'linear-gradient(135deg, #ec4899 0%, #e11d48 100%)' },
      ];

      return (
        <div style={{ textAlign: 'center' }}>
          <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'left' }} className="glass-panel">
            <p style={{ color: 'var(--mu)', fontSize: '13px', marginBottom: '24px', textAlign: 'center' }}>Set up a new mix to organize your favorite lossless studio tracks.</p>
            
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#fff', marginBottom: '6px' }}>Playlist Name *</label>
                <input 
                  type="text" 
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="e.g. Acoustic Chill, Roadtrip Vibes" 
                  style={{ width: '100%', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', color: '#fff', outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#fff', marginBottom: '6px' }}>Description</label>
                <textarea 
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  placeholder="Describe your playlist..." 
                  rows="3"
                  style={{ width: '100%', padding: '12px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', color: '#fff', outline: 'none', resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#fff', marginBottom: '8px' }}>Select Theme Art Color</label>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  {bgOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setNewPlaylistBg(opt.val)}
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '3px',
                        background: opt.val,
                        border: newPlaylistBg === opt.val ? '2px solid #fff' : '2px solid transparent',
                        cursor: 'pointer',
                        boxShadow: newPlaylistBg === opt.val ? '0 0 10px rgba(255,255,255,0.5)' : 'none',
                        transition: 'all 0.2s ease',
                      }}
                      title={opt.label}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, padding: '12px', border: 'none', cursor: 'pointer' }}>
                  Create Playlist
                </button>
                <Link to="/native-apps/tunestream?view=playlists" className="plan-btn outline" style={{ flex: 1, padding: '12px', textAlign: 'center', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '3px', color: '#fff' }}>
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      );
    };

    const renderBrowsePodcasts = () => {
      return (
        <PodcastStreamingHub
          sessionUser={sessionUser}
          userCredits={userCredits}
          setUserCredits={setUserCredits}
          onOpenCreditReload={onOpenCreditReload}
          onPlayTrack={(track, queue) => handlePlaySong(track, queue)}
          onNavigateToPodcasterStudio={() => {
            const sp = new URLSearchParams(location.search);
            sp.set('view', 'podcaster-studio');
            navigate(`?${sp.toString()}`);
          }}
          onOpenPodcasterStudio={() => {
            const sp = new URLSearchParams(location.search);
            sp.set('view', 'podcaster-studio');
            navigate(`?${sp.toString()}`);
          }}
        />
      );
    };

    const renderApps = () => {
      const appListing = [
        { 
          title: 'TuneStream Mobile', 
          desc: 'The flagship listener streaming client with 24-bit / 96kHz FLAC audio, 8GB smart offline crate caching, and 1-tap direct artist tipping.', 
          platforms: 'iOS & Android (Capacitor)', 
          logoKey: 'consumer',
          target: 'Mobile & Offline Sync',
          accent: '#00f2fe',
          features: [
            'Offline-cached 24-bit / 96kHz FLAC lossless audio',
            '8GB smart crate storage for flights & commutes',
            '1-tap direct creator tipping with zero middlemen',
            'Region-aware editorial mixes & 24/7 live radio'
          ]
        },
        { 
          title: 'TuneStream Studio Desktop & DAC Bridge', 
          desc: 'Audiophile desktop client engineered for bit-perfect hardware DAC passthrough, exclusive audio output, and 10-band studio EQ.', 
          platforms: 'macOS & Windows (ASIO / CoreAudio)', 
          logoKey: 'consumer',
          target: 'For HiFi Audiophiles',
          accent: '#10b981',
          features: [
            'Bit-perfect USB DAC hardware passthrough',
            'Exclusive CoreAudio & ASIO mixer bypass mode',
            '10-band parametric studio equalizer & bass sub presets',
            'Uncompressed 24-bit / 96kHz master playback'
          ]
        },
        { 
          title: 'TuneStream Live Pass & CarPlay', 
          desc: 'Your concert pass wallet and in-car lossless companion: store QR VIP tour tickets, get artist show alerts, and stream hands-free.', 
          platforms: 'Apple CarPlay, Android Auto & Watch', 
          logoKey: 'consumer',
          target: 'Live Shows & In-Car',
          accent: '#f59e0b',
          features: [
            'Offline QR concert pass & VIP tour ticket wallet',
            'Instant local show alerts for artists you follow',
            'Native Apple CarPlay & Android Auto lossless dashboard',
            'Seamless handoff between phone, car & home speakers'
          ]
        },
      ];

      return (
        <div style={{ textAlign: 'center', width: '100%', maxWidth: '100%', margin: '0 auto' }}>
          <div className="glass-panel" style={{ padding: '36px 32px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', marginBottom: '32px', width: '100%', maxWidth: '100%', textAlign: 'left', boxSizing: 'border-box' }}>
            <h3 style={{ fontSize: '20px', color: '#fff', fontWeight: 'bold', marginBottom: '12px', textAlign: 'center' }}>TuneStream Listener Apps &amp; HiFi Device Suite</h3>
            <p style={{ fontSize: '14.5px', color: '#cbd5e1', lineHeight: '1.6', margin: '0 auto 28px', textAlign: 'center', maxWidth: '880px' }}>
              Built exclusively for music lovers, commuters, concertgoers, and audiophiles. Every TuneStream listener app synchronizes your custom playlist crates, 8GB offline cache, concert passes, and non-expiring TM Credits in real time:
            </p>
            <ul className="ts-ecosystem-summary-grid" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <RiHeadphoneFill size={32} style={{ color: '#00f2fe' }} />
                <div>
                  <strong style={{ color: '#fff', display: 'block', fontSize: '15px', marginBottom: '6px' }}>Mobile &amp; Offline Commute</strong>
                  <span style={{ fontSize: '12.5px', color: 'var(--mu)', lineHeight: '1.5' }}>Lossless FLAC streaming, 8GB smart offline crate caching, and 1-tap direct artist tipping.</span>
                </div>
              </li>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <RiLineChartFill size={32} style={{ color: '#10b981' }} />
                <div>
                  <strong style={{ color: '#fff', display: 'block', fontSize: '15px', marginBottom: '6px' }}>Desktop DAC &amp; Studio EQ</strong>
                  <span style={{ fontSize: '12.5px', color: 'var(--mu)', lineHeight: '1.5' }}>Bit-perfect 24-bit / 96kHz hardware DAC passthrough and 10-band studio equalizer.</span>
                </div>
              </li>
              <li style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', textAlign: 'center', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <RiBankCardFill size={32} style={{ color: '#f59e0b' }} />
                <div>
                  <strong style={{ color: '#fff', display: 'block', fontSize: '15px', marginBottom: '6px' }}>Live Pass &amp; CarPlay</strong>
                  <span style={{ fontSize: '12.5px', color: 'var(--mu)', lineHeight: '1.5' }}>Offline QR VIP concert ticket wallet, tour RSVP radar, and lossless in-car audio.</span>
                </div>
              </li>
            </ul>
          </div>

          <div className="ts-ecosystem-apps-grid" style={{ margin: '0' }}>
            {appListing.map((ap, idx) => {
              return (
                <div key={idx} className="glass-panel" style={{ padding: '36px 30px', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'rgba(15, 23, 42, 0.65)', alignItems: 'center', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: ap.accent }}></div>
                  <div style={{ width: '100%' }}>
                    <div style={{ height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px' }}>
                      <img src={ROLE_LOGOS[ap.logoKey] || tsLogo} alt={ap.title} style={{ height: '42px', width: 'auto', display: 'block', maxWidth: '240px', objectFit: 'contain' }} />
                    </div>
                    <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.06)', color: ap.accent, padding: '4px 12px', borderRadius: '14px', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '14px' }}>
                      {ap.target}
                    </div>
                    <h3 style={{ fontSize: '22px', color: '#fff', margin: '0 0 10px', fontWeight: '800' }}>{ap.title}</h3>
                    <div style={{ color: '#94a3b8', fontSize: '11.5px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '16px' }}>{ap.platforms}</div>
                    <p style={{ fontSize: '13.5px', color: '#cbd5e1', marginBottom: '24px', lineHeight: '1.6', minHeight: '65px' }}>{ap.desc}</p>
                    
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 28px 0', textAlign: 'left', width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {ap.features.map((feat, fIdx) => (
                        <li key={fIdx} style={{ fontSize: '12.5px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: ap.accent, fontSize: '14px', lineHeight: 1 }}>✓</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', width: '100%', marginTop: 'auto' }}>
                    <button 
                      type="button" 
                      className="store-cta" 
                      onClick={() => setDownloadModalPlatform('ios')}
                      style={{ cursor: 'pointer', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '6px', color: '#fff', textAlign: 'left', width: '100%', outline: 'none', justifyContent: 'center', transition: 'all 0.2s ease' }}
                    >
                      <RiAppleFill size={22} style={{ color: '#fff', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: '9px', opacity: 0.7 }}>Download on</div>
                        <div style={{ fontSize: '12px', fontWeight: 'bold' }}>App Store</div>
                      </div>
                    </button>
                    <button 
                      type="button" 
                      className="store-cta" 
                      onClick={() => setDownloadModalPlatform('android')}
                      style={{ cursor: 'pointer', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '6px', color: '#fff', textAlign: 'left', width: '100%', outline: 'none', justifyContent: 'center', transition: 'all 0.2s ease' }}
                    >
                      <RiDownloadFill size={22} style={{ color: '#00f2fe', flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: '9px', opacity: 0.7 }}>Get it on</div>
                        <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Google Play</div>
                      </div>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    };

    const renderFreePlan = () => {
      const handleRegisterFree = () => {
        alert('Free registration initiated! Please complete your sign up on the next screen.');
        navigate('/register');
      };

      return (
        <div style={{ textAlign: 'left', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(7, 14, 27, 0.5) 100%)', border: '1px solid rgba(16, 185, 129, 0.1)', borderRadius: '8px', marginBottom: '40px' }}>
            <span style={{ color: 'var(--green)', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', tracking: '0.1em' }}>TuneStream Free</span>
            <h2 style={{ color: '#fff', fontSize: '36px', fontWeight: '900', margin: '12px 0' }}>Music for everyone.</h2>
            <p style={{ color: '#cbd5e1', fontSize: '16px', marginBottom: '24px', maxWidth: '600px', margin: '0 auto 24px' }}>Play your favorite songs, create playlists, and explore independent African creators. Completely free, no credit card required.</p>
            <button onClick={handleRegisterFree} className="btn-primary" style={{ padding: '12px 32px', fontSize: '15px', border: 'none', cursor: 'pointer' }}>
              GET TUNESTREAM FREE
            </button>
          </div>

          <h3 style={{ color: '#fff', fontSize: '22px', fontWeight: '800', marginBottom: '24px', textAlign: 'center' }}>Why go with TuneStream Free?</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '50px' }}>
            {[
              { title: 'Play your way', desc: 'Listen to any song, album, or playlist on demand. Find new tracks tailored to your taste.', icon: '🎵' },
              { title: 'Shared credit bonus', desc: 'Receive 150 shared Intermaven Network credits upon registration, usable on any platform tools.', icon: '🪙' },
              { title: 'Create collections', desc: 'Build and share playlists of independent acts. Sync your crates across web and mobile.', icon: '🎧' },
              { title: 'Support independent creators', desc: 'Free streams still log plays in creator splits, backed by shared sponsorship pools.', icon: '🤝' },
            ].map((item, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: '20px', borderRadius: '3px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: '24px', display: 'block', marginBottom: '12px', textAlign: 'center' }}>{item.icon}</span>
                <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 'bold', margin: '0 0 8px', textAlign: 'center' }}>{item.title}</h4>
                <p style={{ color: 'var(--mu)', fontSize: '12px', margin: 0, lineHeight: '1.5', textAlign: 'center' }}>{item.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '3px' }}>
            <p style={{ color: 'var(--mu)', fontSize: '12px', margin: 0 }}>
              Ad-supported listening. Data rates apply when streaming on mobile networks. Shared credits vault requires a verified email registration. See <Link to="/help" style={{ color: 'var(--cyan)' }}>Help Center</Link> for credit policy details.
            </p>
          </div>
        </div>
      );
    };

    const renderPremiumPlan = () => {
    const handleQuickTopUp = (packName, credits, usdPrice, suggestedPkg = null) => {
      if (usdPrice === 0) {
        navigate('/register');
        return;
      }
      if (typeof window !== 'undefined' && window.dispatchEvent) {
        window.dispatchEvent(new CustomEvent('tunestreamOpenReload', {
          detail: { packName, credits, usdPrice, suggestedPkg }
        }));
      } else {
        navigate('/register');
      }
    };

    const CREDIT_PACKS = [
      {
        name: 'Starter Welcome Pack',
        credits: 150,
        priceUsd: 0,
        tag: 'Free on Signup',
        badgeColor: '#10b981',
        desc: '150 free signup credits automatically loaded on registration. Continuous ad-supported listening & preview tests.',
        features: [
          '150 Non-Expiring TM Credits',
          'Unlimited lossy / ad-supported playback',
          '30s master preview on entire catalog',
          'Community discussion & playlist building'
        ],
        ctaText: 'Claim 150 Free Credits',
        popular: false
      },
      {
        name: 'Casual Listener Floor',
        credits: 250,
        priceUsd: 2.50,
        tag: 'Accessible Floor',
        badgeColor: '#06b6d4',
        desc: '250 Non-Expiring Credits ($2.50 / KSh 250). Universal accessible entry floor for 100% ad-free 24-bit FLAC audio and creator tipping.',
        features: [
          '250 Non-Expiring TM Credits ($2.50 / KSh 250)',
          'Lossless 24-bit / 96kHz FLAC audio',
          'Direct mid-track creator tipping',
          '1 active device 8GB offline caching'
        ],
        ctaText: 'Top-Up 250 Credits',
        popular: false
      },
      {
        name: 'Music & Podcast Fan Pack',
        credits: 500,
        priceUsd: 5.00,
        tag: 'Fan Favorite',
        badgeColor: '#22d3ee',
        desc: '500 Non-Expiring Credits ($5.00 / KSh 500). Full freedom to stream ad-free, cache entire albums offline, and tip artists.',
        features: [
          '500 Non-Expiring TM Credits ($5.00 / KSh 500)',
          'Multi-device 8GB offline storage',
          'Lossless FLAC & Dolby Atmos playback',
          'Priority VIP ticket presale notifications',
          'Direct fan tipping and support'
        ],
        ctaText: 'Top-Up 500 Credits',
        popular: false
      },
      {
        name: 'Superfan & Audiophile Pack',
        credits: 1000,
        priceUsd: 10.00,
        tag: 'Most Popular',
        badgeColor: '#00f2fe',
        desc: '1,000 Non-Expiring Credits ($10.00 / KSh 1,000). Bit-perfect DAC streaming, permanent track downloads, and VIP badges.',
        features: [
          '1,000 Non-Expiring TM Credits ($10.00 / KSh 1,000)',
          'Bit-perfect DAC output & 10-band EQ',
          'Permanent master track download credits',
          'VIP Supporter badge on Artist & Podcaster EPKs',
          'Unlimited FLAC streaming sessions'
        ],
        ctaText: 'Top-Up 1,000 Credits',
        popular: true
      },
      {
        name: 'Duo & Friends Pack',
        credits: 5000,
        priceUsd: 50.00,
        tag: '2 Profiles',
        badgeColor: '#ec4899',
        desc: '5,000 Non-Expiring Credits ($50.00 / KSh 5,000). Share one credit vault across 2 private accounts with blended playlists.',
        features: [
          '5,000 Shared TM Credits ($50.00 / KSh 5,000)',
          '2 private listener accounts with separate crates',
          'Auto-generated Shared Duo Mix playlist',
          'Lossless master stem downloads',
          'Dedicated creator split cascade reports'
        ],
        ctaText: 'Top-Up 5,000 Credits',
        popular: false
      },
      {
        name: 'Family & Household Vault',
        credits: 7500,
        priceUsd: 75.00,
        tag: 'Household Vault',
        badgeColor: '#a855f7',
        desc: '7,500 Non-Expiring Credits ($75.00 / KSh 7,500). Enterprise-grade pool for up to 6 family members or label teams.',
        features: [
          '7,500 Household Credits ($75.00 / KSh 7,500)',
          'Up to 6 listener accounts with parental controls',
          'Multi-room Hi-Fi casting (Sonos, AirPlay 2)',
          'Direct tour venture backer eligibility',
          'Seamless fallback to Always-Free tier at 0 credits'
        ],
        ctaText: 'Top-Up 7,500 Credits',
        popular: false
      }
    ];

    return (
      <div style={{ textAlign: 'left', maxWidth: '1200px', margin: '0 auto', padding: '0 20px 80px' }}>
        {/* Hero Banner with explicit Zero-Subscription Statement */}
        <div style={{ 
          textAlign: 'center', 
          padding: '56px 24px', 
          background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.08) 0%, rgba(7, 14, 27, 0.7) 100%)', 
          border: '1px solid rgba(0, 240, 255, 0.3)', 
          borderRadius: '8px', 
          marginBottom: '48px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.6), 0 0 30px rgba(0,240,255,0.1)'
        }}>
          <span style={{ 
            display: 'inline-block',
            background: 'rgba(0, 240, 255, 0.15)', 
            border: '1px solid rgba(0, 240, 255, 0.4)', 
            color: '#00f0ff', 
            fontSize: '11px', 
            fontWeight: 800, 
            textTransform: 'uppercase', 
            letterSpacing: '1px',
            padding: '5px 14px',
            borderRadius: '20px',
            marginBottom: '16px'
          }}>
            Canonical Pricing Model · Zero Recurring Subscriptions
          </span>
          <h2 style={{ color: '#fff', fontSize: '38px', fontWeight: '900', margin: '0 0 16px', fontFamily: 'Sansation, sans-serif' }}>
            No Subscriptions. Ever. 100% Credit Top-Up.
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '16px', marginBottom: '28px', maxWidth: '780px', margin: '0 auto 28px', lineHeight: 1.6 }}>
            Say goodbye to $11–$17/month recurring streaming fees where 80% goes to corporate middlemen. TuneStream rejects monthly billing. You top up non-expiring TM Credits only when you want them, and your money flows directly into creator split cascade ledgers.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <button 
              onClick={() => handleQuickTopUp('Casual Listener Floor', 250, 2.50)}
              style={{
                padding: '14px 32px',
                background: '#00f0ff',
                color: '#000',
                border: 'none',
                borderRadius: '4px',
                fontSize: '14.5px',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)'
              }}
            >
              Top-Up Non-Expiring Credits
            </button>
            <button
              onClick={() => navigate('/stream')}
              style={{
                padding: '14px 28px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.18)',
                color: '#fff',
                borderRadius: '4px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Launch Lossless Web Player
            </button>
          </div>
        </div>

        {/* Credit Utility Transparency Section */}
        <h3 style={{ color: '#fff', fontSize: '22px', fontWeight: 800, marginBottom: '20px', textAlign: 'center' }}>
          How Unified TM Credits Work
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '56px' }}>
          {[
            { rate: '1 Credit', title: 'Lossless Master Stream', desc: '1 credit plays a complete studio-grade 24-bit FLAC track with zero ads.' },
            { rate: '5 Credits', title: '30-Day Offline Cache', desc: 'Cache tracks locally for 30 days without consuming cellular data on commutes.' },
            { rate: '5–25 Credits', title: 'Direct Creator Tip', desc: 'One tap sends credits straight into the artist & producer’s wallet within 24 hours.' },
            { rate: '50 Credits', title: 'Buy & Own Master', desc: 'Permanent FLAC master download with commercial sync evaluation license.' }
          ].map((item, idx) => (
            <div key={idx} style={{ 
              background: 'rgba(15, 23, 42, 0.65)', 
              border: '1px solid rgba(255,255,255,0.08)', 
              borderRadius: '6px', 
              padding: '20px',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '18px', fontWeight: 900, color: '#00f0ff', display: 'block', marginBottom: '4px' }}>
                {item.rate}
              </span>
              <h4 style={{ color: '#fff', fontSize: '15px', fontWeight: 700, margin: '0 0 6px' }}>{item.title}</h4>
              <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Top-Up Packages Grid */}
        <h3 style={{ color: '#fff', fontSize: '22px', fontWeight: 800, marginBottom: '20px', textAlign: 'center' }}>
          Choose a Top-Up Package (Non-Expiring)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '48px' }}>
          {CREDIT_PACKS.map((pack, idx) => (
            <div 
              key={idx}
              role="button"
              tabIndex={0}
              onClick={() => handleQuickTopUp(pack.name, pack.credits, pack.priceUsd, pack.suggestedPkg)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleQuickTopUp(pack.name, pack.credits, pack.priceUsd, pack.suggestedPkg);
                }
              }}
              style={{
                background: pack.popular ? 'rgba(0, 240, 255, 0.05)' : 'rgba(15, 23, 42, 0.65)',
                border: pack.popular ? '2px solid #00f0ff' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '24px 20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                cursor: 'pointer'
              }}
            >
              {pack.popular && (
                <span style={{
                  position: 'absolute',
                  top: '-12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: '#00f0ff',
                  color: '#000',
                  fontSize: '10px',
                  fontWeight: 900,
                  textTransform: 'uppercase',
                  padding: '3px 10px',
                  borderRadius: '10px'
                }}>
                  Most Popular
                </span>
              )}

              <div>
                <span style={{ fontSize: '11px', color: pack.badgeColor, fontWeight: 700, textTransform: 'uppercase' }}>
                  {pack.tag}
                </span>
                <h4 style={{ color: '#fff', fontSize: '18px', fontWeight: 800, margin: '4px 0 12px' }}>
                  {pack.name}
                </h4>

                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '28px', fontWeight: 900, color: '#fff' }}>
                    {pack.priceUsd === 0 ? 'Free' : formatPrice(pack.priceUsd)}
                  </div>
                  <span style={{ fontSize: '12px', color: '#00f0ff', fontWeight: 700 }}>
                    +{pack.credits.toLocaleString()} TM Credits (One-Time)
                  </span>
                </div>

                <p style={{ color: '#94a3b8', fontSize: '12px', lineHeight: 1.5, marginBottom: '20px' }}>
                  {pack.desc}
                </p>

                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {pack.features.map((feat, fIdx) => (
                    <li key={fIdx} style={{ fontSize: '12px', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ color: '#10b981', fontWeight: 'bold' }}>✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleQuickTopUp(pack.name, pack.credits, pack.priceUsd, pack.suggestedPkg);
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '4px',
                  background: pack.popular ? '#00f0ff' : 'rgba(255,255,255,0.06)',
                  color: pack.popular ? '#000' : '#fff',
                  border: pack.popular ? 'none' : '1px solid rgba(255,255,255,0.18)',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {pack.ctaText}
              </button>
            </div>
          ))}
        </div>

        {/* Multi-Rail Checkout Banner */}
        <div style={{
          background: 'rgba(7, 10, 20, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '6px',
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 700, margin: '0 0 4px' }}>
              Universal Multi-Currency Payment Rails
            </h4>
            <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
              Top up frictionlessly using Instant M-Pesa STK Push in Kenya &amp; East Africa (KES), or global Visa / Mastercard / Stripe (USD, GBP, EUR).
            </p>
          </div>
          <span style={{ fontSize: '12px', color: '#00f0ff', background: 'rgba(0, 240, 255, 0.1)', padding: '6px 12px', borderRadius: '3px', fontWeight: 700 }}>
            ✨ Instant Balance Settlement · Zero Lock-In
          </span>
        </div>
      </div>
    );
  };

  const renderHelp = (tab = 'docs') => {
      if (tab === 'blog' || tab === 'forum') {
        return (
          <ConsumerBlogForumView
            sessionUser={sessionUser}
            initialSubTab={tab === 'forum' ? 'forum' : 'editorial'}
            onBackToExplore={() => {
              const sp = new URLSearchParams(location.search);
              sp.set('view', 'explore');
              navigate(`?${sp.toString()}`);
            }}
          />
        );
      }
      if (tab === 'tickets' || tab === 'support') {
        return (
          <ConsumerSupportDeskView
            sessionUser={sessionUser}
            catalogTracks={tracks}
          />
        );
      }
      return (
        <ConsumerHelpDocsView
          sessionUser={sessionUser}
          onNavigateToSupport={() => {
            const sp = new URLSearchParams(location.search);
            sp.set('view', 'support');
            navigate(`?${sp.toString()}`);
          }}
        />
      );
    };

    const handlePlaySong = (song, queue = null) => {
      if (!song) return;
      const isMix = song.is_dj_mix || song.genre?.includes('DJ Mix') || song.bpm || song.commercial_price;
      const match = (!isMix && tracks && tracks.find(t => t.id === song.id || (t.isrc && t.isrc === song.isrc))) || song;
      const resolvedTrack = {
        ...match,
        audioUrl: resolveAudioStreamUrl(match)
      };
      if (typeof onPlayTrack === 'function') {
        onPlayTrack(resolvedTrack);
      } else {
        setActiveHiFiTrack(resolvedTrack);
        setIsHiFiPlaying(true);
      }
      window.dispatchEvent(new CustomEvent('tunestreamPlayTrack', {
        detail: { track: resolvedTrack, queue: queue || tracks }
      }));
    };

  const handleArtistClick = (artist) => {
    setSelectedCreatorProfile(artist);
    const sp = new URLSearchParams(location.search);
    sp.set('view', 'explore');
    sp.set('creator', artist.subdomain || (artist.name ? artist.name.toLowerCase().replace(/[^a-z0-9]/g, '') : 'ndufo'));
    navigate(`?${sp.toString()}`);
  };

  const handlePlayAlbum = (album) => {
    const albumTrack = (tracks && tracks.find(t => t.album === album.title || t.release === album.title || t.albumId === album.id)) || album.tracks?.[0] || {
      id: album.id,
      title: `${album.title} (Track 1)`,
      artist: album.artist,
      cover: album.cover,
      isrc: album.isrc || 'KE-TM1-26-00042',
      audioUrl: resolveAudioStreamUrl(album.tracks?.[0] || album.audioUrl || album.isrc || album.id || album.title)
    };
    if (typeof onPlayTrack === 'function') {
      onPlayTrack(albumTrack);
    } else {
      setActiveHiFiTrack(albumTrack);
      setIsHiFiPlaying(true);
    }
    window.dispatchEvent(new CustomEvent('tunestreamPlayTrack', {
      detail: { track: albumTrack, queue: tracks }
    }));
  };

  const renderContent = () => {
      switch (view) {
        case 'explore':
          return renderExplore();
        case 'playlists':
          return renderPlaylists();
        case 'create-playlist':
          return renderCreatePlaylist();
        case 'browse-podcasts':
          return renderBrowsePodcasts();
        case 'podcaster-studio':
        case 'podcast-studio':
          return (
            <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '10px 20px 40px' }}>
              <PodcasterStudioWorkspace sessionUser={sessionUser} />
            </div>
          );
        case 'apps':
          return renderApps();
        case 'free':
        case 'premium':
        case 'plans':
          return (
            <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 20px' }}>
              {renderPlansSection()}
            </div>
          );
        case 'blog':
        case 'forum':
          return renderHelp(view === 'forum' ? 'forum' : 'blog');
        case 'support':
        case 'tickets':
          return renderHelp('tickets');
        case 'help':
        case 'docs':
          return renderHelp('docs');
        case 'tours':
        case 'concerts':
        case 'events':
        case 'live':
          return (
            <div style={{ marginTop: '10px', marginBottom: '40px' }}>
              <ToursView sessionUser={sessionUser} initialTab={searchParams.get('tab') || 'concerts'} />
            </div>
          );
        case 'tour-capital':
        case 'vc-capital':
        case 'tours-vault':
          return (
            <div style={{ marginTop: '10px', marginBottom: '40px' }}>
              <TourCapitalView sessionUser={sessionUser} />
            </div>
          );
        case 'listen':
        default:
          return (
            <>
              <FeaturedEventRow onSelectEvent={() => setView('tours')} />
              {renderListen()}
            </>
          );
      }
    };

    pageContent = (
      <div 
        className="native-app-landing tunestream-landing" 
        style={{ background: getLandingBackground('tunestream'), color: '#f1f5f9', minHeight: '100vh', padding: '0 0 162px' }}
      >
        {!['tours', 'events', 'concerts', 'live', 'tour-capital', 'vc-capital', 'tours-vault'].includes(view) && renderTopHeader()}
        <div className="container" style={{ marginTop: view === 'listen' ? '40px' : '0', maxWidth: ['tours', 'events', 'concerts', 'live', 'tour-capital', 'vc-capital', 'tours-vault'].includes(view) ? '100%' : '1240px', width: '100%', margin: '0 auto', padding: ['tours', 'events', 'concerts', 'live', 'tour-capital', 'vc-capital', 'tours-vault'].includes(view) ? '0' : '0 24px', boxSizing: 'border-box' }}>
          {renderContent()}
        </div>
        {activePodcasterEpkShow && (
          <PodcasterEpkModal
            show={activePodcasterEpkShow}
            onClose={() => setActivePodcasterEpkShow(null)}
            onPlayEpisode={(ep) => handlePlaySong(ep)}
          />
        )}
      </div>
    );
  } else {
    pageContent = (
      <div
        className="native-app-landing"
        style={{ '--app-accent': data.accent, '--app-accent-glow': data.accentGlow, background: getLandingBackground(normalizedSlug) }}
        data-testid={`native-app-landing-${data.slug}`}
      >
      <div className="hw">
        <div className="bgs">
          {slides.map((s, idx) => (
            <div
              key={idx}
              className={`bg ${currentSlide === idx ? 'on' : ''}`}
              style={{
                backgroundImage: `url(${HERO_IMAGE_MAP[s.bgKey] || listenHeroImg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: currentSlide === idx
                  ? (titleHovered ? 'brightness(1.05) blur(0px)' : 'brightness(0.7) blur(1.5px)')
                  : 'none',
                transform: currentSlide === idx && titleHovered ? 'scale(1.04)' : 'scale(1)',
                transition: 'filter 0.8s cubic-bezier(0.25, 1, 0.5, 1), transform 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
              }}
            />
          ))}
          <div
            className="bgo"
            style={{
              opacity: titleHovered ? 0.3 : 0.8,
              transition: 'opacity 0.8s cubic-bezier(0.25, 1, 0.5, 1)',
            }}
          />
        </div>

        <div className="hs">
          <div
            className="hcont"
            key={currentSlide}
            onMouseEnter={() => setTitleHovered(true)}
            onMouseLeave={() => setTitleHovered(false)}
            style={{ cursor: 'pointer' }}
          >
            <div className={`he hbadge ${slideState}`}>
              <span
                className="bdot"
                style={{
                  background: currentSlideData.dot,
                  animation: 'pulseGlow 2s infinite',
                }}
              />
              <span>{data.target} · {currentSlideData.badge}</span>
            </div>

            <h1 className="ht htitle">
              <span className={`ht-line ht-line-1 ${slideState}`}>{currentSlideData.hLine1}</span>
              <span
                className={`ht-line ht-line-2 ${slideState}`}
                style={{ color: currentSlideData.hLine2Color }}
              >
                {currentSlideData.hLine2}
              </span>
            </h1>

            <p className={`hp hsub ${slideState}`}>
              {currentSlideData.s}
            </p>

            <div className={`hb hbtns ${slideState}`}>
              {renderHeroCta(currentSlideData, 'b1')}
              {renderHeroCta(currentSlideData, 'b2')}
            </div>
          </div>
        </div>

        <div className={`sui-arrows ${slideState}`}>
          <button type="button" className="slide-nav prev" onClick={goToPrevSlide} aria-label="Previous slide" data-testid="landing-hero-prev">‹</button>
          <button type="button" className="slide-nav next" onClick={goToNextSlide} aria-label="Next slide" data-testid="landing-hero-next">›</button>
        </div>

        <div className={`sui-bottom ${slideState}`}>
          <div className="spr">
            <div className="spb" style={{ width: `${progress}%` }} />
          </div>
          <div className="sdots">
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`sd ${index === currentSlide ? 'on' : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                data-testid={`landing-hero-dot-${index}`}
              />
            ))}
          </div>
        </div>
      </div>

      <section className="landing-section landing-glance-section">
        <div className="container landing-glance">
          <div className="landing-glance-logo" aria-hidden="true">
            <div className="landing-app-tile">
              <div className="landing-app-tile-icon">{HeroIcon && <HeroIcon size={48} />}</div>
              <div className="landing-app-tile-label">{data.name}</div>
              <div className="landing-app-tile-pill">{data.target}</div>
            </div>
          </div>
          <div className="landing-glance-text">
            <span className="landing-section-eyebrow">{data.target}</span>
            <h2 className="landing-section-title" style={{ marginBottom: '20px' }}>{data.name}</h2>
            <p className="landing-lede" style={{ maxWidth: 'none', marginBottom: '24px' }}>{data.lede}</p>
            <div className="landing-cross-links">
              <Link to={data.webEquivalent.to} className="landing-cross-link" data-testid="landing-web-link">
                <RiExternalLinkFill size={13} /> {data.webEquivalent.label}
              </Link>
              <Link to={data.adminLink.to} className="landing-cross-link" data-testid="landing-admin-link">
                <RiSettings3Fill size={13} /> {data.adminLink.label}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section landing-section-alt">
        <div className="container">
          <span className="landing-section-eyebrow">Capabilities</span>
          <h2 className="landing-section-title">Everything {data.target.toLowerCase().replace('for ', '')} actually need</h2>
          <div className="landing-features-grid">
            {data.features.map((f, i) => (
              <div key={i} className="landing-feature-card" data-testid={`landing-feature-${i}`}>
                <div className="landing-feature-num">{String(i + 1).padStart(2, '0')}</div>
                <h3 className="landing-feature-title">{f.title}</h3>
                <p className="landing-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="container">
          <span className="landing-section-eyebrow">How it works</span>
          <h2 className="landing-section-title">Four steps from sign-in to settlement</h2>
          <div className="landing-steps">
            {data.howItWorks.map((s, i) => (
              <div key={i} className="landing-step">
                <div className="landing-step-num">{s.step}</div>
                <h3 className="landing-step-title">{s.title}</h3>
                <p className="landing-step-body">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section landing-section-alt">
        <div className="container">
          <span className="landing-section-eyebrow">In the field</span>
          <h2 className="landing-section-title">What people say</h2>
          <div className="landing-testimonials">
            {data.testimonials.map((t, i) => (
              <blockquote key={i} className="landing-testimonial" data-testid={`landing-testimonial-${i}`}>
                <p>&ldquo;{t.quote}&rdquo;</p>
                <footer>
                  <strong>{t.author}</strong>
                  <span>{t.role}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="container">
          <span className="landing-section-eyebrow">FAQ</span>
          <h2 className="landing-section-title">Common questions</h2>
          <div className="landing-faq">
            {data.faq.map((f, i) => (
              <FaqItem key={i} q={f.q} a={f.a} defaultOpen={i === 0} />
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section landing-cta-section">
        <div className="container" style={{ textAlign: 'center' }}>
          <span className="landing-section-eyebrow">Get it</span>
          <h2 className="landing-section-title" style={{ margin: '0 auto 12px' }}>{data.heroSlides[0].hLine1} {data.heroSlides[0].hLine2}</h2>
          <p className="landing-pricing-line">{data.pricingLine}</p>
          <div className="landing-hero-ctas" style={{ justifyContent: 'center', marginTop: '24px' }}>
            <button
              type="button"
              className="store-cta landing-cta"
              onClick={() => setDownloadModalPlatform('ios')}
              data-testid="landing-close-appstore"
            >
              <div className="store-cta-icon"><RiAppleFill size={22} /></div>
              <div className="store-cta-text">
                <span className="store-cta-sub">Download on the</span>
                <span className="store-cta-label">App Store</span>
              </div>
            </button>
            <button
              type="button"
              className="store-cta landing-cta"
              onClick={() => setDownloadModalPlatform('android')}
              data-testid="landing-close-googleplay"
            >
              <div className="store-cta-icon"><RiDownloadFill size={22} /></div>
              <div className="store-cta-text">
                <span className="store-cta-sub">Get it on</span>
                <span className="store-cta-label">Google Play</span>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', background: '#060813' }}>
      <LandingNavbar view={view} setView={(v) => navigate(`?view=${v}`)} sessionUser={sessionUser} onLogout={onLogout} userCredits={userCredits} onOpenCreditReload={onOpenCreditReload} />
      <div style={{ flex: 1 }}>
        {pageContent}
      </div>
      {/* HiFiAudioPlayer rendered globally at root */}
      {isNativeAppOpen && (
        <div
          data-testid="native-player-backdrop"
          onClick={() => setIsNativeAppOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px',
            backdropFilter: 'blur(10px)',
            overflow: 'hidden',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '460px', width: '100%', maxHeight: 'calc(100dvh - 24px)', position: 'relative' }}
          >
            <TuneStreamNativeApp
              sessionUser={sessionUser}
              onClose={() => setIsNativeAppOpen(false)}
            />
          </div>
        </div>
      )}
      <AppDownloadModal
        isOpen={Boolean(downloadModalPlatform)}
        defaultPlatform={downloadModalPlatform || 'simulator'}
        onClose={() => setDownloadModalPlatform(null)}
        onLaunchSimulator={() => setIsNativeAppOpen(true)}
      />
      <AppComingSoonModal
        isOpen={waitlistModalOpen}
        onClose={() => setWaitlistModalOpen(false)}
        appName="TuneStream Mobile (iOS & Android)"
        initialPlatform="both"
      />
      <LandingFooter view={view} />
    </div>
  );
}

export function LandingNavbar({ view, setView, sessionUser, onLogout, userCredits = null, onOpenCreditReload = null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null); // 'discover' | 'suite' | 'apps' | 'support' | null
  const [scrolled, setScrolled] = useState(false);
  const navMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (navMenuRef.current && !navMenuRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const toggleDropdown = (key) => {
    setOpenMenu(prev => (prev === key ? null : key));
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner-container" ref={navMenuRef}>
        {/* Brand Logo & Utility Tagline */}
        <div className="nav-logo-container-role" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1px', padding: '6px 0' }}>
          <Link to="/" onClick={() => { setView('listen'); setOpenMenu(null); setMobileOpen(false); }} className="nav-logo-link">
            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
              <img
                src={tsLogo}
                alt="TuneStream Logo"
                className="logo-image-role logo-image"
                style={{ display: 'block' }}
              />
              <BetaBadge fontSize="9px" letterSpacing="1px" marginTop="-3px" />
            </div>
          </Link>
          <a
            href="https://tunemavens.com"
            style={{ fontSize: '12px', color: '#fff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', textAlign: 'center', marginTop: '-12px' }}
          >
            {"<< a tunemavens utility"}
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <RiCloseFill size={24} /> : <RiMenuFill size={24} />}
        </button>

        {/* Navigation Links tailored to Listener Journey */}
        <ul className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
          {!sessionUser ? (
            <>
              <li>
                <Link
                  to="?view=explore"
                  className={`nav-link ${view === 'explore' ? 'active' : ''}`}
                  onClick={() => { setView('explore'); setOpenMenu(null); setMobileOpen(false); }}
                >
                  Explore Music
                </Link>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="nav-link"
                  onClick={(e) => {
                    e.preventDefault();
                    setOpenMenu(null);
                    setMobileOpen(false);
                    if (view !== 'listen') {
                      navigate('/?view=listen');
                      setTimeout(() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }), 180);
                    } else {
                      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                >
                  How It Works
                </a>
              </li>
              <li>
                <Link
                  to="/register?persona=creator"
                  className="nav-link"
                  onClick={() => { setOpenMenu(null); setMobileOpen(false); }}
                >
                  For Artists
                </Link>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link
                  to="?view=listen"
                  className={`nav-link ${view === 'listen' ? 'active' : ''}`}
                  onClick={() => { setView('listen'); setOpenMenu(null); setMobileOpen(false); }}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="?view=explore"
                  className={`nav-link ${view === 'explore' ? 'active' : ''}`}
                  onClick={() => { setView('explore'); setOpenMenu(null); setMobileOpen(false); }}
                >
                  Explore
                </Link>
              </li>
              <li>
                <Link
                  to="?view=playlists"
                  className={`nav-link ${view === 'playlists' ? 'active' : ''}`}
                  onClick={() => { setView('playlists'); setOpenMenu(null); setMobileOpen(false); }}
                >
                  My Library
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  className={`nav-link ${view === 'plans' ? 'active' : ''}`}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  onClick={() => {
                    setOpenMenu(null);
                    setMobileOpen(false);
                    if (onOpenCreditReload) {
                      onOpenCreditReload();
                    } else {
                      setView('plans');
                    }
                  }}
                >
                  <RiCoinsFill size={15} color="#22d3ee" />
                  <span>Wallet{typeof userCredits === 'number' ? ` (${userCredits})` : ''}</span>
                </button>
              </li>
            </>
          )}

          {/* Mobile: Region Switcher + CTAs */}
          {mobileOpen && (
            <li style={{ padding: '8px 0', width: '100%' }}>
              <div style={{ marginBottom: '16px' }}>
                <RegionSwitcher />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>
                {sessionUser ? (
                  <>
                    <Link to="/dashboard" className="btn-primary" style={{ width: '100%', textAlign: 'center', display: 'block' }} onClick={() => setMobileOpen(false)}>Profile</Link>
                    <button type="button" onClick={() => { setMobileOpen(false); onLogout?.(); }} className="btn-secondary" style={{ width: '100%', cursor: 'pointer' }}>Log Out</button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="btn-secondary" style={{ width: '100%', textAlign: 'center', display: 'block' }} onClick={() => setMobileOpen(false)}>Sign In</Link>
                    <Link to="/register" className="btn-primary" style={{ width: '100%', textAlign: 'center', display: 'block' }} onClick={() => setMobileOpen(false)}>Join Free</Link>
                  </>
                )}
              </div>
            </li>
          )}
        </ul>

        {/* Desktop: Region Switcher + CTAs */}
        <div className="nav-desktop-actions-box">
          <div className="desktop-switcher">
            <RegionSwitcher />
          </div>
          <div className="nav-ctas">
            {sessionUser ? (
              <>
                <Link to="/dashboard" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  Profile
                </Link>
                <button onClick={onLogout} className="btn-secondary" style={{ cursor: 'pointer' }}>
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">Sign In</Link>
                <Link to="/register" className="btn-primary" style={{ background: '#10b981', color: '#06120e', fontWeight: 800 }}>Join Free</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export function LandingFooter({ view }) {
  return (
    <footer className="landing-footer">
      <div className="footer-inner-container">
        <div className="footer-grid">
          {/* Brand Column */}
          <div className="footer-brand">
            <div className="footer-logo">
              <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
                <img src={tsLogo} alt="TuneStream Footer Logo" className="footer-logo-image" style={{ height: '38px', width: 'auto', display: 'block', margin: '0 auto' }} />
                <BetaBadge fontSize="10px" letterSpacing="1.2px" marginTop="-3px" />
              </div>
            </div>
            <div className="footer-desc">
              Next-generation music streaming built on the shared Intermaven network.
            </div>
            <div className="footer-host-link" style={{ marginTop: '4px' }}>
              streams.tunemavens.com
            </div>
            <div className="footer-host-link" style={{ marginTop: '0px' }}>
              intermaven.io
            </div>
          </div>

          {/* Product links */}
          <div className="footer-col">
            <div style={{ display: 'inline-block', textAlign: 'left' }}>
              <h4>TuneStream</h4>
              <div className="footer-links">
                <Link to="?view=listen" className="footer-link">Listen Now</Link>
                <Link to="/stream" className="footer-link">Web Player</Link>
                <Link to="?view=plans" className="footer-link">Membership Plans</Link>
                <Link to="?view=apps" className="footer-link">Ecosystem Apps</Link>
                <Link to="?view=playlists" className="footer-link">Playlists &amp; Crates</Link>
              </div>
            </div>
          </div>

          {/* Company links */}
          <div className="footer-col">
            <div style={{ display: 'inline-block', textAlign: 'left' }}>
              <h4>Support &amp; Community</h4>
              <div className="footer-links">
                <a href="https://tunemavens.com" className="footer-link" target="_blank" rel="noreferrer">For Creators</a>
                <Link to="?view=explore" className="footer-link">Discover Artists</Link>
                <Link to="?view=help" className="footer-link">Knowledge Base &amp; Docs</Link>
                <Link to="?view=blog" className="footer-link">Music &amp; Sound Blog</Link>
                <Link to="?view=support" className="footer-link">Support Tickets Desk</Link>
              </div>
            </div>
          </div>

          {/* Follow Us links */}
          <div className="footer-col">
            <div style={{ display: 'inline-block', textAlign: 'left' }}>
              <h4>Follow us</h4>
              <div className="footer-social">
                <a className="sico instagram" href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </a>
                <a className="sico x" href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
                </a>
                <a className="sico linkedin" href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                </a>
                <a className="sico tiktok" href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.94-1.74-.22-.2-.43-.43-.64-.67-.07 3.26-.03 6.52-.05 9.77-.04 1.83-.56 3.73-1.88 5.02-1.5 1.54-3.83 2.19-5.94 1.86-2.52-.39-4.71-2.45-5.14-4.96-.58-3.08 1.21-6.38 4.23-7.21.94-.27 1.95-.31 2.91-.18V12.18c-1.28-.21-2.65-.05-3.79.62-1.89 1.12-2.73 3.52-2.12 5.62.58 2.09 2.74 3.59 4.9 3.32 1.76-.2 3.27-1.53 3.65-3.26.17-.75.14-1.53.15-2.3V4.08C13.06 2.76 12.89 1.38 12.525.02z"></path></svg>
                </a>
              </div>
              <div className="footer-copy">
                © 2026 TuneStream. A TuneMavens Utility.<br />Atlanta, USA
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="footer-bottom-links">
            <Link to="/privacy" className="fbl">Privacy Policy</Link>
            <Link to="/terms" className="fbl">Terms of Service</Link>
            <Link to="/cookies" className="fbl">Cookie Policy</Link>
            <Link to="/refund" className="fbl">Refund Policy</Link>
          </div>
          <a 
            href="https://intermaven.io" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="intermaven-badge"
          >
            powered by <span>intermaven</span>
            <span className="badge-dot"></span>
          </a>
        </div>
      </div>
    </footer>
  );
}
