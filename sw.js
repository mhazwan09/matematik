/* Makes the app work offline. Online it always fetches the newest files, so there is no version
   number to change after an update or after adding a data file. */
var CACHE = 'latih-matematik';
var CORE = ['./', 'index.html', 'style.css', 'print.css', 'core.js', 'print.js', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
var YEARS = [5, 6], WAIT = 2500, slowUntil = 0;

function get(url) { return fetch(url, { cache: 'no-cache' }); }

/* save data/t5-unit1.js, data/t5-unit2.js ... until one is missing */
function saveUnits(cache, year, n) {
  var url = 'data/t' + year + '-unit' + n + '.js';
  return get(url).then(function (r) { if (r.ok) return cache.put(url, r).then(function () { return saveUnits(cache, year, n + 1); }); });
}
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) { return get(u).then(function (r) { if (!r.ok) throw new Error(u); return c.put(u, r); }); })
      .concat(YEARS.map(function (y) { return saveUnits(c, y, 1); })));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.url.indexOf(self.registration.scope) !== 0) return;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (old) {
      var fresh = get(req.url).then(function (r) { if (r.ok) cache.put(req.url.split(/[?#]/)[0], r.clone()); return r; });
      if (!old) return fresh.catch(function () { return new Response('', { status: 404 }); });
      if (Date.now() < slowUntil) { fresh.catch(function () {}); return old; }
      /* weak Wi-Fi: after a short wait use the saved copy */
      return new Promise(function (done) {
        var t = setTimeout(function () { slowUntil = Date.now() + 30000; done(old); }, WAIT);
        fresh.then(function (r) { clearTimeout(t); done(r.ok ? r : old); }, function () { clearTimeout(t); done(old); });
      });
    });
  }));
});
