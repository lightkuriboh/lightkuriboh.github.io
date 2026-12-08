// Film Magic - Progressive Web App Service Worker
const CACHE_NAME = 'film-magic-v20';

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/recipes_catalog.js',
  './js/swatch_icons.js',
  './js/fullscreen_viewer.js',
  './js/split_slider.js',
  './js/i18n.js',
  './js/library.js',
  './js/app.js',
  './js/filter_worker.js',
  './i18n/en.json',
  './i18n/ja.json',
  './i18n/vi.json',
  './i18n/zh-Hans.json',
  './i18n/zh-Hant.json',
  './sample.jpg',
  './favicon.png',
  './favicon.ico',
  './icon-192.png',
  './icon-512.png'
];

// Optional WebAssembly core artifacts (precached best-effort so local JS-only dev never fails SW install)
const OPTIONAL_WASM_ASSETS = [
  './wasm/film_engine.js',
  './wasm/film_engine.wasm'
];

// Install: Cache critical static assets + optional WASM core
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(STATIC_ASSETS);
      await Promise.allSettled(
        OPTIONAL_WASM_ASSETS.map((asset) =>
          fetch(asset).then((res) => {
            if (res && res.ok) return cache.put(asset, res);
          })
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// Activate: Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Network-First for HTML navigations, Stale-While-Revalidate for static & WASM assets
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // HTML document navigations: Network-First so users receive the latest app shell when online
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type !== 'opaque') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        return caches.match(event.request).then((cached) => cached || caches.match('./index.html'));
      })
    );
    return;
  }

  // Static assets (JS, CSS, WASM, i18n, icons): Stale-While-Revalidate
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type !== 'opaque') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
