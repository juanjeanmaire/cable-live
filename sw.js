// Keeps the page on the phone, so that it also opens without a signal in the train.
const C = 'protos-live-3', F = ['./', './index.html'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await Promise.race([fetch(e.request), new Promise((_, x) => setTimeout(() => x(new Error('slow')), 4000))]);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch (_) { return (await c.match(e.request, { ignoreSearch: true })) || (await c.match('./index.html')) || Response.error(); }
  })());
});
