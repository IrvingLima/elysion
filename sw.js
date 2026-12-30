// Red primero para ver siempre la última versión; copia local si no hay conexión
const CACHE = 'elysion-0.6.0';
const ARCHIVOS = [
  './', 'index.html', 'estilo.css', 'manifest.webmanifest',
  'js/motor.js', 'js/partida.js', 'js/guardado.js', 'js/ui.js',
  'datos/polis.json', 'datos/laberinto.json',
  'recursos/fondo-sala-5.webp', 'recursos/asterion-1.webp', 'recursos/asterion-2.webp',
  'recursos/icono-192.png', 'recursos/icono-512.png',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith('elysion-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache: pregunta siempre al servidor si hay versión nueva
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error()));
});
