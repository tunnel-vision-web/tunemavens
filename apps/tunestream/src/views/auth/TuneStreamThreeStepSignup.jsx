import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  RiUploadCloud2Line,
  RiImageAddLine,
  RiCheckLine,
  RiFileCopyLine,
  RiWhatsappLine,
  RiArrowLeftLine,
  RiSparklingFill,
  RiArrowDownSLine,
} from 'react-icons/ri';
import { authApi, storageApi, tokenStore, BASE } from '../../lib/api.js';
import { reconcileUserApps } from '../../lib/activatedApps.js';
import { useRegion } from '../../RegionContext.jsx';
import tsIcon from '../../assets/tunestream-icon.png';

const TUNESTREAM_PERSONAS = [
  { key: 'consumer', label: 'Listener / Fan', noun: 'listener', freeNote: 'Stream ad-free & support artists directly. Takes under two minutes.' },
  { key: 'creator', label: 'Artist / Creator', noun: 'artist', freeNote: 'Free during beta. Upload your first track in two minutes.' },
  { key: 'label', label: 'Record Label', noun: 'label', freeNote: 'Free during beta for labels. Takes about two minutes.' },
  { key: 'podcaster', label: 'Podcaster', noun: 'podcaster', freeNote: 'Launch your show in minutes. Free during beta.' },
  { key: 'dj', label: 'DJ / Curator', noun: 'DJ', freeNote: 'Free during beta. Takes about two minutes.' },
  { key: 'studio', label: 'Music Supervisor', noun: 'supervisor', freeNote: 'Search pre-cleared music fast. Takes about two minutes.' },
  { key: 'corporate', label: 'Corporate / Brand', noun: 'brand', freeNote: 'Campaigns & sponsorships. Takes about two minutes.' },
  { key: 'media', label: 'Media House', noun: 'media house', freeNote: 'Broadcast tracking & licensing. Takes about two minutes.' },
  { key: 'vc', label: 'VC / Tour Financier', noun: 'partner', freeNote: 'Discover & back artists. Takes about two minutes.' },
  { key: 'affiliate', label: 'Affiliate Partner', noun: 'affiliate', freeNote: 'Earn commissions referring artists & fans.' },
];

const GENRE_PILLS = ['Afrobeats', 'Amapiano', 'Hip-Hop', 'R&B / Soul', 'Gospel', 'Pop', 'Electronic', 'Acoustic'];

