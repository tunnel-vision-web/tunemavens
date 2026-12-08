import React from 'react';
import { RiCloseLine, RiPlayFill, RiUserAddLine, RiLoginBoxLine, RiHeadphoneLine } from 'react-icons/ri';

export default function PlaySignupPromptModal({
  isOpen,
  track,
  onClose,
  onSignup,
  onLogin,
}) {
  if (!isOpen) return null;

  const title = track?.title || 'this track';
  const artist = track?.artist || 'TuneStream Artist';
  const cover = track?.coverArt || track?.cover || '';

  return (
    <div
      onClick={onClose}
      data-testid="play-signup-prompt-modal"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        background: 'rgba(2, 6, 23, 0.82)',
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
          maxWidth: '430px',
          background: '#0b1022',
          border: '1px solid rgba(16, 185, 129, 0.45)',
          borderRadius: '8px',
          padding: '24px',
          color: '#f8fafc',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
          position: 'relative',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer',
            padding: '4px',
          }}
        >
          <RiCloseLine size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          {cover ? (
            <img
              src={cover}
              alt={title}
              style={{ width: '56px', height: '56px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
            />
          ) : (
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '6px',
                background: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <RiPlayFill size={24} color="#10b981" />
            </div>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              Ready to play
            </div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {title}
            </div>
            <div style={{ fontSize: '13px', color: '#94a3b8' }}>
              {artist}
            </div>
          </div>
        </div>

        <h3 style={{ margin: '0 0 8px', fontSize: '19px', fontWeight: 800, color: '#fff' }}>
          Create a free account to start listening
        </h3>
        <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: '#cbd5e1', lineHeight: 1.55 }}>
          Sign up in minutes for free ad-supported listening — no credit card or subscription required. We&apos;ll start playing <strong style={{ color: '#fff' }}>{title}</strong> right after you join.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            type="button"
            onClick={onSignup}
            data-testid="play-gate-signup-btn"
            style={{
              width: '100%',
              padding: '12px 16px',
              background: '#10b981',
              color: '#06120e',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <RiUserAddLine size={17} /> Create Your Free Account
          </button>

          <button
            type="button"
            onClick={onLogin}
            data-testid="play-gate-login-btn"
            style={{
              width: '100%',
              padding: '10px 16px',
              background: 'rgba(255, 255, 255, 0.05)',
              color: '#e2e8f0',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              borderRadius: '6px',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <RiLoginBoxLine size={16} /> Already have an account? Sign In
          </button>
        </div>

        <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '12px', color: '#94a3b8' }}>
          <RiHeadphoneLine size={14} color="#10b981" />
          <span>Free listening forever · Upgrade with credits anytime</span>
        </div>
      </div>
    </div>
  );
}
