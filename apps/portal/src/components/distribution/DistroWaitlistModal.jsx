import React, { useState, useEffect } from 'react';
import { RiCloseLine, RiCheckLine, RiRocketLine } from 'react-icons/ri';
import { distroApi } from '../../lib/api.js';

export default function DistroWaitlistModal({
  isOpen,
  onClose,
  feature = 'both', // 'global_distribution' | 'isrc_issuance' | 'publishing' | 'both' | 'all'
  sessionUser = null,
  defaultNotes = '',
}) {
  const [name, setName] = useState(sessionUser?.name || '');
  const [email, setEmail] = useState(sessionUser?.email || '');
  const [selectedFeature, setSelectedFeature] = useState(feature);
  const [notes, setNotes] = useState(defaultNotes || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedFeature(feature || 'both');
      if (sessionUser?.name && !name) setName(sessionUser.name);
      if (sessionUser?.email && !email) setEmail(sessionUser.email);
      if (defaultNotes) setNotes(defaultNotes);
      setError('');
      setSuccess(false);
    }
  }, [isOpen, feature, defaultNotes]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await distroApi.joinWaitlist({
        name: name.trim(),
        email: email.trim(),
        feature: selectedFeature,
        role: sessionUser?.role || 'creator',
        notes: notes.trim() || undefined,
      });
      setSuccess(true);
    } catch (err) {
      setError(err?.message || 'Could not join waitlist. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: 'rgba(3, 7, 18, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#0f1224',
          border: '1px solid rgba(34, 211, 238, 0.3)',
          borderRadius: '3px',
          padding: '24px',
          color: '#f1f5f9',
          position: 'relative',
          boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
        }}
      >
        <button
          type="button"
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
            padding: '4px',
          }}
        >
          <RiCloseLine size={18} />
        </button>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 9px', borderRadius: '3px', background: 'rgba(245, 158, 11, 0.14)', border: '1px solid rgba(245, 158, 11, 0.35)', color: '#fbbf24', fontSize: '11px', fontWeight: 700, marginBottom: '12px' }}>
          <RiRocketLine size={13} /> Coming Q1/Q2 Next Year · Early Access Waitlist
        </div>

        <h3 style={{ fontSize: '18px', fontWeight: 800, margin: '0 0 6px', color: '#fff', fontFamily: 'Sansation, sans-serif' }}>
          {selectedFeature === 'publishing'
            ? 'Join the Publishing Waitlist'
            : selectedFeature === 'all'
              ? 'Join the Distribution & Publishing Waitlist'
              : 'Join the Distribution & ISRC Waitlist'}
        </h3>
        <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: '0 0 16px', lineHeight: 1.5 }}>
          {selectedFeature === 'publishing' ? (
            <>
              TuneMavens Publishing Administration (155+ PRO/CMO societies, CWR delivery &amp; global royalty collection) should be available in the <strong style={{ color: '#fbbf24' }}>first/second quarter next year (Q1/Q2 2027)</strong>. Join the waitlist to be notified first via Smart CRM.
            </>
          ) : selectedFeature === 'all' ? (
            <>
              Distribution on <strong style={{ color: '#10b981' }}>TuneMavens (TuneStream)</strong> is live now. External global DSP distribution, official ISRC issuance, and Publishing Administration should be available in the <strong style={{ color: '#fbbf24' }}>first/second quarter next year (Q1/Q2 2027)</strong>—join the waitlist to be notified first via Smart CRM.
            </>
          ) : (
            <>
              Distribution on <strong style={{ color: '#10b981' }}>TuneMavens (TuneStream)</strong> is live now. External global DSP distribution and official ISRC issuance should be available in the <strong style={{ color: '#fbbf24' }}>first/second quarter next year (Q1/Q2 2027)</strong>—join the waitlist to get notified first via Smart CRM.
            </>
          )}
        </p>

        {success ? (
          <div style={{ padding: '16px', borderRadius: '3px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', textAlign: 'center' }}>
            <RiCheckLine size={26} color="#10b981" style={{ marginBottom: '6px' }} />
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>
              You&apos;re on the waitlist!
            </div>
            <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '0 0 14px' }}>
              Your request has been saved to our Smart CRM. We&apos;ll email {email} as soon as access opens.
            </p>
            <button type="button" onClick={onClose} className="btn-primary" style={{ padding: '8px 18px', borderRadius: '3px', fontSize: '12.5px' }}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.14)', border: '1px solid rgba(239, 68, 68, 0.45)', color: '#fecaca', borderRadius: '3px', padding: '8px 10px', fontSize: '12px', marginBottom: '12px' }}>
                {error}
              </div>
            )}

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '5px' }}>
                Waitlist For
              </label>
              <select
                value={selectedFeature}
                onChange={(e) => setSelectedFeature(e.target.value)}
                className="form-control"
                style={{ fontSize: '13px', padding: '9px 10px', borderRadius: '3px', background: '#090d1a', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.14)', width: '100%' }}
              >
                <option value="both">Both Global DSP Distribution &amp; Official ISRC Codes</option>
                <option value="global_distribution">External Global DSP Distribution (Spotify, Apple Music, Boomplay, etc.)</option>
                <option value="isrc_issuance">Official ISRC Code Issuance</option>
                <option value="publishing">Publishing Administration (155+ PROs/CMOs &amp; CWR)</option>
                <option value="all">All: Global DSP Distribution, ISRC &amp; Publishing</option>
              </select>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '5px' }}>
                Name / Artist / Label
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name or label"
                className="form-control"
                style={{ fontSize: '13px', padding: '9px 10px', borderRadius: '3px', width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '5px' }}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="form-control"
                style={{ fontSize: '13px', padding: '9px 10px', borderRadius: '3px', width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#cbd5e1', marginBottom: '5px' }}>
                Catalog Size / Notes (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. 12 singles, releasing next month"
                className="form-control"
                style={{ fontSize: '13px', padding: '9px 10px', borderRadius: '3px', width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ width: '100%', padding: '10px 14px', borderRadius: '3px', fontSize: '13.5px', fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer' }}
            >
              {submitting ? 'Saving to Smart CRM...' : 'Join Waitlist'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
