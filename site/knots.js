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
  const fig = k => hasArt(k.id) ? `<figure class="kfig" data-kid="${k.id}" data-k="0"><svg viewBox="0 0 400 ${KNOT_ART[k.id].h}" role="img" aria-label="${esc(T("Zeichnung: ", "Drawing: ") + L(k.name))}"></svg>
    <div class="kctl"><button type="button" class="kbtn" data-kstep="-1" aria-label="${T("Schritt zurück", "Previous step")}">‹</button><span class="kpos"></span><button type="button" class="kbtn" data-kstep="1" aria-label="${T("Nächster Schritt", "Next step")}">›</button><button type="button" class="kbtn kplay" data-kplay>${T("▶ Abspielen", "▶ Play")}</button></div></figure>` : "";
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
  (function thumbs() {
    const NS = "http://www.w3.org/2000/svg", tmp = document.createElementNS(NS, "svg");
    tmp.setAttribute("style", "position:absolute;left:-9999px;top:0;width:400px;height:400px;visibility:hidden");
    document.body.appendChild(tmp);
    $$("svg[data-kt]", host).forEach(svg => {
      const id = svg.dataset.kt, art = KNOT_ART[id];
      knotDraw(tmp, id, art.steps.length - 1, false);
      $$("defs, .kdrop, [data-arrow]", tmp).forEach(el => el.remove());
      $$("path[stroke='#D7332A']", tmp).forEach(el => (el.closest("g") || el).remove());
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
    });
    tmp.remove();
  })();
  $("#knotCats").addEventListener("click", e => {
    const b = e.target.closest("[data-kc]"); if (!b) return;
    cat = b.dataset.kc;
    $$("#knotCats .chip-btn").forEach(x => x.classList.toggle("on", x === b));
    $$("#knotGrid .knot").forEach(c => c.classList.toggle("hidden", cat !== "all" && c.dataset.cat !== cat));
  });
  /* Zeichnung: Schritt wählen, vor/zurück, abspielen */
  const timers = new WeakMap();
  function go(f, k, anim = true) {
    const id = f.dataset.kid, n = KNOT_ART[id].steps.length; k = Math.max(0, Math.min(n - 1, k));
    f.dataset.k = k;
    $(".kpos", f).textContent = T(`Schritt ${k + 1} / ${n}`, `Step ${k + 1} / ${n}`);
    $$(".ksteps li", f.parentElement).forEach((li, i) => li.classList.toggle("on", i === k));
    return knotDraw($("svg", f), id, k, anim);
  }
  function stop(f) { clearTimeout(timers.get(f)); timers.delete(f); const b = $(".kplay", f); if (b) b.textContent = T("▶ Abspielen", "▶ Play"); }
  function play(f, k) {
    const d = go(f, k); const n = KNOT_ART[f.dataset.kid].steps.length;
    $(".kplay", f).textContent = T("■ Stopp", "■ Stop");
    if (k >= n - 1) { timers.set(f, setTimeout(() => stop(f), d + 400)); return; }
    timers.set(f, setTimeout(() => play(f, k + 1), d + 1300));
  }
  const grid = $("#knotGrid");
  grid.addEventListener("toggle", e => { const f = e.target.querySelector && e.target.querySelector(".kfig"); if (!f) return; if (e.target.open) go(f, +f.dataset.k || 0); else stop(f); }, true);
  grid.addEventListener("click", e => {
    const f = e.target.closest(".knot") && $(".kfig", e.target.closest(".knot")); if (!f) return;
    const b = e.target.closest("[data-kstep],[data-kplay],.ksteps li"); if (!b) return;
    if (b.matches("[data-kplay]")) { if (timers.has(f)) stop(f); else play(f, +f.dataset.k >= KNOT_ART[f.dataset.kid].steps.length - 1 ? 0 : +f.dataset.k); return; }
    stop(f);
    go(f, b.matches("li") ? +b.dataset.k : +f.dataset.k + +b.dataset.kstep);
    if (b.matches("li")) f.scrollIntoView({block: "nearest", behavior: "smooth"});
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
