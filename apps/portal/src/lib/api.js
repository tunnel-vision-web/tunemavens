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
    _extractUrlSsoToken() ||
    sessionStorage.getItem(TOKEN_KEY) || 
    localStorage.getItem(TOKEN_KEY) || 
    localStorage.getItem('token') || 
    sessionStorage.getItem('token') || '',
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
    // Non-JSON body (e.g. an HTML page from a host with no API behind it)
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
  verifyEmail: (token) => request('/api/auth/verify-email', { method: 'POST', body: { token } }),
  setPassword: (payload) => request('/api/auth/set-password', { method: 'POST', body: payload }),
  requestSetupLink: (email) => request('/api/auth/request-setup-link', { method: 'POST', body: { email } }),
  switchRole: (role) => request('/api/sso/switch-role', { method: 'POST', body: { role } }),
  onboardRoles: (payload) => request('/api/auth/onboard-roles', { method: 'POST', body: payload }),
  detectPersonas: (payload) => request('/api/ai/detect-personas', { method: 'POST', body: payload }),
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
  generateCopy: (payload) =>
    request('/api/ai/generate', { method: 'POST', body: payload }),
  assistField: (inputs) =>
    request('/api/ai/generate', { method: 'POST', body: { tool_id: 'social_field', inputs } }),
  suggestCalendar: (payload) =>
    request('/api/social-ai/suggest-calendar', { method: 'POST', body: payload }),
  generateArt: (prompt, aspect_ratio = "1:1", mode = "art", extra = {}) =>
    request('/api/social-ai/generate-art', { method: 'POST', body: { prompt, aspect_ratio, mode, ...extra } }),
  removeBackground: (payload) =>
    request('/api/social-ai/remove-background', { method: 'POST', body: payload }),
  listFonts: () =>
    request('/api/social-ai/fonts'),
  searchFonts: (query) =>
    request('/api/social-ai/fonts/search', { method: 'POST', body: { query } }),
  addFont: (font_name, font_style = 'Modern Sans') =>
    request('/api/social-ai/fonts/add', { method: 'POST', body: { font_name, font_style } }),
  getBrandkitHistory: () =>
    request('/api/social-ai/brandkit/history'),
  saveBrandkitHistory: (payload) =>
    request('/api/social-ai/brandkit/history', { method: 'POST', body: payload }),
  generateVideo: (prompt, duration_seconds = 5) =>
    request('/api/social-ai/generate-video', { method: 'POST', body: { prompt, duration_seconds } }),
  listAssets: () =>
    request('/api/social-ai/assets'),
  updateAsset: (id, prompt) =>
    request(`/api/social-ai/assets/${id}`, { method: 'PUT', body: { prompt } }),
  deleteAsset: (id) =>
    request(`/api/social-ai/assets/${id}`, { method: 'DELETE' }),
  bulkDeleteAssets: (asset_ids) =>
    request('/api/social-ai/assets/bulk-delete', { method: 'POST', body: { asset_ids } }),
  listStyles: () =>
    request('/api/social-ai/styles'),
  createStyle: (payload) =>
    request('/api/social-ai/styles', { method: 'POST', body: payload }),
  updateStyle: (id, payload) =>
    request(`/api/social-ai/styles/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteStyle: (id) =>
    request(`/api/social-ai/styles/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listScheduled: () =>
    request('/api/social-ai/scheduled'),
  createScheduled: (payload) =>
    request('/api/social-ai/scheduled', { method: 'POST', body: payload }),
  updateScheduled: (id, payload) =>
    request(`/api/social-ai/scheduled/${id}`, { method: 'PATCH', body: payload }),
  deleteScheduled: (id) =>
    request(`/api/social-ai/scheduled/${id}`, { method: 'DELETE' }),
  getRecommendations: (payload) =>
    request('/api/social-ai/recommendations', { method: 'POST', body: payload }),
  getYoutubeStats: (urlOrId) =>
    request(`/api/social-ai/youtube/stats?url=${encodeURIComponent(urlOrId)}`),
  getOAuthStatus: () =>
    request('/api/social-oauth/status'),
  listOAuthConnections: () =>
    request('/api/social-oauth/connections'),
  connectOAuth: (platform, returnUrl) =>
    request(`/api/social-oauth/${encodeURIComponent(platform)}/connect${returnUrl ? `?return_url=${encodeURIComponent(returnUrl)}` : ''}`),
  disconnectOAuth: (platform) =>
    request(`/api/social-oauth/${encodeURIComponent(platform)}`, { method: 'DELETE' }),
  publishToMeta: (payload) =>
    request('/api/social-oauth/meta/publish', { method: 'POST', body: payload }),
  getMetaInsights: (pageId) =>
    request(`/api/social-oauth/meta/insights${pageId ? `?page_id=${encodeURIComponent(pageId)}` : ''}`),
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
  listTracks: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.genre) qs.append('genre', params.genre);
    if (params.bpm_min) qs.append('bpm_min', params.bpm_min);
    if (params.bpm_max) qs.append('bpm_max', params.bpm_max);
    if (params.key) qs.append('key', params.key);
    if (params.q) qs.append('q', params.q);
    const queryStr = qs.toString();
    return request(`/api/djpool/tracks${queryStr ? `?${queryStr}` : ''}`);
  },
  addTrack: (payload) => request('/api/djpool/tracks', { method: 'POST', body: payload }),
  submitFeedback: (payload) => request('/api/djpool/feedback', { method: 'POST', body: payload }),
  downloadTrack: (id) => request(`/api/djpool/download/${id}`, { method: 'POST' }),
  submitClearance: (payload) => request('/api/djpool/clearance', { method: 'POST', body: payload }),
  listClearances: () => request('/api/djpool/clearance'),
  approveClearance: (requestId, status) => request(`/api/djpool/clearance/${requestId}/approve`, { method: 'POST', body: { status } }),
};

