// Bell Schedule — offline service worker
// Bump CACHE_NAME whenever the version number changes so old caches get cleared out.
const CACHE_NAME = 'bell-schedule-v1.07-2';

// Every file needed to load each page fully from cache, with no network at all.
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/favicon.png',

  '/fonts/bebas-neue-400.woff2',
  '/fonts/dm-mono-300.woff2',
  '/fonts/dm-mono-400.woff2',
  '/fonts/dm-mono-500.woff2',

  '/archives/',
  '/archives/index.html',
  '/archives/favicon.png',

  '/countdown/',
  '/countdown/index.html',
  '/countdown/favicon.png',

  '/alt-theme/',
  '/alt-theme/index.html',
  '/alt-theme/favicon.png',

  '/sdks/',
  '/sdks/index.html',
  '/sdks/favicon.png',
];

// ---------- INSTALL: download and cache everything up front ----------
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// ---------- ACTIVATE: clear out any old versioned caches ----------
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// ---------- FETCH: cache-first, falling back to network, then re-caching ----------
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request)
        .then(response => {
          // Only cache successful, basic (same-origin) responses.
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => {
          // Offline and not cached: for page navigations, fall back to the
          // cached root page rather than showing a browser error.
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
        });
    })
  );
});
