// Network first, so a new release reaches returning visitors. The cache is only an offline fallback.
const C = 'patrimony-v2';
const BASE = new URL('./', self.location).pathname;

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(C).then(cache => cache.addAll([BASE, `${BASE}index.html`])));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('patrimony-') && k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(C).then(cache => cache.put(request, copy)));
    }
    return response;
  }).catch(() => caches.match(request).then(r => r || caches.match(`${BASE}index.html`))));
});
