import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  RiSparkling2Fill,
  RiCalendarEventFill,
  RiTicket2Fill,
  RiCheckboxCircleFill,
  RiMapPin2Fill,
  RiUserAddFill,
  RiArrowRightLine,
  RiBookOpenLine,
  RiWhatsappFill,
  RiMusic2Fill,
  RiShieldCheckFill,
  RiCheckLine,
  RiTimeLine,
  RiCloseCircleLine,
} from 'react-icons/ri';
import { API_BASE, tokenStore } from '../../lib/api.js';
import { INITIAL_BLOG_ARTICLES } from '../../data/blogArticles.js';

const GENRE_OPTIONS = [
  'Afrobeats',
  'Amapiano',
  'Afro-House',
  'Hip-Hop & Drill',
  'R&B & Soul',
  'Bongo & Gengetone',
  'Gospel & Acoustic',
  'Electronic',
];

const ROLE_OPTIONS = [
  { key: 'consumer', label: 'Listener & Event Fan', path: '/for/consumer' },
  { key: 'creator', label: 'Recording Artist / Producer', path: '/for/creator' },
  { key: 'dj', label: 'DJ & Mix Curator', path: '/for/dj' },
  { key: 'label', label: 'Record Label / Distributor', path: '/for/label' },
  { key: 'supervisor', label: 'Music Supervisor & Sync Buyer', path: '/for/supervisor' },
  { key: 'podcaster', label: 'Podcaster & Show Host', path: '/for/podcaster' },
  { key: 'corporate', label: 'Corporate Brand / Agency', path: '/for/corporate' },
];

const FEATURED_ARTICLE_SLUGS = [
  'omnichannel-fan-crm-98-percent-whatsapp-open-rates',
  'smart-crm-email-reachout-event-flyers-and-adaptive-affiliate-attribution-2026',
  'maven-persistent-ecosystem-intelligence-and-vps-readiness',
  'waterfall-accounting-replacing-splits-2026',
  'tunecompanion-creator-operating-system-2026',
];

const INPUT_STYLE = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '3px',
  border: '1px solid #1e293b',
  background: '#060813',
  color: '#f8fafc',
  fontSize: '13px',
  boxSizing: 'border-box',
  outline: 'none',
};

