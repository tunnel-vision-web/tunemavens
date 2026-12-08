/**
 * Tiny fetch wrapper for the TuneMavens backend (Phase 1).
 *
 * - Uses VITE_API_BASE_URL when set (production / deployed sandbox).
 * - Falls back to same-origin (works when the SPA is served behind the same
 *   ingress as the FastAPI app — i.e. via the Phase 1 nginx config in
 *   `backend/README.md`).
 * - `credentials: 'include'` so the HttpOnly access_token cookie is sent
 *   automatically once cross-subdomain cookies are configured in production.
 */
const PRODUCTION_API_URL = 'https://api.tunemavens.com';
const LOCAL_DEV_API_URL = 'http://localhost:8002';

export const getApiBase = () => {
  const envUrl =
    (typeof import.meta !== 'undefined' &&
      import.meta.env &&
      (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
    '';

  const isLocalHost =
    typeof window !== 'undefined' &&
    window.location &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (isLocalHost) {
    if (envUrl) {
      const cleanEnv = envUrl.replace(/\/$/, '');
      if (cleanEnv.includes('localhost') || cleanEnv.includes('127.0.0.1')) {
        return cleanEnv;
      }
    }
    return LOCAL_DEV_API_URL;
  }

  if (envUrl && !envUrl.includes('onrender.com')) {
    return envUrl.replace(/\/$/, '');
  }

  if (typeof window !== 'undefined' && window.location) {
    if (window.location.protocol === 'capacitor:' || window.location.protocol === 'file:') {
      return PRODUCTION_API_URL;
    }
    return PRODUCTION_API_URL;
  }
  return PRODUCTION_API_URL;
};

export const BASE = getApiBase();
export const API_BASE = BASE;

export const getIntermavenApiBase = () => {
  const envUrl =
    (typeof import.meta !== 'undefined' &&
      import.meta.env &&
      (import.meta.env.VITE_INTERMAVEN_API_URL || import.meta.env.VITE_INTERMAVEN_URL)) ||
    '';
  if (envUrl) return envUrl.replace(/\/$/, '');
  if (typeof window !== 'undefined' && window.location) {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return '';
    }
  }
  return 'https://intermaven.io';
};

// Token persistence helpers (for the Bearer-token fallback path when the
// cross-subdomain cookie isn't reachable, e.g. local dev across ports).
const TOKEN_KEY = 'tunemavens_token';
const _extractUrlSsoToken = () => {
  if (typeof window === 'undefined') return '';
  try {
    const path = `${window.location.pathname}${window.location.hash}`;
    if (path.includes('set-password') || path.includes('verify-email')) return '';
    const qs = window.location.search || (window.location.hash.includes('?') ? '?' + window.location.hash.split('?')[1] : '');
    const sp = new URLSearchParams(qs);
    if (sp.get('mode') === 'reset') return '';
    const tok = sp.get('token');
    if (tok && tok.split('.').length === 3) {
      sessionStorage.setItem(TOKEN_KEY, tok);
      localStorage.setItem(TOKEN_KEY, tok);
      return tok;
    }
  } catch (_) {}
  return '';
};
export const tokenStore = {
  get: () => 
    sessionStorage.getItem(TOKEN_KEY) || 
    localStorage.getItem(TOKEN_KEY) || 
    localStorage.getItem('token') || 
    sessionStorage.getItem('token') ||
    _extractUrlSsoToken() || '',
  set: (t) => {
    if (!t) return;
    sessionStorage.setItem(TOKEN_KEY, t);
    localStorage.setItem(TOKEN_KEY, t);
    setTimeout(() => { try { ensureMediaToken(); } catch (_) {} }, 0);
  },
  clear: () => {
    try { localStorage.removeItem('tm_media_token'); } catch (_) {}
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem('token');
    localStorage.removeItem('token');
  },
};

function handleUnauthorizedResponse(path) {
  if (path === '/api/auth/login' || path === '/api/auth/register' || path === '/api/auth/logout') {
    return;
  }
  tokenStore.clear();
  try { sessionStorage.removeItem('tunemavens_session'); } catch (_) {}
  try { sessionStorage.removeItem('tunestream_session'); } catch (_) {}
  try { localStorage.removeItem('tunemavens_saved_user'); } catch (_) {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tunemavens:unauthorized'));
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  // Auto-attach the Bearer token from sessionStorage if caller didn't pass one
  // explicitly. Keeps the cookie path working (production) while letting
  // local dev across ports authenticate via the stored token.
  const effectiveToken = token || tokenStore.get();
  if (effectiveToken) headers.Authorization = `Bearer ${effectiveToken}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    handleUnauthorizedResponse(path);
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_) {
    data = null;
  }
  if (!res.ok) {
    let msg = res.statusText;
    if (data?.detail) {
      if (Array.isArray(data.detail)) {
        msg = data.detail.map(e => {
          const locStr = e.loc ? e.loc.filter(x => x !== 'body').join('.') : '';
          return (locStr ? `${locStr}: ` : '') + e.msg;
        }).join('; ');
      } else if (typeof data.detail === 'string') {
        msg = data.detail;
      }
    }
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// --- Auth ---
export const authApi = {
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/api/auth/me', { token }),
  logout: (token) => request('/api/auth/logout', { method: 'POST', token }),
};

// --- Dashboard layout (§9.6) ---
export const dashboardApi = {
  getLayout: () => request('/api/dashboard/layout'),
  putLayout: (layout) =>
    request('/api/dashboard/layout', { method: 'PUT', body: { dashboard_layout: layout } }),
};

// --- Deals (§9.7) ---
export const dealsApi = {
  publishing: {
    list: (params = {}) => {
      const q = params.active_only ? '?active_only=true' : '';
      return request(`/api/deals/publishing${q}`);
    },
    create: (deal) => request('/api/deals/publishing', { method: 'POST', body: deal }),
  },
  distribution: {
    list: (params = {}) => {
      const q = params.active_only ? '?active_only=true' : '';
      return request(`/api/deals/distribution${q}`);
    },
    create: (deal) => request('/api/deals/distribution', { method: 'POST', body: deal }),
    negotiate: (proposal) => request('/api/deals/distribution/negotiate', { method: 'POST', body: proposal }),
  },
  catalogueAcquisitions: {
    list: () => request('/api/deals/catalogue-acquisitions'),
    create: (entry) =>
      request('/api/deals/catalogue-acquisitions', { method: 'POST', body: entry }),
    recoup: (id, payload) =>
      request(`/api/deals/catalogue-acquisitions/${encodeURIComponent(id)}/recoup`, { method: 'POST', body: payload }),
  },
};

// --- Contracts (negotiation + e-sign) ---
export const contractsApi = {
  list: () => request('/api/contracts'),
  get: (id) => request(`/api/contracts/${id}`),
  create: (payload) => request('/api/contracts', { method: 'POST', body: payload }),
  invite: (id, invite) => request(`/api/contracts/${id}/invite`, { method: 'POST', body: invite }),
  propose: (id, proposal) => request(`/api/contracts/${id}/propose`, { method: 'POST', body: proposal }),
  resolveProposal: (id, res) => request(`/api/contracts/${id}/resolve-proposal`, { method: 'POST', body: res }),
  sign: (id) => request(`/api/contracts/${id}/sign`, { method: 'POST' }),
  cancel: (id) => request(`/api/contracts/${id}/cancel`, { method: 'POST' }),
};

// --- Users (self-service: app activation, onboarding, recommendations) ---
export const usersApi = {
  listMyApps: () => request('/api/users/me/apps'),
  activateApp: (slug) => request('/api/users/me/apps', { method: 'POST', body: { slug } }),
  deactivateApp: (slug) => request(`/api/users/me/apps/${encodeURIComponent(slug)}`, { method: 'DELETE' }),
  syncApps: (apps) => request('/api/users/me/apps', { method: 'PUT', body: { apps } }),
  getOnboarding: () => request('/api/users/me/onboarding'),
  saveOnboarding: (payload) => request('/api/users/me/onboarding', { method: 'POST', body: payload }),
  logActivity: (event) => request('/api/users/me/activity', { method: 'POST', body: event }).catch(() => null),
  getRecommendations: (limit = 6) => request(`/api/users/me/recommendations?limit=${limit}`),
};

// --- Admin (admin role only) ---
export const adminApi = {
  becomeAdmin: () => request('/api/admin/become-admin', { method: 'POST' }),
  domainMappings: {
    list: () => request('/api/admin/domain-mappings'),
    create: (mapping) =>
      request('/api/admin/domain-mappings', { method: 'POST', body: mapping }),
    update: (id, patch) =>
      request(`/api/admin/domain-mappings/${id}`, { method: 'PUT', body: patch }),
    remove: (id) =>
      request(`/api/admin/domain-mappings/${id}`, { method: 'DELETE' }),
  },
};

// --- Social AI (creators & admins) ---
export const socialAiApi = {
  generateArt: (prompt, aspect_ratio = "1:1") =>
    request('/api/social-ai/generate-art', { method: 'POST', body: { prompt, aspect_ratio } }),
  generateVideo: (prompt, duration_seconds = 5) =>
    request('/api/social-ai/generate-video', { method: 'POST', body: { prompt, duration_seconds } }),
  listAssets: () =>
    request('/api/social-ai/assets'),
  updateAsset: (id, prompt) =>
    request(`/api/social-ai/assets/${id}`, { method: 'PUT', body: { prompt } }),
  deleteAsset: (id) =>
    request(`/api/social-ai/assets/${id}`, { method: 'DELETE' }),
};

// --- CRM (admins only) ---
export const crmApi = {
  createCampaign: (campaign) => request('/api/crm/campaigns', { method: 'POST', body: campaign }),
  listCampaigns: () => request('/api/crm/campaigns'),
  dispatchCampaign: (id) => request(`/api/crm/dispatch/${id}`, { method: 'POST' }),
};

// --- CMS Layouts & Rollbacks ---
export const cmsApi = {
  getLayout: (id) => request(`/api/cms/layouts/${id}`),
  updateLayout: (id, data) => request('/api/cms/layouts', { method: 'POST', body: { layout_id: id, data } }),
  getHistory: (id) => request(`/api/cms/layouts/${id}/history`),
  rollback: (id, version) => request(`/api/cms/layouts/${id}/rollback/${version}`, { method: 'POST' }),
};

// --- DJ Pool MVP & Clearance Hub ---
export const djPoolApi = {
  listTracks: () => request('/api/djpool/tracks'),
  addTrack: (payload) => request('/api/djpool/tracks', { method: 'POST', body: payload }),
  submitFeedback: (payload) => request('/api/djpool/feedback', { method: 'POST', body: payload }),
  downloadTrack: (id) => request(`/api/djpool/download/${id}`, { method: 'POST' }),
  submitClearance: (payload) => request('/api/djpool/clearance', { method: 'POST', body: payload }),
  listClearances: () => request('/api/djpool/clearance'),
  approveClearance: (requestId, status) => request(`/api/djpool/clearance/${requestId}/approve`, { method: 'POST', body: { status } }),
};

// --- Storage & Media Vault ---
export const storageApi = {
  uploadFile: async (file, mediaType = 'audio') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('media_type', mediaType);
    const token = tokenStore.get();
    const res = await fetch(`${BASE}/api/storage/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Upload failed');
    }
    return res.json();
  },
  listAssets: (mediaType = '') => request(`/api/storage/assets${mediaType ? `?media_type=${mediaType}` : ''}`),
  deleteAsset: (id) => request(`/api/storage/assets/${id}`, { method: 'DELETE' }),
};

