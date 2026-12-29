/* Tobex Travel: merkt sich die Seite, damit sie auch ohne Internet aufgeht. Mit Internet kommt immer zuerst die neue Fassung. */
const BOX = 'tobex-travel';
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.add(new Request('./', { cache: 'reload' }))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.mode !== 'navigate') return;
  e.respondWith((async () => {
    const box = await caches.open(BOX), old = await box.match('./');
    const net = fetch(r).then(a => { if (a.ok) box.put('./', a.clone()); return a; });
    if (!old) return net;
    net.catch(() => {});
    const wait = new Promise(z => setTimeout(z, navigator.onLine ? 6000 : 300));
    return Promise.race([net.catch(() => old.clone()), wait.then(() => old.clone())]);
  })());
});
