"use strict";
/* Knoten-Anleitungen (Daten: knots-data.js, erzeugt aus build/knots.json) */
(function knotPage() {
  const host = $("#tab-knot");
  if (!host || typeof KNOTS === "undefined") return;
  const L = v => (v && typeof v === "object" ? (EN && v.en ? v.en : v.de) : v);
  const CATS = [["all", T("Alle", "All")], ["fly", T("Fliege anbinden", "Tie on the fly")], ["loop", T("Schlaufen", "Loops")],
    ["join", T("Vorfach verbinden", "Join leader & tippet")], ["line", T("Schnur & Backing", "Fly line & backing")], ["stop", T("Stopper", "Stopper")]]
    .filter(([k]) => k === "all" || KNOTS.some(n => n.cat === k));
  const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
  const hasArt = id => typeof KNOT_ART !== "undefined" && KNOT_ART[id];
  /* Vorschau: der fertige, festgezogene Knoten (site/knoten, erzeugt mit build/knoten_bilder.html) */
  const knotPic = f => "knoten/" + f;
  window.knotPics = KNOTS.filter(k => hasArt(k.id)).map(k => knotPic(k.id + ".webp")); /* für „Offline speichern“ */
  const fig = k => hasArt(k.id) ? `<figure class="kfig" data-kid="${k.id}"></figure>` : "";
  /* Nachweise stehen im Quellen-Verzeichnis (Ressourcen); am Knoten bleibt nur der Link zur Animation */
  KNOTS.forEach(k => addSrc("knot", k.src || []));
  /* Ein Satz für die Karte am Handy; der ganze Text steht im geöffneten Knoten */
  const KURZ = {clinch: T("Fliege ans Tippet, schnell gebunden", "Fly to tippet, quick to tie"), palomar: T("Fliege ans Tippet, sehr stark", "Fly to tippet, very strong"), uni: T("Fliege ans Tippet, lässt sich nachziehen", "Fly to tippet, can be snugged down"),
    eugene: T("Fliege ans Tippet, stärker als der Clinch", "Fly to tippet, stronger than the clinch"), nonslip: T("Feste Schlaufe, die Fliege hängt frei", "Fixed loop, the fly swings freely"), perfection: T("Kleine Schlaufe am Ende des Vorfachs", "Small loop at the end of the leader"),
    dropper: T("Schlaufe mitten im Vorfach, für Seitenarme", "Loop in mid-leader, for droppers"), blood: T("Verbindet zwei ähnlich starke Stücke", "Joins two pieces of similar size"), surgeon: T("Verbindet auch ungleich starke Stücke", "Joins pieces of unequal size too"),
    doubleuni: T("Verbindet zwei Schnüre, auch ungleiche", "Joins two lines, even unlike ones"), nail: T("Vorfach fest an die Fliegenschnur", "Leader to fly line, permanently"), albright: T("Fliegenschnur und Backing verbinden", "Joins fly line and backing"), stopper: T("Verschiebbarer Anschlag auf der Schnur", "Sliding stop on the line")};
  const card = k => `<details class="rec knot${hasArt(k.id) ? " has-kt" : ""}" id="knot-${k.id}" data-cat="${k.cat}"><summary>${hasArt(k.id) ? `<span class="kthumb" aria-hidden="true"><img src="${knotPic(k.id + ".webp")}" alt="" width="960" height="340" loading="lazy" decoding="async"></span>` : ""}<h3>${esc(L(k.name))}</h3>${k.aka ? `<span class="mono">${esc(L(k.aka))}</span>` : ""}${KURZ[k.id] ? `<p class="kn-s">${esc(KURZ[k.id])}</p>` : ""}<p>${esc(L(k.use))}</p></summary><div class="rec-in">
    ${fig(k)}<h4>${T("Schritt für Schritt", "Step by step")}</h4><ol class="ksteps">${k.steps.map((s, i) => `<li data-k="${i}">${esc(L(s))}</li>`).join("")}</ol>
    ${(k.tips || []).map(t => `<p class="tp">${esc(L(t))}</p>`).join("")}
    ${k.anim ? `<p class="hint src">${link(k.anim, T("Animation / Fotos", "Animation / photos") + " ↗")}</p>` : ""}</div></details>`;
  let cat = "all";
  host.innerHTML = `<div class="page-head"><h2>${T("Knoten", "Knots")}</h2><p>${T("Die wichtigen Knoten fürs Fliegenfischen, Schritt für Schritt. Knoten antippen für die Anleitung.", "The key fly fishing knots, step by step. Tap a knot for the instructions.")}</p></div>
    <label class="sr" for="knotQ">${T("Knoten suchen", "Search knots")}</label><input type="search" id="knotQ" placeholder="${T("Knoten suchen …", "Search knots …")}">
    <div class="chips knot-cats" id="knotCats" role="group" aria-label="${T("Einsatz", "Use")}">${CATS.map(([k, t]) => `<button type="button" class="chip-btn${k === cat ? " on" : ""}" data-kc="${k}">${esc(t)}</button>`).join("")}</div>
    <p class="hint" id="knotN" aria-live="polite"></p>
    <div class="rec-grid knot-grid" id="knotGrid">${KNOTS.map(card).join("")}</div>`;
  $("#knotCats").addEventListener("click", e => {
    const b = e.target.closest("[data-kc]"); if (!b) return;
    cat = b.dataset.kc; filter();
  });
  const fold = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function filter() {
    const q = fold($("#knotQ").value.trim()); let n = 0;
    $$("#knotCats .chip-btn").forEach(x => x.classList.toggle("on", x.dataset.kc === cat));
    $$("#knotGrid .knot").forEach(c => { const on = (cat === "all" || c.dataset.cat === cat) && (!q || fold(c.querySelector("summary").textContent).includes(q)); c.classList.toggle("hidden", !on); n += on; });
    $("#knotN").textContent = n ? T(`${n} Knoten`, `${n} ${n === 1 ? "knot" : "knots"}`) : T("Kein Knoten gefunden.", "No knot found.");
  }
  $("#knotQ").addEventListener("input", filter); filter();
  sideMenu({search: $("#knotQ"), groups: [[T("Einsatz", "Use"), $("#knotCats")]], count: $("#knotN"), main: [$("#knotGrid")]});
  /* Räumliche Ansicht (knot3d.js) erst laden, wenn ein Knoten geöffnet wird. Ohne WebGL 2 oder ohne Netz zeichnet KNOTKIT die flache Fassung */
  const KV = (document.querySelector('script[src*="knots.js"]')?.src.match(/v=(\d+)/) || [])[1] || "0"; let p3 = null;
  function load3() {
    if (!p3) p3 = loadThree(KV).then(() => typeof FlyModel === "undefined" ? loadScript("fly-model.js?v=" + KV) : 0).then(() => window.FlyRender ? 0 : loadScript("fly-render.js?v=" + KV))
      .then(() => { if (!FlyRender.supported()) throw new Error("WebGL 2 fehlt"); return typeof KNOT_TIGHT === "undefined" ? loadScript("knot-tight.js?v=" + KV) : 0; }).then(() => window.KNOT3D ? 0 : loadScript("knot3d.js?v=" + KV)).catch(e => { p3 = null; throw e; });
    return p3;
  }
  /* Derselbe Spieler wie bei den Wurf-Animationen (Zeitleiste, Abspielen/Pause, Tempo, Schritt vor/zurück); läuft nur, solange der Knoten zu sehen ist */
  function mount(f) {
    const id = f.dataset.kid, kn = KNOTS.find(x => x.id === id), art = KNOT_ART[id], TL = KNOTKIT.timeline(id), S = TL.steps, n = S.length, CK = CASTKIT, card = f.closest("details");
    const I = CK.ICO, ib = (act, i, t, x = "") => `<button type="button" class="cs-ib" data-act="${act}" title="${esc(t)}" aria-label="${esc(t)}"${x}>${i}</button>`;
    const html = `<div class="spy-scene k3-box" style="aspect-ratio:400/${Math.max(200, art.h * 1.06).toFixed(0)}"><button type="button" class="spy-btn k3-re" data-act="view" hidden title="${T("Ansicht zurücksetzen", "Reset view")}" aria-label="${T("Ansicht zurücksetzen", "Reset view")}">↺</button></div>
      <div class="cs-bar">${ib("play", I.play, T("Abspielen", "Play"), ` data-ico data-pri="1"`)}<div class="cs-time"><div class="cs-ticks" aria-hidden="true">${S.map(s => `<i style="--p:${(s.t0 / TL.dur).toFixed(4)}"></i>`).join("")}</div><input type="range" class="spy-range" min="0" max="${TL.dur.toFixed(2)}" step="0.01" aria-label="${T("Zeitleiste", "Timeline")}"></div>
        <select class="cs-sp" aria-label="${T("Tempo", "Speed")}"><option value="0.25">${T("0,25", "0.25")}×</option><option value="0.5" selected>${T("0,5", "0.5")}×</option><option value="1">1×</option></select></div>
      <div class="cs-step">${ib("prev", I.prev, T("Schritt zurück", "Step back"))}<p><b></b> <span></span></p>${ib("next", I.next, T("Schritt vor", "Step forward"))}</div><p class="spy-hint k3-hint" hidden>${T("Ziehen dreht den Knoten", "Drag to turn the knot")}</p>`;
    let V = null;
    /* until: nach einem gewählten Schritt anhalten, sobald er eingezeichnet ist */
    const W = CK.player(f, html, {dur: TL.dur, until: null, k: -1, adv(dt) {
      if (!V) return;
      this.t += dt * this.sp;
      if (this.until != null && this.t >= this.until) { this.t = this.until; this.until = null; this.on = false; this.sync(); }
      else if (this.t > this.dur) this.t = 0;
    }});
    const R = W.root, rng = R.querySelector(".spy-range"), lis = $$(".ksteps li", f.parentElement);
    const stepAt = t => { const i = S.findIndex(s => t < s.t1); return i < 0 ? n - 1 : i; };
    const box = R.querySelector(".k3-box"), re = R.querySelector(".k3-re"), hint = R.querySelector(".k3-hint"), name = T("Knoten: ", "Knot: ") + L(kn.name);
    function start() {
      if (V || box.classList.contains("load")) return; box.classList.add("load");
      const flat = () => { stop(); if (!card.open) return; box.insertAdjacentHTML("afterbegin", `<svg viewBox="0 ${art.y0} 400 ${art.h}" role="img" aria-label="${esc(name)}"></svg>`); V = KNOTKIT.view(box.querySelector("svg"), id); show(); };
      const show = () => { box.classList.remove("load"); W.k = -1; W.draw(); if (W.on) CK.kick(); };
      load3().then(() => { if (!card.open) { box.classList.remove("load"); return; } V = KNOT3D.view(box, id, {label: name, onturn: on => { re.hidden = !on; }, onfail: flat}); hint.hidden = false; show(); }).catch(flat);
    }
    function stop() { if (V && V.destroy) V.destroy(); V = null; box.querySelector("svg")?.remove(); box.classList.remove("load"); re.hidden = hint.hidden = true; }
    card.addEventListener("toggle", () => {
      if (!card.open) return stop();
      if (W.ready) start();
      /* zweispaltige Liste am Handy: der geöffnete Knoten rutscht in eine eigene Zeile, also nachrücken, wenn er sonst unten herausfällt */
      if (matchMedia("(max-width:700px)").matches && card.getBoundingClientRect().top > innerHeight * .4) card.scrollIntoView({block: "start"});
    });
    W.init = () => { if (CK.RM.matches) W.t = S[0].tg; if (card.open) start(); };
    W.draw = () => {
      if (!V) return;
      const k = V.frame(W.t);
      if (k !== W.k) { W.k = k; R.querySelector(".cs-step b").textContent = `${k + 1}/${n}`; R.querySelector(".cs-step span").textContent = L(kn.steps[k]) || ""; R.querySelectorAll(".cs-ticks i").forEach((x, i) => x.classList.toggle("on", i <= k)); lis.forEach((li, i) => li.classList.toggle("on", i === k)); }
      if (document.activeElement !== rng) rng.value = W.t;
      rng.style.setProperty("--p", (W.t / TL.dur).toFixed(4));
    };
    /* Schritt k zeigen: einzeichnen und dort anhalten (ohne Bewegung gleich fertig) */
    W.go = k => {
      k = Math.max(0, Math.min(n - 1, k));
      if (CK.RM.matches) { W.t = S[k].tg; W.on = false; W.until = null; }
      else { W.t = S[k].t0; W.until = Math.min(S[k].t1, S[k].tg + 0.15); W.on = true; CK.kick(); }
      W.sync();
    };
    W.act = a => { if (a === "view") { V && V.reset && V.reset(); } else if (a === "prev" || a === "next") W.go(stepAt(W.t) + (a === "next" ? 1 : -1)); };
    W.onplay = () => { W.until = null; if (W.on && W.t >= TL.dur - 0.01) W.t = 0; };
    rng.addEventListener("input", () => { W.on = false; W.until = null; W.t = +rng.value; W.sync(); });
    R.querySelector(".cs-sp").addEventListener("change", e => { W.sp = +e.target.value; });
    W.root.classList.add("cs"); f._kw = W;
  }
  /* Nur Zierde wie die Vorschau: Klappt eine Ansicht nicht, bleibt die Anleitung ohne sie */
  $$(".kfig", host).forEach(f => { try { mount(f); } catch (e) { f.parentNode.removeChild(f); } });
  $("#knotGrid").addEventListener("click", e => {
    const li = e.target.closest(".ksteps li"), card = li && li.closest(".knot"), f = card && $(".kfig", card);
    if (!f || !f._kw) return;
    f._kw.go(+li.dataset.k);
    f.scrollIntoView({block: "nearest", behavior: "smooth"});
  });
  /* Sprung zu einem Knoten von anderen Seiten: <button data-knot="surgeon"> */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-knot]"); if (!b) return;
    showTab("knot");
    const c = document.getElementById("knot-" + b.dataset.knot); if (!c) return;
    cat = "all"; $("#knotQ").value = ""; filter();
    c.open = true; c.scrollIntoView({block: "start"});
  });
})();
