"use strict";
/* Offline-Modus: Grundseite beim Installieren speichern, Fotos beim Ansehen. */
/* Eine Versionsnummer für alles: beim Erhöhen auch alle ?v= in index.html anpassen */
const V = "112";
const VERSION = "flyento-v" + V;
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png"].concat(["style.css", "i18n.js", "data.js", "data_extra.js", "data-en.js", "data_extra-en.js", "subphotos.js", "mapdata.js", "key-art.js", "app.js", "features.js", "deep.js", "wissen.js", "neu.js", "builder-data.js", "builder-data-en.js", "builder2d.js", "wiki-data.js", "wiki.js", "knots-data.js", "knot-art.js", "knots.js", "cast-anim.js", "overhead-data.js", "overhead.js", "spey-data.js", "spey.js", "castlex.js", "tying-data.js", "tying-art.js", "tying.js", "rod.js", "line-data.js", "lineguide.js", "gear.js", "builder.js", "search.js", "builder3d.js", "lib/three.min.js", "lib/OrbitControls.js"].map(f => f + "?v=" + V));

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