// --- Catalogue & Artwork Management ---
export const catalogApi = {
  getTracks: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.all) qs.append('all', 'true');
    if (params.subdomain) qs.append('subdomain', params.subdomain);
    if (params.page) qs.append('page', params.page);
    if (params.limit) qs.append('limit', params.limit);
    const qStr = qs.toString();
    return request(`/api/catalog/tracks${qStr ? `?${qStr}` : ''}`);
  },
  getArtists: () => request('/api/catalog/artists'),
  getAlbums: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.subdomain) qs.append('subdomain', params.subdomain);
    const qStr = qs.toString();
    return request(`/api/catalog/albums${qStr ? `?${qStr}` : ''}`);
  },
  ingestTrack: (payload, subdomain = 'ndufo') => 
    request(`/api/catalog/tracks?subdomain=${encodeURIComponent(subdomain)}`, { method: 'POST', body: payload }),
  updateAlbumArtwork: (payload) => request('/api/catalog/albums/artwork', { method: 'POST', body: payload }),
  updateTrackAudio: (identifier, audioUrl, durationSeconds) => request(`/api/catalog/tracks/${encodeURIComponent(identifier)}/audio`, {
    method: 'PUT',
    body: { audio_url: audioUrl, duration_seconds: durationSeconds },
  }),
};

