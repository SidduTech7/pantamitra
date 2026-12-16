// PantaMitra service worker: fast static shell, offline fallback, never caches AI / voice / API calls.
const V = 'pm-v1'; const SHELL = ['/', '/index.html', '/offline.html', '/css/app.css', '/js/main.js', '/js/i18n.js', '/js/ui.js', '/icons/icon.svg', '/manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/.netlify/')) return; // live only — never fake offline AI
  if (u.hostname.endsWith('open-meteo.com') || u.hostname === 'api.data.gov.in') return; // live data only
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put('/index.html', cp)); return res; }).catch(() => caches.match('/index.html').then((m) => m || caches.match('/offline.html')))); return; }
  // static + CDN libraries/fonts: stale-while-revalidate
  e.respondWith(caches.open(V).then(async (c) => { const hit = await c.match(r); const net = fetch(r).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => hit); return hit || net; }));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.openWindow('/my-farm')); });
