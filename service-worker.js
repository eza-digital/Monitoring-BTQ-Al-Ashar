/* BTQ Al 'Ashar — PWA shell cache. Never cache API calls or user data. */
const CACHE_NAME = 'btq-al-ashar-shell-v1';
const APP_SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'];
self.addEventListener('install', (event) => {
  event.waitUntil((async () => { const cache = await caches.open(CACHE_NAME); await cache.addAll(APP_SHELL); await self.skipWaiting(); })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('btq-al-ashar-shell-') && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  const request = event.request; const url = new URL(request.url);
  // API, POST, cross-origin CDN, dan request non-GET tidak pernah dicache.
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.includes('/api')) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) { const cache = await caches.open(CACHE_NAME); await cache.put('./index.html', response.clone()); }
        return response;
      } catch (_) { return (await caches.match('./index.html')) || (await caches.match('./')); }
    })()); return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request); if (cached) return cached;
    const response = await fetch(request);
    if (response && response.ok && ['basic', 'default'].includes(response.type)) { const cache = await caches.open(CACHE_NAME); await cache.put(request, response.clone()); }
    return response;
  })());
});