// --- Streaming, Consumer Audio & Tipping Engine (Phase 2) ---
export const streamApi = {
  tipArtist: (payload) => request('/api/stream/tip', { method: 'POST', body: payload }),
  tipCreator: (payload) => request('/api/stream/tip', { method: 'POST', body: payload }),
  getTipsHistory: () => request('/api/stream/tips/history'),
  logEvent: (payload) => request('/api/stream/event', { method: 'POST', body: payload }),
  getManifest: (identifier) => request(`/api/stream/manifest/${encodeURIComponent(identifier)}`),
  getLibrary: () => request('/api/stream/library'),
  getLiked: () => request('/api/stream/library/liked'),
  toggleLike: (trackId, trackData) => request('/api/stream/library/liked', { method: 'POST', body: { track_id: trackId, track_data: trackData } }),
  removeLiked: (trackId) => request(`/api/stream/library/liked/${encodeURIComponent(trackId)}`, { method: 'DELETE' }),
  getCrates: () => request('/api/stream/library/crates'),
  createCrate: (payload) => request('/api/stream/library/crates', { method: 'POST', body: payload }),
  deleteCrate: (crateId) => request(`/api/stream/library/crates/${encodeURIComponent(crateId)}`, { method: 'DELETE' }),
  addTrackToCrate: (crateId, trackId, trackData) => request(`/api/stream/library/crates/${encodeURIComponent(crateId)}/tracks`, { method: 'POST', body: { track_id: trackId, track_data: trackData } }),
  removeTrackFromCrate: (crateId, trackId) => request(`/api/stream/library/crates/${encodeURIComponent(crateId)}/tracks/${encodeURIComponent(trackId)}`, { method: 'DELETE' }),
  getHistory: () => request('/api/stream/library/history'),
  recordHistory: (payload) => request('/api/stream/library/history', { method: 'POST', body: payload }),
  getOfflineCache: () => request('/api/stream/offline-cache'),
  getOfflineManifest: (identifier) => request(`/api/stream/offline-cache/${encodeURIComponent(identifier)}`),
};

