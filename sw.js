const CACHE_NAME = 'mltc-handicap-v10';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './rules.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/mltc-logo-header.png',
  './icons/tvap-tree.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

// On update: delete old caches, take control, and reload any open pages
// so phones still showing an older version (e.g. DASH) switch straight away.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const oldKeys = keys.filter((k) => k !== CACHE_NAME);
    await Promise.all(oldKeys.map((k) => caches.delete(k)));
    await self.clients.claim();
    if (oldKeys.length > 0) {
      const windows = await self.clients.matchAll({ type: 'window' });
      windows.forEach((client) => client.navigate(client.url));
    }
  })());
});

// Network first, so changes show on the next open; saved copy when offline.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