export default function LaunchIntroView({ sessionUser, onLogin }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [eventLoading, setEventLoading] = useState(true);
  const [eventTab, setEventTab] = useState('rsvp'); // 'rsvp' | 'ticket' | 'waitlist' | 'cancel'
  const [eventError, setEventError] = useState('');

  // RSVP State
  const [rsvpName, setRsvpName] = useState(searchParams.get('name') || '');
  const [rsvpEmail, setRsvpEmail] = useState(searchParams.get('email') || '');
  const [rsvpPhone, setRsvpPhone] = useState(searchParams.get('phone') || '');
  const [rsvpRole, setRsvpRole] = useState('consumer');
  const [rsvpZone, setRsvpZone] = useState('seating');
  const [rsvpGuests, setRsvpGuests] = useState(0);
  const [rsvpCity, setRsvpCity] = useState('Nairobi');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpResult, setRsvpResult] = useState(null);

  // Ticket State
  const [selectedTierId, setSelectedTierId] = useState('');
  const [ticketQty, setTicketQty] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('tunepay');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketResult, setTicketResult] = useState(null);

  // Waitlist & Cancel State
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [waitlistResult, setWaitlistResult] = useState(null);
  const [cancelEmail, setCancelEmail] = useState('');
  const [cancelResult, setCancelResult] = useState(null);

  // Quick 60s Onboarding State
  const [onbName, setOnbName] = useState(searchParams.get('name') || '');
  const [onbEmail, setOnbEmail] = useState(searchParams.get('email') || '');
  const [onbPhone, setOnbPhone] = useState(searchParams.get('phone') || '');
  const [onbPassword, setOnbPassword] = useState('');
  const [onbRole, setOnbRole] = useState('creator');
  const [onbGenres, setOnbGenres] = useState(['Afrobeats', 'Amapiano']);
  const [onbCity, setOnbCity] = useState('Nairobi');
  const [onbSubmitting, setOnbSubmitting] = useState(false);
  const [onbResult, setOnbResult] = useState(null);
  const [onbError, setOnbError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setEventLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/events/featured`);
        if (res.ok) {
          const data = await res.json();
          if (active && data?.featured_event) {
            setEvent(data.featured_event);
            const firstTier = data.featured_event.ticket_tiers?.[0]?.id || 'ga';
            setSelectedTierId(firstTier);
            if (data.featured_event.payment_mode === 'paid') {
              setEventTab('ticket');
            }
          }
        }
      } catch {
        // ignore
      } finally {
        if (active) setEventLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const importantArticles = FEATURED_ARTICLE_SLUGS
    .map((slug) => INITIAL_BLOG_ARTICLES.find((a) => a.slug === slug))
    .filter(Boolean);

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    if (!event?.id) return;
    setRsvpSubmitting(true);
    setEventError('');
    try {
      const res = await fetch(`${API_BASE}/api/events/${encodeURIComponent(event.id)}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: event.id,
          name: rsvpName.trim(),
          email: rsvpEmail.trim(),
          phone: rsvpPhone.trim(),
          persona: rsvpRole,
          zone: rsvpZone,
          additional_guests: Number(rsvpGuests) || 0,
          city: rsvpCity.trim() || 'Nairobi',
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.detail || 'RSVP failed');
      setRsvpResult(out);
    } catch (err) {
      setEventError(err?.message || 'Could not complete RSVP.');
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    if (!event?.id) return;
    setTicketSubmitting(true);
    setEventError('');
    try {
      const res = await fetch(`${API_BASE}/api/events/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: event.id,
          tier_id: selectedTierId || 'ga',
          quantity: Number(ticketQty) || 1,
          buyer_name: rsvpName.trim() || 'Guest',
          buyer_email: rsvpEmail.trim(),
          buyer_phone: rsvpPhone.trim(),
          payment_method: paymentMethod,
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.detail || 'Ticket booking failed');
      setTicketResult(out);
    } catch (err) {
      setEventError(err?.message || 'Ticket booking failed.');
    } finally {
      setTicketSubmitting(false);
    }
  };

  const handleWaitlistSubmit = async (e) => {
    e.preventDefault();
    if (!event?.id) return;
    setWaitlistSubmitting(true);
    setEventError('');
    try {
      const res = await fetch(`${API_BASE}/api/events/${encodeURIComponent(event.id)}/waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: rsvpName.trim(),
          email: rsvpEmail.trim(),
          phone: rsvpPhone.trim(),
          persona: rsvpRole,
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.detail || 'Waitlist signup failed');
      setWaitlistResult(out);
    } catch (err) {
      setEventError(err?.message || 'Waitlist signup failed.');
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const handleCancelRsvp = async (e) => {
    e.preventDefault();
    if (!event?.id) return;
    setEventError('');
    try {
      const res = await fetch(`${API_BASE}/api/events/${encodeURIComponent(event.id)}/cancel-rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cancelEmail.trim() }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.detail || 'Cancellation failed');
      setCancelResult(out);
    } catch (err) {
      setEventError(err?.message || 'Could not cancel RSVP.');
    }
  };

  const handleOnboardSubmit = async (e) => {
    e.preventDefault();
    setOnbSubmitting(true);
    setOnbError('');
    try {
      const res = await fetch(`${API_BASE}/api/crm/reachout/onboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reachout_token: 'launch_intro',
          name: onbName.trim(),
          email: onbEmail.trim(),
          phone: onbPhone.trim(),
          password: onbPassword,
          role: onbRole,
          genres: onbGenres,
          city: onbCity.trim() || 'Nairobi',
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.detail || 'Onboarding failed');
      if (out.access_token) {
        tokenStore.setToken(out.access_token);
      }
      if (onLogin && out.user) {
        onLogin(out.user);
      }
      setOnbResult(out);
    } catch (err) {
      setOnbError(err?.message || 'Could not complete onboarding.');
    } finally {
      setOnbSubmitting(false);
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', background: '#050811', color: '#f8fafc', paddingBottom: '80px' }}>
      {/* Top Ecosystem Hero */}
      <div style={{
        background: 'radial-gradient(circle at top right, rgba(37,211,102,0.12), transparent 45%), radial-gradient(circle at top left, rgba(34,211,238,0.14), transparent 50%), #070b16',
        borderBottom: '1px solid #1e293b',
        padding: '48px 20px 44px',
      }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(37,211,102,0.12)', border: '1px solid rgba(37,211,102,0.35)', color: '#25d366', padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '700', marginBottom: '16px' }}>
            <RiWhatsappFill size={14} /> TuneMavens Official Launch &amp; Ecosystem Intro
          </div>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: '900', lineHeight: '1.15', margin: '0 0 14px', letterSpacing: '-0.02em' }}>
            One Unified Music, Sync &amp; Live Events Operating System
          </h1>
          <p style={{ maxWidth: '760px', fontSize: '15.5px', lineHeight: '1.65', color: '#cbd5e1', margin: '0 0 24px' }}>
            TuneMavens connects <strong style={{ color: '#22d3ee' }}>TuneStream</strong> lossless distribution,{' '}
            <strong style={{ color: '#a855f7' }}>SyncMavens</strong> TV/film licensing briefs,{' '}
            <strong style={{ color: '#10b981' }}>TuneLedger</strong> waterfall royalties, and{' '}
            <strong style={{ color: '#25d366' }}>Smart CRM + Maven AI</strong> into one seamless ecosystem for artists, DJs, labels, supervisors, and fans.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <button
              type="button"
              onClick={() => scrollToSection('launch-event-section')}
              style={{ background: '#25d366', color: '#04141a', border: 'none', borderRadius: '3px', padding: '12px 20px', fontSize: '14px', fontWeight: '800', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <RiCalendarEventFill size={16} /> RSVP to Launch Event
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('onboarding-section')}
              style={{ background: '#22d3ee', color: '#04141a', border: 'none', borderRadius: '3px', padding: '12px 20px', fontSize: '14px', fontWeight: '800', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <RiUserAddFill size={16} /> 60-Second Onboarding
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('articles-section')}
              style={{ background: 'rgba(255,255,255,0.05)', color: '#f8fafc', border: '1px solid #334155', borderRadius: '3px', padding: '12px 20px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <RiBookOpenLine size={16} /> System Guides &amp; Articles
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: '36px' }}>
        {/* Ecosystem Pillars */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
          {[
            { title: 'TuneStream & EPKs', desc: 'Lossless audio vault, interactive press kits, and direct fan monetization.', color: '#22d3ee' },
            { title: 'SyncMavens Briefs', desc: 'Pitch verified stems directly to film, TV, and brand music supervisors.', color: '#a855f7' },
            { title: 'TuneLedger Royalties', desc: 'Automated waterfall splits & M-Pesa / global payouts with zero guesswork.', color: '#10b981' },
            { title: 'Smart CRM & Maven AI', desc: 'Omnichannel WhatsApp & Email broadcasts powered by Central Intelligence.', color: '#25d366' },
          ].map((p, idx) => (
            <div key={idx} style={{ background: '#0c1220', border: '1px solid #1e293b', borderTop: `3px solid ${p.color}`, borderRadius: '4px', padding: '16px' }}>
              <div style={{ fontSize: '14.5px', fontWeight: '800', color: '#f8fafc', marginBottom: '6px' }}>{p.title}</div>
              <div style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.5' }}>{p.desc}</div>
            </div>
          ))}
        </div>

        {/* FEATURED LAUNCH EVENT WITH ALL FUNCTIONS */}
        <section id="launch-event-section" style={{ background: '#0c1220', border: '1px solid #1e293b', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid #1e293b', background: '#090d16', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <RiCalendarEventFill size={20} color="#25d366" />
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>Featured Launch Event</h2>
            </div>
            {event && (
              <span style={{ fontSize: '11.5px', fontWeight: '700', padding: '4px 10px', borderRadius: '999px', background: 'rgba(37,211,102,0.15)', color: '#25d366' }}>
                {event.spots_remaining !== undefined ? `${event.spots_remaining} Spots Remaining` : 'Live Registration Open'}
              </span>
            )}
          </div>

          <div style={{ padding: '24px' }}>
            {eventLoading ? (
              <div style={{ color: '#94a3b8', fontSize: '14px' }}>Loading launch event details...</div>
            ) : !event ? (
              <div style={{ color: '#94a3b8', fontSize: '14px' }}>No launch event is currently active. Check back soon or explore our ecosystem below!</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                {/* Left: Event Details */}
                <div>
                  {event.cover_image && (
                    <img
                      src={event.cover_image}
                      alt={event.title}
                      style={{ width: '100%', height: '210px', objectFit: 'cover', borderRadius: '4px', marginBottom: '14px', border: '1px solid #1e293b' }}
                    />
                  )}
                  <h3 style={{ margin: '0 0 8px', fontSize: '21px', fontWeight: '800', color: '#ffffff' }}>{event.title}</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '12.5px', color: '#94a3b8', marginBottom: '12px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <RiTimeLine color="#22d3ee" /> {event.date} {event.time ? `· ${event.time}` : ''}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <RiMapPin2Fill color="#25d366" /> {event.venue || event.city || 'Nairobi & Global Livestream'}
                    </span>
                  </div>
                  <p style={{ fontSize: '13.5px', color: '#cbd5e1', lineHeight: '1.6', margin: '0 0 14px' }}>
                    {event.description || 'Join artists, DJs, labels, and music supervisors for the official TuneMavens Ecosystem Launch Showcase.'}
                  </p>
                  {Array.isArray(event.lineup) && event.lineup.length > 0 && (
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                      <strong style={{ color: '#f8fafc' }}>Lineup:</strong> {event.lineup.join(' · ')}
                    </div>
                  )}
                </div>

                {/* Right: Full Event Functions (RSVP, Tickets, Waitlist, Cancel) */}
                <div style={{ background: '#090d16', border: '1px solid #1e293b', borderRadius: '4px', padding: '18px' }}>
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'rsvp', label: 'Free RSVP', icon: <RiCheckboxCircleFill size={14} /> },
                      { id: 'ticket', label: 'Buy Tickets', icon: <RiTicket2Fill size={14} /> },
                      { id: 'waitlist', label: 'Waitlist', icon: <RiTimeLine size={14} /> },
                      { id: 'cancel', label: 'Cancel RSVP', icon: <RiCloseCircleLine size={14} /> },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => { setEventTab(t.id); setEventError(''); }}
                        style={{
                          flex: 1,
                          minWidth: '90px',
                          padding: '8px 10px',
                          borderRadius: '3px',
                          border: `1px solid ${eventTab === t.id ? '#25d366' : '#1e293b'}`,
                          background: eventTab === t.id ? 'rgba(37,211,102,0.14)' : '#0d1522',
                          color: eventTab === t.id ? '#25d366' : '#94a3b8',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                        }}
                      >
                        {t.icon} {t.label}
                      </button>
                    ))}
                  </div>

                  {eventError && (
                    <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', padding: '9px 12px', borderRadius: '3px', fontSize: '12.5px', marginBottom: '12px' }}>
                      {eventError}
                    </div>
                  )}

                  {eventTab === 'rsvp' && (
                    rsvpResult ? (
                      <div style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid #10b981', borderRadius: '4px', padding: '16px', fontSize: '13px', color: '#d1fae5' }}>
                        <div style={{ fontWeight: '800', fontSize: '15px', color: '#34d399', marginBottom: '6px' }}>RSVP Confirmed!</div>
                        <div>Pass Code: <strong style={{ fontFamily: 'monospace', color: '#fff' }}>{rsvpResult.rsvp_code || rsvpResult.pass_code || 'CONFIRMED'}</strong></div>
                        <div style={{ marginTop: '6px', fontSize: '12px' }}>{rsvpResult.message || 'Your spot for the Launch Event is reserved.'}</div>
                      </div>
                    ) : (
                      <form onSubmit={handleRsvpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input type="text" required placeholder="Full Name" value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} style={INPUT_STYLE} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <input type="email" required placeholder="Email Address" value={rsvpEmail} onChange={(e) => setRsvpEmail(e.target.value)} style={INPUT_STYLE} />
                          <input type="tel" placeholder="WhatsApp / Phone (+254...)" value={rsvpPhone} onChange={(e) => setRsvpPhone(e.target.value)} style={INPUT_STYLE} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <select value={rsvpRole} onChange={(e) => setRsvpRole(e.target.value)} style={INPUT_STYLE}>
                            {ROLE_OPTIONS.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
                          </select>
                          <select value={rsvpZone} onChange={(e) => setRsvpZone(e.target.value)} style={INPUT_STYLE}>
                            <option value="seating">Main Seating</option>
                            <option value="standing">Standing / Pit</option>
                            <option value="vip">VIP Lounge</option>
                          </select>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <input type="number" min={0} max={3} value={rsvpGuests} onChange={(e) => setRsvpGuests(e.target.value)} placeholder="Extra Guests (0-3)" style={INPUT_STYLE} />
                          <input type="text" value={rsvpCity} onChange={(e) => setRsvpCity(e.target.value)} placeholder="City" style={INPUT_STYLE} />
                        </div>
                        <button type="submit" disabled={rsvpSubmitting} style={{ background: '#25d366', color: '#04141a', border: 'none', borderRadius: '3px', padding: '11px', fontWeight: '800', fontSize: '13.5px', cursor: 'pointer' }}>
                          {rsvpSubmitting ? 'Confirming RSVP...' : 'Confirm Free RSVP'}
                        </button>
                      </form>
                    )
                  )}

                  {eventTab === 'ticket' && (
                    ticketResult ? (
                      <div style={{ background: 'rgba(34,211,238,0.12)', border: '1px solid #22d3ee', borderRadius: '4px', padding: '16px', fontSize: '13px', color: '#cffafe' }}>
                        <div style={{ fontWeight: '800', fontSize: '15px', color: '#22d3ee', marginBottom: '6px' }}>Ticket Booking Confirmed!</div>
                        <div>Reference: <strong style={{ fontFamily: 'monospace', color: '#fff' }}>{ticketResult.booking_id || ticketResult.ticket_code || 'BOOKED'}</strong></div>
                      </div>
                    ) : (
                      <form onSubmit={handleTicketSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <select value={selectedTierId} onChange={(e) => setSelectedTierId(e.target.value)} style={INPUT_STYLE}>
                          {(event.ticket_tiers && event.ticket_tiers.length > 0 ? event.ticket_tiers : [{ id: 'ga', name: 'General Admission', price: 1500, currency: 'KES' }]).map((tier) => (
                            <option key={tier.id} value={tier.id}>
                              {tier.name} — {tier.currency || 'KES'} {tier.price}
                            </option>
                          ))}
                        </select>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <input type="number" min={1} max={10} value={ticketQty} onChange={(e) => setTicketQty(e.target.value)} placeholder="Qty" style={INPUT_STYLE} />
                          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={INPUT_STYLE}>
                            <option value="tunepay">TunePay Wallet</option>
                            <option value="mpesa">M-Pesa STK Push</option>
                            <option value="card">Card / Stripe</option>
                          </select>
                        </div>
                        <input type="text" required placeholder="Buyer Full Name" value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} style={INPUT_STYLE} />
                        <input type="email" required placeholder="Buyer Email" value={rsvpEmail} onChange={(e) => setRsvpEmail(e.target.value)} style={INPUT_STYLE} />
                        <button type="submit" disabled={ticketSubmitting} style={{ background: '#22d3ee', color: '#04141a', border: 'none', borderRadius: '3px', padding: '11px', fontWeight: '800', fontSize: '13.5px', cursor: 'pointer' }}>
                          {ticketSubmitting ? 'Processing Ticket...' : 'Book Event Ticket'}
                        </button>
                      </form>
                    )
                  )}

                  {eventTab === 'waitlist' && (
                    waitlistResult ? (
                      <div style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid #10b981', borderRadius: '4px', padding: '16px', fontSize: '13px', color: '#d1fae5' }}>
                        You are on the priority waitlist! We will notify you immediately via Email &amp; WhatsApp if spots open.
                      </div>
                    ) : (
                      <form onSubmit={handleWaitlistSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input type="text" required placeholder="Full Name" value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} style={INPUT_STYLE} />
                        <input type="email" required placeholder="Email Address" value={rsvpEmail} onChange={(e) => setRsvpEmail(e.target.value)} style={INPUT_STYLE} />
                        <input type="tel" placeholder="WhatsApp Number (+254...)" value={rsvpPhone} onChange={(e) => setRsvpPhone(e.target.value)} style={INPUT_STYLE} />
                        <button type="submit" disabled={waitlistSubmitting} style={{ background: '#f59e0b', color: '#04141a', border: 'none', borderRadius: '3px', padding: '11px', fontWeight: '800', fontSize: '13.5px', cursor: 'pointer' }}>
                          {waitlistSubmitting ? 'Joining Waitlist...' : 'Join Priority Waitlist'}
                        </button>
                      </form>
                    )
                  )}

                  {eventTab === 'cancel' && (
                    cancelResult ? (
                      <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid #ef4444', borderRadius: '4px', padding: '14px', fontSize: '13px', color: '#fecaca' }}>
                        {cancelResult.message || 'RSVP cancelled successfully.'}
                      </div>
                    ) : (
                      <form onSubmit={handleCancelRsvp} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input type="email" required placeholder="Enter RSVP Email to Cancel" value={cancelEmail} onChange={(e) => setCancelEmail(e.target.value)} style={INPUT_STYLE} />
                        <button type="submit" style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '3px', padding: '11px', fontWeight: '800', fontSize: '13.5px', cursor: 'pointer' }}>
                          Cancel My RSVP
                        </button>
                      </form>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* EASY ONBOARDING GUIDES & QUICK SIGNUP CTA */}
        <section id="onboarding-section" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '24px' }}>
          {/* Left: Step-by-Step Onboarding Guide & Role CTAs */}
          <div style={{ background: '#0c1220', border: '1px solid #1e293b', borderRadius: '6px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#22d3ee', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px' }}>
              <RiMusic2Fill size={15} /> Easy Onboarding Guide
            </div>
            <h2 style={{ margin: '0 0 14px', fontSize: '20px', fontWeight: '800' }}>Get Started in 3 Simple Steps</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              {[
                { step: '1', title: 'Select Your Ecosystem Role', desc: 'Choose Artist, DJ, Label, Supervisor, Podcaster, or Fan to unlock tailored tools.' },
                { step: '2', title: 'Activate Your Profile & EPK', desc: 'Publish your bio, audio vault, and payout wallet (M-Pesa, Paybill, or Stripe).' },
                { step: '3', title: 'Connect Smart CRM & Sync Briefs', desc: 'Engage fans on WhatsApp & Email, pitch to SyncMavens, and track royalties.' },
              ].map((s) => (
                <div key={s.step} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', background: '#090d16', border: '1px solid #1e293b', borderRadius: '4px', padding: '12px' }}>
                  <span style={{ width: '26px', height: '26px', borderRadius: '999px', background: '#22d3ee', color: '#04141a', fontWeight: '900', fontSize: '13px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {s.step}
                  </span>
                  <div>
                    <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#f8fafc' }}>{s.title}</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', marginBottom: '8px' }}>Explore Role Portals:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {ROLE_OPTIONS.slice(0, 5).map((r) => (
                <Link
                  key={r.key}
                  to={r.path}
                  style={{ background: '#131c2d', border: '1px solid #1e293b', color: '#e2e8f0', borderRadius: '3px', padding: '6px 10px', fontSize: '11.5px', fontWeight: '700', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  {r.label} <RiArrowRightLine size={12} color="#22d3ee" />
                </Link>
              ))}
            </div>
          </div>

          {/* Right: 60-Second Onboarding Form */}
          <div style={{ background: '#0c1220', border: '1px solid #1e293b', borderRadius: '6px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#25d366', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px' }}>
              <RiShieldCheckFill size={15} /> Instant Ecosystem Account
            </div>
            <h2 style={{ margin: '0 0 14px', fontSize: '20px', fontWeight: '800' }}>Onboard in 60 Seconds</h2>

            {onbError && (
              <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', padding: '9px 12px', borderRadius: '3px', fontSize: '12.5px', marginBottom: '12px' }}>
                {onbError}
              </div>
            )}

            {onbResult ? (
              <div style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid #10b981', borderRadius: '4px', padding: '16px', fontSize: '13.5px', color: '#d1fae5' }}>
                <div style={{ fontWeight: '800', fontSize: '16px', color: '#34d399', marginBottom: '6px' }}>Welcome to TuneMavens!</div>
                <p style={{ margin: '0 0 12px', fontSize: '13px' }}>Your account and Smart CRM preferences are saved.</p>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  style={{ background: '#22d3ee', color: '#04141a', border: 'none', borderRadius: '3px', padding: '10px 16px', fontWeight: '800', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  Open My Dashboard <RiArrowRightLine />
                </button>
              </div>
            ) : (
              <form onSubmit={handleOnboardSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input type="text" required placeholder="Your Full Name or Stage Name" value={onbName} onChange={(e) => setOnbName(e.target.value)} style={INPUT_STYLE} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input type="email" required placeholder="Email Address" value={onbEmail} onChange={(e) => setOnbEmail(e.target.value)} style={INPUT_STYLE} />
                  <input type="tel" placeholder="WhatsApp Phone (+254...)" value={onbPhone} onChange={(e) => setOnbPhone(e.target.value)} style={INPUT_STYLE} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <select value={onbRole} onChange={(e) => setOnbRole(e.target.value)} style={INPUT_STYLE}>
                    {ROLE_OPTIONS.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
                  </select>
                  <input type="text" placeholder="City" value={onbCity} onChange={(e) => setOnbCity(e.target.value)} style={INPUT_STYLE} />
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '5px' }}>Select Top Genres:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {GENRE_OPTIONS.map((g) => {
                      const active = onbGenres.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setOnbGenres((prev) => active ? prev.filter((x) => x !== g) : [...prev, g])}
                          style={{
                            padding: '4px 9px',
                            borderRadius: '3px',
                            border: `1px solid ${active ? '#22d3ee' : '#1e293b'}`,
                            background: active ? 'rgba(34,211,238,0.12)' : '#060813',
                            color: active ? '#22d3ee' : '#94a3b8',
                            fontSize: '11px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          {active && <RiCheckLine size={11} />} {g}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <input type="password" required minLength={8} placeholder="Choose Password (min 8 characters)" value={onbPassword} onChange={(e) => setOnbPassword(e.target.value)} style={INPUT_STYLE} />
                <button type="submit" disabled={onbSubmitting} style={{ background: '#22d3ee', color: '#04141a', border: 'none', borderRadius: '3px', padding: '11px', fontWeight: '800', fontSize: '13.5px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  {onbSubmitting ? 'Creating Account...' : 'Complete 60s Onboarding'} <RiArrowRightLine />
                </button>
              </form>
            )}
          </div>
        </section>

        {/* IMPORTANT SYSTEM ARTICLES SECTION */}
        <section id="articles-section" style={{ background: '#0c1220', border: '1px solid #1e293b', borderRadius: '6px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#a855f7', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>
                <RiSparkling2Fill size={14} /> Essential Reading
              </div>
              <h2 style={{ margin: '4px 0 0', fontSize: '19px', fontWeight: '800' }}>Important Articles on Our System</h2>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/blog" style={{ color: '#22d3ee', fontSize: '12.5px', fontWeight: '700', textDecoration: 'none' }}>All Blog Articles →</Link>
              <Link to="/help" style={{ color: '#25d366', fontSize: '12.5px', fontWeight: '700', textDecoration: 'none' }}>Help Center →</Link>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {importantArticles.map((art) => (
              <Link
                key={art.slug}
                to={`/blog/${art.slug}`}
                style={{
                  background: '#090d16',
                  border: '1px solid #1e293b',
                  borderRadius: '4px',
                  padding: '14px',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <div>
                  <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#22d3ee', textTransform: 'uppercase', marginBottom: '4px' }}>
                    {art.category} · {art.reading_time}
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#f8fafc', lineHeight: '1.4' }}>
                    {art.title}
                  </div>
                </div>
                <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#25d366', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Read Article <RiArrowRightLine size={12} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