// --- DJ Mixes, Track Extraction, Clearance & Split Cascade ---
export const djMixesApi = {
  listMixes: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.mine_only) qs.append('mine_only', 'true');
    if (params.genre) qs.append('genre', params.genre);
    if (params.q) qs.append('q', params.q);
    const qStr = qs.toString();
    return request(`/api/dj/mixes${qStr ? `?${qStr}` : ''}`);
  },
  getMix: (id) => request(`/api/dj/mixes/${id}`),
  getMixStream: (id) => request(`/api/dj/mixes/${id}/stream`),
  createMix: (payload) => request('/api/dj/mixes', { method: 'POST', body: payload }),
  extractTracks: (payload) => request('/api/dj/mixes/extract-tracks', { method: 'POST', body: payload }),
  updateTracklist: (id, payload) => request(`/api/dj/mixes/${id}/tracklist`, { method: 'PUT', body: payload }),
  publishOriginal: (id, payload) => request(`/api/dj/mixes/${id}/publish-original`, { method: 'POST', body: payload }),
  requestClearance: (id) => request(`/api/dj/mixes/${id}/request-clearance`, { method: 'POST' }),
  signClearance: (mixId, trackId, payload) => request(`/api/dj/mixes/${mixId}/sign-clearance/${trackId}`, { method: 'POST', body: payload }),
  purchaseMix: (id, payload = {}) => request(`/api/dj/mixes/${id}/purchase`, { method: 'POST', body: payload }),
  updatePricing: (id, payload) => request(`/api/dj/mixes/${id}/pricing`, { method: 'PUT', body: payload }),
  downloadMix: (id) => request(`/api/dj/mixes/${id}/download`),
  getPricingRecommendation: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/dj/mixes/pricing-recommendation${qs ? `?${qs}` : ''}`);
  },
  sendMessage: (id, payload) => request(`/api/dj/mixes/${id}/messages`, { method: 'POST', body: payload }),
  getCommunication: (id) => request(`/api/dj/mixes/${id}/communication`),
  resendReminder: (id, trackId) => request(`/api/dj/mixes/${id}/resend-reminder/${trackId}`, { method: 'POST' }),
  updateTrackContact: (id, trackId, payload) => request(`/api/dj/mixes/${id}/tracks/${trackId}/contact`, { method: 'PUT', body: payload }),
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

// --- Sync Marketplace & Brief Matching (Phase 6) ---
export const syncApi = {
  listBriefs: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/match/briefs${qs ? `?${qs}` : ''}`);
  },
  createBrief: (payload) => request('/api/match/briefs', { method: 'POST', body: payload }),
  listPitches: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/match/pitches${qs ? `?${qs}` : ''}`);
  },
  submitPitch: (payload) => request('/api/match/pitch', { method: 'POST', body: payload }),
  updatePitchStatus: (pitchId, statusVal, note = '') =>
    request(`/api/match/pitches/${pitchId}/status`, { method: 'POST', body: { status: statusVal, note } }),
  simulateMatch: (briefId, metadata) =>
    request('/api/match/simulate', { method: 'POST', body: { brief_id: briefId, track_metadata: metadata } }),
  getWaterfall: (syncFee, mode = 'administrator') =>
    request(`/api/match/waterfall?sync_fee=${syncFee}&mode=${mode}`),
  listCatalog: () => request('/api/match/catalog'),
  addCatalogTrack: (payload) => request('/api/match/catalog', { method: 'POST', body: payload }),
};

// --- Storage & Media Vault ---
export const storageApi = {
  uploadFile: async (file, mediaType = 'audio') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', mediaType);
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
  bulkDeleteAssets: (asset_ids) => request('/api/storage/assets/bulk-delete', { method: 'POST', body: { asset_ids } }),
};

// --- Catalogue & Artwork Management ---
export const catalogApi = {
  updateAlbumArtwork: (payload) => request('/api/catalog/albums/artwork', { method: 'POST', body: payload }),
  updateTrackAudio: (identifier, audioUrl, durationSeconds) => request(`/api/catalog/tracks/${encodeURIComponent(identifier)}/audio`, {
    method: 'PUT',
    body: { audio_url: audioUrl, duration_seconds: durationSeconds },
  }),
};

// --- YouTube-Style DJ & Creator Playlists ---
export const playlistsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.mine_only) qs.set('mine_only', 'true');
    if (params.subdomain) qs.set('subdomain', params.subdomain);
    if (params.creator) qs.set('creator', params.creator);
    if (params.visibility) qs.set('visibility', params.visibility);
    if (params.q) qs.set('q', params.q);
    const s = qs.toString();
    return request(`/api/playlists${s ? `?${s}` : ''}`);
  },
  get: (id) => request(`/api/playlists/${id}`),
  create: (payload) => request('/api/playlists', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/api/playlists/${id}`, { method: 'PUT', body: payload }),
  delete: (id) => request(`/api/playlists/${id}`, { method: 'DELETE' }),
  addItem: (id, item) => request(`/api/playlists/${id}/items`, { method: 'POST', body: item }),
  removeItem: (id, itemId) => request(`/api/playlists/${id}/items/${encodeURIComponent(itemId)}`, { method: 'DELETE' }),
  reorder: (id, orderedIds) => request(`/api/playlists/${id}/reorder`, { method: 'PUT', body: { ordered_ids: orderedIds } }),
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
  updateNetworkUser: (userId, payload) => request(`/api/affiliates/network/user/${encodeURIComponent(userId)}`, { method: 'PUT', body: payload }),
  removeNetworkUser: (userId) => request(`/api/affiliates/network/user/${encodeURIComponent(userId)}`, { method: 'DELETE' }),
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