// --- Blog & Editorial Management ---
export const blogApi = {
  listArticles: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.category && params.category !== 'all') searchParams.append('category', params.category);
    if (params.search) searchParams.append('search', params.search);
    if (params.tag) searchParams.append('tag', params.tag);
    if (params.limit) searchParams.append('limit', params.limit);
    if (params.skip) searchParams.append('skip', params.skip);
    const qs = searchParams.toString();
    return request(`/api/blog/articles${qs ? `?${qs}` : ''}`);
  },
  getArticle: (slug) => request(`/api/blog/articles/${encodeURIComponent(slug)}`),
  addComment: (slug, payload) => request(`/api/blog/articles/${encodeURIComponent(slug)}/comments`, {
    method: 'POST',
    body: payload,
  }),
  likeComment: (commentId) => request(`/api/blog/comments/${encodeURIComponent(commentId)}/like`, {
    method: 'POST',
  }),
  clapArticle: (slug) => request(`/api/blog/articles/${encodeURIComponent(slug)}/clap`, {
    method: 'POST',
  }),
};

// --- Affiliate Program Management ---
export const affiliatesApi = {
  getMatrix: () => request('/api/affiliates/matrix'),
  apply: (payload) => request('/api/affiliates/apply', { method: 'POST', body: payload }),
  track: (refCode) => request(`/api/affiliates/track/${encodeURIComponent(refCode)}`),
  getMe: (ref = '') => request(`/api/affiliates/me${ref ? `?ref=${encodeURIComponent(ref)}` : ''}`),
  simulateConversion: (payload) => request('/api/affiliates/simulate-conversion', { method: 'POST', body: payload }),
  getNetwork: (refCode) => request(`/api/affiliates/network/${encodeURIComponent(refCode)}`),
  onboardUser: (payload) => request('/api/affiliates/onboard-user', { method: 'POST', body: payload }),
  getAcademy: (refCode) => request(`/api/affiliates/academy/${encodeURIComponent(refCode)}`),
  acknowledgeReading: (payload) => request('/api/affiliates/academy/acknowledge', { method: 'POST', body: payload }),
  admin: {
    getOverview: () => request('/api/affiliates/admin/overview'),
    getRoster: (params = {}) => {
      const q = new URLSearchParams();
      if (params.search) q.append('search', params.search);
      if (params.tier && params.tier !== 'all') q.append('tier', params.tier);
      if (params.status_filter && params.status_filter !== 'all') q.append('status_filter', params.status_filter);
      if (params.limit) q.append('limit', params.limit);
      const qs = q.toString();
      return request(`/api/affiliates/admin/roster${qs ? `?${qs}` : ''}`);
    },
    getLedger: (params = {}) => {
      const q = new URLSearchParams();
      if (params.ref) q.append('ref', params.ref);
      if (params.type_filter && params.type_filter !== 'all') q.append('type_filter', params.type_filter);
      if (params.limit) q.append('limit', params.limit);
      const qs = q.toString();
      return request(`/api/affiliates/admin/ledger${qs ? `?${qs}` : ''}`);
    },
    executePayout: (payload) => request('/api/affiliates/admin/payout', { method: 'POST', body: payload }),
    updateMatrix: (payload) => request('/api/affiliates/admin/matrix', { method: 'PUT', body: payload }),
    updateStatus: (affiliateId, params = {}) => {
      const q = new URLSearchParams();
      if (params.status_val) q.append('status_val', params.status_val);
      if (params.tier_val) q.append('tier_val', params.tier_val);
      return request(`/api/affiliates/admin/affiliate/${encodeURIComponent(affiliateId)}/status?${q.toString()}`, {
        method: 'PATCH'
      });
    }
  }
};


