"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const photo = f => "fotos/" + f;
const hookTxt = g => `#${g.hook[0]}–${g.hook[1]}` + (g.hookNote ? " " + g.hookNote : "");
const BR = {water:T("Wasserinsekten", "Aquatic insects"), land:T("Landinsekten", "Terrestrial insects"), other:T("Weitere Beute", "Other prey")};
const NOW = new Date().getMonth();
const curBranch = g => g.branch;

/* ========== Hinweis-Toast ========== */
let toastT;
function toast(t) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2200);
}

/* ========== Navigation ========== */
const GROUPS = [
  {k: "water", t: T("Am Wasser", "On the water"), short: T("Am Wasser", "On the water"), d: T("Schnelle Antworten beim Fischen: welche Fliege jetzt, wie die Bedingungen sind, welches Vorfach und welcher Knoten.", "Quick answers while fishing: which fly to use now, what the conditions are like, which leader to rig and which knot to tie."),
   tabs: [["now", T("Fliegenwahl", "Fly choice")], ["cond", T("Bedingungen", "Conditions")], ["tip", T("Vorfach", "Leader")], ["knot", T("Knoten", "Knots")]]},
  {k: "tie", t: "Wiki", short: "Wiki", d: T("Alles zum Nachschlagen und Binden: Insekten, Bestimmen, Techniken, Saison und Fliegen mit Mustern, Binden und Baukasten.", "Everything to look up and tie: insects, identification, techniques, season and flies with patterns, tying and the builder."),
   tabs: [["whub", T("Übersicht", "Overview")],
          ["tech", T("Techniken", "Techniques"), [["tech", T("Technik nach Stadium", "Technique by stage")], ["read", T("Gewässer lesen", "Reading water")], ["spot", T("Wasserarten", "Water types")], ["overhead", T("Einhandwürfe", "Single-hand casts")], ["spey", T("Spey-Würfe", "Spey casts")], ["castlex", T("Werf-Lexikon", "Casting lexicon")]]],
          ["cal", T("Saison", "Season"), [["cal", T("Schlupfkalender", "Hatch calendar")], ["map", T("Weltkarte", "World map")]]],
          ["atlas", T("Fliegen", "Flies"), [["atlas", T("Muster-Atlas", "Pattern atlas")], ["rec", T("Binderezepte", "Tying recipes")], ["tying", T("Fliegen binden", "Fly tying")], ["starter", T("Starter-Box", "Starter box")], ["builder", T("Fliegen bauen", "Fly builder")]]]]}
];
/* Wiki-Übersicht: jede Seite des Wiki mit Ziel und kurzer Erklärung (auch für die Startseite) */
const WIKI_MAP = [
  {t: T("Insekten", "Insects"), hub: true, items: [["tree", T("Alle Insektengruppen", "All insect groups"), T("Übersicht mit Suche, Filter und Monat", "Overview with search, filter and month")], ["mayfly", T("Eintagsfliegen", "Mayflies"), T("Lebenszyklus, Arten, Muster", "Life cycle, species, patterns")], ["caddis", T("Köcherfliegen", "Caddisflies"), T("Lebenszyklus, Arten, Muster", "Life cycle, species, patterns")], ["stone", T("Steinfliegen", "Stoneflies"), T("Lebenszyklus, Arten, Muster", "Life cycle, species, patterns")], ["life", T("Lebenszyklen", "Life cycles"), T("Vom Ei bis zum Spinner", "From egg to spinner")]]},
  {t: T("Bestimmen", "Identify"), hub: true, items: [["key", T("Tier bestimmen", "Identify a specimen"), T("Schritt für Schritt zur Gruppe", "Step by step to the group")], ["prey", T("Beute der Fische", "Fish prey"), T("Was Forelle, Äsche, Barbe und Döbel fressen", "What trout, grayling, barbel and chub eat")], ["probe", T("Probe & Wasserqualität", "Sampling & water quality"), T("Kescherprobe und Zeigertiere", "Kick-net sample and indicator species")]]},
  {t: T("Nachschlagen", "Reference"), hub: true, items: [["wiki", T("Wiki-Artikel", "Wiki articles"), T("Insektenkunde, Anatomie, Haken, Material, Binden, Fischen", "Entomology, anatomy, hooks, materials, tying, fishing")], ["gloss", T("Glossar", "Glossary"), T("Fachbegriffe kurz erklärt", "Technical terms in brief")]]},
  {t: T("Techniken", "Techniques"), items: [["tech", T("Technik nach Stadium", "Technique by stage"), T("Wie du Nymphe, Emerger und Trockenfliege anbietest", "How to present nymph, emerger and dry fly")], ["read", T("Gewässer lesen", "Reading water"), T("Flussschema mit allen Standplätzen", "River diagram with all holding lies")], ["spot", T("Wasserarten", "Water types"), T("Wasserart antippen und den Tipp bekommen", "Tap a water type and get the tip")], ["overhead", T("Einhandwürfe", "Single-hand casts"), T("13 Würfe vom Überkopfwurf bis zur umgedrehten Schlaufe, mit Animationen", "13 casts from the overhead cast to the inverted loop, animated")], ["spey", T("Spey-Würfe", "Spey casts"), T("Rollwurf bis Perry Poke, mit Animationen", "Roll cast to Perry Poke, animated")], ["castlex", T("Werf-Lexikon", "Casting lexicon"), T("Griff, Timing, Schnurhand, Fehler und mehr zum Nachschlagen", "Grip, timing, line hand, faults and more to look up")]]},
  {t: T("Saison", "Season"), items: [["cal", T("Schlupfkalender", "Hatch calendar"), T("Wann welche Gruppe schlüpft", "When each group hatches")], ["map", T("Weltkarte", "World map"), T("Wo die Gruppen vorkommen", "Where the groups occur")]]},
  {t: T("Muster & Binden", "Patterns & tying"), items: [["atlas", T("Muster-Atlas", "Pattern atlas"), T("Alle 105 Muster mit Einsatz", "All 105 patterns and how to use them")], ["tying", T("Fliegen binden", "Fly tying"), T("Werkzeug, Material und Techniken, und wofür was taugt", "Tools, materials and techniques, and what each is for")], ["rec", T("Binderezepte", "Tying recipes"), T("Material und Bindeschritte", "Materials and tying steps")], ["starter", T("Starter-Box", "Starter box"), T("Die wichtigsten Muster für den Anfang", "The key patterns to start with")], ["builder", T("Fliegen bauen", "Fly builder"), T("Baukasten mit 2D- und 3D-Vorschau", "Builder with 2D and 3D preview")]]}
];
/* Ein Reiter kann mehrere Seiten bündeln (Eintrag mit Liste); innen wählt eine Umschaltleiste die Seite. */
const TAB_GROUP = {}, TAB_ALIAS = {}, CLUSTER = {}, BACK = {};
GROUPS.forEach(g => g.tabs.forEach(t => (t[2] || [[t[0]]]).forEach(([id]) => { TAB_GROUP[id] = g; TAB_ALIAS[id] = t[0]; if (t[2]) CLUSTER[id] = t[2]; })));
/* Seiten der Wiki-Übersicht: gehören zum Reiter „Übersicht“, oben steht „‹ Wiki-Übersicht“ und die Nachbarseiten */
WIKI_MAP.filter(s => s.hub).forEach(s => s.items.forEach(([id]) => { TAB_GROUP[id] = GROUPS[1]; TAB_ALIAS[id] = "whub"; CLUSTER[id] = s.items.map(([k, t]) => [k, t]); BACK[id] = s.t; }));
function clusterSeg(id) {
  const c = CLUSTER[id]; if (!c) return;
  c.forEach(([i]) => {
    const p = document.getElementById("tab-" + i); if (!p) return;
    let bar = p.querySelector(":scope > .segbar");
    if (!bar) { bar = document.createElement("div"); bar.className = "segbar"; p.insertBefore(bar, p.firstChild); }
    bar.innerHTML = (BACK[i] ? `<div class="crumb"><button type="button" class="backlink" data-go="whub">${T("‹ Wiki-Übersicht", "‹ Wiki overview")}</button><span>${esc(BACK[i])}</span></div>` : "") +
      `<div class="seg">${c.map(([k, t]) => `<button type="button" data-go="${k}" class="${k === id ? "on" : ""}">${esc(t)}</button>`).join("")}</div>`;
  });
}
const lastTab = {};
const ICON = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  water: '<path d="M2 9c3 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2M2 15c3 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2"/>',
  ins: '<ellipse cx="12" cy="14" rx="4" ry="6"/><path d="M12 8V4M9 5l3 3 3-3M8 12H3M8 16l-4 3M16 12h5M16 16l4 3"/>',
  tie: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM4 16a4 4 0 0 1 4-4h10"/>'
};
const tabIco = k => `<svg class="ti" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
$("#tabs").innerHTML = `<button role="tab" data-group="home" class="mob-only" aria-selected="false">${tabIco("home")}<span>${T("Start", "Home")}</span></button>` + GROUPS.map(g => `<button role="tab" data-group="${g.k}" aria-selected="false">${tabIco(g.k)}<span>${esc(g.short || g.t)}</span></button>`).join("");
function showTab(id) {
  if (!document.getElementById("tab-" + id)) id = "home";
  const g = TAB_GROUP[id];
  $$("#tabs button").forEach(b => b.setAttribute("aria-selected", g ? b.dataset.group === g.k : b.dataset.group === "home"));
  const sn = $("#subnav"); sn.classList.toggle("hidden", !g);
  const sel = TAB_ALIAS[id] || id;
  if (g) { lastTab[g.k] = id; sn.innerHTML = g.tabs.map(([i, t]) => `<button role="tab" data-tab="${i}" aria-selected="${i === sel}">${esc(t)}</button>`).join(""); }
  clusterSeg(id);
  $$(".panel-sec").forEach(s => s.classList.toggle("hidden", s.id !== "tab-" + id));
  const act = sn.querySelector("[aria-selected=true]"); if (act) act.scrollIntoView({inline: "center", block: "nearest"});
  if (id === "map") renderMap();
  if (window.onTab) window.onTab(id);
  history.replaceState(null, "", "#" + id);
  window.scrollTo({top: 0});
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { if (b.dataset.group === "home") return showTab("home"); const g = GROUPS.find(x => x.k === b.dataset.group), here = b.getAttribute("aria-selected") === "true"; showTab(here ? g.tabs[0][0] : lastTab[g.k] || g.tabs[0][0]); } });
$("#subnav").addEventListener("click", e => { const b = e.target.closest("button"); if (b) showTab(b.dataset.tab); });
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) showTab(b.dataset.go); });
$(".brand").addEventListener("click", e => { e.preventDefault(); showTab("home"); });
(function stickyOffset() { const set = () => document.documentElement.style.setProperty("--hh", $(".top").offsetHeight + "px"); set(); addEventListener("resize", set); })();

/* ========== Startseite ========== */
const homePills = list => `<div class="pillrow">${list.map(([id, t]) => `<button type="button" class="pill" data-go="${id}">${esc(t)}</button>`).join("")}</div>`;
$("#homeCards").innerHTML = `<article class="hcard water"><h2>${esc(GROUPS[0].t)}</h2><p>${esc(GROUPS[0].d)}</p>${homePills(GROUPS[0].tabs)}</article>
  <article class="hcard tie"><h2>Wiki</h2><p>${esc(GROUPS[1].d)}</p>${WIKI_MAP.map(sec => `<h3 class="hc-sub">${esc(sec.t)}</h3>${homePills(sec.items)}`).join("")}</article>`;
/* Wiki-Übersicht */
$("#tab-whub").innerHTML = `<div class="page-head"><h2>Wiki</h2><p>${T("Alles zum Nachschlagen und Binden. Tippe auf ein Thema.", "Everything to look up and tie. Tap a topic.")}</p></div>` +
  WIKI_MAP.map(sec => `<section class="hub-sec"><h3>${esc(sec.t)}</h3><div class="hub-grid">${sec.items.map(([id, t, d]) => `<button type="button" class="hub-tile" data-go="${id}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join("")}</div></section>`).join("");
$("#homeMonth").textContent = MONTHS_LONG[NOW];
(function homeActive() {
  const gs = ALL.filter(g => g.season[NOW] >= 2).sort((a, b) => b.season[NOW] - a.season[NOW] || a.de.localeCompare(b.de, LANG)).slice(0, 14);
  $("#homeActive").innerHTML = gs.map(g => `<button type="button" class="pill l${g.season[NOW]}" data-open="${g.id}" title="${esc(g.lat)} · ${T("Haken", "Hook")} ${esc(hookTxt(g))}">${esc(g.de)}</button>`).join("");
})();
$("#homeActive").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); });
$("#homeSearch").addEventListener("submit", e => { e.preventDefault(); const q = $("#homeQ").value; showTab("tree"); $("#q").value = q; $("#q").dispatchEvent(new Event("input", {bubbles: true})); });

