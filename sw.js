'use strict';
importScripts('./coach.js');

const CACHE = 'roble-v1';
const SHELL = ['./', './index.html', './coach.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(SHELL);
  await Promise.all(self.Coach.assets().map(u => c.add(u).catch(() => {}))); // una imagen rota no frena la instalación
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('roble-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// ponytail: stale-while-revalidate, una versión nueva se ve a la segunda apertura; agregar aviso "Actualizar" si molesta.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const cache = caches.open(CACHE);
  const red = fetch(req).then(async res => {
    if (res.ok) await (await cache).put(req, res.clone());
    return res;
  });
  e.waitUntil(red.catch(() => {}));
  e.respondWith(cache.then(c => c.match(req, { ignoreSearch: true })).then(hit => hit || red));
});
