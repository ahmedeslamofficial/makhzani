/* مخزني — عامل الخدمة: التطبيق يشتغل من غير إنترنت بعد أول فتح.
   لو غيّرت أي ملف من ملفات التطبيق، غيّر رقم CACHE_VERSION عشان التحديث يوصل. */
const CACHE_VERSION = 'makhzani-v1';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './css/fonts.css',
  './js/db.js',
  './js/store.js',
  './js/demo.js',
  './js/ui.js',
  './js/screens.js',
  './js/screens-more.js',
  './js/sheets.js',
  './js/sheets2.js',
  './js/app.js',
  './assets/plex-arabic-400.woff2',
  './assets/plex-arabic-500.woff2',
  './assets/plex-arabic-600.woff2',
  './assets/plex-arabic-700.woff2',
  './assets/plex-latin-400.woff2',
  './assets/plex-latin-500.woff2',
  './assets/plex-latin-600.woff2',
  './assets/plex-latin-700.woff2',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/icon-180.png',
  './assets/favicon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
