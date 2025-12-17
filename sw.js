const CACHE_NAME = 'walkie-talkie-offline-v2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/react@18/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
  'https://unpkg.com/@babel/standalone/babel.min.js',
  'https://unpkg.com/lucide@latest',
  'https://unpkg.com/qrcode@1.5.3/build/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js',
  'https://d3js.org/d3.v7.min.js',
  'https://cdn-icons-png.flaticon.com/512/3659/3659918.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((key) => {
      if (key !== CACHE_NAME) return caches.delete(key);
  }))));
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request).then((networkResponse) => {
          // Cache external requests dynamically so subsequent loads work offline
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
              // Only cache valid http/https (ignore chrome-extension schemes)
              if(event.request.url.startsWith('http')) {
                 cache.put(event.request, responseToCache);
              }
          });
          return networkResponse;
      });
    })
  );
});