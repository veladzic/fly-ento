"use strict";
/* Offline-Modus: Grundseite beim Installieren speichern, Fotos beim Ansehen. */
const VERSION = "flyento-v10";
const CORE = ["./", "index.html", "style.css?v=10", "data.js?v=10", "data_extra.js?v=10", "subphotos.js?v=10", "mapdata.js?v=10", "app.js?v=10", "features.js?v=10", "deep.js?v=10", "wissen.js?v=10", "neu.js?v=10", "manifest.webmanifest", "icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("flyento-v") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put("index.html", cp)); return r; }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(url.pathname.includes("/fotos/") ? "flyento-photos-v1" : VERSION).then(c => c.put(req, cp)); }
    return r;
  })));
});
