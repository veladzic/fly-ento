"use strict";
/* Offline-Modus: Grundseite beim Installieren speichern, Fotos beim Ansehen. */
const VERSION = "flyento-v109";
const CORE = ["./", "index.html", "style.css?v=108", "i18n.js?v=108", "data.js?v=108", "data_extra.js?v=108", "data-en.js?v=108", "data_extra-en.js?v=108", "subphotos.js?v=108", "mapdata.js?v=108", "key-art.js?v=108", "app.js?v=108", "features.js?v=108", "deep.js?v=108", "wissen.js?v=108", "neu.js?v=108", "manifest.webmanifest", "icon-192.png", "builder-data.js?v=108", "builder-data-en.js?v=108", "builder2d.js?v=108", "wiki-data.js?v=108", "wiki.js?v=108", "knots-data.js?v=108", "knot-art.js?v=108", "knots.js?v=108", "cast-anim.js?v=108", "overhead-data.js?v=108", "overhead.js?v=108", "spey-data.js?v=108", "spey.js?v=108", "castlex.js?v=108", "tying-data.js?v=108", "tying-art.js?v=108", "tying.js?v=108", "rod.js?v=108", "gear.js?v=108", "builder.js?v=108", "search.js?v=108", "builder3d.js?v=108", "lib/three.min.js?v=108", "lib/OrbitControls.js?v=108"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("flyento-v") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const root = new URL("./", self.registration.scope).pathname;
  if (req.mode === "navigate" && (url.pathname === root || url.pathname === root + "index.html")) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put("index.html", cp)); return r; }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(url.pathname.includes("/fotos/") ? "flyento-photos-v1" : VERSION).then(c => c.put(req, cp)); }
    return r;
  })));
});
