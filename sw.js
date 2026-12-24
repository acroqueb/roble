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

// Página y código: primero la red, para que un arreglo publicado llegue al abrir la app (no-cache revalida
// con el servidor en vez de confiar en la copia de 10 minutos del navegador). Sin conexión, o si la red
// tarda más de 3 s, sirve la copia guardada. Imágenes: primero la copia, porque no cambian.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const guardada = () => caches.match(req, { ignoreSearch: true });
  const red = async () => {
    const res = await fetch(req.url, { cache: 'no-cache' });
    if (res.ok) await (await caches.open(CACHE)).put(req, res.clone());
    return res;
  };
  if (req.destination === 'image') return e.respondWith(guardada().then(hit => hit || red()));
  e.respondWith(new Promise((listo, falla) => {
    const t = setTimeout(() => guardada().then(hit => hit && listo(hit)), 3000);
    red().then(
      res => { clearTimeout(t); if (res.ok) listo(res); else guardada().then(hit => listo(hit || res)); },
      () => { clearTimeout(t); guardada().then(hit => hit ? listo(hit) : falla(new TypeError('Sin conexión y sin copia guardada'))); });
  }));
});
