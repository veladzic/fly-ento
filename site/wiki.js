"use strict";
/* Wiki: Insektenkunde, Anatomie, Haken, Material, Bindetechniken, Fischen (Daten: wiki-data.js) */
(function wikiPage() {
  const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const LINKS = {
    "insekten/mayfly": [["mayfly", T("Eintagsfliegen im Detail", "Mayflies in detail")], ["cal", T("Schlupfkalender", "Hatch calendar")]],
    "insekten/caddis": [["caddis", T("Köcherfliegen im Detail", "Caddisflies in detail")], ["cal", T("Schlupfkalender", "Hatch calendar")]],
    "insekten/stonefly": [["stone", T("Steinfliegen im Detail", "Stoneflies in detail")], ["cal", T("Schlupfkalender", "Hatch calendar")]],
    "insekten/midge": [["tree", T("Alle Insektengruppen", "All insect groups")], ["key", T("Bestimmung", "Identification")]],
    "insekten/emerger": [["life", T("Lebenszyklen", "Life cycles")], ["atlas", T("Muster im Atlas", "Patterns in the atlas")]]
  };
  const CAT_LINKS = {
    insekten: [["tree", T("Insekten-Organigramm", "Insect family tree")], ["key", T("Bestimmung", "Identification")]],
    anatomie: [["builder", T("Fliege im Baukasten bauen", "Build a fly in the fly builder")]],
    haken: [["tip", T("Vorfach & Haken", "Leader & hook")], ["builder", T("Hakentypen im Baukasten", "Hook types in the fly builder")]],
    material: [["builder", T("Materialien im Baukasten ausprobieren", "Try materials in the fly builder")]],
    technik: [["rec", T("Binderezepte", "Tying recipes")], ["builder", T("Bindeanleitung im Baukasten", "Tying steps in the fly builder")]],
    fischen: [["knot", T("Knoten-Anleitungen", "Knot instructions")], ["tech", T("Technik nach Stadium", "Technique by stage")], ["read", T("Gewässer lesen", "Reading the water")], ["cond", T("Bedingungen & Tipps", "Conditions & tips")]]
  };
  /* Inhalt: WIKI (Deutsch) oder WIKI_EN (Englisch, fehlende Texte dort schon auf Deutsch ergänzt) */
  const W = EN && typeof WIKI_EN !== "undefined" ? WIKI_EN : WIKI;
  const nodes = [];
  W.forEach(c => c.nodes.forEach(n => nodes.push({ ...n, cat: c.id, catT: c.t })));
  let subsOpen = true, cat = W[0].id, cur = W[0].nodes[0].id, q = "";

  const host = $("#tab-wiki");
  host.innerHTML = `<div class="page-head"><h2>${T("Wiki-Artikel", "Wiki articles")}</h2><p>${T("Nachschlagewerk zum Fliegenbinden und Fischen: Insektenkunde, Anatomie der Fliege, Haken, Material, Techniken und Fischen.", "Reference for fly tying and fishing: entomology, fly anatomy, hooks, materials, techniques and fishing.")}</p></div>
    <div class="filterbar"><div class="fb-row"><label class="sr" for="wkQ">${T("Wiki durchsuchen", "Search the wiki")}</label><input type="search" id="wkQ" placeholder="${T("Wiki durchsuchen, zum Beispiel Dubbing, Gape oder Emerger …", "Search the wiki, for example dubbing, gape or emerger …")}"></div>
    <div class="wk-tabs" id="wkCats" role="tablist"></div><div class="wk-subs" id="wkNodes"></div></div>
    <div id="wkBody" class="wk"></div>`;

  const table = s => `<div class="cal-wrap"><table class="cmp"><thead><tr>${s.c.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${s.r.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const rows = s => `<dl class="wk-dl">${s.r.map(([t, x, u]) => `<div><dt>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>` : esc(t)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>`;
  const goBtns = list => list && list.length ? `<div class="pillrow wk-go">${list.map(([id, t]) => `<button type="button" class="pill" data-go="${id}">${esc(t)} →</button>`).join("")}</div>` : "";

  function chips() {
    $("#wkCats").innerHTML = W.map(c => `<button type="button" class="wk-tab ${!q && c.id === cat ? "on" : ""}" data-wc="${c.id}">${esc(c.t)}</button>`).join("");
    const c = W.find(x => x.id === cat);
    const curN = c.nodes.find(n => n.id === cur);
    $("#wkNodes").innerHTML = q ? "" : `<button type="button" class="wk-lbl" data-wtoggle aria-expanded="${subsOpen}"><span>${T("Themen in", "Topics in")} ${esc(c.t)} <small>(${c.nodes.length})</small></span><b>${subsOpen ? "" : esc(curN ? curN.t : "")}</b><i aria-hidden="true">${subsOpen ? "▴" : "▾"}</i></button>` + (subsOpen ? `<div class="wk-list">${c.nodes.map(n => `<button type="button" class="wk-sub ${n.id === cur ? "on" : ""}" data-wn="${n.id}">${esc(n.t)}</button>`).join("")}</div>` : "");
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
    nodes.forEach(n => n.s.forEach(s => s.r.forEach(r => { const txt = fold([n.t, s.h, ...(s.c ? r : r.slice(0, 2))].join(" ")); if (w.every(x => txt.includes(x))) hits.push({ n, s, r }); })));
    if (!hits.length) return `<p class="hint">${T("Nichts gefunden.", "Nothing found.")}</p>`;
    return `<p class="hint">${hits.length} ${T("Treffer", hits.length === 1 ? "hit" : "hits")}</p>` + hits.slice(0, 60).map(({ n, s, r }) => `<button type="button" class="wk-hit" data-wn="${n.id}"><span class="wk-cat">${esc(n.catT)} · ${esc(n.t)} · ${esc(s.h)}</span><b>${esc(r[0])}</b> ${esc(s.c ? r.slice(1).join(" · ") : r[1])}</button>`).join("");
  }
  function draw() { chips(); $("#wkBody").innerHTML = q.trim() ? search() : article(); }
  host.addEventListener("click", e => {
    const c = e.target.closest("[data-wc]"); if (c) { subsOpen = true; cat = c.dataset.wc; cur = W.find(x => x.id === cat).nodes[0].id; q = ""; $("#wkQ").value = ""; draw(); return; }
    if (e.target.closest("[data-wtoggle]")) { subsOpen = !subsOpen; draw(); return; }
    const n = e.target.closest("[data-wn]"); if (n) { subsOpen = false; cur = n.dataset.wn; cat = nodes.find(x => x.id === cur).cat; q = ""; $("#wkQ").value = ""; draw(); window.scrollTo({ top: 0 }); }
  });
  $("#wkQ").addEventListener("input", e => { q = e.target.value; draw(); });
  window.openWiki = function (id) { const n = nodes.find(x => x.id === id); if (n) { cur = n.id; cat = n.cat; q = ""; $("#wkQ").value = ""; draw(); } showTab("wiki"); };
  draw();
})();
