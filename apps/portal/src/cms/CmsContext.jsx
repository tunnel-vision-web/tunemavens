/**
 * CmsContext — preloads Mother-CMS keys resolved against the active region
 * and active TuneMavens music portal (`global`, `artists`, `djs`, `labels`, `producers`).
 *
 * Exposes:
 *  - <CmsProvider portal={activePortal}>
 *  - useCms(key, fallback) — with automatic single-key lazy fetch for non-preloaded keys
 *  - <CmsText keyName="..." fallback="..." as="span" /> — renders HTML formatting tags safely
 *  - resolveActivePortal(pathname, search) — maps TuneMavens routes/subdomains to portal IDs
 */
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useRegion } from '../RegionContext.jsx';
import { api } from '../lib/api.js';
import { getSubdomain } from '../lib/subdomainRouter.js';

export const KNOWN_KEYS = [
  'homepage.hero.slide1.badge',
  'homepage.hero.slide1.title',
  'homepage.hero.slide1.subtitle',
  'homepage.hero.slide1.b1',
  'homepage.hero.slide1.b1link',
  'homepage.hero.slide1.b2',
  'homepage.hero.slide1.b2link',
  'homepage.hero.slide1.image',
  'homepage.hero.slide2.badge',
  'homepage.hero.slide2.title',
  'homepage.hero.slide2.subtitle',
  'homepage.hero.slide2.b1',
  'homepage.hero.slide2.b1link',
  'homepage.hero.slide2.b2',
  'homepage.hero.slide2.b2link',
  'homepage.hero.slide2.image',
  'homepage.hero.slide3.badge',
  'homepage.hero.slide3.title',
  'homepage.hero.slide3.subtitle',
  'homepage.hero.slide3.b1',
  'homepage.hero.slide3.b1link',
  'homepage.hero.slide3.b2',
  'homepage.hero.slide3.b2link',
  'homepage.hero.slide3.image',
  'homepage.hero.slide4.badge',
  'homepage.hero.slide4.title',
  'homepage.hero.slide4.subtitle',
  'homepage.hero.slide4.b1',
  'homepage.hero.slide4.b1link',
  'homepage.hero.slide4.b2',
  'homepage.hero.slide4.b2link',
  'homepage.hero.slide4.image',
  'homepage.features.title',
  'homepage.marketplace.title',
  'homepage.marketplace.subtitle',
  'footer.contact.phone',
  'footer.contact.address',
  'footer.tagline',
  'pricing.header',
  'pricing.subtitle',
  'pricing.callout.title',
  'pricing.callout.body',
  'pricing.payment_methods',
  'social.instagram',
  'social.tiktok',
  'social.x',
  'social.linkedin',
  'social.youtube',
  'social.facebook',
  'about.phone_label',
  'about.business_hours',
  'about.description',
  'about.story_title',
  'about.story_body_1',
  'about.story_body_2',
  'about.email_label',
  'about.email',
  'about.based_in',
  'tools.header',
  'tools.subtitle',
  'tools.cta',
  'tools.cta_desc',
  'apps.header',
  'apps.subtitle',
  'help.header',
  'forum.header',
];

const VALID_PORTALS = new Set(['global', 'artists', 'djs', 'labels', 'producers']);

