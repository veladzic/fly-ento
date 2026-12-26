"use strict";
/* Insekt in 3D auf den Insektenseiten: drehbares Tier aus insect-model.js mit Punkten an den Merkmalen. Punkt oder Pfeil fährt hin, darunter steht, woran man es erkennt */
(function () {
  const V = document.documentElement.dataset.v || "1", ICO = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`, still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* Merkmale: Schlüssel aus InsectModel.marks, Name, Text, Vergleich */
  const TIERE = {
    clinger: {
      t: T("Nymphe der Klammerer", "Clinger nymph"), lat: "Heptageniidae, Ecdyonurus", group: "heptageniidae", pic: "in3_clinger.webp",
      s: T("Vorbild für die March Brown. Die Nymphe sitzt auf Steinen in schneller Strömung und schabt dort Algen ab. Sie schwimmt schlecht.", "The natural behind the March Brown. The nymph sits on stones in fast current and scrapes off algae. It is a poor swimmer."),
      m: [
        ["head", T("Kopf", "Head"), T("Flach und breit. Mit Kopf und Körper liegt sie so dicht am Stein, dass sie sich in schneller Strömung hält und in enge Spalten passt.", "Flat and broad. With head and body it lies so close to the stone that it holds on in fast current and fits into narrow gaps."), ""],
        ["eyes", T("Augen", "Eyes"), T("Sie sitzen oben auf dem Kopf, rundherum bleibt ein Rand frei. Dazwischen liegen drei kleine Punktaugen.", "They sit on top of the head with a margin left all around. Between them are three small simple eyes."), T("Augen oben statt am Rand: ein sicheres Zeichen für Klammerer.", "Eyes on top, not at the edge: a reliable sign of a clinger.")],
        ["pronotum", T("Halsschild", "Pronotum"), T("Die Ecken ziehen sich an beiden Seiten abgerundet nach hinten. Das ist das Kennzeichen der Gattung Ecdyonurus.", "The corners are drawn back and rounded on both sides. That is the mark of the genus Ecdyonurus."), T("Ohne diese Ecken, dafür mit einem dunkelroten Fleck auf jedem Schenkel: Rhithrogena.", "Without these corners but with a dark red spot on each femur: Rhithrogena.")],
        ["wings", T("Flügelscheiden", "Wing pads"), T("Hier wachsen die Flügel. Die Scheiden werden mit jeder Häutung größer. Im letzten Stadium sieht man die Flügel durch die Haut.", "The wings grow in here. The pads get bigger with every molt. In the last stage you can see the wings through the skin."), ""],
        ["gills", T("Kiemen", "Gills"), T("Bis zu sieben Paar am Hinterleib, jedes aus einem Blatt und einem Büschel feiner Fäden. Sie treiben frisches Wasser am Körper vorbei.", "Up to seven pairs on the abdomen, each a plate with a tuft of fine threads. They drive fresh water past the body."), T("Kiemenblätter am Hinterleib: Eintagsfliege.", "Gill plates on the abdomen: mayfly.")],
        ["legs", T("Schenkel", "Femora"), T("Breit, flach und gefleckt. Sie liegen seitlich am Körper und halten das Tier unten am Stein.", "Broad, flat and mottled. They lie out to the sides and keep the animal down on the stone."), ""],
        ["claw", T("Kralle", "Claw"), T("An jedem Fuß sitzt nur eine Kralle.", "Each foot has only one claw."), T("Steinfliegen haben zwei Krallen pro Fuß.", "Stoneflies have two claws per foot.")],
        ["tails", T("Schwanzfäden", "Tails"), T("Drei sehr lange, geringelte Fäden.", "Three very long, banded tails."), T("Steinfliegen haben immer nur zwei. Vorsicht: Bei der Klammerer-Gattung Epeorus sind es auch zwei.", "Stoneflies always have two. Careful: the clinger genus Epeorus also has two.")]]
    }
  };
  let job = null, noGL = false;
  const load = () => job || (job = loadThree(V).then(() => typeof FlyModel === "undefined" ? loadScript("fly-model.js?v=" + V) : 0).then(() => window.FlyRender ? 0 : loadScript("fly-render.js?v=" + V)).then(() => typeof InsectModel === "undefined" ? loadScript("insect-model.js?v=" + V) : 0).then(() => { if (!FlyRender.supported()) { noGL = true; throw noWebGL(); } }).catch(e => { job = null; throw e; }));

  function insect3D(host, id) {
    const D = TIERE[id], M = D.m, n = M.length; let v = null, at = -1, run = 0, pins = [];
    host.innerHTML = `<div class="uw-g in3"><div class="in3-s"><img src="${photo(D.pic)}" alt="${esc(D.t)}" loading="lazy"><div class="in3-p"></div><button type="button" class="uw-p in3-r" hidden aria-label="${T("Ganzes Tier zeigen", "Show the whole animal")}" title="${T("Ganzes Tier zeigen", "Show the whole animal")}">${ICO("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")}</button></div>
      <article class="lc in3-c"><div class="in3-n"><button type="button" data-in="-1" aria-label="${T("Voriges Merkmal", "Previous feature")}">${ICO("M15 5l-7 7 7 7")}</button><div aria-live="polite"></div><button type="button" data-in="1" aria-label="${T("Nächstes Merkmal", "Next feature")}">${ICO("M9 5l7 7-7 7")}</button></div><div class="in3-x"></div></article></div>`;
    const S = host.querySelector(".in3-s"), P = host.querySelector(".in3-p"), R = host.querySelector(".in3-r"), head = host.querySelector(".in3-n div"), txt = host.querySelector(".in3-x");
    function card() {
      const m = M[at];
      head.innerHTML = m ? `<h3>${esc(m[1])}</h3><span>${at + 1} ${T("von", "of")} ${n}</span>` : `<h3>${esc(D.t)}</h3><span><i>${esc(D.lat)}</i></span>`;
      txt.innerHTML = m ? `<p>${esc(m[2])}</p>${m[3] ? `<p class="flowhl">${esc(m[3])}</p>` : ""}` : `<p>${esc(D.s)}</p>`;
      pins.forEach((p, i) => p.setAttribute("aria-pressed", i === at)); R.hidden = !v || at < 0 && !v.off;
    }
    /* Punkte über das Bild legen: Merkmale gibt es links und rechts, gezeigt wird die Seite, die man sieht */
    function place() {
      const q = v && v.space(); if (!q) return; const y = v.pose().yaw, s = Math.cos(y) < -0.15 ? -1 : 1, K = InsectModel.marks(id);
      pins.forEach((p, i) => { const k = K[M[i][0]], [x, z] = q.px(k[0], k[1], k[2] * s), on = x > 6 && z > 6 && x < q.w - 6 && z < q.h - 6; p.style.transform = `translate(${x.toFixed(1)}px,${z.toFixed(1)}px)`; p.hidden = !on; p.classList.toggle("l", x > q.w * .62); });
    }
    /* Fahrt zu Blickwinkel, Vergrößerung und Ziel */
    function fly(to) {
      const a = v.pose(), b = a.box, mid = [(b[0] + b[2]) / 2 + (b[2] - b[0]) * .012, (b[1] + b[3]) / 2 - (b[3] - b[1]) * .02, 0], l0 = a.look || mid, l1 = to.look || mid, turn = Math.atan2(Math.sin(to.yaw - a.yaw), Math.cos(to.yaw - a.yaw)), me = ++run, t0 = performance.now(), D = still() ? 0 : 900;
      const step = () => { if (me !== run || !v || !host.isConnected) return; const f = D ? Math.min(1, (performance.now() - t0) / D) : 1, e = f * f * (3 - 2 * f);
        v.own = true; v.aim(a.yaw + turn * e, a.pit + (to.pit - a.pit) * e, a.zoom * Math.pow(to.zoom / a.zoom, e), l0.map((x, i) => x + (l1[i] - x) * e)); v.own = false; if (f < 1) requestAnimationFrame(step); else if (!to.look) { v.reset(); v.off = false; card(); } };
      step();
    }
    function go(i) { at = i; card(); if (!v || !v.F) return; if (i < 0) { const h = InsectModel.home(id); fly({ yaw: h[0], pit: h[1], zoom: 1 }); return; } const k = InsectModel.marks(id)[M[i][0]]; fly({ yaw: k[3], pit: k[4], zoom: k[5], look: k.slice(0, 3) }); }
    host.addEventListener("click", e => {
      const p = e.target.closest("[data-pin]"), b = e.target.closest("[data-in]");
      if (p) go(+p.dataset.pin); else if (b) go(((at < 0 && +b.dataset.in < 0 ? n : at) + +b.dataset.in + n) % n); else if (e.target.closest(".in3-r")) go(-1);
    });
    card();
    lazy3D(S, () => load().then(() => new Promise(done => {
      P.innerHTML = M.map((m, i) => `<button type="button" data-pin="${i}" aria-pressed="false" hidden><span>${esc(m[1])}</span></button>`).join(""); pins = [...P.children];
      v = FlyRender.view(S, { build: InsectModel.build(id), spin: true, side: true, N: 96, label: D.t + ", " + T("drehbare 3D-Ansicht", "rotatable 3D view"),
        onready: () => { S.classList.add("on"); place(); card(); if (at >= 0) go(at); done(); },
        onmove: () => { place(); if (!v || v.own) return; run++; if (!v.home && !v.off) { v.off = true; card(); } },
        onfail: () => { v = null; pins = []; P.innerHTML = ""; S.classList.remove("on"); card(); done(); } });
      if (window.ResizeObserver) new ResizeObserver(place).observe(S);
    })), () => {});
    return { go, get v() { return v; } };
  }
  window.insect3D = insect3D; window.INSECTS3D = TIERE; /* auch fürs Quiz */
  /* Platz auf der Seite, dazu jedes Merkmal in der Suche */
  function mount(tab, id) {
    const h = document.getElementById("in3-" + tab); if (!h) return; const D = TIERE[id]; h._in3 = insect3D(h, id);
    (window.SX_LISTS = window.SX_LISTS || []).push({tab, skip: "#in3-" + tab, items: () => D.m.map((m, i) => ({t: m[1] + " (" + D.t + ")", sub: T("Merkmal in 3D", "Feature in 3D"), text: m[2] + " " + m[3], show: () => { const d = h.closest("details"); if (d) d.open = true; h._in3.go(i); return h; }}))});
  }
  mount("mayfly", "clinger");
  addSrc("mayfly", [["DCRT: Mayfly Identification", "https://dcrt.org.uk/wp-content/uploads/2026/01/Mayfly-Identification-DCRT-Paul-Hancock-pdf.pdf"], ["Macroinvertebrates.org: Heptageniidae", "https://www.macroinvertebrates.org/taxa-info/ephemeroptera-larva/heptageniidae"], ["Wikipedia: Heptageniidae (EN)", "https://en.wikipedia.org/wiki/Heptageniidae"], ["Wikipedia: Mayfly (EN)", "https://en.wikipedia.org/wiki/Mayfly"], [T("Wikipedia: Eintagsfliegen", "Wikipedia: Eintagsfliegen (German)"), "https://de.wikipedia.org/wiki/Eintagsfliegen"], ["Missouri Department of Conservation: Mayfly Larvae", "https://mdc.mo.gov/discover-nature/field-guide/mayfly-larvae"]]);
})();
