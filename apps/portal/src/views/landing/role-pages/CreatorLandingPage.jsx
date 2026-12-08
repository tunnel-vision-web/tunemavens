import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { 
  RiMusic2Fill, 
  RiCoinsFill, 
  RiEqualizerFill, 
  RiGlobalFill, 
  RiShieldCheckFill, 
  RiSparklingFill, 
  RiArrowRightLine, 
  RiCheckFill, 
  RiCompass3Fill,
  RiDatabase2Fill,
  RiFolderDownloadFill,
  RiExternalLinkLine,
  RiCloseFill,
  RiCheckboxCircleFill
} from 'react-icons/ri'

import './RoleLandingShared.css'
import { useRegion } from '../../../RegionContext.jsx'
import { getServiceUrl } from '../../../components/PerfectForSidebar.jsx'
import creatorDashboardActualEn from '../../../assets/images/creator_dashboard_actual_en.png'
import creatorDashboardActualSw from '../../../assets/images/creator_dashboard_actual_sw.png'
import SEO from '../../../components/common/SEO.jsx'
import userProducerImg from '../../../assets/images/user_producer.png'
import appsMasteringImg from '../../../assets/images/apps_mastering.png'
import appsSyncImg from '../../../assets/images/apps_sync.png'
import createLogo from '../../../assets/logos/tunecreators-logo.png'

const FALLBACK_CREATOR_RATES = [
  {
    slug: 'creator-free',
    name: 'Spark / Free Starter',
    tier_badge: 'Free Forever',
    price_usd: 0.0,
    billing_period: 'free access',
    credits: 50,
    key_metric: 'Free during beta · 95% fan tips to artist',
    features: [
      'Free during beta — no credit charges for creators, labels, or musicians',
      'Lossless streaming playback & 60fps waveform player',
      'Direct fan tips (95% to artist, 5% platform fee)',
      'Automatic royalty splits (up to 3 collaborators)',
      'Your artist page on tunestream.co'
    ],
    is_popular: false,
    cta: 'Upload Your First Track'
  },
  {
    slug: 'starter-floor',
    name: 'Starter Floor',
    tier_badge: 'Accessible Floor',
    price_usd: 2.50,
    billing_period: 'one-time credit reload',
    credits: 250,
    key_metric: '90/10 Net Splits · 250 Credits ($2.50 / KSh 250)',
    features: [
      '250 non-expiring unified credits load ($2.50 / KSh 250)',
      'Single master track AI mastering and stem upload storage',
      'EPK builder web world setup and bio hosting',
      'Direct fan tipping and QR code stickers for live gigs'
    ],
    is_popular: false,
    cta: 'Get Starter Floor'
  },
  {
    slug: 'growth-pack',
    name: 'Growth Pack',
    tier_badge: 'Creator Essential',
    price_usd: 5.00,
    billing_period: 'one-time credit reload',
    credits: 500,
    key_metric: '90/10 Net Splits · 500 Credits ($5.00 / KSh 500)',
    features: [
      '500 non-expiring unified credits load ($5.00 / KSh 500)',
      'WhatsApp phone alerts enabled for placements and payments',
      'AI mastering (3 tracks) and sync brief submissions',
      'Intermaven Smart CRM fan lead capture (WhatsApp, SMS, Email)'
    ],
    is_popular: false,
    cta: 'Get Growth Pack'
  },
  {
    slug: 'pro-maven',
    name: 'Pro Maven Load',
    tier_badge: 'Most Popular',
    price_usd: 10.00,
    billing_period: 'one-time credit reload',
    credits: 1000,
    key_metric: '95/5 Net Splits · 1,000 Credits ($10.00 / KSh 1,000)',
    features: [
      '1,000 non-expiring unified credits load ($10.00 / KSh 1,000)',
      'Custom apex domain SSL mapping (yourname.com)',
      'Social AI Studio marketing generator with zero monthly fees',
      'Unlimited AI mastering and priority sync placement pitching',
      'Full Split Cascade collaborator ledgers and M-Pesa automated payouts'
    ],
    is_popular: true,
    cta: 'Get Pro Maven'
  },
  {
    slug: 'studio-master',
    name: 'Studio Master Pack',
    tier_badge: 'Full Independence',
    price_usd: 50.00,
    billing_period: 'one-time credit reload',
    credits: 5000,
    key_metric: '100% Splits · 5,000 Credits ($50.00 / KSh 5,000)',
    features: [
      '5,000 non-expiring unified credits load ($50.00 / KSh 5,000)',
      '100% royalty take — zero commission on downloads & merchandise',
      'TunePay portable event POS ticketing & instant QR gate validation',
      'Lossless multitrack stem downloads and escrow contract protection',
      'DJ Record Pool drop clearances and priority sync pitching'
    ],
    is_popular: false,
    cta: 'Get Studio Master'
  },
  {
    slug: 'label-team-starter',
    name: 'Label & Teams Starter',
    tier_badge: 'Label & Teams',
    price_usd: 75.00,
    billing_period: 'one-time credit reload',
    credits: 7500,
    key_metric: 'Multi-Seat Team · 7,500 Credits ($75.00 / KSh 7,500)',
    features: [
      '7,500 non-expiring unified credits load ($75.00 / KSh 7,500)',
      'Multi-seat team accounts included for management & A&R staff',
      'Multi-artist roster management and bulk catalog operations',
      'Direct mobile money bulk split payouts to producers and collaborators',
      'Dedicated sync licensing agent pitching directly to agency music supervisors'
    ],
    is_popular: false,
    cta: 'Get Label & Teams'
  }
];

