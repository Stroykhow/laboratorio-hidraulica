// Funcionamiento sin conexión: guarda todos los archivos de la plataforma en el equipo.
// Al publicar cambios, sube el número de VERSION para que los equipos descarguen la nueva versión.
const VERSION = 'v4';
const CACHE = `lab-hidraulica-${VERSION}`;
const ARCHIVOS = [
  './', 'index.html', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'css/estilos.css',
  'js/app.js', 'js/ui.js', 'js/agua.js', 'js/calculos.js', 'js/grafica.js',
  'js/practicas/indice.js', 'js/practicas/aforador.js', 'js/practicas/propiedades.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('lab-hidraulica-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero la red (para recibir actualizaciones); si no hay conexión, la copia guardada
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
