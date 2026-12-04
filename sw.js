/* Arpit Marketings web app: lets phones and computers install it like an app.
   Always asks the network first, so everyone gets the newest version; the saved copy is only used when offline.
   Data from the database (Supabase) is never stored here. */
const CACHE = 'arpit-shell-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || /\.apk$|version\.json$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {   // always check for a newer copy
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
