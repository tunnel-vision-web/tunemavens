import React, { useState } from 'react';
import {
  RiAppleFill,
  RiGooglePlayFill,
  RiCloseFill,
  RiNotification3Fill,
  RiCheckboxCircleFill,
  RiSmartphoneFill,
} from 'react-icons/ri';
import { API_BASE } from '../../lib/api.js';

export default function AppComingSoonModal({
  isOpen,
  onClose,
  appName = 'TuneMavens Native App',
  initialPlatform = 'both',
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [platform, setPlatform] = useState(initialPlatform || 'both');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/crm/app-waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          app_name: appName,
          platform,
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.detail || 'Could not join waitlist.');
      setResult(out);
    } catch (err) {
      setError(err?.message || 'Could not join launch notification list.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(2, 6, 23, 0.84)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#0b1220',
          border: '1px solid rgba(0, 240, 255, 0.35)',
          borderRadius: '4px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
          overflow: 'hidden',
          color: '#f8fafc',
        }}
      >
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid #1e293b',
          background: '#070b16',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <RiSmartphoneFill size={20} color="#00f0ff" />
            <div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#fff' }}>
                {appName} — Coming Soon
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                Apple App Store &amp; Google Play Store
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <RiCloseFill size={20} />
          </button>
        </div>

        <div style={{ padding: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(0, 240, 255, 0.08)',
            border: '1px solid rgba(0, 240, 255, 0.25)',
            borderRadius: '4px',
            padding: '12px',
            marginBottom: '16px',
            fontSize: '12.5px',
            color: '#cbd5e1',
            lineHeight: 1.5,
          }}>
            <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
              <RiAppleFill size={18} color="#fff" />
              <RiGooglePlayFill size={18} color="#10b981" />
            </div>
            <div>
              Our native iOS &amp; Android apps should be available in the <strong style={{ color: '#fbbf24' }}>first/second quarter next year (Q1/Q2 2027)</strong>. Sign up below to be notified via <strong style={{ color: '#22d3ee' }}>Smart CRM</strong> the moment <strong style={{ color: '#fff' }}>{appName}</strong> drops on Google Play and the Apple App Store!
            </div>
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', color: '#fca5a5', padding: '9px 12px', borderRadius: '3px', fontSize: '12px', marginBottom: '12px' }}>
              {error}
            </div>
          )}

          {result ? (
            <div style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid #10b981', borderRadius: '4px', padding: '16px', textAlign: 'center' }}>
              <RiCheckboxCircleFill size={30} color="#10b981" style={{ marginBottom: '8px' }} />
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#34d399', marginBottom: '6px' }}>
                You&apos;re on the Smart CRM Launch List!
              </div>
              <p style={{ margin: '0 0 14px', fontSize: '12.5px', color: '#d1fae5' }}>
                {result.message}
              </p>
              <button
                type="button"
                onClick={() => { setResult(null); onClose(); }}
                style={{ background: '#10b981', color: '#04141a', border: 'none', borderRadius: '3px', padding: '9px 18px', fontWeight: 800, fontSize: '13px', cursor: 'pointer' }}
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: '3px', border: '1px solid #1e293b', background: '#060813', color: '#f8fafc', fontSize: '13px' }}
              />
              <input
                type="email"
                required
                placeholder="Email Address (for Store Launch Alert)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: '3px', border: '1px solid #1e293b', background: '#060813', color: '#f8fafc', fontSize: '13px' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <input
                  type="tel"
                  placeholder="WhatsApp Phone (Optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: '3px', border: '1px solid #1e293b', background: '#060813', color: '#f8fafc', fontSize: '13px' }}
                />
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '9px 12px', borderRadius: '3px', border: '1px solid #1e293b', background: '#060813', color: '#f8fafc', fontSize: '13px' }}
                >
                  <option value="both">Both iOS &amp; Android</option>
                  <option value="ios">Apple App Store (iOS)</option>
                  <option value="android">Google Play (Android)</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  background: '#00f0ff',
                  color: '#04141a',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '11px',
                  fontSize: '13.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  marginTop: '4px',
                }}
              >
                <RiNotification3Fill size={15} />
                {submitting ? 'Saving to Smart CRM...' : 'Notify Me on Launch'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
