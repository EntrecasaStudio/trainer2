const CACHE = 'trainer2-v2-559';
const PRECACHE = [
  './',
  './index.html',
  './src/main.js',
  './src/store.js',
  './src/seed.js',
  './src/rutina-version.js',
  './src/router.js',
  './src/ejercicios-catalogo.js',
  './src/equipamiento.js',
  './src/lugares.js',
  './src/cambios.js',
  './src/adyacencia.js',
  './src/generador.js',
  './src/planificador.js',
  './src/utils/inferUsaPeso.js',
  './src/utils/calendar.js',
  './src/utils/format.js',
  './src/utils/units.js',
  './src/utils/muscle-illustrations.js',
  './src/utils/figura.js',
  './src/animaciones.js',
  './src/js/components/mini-figura.js',
  './images/kettlebell-3d.png',
  // Íconos: antes venían de unpkg.com, que el worker no toca (sólo cachea el
  // propio origen). Sin conexión, o con el CDN lento, quedaban cuadrados vacíos.
  './vendor/phosphor/regular.css',
  './vendor/phosphor/light.css',
  './vendor/phosphor/fill.css',
  './vendor/phosphor/Phosphor.woff2',
  './vendor/phosphor/Phosphor-Light.woff2',
  './vendor/phosphor/Phosphor-Fill.woff2',
  './src/js/views/home.js',
  './src/js/views/rutinas.js',
  './src/js/views/workout.js',
  './src/js/views/ejercicios.js',
  './src/js/views/rutina-edit.js',
  './src/js/views/lugar-wizard.js',
  './src/js/views/planificador-ui.js',
  './src/js/views/generador-ui.js',
  './src/js/views/cambios-ui.js',
  './src/js/views/historial.js',
  './src/js/views/progreso.js',
  './src/js/components/toast.js',
  './src/js/components/lugar-filtro.js',
  './src/js/components/viewport.js',
  './src/js/components/modal.js',
  './src/js/services/firebase.js',
  './src/js/services/cuenta.js',
  './src/persona-datos.js',
  './src/js/components/persona.js',
  './src/js/services/sync.js',
  './src/js/components/nav.js',
  './src/styles/tokens.css',
  './src/styles/components.css',
  './src/styles/views.css',
  './src/styles/workout.css',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(PRECACHE))
  );
  self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // El worker solo se mete con GETs del propio origen. Todo lo demas pasa
  // derecho al navegador, sin tocarlo.
  //
  // ESTO ERA EL BUG. Habia un catch-all que agarraba TODO lo que no fuera JS
  // o CSS propio y lo volvia a pedir desde el worker:
  //
  //     e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  //
  // Firestore no habla por pedidos sueltos: abre un canal (WebChannel) con
  // respuestas que van llegando de a pedazos, y una respuesta en streaming
  // que pasa por el worker llega cortada. El SDK lo lee como que no hay red y
  // se declara offline — "Failed to get document because the client is
  // offline"— con el WiFi andando.
  //
  // Y no servia para nada: esa rama nunca guardaba en el cache (el unico
  // caches.put esta en la rama de abajo), asi que para lo ajeno al origen era
  // buscar en un cache donde nunca hubo nada y despues ir a la red igual.
  // Puro rodeo con un riesgo encima.
  if (e.request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  // Network-first for own JS/CSS/HTML — always get latest, fallback to cache offline
  if (url.pathname.endsWith('.js') || url.pathname.endsWith('.css') || url.pathname.endsWith('.html') || url.pathname === '/' || url.pathname.endsWith('/')) {
    e.respondWith(
      fetch(e.request)
        .then(resp => {
          const clone = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return resp;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // Cache-first para las imagenes propias, que estan en PRECACHE.
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});

self.addEventListener('message', (e) => {
  if (e.data?.type === 'SKIP_WAITING') self.skipWaiting();
  // Lets the app show which build is actually running (update diagnostics).
  if (e.data?.type === 'GET_VERSION' && e.ports && e.ports[0]) {
    e.ports[0].postMessage(CACHE);
  }
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});
