"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Vergleichstabelle: am Handy wird jede Zeile zur Karte, die erste Spalte ist die Überschrift, die Spaltennamen kommen aus data-label */
const cmpRows = (cols, rows, cell = esc) => `<thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-label="${esc(cols[i])}"><span>${cell(c)}</span></td>`).join("")}</tr>`).join("")}</tbody>`;
const cmpTbl = (cols, rows, cell) => `<div class="cal-wrap"><table class="cmp stack">${cmpRows(cols, rows, cell)}</table></div>`;
const photo = f => "fotos/" + f;
window.flySrc = f => "fliegen/" + f; /* gerechnete Bilder: Fliegen, Bindetechnik, Werkzeug, Unterwasser */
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
/* Wiki-Übersicht: jede Seite des Wiki mit Ziel und kurzer Erklärung (auch für die Startseite), nach Wichtigkeit sortiert:
   erst die Natur (Insekten mit Schlupfkalender und Weltkarte, Bestimmen), dann die Praxis (Techniken, Würfe, Fliegen, Ausrüstung), dann Nachschlagen. */
const WIKI_MAP = [
  {t: T("Insekten", "Insects"), items: [["tree", T("Alle Insektengruppen", "All insect groups"), T("Übersicht mit Suche, Filter und Monat", "Overview with search, filter and month")], ["mayfly", T("Eintagsfliegen", "Mayflies"), T("Lebenszyklus, Arten, Muster", "Life cycle, species, patterns")], ["caddis", T("Köcherfliegen", "Caddisflies"), T("Lebenszyklus, Arten, Muster", "Life cycle, species, patterns")], ["stone", T("Steinfliegen", "Stoneflies"), T("Lebenszyklus, Arten, Muster", "Life cycle, species, patterns")], ["life", T("Lebenszyklen", "Life cycles"), T("Vom Ei bis zum Spinner", "From egg to spinner")], ["cal", T("Schlupfkalender", "Hatch calendar"), T("Wann welche Gruppe schlüpft", "When each group hatches")], ["map", T("Weltkarte", "World map"), T("Wo die Gruppen vorkommen", "Where the groups occur")]]},
  {t: T("Bestimmen", "Identify"), hub: true, items: [["key", T("Tier bestimmen", "Identify a specimen"), T("Schritt für Schritt zur Gruppe", "Step by step to the group")], ["prey", T("Beute der Fische", "Fish prey"), T("Was Forelle, Äsche, Barbe und Döbel fressen", "What trout, grayling, barbel and chub eat")], ["probe", T("Probe & Wasserqualität", "Sampling & water quality"), T("Kescherprobe und Zeigertiere", "Kick-net sample and indicator species")]]},
  {t: T("Techniken", "Techniques"), items: [["read", T("Gewässer lesen", "Reading water"), T("Flussschema mit allen Standplätzen", "River diagram with all holding lies")], ["tech", T("Technik nach Stadium", "Technique by stage"), T("Wie du Nymphe, Emerger und Trockenfliege anbietest", "How to present nymph, emerger and dry fly")]]},
  {t: T("Würfe", "Casts"), items: [["overhead", T("Einhandwürfe", "Single-hand casts"), T("13 Würfe vom Überkopfwurf bis zur umgedrehten Schlaufe, mit Animationen", "13 casts from the overhead cast to the inverted loop, animated")], ["spey", T("Spey-Würfe", "Spey casts"), T("Rollwurf bis Perry Poke, mit Animationen", "Roll cast to Perry Poke, animated")], ["castlex", T("Werf-Lexikon", "Casting lexicon"), T("Griff, Timing, Schnurhand, Fehler und mehr zum Nachschlagen", "Grip, timing, line hand, faults and more to look up")]]},
  {t: T("Fliegen", "Flies"), items: [["builder", T("Fliegen bauen", "Build flies"), T("Alle Muster mit Einsatz und Binderezept, in 3D zum Umbauen", "All patterns with use and tying recipe, customizable in 3D")], ["starter", T("Starter-Box", "Starter box"), T("Die wichtigsten Muster mit Foto und Binderezept", "The key patterns with photo and tying recipe")], ["tying", T("Fliegen binden", "Fly tying"), T("Werkzeug, Material und Techniken, und wofür was taugt", "Tools, materials and techniques, and what each is for")]]},
  {t: T("Ausrüstung", "Gear"), items: [["gear", T("Ausrüstung nach Technik", "Gear by technique"), T("Technik wählen und sehen, was du dafür brauchst", "Pick a technique and see what you need for it")], ["rod", T("Ruten-Konfigurator", "Rod configurator"), T("Länge, Klasse und Aktion wählen und im Netzdiagramm sehen, was die Rute kann", "Pick length, line weight and action and see in a radar chart what the rod does")]]},
  {t: T("Nachschlagen", "Reference"), hub: true, items: [["wiki", T("Ressourcen", "Resources"), T("Eigene PDFs und Unterlagen zum Nachlesen", "Your own PDFs and material to read")], ["gloss", T("Glossar", "Glossary"), T("Fachbegriffe kurz erklärt", "Technical terms in brief")]]}
];
/* ========== ☰ Menüs an der Seite: überall derselbe Knopf und dieselbe Schublade ==========
   sideMenu: Filter einer Liste (o.groups, o.main) oder Einstellungen eines Werkzeugs (o.panel).
   openSide: kurze Auswahl als Schublade über der Seite (Inhalt langer Seiten, Seitenwahl am Handy). */
const smIco = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICO_MENU = smIco("M4 6h16M4 12h16M4 18h16"), ICO_X = smIco("M6 6l12 12M18 6L6 18");
const smNarrow = () => matchMedia("(max-width:900px)").matches;
const SM_CLOSE = []; /* beim Seitenwechsel: offene Schubladen zu */
const smEl = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
/* Tastatur in einer offenen Schublade: Escape schließt, Tab bleibt darin */
function smKeys(pan, modal, close) {
  pan.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (e.key !== "Tab" || !modal()) return;
    const l = [...pan.querySelectorAll("button,select,input,a[href],summary")].filter(x => !x.disabled && x.offsetParent), a = l[0], z = l[l.length - 1];
    if (e.shiftKey ? e.target === a : e.target === z) { e.preventDefault(); (e.shiftKey ? z : a).focus(); }
  });
}
/* o: name (Knopf), search (Suchfeld), groups [[Titel, Element], …], main [Elemente der Liste], count (Element mit der Trefferzahl), extra [Knöpfe rechts daneben], old (leere Hülle, kommt weg)
   oder: name, panel (Einstellungen, am Desktop bleiben sie als Spalte stehen), tags() → Texte neben dem Knopf */
