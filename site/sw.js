"use strict";
/* Offline-Modus: Grundseite beim Installieren speichern, Fotos beim Ansehen. */
const VERSION = "flyento-v106";
const CORE = ["./", "index.html", "style.css?v=106", "i18n.js?v=106", "data.js?v=106", "data_extra.js?v=106", "data-en.js?v=106", "data_extra-en.js?v=106", "subphotos.js?v=106", "mapdata.js?v=106", "key-art.js?v=106", "app.js?v=106", "features.js?v=106", "deep.js?v=106", "wissen.js?v=106", "neu.js?v=106", "manifest.webmanifest", "icon-192.png", "builder-data.js?v=106", "builder-data-en.js?v=106", "builder2d.js?v=106", "wiki-data.js?v=106", "wiki.js?v=106", "knots-data.js?v=106", "knot-art.js?v=106", "knots.js?v=106", "cast-anim.js?v=106", "overhead-data.js?v=106", "overhead.js?v=106", "spey-data.js?v=106", "spey.js?v=106", "castlex.js?v=106", "tying-data.js?v=106", "tying.js?v=106", "builder.js?v=106", "builder3d.js?v=106", "lib/three.min.js?v=106", "lib/OrbitControls.js?v=106"];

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
