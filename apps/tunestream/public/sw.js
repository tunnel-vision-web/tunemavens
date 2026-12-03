// TuneStream Native Service Worker — Offline Audio & App Installation
const CACHE_NAME = 'tunestream-cache-v8';
const OFFLINE_URLS = [
  '/',
  '/manifest.json',
  '/favicon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(OFFLINE_URLS).catch((err) => {
        console.warn('[TuneStream SW] Pre-caching warning:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Never cache API or audio stream requests — always hit live network
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/audio/')) {
    return;
  }

  // Network-first for navigations, HTML documents, and manifest
  if (
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.json') ||
    url.pathname === '/' ||
    url.pathname === '/privacy' ||
    url.pathname === '/terms' ||
    url.pathname === '/cookies' ||
    url.pathname === '/refund' ||
    url.pathname === '/legal'
  ) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request) || caches.match('/'))
    );
    return;
  }

  // Stale-while-revalidate / cache-first for static immutable assets (never cache text/html under JS/CSS/asset URLs)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        const cachedType = (cachedResponse.headers.get('content-type') || '').toLowerCase();
        const isScriptOrStyle = /\.(js|mjs|css|wasm)(\?|$)/i.test(url.pathname) || url.pathname.startsWith('/assets/');
        if (!(isScriptOrStyle && cachedType.includes('text/html'))) {
          return cachedResponse;
        }
      }
      return fetch(event.request).then((networkResponse) => {
        const contentType = (networkResponse?.headers?.get('content-type') || '').toLowerCase();
        const isScriptOrStyle = /\.(js|mjs|css|wasm)(\?|$)/i.test(url.pathname) || url.pathname.startsWith('/assets/');
        if (isScriptOrStyle && contentType.includes('text/html')) {
          return networkResponse;
        }
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      });
    })
  );
});
