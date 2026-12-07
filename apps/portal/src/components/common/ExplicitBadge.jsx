import React from 'react';

/**
 * Checks whether a track or item is marked as containing explicit lyrics.
 */
export function isExplicit(item) {
  if (!item) return false;
  if (item.isExplicit === true || item.isExplicit === 'true') return true;
  const advisory = (item.contentAdvisory || item.advisory || item.explicit || '').toString().toLowerCase().trim();
  return advisory === 'explicit' || advisory === 'explicit lyrics' || advisory.includes('explicit');
}

/**
 * Checks whether a release (album, EP, single, collection) contains explicit lyrics.
 * A release is explicit if explicitly flagged, or if any of its tracks are explicit.
 */
export function isReleaseExplicit(release) {
  if (!release) return false;
  if (isExplicit(release)) return true;
  if (Array.isArray(release.tracks) && release.tracks.some(isExplicit)) return true;
  return false;
}

/**
 * Standard Explicit Badge Component
 * Renders the music industry standard explicit lyrics badge.
 * 
 * Supports:
 * - 'standard': Digital streaming [ E ] icon (Apple Music / World Standards standard)
 * - 'cover': Authentic Parental Advisory Explicit Content sticker for album cover artwork
 * - 'cover-icon': High-contrast [ E ] icon with white border on dark background
 * - 'pill': [ E ] EXPLICIT badge
 * 
 * @param {'xs'|'sm'|'md'|'lg'} size - Badge dimensions
 * @param {'standard'|'cover'|'parental-advisory'|'cover-icon'|'pill'} variant - Visual design style
 * @param {boolean} showLabel - Whether to display "Explicit" text alongside the mark
 * @param {object} style - Optional CSS overrides
 * @param {string} title - Tooltip string
 */
export default function ExplicitBadge({
  size = 'md',
  variant = 'standard',
  showLabel = false,
  style = {},
  title = 'Explicit Content: Contains explicit lyrics'
}) {
  const sizeMap = {
    xs: { width: 13, height: 13, fontSize: '8.5px', radius: 2 },
    sm: { width: 15, height: 15, fontSize: '9.5px', radius: 2.5 },
    md: { width: 17, height: 17, fontSize: '11px', radius: 3 },
    lg: { width: 22, height: 22, fontSize: '13px', radius: 3.5 }
  };

  const s = sizeMap[size] || sizeMap.md;

  // 1. ALBUM COVER BADGE — SIMPLY SAYS 'explicit'
  if (variant === 'cover' || variant === 'parental-advisory' || variant === 'cover-icon') {
    const isSmall = size === 'xs' || size === 'sm';
    return (
      <span
        title={title}
        aria-label="explicit"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000000',
          color: '#ffffff',
          border: '1px solid rgba(255, 255, 255, 0.8)',
          borderRadius: `${s.radius}px`,
          padding: isSmall ? '2px 6px' : '3px 8px',
          fontSize: isSmall ? '9px' : '10.5px',
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: '0.3px',
          textTransform: 'lowercase',
          boxShadow: '0 2px 6px rgba(0,0,0,0.85)',
          userSelect: 'none',
          flexShrink: 0,
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          ...style
        }}
      >
        explicit
      </span>
    );
  }

  // 2. PILL / INLINE BADGE — SIMPLY SAYS 'explicit'
  if (showLabel || variant === 'pill') {
    return (
      <span
        title={title}
        aria-label="explicit"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2px 7px',
          background: 'rgba(239, 68, 68, 0.16)',
          border: '1px solid rgba(239, 68, 68, 0.45)',
          borderRadius: '3px',
          color: '#fca5a5',
          fontSize: size === 'xs' ? '9px' : '10.5px',
          fontWeight: 800,
          letterSpacing: '0.3px',
          textTransform: 'lowercase',
          userSelect: 'none',
          lineHeight: 1.1,
          flexShrink: 0,
          ...style
        }}
      >
        explicit
      </span>
    );
  }

  // 3. STANDARD INLINE BADGE — SIMPLY SAYS 'explicit'
  return (
    <span
      title={title}
      aria-label="explicit"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#e2e8f0',
        color: '#090d16',
        fontWeight: 800,
        fontSize: size === 'xs' ? '9px' : '10px',
        lineHeight: 1,
        padding: size === 'xs' ? '2px 5px' : '2px 7px',
        borderRadius: `${s.radius}px`,
        userSelect: 'none',
        flexShrink: 0,
        letterSpacing: '0.2px',
        textTransform: 'lowercase',
        verticalAlign: 'middle',
        boxShadow: '0 1px 3px rgba(0,0,0,0.5)',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        ...style
      }}
    >
      explicit
    </span>
  );
}
