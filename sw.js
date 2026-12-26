/* Planner Oriolo: la pagina deve essere sempre l'ultima versione.
   Strategia: per le pagine HTML vai sempre in rete ignorando la cache;
   se la rete non risponde, usa l'ultima copia salvata. */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  var isPagina = e.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('/planner-oriolo/');
  if (!isPagina) return;
  e.respondWith(
    fetch(e.request.url, { cache: 'no-store' }).then(function (resp) {
      var copia = resp.clone();
      caches.open('planner-oriolo-v1').then(function (c) { c.put(e.request, copia); });
      return resp;
    }).catch(function () {
      return caches.match(e.request);
    })
  );
});
