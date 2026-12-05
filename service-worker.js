const CACHE_NAME = 'gymtrack-v0.7.10-upcoming-workout';

const BASE = '/Gymtrack/';

const APP_SHELL = [
  BASE,
  BASE + 'index.html',
  BASE + 'manifest.webmanifest',
  BASE + 'icons/icon-192.png',
  BASE + 'icons/icon-512.png',
  BASE + 'icons/icon-512-maskable.png',
  BASE + 'assets/pulldown.jpg',
  BASE + 'assets/adduction.jpg',
  BASE + 'assets/legpress_end.webp',
  BASE + 'assets/legpress_start.webp',
  BASE + 'assets/equipment-placeholder.jpg.svg',
  BASE + 'assets/legpress.jpg',
  BASE + 'assets/hyperextension.jpg',
  BASE + 'assets/legpress_muscles.webp',
  BASE + 'assets/legcurl.jpg',
  BASE + 'assets/muscle-map-realistic.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('gymtrack-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        return (await caches.match(BASE + 'index.html')) || Response.error();
      }
      return Response.error();
    }
  })());
});
