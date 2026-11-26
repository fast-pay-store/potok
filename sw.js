// Минимальный service worker для офлайна: кэширует базовые файлы при первом открытии.
const CACHE = 'pay-v1';
const ASSETS = [
  './',
  './index.html',
  './pay.html',
  './card.html',
  './icon.svg',
  './og-image.png',
  './qr/wm-x.png',
  './qr/wm-z.png',
  './qr/wm-e.png',
  './qr/wm-t.png',
  './qr/wm-l.png',
  './qr/yoo.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      // кэшируем только свои ресурсы
      const url = new URL(req.url);
      if (url.origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(()=>caches.match('./index.html')))
  );
});
