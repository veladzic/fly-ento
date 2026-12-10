"use strict";
/* Offline-Modus: Grundseite beim Installieren speichern, Fotos beim Ansehen. */
const VERSION = "flyento-v82";
const CORE = ["./", "index.html", "style.css?v=82", "data.js?v=82", "data_extra.js?v=82", "subphotos.js?v=82", "mapdata.js?v=82", "app.js?v=82", "features.js?v=82", "deep.js?v=82", "wissen.js?v=82", "neu.js?v=82", "manifest.webmanifest", "icon-192.png", "builder-data.js?v=82", "builder2d.js?v=82", "wiki-data.js?v=82", "wiki.js?v=82", "builder.js?v=82", "builder3d.js?v=82", "lib/three.min.js?v=82", "lib/OrbitControls.js?v=82"];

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
