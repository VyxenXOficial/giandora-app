/* Guarda la app en el teléfono para que abra rápido y funcione sin internet.
   Los datos NO pasan por aquí: Firebase se encarga de guardarlos y sincronizarlos.
   Al publicar una versión nueva, cambia VERSION para que todos la reciban. */
const VERSION = 'giandora-web-6';
const FOTOS = 'giandora-fotos-1';   // las fotos casi no cambian: se guardan aparte y no se vuelven a bajar
const SHELL = ['./', 'index.html', 'cloud.js', 'excel-map.js', 'fotos.js', 'avatares.js', 'firebase-config.js', 'manifest.webmanifest',
  'lib/core.js', 'lib/synapse.js', 'lib/share.js', 'lib/filesystem.js', 'lib/app.js',
  'lib/firebase/firebase-app.js', 'lib/firebase/firebase-auth.js', 'lib/firebase/firebase-firestore.js',
  'icons/icon-192.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== FOTOS).map(k => caches.delete(k))))
    .then(() => caches.open(FOTOS)).then(c => c.keys().then(ks => Promise.all(ks.filter(k => k.url.includes('/lib/ocr/')).map(k => c.delete(k)))))   // el lector de tickets ya no se usa: libera su espacio
    .then(() => self.clients.claim()));
});
/* Primero intenta internet (para recibir cambios), si no hay, usa lo guardado */
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/img\//.test(u.pathname)) {   // fotos
    e.respondWith(caches.open(FOTOS).then(c => c.match(e.request).then(hit => hit ||
      fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
