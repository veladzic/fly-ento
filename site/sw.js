"use strict";
/* Offline-Modus: alle Seiten beim Installieren speichern, Fotos beim Ansehen (oder alle über „Offline speichern“). */
/* V und FILES trägt build/version.py ein: vor jedem Hochladen laufen lassen. FILES = Datei und Prüfsumme, dieselbe wie ?v= in index.html */
const V = "184";
const FILES = {"style.css":"8604b26d","mapdata.js":"0860f8ff","key-art.js":"c451a4f0","deep.js":"c9502cf9","insect-view.js":"bfac2e0f","wissen.js":"19f8eacb","quiz.js":"f182a520","fish-data.js":"91b8d74c","neu.js":"e1b44d29","wiki-data.js":"31b52175","wiki.js":"c4270671","knots-data.js":"ba1dfb9e","cast-anim.js":"0389c468","knot-art.js":"6bdd5754","knots.js":"86ab9270","overhead-data.js":"425ad585","overhead.js":"8877eadb","spey-data.js":"45de3e4c","spey.js":"0f0543d5","euro-data.js":"acdff73e","euro.js":"df628a1b","castlex-data.js":"4561d5fd","castlex.js":"7420a9e7","tying-data.js":"eaf8343d","tying.js":"737f4688","rod.js":"064343c5","line-data.js":"90fffeac","taper.js":"30b1270e","lineguide.js":"862de3b0","gear.js":"4c2e94f1","builder-data.js":"fdc3bf07","builder-data-en.js":"799ea531","moves.js":"65b7fa0d","builder.js":"7c2c97c3","wasser.js":"5e5cad3a","fuehren.js":"1415bd4c","drift-sim.js":"ecea13ae","drift-data.js":"9509bff4","drift.js":"a9ef8e52","i18n.js":"0676b192","data.js":"64d45fc8","data_extra.js":"d3432085","data-en.js":"7ec1857b","data_extra-en.js":"0b2afb84","subphotos.js":"2a1658bd","app.js":"028818cd","features.js":"6f11dce9","settings.js":"828939e5","search.js":"4f5e1816","bench3d.js":"08528fd0","cast3d.js":"3d3963e8","fish-model.js":"99c37e8f","fly-model.js":"675aba80","fly-render.js":"5a2cebf1","flywater.js":"3c2e4c69","insect-adults.js":"a6424c51","insect-eggs.js":"cde4a79f","insect-hatch.js":"6e63ad1c","insect-model.js":"3b0c2ed1","insect-nymphs.js":"3c65118f","insect-prey.js":"6e5c01df","insect-prey2.js":"e9a343cb","knot-tight.js":"5a1625fe","knot3d.js":"a6a24996","leader-knots.js":"f2c46887","leader3d.js":"4fc3c1c4","lib/three.min.js":"7a7802bf","person3d.js":"e1ecb8b5","prop3d.js":"83758b11","river.js":"71fcb9cb","rod3d.js":"8f8ba219","steigen.js":"98250316","tie3d.js":"11f0d504","uw.js":"5198e956","uwf-asp.js":"35021666","uwf-barbel.js":"6fadac3f","uwf-char.js":"ac054abc","uwf-chub.js":"faa9785d","uwf-grayling.js":"0f50e6cc","uwf-huchen.js":"459231aa","uwf-koppe.js":"7b0ff0a2","uwf-marble.js":"6acbc061","uwf-pike.js":"c4062dab","uwf-rainbow.js":"becaef91","uwf-trout.js":"3b5b2ac0"};
const VERSION = "flyento-v" + V, PHOTOS = "flyento-photos-v1";
const FONTS = ["inter-tight-latin-wght-normal", "inter-tight-latin-ext-wght-normal"].map(f => "fonts/" + f + ".woff2");
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png"].concat(FONTS, Object.keys(FILES).map(f => f + "?v=" + FILES[f]));
const wait = t => new Promise(r => setTimeout(r, t));
const isPage = t => t.includes(`data-v="${V}"`); /* gehört dieses index.html zu den Dateien dieser Version? */

