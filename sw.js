/* Retired service worker.
   The site no longer registers a service worker, and no page in this repo ever
   did: this file is here only to clear registrations and caches left behind in
   browsers that visited an older build. It installs, wipes every cache, then
   unregisters itself, so nothing is served from a stale cache again. */
self.addEventListener("install", function () { self.skipWaiting(); });

self.addEventListener("activate", function (e) {
  e.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (err) {}
    await self.clients.claim();
    var list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    await self.registration.unregister();
    list.forEach(function (c) { try { c.navigate(c.url); } catch (err) {} });
  })());
});
