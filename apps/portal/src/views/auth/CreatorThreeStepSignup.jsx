import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RiArrowLeftLine, RiArrowRightLine, RiCheckFill } from 'react-icons/ri';
import { authApi, tokenStore } from '../../lib/api.js';
import { reconcileUserApps } from '../../lib/activatedApps.js';
import { useRegion } from '../../RegionContext.jsx';
import { PERSONA_DASHBOARDS } from './RegisterView.jsx';

const QUICK_PERSONAS = [
  { key: 'creator', label: 'Artist / Producer', noun: 'artist', promise: 'Upload your music and get paid, with splits sorted.' },
  { key: 'podcaster', label: 'Podcaster', noun: 'podcaster', promise: 'Publish your show and find sponsors.' },
  { key: 'label', label: 'Label', noun: 'label', promise: 'Manage your artists and catalog in one place.' },
  { key: 'dj', label: 'DJ', noun: 'DJ', promise: 'Get music for your sets with clearances sorted.' },
  { key: 'studio', label: 'Music Supervisor', noun: 'supervisor', promise: 'Post a music request and get tracks to license.' },
  { key: 'media', label: 'Media House', noun: 'media house', promise: 'Get cleared music for your broadcasts.' },
  { key: 'corporate', label: 'Brand', noun: 'brand', promise: 'Sponsor music and reach listeners in audio.' },
  { key: 'consumer', label: 'Listener', noun: 'listener', promise: 'Stream music and tip the artists you love.' },
];

const normalizeQuickPersona = (raw) => {
  const cleaned = String(raw || '').trim().toLowerCase();
  if (!cleaned) return 'creator';
  if (cleaned === 'supervisor' || cleaned === 'supervisors' || cleaned === 'exec' || cleaned === 'sync') return 'studio';
  if (cleaned === 'media-house' || cleaned === 'media_house' || cleaned === 'media house' || cleaned === 'media houses') return 'media';
  if (cleaned === 'brand' || cleaned === 'brands' || cleaned === 'corporates' || cleaned === 'enterprise') return 'corporate';
  if (cleaned === 'listener' || cleaned === 'listeners' || cleaned === 'fan' || cleaned === 'fans') return 'consumer';
  if (cleaned === 'artist' || cleaned === 'artists' || cleaned === 'producer' || cleaned === 'producers' || cleaned === 'songwriter' || cleaned === 'songwriters') return 'creator';
  if (cleaned === 'labels' || cleaned === 'record label' || cleaned === 'record labels') return 'label';
  if (cleaned === 'djs' || cleaned === 'curator') return 'dj';
  if (cleaned === 'podcasts' || cleaned === 'podcasters' || cleaned === 'podcast') return 'podcaster';
  return QUICK_PERSONAS.some((p) => p.key === cleaned) ? cleaned : 'creator';
};