export default function CreatorLandingPage({ switcher }) {
  const { formatPrice, language, country } = useRegion();
  const isSw = language === 'sw';
  const isWestern = ['US', 'GB', 'EU'].includes(country);
  const [previewModal, setPreviewModal] = useState(false);
  const accent = '#06b6d4';
  const syncMavensUrl = getServiceUrl('syncmavens');

  // ================= HERO Slide Carousel State =================
  const [currentSlide, setCurrentSlide] = useState(0);
  const isTransitioningRef = useRef(false);
  const [slideState, setSlideState] = useState('in');
  const [progress, setProgress] = useState(0);
  const [titleHovered, setTitleHovered] = useState(false);
  const progressRef = useRef(null);
  const timerRef = useRef(null);

  // Live Rates & Booking Modal State
  const [tierPackages, setTierPackages] = useState(FALLBACK_CREATOR_RATES);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState(null);
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(null);

  const [bookingForm, setBookingForm] = useState({
    organization_name: '',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    tier_slug: 'creator-pro',
    genres: 'Afrobeats / Amapiano / Electronic',
    target_region: 'East Africa & Global Diaspora',
    estimated_budget: '$29 one-time credit reload (300 Credits)',
    notes: ''
  });

  const SLIDE_DURATION = 12000; // 12s per slide
  const TRANSITION_OUT_MS = 240;

  useEffect(() => {
    fetch('/api/roles/creator/packages')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setTierPackages(data);
        }
      })
      .catch(err => {
        console.warn('Using fallback creator rates:', err);
      });
  }, []);

  const slides = [
    {
      badge: 'Automated Split Engine',
      dot: '#06b6d4',
      hLine1: 'You Make the Art.',
      hLine2: 'We Handle the Rest.',
      hLine2Color: '#06b6d4',
      s: 'Set collaborative shares between writers, producers, and vocalists once. Ingest statement CSVs and calculate cascading digital payouts automatically.',
      b1: 'Explore Creator Plans',
      b1link: '#creator-rates',
      b2: 'Explore Split Ledgers',
      b2link: '#split-ledgers',
      image: (language === 'sw' ? creatorDashboardActualSw : creatorDashboardActualEn)
    },
    {
      badge: 'Mother-CMS Web Worlds',
      dot: '#06b6d4',
      hLine1: 'Deploy Standalone EPKs.',
      hLine2: 'Zero Platform Lock-In.',
      hLine2Color: '#06b6d4',
      s: 'Launch an interactive portfolio on your custom subdomain (artist.tunemavens.com) with 60fps audio waveforms, stems downloads, and digital tickets.',
      b1: 'Build Your EPK World',
      b1link: '/register?role=creator',
      b2: 'View EPK Features',
      b2link: '#epk-worlds',
      image: userProducerImg
    },
    {
      badge: 'Cloud Studio Mastering',
      dot: '#06b6d4',
      hLine1: 'Studio Sound in Seconds.',
      hLine2: 'Engineered for Streaming.',
      hLine2Color: '#06b6d4',
      s: 'Master uncompressed WAV tracks with precision analog DSP targets (-14 LUFS) optimized for TuneStream, World Standards, and club sound systems.',
      b1: 'Master a Track Now',
      b1link: '/tools',
      b2: 'Mastering Specs',
      b2link: '#mastering',
      image: appsMasteringImg
    },
    {
      badge: 'Sync Licensing Opportunities',
      dot: '#06b6d4',
      hLine1: 'Get Placed in Film & TV.',
      hLine2: 'Pre-Cleared Global Sync.',
      hLine2Color: '#06b6d4',
      s: 'Our AI tags your tracks with moods, BPMs, and instrumentation, matching your music directly with Hollywood music supervisors on SyncMavens.',
      b1: 'Pitch Music to Sync',
      b1link: '/register?role=creator',
      b2: 'Review Sync Pipeline',
      b2link: '#sync-pipeline',
      image: appsSyncImg
    }
  ];

  const slideCount = slides.length;
  const currentSlideData = slides[currentSlide];

  const goToSlide = (index) => {
    if (index === currentSlide || isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    if (progressRef.current) cancelAnimationFrame(progressRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);

    setSlideState('out');
    setTimeout(() => {
      setCurrentSlide(index);
      setProgress(0);
      setSlideState('in');
      setTimeout(() => {
        isTransitioningRef.current = false;
      }, 400);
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
  }, [currentSlide, slideCount]);

  const scrollToRates = (e) => {
    if (e) e.preventDefault();
    const el = document.getElementById('creator-rates');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.pushState(null, '', '#creator-rates');
    }
  };

  const handleOpenBooking = (tier) => {
    setSelectedTier(tier);
    setBookingForm(prev => ({
      ...prev,
      tier_slug: tier.slug,
      estimated_budget: tier.price_usd === 0 
        ? 'Free Forever' 
        : `${formatPrice(tier.price_usd)} one-time credit reload (${tier.credits?.toLocaleString()} Credits)`
    }));
    setInquirySuccess(null);
    setModalOpen(true);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquirySubmitting(true);
    setInquirySuccess(null);

    try {
      const payload = {
        role: 'creator',
        organization_name: bookingForm.organization_name || bookingForm.contact_name,
        contact_name: bookingForm.contact_name,
        contact_email: bookingForm.contact_email,
        contact_phone: bookingForm.contact_phone || undefined,
        tier_slug: bookingForm.tier_slug,
        tier_name: selectedTier?.name,
        estimated_budget: bookingForm.estimated_budget,
        target_genre: bookingForm.genres,
        target_region: bookingForm.target_region,
        notes: bookingForm.notes
      };

      const res = await fetch('/api/roles/creator/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setInquirySuccess({
          ref: data.reference_code,
          msg: data.message
        });
      } else {
        alert(data.detail || 'Unable to submit reservation. Please try again.');
      }
    } catch (err) {
      alert('Network error. Please verify your connection.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  return (
    <div className="role-page-wrapper" style={{ '--role-accent': accent }}>
      <SEO 
        title="TuneCreators — Music Operations, AI Mastering & Global Splits"
        description="Catalog ingestion, MasterLab AI mastering, DDEX distribution, and programmatic Split Cascade ledgers for independent music creators."
        favicon="/favicons/tunecreators.png"
      />
      {/* ================= 1. Interactive HERO Slide Carousel ================= */}
      <section 
        className="hw role-hero-wrapper"
        aria-label="Creators & Artists Hero Carousel"
      >
        <div className="bgs">
          {slides.map((s, index) => (
            <div 
              key={index}
              className={`bg ${index === currentSlide ? 'on' : ''}`}
              style={{
                backgroundImage: `url(${s.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: currentSlide === index 
                  ? (titleHovered ? 'brightness(1.55) blur(0px)' : 'brightness(1.4) blur(1px)')
                  : 'none',
                transform: currentSlide === index && titleHovered ? 'scale(1.03)' : 'scale(1)',
                transition: 'filter 0.8s cubic-bezier(0.25, 1, 0.5, 1), transform 0.8s cubic-bezier(0.25, 1, 0.5, 1), opacity 1.2s ease'
              }}
            />
          ))}
          <div 
            className="bgo"
            style={{
              opacity: titleHovered ? 0.4 : 0.82,
              transition: 'opacity 0.8s cubic-bezier(0.25, 1, 0.5, 1)'
            }}
          />
        </div>

        <div className="hs role-hero-stage">
          <div 
            className="hcont"
            key={currentSlide}
            onMouseEnter={() => setTitleHovered(true)}
            onMouseLeave={() => setTitleHovered(false)}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
              <img 
                src={createLogo} 
                alt="TuneCreators Logo" 
                style={{ height: '34px', width: 'auto', display: 'block', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))' }} 
              />
            </div>

            <div className="role-breadcrumb" style={{ justifyContent: 'center', marginBottom: '14px' }}>
              <Link to="/">Home</Link> <span>/</span> <Link to="/for">Made For</Link> <span>/</span> <span>Creators &amp; Artists</span>
            </div>

            <div className="he hbadge in">
              <span 
                className="bdot" 
                style={{ 
                  background: currentSlideData.dot,
                  animation: 'pulseGlow 2s infinite'
                }} 
              />
              <span>{currentSlideData.badge}</span>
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
              {currentSlideData.b1link.startsWith('#') ? (
                <a 
                  href={currentSlideData.b1link} 
                  className="hbp"
                  style={{ background: currentSlideData.dot }}
                  onClick={scrollToRates}
                >
                  {currentSlideData.b1} <RiArrowRightLine size={15} style={{ marginLeft: '6px' }} />
                </a>
              ) : (
                <Link 
                  to={currentSlideData.b1link} 
                  className="hbp"
                  style={{ background: currentSlideData.dot }}
                >
                  {currentSlideData.b1} <RiArrowRightLine size={15} style={{ marginLeft: '6px' }} />
                </Link>
              )}

              {currentSlideData.b2link.startsWith('#') ? (
                <a 
                  href={currentSlideData.b2link} 
                  className="hbg"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.querySelector(currentSlideData.b2link);
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      window.history.pushState(null, '', currentSlideData.b2link);
                    }
                  }}
                >
                  {currentSlideData.b2}
                </a>
              ) : (
                <Link to={currentSlideData.b2link} className="hbg">
                  {currentSlideData.b2}
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className={`sui-arrows ${slideState}`}>
          <button 
            type="button" 
            className="slide-nav prev" 
            onClick={goToPrevSlide} 
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button 
            type="button" 
            className="slide-nav next" 
            onClick={goToNextSlide} 
            aria-label="Next slide"
          >
            ›
          </button>
        </div>

        <div className={`sui-bottom ${slideState}`}>
          <div className="spr">
            <div 
              className="spb" 
              style={{ 
                width: `${progress}%`,
                background: currentSlideData.dot,
                boxShadow: `0 0 10px ${currentSlideData.dot}`
              }} 
            />
          </div>
          <div className="sdots">
            {slides.map((s, index) => (
              <button
                key={index}
                type="button"
                className={`sd ${index === currentSlide ? 'on' : ''}`}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); goToSlide(index); }}
                aria-label={`Go to slide ${index + 1}`}
                style={{
                  background: index === currentSlide ? s.dot : undefined,
                  boxShadow: index === currentSlide ? `0 0 8px ${s.dot}` : undefined
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {switcher}

      {/* ================= 2. Main Content ================= */}
      <div className="role-container">
        <section className="role-stats-ribbon" style={{ marginTop: '40px' }}>
          <div className="role-stat-item">
            <span className="role-stat-value">0%</span>
            <span className="role-stat-label">Automatic Royalty Splits</span>
          </div>
          <div className="role-stat-item">
            <span className="role-stat-value">95%</span>
            <span className="role-stat-label">Fan Tips to Artist (5% Fee)</span>
          </div>
          <div className="role-stat-item">
            <span className="role-stat-value">Instant</span>
            <span className="role-stat-label">{isWestern ? 'Card & Bank Fan Tipping' : 'M-Pesa Direct Fan Tipping'}</span>
          </div>
          <div className="role-stat-item">
            <span className="role-stat-value">Coming Next</span>
            <span className="role-stat-label">TV, Film &amp; Ad Sync Licensing</span>
          </div>
        </section>

        {/* 3. Core Feature Pillars Grid */}
        <section id="split-ledgers" style={{ scrollMarginTop: '100px' }}>
          <div className="role-section-header">
            <span className="role-section-eyebrow">The Creator Operating System</span>
            <h3 className="role-section-title">Everything You Need to Own Your Music Career</h3>
            <p className="role-section-desc">
              From automated split ledgers to standalone EPK web worlds, monetize your discography without middleman lock-in.
            </p>
          </div>

          <div className="role-pillars-grid">
            <div className="role-pillar-card">
              <div className="role-pillar-icon"><RiCoinsFill size={24} /></div>
              <h4 className="role-pillar-title">Automatic Royalty Splits</h4>
              <p className="role-pillar-desc">
                Define master and publishing splits for producers, co-writers, and vocalists. Our automated engine enforces agreements on all downstream stream and sales income.
              </p>
            </div>

            <div className="role-pillar-card" id="epk-worlds" style={{ scrollMarginTop: '100px' }}>
              <div className="role-pillar-icon"><RiGlobalFill size={24} /></div>
              <h4 className="role-pillar-title">Your Artist Page</h4>
              <p className="role-pillar-desc">
                {isWestern
                  ? 'Launch your public artist page on TuneStream with audio streaming, digital stem packs, dynamic tour dates, and direct fan support.'
                  : 'Launch your public artist page on TuneStream with audio streaming, digital stem packs, dynamic tour dates, and instant M-Pesa ticketing.'}
              </p>
            </div>

            <div className="role-pillar-card" id="mastering" style={{ scrollMarginTop: '100px' }}>
              <div className="role-pillar-icon"><RiEqualizerFill size={24} /></div>
              <h4 className="role-pillar-title">One-Click Mastering</h4>
              <p className="role-pillar-desc">
                Polish your tracks for streaming loudness standards automatically. Render streaming-ready masters in seconds with instant A/B waveform previews.
              </p>
            </div>

            <div className="role-pillar-card" id="sync-pipeline" style={{ scrollMarginTop: '100px' }}>
              <div className="role-pillar-icon"><RiMusic2Fill size={24} /></div>
              <h4 className="role-pillar-title">Get Considered for TV, Film &amp; Ads (Coming Later)</h4>
              <p className="role-pillar-desc">
                Tag your tracks with moods, BPMs, and instrumentation so music supervisors can discover and license your catalog when sync matching launches.
              </p>
              <a href={syncMavensUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--role-accent)', fontSize: '12.5px', marginTop: '12px', fontWeight: 700, textDecoration: 'none' }}>
                Launch SyncMavens Platform <RiExternalLinkLine size={13} />
              </a>
            </div>

            <div className="role-pillar-card">
              <div className="role-pillar-icon"><RiDatabase2Fill size={24} /></div>
              <h4 className="role-pillar-title">Upload Your Music</h4>
              <p className="role-pillar-desc">
                Upload lossless WAV or MP3 tracks, cover art, and multi-track stems in minutes so your music is live on TuneStream right away.
              </p>
            </div>

            <div className="role-pillar-card">
              <div className="role-pillar-icon"><RiShieldCheckFill size={24} /></div>
              <h4 className="role-pillar-title">{isWestern ? 'Fans Tip You by Card & Apple Pay' : 'Fans Tip You Through M-Pesa'}</h4>
              <p className="role-pillar-desc">
                {isWestern
                  ? 'Fans tip directly via cards, Apple Pay, and digital wallets. 95% of every tip goes straight to your balance (5% platform fee).'
                  : 'Fans tip directly via M-Pesa mobile money and cards. 95% of every tip goes straight to your balance (5% platform fee).'}
              </p>
            </div>
          </div>
        </section>

        {/* 4. Showcase Section */}
        <section className="role-showcase-panel">
          <div className="role-showcase-content">
            <span className="role-section-eyebrow">Studio In Action</span>
            <h3>Creator Analytics &amp; Live Catalog Console</h3>
            <p>
              Inspect live performance metrics, balance payouts, active sync matches, and incoming CRM fan inquiries in real-time under a unified dark dashboard.
            </p>
            <ul className="role-showcase-checklist">
              <li><RiCheckFill size={18} /> Real-time split balance and withdrawal ledgers</li>
              <li><RiCheckFill size={18} /> Inline audio preview with 60fps continuous scrubber</li>
              <li><RiCheckFill size={18} /> Live EPK data preselection with 0% data loss across reloads</li>
              <li><RiCheckFill size={18} /> Multi-network social URL validation (World Standards, Apple, TikTok, YouTube)</li>
            </ul>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginTop: '20px' }}>
              <Link to="/register?role=creator" className="role-btn-primary">
                Launch Your Creator Console <RiArrowRightLine size={14} />
              </Link>
              <a href="#creator-rates" className="role-btn-secondary" onClick={scrollToRates}>
                Review Creator Pricing Tiers
              </a>
            </div>
          </div>
          <div className="role-showcase-image-wrap" style={{ cursor: 'pointer' }} onClick={() => setPreviewModal(true)}>
            <img 
              src={isSw ? creatorDashboardActualSw : creatorDashboardActualEn} 
              alt="Actual TuneMavens Creator Dashboard Console" 
              style={{ borderRadius: '6px', border: '1px solid rgba(0, 240, 255, 0.4)', boxShadow: '0 16px 40px rgba(0,0,0,0.7)', width: '100%', height: 'auto' }}
            />
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#00f0ff', fontWeight: 600, textAlign: 'center' }}>
              Click to view high-resolution interactive dashboard preview ({isSw ? 'Kiswahili' : 'English'})
            </div>
          </div>
        </section>

        {/* 5. 3-Step Guided Workflow Path */}
        <section style={{ marginBottom: '64px' }}>
          <div className="role-section-header">
            <span className="role-section-eyebrow">Your Path Forward</span>
            <h3 className="role-section-title">How Creators Launch in 3 Simple Steps</h3>
            <p className="role-section-desc">From initial sign-up to monetized catalog and sync-ready live world.</p>
          </div>

          <div className="role-workflow-grid">
            <div className="role-workflow-step">
              <div className="role-workflow-icon"><RiDatabase2Fill size={24} /></div>
              <span className="role-step-number">01</span>
              <span className="role-step-badge">Step 1 · Upload</span>
              <h4 className="role-step-title">Upload a Track</h4>
              <p className="role-step-desc">
                Upload your WAV or MP3 audio file and optional cover art in under two minutes—no admin approval needed to go live.
              </p>
            </div>

            <div className="role-workflow-step">
              <div className="role-workflow-icon"><RiCoinsFill size={24} /></div>
              <span className="role-step-number">02</span>
              <span className="role-step-badge">Step 2 · Splits</span>
              <h4 className="role-step-title">Set Your Price &amp; Who Shares In It</h4>
              <p className="role-step-desc">
                Set your track price and automatic royalty splits for producers, writers, and collaborators when you add them.
              </p>
            </div>

            <div className="role-workflow-step">
              <div className="role-workflow-icon"><RiGlobalFill size={24} /></div>
              <span className="role-step-number">03</span>
              <span className="role-step-badge">Step 3 · Earn</span>
              <h4 className="role-step-title">{isWestern ? 'Get Paid Straight to Your Bank or Card' : 'Get Paid Straight to M-Pesa'}</h4>
              <p className="role-step-desc">
                {isWestern
                  ? 'Share your artist page on TuneStream, accept fan tips (95% to you, 5% platform fee), and withdraw directly to your bank or card.'
                  : 'Share your artist page on TuneStream, accept M-Pesa fan tips (95% to you, 5% platform fee), and withdraw straight to M-Pesa.'}
              </p>
            </div>
          </div>
        </section>

        {/* ================= 6. COMMERCIAL CREATOR TIERS & PLANS ================= */}
        <section id="creator-rates" style={{ scrollMarginTop: '100px', marginBottom: '72px' }}>
          <div className="role-section-header">
            <span className="role-section-eyebrow">Transparent Creator Plans</span>
            <h3 className="role-section-title">Commercial Creator Tiers &amp; Growth Plans</h3>
            <p className="role-section-desc">
              Whether you're releasing your first bedroom indie single or scaling an international concert tour. Predictable pricing with zero hidden fees and unified TM credits.
            </p>
          </div>

          {/* Public Beta Creator Pricing Notice Badge */}
          <div
            className="beta-pricing-notice-badge"
            data-testid="beta-pricing-notice-badge"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.12) 0%, rgba(168, 85, 247, 0.12) 100%)',
              border: '1px solid rgba(0, 240, 255, 0.4)',
              borderLeft: '5px solid #00f0ff',
              borderRadius: '3px',
              padding: '18px 22px',
              marginBottom: '32px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              boxShadow: '0 8px 32px rgba(0, 240, 255, 0.08)'
            }}
          >
            <div style={{
              background: '#00f0ff',
              color: '#0b0f19',
              fontWeight: 900,
              fontSize: '11px',
              letterSpacing: '1.2px',
              padding: '6px 12px',
              borderRadius: '3px',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}>
              Public Beta Notice
            </div>
            <div style={{ flex: 1, fontSize: '13px', lineHeight: 1.5, color: '#f1f5f9' }}>
              <strong style={{ color: '#00f0ff' }}>Free During Public Beta (No Credit Charges): </strong>
              During the public beta period, creators, labels, and musicians are not charged credits—uploading tracks, setting splits, and launching your artist page are 100% free.
              <span style={{ display: 'block', marginTop: '4px', color: '#94a3b8', fontSize: '12px' }}>
                Fan tips carry a flat <strong style={{ color: '#fff' }}>5% platform fee</strong> (95% goes to the artist). Keep 100% ownership of your masters.
              </span>
            </div>
          </div>

          <div className="role-rates-grid">
            {tierPackages.map((rate) => (
              <div 
                key={rate.slug} 
                className={`role-rate-card ${rate.is_popular ? 'featured' : ''}`}
              >
                {rate.is_popular && (
                  <span className="role-featured-tag">
                    Most Popular
                  </span>
                )}

                <span className="role-rate-badge">{rate.tier_badge || 'Creator Plan'}</span>
                <h4 className="role-rate-title">{rate.name}</h4>

                <div className="role-rate-price-box">
                  <span className="role-rate-price">
                    {rate.price_usd === 0 ? '$0 / Free' : formatPrice(rate.price_usd)}
                  </span>
                  <span className="role-rate-period">{rate.price_usd === 0 ? 'free access' : 'one-time credit reload'}</span>
                </div>

                <div className="role-rate-submeta">
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                    {rate.credits > 0 ? `${rate.credits?.toLocaleString()} Non-Expiring TM Credits` : 'Ad-Supported Hosting'}
                  </span>
                  <span style={{ color: '#64748b' }}>·</span>
                  <span style={{ color: accent, fontWeight: 600 }}>
                    {rate.key_metric || 'Indie Retainer'}
                  </span>
                </div>

                <div className="role-rate-reach">
                  <strong style={{ color: '#fff' }}>{rate.key_metric}</strong>
                </div>

                <ul className="role-rate-features">
                  {(rate.features || []).map((feature, i) => (
                    <li key={i} className="role-rate-feature-item">
                      <RiCheckFill size={16} color={accent} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/register?role=creator"
                  className="role-btn-primary"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    marginTop: 'auto',
                    textDecoration: 'none'
                  }}
                >
                  {rate.price_usd === 0 ? 'Upload Your First Track' : 'Join Free During Beta'} <RiArrowRightLine size={14} style={{ marginLeft: '4px' }} />
                </Link>
              </div>
            ))}
          </div>

          {/* Technical Specs & Compliance Panel */}
          <div className="role-specs-panel">
            <h4 className="role-specs-title">
              <RiShieldCheckFill size={20} color={accent} /> Creator Independence &amp; Direct Royalty Settlement Guarantees
            </h4>
            <div className="role-specs-grid">
              <div className="role-spec-box">
                <span className="role-spec-label">Audio Fidelity</span>
                <div className="role-spec-value">
                  Uncapped 24-bit/96kHz lossless WAV master ingestion with automated stem separation (drums, bass, melodies, vocals).
                </div>
              </div>

              <div className="role-spec-box">
                <span className="role-spec-label">Split Cascade Automation</span>
                <div className="role-spec-value">
                  Multi-tier cascading payout waterfall: producer advances recoup first before secondary writer splits disburse automatically.
                </div>
              </div>

              <div className="role-spec-box">
                <span className="role-spec-label">Direct Fan Tipping</span>
                <div className="role-spec-value">
                  {isWestern
                    ? 'Integrated card, Apple/Google Pay, and wallet tipping. 95% of every fan tip goes to you (5% platform fee).'
                    : 'Integrated M-Pesa STK push, mobile wallets, and Apple/Google Pay. 95% of every fan tip goes to you (5% platform fee).'}
                </div>
              </div>

              <div className="role-spec-box">
                <span className="role-spec-label">Contract Protection</span>
                <div className="role-spec-value">
                  Tamper-evident Publishing Election and Distribution Election digital agreements backed by SHA-256 integrity hashes.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Conversion CTA Banner */}
        <section className="role-conversion-banner">
          <h3>Ready to Share Your Music and Get Paid?</h3>
          <p>
            Upload your first track in two minutes, get your live artist page on TuneStream, and keep 95% of every fan tip—free during beta.
          </p>
          <div className="role-conversion-actions">
            <Link to="/register?role=creator" className="role-btn-primary">
              Upload Your First Track <RiArrowRightLine size={15} />
            </Link>
            <a href="#creator-rates" className="role-btn-secondary" onClick={scrollToRates}>
              See Beta Pricing Details
            </a>
          </div>
          <span className="role-trust-note">
            Free during beta for creators, labels &amp; musicians · Keep ownership of your masters · No credit card required
          </span>
        </section>
      </div>

      {/* ================= 8. CREATOR PLAN BOOKING & ONBOARDING MODAL ================= */}
      {modalOpen && (
        <div 
          className="auth-modal-overlay-wrapper" 
          onClick={(e) => { if (e.target.className === 'auth-modal-overlay-wrapper') setModalOpen(false); }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(3,7,18,0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <div 
            className="auth-modal-card glass-panel" 
            style={{ 
              maxWidth: '560px', 
              width: '100%', 
              padding: '32px', 
              borderRadius: '8px', 
              border: `1px solid ${accent}`,
              position: 'relative',
              maxHeight: '92vh',
              overflowY: 'auto'
            }}
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setModalOpen(false)} 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
              <RiCloseFill size={22} />
            </button>

            {inquirySuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <RiCheckboxCircleFill size={56} color="#22c55e" style={{ margin: '0 auto 16px', display: 'block' }} />
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', margin: '0 0 10px', fontFamily: 'Sansation, sans-serif' }}>
                  Creator Plan Reservation Confirmed
                </h3>
                <div style={{
                  background: 'rgba(34, 197, 94, 0.1)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  padding: '14px',
                  borderRadius: '4px',
                  marginBottom: '20px'
                }}>
                  <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Tracking Reference Code
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#22c55e', fontFamily: 'Space Grotesk, sans-serif', marginTop: '4px' }}>
                    {inquirySuccess.ref}
                  </div>
                </div>
                <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '24px' }}>
                  {inquirySuccess.msg} Your creator plan has been logged and routed to Intermaven Smart CRM.
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <button 
                    onClick={() => setModalOpen(false)} 
                    className="role-btn-primary"
                  >
                    Done
                  </button>
                  <Link 
                    to="/register?role=creator" 
                    className="role-btn-secondary"
                    onClick={() => setModalOpen(false)}
                  >
                    Create Creator Account
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div style={{ textAlign: 'left', marginBottom: '20px' }}>
                  <span style={{ fontSize: '11px', color: accent, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Creator Plan Selection
                  </span>
                  <h3 style={{ fontSize: '22px', fontWeight: 800, color: '#fff', margin: '4px 0 6px', fontFamily: 'Sansation, sans-serif' }}>
                    {selectedTier?.name || 'Creator Plan'}
                  </h3>
                  <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
                    Lock in your creator rate and launch your EPK web world, split ledgers, and sync matching.
                  </p>
                </div>

                <form onSubmit={handleInquirySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px', fontWeight: 600 }}>Artist / Stage Name *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. DJ Maphorisa"
                        value={bookingForm.organization_name}
                        onChange={e => setBookingForm({ ...bookingForm, organization_name: e.target.value })}
                        style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px', fontWeight: 600 }}>Full Legal Name *</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. Themba Sekowe"
                        value={bookingForm.contact_name}
                        onChange={e => setBookingForm({ ...bookingForm, contact_name: e.target.value })}
                        style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px', fontWeight: 600 }}>Email Address *</label>
                      <input 
                        type="email" 
                        required
                        placeholder="artist@tunemavens.com"
                        value={bookingForm.contact_email}
                        onChange={e => setBookingForm({ ...bookingForm, contact_email: e.target.value })}
                        style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px', fontWeight: 600 }}>Phone / WhatsApp (for M-Pesa)</label>
                      <input 
                        type="text" 
                        placeholder="+254 700 000000"
                        value={bookingForm.contact_phone}
                        onChange={e => setBookingForm({ ...bookingForm, contact_phone: e.target.value })}
                        style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px', fontWeight: 600 }}>Selected Tier</label>
                      <select
                        value={bookingForm.tier_slug}
                        onChange={e => {
                          const slug = e.target.value;
                          const found = tierPackages.find(r => r.slug === slug);
                          setBookingForm({
                            ...bookingForm,
                            tier_slug: slug,
                            estimated_budget: found ? (found.price_usd === 0 ? 'Free Forever' : `${formatPrice(found.price_usd)} one-time credit reload (${found.credits?.toLocaleString()} Credits)`) : `${formatPrice(2.50)} one-time credit reload`
                          });
                        }}
                        style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '3px', color: '#fff' }}
                      >
                        <option value="creator-free">Spark / Indie — $0 / Free · 50 Free Signup Credits</option>
                        <option value="starter-floor">Starter Floor — {formatPrice(2.50)} (250 Credits / KSh 250)</option>
                        <option value="growth-pack">Growth Pack — {formatPrice(5.00)} (500 Credits / KSh 500)</option>
                        <option value="pro-maven">Pro Maven Load — {formatPrice(10.00)} (1,000 Credits / KSh 1,000)</option>
                        <option value="studio-master">Studio Master Pack — {formatPrice(50.00)} (5,000 Credits / KSh 5,000)</option>
                        <option value="label-team-starter">Label &amp; Teams Starter — {formatPrice(75.00)} (7,500 Credits / KSh 7,500)</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px', fontWeight: 600 }}>Primary Musical Genres</label>
                      <input 
                        type="text" 
                        value={bookingForm.genres}
                        onChange={e => setBookingForm({ ...bookingForm, genres: e.target.value })}
                        style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '4px', color: '#fff', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '4px', fontWeight: 600 }}>Target Scene / Release Objectives</label>
                    <textarea 
                      rows={2}
                      placeholder="e.g. Launching a 5-track EP next month, need custom subdomain and sync pitch tags..."
                      value={bookingForm.notes}
                      onChange={e => setBookingForm({ ...bookingForm, notes: e.target.value })}
                      style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '4px', color: '#fff', boxSizing: 'border-box', resize: 'vertical' }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={inquirySubmitting}
                    className="role-btn-primary"
                    style={{
                      width: '100%',
                      padding: '14px',
                      justifyContent: 'center',
                      marginTop: '6px'
                    }}
                  >
                    {inquirySubmitting ? 'Registering Creator Plan…' : 'Lock In Creator Tier & Launch Workspace'}
                  </button>

                  <p style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', margin: '4px 0 0' }}>
                    Non-binding reservation · 50 bonus credits on registration · Direct creator payout setup
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      )}
      {/* High-Resolution Screenshot Modal */}
      {previewModal && (
        <div className="preview-modal-backdrop" onClick={() => setPreviewModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ maxWidth: '95vw', maxHeight: '95vh', overflow: 'auto', position: 'relative', background: '#090d1f', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '3px', padding: '20px' }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setPreviewModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px', borderRadius: '3px', cursor: 'pointer' }}>
              <RiCloseFill size={20} />
            </button>
            <h3 style={{ color: '#fff', fontSize: '18px', margin: '0 0 14px 0' }}>TuneCreators Studio Console · Actual System Interface</h3>
            <img src={isSw ? creatorDashboardActualSw : creatorDashboardActualEn} alt="Actual System Screenshot" style={{ width: '100%', height: 'auto', borderRadius: '3px' }} />
          </div>
        </div>
      )}
    </div>
  );
}