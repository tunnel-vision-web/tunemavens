import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { RiCloseLine } from 'react-icons/ri'
import { authApi, tokenStore } from '../../lib/api.js'
import { reconcileUserApps } from '../../lib/activatedApps.js'
import smLogo from '../../assets/syncmavens-logo.png'
import { TUNEMAVENS_PERSONAS, getPersonaMeta, normalizeClientRole } from '../../data/personasCatalog.js'
import MavenPersonaSelector, { resolvePendingPersona, sanitizeRolesForSubmit } from '../../../../../shared/components/auth/MavenPersonaSelector.jsx'

export default function RegisterView({ onLogin, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const paramRole = searchParams.get('persona') || searchParams.get('role');
  
  const initialPendingPersona = resolvePendingPersona(location.search, 'creator');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(initialPendingPersona);
  const [portal, setPortal] = useState(getPersonaMeta(initialPendingPersona).portal || 'music');
  const [selectedRoles, setSelectedRoles] = useState([initialPendingPersona]);
  const [agreedLegal, setAgreedLegal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (paramRole) {
      const norm = normalizeClientRole(paramRole);
      if (TUNEMAVENS_PERSONAS.some((p) => p.key === norm)) {
        setRole(norm);
        setPortal(getPersonaMeta(norm).portal || 'music');
        setSelectedRoles([norm]);
      }
    }
  }, [paramRole]);

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!agreedLegal) {
      setErrorMsg('Please read and agree to the Terms of Service and Privacy Policy to continue.');
      return;
    }
    if (!password || password.length < 8) {
      setErrorMsg('Please enter a password of at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const { persona: resolvedPrimaryPersona, roles: resolvedRoles } = sanitizeRolesForSubmit(
        selectedRoles,
        role,
        'creator'
      );
      const { user, access_token } = await authApi.register({
        email,
        password,
        name: name || (email.split('@')[0] || 'Sync User').replace(/^\w/, c => c.toUpperCase()),
        persona: resolvedPrimaryPersona,
        role: resolvedPrimaryPersona,
        roles: resolvedRoles,
        portal: portal || 'music',
      });
      if (access_token) tokenStore.set(access_token);
      user.role = resolvedPrimaryPersona;
      onLogin(reconcileUserApps(user));
      navigate('/dashboard');
    } catch (err) {
      if (err?.status === 409) {
        setErrorMsg('An account with this email already exists. Please log in.');
      } else {
        setErrorMsg(err?.data?.detail || err?.message || 'Registration failed. Please try again.');
      }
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

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
        <img src={smLogo} alt="SyncMavens Logo" style={{ height: '34px', width: 'auto', display: 'block' }} />
      </div>
      <div className="auth-header" style={{ marginBottom: '14px' }}>
        <h3 style={{ fontSize: '19px', fontWeight: '800', margin: '0 0 4px', color: '#fff', textAlign: 'center' }}>Start Free Sync Profile</h3>
        <p style={{ fontSize: '12px', color: 'var(--mu, #94a3b8)', textAlign: 'center', margin: 0 }}>Register and match your audio with dynamic briefs</p>
      </div>

      {/* Persona Selector & Maven AI Guide */}
      <MavenPersonaSelector
        persona={role}
        selectedRoles={selectedRoles}
        onSelectChange={(nextPersona, nextPortal) => {
          setRole(nextPersona);
          setPortal(nextPortal || 'music');
        }}
        onRolesChange={setSelectedRoles}
        compact
      />

      <form onSubmit={handleSubmit}>
        <div className="form-group" style={{ marginBottom: '12px', textAlign: 'left' }}>
          <label className="form-label" style={{ fontSize: '12px', marginBottom: '4px', display: 'block', color: 'var(--mu, #94a3b8)' }}>Full Name</label>
          <input 
            type="text" 
            placeholder="Aisha Okoro" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            className="form-control"
            style={{ fontSize: '13px', padding: '9px 12px', width: '100%', boxSizing: 'border-box', background: '#060813', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '3px', color: '#fff' }}
            required 
          />
        </div>

        <div className="form-group" style={{ marginBottom: '12px', textAlign: 'left' }}>
          <label className="form-label" style={{ fontSize: '12px', marginBottom: '4px', display: 'block', color: 'var(--mu, #94a3b8)' }}>Email Address</label>
          <input 
            type="email" 
            placeholder="name@example.com" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            className="form-control"
            style={{ fontSize: '13px', padding: '9px 12px', width: '100%', boxSizing: 'border-box', background: '#060813', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '3px', color: '#fff' }}
            required 
          />
        </div>

        <div className="form-group" style={{ marginBottom: '18px', textAlign: 'left' }}>
          <label className="form-label" style={{ fontSize: '12px', marginBottom: '4px', display: 'block', color: 'var(--mu, #94a3b8)' }}>Password</label>
          <input 
            type="password" 
            placeholder="••••••••" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            className="form-control"
            style={{ fontSize: '13px', padding: '9px 12px', width: '100%', boxSizing: 'border-box', background: '#060813', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '3px', color: '#fff' }}
            required 
          />
        </div>

        <div style={{ marginBottom: '16px', textAlign: 'left', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '3px' }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontSize: '11px', color: '#cbd5e1', lineHeight: '1.45', margin: 0 }}>
            <input
              type="checkbox"
              checked={agreedLegal}
              onChange={e => setAgreedLegal(e.target.checked)}
              required
              style={{ marginTop: '2px', accentColor: 'var(--accent-cyan, #00f2fe)', cursor: 'pointer' }}
            />
            <span>
              I have read and agree to the{' '}
              <Link to="/terms" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-cyan, #00f2fe)', textDecoration: 'underline' }}>
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-cyan, #00f2fe)', textDecoration: 'underline' }}>
                Privacy Policy
              </Link>
              , including commercial sync terms and data processing policies.
            </span>
          </label>
        </div>

        {errorMsg && (
          <p style={{ color: '#ff6b6b', fontSize: '12px', marginBottom: '12px' }}>{errorMsg}</p>
        )}

        <button 
          type="submit" 
          disabled={submitting || !agreedLegal}
          className="btn-primary" 
          style={{ 
            width: '100%', 
            padding: '10px', 
            fontSize: '13px', 
            background: 'var(--accent-cyan, #00f2fe)', 
            border: 'none', 
            color: '#000', 
            fontWeight: 'bold', 
            borderRadius: '3px', 
            cursor: submitting || !agreedLegal ? 'not-allowed' : 'pointer',
            opacity: agreedLegal ? 1 : 0.6
          }}
        >
          {submitting ? 'Creating account…' : 'Create Free Sync Account'}
        </button>
      </form>

      <p style={{ fontSize: '12px', color: 'var(--mu, #94a3b8)', marginTop: '16px', textAlign: 'center', margin: '16px 0 0' }}>
        Already have an account? <Link to="/login" style={{ color: 'var(--cyan, #00f2fe)', textDecoration: 'none', fontWeight: '600' }}>Log In here</Link>
      </p>
    </div>
  );
}