/* ========== Stats ========== */
(function stats() {
  const orders = DATA.reduce((n, b) => n + b.orders.length, 0);
  const pats = new Set(); ALL.forEach(g => g.flies.forEach(f => pats.add(f)));
  const items = [[orders, T("Ordnungen", "Orders")], [ALL.length, T("Gruppen", "Groups")], [pats.size, T("Fliegenmuster", "Fly patterns")], [REGIONS.length, T("Weltregionen", "World regions")]];
  $("#stats").innerHTML = items.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join("");
})();

/* ========== Organigramm ========== */
const chev = '<svg class="chev" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1C2620" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const state = {filter: "all", month: "", only: false, q: ""};


const abbr = t => esc(t).replace(/(BWO|PMD|Hendrickson)/g, m => `<abbr title="${esc(GLOSS[m])}">${m}</abbr>`);
function nameLines(g) {
  const p = g.en.split(" · "), eng = p[0], also = p.slice(1).join(" · ");
  return `<dl class="names"><div><dt>${T("Familie", "Family")}</dt><dd class="mono"><i>${esc(g.lat)}</i></dd></div><div><dt>${T("Englisch", "German")}</dt><dd>${esc(eng)}</dd></div>${also ? `<div><dt>${T("Auch bekannt als", "Also known as")}</dt><dd>${abbr(also)}</dd></div>` : ""}</dl>${g.nameNote ? `<p class="nnote">${abbr(g.nameNote)}</p>` : ""}`;
}
function pics(g, alt = true) {
  const flyPic = g.fly ? `<figure class="fly"><img loading="lazy" src="${photo(g.fly)}" alt="${esc(g.flyName)} – ${T("Fliegenmuster", "fly pattern")}"><figcaption class="mono">Umpqua: ${esc(g.flyName)}</figcaption></figure>` : "";
  return `<div class="pics${g.fly ? "" : " single"}"><figure><img loading="lazy" src="${photo(g.img)}" alt="${esc(g.de)} – ${T("Insekt", "insect")}"><figcaption class="mono">${T("Insekt", "Insect")}</figcaption></figure>${flyPic}</div>`;
}