/**
 * Normalizes backend media and artwork URLs to support relative same-origin reverse-proxying.
 * Converts absolute http://localhost:8001/uploads/... or http://127.0.0.1:8001/... to /uploads/...
 */
export function normalizeMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  let trimmed = url.trim();
  if (trimmed.includes(':8002/api/uploads/') || trimmed.includes(':8001/api/uploads/')) {
    trimmed = trimmed.substring(trimmed.indexOf('/api/uploads/'));
  } else if (trimmed.includes(':8002/uploads/') || trimmed.includes(':8001/uploads/')) {
    trimmed = `/api${trimmed.substring(trimmed.indexOf('/uploads/'))}`;
  } else if (trimmed.includes(':8002/heroes/') || trimmed.includes(':8001/heroes/')) {
    trimmed = `/api${trimmed.substring(trimmed.indexOf('/heroes/'))}`;
  } else if (trimmed.includes(':8002/headers/') || trimmed.includes(':8001/headers/')) {
    trimmed = `/api${trimmed.substring(trimmed.indexOf('/headers/'))}`;
  } else if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/heroes/') || trimmed.startsWith('/headers/')) {
    trimmed = `/api${trimmed}`;
  }
  const apiBase = getApiBase();
  if (
    apiBase &&
    (trimmed.startsWith('/api/uploads/') ||
      trimmed.startsWith('/api/heroes/') ||
      trimmed.startsWith('/api/headers/') ||
      trimmed.startsWith('/uploads/') ||
      trimmed.startsWith('/heroes/') ||
      trimmed.startsWith('/headers/'))
  ) {
    return `${apiBase}${trimmed}`;
  }
  return trimmed;
}

/**
 * Resolves a reliable, browser-playable audio streaming URL for any track, episode, or mix.
 * Ensures relative endpoints (/api/stream/track/...) are prepended with the active backend origin
 * on live domains (e.g. tunestream.co -> https://tunemavens-backend.onrender.com).
 * Also maps missing /uploads/ audio files to the authoritative audio stream engine endpoint.
 */
