"use strict";
/* Offline-Modus: Grundseite beim Installieren speichern, Fotos beim Ansehen. */
const VERSION = "flyento-v102";
const CORE = ["./", "index.html", "style.css?v=102", "i18n.js?v=102", "data.js?v=102", "data_extra.js?v=102", "data-en.js?v=102", "data_extra-en.js?v=102", "subphotos.js?v=102", "mapdata.js?v=102", "app.js?v=102", "features.js?v=102", "deep.js?v=102", "wissen.js?v=102", "neu.js?v=102", "manifest.webmanifest", "icon-192.png", "builder-data.js?v=102", "builder-data-en.js?v=102", "builder2d.js?v=102", "wiki-data.js?v=102", "wiki.js?v=102", "knots-data.js?v=102", "knot-art.js?v=102", "knots.js?v=102", "builder.js?v=102", "builder3d.js?v=102", "lib/three.min.js?v=102", "lib/OrbitControls.js?v=102"];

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