/* Auswahl aus fünf oder mehr Möglichkeiten steht überall als Dropdown: die Knöpfe bleiben verborgen und schalten weiter */
function dropList(el, label) {
  const bs = () => [...el.querySelectorAll("button")]; if (bs().length < 5 || el.classList.contains("dd-src")) return;
  const s = smEl("select", "dd"), paint = () => { const l = bs(), html = l.map(b => `<option>${esc(b.textContent.trim())}</option>`).join(""); if (s._h !== html) s.innerHTML = s._h = html; s.selectedIndex = l.findIndex(b => b.classList.contains("on")); };
  s.setAttribute("aria-label", label); el.classList.add("dd-src"); el.after(s); paint();
  s.addEventListener("change", () => { const b = bs()[s.selectedIndex]; if (b) b.click(); });
  new MutationObserver(paint).observe(el, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"]});
}
function sideMenu(o) {
  const tool = !!o.panel, id = "sm-" + (SM_CLOSE.length + 1), name = o.name || "Filter";
  const box = tool ? o.panel.parentNode : smEl("div", "bcat"), bg = smEl("div", "bf-bg");
  const bar = smEl("div", "bbar" + (tool ? " fm-bar" : ""), `<button type="button" class="bf-btn" aria-expanded="false" aria-controls="${id}">${ICO_MENU}<span>${esc(name)}</span><i></i></button>`), btn = bar.firstElementChild;
  const pan = smEl("aside", "bfil" + (tool ? " fm-tool" : ""), `<div class="bf-h"><b>${esc(name)}</b><button type="button" class="bf-x" aria-label="${T("Menü schließen", "Close menu")}">${ICO_X}</button></div><div class="bf-b"></div>
    <div class="bf-e">${tool ? "" : `<button type="button" class="btn bf-r">${T("Zurücksetzen", "Reset")}</button>`}<button type="button" class="btn pri">${T("Ergebnis zeigen", "Show results")}</button></div>`), body = pan.children[1];
  pan.id = id; pan.setAttribute("aria-label", name);
  const act = tool ? smEl("div", "bf-tags") : smEl("div", "bf-act", `<span class="bf-tags"></span>`), tagBox = tool ? act : act.firstElementChild;
  if (tool) { bar.append(act); box.before(bar); o.panel.before(bg, pan); body.append(o.panel); box.classList.add("fm-grid"); o.panel.querySelectorAll(".seg[data-input]").forEach(g => { const l = g.closest(".fld") && g.closest(".fld").querySelector(".fl,label"); dropList(g, l ? l.textContent.trim() : name); }); }
  else {
    o.main[0].before(box);
    if (o.search) { const l = document.querySelector(`label.sr[for="${o.search.id}"]`); if (l) bar.append(l); bar.append(o.search); }
    o.groups.forEach(([t, el]) => { const g = smEl("div", "bf-g", `<span class="bf-l">${esc(t)}</span>`); g.setAttribute("role", "group"); g.setAttribute("aria-label", t); g.append(el); body.append(g); dropList(el, t); });
    const main = smEl("div", "fm-main"); main.append(act, ...o.main); if (o.count) act.prepend(o.count); if (o.extra) act.append(...o.extra);
    box.append(bar, bg, pan, main); if (o.old) o.old.remove();
  }
  const open = (on, focus) => { box.classList.toggle("open", on); btn.setAttribute("aria-expanded", on);
    if (smNarrow()) { pan.setAttribute("role", "dialog"); pan.setAttribute("aria-modal", "true"); } else { pan.removeAttribute("role"); pan.removeAttribute("aria-modal"); }
    if (focus) (on ? pan.querySelector(".bf-x") : btn).focus({preventScroll: true}); };
  /* aktive Filter: gewählter Knopf außer dem ersten („Alle“), Auswahlliste mit Wert, gesetzter Haken */
  const set = (el, v) => { if (el.type === "checkbox") el.checked = v; else el.value = v; el.dispatchEvent(new Event(el.type === "search" ? "input" : "change", {bubbles: true})); };
  const active = () => o.groups.flatMap(([, g]) => { const ch = [...g.querySelectorAll(".chip-btn")], on = ch.findIndex(b => b.classList.contains("on"));
    return (on > 0 ? [[ch[on].textContent, () => ch[0].click()]] : []).concat([...g.querySelectorAll("select")].concat(g.matches("select") ? g : []).filter(s => s.value).map(s => [s.selectedOptions[0].textContent, () => set(s, "")]),
      [...g.querySelectorAll("input[type=checkbox]")].filter(c => c.checked).map(c => [c.closest("label").textContent.trim(), () => set(c, false)])); });
  let clear = [];
  const paint = () => { const l = tool ? o.tags().filter(Boolean).map(t => [t]) : active(), all = !tool && (l.length || o.search && o.search.value); clear = l.map(x => x[1]);
    const html = l.map(([t], i) => tool ? `<button type="button" class="bf-tag" data-smo>${esc(t)}</button>` : `<button type="button" class="bf-tag" data-smx="${i}" aria-label="${esc(T(`Filter ${t} entfernen`, `Remove filter ${t}`))}">${esc(t)}${ICO_X}</button>`).join("") + (all ? `<button type="button" class="linkbtn bf-r">${T("Alle zeigen", "Show all")}</button>` : "");
    if (tagBox._h !== html) tagBox.innerHTML = tagBox._h = html;
    if (!tool) { btn.classList.toggle("has", !!l.length); btn.querySelector("i").textContent = l.length || ""; body.querySelectorAll(".chip-btn").forEach(b => b.setAttribute("aria-pressed", b.classList.contains("on"))); } };
  let due = 0; const later = () => { if (!due) due = setTimeout(() => { due = 0; paint(); }, 0); };
  const reset = () => { for (let i = 0, l = active(); l.length && i < 20; i++, l = active()) l[0][1](); if (o.search && o.search.value) set(o.search, ""); paint(); };
  btn.addEventListener("click", () => open(!box.classList.contains("open"), true));
  bg.addEventListener("click", () => open(false, true));
  pan.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("bf-r")) reset(); else if (b.matches(".bf-x,.bf-e .pri")) open(false, true); else if (smNarrow() && b.matches(o.closeOn || "[data-go]")) open(false); });
  act.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.smx != null) { clear[+b.dataset.smx](); paint(); btn.focus({preventScroll: true}); } else if (b.classList.contains("bf-r")) reset(); else if (b.dataset.smo != null) open(true, true); });
  smKeys(pan, smNarrow, () => open(false, true));
  ["input", "change"].forEach(t => { pan.addEventListener(t, later); if (o.search) o.search.addEventListener(t, later); });
  const mo = new MutationObserver(later); mo.observe(body, {subtree: true, childList: true, attributes: true, attributeFilter: ["class"]}); if (o.count) mo.observe(o.count, {childList: true, characterData: true, subtree: true});
  SM_CLOSE.push(() => { if (smNarrow() && box.classList.contains("open")) open(false); });
  paint(); return {open, paint, reset};
}
/* Schublade über der Seite; html = Einträge, pick(Knopf) = Wahl */
let SIDE = null;
function openSide(title, html, pick, from) {
  if (!SIDE) {
    SIDE = smEl("div", "sidew hidden", `<div class="bf-bg"></div><nav class="bfil"><div class="bf-h"><b></b><button type="button" class="bf-x" aria-label="${T("Menü schließen", "Close menu")}">${ICO_X}</button></div><div class="bf-b"></div></nav>`);
    document.body.append(SIDE);
    SIDE.shut = focus => { if (SIDE.classList.contains("hidden")) return; SIDE.classList.add("hidden"); if (SIDE.from) { SIDE.from.setAttribute("aria-expanded", "false"); if (focus) SIDE.from.focus({preventScroll: true}); } };
    SIDE.addEventListener("click", e => { if (e.target.closest(".bf-bg,.bf-x")) return SIDE.shut(true); const b = e.target.closest(".bf-b button"); if (b) { SIDE.shut(); SIDE.pick(b); } });
    smKeys(SIDE.children[1], () => true, () => SIDE.shut(true)); SM_CLOSE.push(() => SIDE.shut());
  }
  const nav = SIDE.children[1]; nav.setAttribute("aria-label", title); nav.querySelector(".bf-h b").textContent = title; const b = nav.querySelector(".bf-b"); b.innerHTML = html; b.scrollTop = 0;
  SIDE.pick = pick; SIDE.from = from; if (from) from.setAttribute("aria-expanded", "true"); SIDE.classList.remove("hidden"); nav.querySelector(".bf-x").focus({preventScroll: true});
}
/* Reiter mit mehreren Seiten aus einem Abschnitt der Wiki-Übersicht: [erste Seite, Abschnittsname, [[Seite, Name], …]] */
function CL(id) { const s = WIKI_MAP.find(x => x.items.some(i => i[0] === id)); return [s.items[0][0], s.t, s.items.map(([k, t]) => [k, t])]; }
const GROUPS = [
  {k: "water", t: T("Am Wasser", "On the water"), short: T("Am Wasser", "On the water"), d: T("Schnelle Antworten beim Fischen: welche Fliege jetzt, wie die Bedingungen sind, welches Vorfach und welcher Knoten.", "Quick answers while fishing: which fly to use now, what the conditions are like, which leader to rig and which knot to tie."),
   tabs: [["now", T("Fliegenwahl", "Fly choice")], ["cond", T("Bedingungen", "Conditions")], ["tip", T("Vorfach", "Leader")], ["knot", T("Knoten", "Knots")]]},
  {k: "tie", t: "Wiki", short: "Wiki", d: T("Alles zum Nachschlagen, nach Wichtigkeit: Insekten und Bestimmen, Techniken und Würfe, Fliegen und Binden, Ausrüstung, Glossar und Ressourcen.", "Everything to look up, by importance: insects and identification, techniques and casts, flies and tying, gear, glossary and resources."),
   tabs: [["whub", T("Übersicht", "Overview")], CL("tree"), CL("read"), CL("overhead"), CL("builder"), CL("gear")]}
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
    /* viele Seiten: am Handy ein Menüknopf statt mehrerer Zeilen */
    const big = c.length > 3 || (c.length > 2 && c.map(x => x[1]).join("").length > 40), sec = BACK[i] || (GROUPS.flatMap(g => g.tabs).find(t => t[0] === TAB_ALIAS[i]) || [])[1];
    bar.classList.toggle("big", big);
    bar.innerHTML = (BACK[i] ? `<div class="crumb"><button type="button" class="backlink" data-go="whub">${T("‹ Wiki-Übersicht", "‹ Wiki overview")}</button><span>${esc(BACK[i])}</span></div>` : "") +
      (big ? `<button type="button" class="bf-btn seg-m" aria-expanded="false" data-segm="${i}">${ICO_MENU}<span>${esc(sec)}</span><small>${T(`${c.length} Seiten`, `${c.length} pages`)}</small></button>` : "") +
      `<div class="seg">${c.map(([k, t]) => `<button type="button" data-go="${k}" class="${k === id ? "on" : ""}">${esc(t)}</button>`).join("")}</div>`;
  });
}
document.addEventListener("click", e => { const b = e.target.closest("[data-segm]"); if (!b) return; const id = b.dataset.segm, c = CLUSTER[id], d = Object.fromEntries(WIKI_MAP.flatMap(s => s.items.map(x => [x[0], x[2]])));
  openSide(b.querySelector("span").textContent, c.map(([k, t]) => `<button type="button" class="sd-r${k === id ? " on" : ""}"${k === id ? ' aria-current="page"' : ""} data-k="${k}"><b>${esc(t)}</b><span>${esc(d[k] || "")}</span></button>`).join(""), x => { if (x.dataset.k === "builder" && window.showCatalog) showCatalog(); showTab(x.dataset.k); }, b); });
