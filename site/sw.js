"use strict";
/* Offline-Modus: Grundseite beim Installieren speichern, Fotos beim Ansehen. */
const VERSION = "flyento-v105";
const CORE = ["./", "index.html", "style.css?v=104", "i18n.js?v=104", "data.js?v=104", "data_extra.js?v=104", "data-en.js?v=104", "data_extra-en.js?v=104", "subphotos.js?v=104", "mapdata.js?v=104", "app.js?v=104", "features.js?v=104", "deep.js?v=104", "wissen.js?v=104", "neu.js?v=104", "manifest.webmanifest", "icon-192.png", "builder-data.js?v=104", "builder-data-en.js?v=104", "builder2d.js?v=104", "wiki-data.js?v=104", "wiki.js?v=104", "knots-data.js?v=104", "knot-art.js?v=104", "knots.js?v=104", "cast-anim.js?v=104", "overhead-data.js?v=104", "overhead.js?v=104", "spey-data.js?v=104", "spey.js?v=104", "builder.js?v=104", "builder3d.js?v=104", "lib/three.min.js?v=104", "lib/OrbitControls.js?v=104"];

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
