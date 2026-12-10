"use strict";
/* Wiki: Insektenkunde, Anatomie, Haken, Material, Bindetechniken, Fischen (Daten: wiki-data.js) */
(function wikiPage() {
  const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const LINKS = {
    "insekten/mayfly": [["mayfly", "Eintagsfliegen im Detail"], ["cal", "Schlupfkalender"]],
    "insekten/caddis": [["caddis", "Köcherfliegen im Detail"], ["cal", "Schlupfkalender"]],
    "insekten/stonefly": [["stone", "Steinfliegen im Detail"], ["cal", "Schlupfkalender"]],
    "insekten/midge": [["tree", "Alle Insektengruppen"], ["key", "Bestimmung"]],
    "insekten/emerger": [["life", "Lebenszyklen"], ["atlas", "Muster im Atlas"]]
  };
  const CAT_LINKS = {
    insekten: [["tree", "Insekten-Organigramm"], ["key", "Bestimmung"]],
    anatomie: [["builder", "Fliege im Baukasten bauen"]],
    haken: [["tip", "Vorfach & Haken"], ["builder", "Hakentypen im Baukasten"]],
    material: [["builder", "Materialien im Baukasten ausprobieren"]],
    technik: [["rec", "Binderezepte"], ["builder", "Bindeanleitung im Baukasten"]],
    fischen: [["tech", "Technik nach Stadium"], ["read", "Gewässer lesen"], ["cond", "Bedingungen & Tipps"]]
  };
  const nodes = [];
  WIKI.forEach(c => c.nodes.forEach(n => nodes.push({ ...n, cat: c.id, catT: c.t })));
  let subsOpen = true, cat = WIKI[0].id, cur = WIKI[0].nodes[0].id, q = "";

  const host = $("#tab-wiki");
  host.innerHTML = `<div class="page-head"><h2>Wiki-Artikel</h2><p>Nachschlagewerk zum Fliegenbinden und Fischen: Insektenkunde, Anatomie der Fliege, Haken, Material, Techniken und Fischen.</p></div>
    <div class="filterbar"><div class="fb-row"><label class="sr" for="wkQ">Wiki durchsuchen</label><input type="search" id="wkQ" placeholder="Wiki durchsuchen, zum Beispiel Dubbing, Gape oder Emerger …"></div>
    <div class="wk-tabs" id="wkCats" role="tablist"></div><div class="wk-subs" id="wkNodes"></div></div>
    <div id="wkBody" class="wk"></div>`;

  const table = s => `<div class="cal-wrap"><table class="cmp"><thead><tr>${s.c.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${s.r.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const rows = s => `<dl class="wk-dl">${s.r.map(([t, x]) => `<div><dt>${esc(t)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>`;
  const goBtns = list => list && list.length ? `<div class="pillrow wk-go">${list.map(([id, t]) => `<button type="button" class="pill" data-go="${id}">${esc(t)} →</button>`).join("")}</div>` : "";

  function chips() {
    $("#wkCats").innerHTML = WIKI.map(c => `<button type="button" class="wk-tab ${!q && c.id === cat ? "on" : ""}" data-wc="${c.id}">${esc(c.t)}</button>`).join("");
    const c = WIKI.find(x => x.id === cat);
    const curN = c.nodes.find(n => n.id === cur);
    $("#wkNodes").innerHTML = q ? "" : `<button type="button" class="wk-lbl" data-wtoggle aria-expanded="${subsOpen}"><span>Themen in ${esc(c.t)} <small>(${c.nodes.length})</small></span><b>${subsOpen ? "" : esc(curN ? curN.t : "")}</b><i aria-hidden="true">${subsOpen ? "▴" : "▾"}</i></button>` + (subsOpen ? `<div class="wk-list">${c.nodes.map(n => `<button type="button" class="wk-sub ${n.id === cur ? "on" : ""}" data-wn="${n.id}">${esc(n.t)}</button>`).join("")}</div>` : "");
    $("#wkNodes").classList.toggle("hidden", !!q);
    const on = $("#wkCats .on"); if (on) on.scrollIntoView({inline: "center", block: "nearest"});
  }
  function article() {
    const n = nodes.find(x => x.id === cur);
    return `<article class="wk-art"><p class="wk-cat">${esc(n.catT)}</p><h3>${esc(n.t)}</h3>${n.s.map(s => `<section><h4>${esc(s.h)}</h4>${s.c ? table(s) : rows(s)}</section>`).join("")}
      ${goBtns((LINKS[n.id] || []).concat(LINKS[n.id] ? [] : CAT_LINKS[n.cat] || []))}</article>`;
  }
  function search() {
    const w = fold(q.trim()).split(/\s+/).filter(Boolean), hits = [];
    nodes.forEach(n => n.s.forEach(s => s.r.forEach(r => { const txt = fold([n.t, s.h, ...r].join(" ")); if (w.every(x => txt.includes(x))) hits.push({ n, s, r }); })));
    if (!hits.length) return `<p class="hint">Nichts gefunden.</p>`;
    return `<p class="hint">${hits.length} Treffer</p>` + hits.slice(0, 60).map(({ n, s, r }) => `<button type="button" class="wk-hit" data-wn="${n.id}"><span class="wk-cat">${esc(n.catT)} · ${esc(n.t)} · ${esc(s.h)}</span><b>${esc(r[0])}</b> ${esc(r.slice(1).join(" · "))}</button>`).join("");
  }
  function draw() { chips(); $("#wkBody").innerHTML = q.trim() ? search() : article(); }
  host.addEventListener("click", e => {
    const c = e.target.closest("[data-wc]"); if (c) { subsOpen = true; cat = c.dataset.wc; cur = WIKI.find(x => x.id === cat).nodes[0].id; q = ""; $("#wkQ").value = ""; draw(); return; }
    if (e.target.closest("[data-wtoggle]")) { subsOpen = !subsOpen; draw(); return; }
    const n = e.target.closest("[data-wn]"); if (n) { subsOpen = false; cur = n.dataset.wn; cat = nodes.find(x => x.id === cur).cat; q = ""; $("#wkQ").value = ""; draw(); window.scrollTo({ top: 0 }); }
  });
  $("#wkQ").addEventListener("input", e => { q = e.target.value; draw(); });
  window.openWiki = function (id) { const n = nodes.find(x => x.id === id); if (n) { cur = n.id; cat = n.cat; q = ""; $("#wkQ").value = ""; draw(); } showTab("wiki"); };
  draw();
})();