/* Untergruppen-Fotos als Streifen auf der Gruppenkarte */
const subThumbs = g => {
  const withPic = typeof SUBPHOTO !== "undefined" ? g.sub.filter(s => SUBPHOTO[s[0]]) : [];
  if (!withPic.length) return "";
  return `<div class="subthumbs"><span class="stl">${T("Untergruppen", "Subgroups")}</span>${withPic.slice(0, 5).map(s => `<button type="button" class="sth" data-open="${g.id}" title="${esc(s[1])} (${esc(s[0])})"><img loading="lazy" src="${photo(SUBPHOTO[s[0]].f)}" alt="${esc(s[1])}"></button>`).join("")}${g.sub.length > withPic.slice(0, 5).length ? `<span class="more-n">+${g.sub.length - withPic.slice(0, 5).length}</span>` : ""}</div>`;
};
function groupCard(g) {
  const flies = g.flies.join(", ") + (g.flyName && !g.flies.some(f => f.toLowerCase() === g.flyName.toLowerCase()) ? T(" · Foto: ", " · Photo: ") + g.flyName : "");
  const search = [g.orderDe, g.de, g.en, g.lat, flies, g.info, g.tip, g.day, g.water, ...g.sub.map(s => s.join(" "))].join(" ").toLowerCase();
  return `<article class="group" data-gid="${g.id}" data-search="${esc(search)}">
  ${pics(g)}
  ${subThumbs(g)}
  <div class="gbody"><h3>${esc(g.de)}</h3>${nameLines(g)}
  <p>${esc(g.info.length > 150 ? g.info.slice(0, g.info.lastIndexOf(" ", 150)) + " …" : g.info)}</p>
  <div class="chiprow"><span class="chip mono">${T("Haken", "Hook")} ${esc(hookTxt(g))}</span><span class="chip mono act">${esc(g.water)}</span>${g.sub.length ? `<span class="chip mono">${g.sub.length} ${T("Untergruppen", "subgroups")}</span>` : ""}</div>
  <p class="flies"><b>${T("Muster:", "Patterns:")}</b> ${esc(flies)}</p>
  <button type="button" class="more" data-open="${g.id}">${T("Details &amp; Verbreitung →", "Details &amp; distribution →")}</button></div></article>`;
}
function orderBlock(o, b) {
  const open = o.id === "mayfly" && innerWidth > 700;
  return `<div class="row" data-order="${o.id}"><div class="tick"></div><div class="order${open ? " open" : ""}">
  <button class="ohead" type="button" aria-expanded="${open}" aria-controls="p-${o.id}">
   <div class="thumb"><img src="${photo(o.photo)}" alt="${esc(o.de)}"></div>
   <div class="otext"><span class="t">${esc(o.de)}</span><span class="s mono">${esc(o.en)} · <i>${esc(o.lat)}</i></span><span class="d">${esc(o.blurb)}</span></div>
   <div class="oside"><span class="count mono">${o.groups.length} ${o.groups.length === 1 ? T("Gruppe", "group") : T("Gruppen", "groups")}</span>${chev}</div></button>
  <div class="opanel" id="p-${o.id}">
   <div class="oinfo"><div class="ibox"><h4>${T("Erkennungsmerkmale", "Identifying features")}</h4><ul>${o.id_features.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>
   <div class="ibox"><h4>${T("Lebensstadien", "Life stages")}</h4><div class="stages">${o.stages.map((s, i) => (i ? "<i>→</i>" : "") + `<span>${esc(s)}</span>`).join("")}</div><p>${esc(o.stageTip)}</p></div></div>
   <div class="grid">${o.groups.map(groupCard).join("")}</div></div></div></div>`;
}
function buildTree() {
  $("#tree").innerHTML = DATA.map(b => `<section class="branch ${b.key}" data-branch="${b.key}"><div class="bar"></div>
  <div class="bnode-wrap"><div class="vline" style="height:28px"></div><div class="bnode"><b>${esc(b.title)}</b><span class="mono">${esc(b.sub)}</span></div><div class="vline" style="height:24px"></div></div>
  <div class="spine">${b.orders.map(o => orderBlock(o, b)).join("")}</div></section>`).join("");
}
buildTree();
$("#monthSel").insertAdjacentHTML("beforeend", MONTHS_LONG.map((m, i) => `<option value="${i}">${m}</option>`).join(""));

const setOpen = (o, on) => { o.classList.toggle("open", on); $(".ohead", o).setAttribute("aria-expanded", on); };

function applyFilters() {
  const q = state.q.trim().toLowerCase(), m = state.month === "" ? null : +state.month;
  let shown = 0;
  $$(".branch").forEach(br => {
    const brOk = state.filter === "all" || br.dataset.branch === state.filter;
    let any = false;
    $$("[data-order]", br).forEach(row => {
      let rowAny = false;
      $$(".group", row).forEach(card => {
        const g = ALL.find(x => x.id === card.dataset.gid);
        const mOk = m === null || g.season[m] > 0;
        const qOk = !q || card.dataset.search.includes(q);
        const active = m !== null && g.season[m] >= 2;
        card.classList.toggle("dim", m !== null && !active);
        const vis = brOk && qOk && (!state.only || m === null || g.season[m] >= 1);
        card.classList.toggle("hidden", !vis);
        if (vis) { rowAny = true; shown++; }
        let tag = $(".chip.season", card);
        if (m !== null && vis) {
          const txt = T(["nicht aktiv", "möglich", "Hauptzeit", "Hochsaison"], ["not active", "possible", "main season", "peak season"])[g.season[m]];
          if (!tag) { tag = document.createElement("span"); tag.className = "chip mono season"; $(".chiprow", card).appendChild(tag); }
          tag.textContent = MONTHS[m] + ": " + txt; tag.classList.toggle("act3", g.season[m] === 3); tag.classList.toggle("act2", g.season[m] === 2);
        } else if (tag) tag.remove();
      });
      row.classList.toggle("hidden", !rowAny);
      if (q && rowAny) setOpen($(".order", row), true);
      if (rowAny) any = true;
    });
    br.classList.toggle("hidden", !brOk || !any);
  });
  $("#treeEmpty").classList.toggle("hidden", shown > 0);
  $("#treeHint").textContent = (q || m !== null || state.filter !== "all") ? T(`${shown} Gruppen`, `${shown} groups`) + (m !== null ? T(` · Hervorgehoben: aktiv im ${MONTHS_LONG[m]} (Mitteleuropa)`, ` · Highlighted: active in ${MONTHS_LONG[m]} (Central Europe)`) : "") : "";
}
$("#q").addEventListener("input", e => { state.q = e.target.value; applyFilters(); });
$("#monthSel").addEventListener("change", e => { state.month = e.target.value; applyFilters(); });
$("#onlyActive").addEventListener("change", e => { state.only = e.target.checked; applyFilters(); });
$("#branchFilter").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  state.filter = b.dataset.f; $$("#branchFilter button").forEach(x => x.classList.toggle("on", x === b)); applyFilters();
});
$("#all").onclick = () => $$(".order").forEach(o => setOpen(o, true));
$("#none").onclick = () => $$(".order").forEach(o => setOpen(o, false));
$("#tree").addEventListener("click", e => {
  const h = e.target.closest(".ohead"); if (h) { const o = h.parentElement; setOpen(o, !o.classList.contains("open")); return; }
  const op = e.target.closest("[data-open]"); if (op) { openGroup(op.dataset.open); return; }
  const f = e.target.closest("figure"); if (f) lightbox(f);
});


/* Untergruppen-Eintrag mit Foto (Wikipedia/Commons) */
const subLi = s => { const p = typeof SUBPHOTO !== "undefined" ? SUBPHOTO[s[0]] : null;
  return `<li${p ? ' class="has-pic"' : ""}>${p ? `<figure class="sfig"><img loading="lazy" src="${photo(p.f)}" alt="${esc(s[0])}" data-credit="${esc(p.p || "")}" data-page="${esc(p.t || "")}" data-by="${esc(p.b || "")}" data-lic="${esc(p.l || "")}"></figure>` : ""}<div class="sbody"><div><i class="mono">${esc(EN ? s[0].replace("(Nordamerika)", "(North America)") : s[0])}</i><b>${esc(s[1])}</b></div><span>${esc(s[2])}</span></div></li>`; };

