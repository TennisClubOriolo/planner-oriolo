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

/* Notifiche push del club */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'Planner Oriolo';
  var opts = {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: { url: d.url || './' }
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf('planner-oriolo') !== -1) { list[i].focus(); return list[i].navigate(url); }
    }
    return clients.openWindow(url);
  }));
});
