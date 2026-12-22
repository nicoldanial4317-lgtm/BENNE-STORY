const CACHE_VERSION = 'v7';
const CACHE_NAME = `benne-story-${CACHE_VERSION}`;

const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/admin.html',
  '/manifest.json',
  '/css/styles.css',
  '/css/admin.css',
  '/js/menu-data.js',
  '/js/app.js',
  '/js/admin.js',
  '/images/benne-story-logo.svg',
  '/images/benne-story-official-logo.jpg',
  '/images/festive-garland.svg',
  '/images/hero-spread.jpg',
  '/images/heritage-gopuram.svg',
  '/images/heritage-coffee-spices.svg',
  '/images/heritage-kathakali.jpg',
  '/images/heritage-uruli-feast.svg',
  '/images/icon-192.svg',
  '/images/icon-512.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('benne-story-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache API calls or SSE streams
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Network-first for HTML, CSS, and JS so updates appear immediately while keeping offline fallback
  if (
    request.mode === 'navigate' ||
    request.headers.get('accept')?.includes('text/html') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js')
  ) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return res;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/index.html')))
    );
    return;
  }

  // Stale-while-revalidate for static assets & dish cutouts
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