function _resolveAudioStreamUrlBase(trackOrUrl) {
  const backendBase = getApiBase();

  if (!trackOrUrl) {
    return `${backendBase || ''}/api/stream/track/preview`;
  }

  let candidate = '';
  let identifier = '';

  if (typeof trackOrUrl === 'string') {
    candidate = trackOrUrl.trim();
  } else if (typeof trackOrUrl === 'object') {
    candidate = (
      trackOrUrl.audioUrl ||
      trackOrUrl.audio_url ||
      trackOrUrl.fileUrl ||
      trackOrUrl.streamUrl ||
      trackOrUrl.url ||
      ''
    ).trim();
    identifier = trackOrUrl.id || trackOrUrl.isrc || trackOrUrl.title || '';
  }

  // 1. Any path pointing to /uploads/audio/ must route to the backend stream engine
  // to avoid missing file 404s on cloud containers like Render.
  if (candidate.includes('/uploads/audio/')) {
    const rawFile = candidate.split('/uploads/audio/')[1].split('?')[0];
    const filename = rawFile.replace(/\.[^/.]+$/, '');
    const cleanId = filename || identifier || 'track';
    return `${backendBase || ''}/api/stream/track/${encodeURIComponent(cleanId)}`;
  }

  // 2. If candidate is a relative stream API path, ensure it uses backendBase
  if (candidate.startsWith('/api/stream/')) {
    return backendBase ? `${backendBase}${candidate}` : candidate;
  }

  // 3. If candidate is an absolute stream API path, sanitize any localhost references
  if (candidate.includes('/api/stream/track/')) {
    if (candidate.includes('localhost:8002') || candidate.includes('127.0.0.1:8002') || candidate.includes('localhost:8001') || candidate.includes('127.0.0.1:8001')) {
      const pathOnly = candidate.substring(candidate.indexOf('/api/stream/'));
      return `${backendBase || ''}${pathOnly}`;
    }
    return candidate;
  }

  // 4. Normalize local development port references for other media
  if (candidate) {
    candidate = normalizeMediaUrl(candidate);
  }

  // 5. If valid external HTTP/HTTPS audio URL (exclude soundhelix which rejects CORS)
  if ((candidate.startsWith('http://') || candidate.startsWith('https://')) && !candidate.includes('soundhelix.com')) {
    if (candidate.includes('localhost:8002') || candidate.includes('127.0.0.1:8002') || candidate.includes('localhost:8001') || candidate.includes('127.0.0.1:8001')) {
      const cleanPath = candidate.replace(/^https?:\/\/[^/]+/, '');
      return `${backendBase || ''}${cleanPath}`;
    }
    return candidate;
  }

  // 6. Fallback to stream route by identifier
  if (identifier) {
    return `${backendBase || ''}/api/stream/track/${encodeURIComponent(identifier)}`;
  }

  return `${backendBase || ''}/api/stream/track/preview`;
}

// --- Corporate Brand Advertising & Ad Injection Platform (Phase 9) ---
export const corporateAdsApi = {
  getRates: () => request('/api/corporate/ad-rates'),
  getInquiries: () => request('/api/corporate/inquiries'),
  createInquiry: (payload) => request('/api/corporate/inquiries', { method: 'POST', body: payload }),
  getCampaigns: () => request('/api/corporate/campaigns'),
  getCampaign: (id) => request(`/api/corporate/campaigns/${encodeURIComponent(id)}`),
  createCampaign: (payload) => request('/api/corporate/campaigns', { method: 'POST', body: payload }),
  updateCampaignStatus: (id, status) => request(`/api/corporate/campaigns/${encodeURIComponent(id)}/status`, { method: 'POST', body: { status } }),
  getCampaignCertificate: (id) => request(`/api/corporate/campaigns/${encodeURIComponent(id)}/certificate`),
  getStats: () => request('/api/corporate/stats'),
  getNextAudioAd: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/corporate/next-audio-ad${q ? `?${q}` : ''}`);
  },
  getActiveFlights: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/corporate/active-flights${q ? `?${q}` : ''}`);
  },
  getInjectionConfig: () => request('/api/corporate/injection-config'),
  updateInjectionConfig: (payload) => request('/api/corporate/injection-config', { method: 'POST', body: payload }),
  trackTelemetry: (payload) => request('/api/corporate/telemetry', { method: 'POST', body: payload }),
  getTelemetryOverview: () => request('/api/corporate/telemetry/overview'),
};

