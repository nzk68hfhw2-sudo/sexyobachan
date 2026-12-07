// もふねこ Service Worker: offline app shell + Web Push.
const VERSION = 'mofuneko-v1';
const SHELL = [
  '/', '/index.html', '/manifest.webmanifest', '/css/app.css',
  '/js/app.js', '/js/audio.js', '/js/catdraw.js', '/js/chat.js', '/js/data.js', '/js/fx.js',
  '/js/games.js', '/js/lines.js', '/js/onboard.js', '/js/push.js', '/js/room.js', '/js/scene.js',
  '/js/sheets.js', '/js/store.js', '/js/ui.js', '/js/shared/rules.js',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/icons/badge-96.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

// stale-while-revalidate: open instantly from cache, refresh in the background
async function swr(req, cacheKey = req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(cacheKey);
  const net = fetch(req).then((res) => {
    if (res.ok || res.type === 'opaque') cache.put(cacheKey, res.clone());
    return res;
  }).catch(() => null);
  if (hit) return hit;
  return (await net) || new Response('offline', { status: 503 });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.startsWith('/api/') || url.pathname === '/sw.js') return; // always network
    if (req.mode === 'navigate') { e.respondWith(swr(req, '/')); return; }
    e.respondWith(swr(req));
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') e.respondWith(swr(req));
});

self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch { data = { body: e.data?.text() }; }
  const title = data.title || 'もふねこ';
  e.waitUntil((async () => {
    await self.registration.showNotification(title, {
      body: data.body || 'にゃ〜',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      tag: data.tag || 'mofuneko',
      renotify: true,
      data: { url: data.url || '/' },
    });
    if (data.badge && self.navigator.setAppBadge) {
      try { await self.navigator.setAppBadge(data.badge); } catch {}
    }
    const wins = await self.clients.matchAll({ type: 'window' });
    for (const w of wins) w.postMessage({ type: 'push', body: data.body });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/', location.origin).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (new URL(w.url).origin === location.origin && 'focus' in w) return w.focus();
    }
    return self.clients.openWindow(url);
  })());
});
