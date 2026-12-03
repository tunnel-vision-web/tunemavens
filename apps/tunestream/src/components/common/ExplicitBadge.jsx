import React from 'react';

/**
 * Checks whether a track or item is marked as containing explicit lyrics.
 */
export function isExplicit(item) {
  if (!item) return false;
  if (item.isExplicit === true || item.isExplicit === 'true') return true;
  const advisory = (item.contentAdvisory || item.advisory || item.explicit || item.lyricsAdvisory || '').toString().toLowerCase().trim();
  if (advisory === 'explicit' || advisory === 'explicit lyrics' || advisory.includes('explicit')) return true;
  const title = (item.title || item.name || '').toString().toLowerCase();
  if (title.includes('[explicit]') || title.includes('(explicit)')) return true;
  return false;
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
 * TuneStream Explicit Badge Component
 * Renders the explicit lyrics badge over album/single artwork.
 * 
 * Supports:
 * - 'badge' / 'cover-pill': Small black-background badge labelled 'explicit' matching the 'album' badge width and design.
 * - 'cover' / 'parental-advisory': Authentic RIAA Parental Advisory Explicit Content box.
 * - 'standard': Streaming [ E ] square mark.
 * 
 * @param {'xs'|'sm'|'md'|'lg'} size - Dimensions
 * @param {'badge'|'cover'|'parental-advisory'|'standard'|'cover-icon'} variant - Style variant
 * @param {string} label - Text label (defaults to 'explicit')
 * @param {object} style - Inline CSS overrides
 * @param {string} title - Tooltip
 */
export default function ExplicitBadge({
  size = 'sm',
  variant = 'badge',
  label = 'explicit',
  style = {},
  title = 'Explicit Content: Contains explicit lyrics'
}) {
  const sizeMap = {
    xs: { fontSize: '8.5px', padding: '1px 5px', height: '16px', iconSize: '9px', radius: 2.5 },
    sm: { fontSize: '9px', padding: '2px 6px', height: '18px', iconSize: '10px', radius: 3 },
    md: { fontSize: '10px', padding: '3px 8px', height: '22px', iconSize: '12px', radius: 3 },
    lg: { fontSize: '12px', padding: '4px 10px', height: '26px', iconSize: '14px', radius: 4 }
  };

  const s = sizeMap[size] || sizeMap.sm;

  // All variants simply render 'explicit'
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
        border: '1px solid rgba(255, 255, 255, 0.75)',
        borderRadius: `${s.radius}px`,
        padding: s.padding,
        fontSize: s.fontSize,
        fontWeight: 800,
        letterSpacing: '0.3px',
        textTransform: 'lowercase',
        lineHeight: 1,
        userSelect: 'none',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.85)',
        width: 'fit-content',
        boxSizing: 'border-box',
        flexShrink: 0,
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        ...style
      }}
    >
      {label || 'explicit'}
    </span>
  );
}