export default function CreatorThreeStepSignup({
  onLogin,
  clearSignupMemory,
  initialPersona = 'creator',
  hasExplicitUrlRole = false,
  onClose,
}) {
  const navigate = useNavigate();
  const { country } = useRegion();
  const isWestern = ['US', 'GB', 'EU'].includes(country);

  const normalizedInitial = normalizeQuickPersona(initialPersona);

  const [selectedPersona, setSelectedPersona] = useState(normalizedInitial);

  // If ?role= is in the URL, skip the Role step and go straight to Create Account.
  // Otherwise: Step 1 = Choose role, Step 2 = Create account.
  const [step, setStep] = useState(hasExplicitUrlRole ? 2 : 1);

  useEffect(() => {
    setSelectedPersona(normalizeQuickPersona(initialPersona));
    if (hasExplicitUrlRole) {
      setStep(2);
    }
  }, [initialPersona, hasExplicitUrlRole]);
  const totalSteps = hasExplicitUrlRole ? 1 : 2;
  const displayStep = hasExplicitUrlRole ? 1 : step;

  const [fullName, setFullName] = useState('');
  const [authTab, setAuthTab] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const personaMeta = QUICK_PERSONAS.find((p) => p.key === selectedPersona) || QUICK_PERSONAS[0];

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }

    const identifier = authTab === 'email' ? email.trim() : phone.trim();
    if (!identifier) {
      setErrorMsg(authTab === 'email' ? 'Please enter your email address.' : 'Please enter your phone number.');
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

      const regRes = await authApi.register({
        email: derivedEmail,
        phone: authTab === 'phone' ? phone.trim() : undefined,
        password,
        name: fullName.trim(),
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
      localStorage.setItem('tunemavens_show_onboarding_checklist', '1');
      onLogin(reconcileUserApps(regRes.user));
      clearSignupMemory();

      const params = new URLSearchParams(window.location.hash.split('?')[1] || window.location.search);
      const targetTab = params.get('tab') || sessionStorage.getItem('preferred_dashboard_tab');
      const resolvedTab = targetTab || PERSONA_DASHBOARDS[selectedPersona] || 'home';
      try {
        sessionStorage.removeItem('preferred_dashboard_tab');
      } catch (_) {}
      navigate(`/dashboard?tab=${resolvedTab}`);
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

  return (
    <div className="auth-modal-card" style={{ cursor: 'default', textAlign: 'left' }} data-testid="register-card">
      {onClose && (
        <button
          type="button"
          className="auth-close"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
      )}

      {/* Branded Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', paddingRight: onClose ? '24px' : 0 }}>
        {!hasExplicitUrlRole && step === 2 ? (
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
            <img src="/favicon.png" alt="TuneMavens" style={{ width: '24px', height: '24px', borderRadius: '3px' }} />
            <span style={{ fontWeight: 800, fontSize: '15px', color: '#fff', fontFamily: 'Sansation, sans-serif' }}>
              TuneMavens
            </span>
          </div>
        )}
        {totalSteps > 1 && (
          <span style={{ fontSize: '12px', color: 'var(--mu)', fontWeight: 600 }}>
            Step {displayStep} of {totalSteps}
          </span>
        )}
      </div>

      {/* Progress bar only when > 1 step */}
      {totalSteps > 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '20px' }}>
          {[1, 2].map((s) => (
            <div
              key={s}
              style={{
                height: '4px',
                borderRadius: '2px',
                background: s <= displayStep ? 'linear-gradient(90deg, #22d3ee, #10b981)' : 'rgba(255,255,255,0.1)',
                transition: 'background 0.25s ease',
              }}
            />
          ))}
        </div>
      )}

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

      {/* STEP 1 (only when no ?role= in URL): Choose your role */}
      {step === 1 && !hasExplicitUrlRole && (
        <div data-testid="register-role-step">
          <h3 style={{ fontSize: '21px', fontWeight: 800, margin: '0 0 4px', color: '#fff', fontFamily: 'Sansation, sans-serif' }}>
            I am a…
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--mu)', margin: '0 0 14px' }}>
            Pick your role so we can set up your dashboard.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
            {QUICK_PERSONAS.map((p) => {
              const active = p.key === selectedPersona;
              return (
                <button
                  key={p.key}
                  type="button"
                  data-testid={`register-role-${p.key}`}
                  onClick={() => {
                    setSelectedPersona(p.key);
                    setErrorMsg('');
                  }}
                  style={{
                    padding: '10px',
                    borderRadius: '6px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    border: active ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.12)',
                    background: active ? 'rgba(34, 211, 238, 0.14)' : 'rgba(255,255,255,0.03)',
                    color: '#fff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', fontWeight: 700, color: active ? '#22d3ee' : '#fff' }}>
                    <span>{p.label}</span>
                    {active && <RiCheckFill size={15} />}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="register-role-continue"
            onClick={() => setStep(2)}
            className="btn-primary"
            style={{
              width: '100%',
              padding: '11px',
              fontSize: '14px',
              fontWeight: 700,
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <span>Continue as {personaMeta.label}</span>
            <RiArrowRightLine size={16} />
          </button>

          <p style={{ fontSize: '12px', color: 'var(--mu)', marginTop: '12px', textAlign: 'center', marginBottom: 0 }}>
            Investor? <Link to="/for/vc#inquiry" style={{ color: 'var(--cyan)', textDecoration: 'underline' }}>Request an invite</Link>
          </p>
        </div>
      )}

      {/* STEP 2 (or Step 1 when ?role= is in URL): Create Account */}
      {step === 2 && (
        <form onSubmit={handleCreateAccount} data-testid="register-create-account-step">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(34, 211, 238, 0.08)',
              border: '1px solid rgba(34, 211, 238, 0.28)',
              borderRadius: '4px',
              padding: '8px 12px',
              marginBottom: '14px',
              fontSize: '12.5px',
            }}
          >
            <span style={{ color: '#e2e8f0' }}>
              Joining as <strong style={{ color: '#22d3ee' }}>{personaMeta.label}</strong>
            </span>
            <Link
              to="/for"
              style={{ color: '#22d3ee', fontSize: '12px', fontWeight: 600, textDecoration: 'underline' }}
            >
              Change
            </Link>
          </div>

          <h3 style={{ fontSize: '21px', fontWeight: 800, margin: '0 0 4px', color: '#fff', fontFamily: 'Sansation, sans-serif' }}>
            Create your account
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--mu)', margin: '0 0 14px' }}>
            {personaMeta.promise}
          </p>

          <div className="form-group" style={{ marginBottom: '12px' }}>
            <label className="form-label" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#e2e8f0', marginBottom: '5px' }}>
              Name
            </label>
            <input
              type="text"
              className="form-control"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Doe"
              autoComplete="name"
              required
              style={{ fontSize: '13.5px', padding: '10px 12px', borderRadius: '3px' }}
            />
          </div>

          {/* Email / Phone toggle */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', padding: '3px', borderRadius: '3px', marginBottom: '12px' }}>
            <button
              type="button"
              onClick={() => { setAuthTab('email'); setErrorMsg(''); }}
              style={{
                padding: '7px 10px',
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
                padding: '7px 10px',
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
                required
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
                required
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
                required
                style={{ fontSize: '13.5px', padding: '10px 60px 10px 12px', borderRadius: '3px' }}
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
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', marginBottom: '16px' }}>
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              style={{ marginTop: '2px', accentColor: 'var(--cyan)' }}
            />
            <span style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: 1.4 }}>
              I agree to the{' '}
              <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan)', textDecoration: 'underline' }}>
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--cyan)', textDecoration: 'underline' }}>
                Privacy Policy
              </a>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            data-testid="register-submit"
            className="btn-primary"
            style={{
              width: '100%',
              padding: '11px',
              fontSize: '14px',
              fontWeight: 700,
              borderRadius: '4px',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>

          <p style={{ fontSize: '11.5px', color: 'var(--mu)', marginTop: '10px', textAlign: 'center', marginBottom: 0 }}>
            You can finish your profile and payout details anytime inside your dashboard.
          </p>
        </form>
      )}

      <p style={{ fontSize: '12px', color: 'var(--mu)', marginTop: '16px', textAlign: 'center', marginBottom: 0 }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: 600 }}>
          Log in here
        </Link>
      </p>
    </div>
  );
}
