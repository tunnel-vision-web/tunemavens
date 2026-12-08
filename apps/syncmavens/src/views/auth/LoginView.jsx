import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { RiRefreshFill, RiCloseLine, RiCompass3Line, RiMusicFill } from 'react-icons/ri'
import { authApi, tokenStore } from '../../lib/api.js'
import { reconcileUserApps } from '../../lib/activatedApps.js'
import smLogo from '../../assets/syncmavens-logo.png'

export default function LoginView({ onLogin, onClose }) {
  const navigate = useNavigate();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailVal, setEmailVal] = useState('');
  const [passwordVal, setPasswordVal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [userJourney, setUserJourney] = useState('supervisor'); // 'supervisor' | 'creator'

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('Google sign-in is not available right now. Please sign in with your email and password.');
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const { user, access_token } = await authApi.login({ email: emailVal, password: passwordVal });
      if (access_token) tokenStore.set(access_token);
      if (user) {
        onLogin(reconcileUserApps(user));
        navigate('/dashboard');
      } else {
        setErrorMsg('Sign in failed. Please check your credentials.');
      }
    } catch (err) {
      setErrorMsg(err?.data?.detail || err?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-modal-card" style={{ cursor: 'default' }}>
      {/* Dismiss Button */}
      <button 
        type="button" 
        onClick={handleClose} 
        className="auth-modal-close-btn"
        aria-label="Close"
        style={{
          position: 'absolute',
          top: '14px',
          right: '14px',
          background: 'transparent',
          border: 'none',
          color: '#94a3b8',
          cursor: 'pointer',
          padding: '6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '4px',
          transition: 'all 0.15s ease'
        }}
      >
        <RiCloseLine size={20} />
      </button>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
        <img src={smLogo} alt="SyncMavens Logo" style={{ height: '34px', width: 'auto', display: 'block' }} />
      </div>
      <div className="auth-header" style={{ marginBottom: '16px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '800', margin: '0 0 6px', color: '#fff', textAlign: 'center' }}>Log in to SyncMavens</h3>
        <p style={{ fontSize: '12.5px', color: 'var(--mu, #94a3b8)', textAlign: 'center', margin: 0 }}>Post a brief or submit your tracks to music supervisors.</p>
      </div>

      {/* User Journey Scenario Selector */}
      <div className="role-scenario-toggle" title="Select your role in SyncMavens">
        <button
          type="button"
          className={`role-scenario-btn ${userJourney === 'supervisor' ? 'active' : ''}`}
          onClick={() => setUserJourney('supervisor')}
        >
          <RiCompass3Line size={13} /> Music Supervisor
        </button>
        <button
          type="button"
          className={`role-scenario-btn ${userJourney === 'creator' ? 'active' : ''}`}
          onClick={() => setUserJourney('creator')}
        >
          <RiMusicFill size={13} /> Artist / Rights-Holder
        </button>
      </div>

      <button 
        type="button"
        onClick={handleGoogleLogin} 
        className="google-sso-btn" 
        disabled={googleLoading}
      >
        {googleLoading ? (
          <>
            <RiRefreshFill size={14} className="spin-animation" />
            Connecting to Google...
          </>
        ) : (
          <>
            <span style={{ fontSize: '14px', fontWeight: 'bold' }}>G</span>
            Continue with Google
          </>
        )}
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
        <span style={{ fontSize: '11px', color: 'var(--mu, #94a3b8)' }}>or log in with email</span>
        <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
      </div>

      <form onSubmit={handleEmailSubmit}>
        <div className="form-group" style={{ marginBottom: '14px', textAlign: 'left' }}>
          <label className="auth-form-label">Email Address</label>
          <input 
            type="email" 
            placeholder="name@example.com" 
            value={emailVal} 
            onChange={(e) => setEmailVal(e.target.value)} 
            className="auth-form-input" 
            required 
          />
        </div>
        <div className="form-group" style={{ marginBottom: '18px', textAlign: 'left' }}>
          <label className="auth-form-label">Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={passwordVal}
            onChange={(e) => setPasswordVal(e.target.value)}
            className="auth-form-input" 
            required
            data-testid="login-password-input"
          />
        </div>
        {errorMsg && (
          <div data-testid="login-error" className="auth-error-banner">{errorMsg}</div>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary"
          style={{ width: '100%', padding: '11px 16px', fontSize: '13.5px', cursor: submitting ? 'wait' : 'pointer', opacity: submitting ? 0.7 : 1 }}
          data-testid="login-submit-button"
        >
          {submitting ? 'Logging in…' : `Log in as ${userJourney === 'supervisor' ? 'Music Supervisor' : 'Artist'}`}
        </button>
      </form>
      <p style={{ fontSize: '12.5px', color: 'var(--mu, #94a3b8)', textAlign: 'center', margin: '18px 0 0' }}>
        Don&apos;t have an account? <Link to="/register" style={{ color: 'var(--accent-green, #10b981)', textDecoration: 'none', fontWeight: '600' }}>Register here</Link>
      </p>
    </div>
  );
}