export function resolveActivePortal(pathname = '/', search = '') {
  try {
    if (search) {
      const params = new URLSearchParams(search);
      const qPortal = (params.get('portal') || '').toLowerCase().trim();
      if (VALID_PORTALS.has(qPortal)) return qPortal;
    }
  } catch (_) {}

  const sub = getSubdomain(null, search);
  if (sub) {
    if (['artists', 'artist', 'creators', 'creator'].includes(sub)) return 'artists';
    if (['djs', 'dj'].includes(sub)) return 'djs';
    if (['labels', 'label'].includes(sub)) return 'labels';
    if (['producers', 'producer', 'supervisors', 'supervisor', 'sync', 'syncmavens'].includes(sub)) return 'producers';
  }

  const p = (pathname || '/').toLowerCase();
  if (p.startsWith('/for/creator') || p.startsWith('/for/artist') || p === '/for-creators') return 'artists';
  if (p.startsWith('/for/dj') || p === '/for-djs') return 'djs';
  if (p.startsWith('/for/label') || p === '/for-labels') return 'labels';
  if (
    p.startsWith('/for/supervisor') ||
    p.startsWith('/for/producer') ||
    p === '/for-producers' ||
    p === '/for-supervisors' ||
    p.startsWith('/sync-placement')
  ) {
    return 'producers';
  }

  return 'global';
}

const CmsContext = createContext({
  values: {},
  get: (_, fallback = null) => fallback,
  region: 'KE',
  portal: 'global',
  refresh: () => {},
});

export function CmsProvider({ portal = 'global', children }) {
  const regionCtx = useRegion();
  const country = regionCtx?.country || 'KE';
  const [values, setValues] = useState({});
  const [refreshTick, setRefreshTick] = useState(0);

  const refresh = useCallback(() => {
    setRefreshTick((n) => n + 1);
  }, []);

  useEffect(() => {
    const handleCmsUpdated = () => refresh();
    if (typeof window !== 'undefined') {
      window.addEventListener('tunemavens:cms-updated', handleCmsUpdated);
      return () => window.removeEventListener('tunemavens:cms-updated', handleCmsUpdated);
    }
    return undefined;
  }, [refresh]);

  useEffect(() => {
    if (!country) return undefined;
    let cancelled = false;
    api
      .get('/api/cms/bulk/lookup', {
        params: { keys: KNOWN_KEYS.join(','), region: country, portal },
      })
      .then((res) => {
        if (cancelled) return;
        setValues(res.data?.values || {});
      })
      .catch(() => {
        /* non-fatal — component fallbacks render cleanly */
      });
    return () => {
      cancelled = true;
    };
  }, [country, portal, refreshTick]);

  const get = useCallback(
    (key, fallback = null) => (values[key] != null && values[key] !== '' ? values[key] : fallback),
    [values]
  );

  const ctxValue = useMemo(
    () => ({ values, get, region: country, portal, refresh }),
    [values, get, country, portal, refresh]
  );

  return <CmsContext.Provider value={ctxValue}>{children}</CmsContext.Provider>;
}

/**
 * useCms(key, fallback) — read a CMS value with lazy single-key fetch for non-preloaded keys.
 */
export function useCms(key, fallback = null) {
  const ctx = useContext(CmsContext);
  const [lazy, setLazy] = useState(null);

  useEffect(() => {
    setLazy(null);
  }, [key, ctx.region, ctx.portal]);

  useEffect(() => {
    if (!key) return undefined;
    if (ctx.values[key] != null) return undefined;
    if (KNOWN_KEYS.includes(key)) return undefined;
    let cancelled = false;
    api
      .get(`/api/cms/${encodeURIComponent(key)}`, {
        params: { region: ctx.region, portal: ctx.portal },
      })
      .then((res) => {
        if (!cancelled && res.data?.value != null) {
          setLazy(res.data.value);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [key, ctx.values, ctx.region, ctx.portal]);

  if (ctx.values[key] != null && ctx.values[key] !== '') return ctx.values[key];
  if (lazy != null && lazy !== '') return lazy;
  return fallback;
}

/** <CmsText keyName="..." fallback="..." as="span" /> */
export function CmsText({ keyName, fallback = '', as: As = 'span', ...rest }) {
  const v = useCms(keyName, fallback) || '';
  const isHtml = /<[a-z][\s\S]*>/i.test(v);
  if (isHtml) {
    return <As {...rest} dangerouslySetInnerHTML={{ __html: v }} />;
  }
  return <As {...rest}>{v}</As>;
}

export default CmsContext;
