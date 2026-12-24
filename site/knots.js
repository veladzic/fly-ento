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
  const fig = k => hasArt(k.id) ? `<figure class="kfig" data-kid="${k.id}"></figure>` : "";
  /* Nachweise stehen im Quellen-Verzeichnis (Ressourcen); am Knoten bleibt nur der Link zur Animation */
  KNOTS.forEach(k => addSrc("knot", k.src || []));
  const card = k => `<details class="rec knot${hasArt(k.id) ? " has-kt" : ""}" id="knot-${k.id}" data-cat="${k.cat}"><summary>${hasArt(k.id) ? `<span class="kthumb" aria-hidden="true"><svg data-kt="${k.id}" preserveAspectRatio="xMidYMid meet"></svg></span>` : ""}<h3>${esc(L(k.name))}</h3>${k.aka ? `<span class="mono">${esc(L(k.aka))}</span>` : ""}<p>${esc(L(k.use))}</p></summary><div class="rec-in">
    ${fig(k)}<h4>${T("Schritt für Schritt", "Step by step")}</h4><ol class="ksteps">${k.steps.map((s, i) => `<li data-k="${i}">${esc(L(s))}</li>`).join("")}</ol>
    ${(k.tips || []).map(t => `<p class="tp">${esc(L(t))}</p>`).join("")}
    ${k.anim ? `<p class="hint src">${link(k.anim, T("Animation / Fotos", "Animation / photos") + " ↗")}</p>` : ""}</div></details>`;
  let cat = "all";
  host.innerHTML = `<div class="page-head"><h2>${T("Knoten", "Knots")}</h2><p>${T("Die wichtigen Knoten fürs Fliegenfischen, Schritt für Schritt. Knoten antippen für die Anleitung.", "The key fly fishing knots, step by step. Tap a knot for the instructions.")}</p></div>
    <div class="chips knot-cats" id="knotCats" role="group" aria-label="${T("Einsatz", "Use")}">${CATS.map(([k, t]) => `<button type="button" class="chip-btn${k === cat ? " on" : ""}" data-kc="${k}">${esc(t)}</button>`).join("")}</div>
    <div class="rec-grid knot-grid" id="knotGrid">${KNOTS.map(card).join("")}</div>`;
  /* Ansicht von außen: der fertige, festgezogene Knoten (letzter Schritt der Zeichnung) ohne Pfeile, auf seine Größe zugeschnitten */
  /* Nur Zierde: Geht ein Bild schief, fällt nur dieses Band weg; die Seite (Schritte, Abspielen, Filter, Sprünge) muss weiterlaufen */
  (function thumbs() {
    let tmp = null;
    const drop = svg => { const kt = svg.closest(".kthumb"), card = svg.closest(".knot"); if (kt) kt.remove(); if (card) card.classList.remove("has-kt"); };
    try {
      tmp = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      tmp.setAttribute("style", "position:absolute;left:-9999px;top:0;width:400px;height:400px;visibility:hidden");
      document.body.appendChild(tmp);
      $$("svg[data-kt]", host).forEach(svg => { try { one(svg); } catch (e) { drop(svg); } });
    } catch (e) {
      $$("svg[data-kt]", host).forEach(drop);
    } finally {
      if (tmp && tmp.parentNode) tmp.remove();
    }
    function one(svg) {
      const id = svg.getAttribute("data-kt"), art = KNOT_ART[id];
      KNOTKIT.still(tmp, id, art.steps.length - 1, true);
      /* Zuschnitt auf den Knoten selbst: lange gerade Schnurenden zählen nicht, von ihnen bleibt nur ein Stück stehen */
      const all = tmp.getBBox(); if (!all.width) { svg.closest(".kthumb").remove(); return; }
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      [...tmp.children].forEach(g => { const b = g.getBBox(); if ((b.width > 50 && b.height < Math.max(12, b.width * .16)) || (b.height > 50 && b.width < Math.max(12, b.height * .16))) return;
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
      if (!isFinite(x0)) { x0 = all.x; y0 = all.y; x1 = all.x + all.width; y1 = all.y + all.height; }
      /* Hochkant gezeichnete Knoten (Schlaufe oben) für das flache Band quer legen */
      /* rotate(90): (x, y) wird (-y, x) */
      const rot = y1 - y0 > (x1 - x0) * 1.1 && !art.steps[art.steps.length - 1].show.concat(art.steps[art.steps.length - 1].add).some(p => p.c === "h"), tail = 46, pad = 9;
      let c = rot ? {x: -y1, y: x0, w: y1 - y0, h: x1 - x0} : {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
      const A = rot ? {x: -(all.y + all.height), y: all.x, w: all.height, h: all.width} : {x: all.x, y: all.y, w: all.width, h: all.height};
      const vx = Math.max(A.x - pad, c.x - tail), vw = Math.min(A.x + A.w + pad, c.x + c.w + tail) - vx;
      svg.setAttribute("viewBox", `${vx.toFixed(1)} ${(c.y - pad).toFixed(1)} ${vw.toFixed(1)} ${(c.h + 2 * pad).toFixed(1)}`);
      svg.innerHTML = rot ? `<g transform="rotate(90)">${tmp.innerHTML}</g>` : tmp.innerHTML;
    }
  })();
  $("#knotCats").addEventListener("click", e => {
    const b = e.target.closest("[data-kc]"); if (!b) return;
    cat = b.dataset.kc;
    $$("#knotCats .chip-btn").forEach(x => x.classList.toggle("on", x === b));
    $$("#knotGrid .knot").forEach(c => c.classList.toggle("hidden", cat !== "all" && c.dataset.cat !== cat));
  });
  /* Zeichnung: derselbe Spieler wie bei den Wurf-Animationen (Zeitleiste, Abspielen/Pause, Tempo, Schritt vor/zurück);
     läuft nur, solange die Zeichnung zu sehen ist. KNOTKIT zeichnet die Schnur zur Zeit t */
  function mount(f) {
    const id = f.dataset.kid, kn = KNOTS.find(x => x.id === id), art = KNOT_ART[id], TL = KNOTKIT.timeline(id), S = TL.steps, n = S.length, CK = CASTKIT;
    const html = `<div class="spy-step"><b></b> <span></span></div>
      <div class="spy-scene"><svg viewBox="0 ${art.y0} 400 ${art.h}" role="img" aria-label="${esc(T("Zeichnung: ", "Drawing: ") + L(kn.name))}"></svg></div>
      <input type="range" class="spy-range" min="0" max="${TL.dur.toFixed(2)}" step="0.01" aria-label="${T("Zeitleiste", "Timeline")}">
      <div class="spy-row">${CK.playBtn()}${CK.btn(T("Schritt zurück", "Step back"), "prev")}${CK.btn(T("Schritt vor", "Step forward"), "next")}${CK.speedBtns()}</div>`;
    /* until: nach einem gewählten Schritt anhalten, sobald er eingezeichnet ist */
    const W = CK.player(f, html, {dur: TL.dur, until: null, k: -1, adv(dt) {
      this.t += dt * this.sp;
      if (this.until != null && this.t >= this.until) { this.t = this.until; this.until = null; this.on = false; this.sync(); }
      else if (this.t > this.dur) this.t = 0;
    }});
    const R = W.root, rng = R.querySelector(".spy-range"), lis = $$(".ksteps li", f.parentElement);
    const stepAt = t => { const i = S.findIndex(s => t < s.t1); return i < 0 ? n - 1 : i; };
    let V = null;
    W.init = () => { V = KNOTKIT.view(R.querySelector("svg"), id); if (CK.RM.matches) W.t = S[0].tg; W.draw(); };
    W.draw = () => {
      if (!V) return;
      const k = V.frame(W.t);
      if (k !== W.k) { W.k = k; R.querySelector(".spy-step b").textContent = `${k + 1}/${n}`; R.querySelector(".spy-step span").textContent = L(kn.steps[k]) || ""; lis.forEach((li, i) => li.classList.toggle("on", i === k)); }
      if (document.activeElement !== rng) rng.value = W.t;
    };
    /* Schritt k zeigen: einzeichnen und dort anhalten (ohne Bewegung gleich fertig) */
    W.go = k => {
      k = Math.max(0, Math.min(n - 1, k));
      if (CK.RM.matches) { W.t = S[k].tg; W.on = false; W.until = null; }
      else { W.t = S[k].t0; W.until = Math.min(S[k].t1, S[k].tg + 0.15); W.on = true; CK.kick(); }
      W.sync();
    };
    W.act = a => { if (a === "prev" || a === "next") W.go(stepAt(W.t) + (a === "next" ? 1 : -1)); };
    W.onplay = () => { W.until = null; if (W.on && W.t >= TL.dur - 0.01) W.t = 0; };
    rng.addEventListener("input", () => { W.on = false; W.until = null; W.t = +rng.value; W.sync(); });
    f._kw = W;
  }
  /* Nur Zierde wie die Vorschau: Klappt eine Zeichnung nicht, bleibt die Anleitung ohne sie */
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
    $$("#knotCats .chip-btn").forEach(x => x.classList.toggle("on", x.dataset.kc === "all")); cat = "all";
    $$("#knotGrid .knot").forEach(x => x.classList.remove("hidden"));
    c.open = true; c.scrollIntoView({block: "start"});
  });
})();
