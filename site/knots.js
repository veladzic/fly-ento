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
  const card = k => `<details class="rec knot" id="knot-${k.id}" data-cat="${k.cat}"><summary><h3>${esc(L(k.name))}</h3>${k.aka ? `<span class="mono">${esc(L(k.aka))}</span>` : ""}<p>${esc(L(k.use))}</p></summary><div class="rec-in">
    ${fig(k)}<h4>${T("Schritt für Schritt", "Step by step")}</h4><ol class="ksteps">${k.steps.map((s, i) => `<li data-k="${i}">${esc(L(s))}</li>`).join("")}</ol>
    ${(k.tips || []).map(t => `<p class="tp">${esc(L(t))}</p>`).join("")}
    ${k.anim || (k.src && k.src.length) ? `<p class="hint src">${k.anim ? link(k.anim, T("Animation / Fotos", "Animation / photos") + " ↗") : ""}${k.anim && k.src.length ? " · " : ""}${k.src.length ? T("Quelle", "Source") + ": " + k.src.map(([t, u]) => link(u, t)).join(", ") : ""}</p>` : ""}</div></details>`;
  let cat = "all";
  host.innerHTML = `<div class="page-head"><h2>${T("Knoten", "Knots")}</h2><p>${T("Die wichtigen Knoten fürs Fliegenfischen, Schritt für Schritt. Knoten antippen für die Anleitung.", "The key fly fishing knots, step by step. Tap a knot for the instructions.")}</p></div>
    <div class="chips knot-cats" id="knotCats" role="group" aria-label="${T("Einsatz", "Use")}">${CATS.map(([k, t]) => `<button type="button" class="chip-btn${k === cat ? " on" : ""}" data-kc="${k}">${esc(t)}</button>`).join("")}</div>
    <div class="rec-grid knot-grid" id="knotGrid">${KNOTS.map(card).join("")}</div>`;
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