// --- Bug Reporting, Maven Auto-Triage & Admin Resolution ---
export const bugsApi = {
  report: (payload) => request('/api/bugs/report', { method: 'POST', body: payload }),
  listMine: (email) => request(`/api/bugs/my${email ? `?email=${encodeURIComponent(email)}` : ''}`),
  get: (bugId) => request(`/api/bugs/${encodeURIComponent(bugId)}`),
  escalate: (bugId, reason) =>
    request(`/api/bugs/${encodeURIComponent(bugId)}/escalate`, { method: 'POST', body: { reason } }),
  reply: (bugId, message, senderRole) =>
    request(`/api/bugs/${encodeURIComponent(bugId)}/reply`, {
      method: 'POST',
      body: { message, ...(senderRole ? { sender_role: senderRole } : {}) },
    }),
};

// --- Producer Beat Marketplace & Licensing ---
export const beatsApi = {
  listBeats: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.genre && params.genre !== 'All') qs.append('genre', params.genre);
    if (params.q) qs.append('q', params.q);
    if (params.producer_subdomain) qs.append('producer_subdomain', params.producer_subdomain);
    if (params.bpm_min) qs.append('bpm_min', String(params.bpm_min));
    if (params.bpm_max) qs.append('bpm_max', String(params.bpm_max));
    if (params.key) qs.append('key', params.key);
    if (params.mine) qs.append('mine', 'true');
    const qStr = qs.toString();
    return request(`/api/beats${qStr ? `?${qStr}` : ''}`);
  },
  getBeat: (id) => request(`/api/beats/${id}`),
  createBeat: (payload) => request('/api/beats', { method: 'POST', body: payload }),
  updateBeat: (id, payload) => request(`/api/beats/${id}`, { method: 'PUT', body: payload }),
  deleteBeat: (id) => request(`/api/beats/${id}`, { method: 'DELETE' }),
  purchaseBeat: (id, payload = {}) => request(`/api/beats/${id}/purchase`, { method: 'POST', body: payload }),
  downloadBeat: (id) => request(`/api/beats/${id}/download`),
  listMyPurchases: () => request('/api/beats/my/purchases'),
};


// ---------------------------------------------------------------------------
// Scoped media token: <audio src> cannot send Authorization headers, so authenticated listeners append a
// short-lived stream-only token (?mt=) that the backend accepts ONLY on /api/stream/track|listen routes.
// Guests (no token) are hard-capped to a 30s preview server-side.
// ---------------------------------------------------------------------------
const MEDIA_TOKEN_KEY = 'tm_media_token';

export function getMediaToken() {
  try {
    const raw = localStorage.getItem(MEDIA_TOKEN_KEY);
    if (!raw) return '';
    const { t, exp, a } = JSON.parse(raw);
    const auth = tokenStore.get();
    if (!t || !auth || a !== auth.slice(-16) || exp <= Date.now()) return '';
    return t;
  } catch (_) {
    return '';
  }
}

export async function ensureMediaToken() {
  const auth = tokenStore.get();
  if (!auth) {
    try { localStorage.removeItem(MEDIA_TOKEN_KEY); } catch (_) {}
    return '';
  }
  const cached = getMediaToken();
  if (cached) return cached;
  try {
    const res = await fetch(`${getApiBase()}/api/stream/media-token`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${auth}` },
      credentials: 'include',
    });
    if (res.ok) {
      const d = await res.json();
      if (d?.media_token) {
        localStorage.setItem(MEDIA_TOKEN_KEY, JSON.stringify({
          t: d.media_token,
          a: auth.slice(-16),
          exp: Date.now() + ((d.expires_in || 43200) * 1000) - 600000,
        }));
        return d.media_token;
      }
    }
  } catch (_) {}
  return '';
}

export function resolveAudioStreamUrl(trackOrUrl) {
  const url = _resolveAudioStreamUrlBase(trackOrUrl);
  if (typeof url === 'string' && (url.includes('/api/stream/track/') || url.includes('/api/stream/listen/')) && !url.includes('mt=')) {
    const mt = getMediaToken();
    if (mt) return `${url}${url.includes('?') ? '&' : '?'}mt=${encodeURIComponent(mt)}`;
  }
  return url;
}

if (typeof window !== 'undefined') {
  setTimeout(() => { ensureMediaToken(); }, 0);
}