const lastTab = {};
/* ========== Querverweise ========== */
/* Ziel: Seiten-ID, "wk:<Artikel>" (Wiki-Artikel auf seiner Themenseite) oder "gear#<Technik>" (Ausrüstung mit gewählter Technik) */
const PAGE_NAME = {};
WIKI_MAP.forEach(s => s.items.forEach(([id, t]) => { PAGE_NAME[id] = t; }));
GROUPS[0].tabs.forEach(([id, t]) => { PAGE_NAME[id] = t; });
PAGE_NAME.whub = T("Wiki-Übersicht", "Wiki overview");
const xattr = to => to.startsWith("wk:") ? `data-wk="${esc(to.slice(3))}"` : to.startsWith("gear#") ? `data-gear="${esc(to.slice(5))}"` : `data-go="${esc(to)}"`;
const xref = (to, label, cls = "pill") => `<button type="button" class="${cls}" ${xattr(to)}>${esc(label || PAGE_NAME[to] || to)} →</button>`;
document.addEventListener("click", e => {
  const w = e.target.closest("[data-wk]"); if (w && window.openWiki) { openWiki(w.dataset.wk); return; }
  const g = e.target.closest("[data-gear]"); if (g) { showTab("gear"); if (window.gearPick) gearPick(g.dataset.gear); }
});
/* „Siehe auch“ am Ende jeder Seite: verwandte Seiten mit kurzem Grund, wichtigste zuerst */
const SEE = (() => {
  const ins = [["life", T("Stadien im Vergleich", "Stages compared")], ["tech", T("Nymphe, Emerger und Trockenfliege anbieten", "Presenting nymph, emerger and dry fly")], ["cal", T("Wann sie schlüpfen", "When they hatch")], ["key", T("Ein Tier bestimmen", "Identify a specimen")]];
  return {
    now: [["cond", T("Wetter, Wasser und Tageszeit genauer", "Weather, water and time of day in detail")], ["tech", T("So bietest du die Fliege an", "How to present the fly")], ["builder", T("Alle Muster mit Binderezept", "Every pattern with its tying recipe")], ["cal", T("Was wann im Jahr schlüpft", "What hatches when")]],
    cond: [["now", T("Die passende Fliege dazu", "The matching fly")], ["read", T("Wo der Fisch jetzt steht", "Where the fish holds now")], ["cal", T("Schlupfzeiten im Jahr", "Hatch times through the year")], ["gear", T("Thermometer, Kleidung, Polbrille", "Thermometer, clothing, polarised glasses")]],
    tip: [["knot", T("Die Knoten zum Verbinden", "The knots to join it")], ["gear", T("Tippet, Ringe, Schwimm- und Sinkmittel", "Tippet, rings, floatant and sinkant")], ["rod", T("Schnurklasse und Rute", "Line weight and rod")], ["tech", T("Präsentation nach Stadium", "Presentation by stage")]],
    knot: [["tip", T("Welches Vorfach, welcher Tippet", "Which leader, which tippet")], ["gear", T("Knipser und Tippet-Ringe", "Nippers and tippet rings")]],
    tree: [["key", T("Ein Tier Schritt für Schritt bestimmen", "Identify a specimen step by step")], ["life", T("Stadien vom Ei bis zum Spinner", "Stages from egg to spinner")], ["cal", T("Wann jede Gruppe schlüpft", "When each group hatches")], ["builder", T("Muster zu jeder Gruppe", "Patterns for every group")]],
    mayfly: ins, caddis: ins, stone: ins,
    life: [["tech", T("Die Technik zu jedem Stadium", "The technique for each stage")], ["mayfly", T("Lebenszyklus im Detail", "Life cycle in detail")], ["caddis", T("Lebenszyklus im Detail", "Life cycle in detail")], ["stone", T("Lebenszyklus im Detail", "Life cycle in detail")]],
    key: [["tree", T("Alle Gruppen im Überblick", "All groups at a glance")], ["prey", T("Was Fische fressen", "What fish eat")], ["probe", T("Proben am Wasser nehmen", "Taking samples at the water")], ["now", T("Die passende Fliege wählen", "Choose the matching fly")]],
    prey: [["key", T("Einen Fund bestimmen", "Identify what you found")], ["now", T("Die passende Fliege wählen", "Choose the matching fly")], ["tree", T("Alle Gruppen im Überblick", "All groups at a glance")]],
    probe: [["key", T("Den Fund bestimmen", "Identify what you found")], ["read", T("Strömung und Standplätze", "Current and holding lies")], ["tree", T("Alle Gruppen im Überblick", "All groups at a glance")]],
    overhead: [["castlex", T("Begriffe, Timing und Fehler", "Terms, timing and faults")], ["spey", T("Würfe ohne Rückraum", "Casts without back room")], ["rod", T("Die passende Rute wählen", "Choose the right rod")], ["gear", T("Schnüre und Vorfächer", "Lines and leaders")]],
    read: [["tech", T("Präsentation am Standplatz", "Presenting at the lie")], ["cond", T("Bedingungen und Wassertemperatur", "Conditions and water temperature")], ["gear", T("Polbrille und Watausrüstung", "Polarised glasses and wading gear")], ["overhead", T("Würfe für jede Stelle", "Casts for every spot")]],
    tech: [["read", T("Wo der Fisch steht", "Where the fish holds")], ["gear", T("Ausrüstung je Technik", "Gear for each technique")], ["tip", T("Das Vorfach berechnen", "Work out the leader")], ["life", T("Die Stadien der Insekten", "The insect stages")]],
    spey: [["rod", T("Zweihandrute, Skagit oder Scandi", "Two-hander, Skagit or Scandi")], ["gear#spey", T("Köpfe, Sinkspitzen, Schusslinie", "Heads, sink tips, running line"), T("Ausrüstung für Spey", "Gear for spey")], ["overhead", T("Würfe mit Rückraum", "Casts with back room")], ["castlex", T("Begriffe nachschlagen", "Look up terms")]],
    castlex: [["overhead", T("Die Würfe mit Animation", "The casts, animated")], ["spey", T("Würfe ohne Rückraum", "Casts without back room")], ["rod", T("Rute und Aktion", "Rod and action")]],
    starter: [["builder", T("Alle Muster mit Rezept, in 3D zum Umbauen", "All patterns with recipe, customizable in 3D")], ["now", T("Welche Fliege jetzt", "Which fly now")], ["tying", T("Material und Techniken", "Materials and techniques")]],
    tying: [["starter", T("Rezepte zum Nachbinden", "Recipes to tie")], ["builder", T("Alle Muster, am Bildschirm zum Umbauen", "All patterns, customizable on screen")]],
    builder: [["starter", T("Die erste Fliegendose, mit Fotos", "The first fly box, with photos")], ["now", T("Welches Muster jetzt passt", "Which pattern fits now")], ["tying", T("Material und Techniken", "Materials and techniques")]],
    gear: [["rod", T("Die Rute konfigurieren", "Configure the rod")], ["tip", T("Das Vorfach berechnen", "Work out the leader")], ["knot", T("Die Knoten binden", "Tie the knots")], ["tech", T("Die Techniken im Detail", "The techniques in detail")]],
    rod: [["gear", T("Ausrüstung je Technik", "Gear for each technique")], ["overhead", T("Würfe mit der Einhandrute", "Casts with a single-hander")], ["spey", T("Würfe ohne Rückraum", "Casts without back room")], ["tip", T("Das passende Vorfach", "The matching leader")]],
    cal: [["now", T("Die Fliege für heute", "The fly for today")], ["tree", T("Alle Gruppen im Überblick", "All groups at a glance")], ["map", T("Wo sie vorkommen", "Where they occur")], ["cond", T("Bedingungen am Wasser", "Conditions at the water")]],
    map: [["tree", T("Alle Gruppen im Überblick", "All groups at a glance")], ["cal", T("Wann sie schlüpfen", "When they hatch")]],
    wiki: [["gloss", T("Fachbegriffe kurz erklärt", "Technical terms in brief")], ["whub", T("Alle Bereiche des Wiki", "All areas of the wiki")]],
    gloss: [["tree", T("Die Insekten", "The insects")], ["tying", T("Werkzeug und Material", "Tools and materials")], ["castlex", T("Begriffe rund ums Werfen", "Casting terms")], ["wiki", T("Eigene Unterlagen", "Your own material")]]
  };
})();
/* Quellen-Verzeichnis: Jede Seite meldet ihre Nachweise hier, statt sie auf der Seite zu zeigen.
   Die Seite „Ressourcen“ listet sie gesammelt nach Seite. Videos (YouTube, Vimeo) bleiben als Beispiel auf der Seite. */
