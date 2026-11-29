/**
 * Real-Time Database Reconciliation Service
 *
 * Reconciles Events, Users, Preferences, Tracks, and Assets directly against
 * the official TuneMavens / Intermaven MongoDB backend (/api/*).
 */
import { tokenStore, BASE } from '../lib/api.js';

function authHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const tok = tokenStore?.get?.();
  if (tok) headers['Authorization'] = `Bearer ${tok}`;
  return headers;
}

async function safeGet(path) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: authHeaders(),
      credentials: 'include',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    return null;
  }
}

export async function reconcileAllWithDatabase(currentUser = null) {
  const tok = tokenStore?.get?.();
  const hasAuth = Boolean(tok || currentUser);

  const [eventsRes, tracksRes, assetsRes, meRes, userProfileRes] = await Promise.all([
    safeGet('/api/events'),
    safeGet('/api/catalog/tracks?limit=50'),
    hasAuth ? safeGet('/api/storage/assets?limit=50') : Promise.resolve(null),
    hasAuth ? safeGet('/api/auth/me') : Promise.resolve(null),
    hasAuth ? safeGet('/api/users/me') : Promise.resolve(null),
  ]);

  const events = Array.isArray(eventsRes)
    ? eventsRes
    : (Array.isArray(eventsRes?.events) ? eventsRes.events : null);

  const tracks = Array.isArray(tracksRes)
    ? tracksRes
    : (Array.isArray(tracksRes?.tracks) ? tracksRes.tracks : (Array.isArray(tracksRes?.items) ? tracksRes.items : null));

  const assets = Array.isArray(assetsRes)
    ? assetsRes
    : (Array.isArray(assetsRes?.assets) ? assetsRes.assets : (Array.isArray(assetsRes?.items) ? assetsRes.items : null));

  const reconciledUser = userProfileRes || meRes?.user || meRes || null;
  if (reconciledUser && (reconciledUser.id || reconciledUser._id || reconciledUser.email)) {
    try {
      const merged = { ...(currentUser || {}), ...reconciledUser };
      sessionStorage.setItem('tunemavens_session', JSON.stringify(merged));
      localStorage.setItem('tunemavens_saved_user', JSON.stringify(merged));
    } catch (_) {}
  }

  return {
    events,
    tracks,
    assets,
    user: reconciledUser,
    syncedAt: new Date().toISOString(),
    connected: events !== null,
  };
}

export async function syncUserPreferencesToDb(preferences) {
  const tok = tokenStore?.get?.();
  if (!tok) return null;
  try {
    const res = await fetch(`${BASE}/api/users/me`, {
      method: 'PUT',
      headers: authHeaders(),
      credentials: 'include',
      body: JSON.stringify(preferences),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    return null;
  }
}
