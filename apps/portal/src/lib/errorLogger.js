import { BASE, tokenStore } from './api.js';

const recentErrors = new Map();
const THROTTLE_MS = 5000;

/**
 * Send a structured runtime error to the centralized TuneMavens error log endpoint.
 * Never throws so error logging itself cannot crash the app.
 */
export function logAppError(appName, component, error, context = {}) {
  try {
    const message =
      (error && (error.message || (typeof error === 'string' ? error : JSON.stringify(error)))) ||
      'Unknown application error';
    const key = `${appName}:${component}:${message.slice(0, 120)}`;
    const now = Date.now();
    const last = recentErrors.get(key) || 0;
    if (now - last < THROTTLE_MS) return;
    recentErrors.set(key, now);

    const payload = {
      app_name: appName || 'TuneMavens Portal',
      component: component || 'global',
      error_type: error?.name || 'RuntimeError',
      message: String(message).slice(0, 3900),
      stack: error?.stack ? String(error.stack).slice(0, 7900) : undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      severity: context?.severity || 'error',
      context,
    };

    const headers = { 'Content-Type': 'application/json' };
    try {
      const token = tokenStore?.get?.();
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch (_) {}

    fetch(`${BASE || ''}/api/bugs/error-log`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch (_) {}
}

/**
 * Install global window error & unhandledrejection listeners for an app.
 */
export function installGlobalErrorLogging(appName) {
  if (typeof window === 'undefined' || window.__tmErrorLoggingInstalled) return;
  window.__tmErrorLoggingInstalled = true;

  window.addEventListener('error', (event) => {
    logAppError(appName, 'window.onerror', event.error || event.message, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    logAppError(appName, 'unhandledrejection', event.reason || 'Unhandled Promise Rejection');
  });
}