const SOURCES = {};
const isVideo = u => /youtube\.com|youtu\.be|vimeo\.com/.test(u || "");
const unesc = t => String(t).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
function addSrc(page, items) {
  const m = SOURCES[page] || (SOURCES[page] = new Map());
  (items || []).forEach(it => { if (!it) return; const t = unesc(it[0] || "").trim(), u = it[1] || ""; if ((!t && !u) || isVideo(u)) return; const k = u || t; if (!m.has(k)) m.set(k, [t || u, u]); });
  return "";
}
/* Meldet die Nachweise und gibt nur die Videos zurück, als Zeile für die Seite */
function srcOut(page, items) {
  addSrc(page, items);
  const v = (items || []).filter(it => it && isVideo(it[1]));
  return v.length ? `<p class="spy-vid"><span aria-hidden="true">▶</span> ${v.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(unesc(t))}</a>`).join(" · ")}</p>` : "";
}
window.addSrc = addSrc; window.srcOut = srcOut; window.SOURCES = SOURCES;
/* Öffnet die Ressourcen bei den Quellen einer Seite */
function openSources(page) {
  showTab("wiki"); if (window.drawSources) drawSources();
  const d = document.getElementById("src-" + page); if (!d) return;
  d.open = true; const go = () => d.scrollIntoView({block: "start"}); setTimeout(go, 250); setTimeout(go, 700);
}
window.openSources = openSources;
document.addEventListener("click", e => { const b = e.target.closest("[data-src]"); if (b) { e.preventDefault(); openSources(b.dataset.src); } });
function addSee(id) {
  const p = document.getElementById("tab-" + id), list = SEE[id];
  if (!p || !list) return;
  let nav = p.querySelector(":scope > .see");
  if (!nav) {
    nav = document.createElement("nav"); nav.className = "see"; nav.setAttribute("aria-label", T("Siehe auch", "See also"));
    nav.innerHTML = `<h3>${T("Siehe auch", "See also")}</h3><div class="see-row">${list.map(([to, why, lab]) => `<button type="button" class="see-card" ${xattr(to)}><b>${esc(lab || PAGE_NAME[to] || to)}</b><span>${esc(why)}</span></button>`).join("")}</div>`;
    p.append(nav);
  }
  const n = SOURCES[id] ? SOURCES[id].size : 0;
  if (n && !nav.querySelector(".see-src")) nav.insertAdjacentHTML("beforeend", `<p class="see-src"><button type="button" class="linkbtn" data-src="${id}">${esc(T(`Quellen zu dieser Seite (${n})`, `Sources for this page (${n})`))} →</button></p>`);
}
/* Erst wenn alle Skripte ihre Seiten gebaut haben; Seiten, die sich beim Anzeigen neu aufbauen, bekommen ihn in showTab wieder */
document.addEventListener("DOMContentLoaded", () => Object.keys(SEE).forEach(addSee));
const ICON = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  water: '<path d="M2 9c3 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2M2 15c3 0 3-2 5-2s3 2 5 2 3-2 5-2 3 2 5 2"/>',
  ins: '<ellipse cx="12" cy="14" rx="4" ry="6"/><path d="M12 8V4M9 5l3 3 3-3M8 12H3M8 16l-4 3M16 12h5M16 16l4 3"/>',
  tie: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM4 16a4 4 0 0 1 4-4h10"/>'
};
const tabIco = k => `<svg class="ti" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
$("#tabs").innerHTML = `<button role="tab" data-group="home" class="mob-only" aria-selected="false">${tabIco("home")}<span>${T("Start", "Home")}</span></button>` + GROUPS.map(g => `<button role="tab" data-group="${g.k}" aria-selected="false">${tabIco(g.k)}<span>${esc(g.short || g.t)}</span></button>`).join("");
function showTab(id) {
  if (id === "spot") id = "read"; /* „Wasserarten“ ist in „Gewässer lesen“ aufgegangen */
  if (id === "rec") id = "starter"; /* die Binderezepte stehen jetzt in der Starter-Box */
  if (id === "atlas") { id = "builder"; if (window.showCatalog) showCatalog(); } /* der Muster-Atlas steckt jetzt in „Fliegen bauen“ */
  if (!document.getElementById("tab-" + id)) id = "home";
  SM_CLOSE.forEach(f => f());
  /* Seitenwechsel (z. B. aus der Suche) bei offenem Insekten-Dialog: Dialog schließen, sonst deckt er die neue Seite zu und der Körper bleibt fixiert */
  const dlg = document.getElementById("dlg"); if (dlg && !dlg.classList.contains("hidden")) { dlg.classList.add("hidden"); unlockBody(); }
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
  addSee(id);
  noteRecent(id); if (id === "home") drawRecent();
  history.replaceState(null, "", "#" + id);
  window.scrollTo({top: 0});
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { if (b.dataset.group === "home") return showTab("home"); const g = GROUPS.find(x => x.k === b.dataset.group), here = b.getAttribute("aria-selected") === "true"; showTab(here ? g.tabs[0][0] : lastTab[g.k] || g.tabs[0][0]); } });
$("#subnav").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; /* noch einmal auf den offenen Reiter: zurück zur Musterliste */ if (b.dataset.tab === "builder" && b.getAttribute("aria-selected") === "true" && window.showCatalog) showCatalog(); showTab(b.dataset.tab); });
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (!b) return; if (b.dataset.go === "builder" && window.showCatalog) showCatalog(); showTab(b.dataset.go); });
$(".brand").addEventListener("click", e => { e.preventDefault(); showTab("home"); });
(function stickyOffset() { const set = () => document.documentElement.style.setProperty("--hh", $(".top").offsetHeight + "px"); set(); addEventListener("resize", set); })();
/* Höhe der Unterleiste, damit das Inhaltsmenü darunter kleben bleibt */
/* Am Handy klebt nur die Unterleiste (oben 0), am Desktop klebt sie unter dem Kopf: --pmt ist die Unterkante */
const navBottom = () => { const sn = $("#subnav"); return sn.offsetHeight ? (parseFloat(getComputedStyle(sn).top) || 0) + sn.offsetHeight : ($(".top") && getComputedStyle($(".top")).position === "sticky" ? $(".top").offsetHeight : 0); };
(function subnavOffset() { const sn = $("#subnav"), set = () => document.documentElement.style.setProperty("--pmt", navBottom() + "px"); set(); addEventListener("resize", set); if (window.ResizeObserver) new ResizeObserver(set).observe(sn); })();

/* ☰ Inhaltsmenü für lange Seiten: klebt unter der Navigation und springt zu Abschnitten und Einträgen.
   items (oder Funktion, die sie liefert): [{t, el, go, sub: [{t, el, go}]}]; el = Ziel (details wird geöffnet), go = Aktion vorher */
/* three.js nur bei Bedarf laden, einmal für alle 3D-Ansichten (Fliegen-Baukasten, Ruten-Konfigurator) */
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
let threeJob = null;
function loadThree(v) {
  if (window.THREE) return Promise.resolve();
  if (!threeJob) threeJob = loadScript("lib/three.min.js?v=" + v).catch(err => { threeJob = null; throw err; });
  return threeJob;
}
function menuFind(flat) {
  const fold = x => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), q = SIDE.querySelector(".pm-q");
  q.addEventListener("input", () => {
    const f = fold(q.value.trim());
    SIDE.querySelectorAll(".pm-sec").forEach(sec => {
      let n = 0;
      sec.querySelectorAll(".pm-sub button").forEach(b => { const x = flat[+b.dataset.pm], ok = !f || fold(x.t + " " + (x.text || "")).includes(f); b.hidden = !ok; n += ok; });
      sec.hidden = !n;
    });
  });
}
/* find = Platzhalter: Suchfeld über den Einträgen, filtert nach Name und Text (sub[].text) */
function pageMenu(host, items, find) {
  host.querySelector(".pm")?.remove();
  const lab = T("Inhalt", "Contents"), box = document.createElement("div");
  box.className = "pm";
  box.innerHTML = `<button type="button" class="bf-btn pm-btn" aria-expanded="false">${ICO_MENU}<span>${esc(lab)}</span></button>`;
  const head = host.querySelector(".page-head");
  if (head) head.after(box); else host.prepend(box);
  const btn = box.firstElementChild;
  let flat = [];
  const jump = it => {
    if (it.go) it.go();
    const el = typeof it.el === "function" ? it.el() : it.el; if (!el) return;
    for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    /* Sofort springen und kurz danach nachjustieren: nachladende Bilder darüber verschieben sonst das Ziel */
    const go = () => { const y = el.getBoundingClientRect().top - navBottom() - box.offsetHeight - 10; if (Math.abs(y) > 3) scrollTo(0, scrollY + y); };
    go(); setTimeout(go, 250); setTimeout(go, 700);
  };
  btn.addEventListener("click", () => {
    flat = [];
    const add = x => { flat.push(x); return flat.length - 1; };
    openSide(lab, (find ? `<input type="search" class="pm-q" placeholder="${esc(find)}" aria-label="${esc(find)}">` : "") + (typeof items === "function" ? items() : items).map(s => `<div class="pm-sec"><button type="button" class="pm-h" data-pm="${add(s)}">${esc(s.t)}</button>${
      s.sub && s.sub.length ? `<div class="pm-sub">${s.sub.map(x => `<button type="button" data-pm="${add(x)}">${esc(x.t)}</button>`).join("")}</div>` : ""}</div>`).join(""), b => jump(flat[+b.dataset.pm]), btn);
    if (find) menuFind(flat);
  });
}
/* Abschnitte einer Seite aus ihren Zwischenüberschriften */
const headsOf = (host, sel = "h3.sub") => [...host.querySelectorAll(sel)].map(h => {
  const c = h.cloneNode(true); c.querySelectorAll(".spy-badge,.chip").forEach(b => b.remove());
  return {t: c.textContent.trim(), el: h};
});
/* Wurfseiten: Abschnitte eines Wurfs sind nur sichtbar, wenn der Wurf gewählt ist. Menü wählt ihn deshalb zuerst aus */
const castHeads = host => headsOf(host).map(s => {
  const d = s.el.closest(".spy-detail"); if (!d) return s;
  const id = d.dataset.casts.split(" ")[0];
  return {...s, el: host.querySelector(".cs-nav") || s.el, go: () => { const sel = host.querySelector("[data-pick]"), o = sel && sel.querySelector(`option[data-id="${id}"]`);
    if (o && sel.value !== o.value) { sel.value = o.value; sel.dispatchEvent(new Event("change")); } }};
});
/* Lange Seiten aufräumen: jeder Abschnitt (Zwischenüberschrift direkt im Container bis zur nächsten) wird zur Klappe.
   open: Nummern der Abschnitte, die offen starten. Die Überschrift bleibt ein h3 im summary, Menü und Suche finden sie weiter. */