export const publishingApi = {
  getSocieties: (params = {}) => {
    const q = new URLSearchParams();
    if (params.search) q.append('search', params.search);
    if (params.region && params.region !== 'all') q.append('region', params.region);
    if (params.type && params.type !== 'all') q.append('type', params.type);
    if (params.direct_only) q.append('direct_only', 'true');
    const qs = q.toString();
    return request('/api/publishing/societies' + (qs ? '?' + qs : ''));
  },
  getSociety: (id) => request('/api/publishing/societies/' + encodeURIComponent(id)),
  getStats: () => request('/api/publishing/stats'),
  getWorks: () => request('/api/publishing/works'),
  registerWork: (payload) => request('/api/publishing/works', { method: 'POST', body: payload }),
  exportCwr: (payload = {}) => request('/api/publishing/cwr-export', { method: 'POST', body: payload }),
  getAdminQueue: () => request('/api/publishing/admin/queue'),
  verifyAdminWork: (workCode) => request('/api/publishing/admin/queue/' + encodeURIComponent(workCode) + '/verify', { method: 'POST' }),
};

export const distroApi = {
  getOutlets: () => request('/api/distro/outlets'),
  joinWaitlist: (payload) => request('/api/distro/waitlist', { method: 'POST', body: payload }),
  getReleases: (params = {}) => {
    const q = new URLSearchParams();
    if (params.persona) q.append('persona', params.persona);
    if (params.artist) q.append('artist', params.artist);
    if (params.status && params.status !== 'all') q.append('status', params.status);
    if (params.search) q.append('search', params.search);
    const qs = q.toString();
    return request('/api/distro/releases' + (qs ? '?' + qs : ''));
  },
  createRelease: (payload) => request('/api/distro/releases', { method: 'POST', body: payload }),
  getRelease: (id) => request('/api/distro/releases/' + encodeURIComponent(id)),
  updateRelease: (id, payload) => request('/api/distro/releases/' + encodeURIComponent(id), { method: 'PUT', body: payload }),
  deliverRelease: (id, payload = {}) => request('/api/distro/releases/' + encodeURIComponent(id) + '/deliver', { method: 'POST', body: payload }),
  takedownRelease: (id, payload = {}) => request('/api/distro/releases/' + encodeURIComponent(id) + '/takedown', { method: 'POST', body: payload }),
  bulkDeliver: (payload) => request('/api/distro/bulk-deliver', { method: 'POST', body: payload }),
  getSheet: (id) => request('/api/distro/releases/' + encodeURIComponent(id) + '/sheet'),
  getStats: (params = {}) => {
    const q = new URLSearchParams();
    if (params.persona) q.append('persona', params.persona);
    if (params.outlet && params.outlet !== 'all') q.append('outlet', params.outlet);
    if (params.period) q.append('period', params.period);
    if (params.release_id) q.append('release_id', params.release_id);
    if (params.artist_id) q.append('artist_id', params.artist_id);
    const qs = q.toString();
    return request('/api/distro/stats' + (qs ? '?' + qs : ''));
  },
  simulateSync: () => request('/api/distro/stats/simulate-sync', { method: 'POST' }),
  getRoster: () => request('/api/distro/roster'),
  getAdminPipeline: () => request('/api/distro/admin/pipeline'),
  adminOverrideStatus: (payload) => request('/api/distro/admin/override-status', { method: 'POST', body: payload }),
  generateIsrc: () => request('/api/distro/generate-isrc', { method: 'POST' }),
  generateUpc: () => request('/api/distro/generate-upc', { method: 'POST' }),
};

