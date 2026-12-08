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

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
        <img src={smLogo} alt="SyncMavens Logo" style={{ height: '34px', width: 'auto', display: 'block' }} />
      </div>
      <div className="auth-header" style={{ marginBottom: '16px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '800', margin: '0 0 6px', color: '#fff', textAlign: 'center' }}>Create your SyncMavens account</h3>
        <p style={{ fontSize: '12.5px', color: 'var(--mu, #94a3b8)', textAlign: 'center', margin: 0 }}>Post music briefs or submit tracks to supervisors.</p>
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
        <div className="form-group" style={{ marginBottom: '14px', textAlign: 'left' }}>
          <label className="auth-form-label">Full Name</label>
          <input 
            type="text" 
            placeholder="Your full name" 
            value={name} 
            onChange={e => setName(e.target.value)} 
            className="auth-form-input"
            required 
          />
        </div>

        <div className="form-group" style={{ marginBottom: '14px', textAlign: 'left' }}>
          <label className="auth-form-label">Email Address</label>
          <input 
            type="email" 
            placeholder="name@example.com" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            className="auth-form-input"
            required 
          />
        </div>

        <div className="form-group" style={{ marginBottom: '16px', textAlign: 'left' }}>
          <label className="auth-form-label">Password (8+ characters)</label>
          <input 
            type="password" 
            placeholder="••••••••" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            className="auth-form-input"
            required 
          />
        </div>

        <div className="auth-legal-box">
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontSize: '11.5px', color: '#cbd5e1', lineHeight: '1.45', margin: 0 }}>
            <input
              type="checkbox"
              checked={agreedLegal}
              onChange={e => setAgreedLegal(e.target.checked)}
              required
              style={{ marginTop: '2px', accentColor: 'var(--accent-green, #10b981)', cursor: 'pointer' }}
            />
            <span>
              I have read and agree to the{' '}
              <Link to="/terms" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-green, #10b981)', textDecoration: 'underline' }}>
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-green, #10b981)', textDecoration: 'underline' }}>
                Privacy Policy
              </Link>
              .
            </span>
          </label>
        </div>

        {errorMsg && (
          <div className="auth-error-banner">{errorMsg}</div>
        )}

        <button 
          type="submit" 
          disabled={submitting || !agreedLegal}
          className="btn-primary" 
          style={{ 
            width: '100%', 
            padding: '11px 16px', 
            fontSize: '13.5px', 
            cursor: submitting || !agreedLegal ? 'not-allowed' : 'pointer',
            opacity: agreedLegal ? 1 : 0.6
          }}
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p style={{ fontSize: '12.5px', color: 'var(--mu, #94a3b8)', textAlign: 'center', margin: '18px 0 0' }}>
        Already have an account? <Link to="/login" style={{ color: 'var(--accent-green, #10b981)', textDecoration: 'none', fontWeight: '600' }}>Log in here</Link>
      </p>
    </div>
  );
}