/* ========== Dialog ========== */
function lightbox(fig) {
  const i = $("img", fig), lb = $("#lb");
  $("img", lb).src = i.src; $("img", lb).alt = i.alt;
  const cap = $("p", lb), cr = i.dataset.credit;
  const by = i.dataset.by, lic = i.dataset.lic;
  cap.textContent = i.alt + (by ? "" : (i.dataset.page ? T(" · Wikipedia-Seite: ", " · Wikipedia page: ") + i.dataset.page : ""));
  if (by) cap.append(T(" · Foto: ", " · Photo: ") + by + (lic ? " (" + lic + ")" : "") + " · ");
  else if (cr) cap.append(T(" · Foto: ", " · Photo: "));
  if (cr) { const l = document.createElement("a"); l.href = cr; l.target = "_blank"; l.rel = "noopener"; l.textContent = by ? "GBIF" : "Wikipedia / Commons"; l.style.color = "#fff"; l.addEventListener("click", ev => ev.stopPropagation()); cap.appendChild(l); }
  lb.classList.add("on");
}
$("#lb").addEventListener("click", () => $("#lb").classList.remove("on"));
function seasonBar(g) {
  return `<div class="secbar" role="img" aria-label="${T("Saison", "Season")}: ${g.season.map((v, i) => MONTHS[i] + " " + v).join(", ")}">${g.season.map((v, i) => `<i class="a${v}" title="${MONTHS_LONG[i]}: ${T(["–", "möglich", "Hauptzeit", "Hochsaison"], ["–", "possible", "main season", "peak season"])[v]}"></i>`).join("")}</div>
  <div class="secmon">${MONTHS.map(m => `<span>${m[0]}</span>`).join("")}</div>`;
}
function hookBar(g) {
  const lo = 4, hi = 26, a = Math.min(...g.hook), b = Math.max(...g.hook);
  const pos = h => (hi - h) / (hi - lo) * 100;
  return `<div class="hookbar" role="img" aria-label="${T("Hakengrößen", "Hook sizes")} ${hookTxt(g)}"><i style="left:${pos(b)}%;width:${pos(a) - pos(b)}%"></i></div>
  <div class="hooklbl"><span>${T("#26 winzig", "#26 tiny")}</span><span>${T("#4 groß", "#4 large")}</span></div>`;
}
function openGroup(id) {
  const g = ALL.find(x => x.id === id), bk = DATA.find(b => b.key === g.branch);
  const regs = REGIONS.map(r => `<div class="rb"><span>${esc(r.de)}</span><div class="bar2"><i style="width:${g.geo[r.k] / 3 * 100}%"></i></div></div>`).join("");
  const peakM = g.season.map((v, i) => v === Math.max(...g.season) ? MONTHS_LONG[i] : null).filter(Boolean);
  $("#dlgBody").innerHTML = `<div class="${bk.key}"><div class="dh"><div class="eb mono">${esc(BR[bk.key])} · ${esc(g.orderDe)}</div>
  <h2 id="dlgTitle">${esc(g.de)}</h2>${nameLines(g)}</div>
  <div class="db"><div>${pics(g)}
   <div class="facts"><span class="fact">${T("Haken", "Hook")} ${esc(hookTxt(g))}</span><span class="fact">${esc(g.water)}</span><span class="fact">${esc(g.day)}</span></div>
   <h4>${T("Hakengrößen-Bereich", "Hook size range")}</h4>${hookBar(g)}</div>
  <div><p>${esc(g.info)}</p>
   <h4>${T("Fischen mit …", "Fishing it …")}</h4><p>${esc(g.tip)}</p>
   <h4>${T("Muster", "Patterns")}</h4><div class="pillrow">${g.flies.map(f => `<button type="button" class="pill" data-atfind="${esc(f)}">${esc(f)}</button>`).join("")}</div>
   ${g.sub.length ? `<h4>${T("Untergruppen &amp; wichtige Arten", "Subgroups &amp; key species")}</h4><ul class="subs">${g.sub.map(subLi).join("")}</ul>${["mayfly", "caddis", "stone"].includes(g.order || g.orderId) ? `<div class="pillrow"><button type="button" class="pill" data-go="${g.order || g.orderId}">${esc(g.orderDe)} ${T("im Detail: Lebenszyklus, Arten, Muster →", "in detail: life cycle, species, patterns →")}</button></div>` : ""}` : ""}
   <h4>${T("Saison (Mitteleuropa)", "Season (Central Europe)")}</h4>${seasonBar(g)}<p class="hint">${T("Hochsaison", "Peak season")}: ${esc(peakM.slice(0, 4).join(", "))}${peakM.length > 4 ? " …" : ""}</p>
   <h4>${T("Verbreitung", "Distribution")}</h4><div class="regbars">${regs}</div><p class="hint">${esc(g.geoNote)}</p>
   <div class="actions"><button class="btn" type="button" data-map="${g.id}">${T("Auf Weltkarte zeigen", "Show on world map")}</button><button class="btn" type="button" data-cal="${g.id}">${T("Im Kalender", "Show in calendar")}</button></div></div></div></div>`;
  $("#dlg").classList.remove("hidden"); lockBody();
  $("#dlg").scrollTop = 0;
  $("#dlgX").focus({ preventScroll: true });
}
/* Body-Sperre: auf iOS reicht overflow:hidden nicht, die Seite dahinter scrollt mit -> body fixieren */
let lockY = 0, locked = false;
function lockBody() {
  if (locked) return;
  locked = true; lockY = window.scrollY;
  const b = document.body.style;
  b.overflow = "hidden"; b.position = "fixed"; b.top = -lockY + "px"; b.left = "0"; b.right = "0";
}
function unlockBody() {
  if (!locked) return;
  locked = false;
  const b = document.body.style;
  b.overflow = b.position = b.top = b.left = b.right = "";
  window.scrollTo({ top: lockY, left: 0, behavior: "instant" });
}
const closeDlg = () => { $("#dlg").classList.add("hidden"); unlockBody(); };
$("#dlgX").onclick = closeDlg;
$("#dlg").addEventListener("click", e => {
  if (e.target === $("#dlg")) return closeDlg();
  const gt = e.target.closest("[data-go],[data-atfind]"); if (gt) { closeDlg(); return; }
  const m = e.target.closest("[data-map]"); if (m) { closeDlg(); $("#mapSel").value = "g:" + m.dataset.map; showTab("map"); return; }
  const c = e.target.closest("[data-cal]"); if (c) { closeDlg(); showTab("cal"); $("#calQ").value = ALL.find(x => x.id === c.dataset.cal).de; renderCal(); return; }
  const f = e.target.closest("figure"); if (f) lightbox(f);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { $("#lb").classList.remove("on"); if (!$("#dlg").classList.contains("hidden")) closeDlg(); } });