function foldSections(root, open = [0]) {
  [...root.children].filter(el => el.matches("h3.sub")).forEach((h, i) => {
    const d = document.createElement("details"), s = document.createElement("summary"), body = document.createElement("div");
    d.className = "pg-fold"; d.open = open.includes(i); body.className = "pg-body";
    h.before(d);
    for (let n = h.nextElementSibling; n && !n.matches("h3.sub");) { const nx = n.nextElementSibling; body.append(n); n = nx; }
    s.append(h); d.append(s, body);
  });
}

/* ========== Startseite ========== */
/* Werkzeuge am Wasser: das, was man beim Fischen am häufigsten braucht */
(function homeTools() {
  const I = {
    now: '<path d="M4 20c4-1 8-4 10-9l3-5"/><path d="M17 6c2-1 3 0 3 2-2 0-3-1-3-2z"/><circle cx="6" cy="18" r="1.4"/>',
    cond: '<circle cx="9" cy="9" r="3.5"/><path d="M9 2v1.5M2 9h1.5M4 4l1 1M14 4l-1 1"/><path d="M8 20h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.5A3 3 0 0 0 8 20z"/>',
    tip: '<path d="M4 4c6 0 9 5 9 10s2 6 7 6"/><path d="M18 18l2 2-2 2"/>',
    knot: '<path d="M4 12h5c3 0 3-5 6-5s3 5 0 5-3 5 0 5h5"/>',
    read: '<path d="M2 8c3 0 3-2 6-2s3 2 6 2 3-2 6-2M2 14c3 0 3-2 6-2s3 2 6 2 3-2 6-2"/><path d="M12 17l2 3h-4z"/>',
    key: '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L21 21"/><path d="M8 10h4M10 8v4"/>',
    gear: '<path d="M8 4h8l2 4v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8z"/><path d="M6 10h12M10 14h4"/>',
    overhead: '<path d="M5 21L15 3"/><path d="M15 3c4 2 6 6 5 10-3-1-6 0-8 2"/>'
  };
  const L = [["now", T("Welche Fliege jetzt?", "Which fly now?"), T("Nach Monat, Wetter und Wasser", "By month, weather and water")],
    ["cond", T("Bedingungen", "Conditions"), T("Wetter, Wassertemperatur, Tageszeit", "Weather, water temperature, time of day")],
    ["tip", T("Vorfach berechnen", "Work out the leader"), T("Vom Haken zum Tippet", "From hook to tippet")],
    ["knot", T("Knoten", "Knots"), T("Schritt für Schritt gezeichnet", "Drawn step by step")],
    ["read", T("Wo steht der Fisch?", "Where is the fish?"), T("Gewässer lesen", "Reading water")],
    ["key", T("Was ist das für ein Tier?", "What bug is this?"), T("Schritt für Schritt bestimmen", "Identify step by step")],
    ["gear", T("Was packe ich ein?", "What do I pack?"), T("Ausrüstung nach Technik", "Gear by technique")],
    ["overhead", T("Welcher Wurf?", "Which cast?"), T("Einhand- und Spey-Würfe", "Single-hand and spey casts")]];
  $("#homeTools").innerHTML = L.map(([id, t, d]) => `<button type="button" class="tool" data-go="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[id]}</svg><span><b>${esc(t)}</b><span>${esc(d)}</span></span></button>`).join("");
})();
/* Wiki-Bereiche nach Wichtigkeit, je die wichtigsten Seiten */
$("#homeAreas").innerHTML = WIKI_MAP.map(sec => `<article class="area"><h3><button type="button" class="area-h" data-go="${sec.items[0][0]}">${esc(sec.t)}</button> <span>${sec.items.length}</span></h3>
  <ul>${sec.items.map(([id, t]) => `<li><button type="button" class="linkbtn" data-go="${id}">${esc(t)}</button></li>`).join("")}</ul></article>`).join("");