export const communicationsApi = {
  getLogs: (params = {}) => {
    const q = new URLSearchParams();
    if (params.q) q.append('q', params.q);
    if (params.role && params.role !== 'all') q.append('role', params.role);
    if (params.event_type && params.event_type !== 'all') q.append('event_type', params.event_type);
    if (params.status && params.status !== 'all') q.append('status', params.status);
    if (params.channel && params.channel !== 'all') q.append('channel', params.channel);
    if (params.archived !== undefined) q.append('archived', String(params.archived));
    if (params.page) q.append('page', String(params.page));
    if (params.limit) q.append('limit', String(params.limit));
    const qs = q.toString();
    return request('/api/communications/logs' + (qs ? '?' + qs : ''));
  },
  getStats: () => request('/api/communications/stats'),
  getWhatsappStatus: () => request('/api/communications/whatsapp-status'),
  getDetail: (msgId) => request('/api/communications/detail/' + encodeURIComponent(msgId)),
  archiveMessage: (msgId) => request('/api/communications/archive/' + encodeURIComponent(msgId), { method: 'POST' }),
  unarchiveMessage: (msgId) => request('/api/communications/unarchive/' + encodeURIComponent(msgId), { method: 'POST' }),
  resendMessage: (msgId) => request('/api/communications/resend/' + encodeURIComponent(msgId), { method: 'POST' }),
  testEmail: (payload) => request('/api/communications/test-email', { method: 'POST', body: payload }),
  testWhatsapp: (payload) => request('/api/communications/test-whatsapp', { method: 'POST', body: payload }),
  sendMessage: (payload) => request('/api/communications/send', { method: 'POST', body: payload }),
  listWhatsappBroadcastLists: () => request('/api/communications/whatsapp-broadcast-lists'),
  saveWhatsappBroadcastList: (payload) => request('/api/communications/whatsapp-broadcast-lists', { method: 'POST', body: payload }),
  deleteWhatsappBroadcastList: (listId) => request('/api/communications/whatsapp-broadcast-lists/' + encodeURIComponent(listId), { method: 'DELETE' }),
  getWhatsappCrmContacts: () => request('/api/communications/whatsapp-crm-contacts'),
  whatsappAiAssist: (payload) => request('/api/communications/whatsapp-ai-assist', { method: 'POST', body: payload }),
  sendWhatsappBroadcast: (payload) => request('/api/communications/whatsapp-broadcast', { method: 'POST', body: payload }),
  getExportUrl: () => `${BASE}/api/communications/export`,
};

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
 * on live domains (e.g. tunemavens.com -> https://tunemavens-backend.onrender.com).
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


// --- Media House Routing & Broadcast Syndication (Phase 10) ---
export const mediaHouseApi = {
  getChannels: () => request('/api/media-house/channels'),
  getChannel: (id) => request(`/api/media-house/channels/${encodeURIComponent(id)}`),
  createChannel: (payload) => request('/api/media-house/channels', { method: 'POST', body: payload }),
  getQueue: (channelId) => request(`/api/media-house/queue${channelId ? `?channel_id=${encodeURIComponent(channelId)}` : ''}`),
  enqueueTrack: (payload) => request('/api/media-house/queue', { method: 'POST', body: payload }),
  dequeueTrack: (id) => request(`/api/media-house/queue/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  triggerPlayout: (payload) => request('/api/media-house/trigger-playout', { method: 'POST', body: payload }),
  getLogs: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/media-house/logs${q ? `?${q}` : ''}`);
  },
  generateCueSheet: (payload) => request('/api/media-house/cue-sheets/generate', { method: 'POST', body: payload }),
  getCueSheets: (channelId) => request(`/api/media-house/cue-sheets${channelId ? `?channel_id=${encodeURIComponent(channelId)}` : ''}`),
  getStats: () => request('/api/media-house/stats'),
  getStemsCatalog: () => request('/api/media-house/stems-catalog'),
};