/* ========== Weltkarte ========== */
const proj = (lon, lat) => {
  const l = lon * Math.PI / 180, p = lat * Math.PI / 180, p2 = p * p, p4 = p2 * p2;
  return [100 * l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
          -100 * p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))];
};
const LABELS = {NA:[-102,47], MA:[-95,18], SA:[-60,-14], EU:[14,50], NAS:[84,59], ME:[30,26], AF:[22,-3], AS:[102,29], OC:[134,-25]};
const ramp = v => { // 0..3 -> farbe
  const st = [[0,[230,236,232]],[1,[141,185,196]],[2,[30,95,116]],[3,[11,53,68]]];
  v = Math.max(0, Math.min(3, v));
  for (let i = 1; i < st.length; i++) if (v <= st[i][0]) {
    const [a, ca] = st[i-1], [b, cb] = st[i], t = (v - a) / (b - a);
    return `rgb(${ca.map((c, k) => Math.round(c + (cb[k] - c) * t)).join(",")})`;
  }
};
function mapOptions() {
  let h = `<option value="all">${T("Alle Gruppen (Gesamtrelevanz)", "All groups (overall relevance)")}</option>`;
  DATA.forEach(b => {
    h += `<optgroup label="${esc(b.title)}">`;
    b.orders.forEach(o => {
      h += `<option value="o:${o.id}">${esc(o.de)} ${T("(alle Gruppen)", "(all groups)")}</option>`;
      o.groups.forEach(g => h += `<option value="g:${g.id}">— ${esc(g.de)} · ${esc(g.lat)}</option>`);
    });
    h += "</optgroup>";
  });
  return h;
}
$("#mapSel").innerHTML = mapOptions();
function mapValues(sel) {
  let groups, title, sub = "";
  if (sel === "all") { groups = ALL; title = T("Alle Gruppen", "All groups"); sub = T("Mittelwert aller Gruppen – wie vielfältig und wichtig ist die Insektenwelt für Fliegenfischer?", "Average of all groups – how diverse and important is the insect world for fly anglers?"); }
  else if (sel.startsWith("o:")) { const id = sel.slice(2); let o; DATA.forEach(b => b.orders.forEach(x => { if (x.id === id) o = x; })); groups = o.groups; title = o.de; sub = `${o.en} · ${o.lat} – ` + T(`Mittelwert über ${groups.length} Gruppen`, `average across ${groups.length} groups`); }
  else { const g = ALL.find(x => x.id === sel.slice(2)); groups = [g]; title = g.de; sub = `${g.en} · ${g.lat} – ${g.geoNote}`; }
  const vals = {}; REGIONS.forEach(r => vals[r.k] = groups.reduce((s, g) => s + g.geo[r.k], 0) / groups.length);
  return {vals, title, sub, groups};
}
let mapRegion = "EU", mapBuilt = false;
function buildMap() {
  const svg = $("#worldmap");
  svg.innerHTML = Object.keys(MAP_PATHS).map(k => `<g class="reg" data-r="${k}" tabindex="0" role="button" aria-label="${esc(REGIONS.find(r => r.k === k).de)}">${MAP_PATHS[k].map(d => `<path d="${d}"/>`).join("")}</g>`).join("") +
    `<g id="lbls">${REGIONS.map(r => { const [x, y] = proj(...LABELS[r.k]); return `<text x="${x.toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" data-t="${r.k}">${esc(r.short)}</text><text class="v" x="${x.toFixed(1)}" y="${(y + 8).toFixed(1)}" text-anchor="middle" data-v="${r.k}"></text>`; }).join("")}</g>`;
  const tip = $("#mapTip"), wrap = $(".map-wrap");
  svg.addEventListener("mousemove", e => {
    const g = e.target.closest(".reg"); if (!g) return tip.classList.add("hidden");
    const r = REGIONS.find(x => x.k === g.dataset.r), {vals} = mapValues($("#mapSel").value), v = vals[r.k];
    const wb = wrap.getBoundingClientRect();
    tip.innerHTML = `<b>${esc(r.de)}</b><br>${scoreLabel(v)}`; tip.style.left = (e.clientX - wb.left) + "px"; tip.style.top = (e.clientY - wb.top) + "px"; tip.classList.remove("hidden");
  });
  svg.addEventListener("mouseleave", () => tip.classList.add("hidden"));
  svg.addEventListener("click", e => { const g = e.target.closest(".reg"); if (g) { mapRegion = g.dataset.r; renderMap(); $("#regionDetail").scrollIntoView({behavior: "smooth", block: "nearest"}); } });
  svg.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { const g = e.target.closest(".reg"); if (g) { e.preventDefault(); mapRegion = g.dataset.r; renderMap(); } } });
  mapBuilt = true;
}
const scoreLabel = v => v < 0.2 ? T("fehlt / unbedeutend", "absent / insignificant") : v < 1 ? T("selten / lokal", "rare / local") : v < 1.8 ? T("regional vorhanden", "present regionally") : v < 2.5 ? T("häufig", "common") : T("sehr häufig / Schwerpunkt", "very common / stronghold");
function renderMap() {
  if (!mapBuilt) buildMap();
  const sel = $("#mapSel").value, {vals, title, sub, groups} = mapValues(sel);
  $$("#worldmap .reg").forEach(g => { const k = g.dataset.r; $$("path", g).forEach(p => p.style.fill = ramp(vals[k])); g.classList.toggle("sel", k === mapRegion); });
  $$("#lbls [data-v]").forEach(t => t.textContent = vals[t.dataset.v].toFixed(1).replace(/\.0$/, ""));
  $("#mapInfo").innerHTML = `<b>${esc(title)}</b><br>${esc(sub)}`;
  const sorted = REGIONS.map(r => [r, vals[r.k]]).sort((a, b) => b[1] - a[1]);
  $("#mapRanks").innerHTML = `<div class="lbl">${T("Rangfolge der Regionen", "Regions ranked")}</div>` + sorted.map(([r, v]) => `<button type="button" class="rankrow" data-r="${r.k}"><span class="rn">${esc(r.short)}</span><span class="rankbar"><i style="width:${v / 3 * 100}%"></i></span><span class="mono">${v.toFixed(1).replace(/\.0$/, "")}</span></button>`).join("");
  renderRegion();
}
function renderRegion() {
  const r = REGIONS.find(x => x.k === mapRegion);
  const top = ALL.map(g => [g, g.geo[r.k]]).filter(([g, v]) => v >= 2).sort((a, b) => b[1] - a[1] || a[0].de.localeCompare(b[0].de, LANG));
  const lead = top.filter(([, v]) => v === 3).length;
  $("#regionDetail").innerHTML = `<h3>${esc(r.de)}</h3><div class="sub2 mono">${esc(r.sub)}</div><p>${esc(r.tip)}</p>
  <div class="lbl">${T(`${lead} Gruppen mit Schwerpunkt in dieser Region · ${top.length - lead} weitere häufig (Klick = Karte, Details öffnen im Organigramm)`, `${lead} groups centered in this region · ${top.length - lead} more common (click = map, details open in the group tree)`)}</div>
  <div class="pillrow">${top.map(([g, v]) => `<button type="button" class="pill l${v}" data-g="${g.id}" title="${esc(g.lat)}">${esc(g.de)}</button>`).join("") || "<span class='hint'>" + T("Keine Gruppen mit hoher Relevanz hinterlegt.", "No high-relevance groups recorded.") + "</span>"}</div>`;
}
$("#mapSel").addEventListener("change", renderMap);
$("#mapRanks").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (b) { mapRegion = b.dataset.r; renderMap(); } });
$("#regionDetail").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (b) openGroup(b.dataset.g); });

/* ========== Kalender ========== */
const calState = {h: "N", f: "all", q: ""};
function renderCal() {
  const shift = calState.h === "S" ? 6 : 0, q = $("#calQ").value.trim().toLowerCase();
  let h = `<thead><tr><th style="text-align:left;padding-left:12px">${T("Gruppe", "Group")}</th>${MONTHS.map((m, i) => `<th class="${i === NOW ? "cur" : ""}">${m}</th>`).join("")}</tr></thead><tbody>`;
  DATA.forEach(b => {
    if (calState.f !== "all" && calState.f !== b.key) return;
    b.orders.forEach(o => {
      const gs = o.groups.filter(g => !q || (g.de + g.en + g.lat + o.de).toLowerCase().includes(q));
      if (!gs.length) return;
      h += `<tr class="grp"><td colspan="13">${esc(o.de)} <span class="mono" style="text-transform:none;letter-spacing:0">· ${esc(o.lat)}</span></td></tr>`;
      gs.forEach(g => {
        const cls = {water: "w", land: "l", other: "o"}[b.key];
        h += `<tr data-g="${g.id}"><td class="name">${esc(g.de)}<small class="mono">${esc(g.lat)} · ${esc(g.day)}</small></td>` +
          Array.from({length: 12}, (_, i) => { const v = g.season[(i + shift) % 12]; return `<td class="m ${v ? cls + v : "z"}${i === NOW ? " cur" : ""}" title="${MONTHS_LONG[i]}: ${T(["–", "möglich", "Hauptzeit", "Hochsaison"], ["–", "possible", "main season", "peak season"])[v]}"><div></div></td>`; }).join("") + "</tr>";
      });
    });
  });
  $("#cal").innerHTML = h + "</tbody>";
}
$("#calHemi").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; calState.h = b.dataset.h; $$("#calHemi button").forEach(x => x.classList.toggle("on", x === b)); renderCal(); });
$("#calFilter").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; calState.f = b.dataset.f; $$("#calFilter button").forEach(x => x.classList.toggle("on", x === b)); renderCal(); });
$("#calQ").addEventListener("input", renderCal);
$("#cal").addEventListener("click", e => { const r = e.target.closest("tr[data-g]"); if (r) openGroup(r.dataset.g); });
renderCal();

