"use strict";
/* Offline-Modus: Grundseite beim Installieren speichern, Fotos beim Ansehen. */
/* Eine Versionsnummer für alles: beim Erhöhen auch alle ?v= in index.html anpassen */
const V = "158";
const VERSION = "flyento-v" + V;
const FONTS = ["inter-tight-latin-wght-normal", "inter-tight-latin-ext-wght-normal"].map(f => "fonts/" + f + ".woff2");
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png"].concat(FONTS, ["style.css", "i18n.js", "data.js", "data_extra.js", "data-en.js", "data_extra-en.js", "subphotos.js", "mapdata.js", "key-art.js", "app.js", "features.js", "deep.js", "wissen.js", "quiz.js", "fish-data.js", "neu.js", "builder-data.js", "builder-data-en.js", "wiki-data.js", "wiki.js", "knots-data.js", "knot-art.js", "knots.js", "cast-anim.js", "overhead-data.js", "overhead.js", "spey-data.js", "spey.js", "euro-data.js", "euro.js", "castlex-data.js", "castlex.js", "tying-data.js", "tying.js", "rod.js", "person3d.js", "rod3d.js", "line-data.js", "taper.js", "lineguide.js", "gear.js", "moves.js", "builder.js", "wasser.js", "fuehren.js", "drift-sim.js", "drift-data.js", "drift.js", "search.js", "fly-model.js", "fly-render.js", "prop3d.js", "flywater.js", "knot-tight.js", "knot3d.js", "river.js", "cast3d.js", "uw.js", "tie3d.js", "bench3d.js", "leader-knots.js", "leader3d.js", "lib/three.min.js"].map(f => f + "?v=" + V));

const PHOTOS = "flyento-photos-v1";

/* Alles oder nichts: fehlt beim Installieren eine Datei, schlägt die Installation fehl. Dann bleiben der alte Service Worker
   und sein vollständiger Speicher, und der Browser versucht es beim nächsten Besuch noch einmal */
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("flyento-v") && k !== VERSION).map(k => caches.delete(k)))).then(() => { renew(); return self.clients.claim(); }));
});
/* Nach einem Update die schon gespeicherten Fliegen- und Knotenbilder im Hintergrund erneuern, damit neu gezeichnete nicht erst beim zweiten Ansehen erscheinen.
   Unveränderte Dateien kosten nur eine kurze Nachfrage. Absichtlich nicht in waitUntil: das würde die Seite aufhalten */
async function renew() {
  try {
    const c = await caches.open(PHOTOS), list = (await c.keys()).filter(r => /\/(fliegen|knoten)\//.test(new URL(r.url).pathname));
    const next = async () => { for (let r; (r = list.shift());) { try { const n = await fetch(r.url, {cache: "no-cache"}); if (n.ok) await c.put(r.url, n); } catch (e) { return; } } };
    await Promise.all([next(), next(), next(), next(), next(), next()]);
  } catch (e) {}
}
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const root = new URL("./", self.registration.scope).pathname;
  if (req.mode === "navigate" && (url.pathname === root || url.pathname === root + "index.html")) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put("index.html", cp)); return r; }).catch(() => caches.match("index.html")));
    return;
  }
  /* Fotos, Fliegen- und Knotenbilder: sofort aus dem Speicher, dazu im Hintergrund neu holen (der Browser fragt meist nur nach, ob sich die Datei geändert hat).
     So erscheint ein ersetztes Foto beim nächsten Ansehen statt nie; ohne Netz bleibt das gespeicherte */
  if (/\/(fotos|fliegen|knoten)\//.test(url.pathname)) {
    const fresh = fetch(req).then(r => { if (!r.ok) return r; const cp = r.clone(); return caches.open(PHOTOS).then(c => c.put(req, cp)).then(() => r, () => r); });
    e.respondWith(caches.match(req).then(hit => hit || fresh));
    e.waitUntil(fresh.catch(() => {}));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
    return r;
  })));
});