/* Zuletzt angesehen (nur auf diesem Gerät) */
const RECENT_KEY = "flyento.recent";
function noteRecent(id) {
  if (id === "home" || id === "whub" || !PAGE_NAME[id]) return;
  try { const l = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").filter(x => x !== id); l.unshift(id); localStorage.setItem(RECENT_KEY, JSON.stringify(l.slice(0, 6))); } catch (e) {}
}
function drawRecent() {
  let l = []; try { l = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").filter(id => PAGE_NAME[id]); } catch (e) {}
  const box = $("#homeRecent"); box.classList.toggle("hidden", !l.length);
  box.innerHTML = l.length ? `<span>${T("Zuletzt:", "Recent:")}</span>${l.map(id => `<button type="button" class="pill" data-go="${id}">${esc(PAGE_NAME[id])}</button>`).join("")}` : "";
}
/* Wiki-Übersicht als Fadenkreuz. Oben die Natur, unten die Praxis, jede Hälfte nach Wichtigkeit im Uhrzeigersinn:
   oben links Insekten (¼), oben rechts Bestimmen (¼); unten rechts Techniken (⅛) und Würfe (⅛), unten links Fliegen (⅙)
   und Ausrüstung (1/12). Nachschlagen (Artikel, Glossar) ist die Mitte. Außen ein Ring mit einem Segment je Seite. */
(function wikiCross() {
  const S = id => WIKI_MAP.findIndex(x => x.items.some(i => i[0] === id));
  const AREAS = [{i: S("tree"), a0: -90, a1: 0}, {i: S("key"), a0: 0, a1: 90},
    {i: S("read"), a0: 90, a1: 135}, {i: S("overhead"), a0: 135, a1: 180}, {i: S("builder"), a0: 180, a1: 240}, {i: S("gear"), a0: 240, a1: 270}, {i: S("wiki"), mid: true}];
  /* Winkel: 0 Grad = oben, im Uhrzeigersinn; -90..0 ist oben links */
  const C = 200, R0 = 54, R1 = 148, R2 = 186, f = v => v.toFixed(1);
  const pt = (r, a) => { const t = (a - 90) * Math.PI / 180; return [C + r * Math.cos(t), C + r * Math.sin(t)]; };
  const arc = (ra, rb, a0, a1) => { const p1 = pt(rb, a0), p2 = pt(rb, a1), p3 = pt(ra, a1), p4 = pt(ra, a0), lg = a1 - a0 > 180 ? 1 : 0;
    return `M${f(p1[0])} ${f(p1[1])}A${rb} ${rb} 0 ${lg} 1 ${f(p2[0])} ${f(p2[1])}L${f(p3[0])} ${f(p3[1])}A${ra} ${ra} 0 ${lg} 0 ${f(p4[0])} ${f(p4[1])}Z`; };
  const frac = d => ({90: "¼", 60: "⅙", 30: "1⁄12", 45: "⅛", 180: "½", 120: "⅓"})[d] || "";
  const pages = n => `${n} ${n === 1 ? T("Seite", "page") : T("Seiten", "pages")}`;
  let s = "";
  for (let a = 0; a < 360; a += 5) { const q = a % 30 === 0, p1 = pt(R2 + 4, a), p2 = pt(R2 + (q ? 13 : 8), a); s += `<line class="wx-tick${a % 90 === 0 ? " q" : ""}" x1="${f(p1[0])}" y1="${f(p1[1])}" x2="${f(p2[0])}" y2="${f(p2[1])}"/>`; }
  AREAS.forEach((A, n) => {
    const sec = WIKI_MAP[A.i]; if (A.mid) return;
    const gap = 1.2, m = (A.a0 + A.a1) / 2, d = A.a1 - A.a0, sub = `${frac(d)} · ${pages(sec.items.length)}`;
    s += `<g class="wx-area" data-n="${n}" tabindex="0" role="button" aria-label="${esc(sec.t)} · ${pages(sec.items.length)}"><path class="wx-sec" d="${arc(R0 + 3, R1, A.a0 + gap, A.a1 - gap)}"/>`;
    if (d < 40) { /* schmaler Bereich: Schrift entlang des Radius, links gedreht, damit sie lesbar bleibt */
      const lp = pt(102, m), rot = m < 180 ? m - 90 : m + 90;
      s += `<g transform="translate(${f(lp[0])} ${f(lp[1])}) rotate(${rot})"><text class="wx-lab sm" y="-2" text-anchor="middle">${esc(sec.t)}</text><text class="wx-sub" y="12" text-anchor="middle">${sub}</text></g></g>`;
    } else {
      const lp = pt(d < 80 ? 104 : 100, m);
      s += `<text class="wx-lab" x="${f(lp[0])}" y="${f(lp[1] - 4)}" text-anchor="middle">${esc(sec.t)}</text><text class="wx-sub" x="${f(lp[0])}" y="${f(lp[1] + 13)}" text-anchor="middle">${sub}</text></g>`;
    }
    const w = d / sec.items.length;
    sec.items.forEach(([id, t], j) => { const b0 = A.a0 + j * w, b1 = b0 + w;
      s += `<path class="wx-page" data-go="${id}" data-n="${n}" tabindex="0" role="button" aria-label="${esc(t)}" d="${arc(R1 + 5, R2, b0 + gap, b1 - gap)}"><title>${esc(t)}</title></path>`; });
  });
  /* Fadenkreuz: Linien bis an die Mitte; die Mitte ist der Bereich Nachschlagen */
  const MI = AREAS.findIndex(A => A.mid), ms = WIKI_MAP[AREAS[MI].i];
  s += `<path class="wx-cross" d="M${C} 2V${C - R0}M${C} ${C + R0}V398M2 ${C}H${C - R0}M${C + R0} ${C}H398"/><circle class="wx-ring" cx="${C}" cy="${C}" r="${R1 + 2}"/>`;
  s += `<g class="wx-area wx-center" data-n="${MI}" tabindex="0" role="button" aria-label="${esc(ms.t)} · ${pages(ms.items.length)}"><circle class="wx-mid" cx="${C}" cy="${C}" r="${R0 - 3}"/>
    <text class="wx-core0" x="${C}" y="${C - 15}" text-anchor="middle">WIKI</text><text class="wx-core" x="${C}" y="${C + 3}" text-anchor="middle">${esc(ms.t)}</text><text class="wx-core2" x="${C}" y="${C + 19}" text-anchor="middle">${pages(ms.items.length)}</text></g>`;
  $("#tab-whub").innerHTML = `<div class="page-head"><h2>Wiki</h2><p>${T("Alles zum Nachschlagen. Oben die Natur, unten die Praxis, in der Mitte Glossar und Ressourcen. Je wichtiger ein Bereich, desto größer ist er und desto früher kommt er im Uhrzeigersinn. Bereich antippen, dann die Seite wählen; der äußere Ring führt direkt zu jeder Seite.", "Everything to look up. Nature on top, practice below, glossary and resources in the centre. The more important an area, the bigger it is and the earlier it comes clockwise. Tap an area, then pick a page; the outer ring goes straight to each page.")}</p></div>
    <div class="wx"><svg class="wx-svg" viewBox="0 0 400 400" role="group" aria-label="${T("Wiki-Bereiche im Fadenkreuz", "Wiki areas in a crosshair")}">${s}</svg><div class="wx-panel" aria-live="polite"></div></div>`;
  const root = $("#tab-whub"), panel = root.querySelector(".wx-panel");
  const pick = n => {
    const A = AREAS[n], sec = WIKI_MAP[A.i];
    root.querySelectorAll(".wx-area").forEach(g => g.classList.toggle("on", +g.dataset.n === n));
    root.querySelectorAll(".wx-page").forEach(g => g.classList.toggle("on", +g.dataset.n === n));
    panel.innerHTML = `<h3>${esc(sec.t)} <span>${A.mid ? T("Mitte", "Centre") : frac(A.a1 - A.a0)}</span></h3><div class="hub-grid one">${sec.items.map(([id, t, d]) => `<button type="button" class="hub-tile" data-go="${id}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join("")}</div>`;
  };
  root.addEventListener("click", e => { const g = e.target.closest(".wx-area"); if (g) pick(+g.dataset.n); });
  root.addEventListener("keydown", e => { if (e.key !== "Enter" && e.key !== " ") return; const g = e.target.closest(".wx-area, .wx-page"); if (!g) return; e.preventDefault();
    if (g.classList.contains("wx-page")) showTab(g.dataset.go); else pick(+g.dataset.n); });
  pick(0);
})();
/* Gibt es zu diesem Namen ein Muster? (neu.js) */
const inAtlas = name => !!window.atlasHas && atlasHas(name);
$("#homeMonth").textContent = MONTHS_LONG[NOW];
(function homeActive() {
  const all = ALL.filter(g => g.season[NOW] >= 2).sort((a, b) => b.season[NOW] - a.season[NOW] || a.de.localeCompare(b.de, LANG));
  const gs = all.slice(0, 6), lv = [T("", ""), T("vereinzelt", "occasional"), T("aktiv", "active"), T("Hauptzeit", "peak")];
  $("#homeActive").innerHTML = gs.map(g => `<button type="button" class="hn-card l${g.season[NOW]}" data-open="${g.id}"><img loading="lazy" src="${photo(g.img)}" alt=""><span><b>${esc(g.de)}</b><i>${esc(lv[g.season[NOW]])} · ${T("Haken", "Hook")} ${esc(hookTxt(g))}</i><em>${esc((g.flies || []).slice(0, 2).join(", "))}</em></span></button>`).join("") +
    (all.length > 6 ? `<div class="pillrow hn-more">${all.slice(6).map(g => `<button type="button" class="pill" data-open="${g.id}">${esc(g.de)}</button>`).join("")}</div>` : "");
  const pats = new Map(); gs.forEach(g => (g.flies || []).forEach(f => pats.has(f) || pats.set(f, g)));
  /* Muster, die es im Baukasten gibt, führen dorthin, die übrigen zu ihrem Insekt. Erst zeichnen, wenn der Baukasten geladen ist */
  document.addEventListener("DOMContentLoaded", () => { $("#homePats").innerHTML = pats.size ? `<span>${T("Passende Muster:", "Matching patterns:")}</span>${[...pats].slice(0, 10).map(([f, g]) => `<button type="button" class="pill" ${inAtlas(f) ? `data-atfind="${esc(f)}" title="${T("Muster und Binderezept zeigen", "Show pattern and tying recipe")}"` : `data-open="${g.id}" title="${T("Insekt zeigen", "Show the insect")}: ${esc(g.de)}"`}>${esc(f)}</button>`).join("")}` : ""; });
})();
["#homeActive", "#homePats"].forEach(s => $(s).addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); }));
$("#homeSearch").addEventListener("submit", e => { e.preventDefault(); const q = $("#homeQ").value; if (window.siteSearch) return siteSearch(q); showTab("tree"); $("#q").value = q; $("#q").dispatchEvent(new Event("input", {bubbles: true})); });

/* ========== Organigramm ========== */
const chev = '<svg class="chev" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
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
  $("#treeHint").textContent = T(`${shown} Gruppen`, `${shown} ${shown === 1 ? "group" : "groups"}`) + (m !== null ? T(` · Hervorgehoben: aktiv im ${MONTHS_LONG[m]} (Mitteleuropa)`, ` · Highlighted: active in ${MONTHS_LONG[m]} (Central Europe)`) : "");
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
sideMenu({search: $("#q"), groups: [[T("Bereich", "Section"), $("#branchFilter")], [T("Aktiv im", "Active in"), $("#treeMonth")]], count: $("#treeHint"), extra: [$("#treeAll")], main: [$("#tab-tree .root"), $("#tree"), $("#treeEmpty")], old: $("#tab-tree .filterbar")});
applyFilters();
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
   <h4>${T("Muster", "Patterns")}</h4><div class="pillrow">${g.flies.map(f => inAtlas(f) ? `<button type="button" class="pill" data-atfind="${esc(f)}">${esc(f)}</button>` : `<span class="pill plain">${esc(f)}</span>`).join("")}</div>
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
  const o = e.target.closest("[data-open]"); if (o) { openGroup(o.dataset.open); return; }
  const f = e.target.closest("figure"); if (f && !e.target.closest("a")) lightbox(f);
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
  const st = document.documentElement.dataset.theme === "dark" ? [[0,[34,52,58]],[1,[47,100,118]],[2,[87,165,188]],[3,[185,234,246]]] : [[0,[230,236,232]],[1,[141,185,196]],[2,[30,95,116]],[3,[11,53,68]]];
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
addEventListener("themechange", () => { if (mapBuilt) renderMap(); });
$("#mapRanks").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (b) { mapRegion = b.dataset.r; renderMap(); } });
$("#regionDetail").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (b) openGroup(b.dataset.g); });

