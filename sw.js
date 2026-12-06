// Service worker SMART HEADMASTER Demo.
// - index.html & config.js: JARINGAN DULU, sehingga pengguna selalu mendapat versi terbaru; salinan cache hanya saat offline.
// - Ikon & manifest: cache dulu.
// - Data aplikasi (Apps Script) & pustaka CDN TIDAK di-cache: data sekolah tidak pernah tersimpan di cache HP.
const BUILD = '3.1.0-202612060507';
const CACHE = 'pwa-demo-' + BUILD;
const STATIC = ['./manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(STATIC.concat(['./', './config.js']))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  const networkFirst = e.request.mode === 'navigate' || /\/(index\.html|config\.js)?$/.test(u.pathname);
  if (networkFirst) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request.mode === 'navigate' ? './' : e.request, c)); }
      return r;
    }).catch(() => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  })));
});