/* Alles oder nichts: fehlt beim Installieren eine Datei, schlägt die Installation fehl. Dann bleiben der alte Service Worker
   und sein vollständiger Speicher, und der Browser versucht es beim nächsten Besuch noch einmal.
   Nach einem Update kommen unveränderte Dateien (gleiche Prüfsumme) aus dem alten Speicher, der Rest erst, wenn die Seite schon steht */
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    if (self.registration.active) await wait(3000);
    const c = await caches.open(VERSION);
    await Promise.all(CORE.map(async u => {
      const fix = /\?v=|\.woff2$/.test(u), old = fix && await caches.match(u), r = old || await fetch(u, fix ? {} : {cache: "reload"});
      if (!r.ok) throw new Error(u + " " + r.status);
      if ((u === "./" || u === "index.html") && !isPage(await r.clone().text())) throw new Error("index.html passt nicht zu Version " + V);
      await c.put(u, r);
    }));
    await self.skipWaiting();
  })());
});
/* Die vorige Version bleibt liegen: eine noch offene alte Seite lädt ihre Skripte weiter daraus */
self.addEventListener("activate", e => {
  const num = k => +k.slice(9);
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^flyento-v\d+$/.test(k) && k !== VERSION).sort((a, b) => num(b) - num(a)).slice(1).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Nach einem Update die gespeicherten Bilder mit bilder.json vergleichen und nur die geänderten neu holen. Einmal je Version, angestoßen von settings.js, wenn die Seite steht */
let job = null;
const renew = () => job || (job = (async () => {
  const own = await caches.open(VERSION); if (await own.match("bilder-geprueft")) return;
  const list = await (await fetch("bilder.json?v=" + V)).json(), c = await caches.open(PHOTOS), root = new URL("./", self.registration.scope).href;
  for (const q of await c.keys()) {
    const want = list[q.url.slice(root.length).split("?")[0]]; if (!want) continue;
    const sum = new Uint8Array(await crypto.subtle.digest("SHA-1", await (await c.match(q)).arrayBuffer()));
    if ([...sum.slice(0, 4)].map(b => b.toString(16).padStart(2, "0")).join("") === want) continue;
    const r = await fetch(q.url, {cache: "reload"}); if (r.ok) await c.put(q, r);
  }
  await own.put("bilder-geprueft", new Response(V));
})().catch(() => {}).finally(() => { job = null; }));
self.addEventListener("message", e => { if (e.data === "bilder") e.waitUntil(renew()); });

/* Zuerst der Speicher dieser Version, dann die übrigen (Fotos, vorige Version) */
const saved = async u => (await (await caches.open(VERSION)).match(u)) || caches.match(u);
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (req.cache === "reload" && req.mode !== "navigate") return; /* „Offline speichern“ holt ein geändertes Bild ausdrücklich neu */
  const root = new URL("./", self.registration.scope).pathname;
  if (req.mode === "navigate" && (url.pathname === root || url.pathname === root + "index.html")) {
    /* Seite aus dem Netz, damit Neues gleich da ist; antwortet es nicht in 1,5 s oder gar nicht, die gespeicherte */
    const net = fetch(req.url, {cache: "no-cache"}).then(r => { if (!r.ok) throw new Error(r.status); return r; });
    e.respondWith(saved("index.html").then(hit => hit ? Promise.race([net.catch(() => hit), wait(1500).then(() => hit)]) : net));
    /* nur speichern, was zu den gespeicherten Skripten passt: eine neuere Seite bringt ihren eigenen Service Worker mit */
    e.waitUntil(net.then(r => r.clone()).then(async r => { const cp = r.clone(); if (isPage(await r.text())) await (await caches.open(VERSION)).put("index.html", cp); }).catch(() => {}));
    return;
  }
  const pic = /\/(fotos|fliegen|knoten)\//.test(url.pathname);
  e.respondWith(saved(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok && r.status === 200) { const cp = r.clone(); e.waitUntil(caches.open(pic ? PHOTOS : VERSION).then(c => c.put(req, cp)).catch(() => {})); }
    return r;
  })));
});