/* ========== Kalender ========== */
const calState = {h: "N", f: "all", q: ""};
function renderCal() {
  const shift = calState.h === "S" ? 6 : 0, q = $("#calQ").value.trim().toLowerCase();
  let n = 0, h = `<thead><tr><th style="text-align:left;padding-left:12px">${T("Gruppe", "Group")}</th>${MONTHS.map((m, i) => `<th class="${i === NOW ? "cur" : ""}">${m}</th>`).join("")}</tr></thead><tbody>`;
  DATA.forEach(b => {
    if (calState.f !== "all" && calState.f !== b.key) return;
    b.orders.forEach(o => {
      const gs = o.groups.filter(g => !q || (g.de + g.en + g.lat + o.de).toLowerCase().includes(q));
      if (!gs.length) return; n += gs.length;
      h += `<tr class="grp"><td colspan="13">${esc(o.de)} <span class="mono" style="text-transform:none;letter-spacing:0">· ${esc(o.lat)}</span></td></tr>`;
      gs.forEach(g => {
        const cls = {water: "w", land: "l", other: "o"}[b.key];
        h += `<tr data-g="${g.id}"><td class="name">${esc(g.de)}<small class="mono">${esc(g.lat)} · ${esc(g.day)}</small></td>` +
          Array.from({length: 12}, (_, i) => { const v = g.season[(i + shift) % 12]; return `<td class="m ${v ? cls + v : "z"}${i === NOW ? " cur" : ""}" title="${MONTHS_LONG[i]}: ${T(["–", "möglich", "Hauptzeit", "Hochsaison"], ["–", "possible", "main season", "peak season"])[v]}"><div></div></td>`; }).join("") + "</tr>";
      });
    });
  });
  $("#cal").innerHTML = h + "</tbody>"; $("#calN").textContent = T(`${n} Gruppen`, `${n} ${n === 1 ? "group" : "groups"}`);
}
$("#calHemi").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; calState.h = b.dataset.h; $$("#calHemi button").forEach(x => x.classList.toggle("on", x === b)); renderCal(); });
$("#calFilter").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; calState.f = b.dataset.f; $$("#calFilter button").forEach(x => x.classList.toggle("on", x === b)); renderCal(); });
$("#calQ").addEventListener("input", renderCal);
sideMenu({search: $("#calQ"), groups: [[T("Halbkugel", "Hemisphere"), $("#calHemi")], [T("Bereich", "Section"), $("#calFilter")]], count: $("#calN"), main: [$("#tab-cal .cal-wrap")], old: $("#tab-cal .toolbar")});
$("#cal").addEventListener("click", e => { const r = e.target.closest("tr[data-g]"); if (r) openGroup(r.dataset.g); });
renderCal();

/* ========== Lebenszyklen: die Bühne baut wasser.js, hier steht die Vergleichstabelle ========== */
(function life() {
  const rows = [
    [T("Flügel in Ruhe", "Wings at rest"), T("aufrecht wie ein Segel", "upright like a sail"), T("dachförmig, behaart", "tent-shaped, hairy"), T("flach auf dem Rücken", "flat over the back"), T("nur 2 Flügel", "only 2 wings")],
    [T("Schwanzfäden", "Tails"), T("2–3, sehr lang", "2–3, very long"), T("keine", "none"), T("2, bei großen Arten lang, bei kleinen kurz", "2, long in large species, short in small ones"), T("keine", "none")],
    [T("Fühler", "Antennae"), T("kurz, unscheinbar", "short, inconspicuous"), T("lang, oft körperlang", "long, often as long as the body"), T("lang, vielgliedrig", "long, many-segmented"), T("Männchen buschig", "bushy in males")],
    [T("Körper", "Body"), T("schlank, nach oben gebogen", "slender, curved upward"), T("behaart, mittelkräftig", "hairy, medium build"), T("breit, flach, robust", "broad, flat, robust"), T("winzig, schlank", "tiny, slender")],
    [T("Verwandlung", "Metamorphosis"), T("unvollständig + Dun-Stadium", "incomplete + dun stage"), T("vollständig mit Puppe", "complete with pupa"), T("unvollständig", "incomplete"), T("vollständig mit Puppe", "complete with pupa")],
    [T("Typische Hakengröße", "Typical hook size"), "#12–22", "#10–20", "#4–16", "#16–26"],
    [T("Wichtigstes Muster", "Key pattern"), "Pheasant Tail / Adams / BWO", "Elk Hair Caddis / Sparkle Pupa", "Stimulator / Rubber Legs", "Zebra Midge / Griffith’s Gnat"]];
  $("#cmpTable").innerHTML = cmpRows(["", T("Eintagsfliegen", "Mayflies"), T("Köcherfliegen", "Caddisflies"), T("Steinfliegen", "Stoneflies"), T("Zuckmücken", "Midges")], rows);
})();