// --- Splits & Elections Fallbacks ---
export const splitsApi = {
  getSplits: (trackId) => request(`/api/splits${trackId ? `/${encodeURIComponent(trackId)}` : ''}`),
  saveSplits: (payload) => request('/api/splits', { method: 'POST', body: payload }),
};
export const publishingElectionApi = publishingApi;
export const distributionElectionApi = distroApi;

/**
 * Axios-compatible HTTP client wrapper around fetch + tokenStore + credentials
 * used by AdminPanel, CMSEditor, SentinelPanel, and CmsContext.
 */
async function httpRequest(method, url, { body, params, responseType, headers: extraHeaders } = {}) {
  let fullPath = url;
  if (params && typeof params === 'object') {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        qs.append(k, String(v));
      }
    });
    const qStr = qs.toString();
    if (qStr) {
      fullPath += (fullPath.includes('?') ? '&' : '?') + qStr;
    }
  }

  const isAbsolute = /^https?:\/\//i.test(fullPath);
  const targetUrl = isAbsolute ? fullPath : `${BASE}${fullPath}`;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const headers = { ...(extraHeaders || {}) };
  if (!isFormData && body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (isFormData && headers['Content-Type'] === 'multipart/form-data') {
    // Let browser attach multipart boundary automatically
    delete headers['Content-Type'];
  }

  const effectiveToken = tokenStore.get();
  if (effectiveToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${effectiveToken}`;
  }

  const res = await fetch(targetUrl, {
    method,
    headers,
    credentials: 'include',
    body: body === undefined ? undefined : (isFormData ? body : JSON.stringify(body)),
  });

  if (res.status === 401) {
    handleUnauthorizedResponse(fullPath);
  }

  if (responseType === 'blob') {
    if (!res.ok) {
      let detailMsg = res.statusText || `HTTP ${res.status}`;
      try {
        const errText = await res.text();
        const errJson = errText ? JSON.parse(errText) : null;
        if (errJson && typeof errJson.detail === 'string') {
          detailMsg = errJson.detail;
        }
      } catch (_) {}
      const err = new Error(detailMsg);
      err.status = res.status;
      err.response = { status: res.status, data: { detail: detailMsg } };
      throw err;
    }
    const blob = await res.blob();
    return { data: blob, status: res.status };
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_) {
    data = text;
  }

  if (!res.ok) {
    const detailMsg =
      (data && typeof data === 'object' && typeof data.detail === 'string' && data.detail) ||
      res.statusText ||
      `HTTP ${res.status}`;
    const err = new Error(detailMsg);
    err.status = res.status;
    err.data = data;
    err.response = { status: res.status, data: data || { detail: detailMsg } };
    throw err;
  }

  return { data, status: res.status };
}

export const api = {
  get: (url, config = {}) => httpRequest('GET', url, config),
  post: (url, body, config = {}) => httpRequest('POST', url, { ...config, body }),
  put: (url, body, config = {}) => httpRequest('PUT', url, { ...config, body }),
  patch: (url, body, config = {}) => httpRequest('PATCH', url, { ...config, body }),
  delete: (url, config = {}) => httpRequest('DELETE', url, config),
};

if (typeof window !== 'undefined') {
  window.mediaHouseApi = mediaHouseApi;
  window.djMixesApi = djMixesApi;
  window.splitsApi = splitsApi;
}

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
  adminList: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'all') q.set(k, String(v));
    });
    const qs = q.toString();
    return request(`/api/bugs/admin${qs ? `?${qs}` : ''}`);
  },
  adminUpdateStatus: (bugId, payload) =>
    request(`/api/bugs/${encodeURIComponent(bugId)}/status`, { method: 'PATCH', body: payload }),
};

export const marketplaceApi = {
  listApps: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.category && params.category !== 'all' && params.category !== 'All Categories') {
      qs.set('category', params.category);
    }
    if (params.persona && params.persona !== 'all') qs.set('persona', params.persona);
    if (params.selected_only) qs.set('selected_only', 'true');
    if (params.suggested_only) qs.set('suggested_only', 'true');
    const query = qs.toString();
    return request(`/api/marketplace/apps${query ? `?${query}` : ''}`);
  },
  selectApp: (appId, selected) =>
    request(`/api/marketplace/apps/${encodeURIComponent(appId)}/select`, {
      method: 'POST',
      body: selected === undefined ? {} : { selected: Boolean(selected) },
    }),
  selectSuggested: (persona) => {
    const qs = persona && persona !== 'all' ? `?persona=${encodeURIComponent(persona)}` : '';
    return request(`/api/marketplace/apps/select-suggested${qs}`, { method: 'POST' });
  },
  aiRecommend: (goal, persona) =>
    request('/api/marketplace/ai-recommend', {
      method: 'POST',
      body: { goal, ...(persona && persona !== 'all' ? { persona } : {}) },
    }),
};

export default {
  authApi,
  tokenStore,
  usersApi,
  dashboardApi,
  dealsApi,
  adminApi,
  cmsApi,
  socialAiApi,
  crmApi,
  splitsApi,
  publishingElectionApi,
  distributionElectionApi,
  publishingApi,
  distroApi,
  contractsApi,
  djPoolApi,
  djMixesApi,
  beatsApi,
  syncApi,
  storageApi,
  catalogApi,
  blogApi,
  affiliatesApi,
  communicationsApi,
  streamApi,
  corporateAdsApi,
  mediaHouseApi,
  bugsApi,
  marketplaceApi,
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
