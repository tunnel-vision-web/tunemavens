import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  RiStackFill,
  RiCpuFill,
  RiGlobalFill,
  RiExternalLinkLine,
  RiArrowRightLine,
  RiCheckFill,
  RiCalendarEventFill,
  RiMapPin2Fill,
  RiTicket2Fill,
  RiUserVoiceFill,
  RiMicFill,
  RiStarFill,
} from 'react-icons/ri'
import { useRegion } from '../../RegionContext.jsx'
import { AUTHORITATIVE_EVENTS } from '../../data/authoritativeEvents.js'
import { BASE, normalizeMediaUrl } from '../../lib/api.js'

// Local assets
import heroMusic1Img from '../../assets/images/hero_music_1.png'
import heroMusic2Img from '../../assets/images/hero_music_2.png'
import heroMusic3Img from '../../assets/images/hero_music_3.png'
import heroMusic4Img from '../../assets/images/hero_music_4.png'
import heroMusic1WesternImg from '../../assets/images/hero_music_1_western.png'
import heroMusic2WesternImg from '../../assets/images/hero_music_2_western.png'
import heroMusic3WesternImg from '../../assets/images/hero_music_3_western.png'
import distributeHeroImg from '../../assets/images/distribute_hero.png'
import listenHeroImg from '../../assets/images/listen_hero.png'

import consumerAppImg from '../../assets/images/consumer_app.png'
import consumerAppWesternImg from '../../assets/images/consumer_app_western.png'
import userProducerImg from '../../assets/images/user_producer.png'
import userProducerAfricanImg from '../../assets/images/user_producer_african.png'
import userProducerWesternImg from '../../assets/images/user_producer_western.png'
import userManagerImg from '../../assets/images/user_manager.png'
import appsSyncImg from '../../assets/images/apps_sync.png'
import creatorDashboardActualSw from '../../assets/images/creator_dashboard_actual_sw.png'
import creatorDashboardActualEn from '../../assets/images/creator_dashboard_actual_en.png'

import { PerfectForSidebar, getServiceUrl } from '../../components/PerfectForSidebar.jsx'
import HomeFeatureCarousel from '../../components/demos/HomeFeatureCarousel.jsx'
import UserPersonaCarousel from '../../components/demos/UserPersonaCarousel.jsx'
import SEO from '../../components/common/SEO.jsx'