export default function TuneStreamThreeStepSignup({
  onLogin,
  clearSignupMemory,
  initialPersona = 'consumer',
  onClose,
}) {
  const navigate = useNavigate();
  const { country } = useRegion();
  const isWestern = ['US', 'GB', 'EU'].includes(country);

  const [selectedPersona, setSelectedPersona] = useState(
    TUNESTREAM_PERSONAS.some((p) => p.key === initialPersona) ? initialPersona : 'consumer'
  );
  const [showPersonaPicker, setShowPersonaPicker] = useState(false);

  const [step, setStep] = useState(1);
  const [authTab, setAuthTab] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 2: Listener taste OR Creator track upload OR Quick persona setup
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [trackTitle, setTrackTitle] = useState('');
  const [orgOrStyle, setOrgOrStyle] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingStep2, setUploadingStep2] = useState(false);

  // Step 3: Live
  const [copied, setCopied] = useState(false);

  const personaMeta = TUNESTREAM_PERSONAS.find((p) => p.key === selectedPersona) || TUNESTREAM_PERSONAS[0];
  const isConsumer = selectedPersona === 'consumer';
  const isCreator = selectedPersona === 'creator';
  const isEarningPersona = ['creator', 'label', 'dj', 'podcaster', 'affiliate'].includes(selectedPersona);

  const resolvedName = displayNameInput.trim() || email.split('@')[0] || phone.trim() || 'Member';
  const artistSlug = resolvedName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'artist';
  const liveArtistUrl = `https://tunestream.co/${artistSlug}`;

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const identifier = authTab === 'email' ? email.trim() : phone.trim();
    if (!identifier) {
      setErrorMsg(authTab === 'email' ? 'Please enter your email address.' : 'Please enter your phone number.');
      return;
    }
    if (authTab === 'phone' && phone.replace(/[^0-9]/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number with at least 7 digits.');
      return;
    }
    if (!password || password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (!agreedTerms) {
      setErrorMsg('Please agree to the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const derivedEmail = authTab === 'email'
        ? email.trim()
        : `${phone.replace(/[^0-9]/g, '')}@phone.tunemavens.com`;
      const derivedName = authTab === 'email'
        ? email.trim().split('@')[0]
        : phone.trim();

      const regRes = await authApi.register({
        email: derivedEmail,
        phone: authTab === 'phone' ? phone.trim() : undefined,
        password,
        name: derivedName,
        persona: selectedPersona,
        role: selectedPersona,
        roles: [selectedPersona],
        portal: 'music',
        country: country || (isWestern ? 'US' : 'KE'),
      });

      if (!regRes?.access_token || !regRes?.user) {
        throw new Error('Could not create your account. Please try again.');
      }

      tokenStore.set(regRes.access_token);
      if (!displayNameInput && regRes.user.name) {
        setDisplayNameInput(regRes.user.name);
      }
      onLogin(reconcileUserApps(regRes.user));
      clearSignupMemory();
      const hasPendingPlay = Boolean(sessionStorage.getItem('tunestream_pending_play'));
      if (isConsumer && hasPendingPlay) {
        if (onClose) onClose();
        return;
      }
      setStep(2);
    } catch (err) {
      if (err?.status === 409) {
        setErrorMsg('An account with this email or phone already exists. Please log in instead.');
      } else {
        setErrorMsg(err?.message || 'We could not create your account. Please check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const toggleGenre = (g) => {
    setSelectedGenres((prev) =>
      prev.includes(g) ? prev.filter((item) => item !== g) : [...prev, g]
    );
  };

  const handleAudioDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) setAudioFile(file);
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (isCreator) {
      if (!audioFile) {
        setErrorMsg('Please choose a WAV or MP3 audio file, or click "I\'ll do this later".');
        return;
      }
      if (!displayNameInput.trim()) {
        setErrorMsg('Please enter your artist or stage name.');
        return;
      }
      if (!trackTitle.trim()) {
        setErrorMsg('Please enter the track title.');
        return;
      }

      setUploadingStep2(true);
      try {
        const audioRes = await storageApi.uploadFile(audioFile, 'audio');
        const audioUrl = audioRes?.url || audioRes?.file_url || audioRes?.path || '';

        let coverUrl = '';
        if (coverFile) {
          const coverRes = await storageApi.uploadFile(coverFile, 'artwork');
          coverUrl = coverRes?.url || coverRes?.file_url || coverRes?.path || '';
        }

        const token = tokenStore.get();
        const headers = {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };
        const resolvedArtist = displayNameInput.trim();
        const resolvedTitle = trackTitle.trim();

        // 1. Register in Sync Marketplace catalog
        await fetch(`${BASE}/api/match/catalog`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            title: resolvedTitle,
            artist: resolvedArtist,
            audio_url: audioUrl,
            cover_url: coverUrl || undefined,
          }),
        });

        // 2. Publish directly to live TuneStream public catalog so it appears in real time
        const catalogRes = await fetch(`${BASE}/api/catalog/tracks?subdomain=${encodeURIComponent(artistSlug)}`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            title: resolvedTitle,
            artist: resolvedArtist,
            release: resolvedTitle,
            releaseType: 'Single',
            genre: selectedGenres[0] || 'Afrobeats',
            audioUrl,
            fileUrl: audioUrl,
            ...(coverUrl ? { coverArt: coverUrl, cover: coverUrl } : {}),
          }),
        });
        if (!catalogRes.ok && catalogRes.status === 403) {
          // Collision on subdomain name: retry with unique slug suffix
          const uniqueSub = `${artistSlug}-${Date.now().toString(36).slice(-4)}`;
          await fetch(`${BASE}/api/catalog/tracks?subdomain=${encodeURIComponent(uniqueSub)}`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              title: resolvedTitle,
              artist: resolvedArtist,
              release: resolvedTitle,
              releaseType: 'Single',
              genre: selectedGenres[0] || 'Afrobeats',
              audioUrl,
              fileUrl: audioUrl,
              ...(coverUrl ? { coverArt: coverUrl, cover: coverUrl } : {}),
            }),
          });
        }
        try {
          window.dispatchEvent(new CustomEvent('tunestreamCatalogUpdated'));
          if (typeof BroadcastChannel !== 'undefined') {
            const ch = new BroadcastChannel('tunestream_catalog_sync');
            ch.postMessage({ type: 'catalog_updated', ts: Date.now() });
            ch.close();
          }
        } catch (_) {}

        setStep(3);
      } catch (err) {
        setErrorMsg(err?.message || 'Track upload failed. You can retry or click "I\'ll do this later" to finish from your dashboard.');
      } finally {
        setUploadingStep2(false);
      }
    } else if (isConsumer) {
      if (selectedGenres.length > 0) {
        try {
          localStorage.setItem('tunestream_preferred_genres', JSON.stringify(selectedGenres));
        } catch {}
      }
      setStep(3);
    } else {
      if (!displayNameInput.trim()) {
        setErrorMsg('Please enter a name to continue, or click "I\'ll do this later".');
        return;
      }
      setStep(3);
    }
  };

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(liveArtistUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`Listen to my music on TuneStream: ${liveArtistUrl}`);
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const goToDestination = (path) => {
    if (onClose) onClose();
    navigate(path);
  };

  const getStep2Copy = () => {
    switch (selectedPersona) {
      case 'label':
        return {
          title: 'Name your record label',
          subtitle: 'You can add roster artists and releases after this.',
          nameLabel: 'Label / Imprint name',
          namePlaceholder: 'e.g. Horizon Sound Records',
          extraLabel: 'City / Region (optional)',
          extraPlaceholder: isWestern ? 'e.g. Atlanta, GA' : 'e.g. Nairobi, Kenya',
        };
      case 'podcaster':
        return {
          title: 'Name your podcast',
          subtitle: 'You can upload episodes and clips after this.',
          nameLabel: 'Show / Podcast name',
          namePlaceholder: 'e.g. Sound & Culture Weekly',
          extraLabel: 'Topic (optional)',
          extraPlaceholder: 'e.g. Music, Interviews, Storytelling',
        };
      case 'dj':
        return {
          title: 'Set up your DJ profile',
          subtitle: 'You can upload mixes and clear stems right after this.',
          nameLabel: 'DJ / Stage name',
          namePlaceholder: 'e.g. DJ K-Soul',
          extraLabel: 'Primary style (optional)',
          extraPlaceholder: 'e.g. Afro-House, Amapiano, Hip-Hop',
        };
      case 'studio':
        return {
          title: 'Set up your sync workspace',
          subtitle: 'Start searching pre-cleared tracks for your projects.',
          nameLabel: 'Company or project name',
          namePlaceholder: 'e.g. Apex Cinema Group',
          extraLabel: 'Focus (optional)',
          extraPlaceholder: 'e.g. Film, TV, Commercial Ads, Games',
        };
      default:
        return {
          title: 'Quick workspace setup',
          subtitle: 'You can update your profile and preferences anytime.',
          nameLabel: 'Name or organization',
          namePlaceholder: 'Your name or company',
          extraLabel: 'Focus (optional)',
          extraPlaceholder: 'Brief note on what you are looking for',
        };
    }
  };

  const getChecklistItems = () => {
    if (isConsumer) {
      return [
        { label: 'Explore trending tracks & artists', path: '/?view=explore' },
        { label: 'Build your first playlist', path: '/?view=playlists' },
        { label: 'Tip an artist — 95% goes straight to them', path: '/?view=listen' },
      ];
    }
    if (isCreator) {
      return [
        {
          label: isWestern ? 'Add bank or payout method to withdraw' : 'Add M-Pesa to withdraw',
          path: '/dashboard?tab=payouts',
          badge: 'Needed to get paid',
        },
        { label: 'Add a short bio and photo', path: '/dashboard?tab=epk-builder' },
        { label: 'Add a collaborator and set splits', path: '/dashboard?tab=splits' },
        { label: 'Upload another track', path: '/dashboard?tab=catalog' },
      ];
    }
    if (isEarningPersona) {
      return [
        {
          label: isWestern ? 'Add bank or payout method to withdraw' : 'Add M-Pesa to withdraw',
          path: '/dashboard?tab=payouts',
          badge: 'Needed to get paid',
        },
        { label: 'Complete your profile details', path: '/dashboard' },
      ];
    }
    return [
      { label: 'Explore your workspace', path: '/dashboard' },
      { label: 'Complete your profile preferences', path: '/dashboard' },
    ];
  };

  const step2Copy = getStep2Copy();
  const checklist = getChecklistItems();

  return (
    <div className="auth-modal-card" style={{ cursor: 'default', textAlign: 'left' }}>
      {onClose && (
        <button
          type="button"
          className="auth-modal-close-btn"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
            padding: '4px 6px',
            fontSize: '16px',
            lineHeight: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '3px',
            zIndex: 10,
          }}
        >
          ✕
        </button>
      )}

      {/* Branded Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', paddingRight: onClose ? '24px' : 0 }}>
        {step === 2 ? (
          <button
            type="button"
            onClick={() => { setErrorMsg(''); setStep(1); }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--cyan)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: 0,
            }}
          >
            <RiArrowLeftLine size={15} /> Back
          </button>
        ) : (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <img src={tsIcon} alt="TuneStream" style={{ width: '24px', height: '24px', borderRadius: '3px' }} />
            <span style={{ fontWeight: 800, fontSize: '15px', color: '#fff', fontFamily: 'Sansation, sans-serif' }}>
              TuneStream
            </span>
          </div>
        )}
        <span style={{ fontSize: '12px', color: 'var(--mu)', fontWeight: 600 }}>Step {step} of 3</span>
      </div>

      {/* 3-Segment Cyber Progress Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '20px' }}>
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            style={{
              height: '4px',
              borderRadius: '2px',
              background: s <= step ? 'linear-gradient(90deg, #22d3ee, #10b981)' : 'rgba(255,255,255,0.1)',
              transition: 'background 0.25s ease',
            }}
          />
        ))}
      </div>

      {errorMsg && (
        <div
          role="alert"
          style={{
            background: 'rgba(239, 68, 68, 0.14)',
            border: '1px solid rgba(239, 68, 68, 0.45)',
            color: '#fecaca',
            borderRadius: '3px',
            padding: '10px 12px',
            fontSize: '12.5px',
            fontWeight: 500,
            marginBottom: '14px',
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* SCREEN 1: Create account + Maven Persona Prompt */}
      {step === 1 && (
        <form onSubmit={handleStep1Submit}>
          <h3 style={{ fontSize: '21px', fontWeight: 800, margin: '0 0 4px', color: '#fff', fontFamily: 'Sansation, sans-serif' }}>
            {isConsumer ? 'Your music journey starts here.' : `Create your ${personaMeta.noun} account`}
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--mu)', margin: '0 0 10px' }}>
            {isConsumer
              ? 'Create your free TuneStream account and start discovering music today.'
              : personaMeta.freeNote}
          </p>
          {isConsumer && (
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#10b981', marginBottom: '12px' }}>
              Free forever · No payment details required
            </div>
          )}

          <button
            type="button"
            onClick={() => setErrorMsg('Google sign-up is not configured in this environment yet. Please create your free account with email or phone below.')}
            className="google-sso-btn"
            style={{ width: '100%', marginBottom: '12px' }}
          >
            <span style={{ fontSize: '14px', fontWeight: 'bold' }}>G</span>
            Continue with Google
          </button>

          {/* Maven Persona Switcher Prompt */}
          <div
            style={{
              background: 'rgba(34, 211, 238, 0.08)',
              border: '1px solid rgba(34, 211, 238, 0.28)',
              borderRadius: '3px',
              padding: '10px 12px',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: '#e2e8f0', lineHeight: 1.35 }}>
                <RiSparklingFill size={15} color="#22d3ee" style={{ flexShrink: 0 }} />
                <span>
                  <strong style={{ color: '#22d3ee' }}>Maven:</strong>{' '}
                  {isConsumer
                    ? 'Here as an artist, label, or podcaster? You can onboard just as fast.'
                    : `Signing up as ${personaMeta.label}. Need a different role?`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPersonaPicker((v) => !v)}
                style={{
                  background: 'rgba(34, 211, 238, 0.14)',
                  border: '1px solid rgba(34, 211, 238, 0.35)',
                  color: '#22d3ee',
                  borderRadius: '3px',
                  padding: '4px 8px',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {showPersonaPicker ? 'Hide' : 'Switch'} <RiArrowDownSLine size={13} />
              </button>
            </div>

            {showPersonaPicker && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                {TUNESTREAM_PERSONAS.map((p) => {
                  const active = p.key === selectedPersona;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => {
                        setSelectedPersona(p.key);
                        setShowPersonaPicker(false);
                        setErrorMsg('');
                      }}
                      style={{
                        padding: '5px 9px',
                        borderRadius: '3px',
                        fontSize: '11.5px',
                        fontWeight: active ? 700 : 500,
                        cursor: 'pointer',
                        border: active ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.14)',
                        background: active ? 'rgba(34, 211, 238, 0.2)' : 'rgba(255,255,255,0.04)',
                        color: active ? '#22d3ee' : '#cbd5e1',
                      }}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Email / Phone toggle */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', padding: '3px', borderRadius: '3px', marginBottom: '14px' }}>
            <button
              type="button"
              onClick={() => { setAuthTab('email'); setErrorMsg(''); }}
              style={{
                padding: '8px 10px',
                borderRadius: '3px',
                border: 'none',
                background: authTab === 'email' ? 'rgba(34, 211, 238, 0.16)' : 'transparent',
                color: authTab === 'email' ? '#22d3ee' : 'var(--mu)',
                fontWeight: 700,
                fontSize: '12.5px',
                cursor: 'pointer',
              }}
            >
              Email
            </button>
            <button
              type="button"
              onClick={() => { setAuthTab('phone'); setErrorMsg(''); }}
              style={{
                padding: '8px 10px',
                borderRadius: '3px',
                border: 'none',
                background: authTab === 'phone' ? 'rgba(34, 211, 238, 0.16)' : 'transparent',
                color: authTab === 'phone' ? '#22d3ee' : 'var(--mu)',
                fontWeight: 700,
                fontSize: '12.5px',
                cursor: 'pointer',
              }}
            >
              Phone number
            </button>
          </div>

          {authTab === 'email' ? (
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
                Email
              </label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                style={{ fontSize: '13.5px', padding: '10px 12px', borderRadius: '3px' }}
              />
            </div>
          ) : (
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
                Phone number
              </label>
              <input
                type="tel"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={isWestern ? '+1 (555) 123-4567' : '+254 712 345 678'}
                autoComplete="tel"
                style={{ fontSize: '13.5px', padding: '10px 12px', borderRadius: '3px' }}
              />
            </div>
          )}

          <div className="form-group" style={{ marginBottom: '14px' }}>
            <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                style={{ fontSize: '13.5px', padding: '10px 58px 10px 12px', borderRadius: '3px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--cyan)',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', fontSize: '12px', color: '#cbd5e1', marginBottom: '18px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              style={{ marginTop: '2px', width: '15px', height: '15px', accentColor: '#22d3ee' }}
            />
            <span>
              I agree to the <Link to="/terms" style={{ color: 'var(--cyan)', fontWeight: 600 }}>Terms of Service</Link> and{' '}
              <Link to="/privacy" style={{ color: 'var(--cyan)', fontWeight: 600 }}>Privacy Policy</Link>
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '3px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Creating account...' : (isConsumer ? 'Create My Account' : 'Continue')}
          </button>

          <p style={{ textAlign: 'center', fontSize: '12.5px', color: 'var(--mu)', margin: '18px 0 0' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--cyan)', fontWeight: 700, textDecoration: 'underline' }}>Log in</Link>
          </p>
        </form>
      )}

      {/* SCREEN 2: Listener Taste OR Creator Track Upload OR Quick Setup */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit}>
          <h3 style={{ fontSize: '21px', fontWeight: 800, margin: '0 0 4px', color: '#fff', fontFamily: 'Sansation, sans-serif' }}>
            {isConsumer ? 'Pick what you love to hear' : isCreator ? 'Upload your first track' : step2Copy.title}
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--mu)', margin: '0 0 16px' }}>
            {isConsumer
              ? 'We will tune your TuneStream feed around your favorite sounds.'
              : isCreator
              ? 'You can add more tracks, artwork and details after this.'
              : step2Copy.subtitle}
          </p>

          {isConsumer ? (
            <>
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
                  Display name
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  placeholder="Your name or handle"
                  style={{ fontSize: '13.5px', padding: '10px 12px', borderRadius: '3px' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '8px' }}>
                  Favorite genres (optional)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px' }}>
                  {GENRE_PILLS.map((g) => {
                    const active = selectedGenres.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleGenre(g)}
                        style={{
                          padding: '6px 11px',
                          borderRadius: '3px',
                          fontSize: '12px',
                          fontWeight: active ? 700 : 500,
                          cursor: 'pointer',
                          border: active ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.14)',
                          background: active ? 'rgba(34, 211, 238, 0.2)' : 'rgba(255,255,255,0.04)',
                          color: active ? '#22d3ee' : '#cbd5e1',
                        }}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : isCreator ? (
            <>
              <label
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleAudioDrop}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '22px 16px',
                  borderRadius: '3px',
                  border: `1.5px dashed ${isDragging || audioFile ? '#22d3ee' : 'rgba(255,255,255,0.2)'}`,
                  background: isDragging ? 'rgba(34, 211, 238, 0.08)' : 'rgba(255,255,255,0.03)',
                  cursor: 'pointer',
                  marginBottom: '14px',
                  textAlign: 'center',
                }}
              >
                <RiUploadCloud2Line size={24} color="#22d3ee" style={{ marginBottom: '6px' }} />
                <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#fff' }}>
                  {audioFile ? audioFile.name : 'Choose an audio file'}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--mu)', marginTop: '3px' }}>
                  {audioFile ? `${(audioFile.size / (1024 * 1024)).toFixed(2)} MB` : 'WAV or MP3, or drag and drop'}
                </span>
                <input
                  type="file"
                  accept=".wav,.mp3,audio/wav,audio/mpeg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setAudioFile(file);
                  }}
                  style={{ display: 'none' }}
                />
              </label>

              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
                  Artist name
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  placeholder="Your stage name"
                  style={{ fontSize: '13.5px', padding: '10px 12px', borderRadius: '3px' }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
                  Track title
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={trackTitle}
                  onChange={(e) => setTrackTitle(e.target.value)}
                  placeholder="Name of the song"
                  style={{ fontSize: '13.5px', padding: '10px 12px', borderRadius: '3px' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px', cursor: 'pointer' }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '3px',
                  border: '1.5px dashed rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.03)',
                  flexShrink: 0,
                }}>
                  <RiImageAddLine size={20} color="#94a3b8" />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>
                    {coverFile ? coverFile.name : 'Add cover art'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--mu)' }}>
                    Optional. You can add it later.
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setCoverFile(file);
                  }}
                  style={{ display: 'none' }}
                />
              </label>
            </>
          ) : (
            <>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
                  {step2Copy.nameLabel}
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  placeholder={step2Copy.namePlaceholder}
                  style={{ fontSize: '13.5px', padding: '10px 12px', borderRadius: '3px' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '18px' }}>
                <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
                  {step2Copy.extraLabel}
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={orgOrStyle}
                  onChange={(e) => setOrgOrStyle(e.target.value)}
                  placeholder={step2Copy.extraPlaceholder}
                  style={{ fontSize: '13.5px', padding: '10px 12px', borderRadius: '3px' }}
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={uploadingStep2}
            className="btn-primary"
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '3px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: uploadingStep2 ? 'not-allowed' : 'pointer',
              opacity: uploadingStep2 ? 0.7 : 1,
            }}
          >
            {uploadingStep2 ? 'Publishing...' : (isCreator ? 'Publish my track' : 'Save & continue')}
          </button>

          <div style={{ textAlign: 'center', marginTop: '12px' }}>
            <button
              type="button"
              onClick={() => { setErrorMsg(''); setStep(3); }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--mu)',
                fontSize: '12.5px',
                fontWeight: 600,
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              I&apos;ll do this later
            </button>
          </div>
        </form>
      )}

      {/* SCREEN 3: You're live */}
      {step === 3 && (
        <div>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '2px solid #10b981',
            background: 'rgba(16, 185, 129, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px',
          }}>
            <RiCheckLine size={22} color="#10b981" />
          </div>

          <h3 style={{ fontSize: '21px', fontWeight: 800, margin: '0 0 4px', color: '#fff', fontFamily: 'Sansation, sans-serif' }}>
            {isConsumer ? `You're in, ${resolvedName}` : `You're live, ${resolvedName}`}
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--mu)', margin: '0 0 16px' }}>
            {isConsumer
              ? 'Your TuneStream listener account is ready. Stream ad-free and tip artists directly.'
              : isCreator
              ? 'Your artist page is up on TuneStream. Share it with your fans.'
              : `Your ${personaMeta.label} account is ready on TuneStream.`}
          </p>

          {isCreator && (
            <div style={{
              border: '1px solid rgba(34, 211, 238, 0.25)',
              borderRadius: '3px',
              padding: '12px',
              marginBottom: '18px',
              background: 'rgba(34, 211, 238, 0.05)',
            }}>
              <div style={{ fontSize: '11.5px', color: 'var(--mu)', marginBottom: '4px' }}>Your artist page</div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#22d3ee', marginBottom: '10px', wordBreak: 'break-all' }}>
                tunestream.co/{artistSlug}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="btn-secondary"
                  style={{
                    padding: '8px 10px',
                    borderRadius: '3px',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <RiFileCopyLine size={13} /> {copied ? 'Copied!' : 'Copy link'}
                </button>
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="btn-secondary"
                  style={{
                    padding: '8px 10px',
                    borderRadius: '3px',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <RiWhatsappLine size={14} color="#10b981" /> Share on WhatsApp
                </button>
              </div>
            </div>
          )}

          <h4 style={{ fontSize: '13.5px', fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>
            {isConsumer ? 'Jump right in' : 'Finish setting up'}
          </h4>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginBottom: '18px' }}>
            {checklist.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => goToDestination(item.path)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '11px 4px',
                  background: 'none',
                  border: 'none',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '13px', color: '#e2e8f0', fontWeight: 500 }}>
                  <span style={{ width: '14px', height: '14px', border: '1.5px solid rgba(255,255,255,0.35)', borderRadius: '3px', display: 'inline-block', flexShrink: 0 }} />
                  {item.label}
                </span>
                {item.badge && (
                  <span style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: '#10b981',
                    background: 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    borderRadius: '3px',
                    padding: '2px 7px',
                    whiteSpace: 'nowrap',
                  }}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => goToDestination(isConsumer ? '/?view=listen' : '/dashboard')}
            className="btn-primary"
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: '3px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {isConsumer ? 'Start listening' : 'Go to dashboard'}
          </button>
        </div>
      )}
    </div>
  );
}
