/**
 * THE GENESIS OF LIFE — Offline-Capable PWA Service Worker
 * Caches core app shell, Three.js modules, icons, and all 3D stage modules
 * for fast mobile PWA startup and offline viewing.
 */

const CACHE_NAME = 'genesis-of-life-v2';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/main.css',
  './css/ui.css',
  './css/stage-cards.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './vendor/three.module.js',
  './vendor/three.core.js',
  './vendor/jsm/controls/OrbitControls.js',
  './vendor/jsm/environments/RoomEnvironment.js',
  './js/main.js',
  './js/audio/sound-effects.js',
  './js/scene/camera-controller.js',
  './js/scene/geometry-utils.js',
  './js/scene/fetus-builder.js',
  './js/scene/materials.js',
  './js/scene/scene-manager.js',
  './js/ui/info-drawer.js',
  './js/ui/timeline-controller.js',
  './js/stages/stage-data.js',
  './js/stages/stage-ovulation.js',
  './js/stages/stage-menstruation.js',
  './js/stages/stage-intercourse.js',
  './js/stages/stage-odyssey.js',
  './js/stages/stage-fertilization.js',
  './js/stages/stage-cleavage.js',
  './js/stages/stage-blastocyst.js',
  './js/stages/stage-implantation.js',
  './js/stages/stage-week3-gastrulation.js',
  './js/stages/stage-week4-heartbeat.js',
  './js/stages/stage-week5-limb-buds.js',
  './js/stages/stage-week6-differentiation.js',
  './js/stages/stage-week7-blueberry.js',
  './js/stages/stage-week12-fetal.js',
  './js/stages/stage-week20-quickening.js',
  './js/stages/stage-week32-vertex.js',
  './js/stages/stage-delivery-dilation.js',
  './js/stages/stage-delivery-birth.js',
  './js/stages/stage-delivery-placenta.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network-first with cached shell fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Static same-origin assets: stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