/* ========== Lebenszyklen ========== */
(function life() {
  const picks = ["mayfly", "caddis", "stone", "midge"];
  const stageNote = {
    mayfly: ["Nymphe", "Dun", "Spinner"], caddis: ["Larve", "Puppe", "Adult"], stone: ["Nymphe", "Adult"], midge: ["Larve", "Puppe", "Adult"]};
  const imitate = {
    mayfly: [T("Nymphe: Pheasant Tail, Hare’s Ear (dead drift)", "Nymph: Pheasant Tail, Hare’s Ear (dead drift)"), T("Emerger: Klinkhamer, CDC-Emerger (im Film)", "Emerger: Klinkhamer, CDC Emerger (in the film)"), "Dun: Parachute, Comparadun, Adams", "Spinner: CDC Spent Spinner, Rusty Spinner"],
    caddis: [T("Larve: Peeping Caddis, Czech Nymph (am Grund)", "Larva: Peeping Caddis, Czech Nymph (on the bottom)"), T("Puppe: Sparkle Pupa, Soft Hackle (aufsteigend)", "Pupa: Sparkle Pupa, Soft Hackle (rising)"), T("Adult: Elk Hair Caddis, Goddard Caddis (skaten)", "Adult: Elk Hair Caddis, Goddard Caddis (skated)")],
    stone: [T("Nymphe: Rubber Legs, Kaufmann’s Stone (tief)", "Nymph: Rubber Legs, Kaufmann’s Stone (deep)"), T("Adult: Stimulator, Golden Stone Adult (Ufer)", "Adult: Stimulator, Golden Stone Adult (near the bank)")],
    midge: [T("Larve: Bloodworm, San Juan Worm (wird auch als Bloodworm gefischt)", "Larva: Bloodworm, San Juan Worm (also fished as a bloodworm)"), T("Puppe/Emerger: Zebra Midge, Shipman’s Buzzer", "Pupa/emerger: Zebra Midge, Shipman’s Buzzer"), "Adult: Griffith’s Gnat, Black Gnat"]};
  const find = id => { let o; DATA.forEach(b => b.orders.forEach(x => { if (x.id === id) o = x; })); return [o, DATA.find(b => b.orders.includes(o))]; };
  $("#lifeGrid").innerHTML = picks.map(id => {
    const [o, b] = find(id);
    return `<article class="life ${b.key}"><header><img src="${photo(o.photo)}" alt=""><div><h3>${esc(o.de)}</h3><span class="mono">${esc(o.en)} · ${esc(o.lat)}</span></div></header>
    <div class="flow">${o.stages.map((s, i) => (i ? '<span class="arr" aria-hidden="true">→</span>' : "") + `<div class="st">${esc(s)}</div>`).join("")}</div>
    <ul>${imitate[id].map(t => `<li>${esc(t)}</li>`).join("")}</ul><p>${esc(o.stageTip)}</p></article>`;
  }).join("");
  const rows = [
    [T("Flügel in Ruhe", "Wings at rest"), T("aufrecht wie ein Segel", "upright like a sail"), T("dachförmig, behaart", "tent-shaped, hairy"), T("flach auf dem Rücken", "flat over the back"), T("nur 2 Flügel", "only 2 wings")],
    [T("Schwanzfäden", "Tails"), T("2–3, sehr lang", "2–3, very long"), T("keine", "none"), T("2, bei großen Arten lang, bei kleinen kurz", "2, long in large species, short in small ones"), T("keine", "none")],
    [T("Fühler", "Antennae"), T("kurz, unscheinbar", "short, inconspicuous"), T("lang, oft körperlang", "long, often as long as the body"), T("lang, vielgliedrig", "long, many-segmented"), T("Männchen buschig", "bushy in males")],
    [T("Körper", "Body"), T("schlank, nach oben gebogen", "slender, curved upward"), T("behaart, mittelkräftig", "hairy, medium build"), T("breit, flach, robust", "broad, flat, robust"), T("winzig, schlank", "tiny, slender")],
    [T("Verwandlung", "Metamorphosis"), T("unvollständig + Dun-Stadium", "incomplete + dun stage"), T("vollständig mit Puppe", "complete with pupa"), T("unvollständig", "incomplete"), T("vollständig mit Puppe", "complete with pupa")],
    [T("Typische Hakengröße", "Typical hook size"), "#12–22", "#10–20", "#4–16", "#16–26"],
    [T("Wichtigstes Muster", "Key pattern"), "Pheasant Tail / Adams / BWO", "Elk Hair Caddis / Sparkle Pupa", "Stimulator / Rubber Legs", "Zebra Midge / Griffith’s Gnat"]];
  $("#cmpTable").innerHTML = `<thead><tr><th></th><th>${T("Eintagsfliegen", "Mayflies")}</th><th>${T("Köcherfliegen", "Caddisflies")}</th><th>${T("Steinfliegen", "Stoneflies")}</th><th>${T("Zuckmücken", "Midges")}</th></tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
})();

/* ========== Bestimmung ========== */
const NODES = {
adult: {
  start: {q: T("Wie viele Flügel hat das Tier?", "How many wings does it have?"), sub: T("Zähle die deutlich sichtbaren Flügel.", "Count the clearly visible wings."), opts: [
    [T("2 Flügel, keine Schwanzfäden", "2 wings, no tails"), T("Mücken & Fliegen (Zweiflügler)", "Midges & flies (true flies)"), "dipt", "two"], [T("2 Flügel, aufrecht wie ein Segel, 2–3 Schwanzfäden", "2 wings, upright like a sail, 2–3 tails"), T("Eintagsfliege ohne Hinterflügel (z. B. Cloeon, Caenis)", "Mayfly without hindwings (e.g. Cloeon, Caenis)"), "R:mayfly", "may2"], [T("4 Flügel", "4 wings"), T("Typische Insektenflügel", "Typical insect wings"), "four", "four"], [T("Harte Flügeldecken", "Hard wing covers"), T("Käfer", "Beetles"), "R:beetles", "beetle"], [T("Keine oder verkümmert", "None or vestigial"), T("Ameisen, Raupen, Flügellose", "Ants, caterpillars, wingless insects"), "R:ants", "ant"]]},
  dipt: {q: T("Wie sieht die Mücke/Fliege aus?", "What does the midge/fly look like?"), opts: [
    [T("Schlanke Mücke ohne Stechrüssel, Vorderbeine oft angehoben, ♂ mit buschigen Fühlern", "Slender midge without a piercing proboscis, front legs often raised, ♂ with bushy antennae"), T("Zuckmücke (sticht nicht)", "Midge / chironomid (does not bite)"), "R:midge", "midge"], [T("Sehr lange Beine, groß und schlank", "Very long legs, large and slender"), T("Schnake", "Crane fly"), "R:flies:tipulidae", "crane"], [T("Schwarz, behaart, hängende Beine", "Black, hairy, dangling legs"), T("Märzfliege (April/Mai)", "March fly (April/May)"), "R:flies:bibio", "bibio"], [T("Winzig, gedrungen, buckelig", "Tiny, stocky, humpbacked"), T("Kriebelmücke", "Black fly"), "R:aqother:simuliidae", "blackfly"], [T("Gelb-schwarz wie Wespe", "Yellow and black like a wasp"), T("Schwebfliege", "Hoverfly"), "R:flies:syrphidae", "hover"]]},
  four: {q: T("Wie hält das Tier die Flügel in Ruhe?", "How does it hold its wings at rest?"), opts: [
    [T("Aufrecht wie ein Segel", "Upright like a sail"), T("Dazu 2–3 lange Schwanzfäden", "Plus 2–3 long tails"), "R:mayfly", "mayfly"], [T("Dachförmig, behaart, lange Fühler", "Tent-shaped, hairy, long antennae"), T("Keine Schwanzfäden", "No tails"), "R:caddis", "caddis"], [T("Flach und parallel auf dem Rücken", "Flat and parallel over the back"), T("2 Schwanzfäden (bei kleinen Arten kaum sichtbar), lange Fühler", "2 tails (barely visible in small species), long antennae"), "R:stone", "stone"], [T("Große Facettenaugen, langer schlanker Hinterleib", "Large compound eyes, long slender abdomen"), T("Libellen: Großlibellen Flügel abgespreizt, Kleinlibellen meist über dem Rücken zusammengelegt", "Dragonflies and damselflies: dragonflies hold their wings spread, damselflies usually fold them over the back"), "R:odonata", "dragon"], [T("Geschuppt, Saugrüssel", "Scaly, sucking proboscis"), T("Schmetterling / Nachtfalter", "Butterfly / moth"), "R:lepi", "moth"], [T("Wespentaille, gestreift", "Wasp waist, striped"), T("Hautflügler", "Hymenoptera"), "R:hymen", "wasp"], [T("Kleine, dachförmige Flügel, springend", "Small, tent-shaped wings, jumping"), T("Zikaden und Blattläuse", "Leafhoppers and aphids"), "R:leafhoppers", "leafhop"], [T("Lange Sprungbeine, derbe Flügel", "Long jumping legs, tough wings"), T("Heuschrecken", "Grasshoppers"), "R:hoppers", "grass"]]}
},
larva: {
  start: {q: T("Wie sieht das Tier aus?", "What does it look like?"), sub: T("Steine umdrehen, Netz in die Strömung halten (Kicksampling).", "Turn over stones, hold a net in the current (kick sampling)."), opts: [
    [T("Kiemenblättchen seitlich am Hinterleib, 2–3 Schwanzfäden", "Plate-like gills along the sides of the abdomen, 2–3 tails"), T("1 Kralle pro Fuß", "1 claw per foot"), "R:mayfly", "maynymph"], [T("Flach, 2 Schwanzfäden, 2 Krallen pro Fuß", "Flat, 2 tails, 2 claws per foot"), T("Breit, robust", "Broad, robust"), "R:stone", "stonenymph"], [T("Raupenartig, weicher Hinterleib, 3 Beinpaare vorn", "Caterpillar-like, soft abdomen, 3 pairs of legs at the front"), T("Oft im Köcher aus Steinchen/Pflanzen", "Often in a case of small stones/plant material"), "R:caddis", "caddislarva"], [T("Wurmartig, ohne echte Beine (nur Stummelfüße), oft rot", "Wormlike, no true legs (only stubby prolegs), often red"), T("Kleine „Würmer“ im Schlamm", "Small “worms” in the mud"), "R:midge", "midgelarva"], [T("Keulenförmig, mit Fächern am Kopf", "Club-shaped, with fans on the head"), T("Sitzt auf Steinen in der Strömung – Kriebelmückenlarve", "Sits on stones in the current – black fly larva"), "R:aqother:simuliidae", "blacklarva"], [T("Fangmaske unter dem Kopf", "Extendable mask under the head"), T("Libellenlarve: Kleinlibelle schlank mit 3 Blattkiemen am Ende, Großlibelle gedrungen ohne Blattkiemen", "Dragonfly/damselfly nymph: damselfly slender with 3 leaf-like gills at the tip, dragonfly stocky without leaf gills"), "R:odonata", "odolarva"], [T("Seitlich abgeflachter Krebs", "Crustacean flattened from side to side"), T("Springt beim Herausnehmen", "Jumps when lifted out"), "R:crust:gammarus", "gammarus"], [T("Flach, 7 Beinpaare, grau", "Flat, 7 pairs of legs, gray"), T("Wasserassel", "Aquatic sowbug"), "R:crust:asellus", "asellus"], [T("6 Beine mit Ruderbeinen, kräftigen Zangen oder seitlichen Kiemenfäden", "6 legs, with oar-like swimming legs, strong pincers or gill filaments along the sides"), T("Wasserwanzen, Käferlarven, Schlammfliegenlarven", "Water bugs, beetle larvae, alderfly larvae"), "R:aqother", "bug"]]}
}};
const keyState = {mode: "adult", path: ["start"], labels: [], arts: []};
const keyArt = id => typeof KEYART === "function" ? KEYART(id) : "";
function findOrder(id) { let o; DATA.forEach(b => b.orders.forEach(x => { if (x.id === id) o = x; })); return o; }
function renderKey() {
  const last = keyState.path[keyState.path.length - 1];
  if (last.startsWith("R:")) return renderResult(last);
  const node = NODES[keyState.mode][last];
  const crumbs = keyState.labels.map(p => `<span>${esc(p)}</span>`).join("");
  $("#keyBox").innerHTML = `<div class="stepn mono">${T("Schritt", "Step")} ${keyState.labels.length + 1}</div>${crumbs ? `<div class="crumbs">${crumbs}</div>` : ""}<h3>${esc(node.q)}</h3><p class="q-sub">${esc(node.sub || "")}</p>
  ${keyState.labels.length ? "" : `<p class="key-hint"><span aria-hidden="true">●</span> ${T("Orange zeigt das Merkmal, auf das du achten musst.", "Orange marks the feature to look for.")}</p>`}
  <div class="opts">${node.opts.map((o, i) => `<button class="opt" data-i="${i}">${o[3] ? `<span class="opt-art">${keyArt(o[3])}</span>` : ""}<b>${esc(o[0])}</b><span>${esc(o[1])}</span></button>`).join("")}</div>
  ${keyState.path.length > 1 ? `<div class="keybtns"><button class="btn" id="keyBack">${T("← Zurück", "← Back")}</button><button class="btn" id="keyReset">${T("Neu starten", "Start over")}</button></div>` : ""}`;
}
function renderResult(code) {
  const [, oid, gid] = code.split(":");
  const o = findOrder(oid), gs = gid ? [ALL.find(g => g.id === gid)] : o.groups.slice(0, 4);
  const art = keyArt(keyState.arts[keyState.arts.length - 1]);
  $("#keyBox").innerHTML = `${art ? `<div class="res-art">${art}</div>` : ""}<h3>${T("Ergebnis", "Result")}: ${esc(o.de)}${gid ? " – " + esc(gs[0].de) : ""}</h3><p class="q-sub">${esc(o.en)} · ${esc(o.lat)}</p>
  <div class="res"><div class="res-card"><img src="${photo(o.photo)}" alt="${esc(o.de)}"><div><h4>${esc(o.de)}</h4><p>${esc(o.blurb)}</p><p><b>${T("Erkennung:", "Identification:")}</b> ${o.id_features.map(esc).join(" · ")}</p></div></div>
  ${gs.map(g => `<div class="res-card"><img src="${photo(g.img)}" alt="${esc(g.de)}"><div><h4>${esc(g.de)} <span class="mono" style="font-size:12px;color:var(--muted)">${esc(g.lat)}</span></h4><p>${T("Haken", "Hook")} ${esc(hookTxt(g))} · ${T("Muster", "Patterns")}: ${g.flies.map(esc).join(", ")}</p><button class="btn" data-open="${g.id}">Details</button></div></div>`).join("")}</div>
  <div class="keybtns"><button class="btn" id="keyBack">${T("← Zurück", "← Back")}</button><button class="btn" id="keyReset">${T("Neu starten", "Start over")}</button></div>`;
}
$("#keyBox").addEventListener("click", e => {
  const op = e.target.closest(".opt");
  if (op) { const node = NODES[keyState.mode][keyState.path[keyState.path.length - 1]]; const t = node.opts[+op.dataset.i]; keyState.path.push(t[2]); keyState.labels.push(t[0]); keyState.arts.push(t[3]); renderKey(); return; }
  if (e.target.id === "keyBack") { keyState.path.pop(); keyState.labels.pop(); keyState.arts.pop(); renderKey(); return; }
  if (e.target.id === "keyReset") { keyState.path = ["start"]; keyState.labels = []; keyState.arts = []; renderKey(); return; }
  const d = e.target.closest("[data-open]"); if (d) openGroup(d.dataset.open);
});
$("#keyMode").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; keyState.mode = b.dataset.m; keyState.path = ["start"]; keyState.labels = []; keyState.arts = []; $$("#keyMode button").forEach(x => x.classList.toggle("on", x === b)); renderKey(); });
renderKey();

/* ========== Praxis ========== */
/* Hakengröße → [Körperlänge Eintagsfliege (Troutnut-Schlüssel), Beispiele mit der Hakengröße, die die Quelle nennt; Quellen im Hinweis unter der Tabelle] */
const HOOKS = {4:[T("ab 15 mm", "15 mm and up"),T("Koppe und Kleinfisch als Streamer (Muddler Minnow #2–10)", "Sculpin and small fish as streamers (Muddler Minnow #2–10)")],
  6:[T("ab 15 mm", "15 mm and up"),T("große Steinfliegenlarve (langschenklig #6–10), Grashüpfer (#6–14), Fischbrut (#6–12)", "Large stonefly nymph (long-shank #6–10), grasshopper (#6–14), fish fry (#6–12)")],
  8:[T("ab 15 mm", "15 mm and up"),T("Maifliege Ephemera danica, Subimago (#8–10), Maikäfer (#8), große Steinfliege Perla/Dinocras (#8–10)", "Mayfly Ephemera danica, dun (#8–10), cockchafer (#8), large stonefly Perla/Dinocras (#8–10)")],
  10:[T("ca. 10–15 mm", "approx. 10–15 mm"),T("Maifliege als Spinner (#10), Köcherfliege Halesus radiatus (#10), Schnake (#8–12), Steinfliegenlarve Perlodes (#10 langschenklig)", "Mayfly (E. danica) as spinner (#10), caddisfly Halesus radiatus (#10), crane fly (#8–12), stonefly nymph Perlodes (#10 long-shank)")],
  12:[T("ca. 10–15 mm", "approx. 10–15 mm"),T("Märzbraune Rhithrogena germanica (#12), Märzfliege Bibio marci (#12–14), Gartenlaubkäfer (#12)", "March Brown Rhithrogena germanica (#12), March fly Bibio marci (#12–14), garden chafer (#12)")],
  14:["7–10 mm",T("Große Dunkle Olive Baetis rhodani (#14), Köcherfliege Brachycentrus subnubilus (#14), Gelbe Maifliege Heptagenia sulphurea (#14), Käfer (#14)", "Large Dark Olive Baetis rhodani (#14), caddisfly Brachycentrus subnubilus (#14), Yellow May Heptagenia sulphurea (#14), beetle (#14)")],
  16:["7–10 mm",T("Baetis vernus (#16), Alainites muticus (#16), Serratella ignita (#16), Ameise (#14–16), Bibio johannis (#16–18)", "Baetis vernus (#16), Alainites muticus (#16), Serratella ignita (#16), ant (#14–16), Bibio johannis (#16–18)")],
  18:["7–10 mm",T("Baetis scambus (#18), Kriebelmücke (#18–20), Fliegende Ameise (#16–20), Serratella-Larve (#18)", "Baetis scambus (#18), black fly (#18–20), flying ant (#16–20), Serratella nymph (#18)")],
  20:["2–7 mm",T("Caenis (#20–22), Blattlaus (#20), Köcherfliege Agapetus, Puppe (#20), Zuckmücke (#16–20)", "Caenis (#20–22), aphid (#20), caddisfly Agapetus, pupa (#20), midge (#16–20)")],
  22:["2–7 mm",T("Caenis (#20–22), Zuckmücke im Film (#18–22), Zuckmückenlarve (#20–22)", "Caenis (#20–22), midge in the film (#18–22), midge larva (#20–22)")],
  24:["2–7 mm",T("Zuckmückenpuppe (#24), Blattlaus und kleine Mücken (#24), Caenis (#20–24)", "Midge pupa (#24), aphids and small midges (#24), Caenis (#20–24)")],
  26:["2–7 mm",T("Zuckmücke adult (#26–30), Caenis (#22–26), Kriebelmücke (Naturgröße #20–26)", "Adult midge (#26–30), Caenis (#22–26), black fly (natural size #20–26)")]};
$("#hookTable").innerHTML = `<thead><tr><th>${T("Größe", "Size")}</th><th>${T("Körperlänge Eintagsfliege", "Mayfly body length")}</th><th>${T("Beispiele (Größe laut Quelle)", "Examples (size per source)")}</th></tr></thead><tbody>${Object.keys(HOOKS).map(Number).sort((a, b) => a - b).map(s => `<tr><td>#${s}</td><td>${HOOKS[s][0]}</td><td>${esc(HOOKS[s][1])}</td></tr>`).join("")}</tbody>`;
$("#tips").innerHTML = [
  [T("Wasser lesen", "Read the water"), T("Beobachte 10 Minuten, bevor du auswirfst: Gibt es Ringe (Steiger), Schwärme über dem Wasser, Insekten auf Steinen oder Spinnweben? Das sagt dir Ordnung und Stadium.", "Watch for 10 minutes before you cast: are there rings (rising fish), swarms over the water, insects on stones or in spider webs? That tells you the order and the stage.")],
  [T("Stadium bestimmen", "Identify the stage"), T("Steiger im Film = Emerger/Dun; flatternde Insekten und Spritzer = Köcherfliege; Spinnerfall am Abend = Spent-Muster. Ohne Anzeichen: Nymphe am Grund.", "Rises in the film = emerger/dun; fluttering insects and splashes = caddisfly; evening spinner fall = spent pattern. No signs: nymph on the bottom.")],
  [T("Größe vor Farbe", "Size before color"), T("Erst die Größe treffen, dann Silhouette, dann Farbe. Eine zu große Fliege wird häufiger abgelehnt als eine falsche Farbe.", "Match the size first, then the silhouette, then the color. A fly that is too big gets refused more often than one in the wrong color.")],
  [T("Netz & Stein", "Net & stone"), T("Kicksampling (Netz unterhalten, Kies aufwühlen) oder Steine umdrehen zeigt, was am Grund wirklich lebt. Fange nur zu Beobachtungszwecken und setze die Tiere zurück.", "Kick sampling (hold a net downstream, stir up the gravel) or turning over stones shows what really lives on the bottom. Collect only to observe and put the animals back.")],
  [T("Wassertemperatur", "Water temperature"), T("Steinfliegen und Baetis mögen kühles Wasser (unter 10 °C), Köcherfliegen und Hopper warme Tage. Zuckmücken sind immer da. Bei >20 °C Wasser den Fisch schonen.", "Stoneflies and Baetis like cool water (below 10 °C), caddisflies and hoppers like warm days. Midges are always around. With water above 20 °C, go easy on the fish.")],
  [T("Drift & Zug", "Drift & movement"), T("Eintagsfliegen: dead drift, drag-frei. Köcherfliegen: gelegentlich skaten oder zupfen. Hopper/Käfer: laut ablegen. Stillwasser: sehr langsam, Zuckmücken oft regungslos.", "Mayflies: dead drift, drag-free. Caddisflies: skate or twitch now and then. Hoppers/beetles: land them with a splat. Stillwater: very slow, midges often motionless.")],
  [T("Tageszeit", "Time of day"), T("Frühling: Mittag bis Nachmittag. Sommer: früh morgens und abends (Köcher, Spinner, Caenis). Herbst: wieder Mittag. Nachts: Große Sedges und Motten.", "Spring: midday to afternoon. Summer: early morning and evening (caddis, spinners, Caenis). Fall: midday again. At night: large sedges and moths.")],
  [T("Notizbuch", "Notebook"), T("Notiere Datum, Wassertemperatur, Schlupf, Muster und Erfolg. Nach einer Saison hast du deinen persönlichen Schlupfkalender für das Gewässer.", "Note the date, water temperature, hatch, pattern and success. After one season you have your own hatch calendar for that water.")]
].map(([t, p], i) => `<article class="tipc"><h4><span class="n">${i + 1}</span>${esc(t)}</h4><p>${esc(p)}</p></article>`).join("");
const STARTER = ["baetidae","ephemerellidae","heptageniidae","limnephilidae","hydropsychidae","perlidae","midge_pupa","midge_adult","caelifera","lasius","tipulidae","zygoptera"];
$("#starter").innerHTML = STARTER.map(id => { const g = ALL.find(x => x.id === id); const im = g.fly || g.img; return `<button class="sf" data-open="${g.id}"><img loading="lazy" src="${photo(im)}" alt="${esc(g.flyName || g.de)}"><div><b>${esc(g.flyName || g.flies[0])}</b>${esc(g.de)} · ${esc(hookTxt(g))}</div></button>`; }).join("");
$("#starter").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); });

/* ========== Start ========== */
const start = location.hash.slice(1);
showTab(start || "home");
/* Spätere Skripte (Insekten-Details, Wiki, Baukasten) zeichnen ihre Seiten neu: danach Menüleiste der Startseite erneut setzen */
addEventListener("DOMContentLoaded", () => clusterSeg(TAB_ALIAS[location.hash.slice(1)] ? location.hash.slice(1) : ""));
applyFilters();