/* ========== Bestimmung ========== */
const NODES = {
adult: {
  start: {q: T("Wie viele Flügel hat das Tier?", "How many wings does it have?"), sub: T("Zähle die deutlich sichtbaren Flügel.", "Count the clearly visible wings."), opts: [
    [T("2 Flügel, keine Schwanzfäden", "2 wings, no tails"), T("Mücken & Fliegen (Zweiflügler)", "Midges & flies (true flies)"), "dipt", "two"], [T("2 Flügel, aufrecht wie ein Segel, 2–3 Schwanzfäden", "2 wings, upright like a sail, 2–3 tails"), T("Eintagsfliege ohne Hinterflügel (z. B. Cloeon, Caenis)", "Mayfly without hindwings (e.g. Cloeon, Caenis)"), "R:mayfly", "may2"], [T("4 Flügel", "4 wings"), T("Typische Insektenflügel", "Typical insect wings"), "four", "four"], [T("Harte Flügeldecken", "Hard wing covers"), T("Käfer", "Beetles"), "R:beetles", "beetle"], [T("Keine oder verkümmert", "None or vestigial"), T("Ameisen, Raupen, Flügellose", "Ants, caterpillars, wingless insects"), "R:ants", "ant"]]},
  dipt: {q: T("Wie sieht die Mücke/Fliege aus?", "What does the midge/fly look like?"), opts: [
    [T("Schlanke Mücke ohne Stechrüssel, Vorderbeine oft angehoben, ♂ mit buschigen Fühlern", "Slender midge without a piercing proboscis, front legs often raised, ♂ with bushy antennae"), T("Zuckmücke (sticht nicht)", "Midge / chironomid (does not bite)"), "R:midge", "midge"], [T("Sehr lange Beine, groß und schlank", "Very long legs, large and slender"), T("Schnake", "Crane fly"), "R:flies:tipulidae", "crane"], [T("Schwarz, behaart, hängende Beine", "Black, hairy, dangling legs"), T("Märzfliege (April/Mai)", "March fly (April/May)"), "R:flies:bibio", "bibio"], [T("Winzig, gedrungen, buckelig", "Tiny, stocky, humpbacked"), T("Kriebelmücke", "Black fly"), "R:aqother:simuliidae", "blackfly"], [T("Gelb-schwarz wie Wespe", "Yellow and black like a wasp"), T("Schwebfliege", "Hoverfly"), "R:flies:syrphidae", "hover"]]},
  four: {q: T("Wie hält das Tier die Flügel in Ruhe?", "How does it hold its wings at rest?"), opts: [
    [T("Aufrecht wie ein Segel", "Upright like a sail"), T("Dazu 2–3 lange Schwanzfäden", "Plus 2–3 long tails"), "R:mayfly", "mayfly"], [T("Dachförmig, behaart, lange Fühler", "Tent-shaped, hairy, long antennae"), T("Keine Schwanzfäden", "No tails"), "R:caddis", "caddis"], [T("Flach und parallel auf dem Rücken", "Flat and parallel over the back"), T("2 Schwanzfäden (bei kleinen Arten kaum sichtbar), lange Fühler", "2 tails (barely visible in small species), long antennae"), "R:stone", "stone"], [T("Große Facettenaugen, langer schlanker Hinterleib", "Large compound eyes, long slender abdomen"), T("Libellen: Großlibellen Flügel abgespreizt, Kleinlibellen meist über dem Rücken zusammengelegt", "Dragonflies and damselflies: dragonflies hold their wings spread, damselflies usually fold them over the back"), "R:odonata", "dragon"], [T("Geschuppt, Saugrüssel", "Scaly, sucking proboscis"), T("Schmetterling / Nachtfalter", "Butterfly / moth"), "R:lepi", "moth"], [T("Wespentaille, gestreift", "Wasp waist, striped"), T("Hautflügler", "Hymenoptera"), "R:hymen", "wasp"], [T("Kleine, dachförmige Flügel, springend", "Small, tent-shaped wings, jumping"), T("Zikaden (Blattläuse springen nicht)", "Leafhoppers (aphids don’t jump)"), "R:leafhoppers", "leafhop"], [T("Lange Sprungbeine, derbe Flügel", "Long jumping legs, tough wings"), T("Heuschrecken", "Grasshoppers"), "R:hoppers", "grass"]]}
},
larva: {
  start: {q: T("Wie sieht das Tier aus?", "What does it look like?"), sub: T("Steine umdrehen, Netz in die Strömung halten (Kicksampling).", "Turn over stones, hold a net in the current (kick sampling)."), opts: [
    [T("Kiemenblättchen seitlich am Hinterleib, 2–3 Schwanzfäden", "Plate-like gills along the sides of the abdomen, 2–3 tails"), T("1 Kralle pro Fuß", "1 claw per foot"), "R:mayfly", "maynymph"], [T("Flach, 2 Schwanzfäden, 2 Krallen pro Fuß", "Flat, 2 tails, 2 claws per foot"), T("Breit, robust", "Broad, robust"), "R:stone", "stonenymph"], [T("Raupenartig, weicher Hinterleib, 3 Beinpaare vorn", "Caterpillar-like, soft abdomen, 3 pairs of legs at the front"), T("Oft im Köcher aus Steinchen/Pflanzen", "Often in a case of small stones/plant material"), "R:caddis", "caddislarva"], [T("Wurmartig, ohne echte Beine (nur Stummelfüße), oft rot", "Wormlike, no true legs (only stubby prolegs), often red"), T("Kleine „Würmer“ im Schlamm", "Small “worms” in the mud"), "R:midge", "midgelarva"], [T("Keulenförmig, mit Fächern am Kopf", "Club-shaped, with fans on the head"), T("Sitzt auf Steinen in der Strömung – Kriebelmückenlarve", "Sits on stones in the current – black fly larva"), "R:aqother:simuliidae", "blacklarva"], [T("Fangmaske unter dem Kopf", "Extendable mask under the head"), T("Libellenlarve: Kleinlibelle schlank mit 3 Blattkiemen am Ende, Großlibelle gedrungen ohne Blattkiemen", "Dragonfly/damselfly nymph: damselfly slender with 3 leaf-like gills at the tip, dragonfly stocky without leaf gills"), "R:odonata", "odolarva"], [T("Seitlich abgeflachter Krebs", "Crustacean flattened from side to side"), T("Springt beim Herausnehmen", "Jumps when lifted out"), "R:crust:gammarus", "gammarus"], [T("Flach, 7 Beinpaare, grau", "Flat, 7 pairs of legs, gray"), T("Wasserassel", "Aquatic sowbug"), "R:crust:asellus", "asellus"], [T("6 Beine mit Ruderbeinen, kräftigen Zangen oder seitlichen Kiemenfäden", "6 legs, with oar-like swimming legs, strong pincers or gill filaments along the sides"), T("Wasserwanzen, Käferlarven, Schlammfliegenlarven", "Water bugs, beetle larvae, alderfly larvae"), "R:aqother", "bug"]]}
}};
const keyState = {mode: "adult", path: ["start"], labels: [], arts: []};
const keyArt = id => typeof KEYART === "function" ? KEYART(id) : "";
/* Foto zu jeder Antwort; die Zeichnung mit dem orangen Merkmal liegt klein darauf. Ohne passendes Foto (Kriebelmückenlarve) steht die Zeichnung allein */
const KEYPIC = {two: "sub_chironomus-plumosus", may2: "sub_cloeon-dipterum", four: "ins_dragonfly", beetle: "ins_melolontha", ant: "ins_camponotus", midge: "ins_chironomidae", crane: "sub_tipula-paludosa", bibio: "ins_bibio", blackfly: "ins_simuliidae", hover: "sub_syrphus-ribesii", mayfly: "sub_ephemera-vulgata", caddis: "sub_phryganea-grandis", stone: "ins_taeniopterygidae", dragon: "ins_odonata", moth: "sub_noctuidae", wasp: "ins_vespula", leafhop: "sub_cicadella-viridis", grass: "ins_grasshopper", maynymph: "sub_g-siphlonurus-armatus", stonenymph: "sub_perla-bipunctata-grandis", caddislarva: "ins_glossosoma", midgelarva: "ins_bloodworm", odolarva: "sub_g-pyrrhosoma-nymphula", gammarus: "ins_gammarus", asellus: "ins_asellus", bug: "sub_notonecta-glauca"};
const keyPic = k => KEYPIC[k] ? `<span class="kp"><img src="${photo(KEYPIC[k] + ".jpg")}" alt="" loading="lazy"><i>${keyArt(k)}</i></span>` : `<span class="kp art">${keyArt(k)}</span>`;
function findOrder(id) { let o; DATA.forEach(b => b.orders.forEach(x => { if (x.id === id) o = x; })); return o; }
function renderKey() {
  const last = keyState.path[keyState.path.length - 1];
  if (last.startsWith("R:")) return renderResult(last);
  const node = NODES[keyState.mode][last];
  $("#keyBox").innerHTML = `${keyCrumbs()}<h3>${esc(node.q)}</h3><p class="q-sub">${node.sub ? esc(node.sub) + " " : ""}${keyState.labels.length ? "" : `<span class="key-hint"><span aria-hidden="true">●</span> ${T("Orange zeigt das Merkmal, auf das du achten musst.", "Orange marks the feature to look for.")}</span>`}</p>
  <div class="opts">${node.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}">${keyPic(o[3])}<b>${esc(o[0])}</b><span>${esc(o[1])}</span></button>`).join("")}</div>`;
}
/* Weg bisher: jede Antwort antippen, um zu dieser Frage zurückzugehen */
const keyCrumbs = () => keyState.labels.length ? `<nav class="crumbs" aria-label="${T("Deine Antworten", "Your answers")}"><button type="button" data-cr="0">${T("Neu starten", "Start over")}</button>${keyState.labels.map((p, i) => `<button type="button" class="cr" data-cr="${i}" title="${T("Antwort ändern", "Change answer")}">${esc(p)}<span aria-hidden="true">✕</span></button>`).join("")}</nav>` : "";
function renderResult(code) {
  const [, oid, gid] = code.split(":"), o = findOrder(oid), g0 = gid && ALL.find(g => g.id === gid), gs = g0 ? [g0] : o.groups, a = keyState.arts[keyState.arts.length - 1], G = g0 || o;
  const pic = KEYPIC[a] && !g0 ? KEYPIC[a] + ".jpg" : g0 ? g0.img : o.photo, seen = new Set(), fl = window.fliesFor ? gs.flatMap(g => fliesFor(g)).filter(f => !seen.has(f.id) && seen.add(f.id)).slice(0, 6) : [];
  $("#keyBox").innerHTML = `${keyCrumbs()}<div class="kr"><div class="kr-p"><img src="${photo(pic)}" alt="${esc(G.de)}"><i>${keyArt(a)}</i></div>
  <div class="kr-t"><span class="stepn">${T("Ergebnis", "Result")}</span><h3>${esc(g0 ? g0.de : o.de)}</h3><p class="q-sub">${EN ? "" : esc(G.en) + " · "}<i>${esc(G.lat)}</i></p><p>${esc(g0 ? g0.info : o.blurb)}</p>
  ${g0 ? "" : `<ul class="lc-l">${o.id_features.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`}${g0 ? `<div class="nb-act"><button type="button" class="btn pri" data-open="${g0.id}">${T("Insekt ansehen", "View the insect")}</button></div>` : ""}</div></div>
  ${fl.length ? `<h4 class="kr-h">${T("Passende Fliegen", "Matching flies")}</h4><div class="fb">${fl.map(f => flyBtn(f.id)).join("")}</div>` : ""}
  ${g0 ? "" : `<h4 class="kr-h">${T("Welche Gruppe genau?", "Which group exactly?")}</h4><div class="lc-i">${gs.map(g => `<button type="button" data-open="${g.id}"><img src="${photo(g.img)}" alt="" loading="lazy"><span>${esc(g.de)}</span></button>`).join("")}</div>`}`;
}
/* Kleines Fliegenbild mit Name, öffnet das Binderezept (Bild und Rezept kommen aus dem Baukasten) */
const flyBtn = id => { const f = typeof FB !== "undefined" && FB.FLIES.find(x => x.id === id); return f && window.flySrc ? `<button type="button" class="fb-c" data-sheet="${id}"><img src="${flySrc(id + "_s.webp")}" alt="" loading="lazy" width="448" height="240"><span>${esc(f.name)}</span></button>` : ""; };
$("#keyBox").addEventListener("click", e => {
  const op = e.target.closest(".opt");
  if (op) { const node = NODES[keyState.mode][keyState.path[keyState.path.length - 1]]; const t = node.opts[+op.dataset.i]; keyState.path.push(t[2]); keyState.labels.push(t[0]); keyState.arts.push(t[3]); renderKey(); $("#keyMode").scrollIntoView({block: "start"}); return; }
  const c = e.target.closest("[data-cr]"); if (c) { const n = +c.dataset.cr; keyState.path.length = n + 1; keyState.labels.length = keyState.arts.length = n; renderKey(); return; }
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
addSrc("tip", [["Troutnut: Bestimmungsschlüssel für erwachsene Eintagsfliegen", "https://www.troutnut.com/taxonomic-key/110/Easy-Anglers-Key-to-Identify-Common-Adult-Mayflies"],
  ["first-nature.com (Artseiten)", "https://www.first-nature.com/insects/index-e.php"], ["Fishing Breaks Hatch Calendar 2025", "https://www.fishingbreaks.co.uk/pdf/Hatch%20Calendar%202025.pdf"],
  ["The Essential Fly", "https://www.theessentialfly.com/micro-midge-dry-flies.html"], ["Sunray", "https://sunrayflyfish.com/blogs/news"],
  ["Yorkshire Dales Flyfishing", "https://www.yorkshire-dales-flyfishing.com/dry_flies.htm"], [T("Wikipedia (Muddler Minnow, Dave’s Hopper)", "Wikipedia (Muddler Minnow, Dave’s Hopper)")]]);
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
/* Starter-Box: features.js (Karten aus den Binderezepten) */

/* ========== Start ========== */
const start = location.hash.slice(1);
showTab(start || "home");
/* Spätere Skripte (Insekten-Details, Wiki, Baukasten) zeichnen ihre Seiten neu: danach Menüleiste der Startseite erneut setzen */
addEventListener("DOMContentLoaded", () => clusterSeg(TAB_ALIAS[location.hash.slice(1)] ? location.hash.slice(1) : ""));
applyFilters();
