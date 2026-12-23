const C = 'patrimony-v1';
const BASE = new URL('./', self.location).pathname;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(C).then(cache => cache.addAll([BASE, `${BASE}index.html`])));
});

self.addEventListener('fetch', event => {
  if (event.request.method === 'GET' && new URL(event.request.url).origin === location.origin) {
    event.respondWith(
      caches.match(event.request).then(response => (
        response || fetch(event.request).catch(() => caches.match(`${BASE}index.html`))
      )),
    );
  }
});