import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { RiRefreshFill } from 'react-icons/ri'
import { authApi, tokenStore } from '../../lib/api.js'
import { reconcileUserApps } from '../../lib/activatedApps.js'

const KNOWN_ROLES = ['creator', 'label', 'dj', 'media_house', 'supervisor', 'consumer', 'corporate', 'podcaster', 'vc', 'affiliate'];
function resolvePersonaRole() {
  try {
    let r = new URLSearchParams(window.location.search).get('role') || '';
    if (!r) {
      const stored = localStorage.getItem('tunemavens_active_persona');
      if (stored && stored !== 'consumer') {
        r = stored;
      }
    }
    if (!r) {
      const saved = JSON.parse(sessionStorage.getItem('signup_roles') || '[]');
      r = Array.isArray(saved) && saved[0] ? saved[0] : '';
    }
    r = String(r).toLowerCase().replace('-', '_');
    if (r === 'media') r = 'media_house';
    if (r === 'studio' || r === 'exec') r = 'supervisor';
    if (r === 'affiliates' || r === 'referrer') r = 'affiliate';
    return KNOWN_ROLES.includes(r) ? r : 'creator';
  } catch { return 'creator'; }
}

function getPersistedProfile(emailHint = '') {
  try {
    const clean = String(emailHint || '').trim().toLowerCase();
    const byEmail = JSON.parse(localStorage.getItem('tunemavens_persisted_profiles') || '{}');
    if (clean && byEmail[clean]) return byEmail[clean];
    const last = JSON.parse(localStorage.getItem('tunemavens_last_persisted_profile') || 'null');
    if (last && (!clean || String(last.email || '').toLowerCase() === clean)) return last;
  } catch (_) {}
  return null;
}

function savePersistedProfile(u) {
  if (!u || !u.email) return;
  try {
    const clean = String(u.email).trim().toLowerCase();
    const record = {
      name: u.name || '',
      email: clean,
      brand_name: u.brand_name || '',
      country: u.country || 'KE',
      bio: u.bio || '',
      role: u.role || 'creator',
    };
    const byEmail = JSON.parse(localStorage.getItem('tunemavens_persisted_profiles') || '{}');
    byEmail[clean] = { ...(byEmail[clean] || {}), ...record };
    localStorage.setItem('tunemavens_persisted_profiles', JSON.stringify(byEmail));
    localStorage.setItem('tunemavens_last_persisted_profile', JSON.stringify(byEmail[clean]));
    localStorage.setItem('tunemavens_last_persisted_email', clean);
  } catch (_) {}
}

export default function LoginView({ onLogin }) {
  const navigate = useNavigate();
  const [emailVal, setEmailVal] = useState(() => {
    try {
      return localStorage.getItem('tunemavens_last_persisted_email') || '';
    } catch {
      return '';
    }
  });
  const [passwordVal, setPasswordVal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    const cleanEmail = (emailVal || '').trim().toLowerCase();
    try {
      const { user, access_token } = await authApi.login({ email: cleanEmail, password: passwordVal });
      if (access_token) {
        tokenStore.set(access_token);
      }
      if (user) {
        savePersistedProfile(user);
        onLogin(reconcileUserApps(user));
        const params = new URLSearchParams(window.location.hash.split('?')[1] || window.location.search);
        const targetTab = params.get('tab') || sessionStorage.getItem('preferred_dashboard_tab');
        try {
          sessionStorage.removeItem('preferred_dashboard_tab');
        } catch (_) {}
        navigate(targetTab ? `/dashboard?tab=${targetTab}` : '/dashboard');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Invalid email or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-modal-card" style={{ cursor: 'default' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1 }}>
          <img src="/favicon.png" alt="TuneMavens Icon" style={{ width: '42px', height: '42px', display: 'block' }} />
          <span style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: '#00f0ff', marginTop: '2px', alignSelf: 'flex-end' }}>beta</span>
        </div>
      </div>
      <div className="auth-header" style={{ marginBottom: '16px' }}>
        <h3 style={{ fontSize: '19px', fontWeight: '800', margin: '0 0 4px', color: '#fff', textAlign: 'center' }}>Log In to TuneMavens</h3>
        <p style={{ fontSize: '12px', color: 'var(--mu)', textAlign: 'center', margin: 0 }}>Access your unified creator profile</p>
      </div>

      <form onSubmit={handleEmailSubmit}>
        <div className="form-group" style={{ marginBottom: '12px', textAlign: 'left' }}>
          <label className="form-label" style={{ fontSize: '12px', marginBottom: '4px', display: 'block', color: 'var(--mu)' }}>Email Address</label>
          <input 
            type="email" 
            placeholder="name@example.com" 
            value={emailVal} 
            onChange={(e) => setEmailVal(e.target.value)} 
            className="form-control" 
            style={{ fontSize: '13px', padding: '8px 12px' }} 
            required 
          />
        </div>
        <div className="form-group" style={{ marginBottom: '20px', textAlign: 'left' }}>
          <label className="form-label" style={{ fontSize: '12px', marginBottom: '4px', display: 'block', color: 'var(--mu)' }}>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={passwordVal}
            onChange={(e) => setPasswordVal(e.target.value)}
            className="form-control"
            style={{ fontSize: '13px', padding: '8px 12px' }}
            required
            data-testid="login-password-input"
          />
        </div>
        {errorMsg && (
          <p data-testid="login-error" style={{ color: '#ff6b6b', fontSize: '12px', marginBottom: '12px' }}>{errorMsg}</p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary"
          style={{ width: '100%', padding: '10px', fontSize: '13px', fontWeight: '700', borderRadius: '4px', cursor: submitting ? 'wait' : 'pointer', opacity: submitting ? 0.7 : 1 }}
          data-testid="login-submit-button"
        >
          {submitting ? 'Logging in…' : 'Log In'}
        </button>
      </form>
      <p style={{ fontSize: '12px', color: 'var(--mu)', marginTop: '16px', textAlign: 'center', margin: '16px 0 0' }}>
        <Link to="/set-password" style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: '600' }}>Forgot your password?</Link><br />Don't have an account? <Link to="/register" style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: '600' }}>Register here</Link>
      </p>
    </div>
  );
}
