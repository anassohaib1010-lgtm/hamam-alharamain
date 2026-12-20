// Service Worker for Hamam Al-Haramain: offline shell caching + prayer notifications
const CACHE_NAME = 'hamam-haramain-v3';
const CORE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
  '/privacy.html',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isImmutableMedia(pathname) {
  return /\.(png|jpe?g|webp|gif|svg|ico|woff2?|ttf|mp3)$/i.test(pathname);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Skip cross-origin API/audio streams (prayer times, Quran API, MP3 audio)
  if (url.origin !== self.location.origin) return;

  // Never cache-first dev/Vite internal paths or scripts/styles; always network-first with offline fallback
  if (request.mode === 'navigate' || !isImmutableMedia(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (
            res &&
            res.status === 200 &&
            res.type === 'basic' &&
            !url.pathname.startsWith('/@') &&
            !url.pathname.startsWith('/src/') &&
            !url.pathname.includes('node_modules')
          ) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(request).then((m) => m || (request.mode === 'navigate' ? caches.match('/') || caches.match('/index.html') : undefined)))
    );
    return;
  }

  // Immutable static media assets (icons, photos, fonts): cache first, populate on miss
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.postMessage({ type: 'PLAY_ADHAN_FROM_NOTIFICATION' });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('/');
      }
      return undefined;
    })
  );
});
