// eksempel.dk service worker: assets cache-first, sider network-first, /api, /cdn-cgi og /admin aldrig cachet. Offline: en lille side i samme stil som 404.
const V = 'site-v1';
const OFFLINE = '/offline'; // Static Assets serverer offline.html på /offline (html_handling)
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.add(new Request(OFFLINE, { cache: 'reload' }))).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/cdn-cgi/') || u.pathname.startsWith('/admin')) return; // admin og Cloudflares /cdn-cgi/ (fx trace med IP) aldrig i Cache Storage
  if (u.pathname.startsWith('/assets/')) {
    e.respondWith(caches.open(V).then(async c => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }));
  } else {
    const side = e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html');
    e.respondWith(fetch(e.request).then(r => { if (r.ok && !/no-store|private/i.test(r.headers.get('cache-control') || '')) caches.open(V).then(c => c.put(e.request, r.clone())); return r; })
      .catch(() => caches.match(e.request).then(h => h || (side ? caches.match(OFFLINE) : undefined)).then(h => h || Response.error())));
  }
});
