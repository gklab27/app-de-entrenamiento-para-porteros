// Uso sin conexión de la web con venta. publicar.mjs pone aquí la lista de archivos de cada versión, con su huella; este archivo suelto no hace nada.
// La app entera se guarda de una vez y cambia de versión de una vez: nunca se mezclan archivos de dos versiones.
const LISTA = {}, VERSION = '';
const APP = 'gk-app-' + VERSION, DATOS = 'gk-datos', ESPERA = 4000, TOPE = 90;
const huella = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(APP), antes = [];
  // Lo que no ha cambiado se copia de la versión anterior, para no gastar datos
  for (const n of await caches.keys()) if (n.startsWith('gk-app-') && n !== APP) { const v = await caches.open(n), l = await v.match('/lista-de-version'); if (l) antes.push([v, await l.json()]); }
  await Promise.all(Object.entries(LISTA).map(async ([u, h]) => {
    for (const [v, l] of antes) if (l[u] === h) { const r = await v.match(u); if (r) return c.put(u, r); }
    const r = await fetch(u, { cache: 'no-store' }), b = await r.arrayBuffer(); if (!r.ok || await huella(b) !== h) throw new Error('otra versión: ' + u);
    return c.put(u, new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } }));
  }));
  await c.put('/lista-de-version', new Response(JSON.stringify(LISTA)));
})().catch(async x => { await caches.delete(APP); throw x; })));

self.addEventListener('activate', e => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith('gk-app-') && n !== APP) await caches.delete(n); await self.clients.claim(); })()));

// Al quitarla (una compra devuelta), la página abierta sigue pasando por aquí hasta que se cierra: desde ese momento ya no se guarda nada
let fuera = false;
self.addEventListener('message', e => {
  if (e.data === 'ya') self.skipWaiting();
  if (e.data === 'fuera') fuera = true;
  // Los resultados y escudos que la página cargó antes de que existiera este archivo
  if (Array.isArray(e.data?.guarda)) e.waitUntil(Promise.all(e.data.guarda.map(async u => { const c = await caches.open(DATOS); if (!await c.match(u)) { const r = await fetch(u).catch(() => null); if (r?.ok) await c.put(u, r); } })));
});

const dato = p => p === '/rffm.json' || /^\/(cal|ligas)\/.*\.json$/.test(p), figura = p => /^\/(escudos|propios|pantallas|ligas\/\w+\/escudos)\//.test(p);
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (fuera || e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (u.pathname in LISTA) return e.respondWith((async () => await (await caches.open(APP)).match(u.pathname) || fetch(e.request))());
  if (dato(u.pathname)) e.respondWith(reciente(e, u.pathname)); else if (figura(u.pathname)) e.respondWith(fija(u.pathname));
});
// Resultados: primero la red, para que estén al día. Si no hay o tarda, los últimos que se vieron
async function reciente(e, p) {
  const c = await caches.open(DATOS), red = fetch(p, { cache: 'no-cache' }).then(async r => { if (r.ok && !fuera) await c.put(p, r.clone()); return r; });
  e.waitUntil(red.catch(() => { })); const v = await c.match(p); if (!v) return red;
  return Promise.race([red.then(r => r.ok ? r : v), new Promise(r => setTimeout(() => r(v), ESPERA))]).catch(() => v);
}
// Escudos: el nombre cambia si cambia el dibujo, así que el guardado siempre vale. Se guardan solo los que se han visto, con un tope
async function fija(p) {
  const c = await caches.open(DATOS), v = await c.match(p); if (v) return v; const r = await fetch(p);
  if (r.ok && !fuera) { const k = r.clone(); await c.put(p, k).catch(() => { }); const l = (await c.keys()).filter(q => figura(new URL(q.url).pathname)); for (const q of l.slice(0, Math.max(0, l.length - TOPE))) await c.delete(q); } return r;
}