export default function HomeView({ sessionUser }) {
  const tuneStreamUrl = getServiceUrl('tunestream');
  const syncMavensUrl = getServiceUrl('syncmavens');
  const [titleHovered, setTitleHovered] = useState(false);
  const { country, currencyInfo } = useRegion();
  const isEventPast = (ev) => {
    if (!ev) return true;
    if (ev.is_past || ev.status === 'past') return true;
    const d = String(ev.date_iso || '').trim().slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
      return d < new Date().toISOString().slice(0, 10);
    }
    return false;
  };
  const [featuredEvent, setFeaturedEvent] = useState(() => {
    const first = AUTHORITATIVE_EVENTS?.find((e) => !isEventPast(e));
    return first || null;
  });

  useEffect(() => {
    let active = true;
    const loadFeatured = () => {
      fetch(`${BASE}/api/events/featured`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!active) return;
          const ev = d?.featured_event;
          setFeaturedEvent(ev && !isEventPast(ev) ? ev : null);
        })
        .catch(() => {});
    };
    loadFeatured();
    const onUpdated = (ev) => {
      const updated = ev?.detail;
      if (updated?.is_featured && !isEventPast(updated)) {
        setFeaturedEvent(updated);
      } else {
        loadFeatured();
      }
    };
    window.addEventListener('tunemavens:event-updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('tunemavens:event-updated', onUpdated);
    };
  }, []);

  const formatEventPrice = (usdVal) => {
    if (!usdVal && usdVal !== 0) return '';
    if (!currencyInfo) return `$${usdVal}`;
    const rate = currencyInfo.rate || 1;
    const symbol = currencyInfo.symbol || '$';
    return `${symbol} ${Math.round(usdVal * rate).toLocaleString()}`;
  };

  const renderTalentLinks = (rawNames, fallbackRole, color, evt) => {
    const parts = String(rawNames || '').split(/\s*(?:,|&)\s*/).map(s => s.trim()).filter(Boolean);
    if (!parts.length) return null;
    const epkLinks = Array.isArray(evt?.epk_links) ? evt.epk_links : [];
    return parts.map((name, idx) => {
      const matched = epkLinks.find(x => String(x?.name || '').trim().toLowerCase() === name.toLowerCase());
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'artist';
      const url = (matched?.epk_url || `/epk/${slug}`).replace(/^#/, '');
      return (
        <React.Fragment key={`${name}-${idx}`}>
          {idx > 0 && <span style={{ color: '#64748b' }}> &amp; </span>}
          <Link
            to={url}
            title={`View ${name} EPK (${matched?.role || fallbackRole})`}
            style={{ color, fontWeight: 700, fontSize: '14.5px', textDecoration: 'underline', textDecorationColor: `${color}66`, textUnderlineOffset: '3px' }}
          >
            {name}
          </Link>
        </React.Fragment>
      );
    });
  };

  const scrollToHowYouEarn = (e) => {
    if (e) e.preventDefault();
    const el = document.getElementById('how-you-earn');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resolveLink = (link) => {
    if (sessionUser && (link === '/register' || link.startsWith('/register?') || link === '/login' || link === '/apps')) {
      return '/dashboard';
    }
    return link;
  };

  const isWestern = ['US', 'GB', 'EU'].includes(country);
  const heroBg = `url(${isWestern ? heroMusic1WesternImg : heroMusic1Img})`;
  const heroHeadline2 = isWestern
    ? 'Get paid straight to your bank\u00A0or\u00A0card.'
    : 'Get paid straight to\u00A0M-Pesa.';
  const tipExample = isWestern
    ? 'Example: A $10 fan tip arrives in your payout balance as $9.50 (after the 5% platform fee).'
    : 'Example: A KSh 100 fan tip arrives in your M-Pesa balance as KSh 95 (after the 5% platform fee).';

  const homeSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "TuneMavens",
    "url": window.location.origin,
    "description": "Upload your music, share your artist page on TuneStream, and keep 95% of every fan tip. Free during beta."
  };

  return (
    <>
      <SEO 
        title="Upload Your Music & Get Paid" 
        description="Upload your music, get your live artist page on TuneStream, and keep 95% of every fan tip. Free during beta."
        schema={homeSchema}
      />
      <div className="hw">
        <div className="bgs">
          <div
            className="bg on"
            style={{
              backgroundImage: heroBg,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: titleHovered ? 'brightness(1.05) blur(0px)' : 'brightness(0.72) blur(1px)',
              transform: titleHovered ? 'scale(1.03)' : 'scale(1)',
              transition: 'filter 0.6s ease, transform 0.6s ease'
            }}
          />
          <div
            className="bgo"
            style={{
              opacity: titleHovered ? 0.35 : 0.78,
              transition: 'opacity 0.6s ease'
            }}
          />
        </div>

        <div className="hs">
          <div
            className="hcont"
            onMouseEnter={() => setTitleHovered(true)}
            onMouseLeave={() => setTitleHovered(false)}
          >
            <div className="he hbadge in" style={{ borderRadius: '3px' }}>
              <span className="bdot" style={{ background: '#10b981' }} />
              <span>Free during beta</span>
            </div>

            <h1 className="ht htitle">
              <span className="ht-line ht-line-1 in">Upload your&nbsp;music.</span>
              <span className="ht-line ht-line-2 in" style={{ color: '#22d3ee' }}>
                {heroHeadline2}
              </span>
            </h1>

            <p className="hp hsub in">
              Fans stream, buy and tip your music on TuneStream, and 95% of every tip goes to you. Free to join during beta.
            </p>

            <div className="hb hbtns in">
              <Link to={resolveLink('/register?role=creator')} className="hbp" style={{ borderRadius: '3px' }}>
                Upload your first track <RiArrowRightLine size={15} style={{ marginLeft: '6px' }} />
              </Link>
              <a href="#how-you-earn" onClick={scrollToHowYouEarn} className="hbg" style={{ borderRadius: '3px' }}>
                See how you get paid
              </a>
            </div>
          </div>
        </div>
      </div>

      <PerfectForSidebar />

      <div className="landing-content-split">
        <div className="landing-content-main container">
        {featuredEvent && (() => {
          const isFreeRsvp = featuredEvent.payment_mode === 'free_rsvp';
          const lowestTier = (featuredEvent.tiers || [])[0];
          const costText = isFreeRsvp
            ? 'FREE · RSVP Only'
            : lowestTier?.price_usd
            ? `From ${formatEventPrice(lowestTier.price_usd)}`
            : 'Paid Passes';
          const rawDesc = featuredEvent.description || `${featuredEvent.title} live at ${featuredEvent.venue} in ${featuredEvent.city}.`;
          const shortDesc = rawDesc.length > 210 ? `${rawDesc.slice(0, 207).trim()}...` : rawDesc;
          const confirmUrl = `/reachout/direct?action=${isFreeRsvp ? 'rsvp' : 'ticket'}&event_id=${encodeURIComponent(featuredEvent.id)}&promo=event`;
          const eventPageUrl = `/tours?tab=concerts&event=${encodeURIComponent(featuredEvent.id)}`;
          return (
            <section
              className="section-wrapper"
              data-testid="home-featured-event-section"
              style={{ marginTop: '16px', marginBottom: '12px' }}
            >
              <div
                className="glass-panel"
                style={{
                  borderRadius: '3px',
                  border: '1px solid rgba(34, 211, 238, 0.32)',
                  background: 'linear-gradient(135deg, rgba(11, 16, 32, 0.96) 0%, rgba(6, 10, 22, 0.98) 100%)',
                  padding: '22px 24px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '22px',
                  alignItems: 'center',
                }}
              >
                <div style={{ flex: '0 0 240px', maxWidth: '100%' }}>
                  <div style={{ position: 'relative', borderRadius: '3px', overflow: 'hidden', border: '1px solid rgba(34, 211, 238, 0.25)' }}>
                    <img
                      src={normalizeMediaUrl(featuredEvent.image_url) || featuredEvent.image_url || heroMusic1Img}
                      alt={featuredEvent.title}
                      onError={(e) => {
                        if (e.currentTarget.src !== heroMusic1Img) {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = heroMusic1Img;
                        }
                      }}
                      style={{ width: '100%', height: '165px', objectFit: 'cover', display: 'block' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: '8px',
                        left: '8px',
                        background: isFreeRsvp ? '#10b981' : '#ef4444',
                        color: isFreeRsvp ? '#04141a' : '#ffffff',
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '3px 7px',
                        borderRadius: '3px',
                        letterSpacing: '0.5px',
                        textTransform: 'uppercase',
                      }}
                    >
                      {isFreeRsvp ? 'FREE · RSVP' : (featuredEvent.status_label || 'FEATURED EVENT')}
                    </span>
                  </div>
                </div>

                <div style={{ flex: '1 1 360px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', fontWeight: 800, color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                      <RiStarFill size={12} color="#22d3ee" /> Featured Event
                    </span>
                    <span style={{ fontSize: '12.5px', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <RiCalendarEventFill size={13} color="#10b981" /> {featuredEvent.date_display || featuredEvent.date_iso}
                      {featuredEvent.time ? ` · ${featuredEvent.time}` : ''}
                    </span>
                    <span style={{ fontSize: '12.5px', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <RiMapPin2Fill size={13} color="#f59e0b" /> {featuredEvent.venue} · {featuredEvent.city}
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 8px', fontSize: '22px', fontWeight: 800, color: '#ffffff', lineHeight: 1.25 }}>
                    {featuredEvent.title}
                  </h3>
                  <p style={{ margin: '0 0 14px', fontSize: '14px', color: '#cbd5e1', lineHeight: 1.55 }}>
                    {shortDesc}
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '10px', marginBottom: '16px', fontSize: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px', padding: '12px 14px', lineHeight: 1.45 }}>
                    <div>
                      <strong style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '2px' }}>
                        <RiUserVoiceFill size={13} style={{ verticalAlign: 'middle', marginRight: '5px', color: '#22d3ee' }} />Hosts
                      </strong>
                      {renderTalentLinks(featuredEvent.hosts || featuredEvent.artist || 'TuneMavens Live', 'Host', '#22d3ee', featuredEvent)}
                    </div>
                    <div>
                      <strong style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '2px' }}>
                        <RiMicFill size={13} style={{ verticalAlign: 'middle', marginRight: '5px', color: '#c084fc' }} />MC
                      </strong>
                      {renderTalentLinks(featuredEvent.mc || 'TuneMavens Live Host', 'MC', '#c084fc', featuredEvent)}
                    </div>
                    <div>
                      <strong style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '2px' }}>
                        Entertainers
                      </strong>
                      {renderTalentLinks(featuredEvent.entertainers || featuredEvent.artist, 'Entertainer', '#f59e0b', featuredEvent)}
                    </div>
                    <div>
                      <strong style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '2px' }}>
                        Cost / Access
                      </strong>
                      <span style={{ color: isFreeRsvp ? '#10b981' : '#38bdf8', fontWeight: 800, fontSize: '14.5px' }}>
                        {costText}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                    <Link
                      to={confirmUrl}
                      data-testid="home-featured-event-cta"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        padding: '10px 18px',
                        background: isFreeRsvp ? '#10b981' : '#22d3ee',
                        color: '#04141a',
                        borderRadius: '3px',
                        fontWeight: 900,
                        fontSize: '13.5px',
                        textDecoration: 'none',
                      }}
                    >
                      <RiTicket2Fill size={15} color="#04141a" />
                      {isFreeRsvp ? 'RSVP Now (Reserve Spot)' : 'Purchase Ticket / Reserve Pass'}
                    </Link>
                    <Link
                      to={eventPageUrl}
                      data-testid="home-featured-event-link"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '10px 16px',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.18)',
                        color: '#ffffff',
                        borderRadius: '3px',
                        fontWeight: 700,
                        fontSize: '13px',
                        textDecoration: 'none',
                      }}
                    >
                      View Event Page <RiArrowRightLine size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          );
        })()}

        {/* Block 2: Three steps */}
        <section className="section-wrapper text-center">
          <div className="section-header">
            <span className="section-label">How It Works</span>
            <h2 className="section-title">Live on TuneStream in Three Steps</h2>
          </div>
          <div className="pain-points-grid">
            <div className="pain-card glass-panel" style={{ borderRadius: '3px' }}>
              <div className="pain-icon" style={{ borderRadius: '3px', color: '#22d3ee', fontWeight: 800 }}>1</div>
              <h4>Upload a track</h4>
              <p>Drop your WAV or MP3 audio file and optional cover art. Your artist page goes live on TuneStream right away.</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px' }}>
              <div className="pain-icon" style={{ borderRadius: '3px', color: '#8b5cf6', fontWeight: 800 }}>2</div>
              <h4>Set your price &amp; who shares in it</h4>
              <p>Choose your track price or free streaming, and set automatic royalty splits whenever you add a collaborator.</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px' }}>
              <div className="pain-icon" style={{ borderRadius: '3px', color: '#10b981', fontWeight: 800 }}>3</div>
              <h4>Get paid</h4>
              <p>{isWestern ? 'Withdraw your earnings directly to your bank account or card when you are ready.' : 'Withdraw your earnings straight to M-Pesa when you are ready.'}</p>
            </div>
          </div>
        </section>

        {/* Block 3: How you earn */}
        <section id="how-you-earn" className="section-wrapper" style={{ scrollMarginTop: '90px' }}>
          <div className="section-header text-center">
            <span className="section-label">How You Earn</span>
            <h2 className="section-title">Sales, Tips, and Streams in Plain Words</h2>
            <p className="section-desc" style={{ maxWidth: '640px', margin: '0 auto', color: 'var(--mu)' }}>
              {tipExample}
            </p>
          </div>
          <div className="pain-points-grid">
            <div className="pain-card glass-panel" style={{ borderRadius: '3px' }}>
              <h4>Direct Sales &amp; Streams</h4>
              <p>Fans stream your music ad-free and buy track downloads or stem packs directly from your artist page on TuneStream.</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px' }}>
              <h4>{isWestern ? 'Direct Fan Tips (95% to You)' : 'M-Pesa Fan Tips (95% to You)'}</h4>
              <p>{isWestern ? 'Listeners tip you with one tap by card or Apple Pay. You keep 95% of every tip (5% platform fee).' : 'Listeners tip you through M-Pesa or card. You keep 95% of every tip (5% platform fee).'}</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px' }}>
              <h4>Sync Licensing (Coming Next)</h4>
              <p>Get considered for TV, film, and commercial ad placements once sync matching opens—no extra upload needed.</p>
            </div>
          </div>
        </section>

        {/* Block 4: Proof */}
        <section className="section-wrapper text-center">
          <div className="glass-panel" style={{ padding: '28px 24px', borderRadius: '3px', border: '1px solid rgba(34, 211, 238, 0.18)' }}>
            <span className="section-label">Live on TuneStream</span>
            <h2 className="section-title" style={{ marginBottom: '10px' }}>See Real Artist Pages Live Today</h2>
            <p className="section-desc" style={{ maxWidth: '620px', margin: '0 auto 20px', color: 'var(--mu)' }}>
              First artists on the platform include Ndufo, Kiprono, Khalid, Brian, and Aisha. Explore a live artist page on TuneStream to see how your music will look.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <a href={tuneStreamUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '10px 20px', fontSize: '14px', borderRadius: '3px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                Visit TuneStream.co <RiExternalLinkLine size={14} />
              </a>
              <Link to={resolveLink('/register?role=creator')} className="btn-primary" style={{ padding: '10px 22px', fontSize: '14px', borderRadius: '3px', textDecoration: 'none' }}>
                Upload your first track
              </Link>
            </div>
          </div>
        </section>

        {/* Block 5: Questions artists ask */}
        <section className="section-wrapper">
          <div className="section-header text-center">
            <span className="section-label">FAQ</span>
            <h2 className="section-title">Questions Artists Ask</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px', textAlign: 'left' }}>
              <h4>What does it cost?</h4>
              <p>Joining and uploading is free during beta for creators, labels, and musicians—we do not charge credits. Fan tips have a 5% platform fee (you keep 95%).</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px', textAlign: 'left' }}>
              <h4>Who owns the rights?</h4>
              <p>You do. You keep 100% ownership of your masters and compositions.</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px', textAlign: 'left' }}>
              <h4>When and how do I get paid?</h4>
              <p>{isWestern ? 'You add your bank account or payout details when you request your first withdrawal.' : 'You add your M-Pesa number or payout details when you request your first withdrawal.'}</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px', textAlign: 'left' }}>
              <h4>Which file formats work?</h4>
              <p>Upload WAV or MP3 audio files, plus optional cover artwork.</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px', textAlign: 'left' }}>
              <h4>Is it exclusive?</h4>
              <p>No. You are free to release and distribute your music anywhere else.</p>
            </div>
            <div className="pain-card glass-panel" style={{ borderRadius: '3px', textAlign: 'left' }}>
              <h4>Do I need a label?</h4>
              <p>No. Independent artists can sign up, upload tracks, and withdraw earnings directly.</p>
            </div>
          </div>
        </section>

        {/* Block 6: Final button */}
        <section className="section-wrapper text-center cta-banner-section" style={{ marginTop: '30px', marginBottom: '30px' }}>
          <div className="glass-panel cta-banner-panel" style={{ padding: '32px 24px', borderRadius: '3px', border: '1px solid rgba(34, 211, 238, 0.15)', background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.03), rgba(139, 92, 246, 0.03))' }}>
            <h2 className="section-title" style={{ fontSize: 'clamp(28px, 4vw, 38px)', marginBottom: '12px', fontFamily: 'Sansation, sans-serif' }}>Ready to put your music live?</h2>
            <p className="section-desc" style={{ maxWidth: '580px', margin: '0 auto 24px', color: 'var(--mu)' }}>
              Sign up in two minutes, upload your first track, and get your live artist page on TuneStream. Free during beta.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', flexWrap: 'wrap' }}>
              <Link to={resolveLink('/register?role=creator')} className="btn-primary" style={{ padding: '12px 28px', fontSize: '15px', borderRadius: '3px', textDecoration: 'none' }}>
                Upload your first track
              </Link>
              <a href="#how-you-earn" onClick={scrollToHowYouEarn} className="btn-secondary" style={{ padding: '12px 24px', fontSize: '15px', borderRadius: '3px', textDecoration: 'none' }}>
                See how you get paid
              </a>
            </div>
          </div>
        </section>
        </div>
      </div>
    </>
  );
}
