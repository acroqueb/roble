'use strict';
// La página y su lógica (index.html + coach.js) se bajan JUNTAS y se guardan como una sola respuesta,
// con coach.js incrustado. Así nunca se mezclan versiones distintas, ni con mala señal a mitad de una
// actualización: o llega la pareja nueva completa, o se usa la pareja guardada.
const CACHE = 'roble-v4';
const RAIZ = new URL('./', self.location).href;
const RESTO = ['./manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const ETIQUETA = /<script src="\.\/coach\.js[^"]*"><\/script>/; // la de index.html, con su ?v=

// no-cache revalida con el servidor en vez de confiar en la copia de 10 minutos del navegador.
const fresco = async url => {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(url + ': ' + res.status);
  return res;
};
const html = cuerpo => new Response(cuerpo, { headers: { 'content-type': 'text/html; charset=utf-8' } });

const version = texto => (/const VERSION = (\d+)/.exec(texto) || [])[1];
// Baja la pareja y, si cambió, la guarda. Sin la etiqueta no hay dónde incrustar: la página se entrega
// tal cual y pide coach.js por su cuenta.
async function pagina() {
  const [pag, js] = await Promise.all(['./index.html', './coach.js'].map(u => fresco(u).then(r => r.text())));
  // Durante una publicación el servidor puede entregar un archivo nuevo y el otro todavía viejo: esa pareja no se usa ni se guarda.
  if (version(pag) !== version(js)) throw new Error('página y lógica de versiones distintas');
  const cuerpo = pag.replace(ETIQUETA, () => `<script>${js}</script>`);
  const c = await caches.open(CACHE), previa = await c.match(RAIZ);
  if (!previa || await previa.text() !== cuerpo) await c.put(RAIZ, html(cuerpo));
  return { res: html(cuerpo), js };
}
// Guarda los dibujos que usa esa lógica y que todavía no están. La lista sale del coach.js recién
// bajado (no de una copia que el navegador pueda tener vieja); una imagen rota no frena nada.
async function dibujos(js) {
  const c = await caches.open(CACHE);
  const lista = new Function(js + '\nreturn Coach.assets();')();
  await Promise.all(lista.map(async u => { if (!await c.match(u)) await fresco(u).then(r => c.put(u, r)).catch(() => {}); }));
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const { js } = await pagina();
  await dibujos(js);
  await (await caches.open(CACHE)).addAll(RESTO);
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('roble-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// Primero la red, para que un arreglo publicado llegue al abrir la app. Sin conexión, o si la red tarda
// más de 3 s, se sirve la copia guardada. Imágenes: primero la copia, porque no cambian.
const conRespaldo = (red, guardada) => new Promise((listo, falla) => {
  const t = setTimeout(() => guardada().then(hit => hit && listo(hit)), 3000);
  red.then(
    res => { clearTimeout(t); if (res.ok) listo(res); else guardada().then(hit => listo(hit || res)); },
    () => { clearTimeout(t); guardada().then(hit => hit ? listo(hit) : falla(new TypeError('Sin conexión y sin copia guardada'))); });
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.href.split(/[?#]/)[0].replace(/index\.html$/, '') === RAIZ) {
    const nueva = pagina();
    // Aunque ya se haya respondido con la copia, la descarga lenta termina y queda guardada. En cada apertura con
    // conexión se completan además los dibujos que falten: los nuevos, o uno que falló al instalar con mala señal.
    e.waitUntil(nueva.then(p => dibujos(p.js)).catch(() => {}));
    return e.respondWith(conRespaldo(nueva.then(p => p.res), () => caches.match(RAIZ)));
  }
  const guardada = () => caches.match(req, { ignoreSearch: true });
  const red = async () => {
    const res = await fetch(req.url, { cache: 'no-cache' });
    if (res.ok) await (await caches.open(CACHE)).put(req, res.clone());
    return res;
  };
  if (req.destination === 'image') return e.respondWith(guardada().then(hit => hit || red()));
  e.respondWith(conRespaldo(red(), guardada));
});
