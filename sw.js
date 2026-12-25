// Lets the app open without internet. Online, it always takes the newest copy first.
const CACHE = 'nutrition-tracker-1', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nutrition-tracker-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Google is never cached
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), stop = new AbortController(), timer = setTimeout(() => stop.abort(), 4000);
    try { const r = await fetch(url.href, { signal: stop.signal, cache: 'no-cache' }); clearTimeout(timer); if (r.ok) await cache.put(key, r.clone()); return r; }
    catch (err) { clearTimeout(timer); const hit = await cache.match(key); if (hit) return hit; throw err; }
  })());
});
