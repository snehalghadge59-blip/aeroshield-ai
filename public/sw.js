/**
 * @fileoverview AeroShield AI — Offline Service Worker (Cache-First Strategy)
 *
 * Ensures the app remains accessible during network disruptions —
 * critical for urban air quality emergencies when connectivity is degraded
 * due to infrastructure overload during smog alerts.
 *
 * Strategy: Cache-First with Network Fallback
 * - On install: pre-cache shell assets for immediate offline access
 * - On fetch: serve from cache first; fall back to network; serve root on error
 * - On activate: purge stale caches from previous SW versions
 *
 * @version 1.1.0
 */

/** Cache name — bump version to force invalidation on new deployments */
const CACHE_NAME = 'aeroshield-v1.1';

/** Critical shell assets to pre-cache on service worker install */
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
];

/**
 * Install event: pre-cache all critical shell assets.
 * skipWaiting() ensures the new SW activates immediately without waiting
 * for existing clients to close.
 *
 * @param {ExtendableEvent} event
 */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
      .then(() => self.skipWaiting()),
  );
});

/**
 * Activate event: clean up caches from previous SW versions.
 * clients.claim() makes this SW take control of all open clients immediately.
 *
 * @param {ExtendableEvent} event
 */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/**
 * Fetch event: Cache-First with network fallback.
 * Only intercepts GET requests — POST/PUT/DELETE bypass the cache.
 *
 * @param {FetchEvent} event
 */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(
      (cached) =>
        cached ||
        fetch(event.request).catch(() => caches.match('/')),
    ),
  );
});
