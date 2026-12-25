"use strict";
/* Wiki (Fliegen): Fliegen binden. Lernseite mit Werkzeug, Haken, Faden, Materialkatalog und Techniken. Daten: tying-data.js */
(function tyingPage() {
  const host = $("#tab-tying");
  if (!host || typeof TYING === "undefined") return;
  const D = TYING, L = x => Array.isArray(x) ? T(x[0], x[1] ?? x[0]) : x;
  const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  /* Quellen: nicht im Text, sondern im Quellen-Verzeichnis (Ressourcen). Bücher ohne Link, Webseiten mit Link */
  let SRC = new Set();
  const cite = ks => { (ks || []).forEach(k => D.src[k] && SRC.add(k)); return ""; };
  const srcs = () => {
    addSrc("tying", [...SRC].map(k => { const x = D.src[k]; return [L(x.t), x.u]; }));
    SRC = new Set(); return "";
  };
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const p = x => `<p>${md(L(x))}</p>`;
  const h = (id, x) => `<h3 class="sub" id="ty-${id}">${esc(L(x))}</h3>`;
  const list = (tag, items) => `<${tag}>${items.map(x => `<li>${md(L(x))}</li>`).join("")}</${tag}>`;
  const table = (head, rows) => {
    const hd = head.map(L);
    return `<div class="cal-wrap"><table class="cmp stack spy-tbl"><thead><tr>${hd.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r =>
      `<tr>${r.map((c, i) => `<td data-label="${esc(hd[i])}"><span>${md(L(c))}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  };
  const wiki = (id, x) => `<button type="button" class="ty-wiki" data-wiki="${esc(id)}">${esc(L(x))} →</button>`;
  const ART = id => id && typeof TYART === "function" ? TYART(id) : "";
  /* Beispielmuster bei den Materialien: bekannte Muster führen in den Muster-Atlas */
  let PN = null;
  const pkey = x => fold(x).replace(/[-–]/g, " ").replace(/\s+/g, " ").trim();
  const patNames = () => { const fb = typeof FB !== "undefined" && FB.FLIES; if (PN && (PN.fb || !fb)) return PN.m;
    const m = new Map(), add = n => { if (n) m.set(pkey(n), n); };
    if (typeof ALL !== "undefined") ALL.forEach(g => (g.flies || []).forEach(add)); if (fb) FB.FLIES.forEach(f => add(f.name));
    PN = {m, fb: !!fb}; return m; };
  const exLinks = str => str.split(/,\s*/).map(x => { const k = pkey(x), m = patNames(); let hit = m.get(k);
    if (!hit) for (const [pk, v] of m) if (k.startsWith(pk + " ")) { hit = v; break; }
    return hit && inAtlas(hit) ? `<button type="button" class="linkbtn" data-atfind="${esc(hit)}">${esc(x)}</button>` : esc(x); }).join(", ");
  const fold1 = (title, body, chip, art) => `<details class="gl${art ? " ty-has-art" : ""}" data-t="${esc(title)}"><summary>${art ? `<span class="ty-thumb">${art}</span>` : ""}<span class="ty-st">${esc(title)}</span>${chip ? `<span class="chip">${esc(chip)}</span>` : ""}</summary><div class="gl-b">${art ? `<div class="ty-pic">${art}</div>` : ""}${body}</div></details>`;
  const big = (fn, x) => typeof TYART === "function" && TYART[fn] ? `<figure class="ty-fig">${TYART[fn]()}<figcaption>${esc(L(x))}</figcaption></figure>` : "";

  /* ---------- Bausteine ---------- */
  const PART = D.parts, TYPE = D.types, CAT = D.cats;
  const tags = (ks, M) => (ks || []).map(k => `<span class="ty-tag">${esc(L(M[k]))}</span>`).join("");

  /* Commons-Foto mit sichtbarer Angabe von Urheber und Lizenz */
  const PH = D.photos || {};
  const pic = k => { const x = PH[k]; if (!x) return ""; const cap = L(x.c);
    const lic = x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.l)}</a>` : esc(x.l === "Public Domain" ? T("gemeinfrei", "public domain") : x.l);
    /* Fulling Mill: Produktfoto mit Genehmigung, Link auf die Produktseite; freigestellte Fotos ganz zeigen statt beschneiden */
    if (x.fm) return `<figure class="ty-photo fm"><img loading="lazy" src="${photo("ty_" + k + ".jpg")}" alt="${esc(cap)}"><figcaption>${esc(cap)}<span>${esc(T("Foto: ", "Photo: "))}<a href="${esc("https://www.fullingmill.co.uk/" + x.fm)}" target="_blank" rel="noopener">Fulling Mill</a></span></figcaption></figure>`;
    return `<figure class="ty-photo"><img loading="lazy" src="${photo("ty_" + k + ".jpg")}" alt="${esc(cap)}"><figcaption>${esc(cap)}<span>${esc(T("Foto: ", "Photo: "))}<a href="${esc("https://commons.wikimedia.org/wiki/" + encodeURI(x.t.replace(/ /g, "_")))}" target="_blank" rel="noopener">${esc(x.a)}</a>, ${lic}, Wikimedia Commons</span></figcaption></figure>`; };
  function toolCard(t) {
    cite(t.src);
    return fold1(L(t.n), `${p(t.d)}${pic(t.pic)}${t.look ? `<p><b>${esc(T("Worauf achten:", "What to look for:"))}</b> ${md(L(t.look))}</p>` : ""}`, t.must ? T("Grundausstattung", "Basic kit") : "", ART(t.art));
  }
  function techCard(t) {
    cite(t.src);
    const b = (lab, x) => x ? `<p><b>${esc(lab)}</b> ${md(L(x))}</p>` : "";
    return fold1(L(t.n), `${t.d ? p(t.d) : ""}${t.steps ? list("ol", t.steps) : ""}${b(T("Darauf achten:", "Watch for:"), t.tip)}${b(T("Typischer Fehler:", "Typical mistake:"), t.err)}${t.wiki ? `<p>${wiki(t.wiki, ["Mehr dazu weiter unten", "More on this below"])}</p>` : ""}`, t.lvl ? L(t.lvl) : "", ART(t.art));
  }
  function matCard(m) {
    const ex = m.ex ? `<p><b>${esc(T("Beispiele:", "Examples:"))}</b> ${exLinks(L(m.ex))}</p>` : "";
    return `<details class="gl ty-mat" id="tym-${D.mats.indexOf(m)}"><summary><span>${esc(L(m.n))}${m.alt ? `<small> · ${esc(L(m.alt))}</small>` : ""}</span><span class="chip">${esc(L(CAT[m.cat]))}</span></summary><div class="gl-b">
      ${p(m.d)}
      <p class="ty-use"><b>${esc(T("Wofür:", "Used for:"))}</b> ${tags(m.parts, PART)}<span class="ty-sep"></span>${tags(m.types, TYPE)}</p>${ex}${pic(m.pic)}</div></details>`;
  }

  /* ---------- Materialkatalog mit Filtern ---------- */
  const F = {q: "", cat: "", part: "", type: ""};
  function drawMats() {
    const q = fold(F.q.trim());
    const all = D.mats.filter(m => (!F.cat || m.cat === F.cat) && (!F.part || (m.parts || []).includes(F.part)) && (!F.type || (m.types || []).includes(F.type)) &&
      (!q || fold([L(m.n), L(m.alt || ""), L(m.d), L(m.ex || ""), ...(m.parts || []).map(k => L(PART[k])), ...(m.types || []).map(k => L(TYPE[k]))].join(" ")).includes(q)));
    $("#tyCount").textContent = T(`${all.length} von ${D.mats.length} Materialien`, `${all.length} of ${D.mats.length} materials`);
    $("#tyMats").innerHTML = all.map(matCard).join("") || `<p class="empty">${esc(T("Kein Material passt zu diesen Filtern.", "No material matches these filters."))}</p>`;
    $$("#tyCats [data-c]").forEach(b => b.classList.toggle("on", b.dataset.c === F.cat));
  }
  const opt = (M, none) => `<option value="">${esc(none)}</option>` + Object.keys(M).map(k => `<option value="${k}">${esc(L(M[k]))}</option>`).join("");

  /* ---------- Seite ---------- */

  const S = D.sec;
  host.innerHTML = `<div class="spey ty">
  <div class="page-head"><h2>${esc(T("Fliegen binden", "Fly tying"))}</h2>${p(S.intro)}</div>

  ${h("start", ["Einstieg: was du zuerst brauchst", "Getting started: what you need first"])}
  ${p(S.kit.intro)}${list("ul", S.kit.items)}${S.kit.first ? p(S.kit.first) : ""}${cite(S.kit.src)}${srcs()}

  ${h("tools", ["Werkzeug", "Tools"])}
  ${p(S.tools)}${pic("tools")}<div class="glossary" id="tyTools">${D.tools.map(toolCard).join("")}</div>${srcs()}

  ${h("hooks", ["Haken", "Hooks"])}
  ${big("anatomy", ["Teile eines Hakens. Die Öffnung (Gap) ist der Abstand zwischen Schenkel und Spitze.", "Parts of a hook. The gap is the distance between shank and point."])}${S.hooks.map(p).join("")}${S.hookTable ? table(S.hookTable.head, S.hookTable.rows) : ""}
  ${window.wikiFolds ? wikiFolds(["haken/anatomy", "haken/sizes"]) : ""}${cite(S.hookSrc)}${srcs()}

  ${h("thread", ["Bindefaden", "Thread"])}
  ${S.thread.map(p).join("")}${table(S.threadSize.head, S.threadSize.rows)}${table(S.threadKind.head, S.threadKind.rows)}${window.wikiFolds ? wikiFolds(["material/thread"]) : ""}${cite(S.threadSrc)}${srcs()}

  ${h("mats", ["Materialien und wofür sie taugen", "Materials and what they are for"])}
  ${p(S.mats)}${pic("materials")}${window.wikiFolds ? wikiFolds(["material/hackle", "material/dubbing", "material/hair", "material/flash"]) : ""}
  <div class="filterbar">
    <div class="fb-row"><label class="sr" for="tyQ">${esc(T("Material suchen", "Search materials"))}</label><input type="search" id="tyQ" placeholder="${esc(T("Material, Fliegenteil oder Muster suchen …", "Search material, fly part or pattern …"))}"></div>
    <div class="fb-row pillrow" id="tyCats"><button type="button" class="chip-btn on" data-c="">${esc(T("Alle", "All"))}</button>${Object.keys(CAT).map(k => `<button type="button" class="chip-btn" data-c="${k}">${esc(L(CAT[k]))}</button>`).join("")}</div>
    <select id="tyPart" aria-label="${esc(T("Teil der Fliege", "Fly part"))}">${opt(PART, T("alle Teile", "all parts"))}</select><select id="tyType" aria-label="${esc(T("Fliegentyp", "Fly type"))}">${opt(TYPE, T("alle Typen", "all types"))}</select>
  </div>
  <p class="hint" id="tyCount"></p><div class="glossary" id="tyMats"></div>${D.mats.forEach(m => cite(m.src)) ?? ""}${srcs()}

  ${h("tech", ["Grundtechniken", "Basic techniques"])}
  ${p(S.tech)}<div class="glossary" id="tyTech">${D.tech.map(techCard).join("")}</div>${window.wikiFolds ? wikiFolds(["technik/thread", "technik/dubbing", "technik/finishing", "technik/hair"]) : ""}${srcs()}

  ${h("prop", ["Proportionen", "Proportions"])}
  ${p(S.prop.intro)}${big("proportions", ["Trockenfliege: Schwanz und Flügel etwa eine Schenkellänge, Hechelfasern 1,5- bis 2-mal die Öffnung.", "Dry fly: tail and wing about one shank length, hackle fibres 1.5 to 2 times the gap."])}${table(S.prop.head, S.prop.rows)}${window.wikiFolds ? wikiFolds(["anatomie/parts", "anatomie/proportions", "anatomie/types"]) : ""}${cite(S.prop.src)}${srcs()}

  ${h("desk", ["Arbeitsplatz und Pflege", "Workspace and care"])}
  ${list("ul", S.desk.items)}${pic("bench")}${cite(S.desk.src)}${srcs()}
  </div>`;

  foldSections(host.firstElementChild);

  document.addEventListener("DOMContentLoaded", () => { PN = null; drawMats(); });
  host.addEventListener("click", e => {
    const w = e.target.closest("[data-wiki]"), c = e.target.closest("#tyCats [data-c]");
    if (w && window.openWiki) openWiki(w.dataset.wiki);
    if (c) { F.cat = c.dataset.c; drawMats(); }
  });
  $("#tyQ").addEventListener("input", e => { F.q = e.target.value; drawMats(); });
  /* Seitensuche: Materialien aus den Daten, nicht aus der gefilterten Liste; ein Treffer setzt alle Filter zurück und öffnet das Material */
  (window.SX_LISTS = window.SX_LISTS || []).push({tab: "tying", skip: "#tyMats", kind: "mat", items: () => D.mats.map((m, i) => ({t: L(m.n), sub: m.alt ? L(m.alt) : "", text: L(m.d),
    show: () => { F.q = F.cat = F.part = F.type = ""; $("#tyQ").value = $("#tyPart").value = $("#tyType").value = ""; drawMats(); return $("#tym-" + i) || $("#tyMats"); }}))});
  $("#tyPart").addEventListener("change", e => { F.part = e.target.value; drawMats(); });
  $("#tyType").addEventListener("change", e => { F.type = e.target.value; drawMats(); });
  drawMats();
  sideMenu({search: $("#tyQ"), groups: [[T("Material", "Material"), $("#tyCats")], [T("Teil der Fliege", "Fly part"), $("#tyPart")], [T("Fliegentyp", "Fly type"), $("#tyType")]], count: $("#tyCount"), main: [$("#tyMats")], old: host.querySelector(".filterbar")});
  /* ☰ Inhalt: Abschnitte, darunter Werkzeuge, Materialarten und Techniken */
  const cards = sel => $$(sel + " > details").map(d => ({t: d.dataset.t, el: d}));
  pageMenu(host, () => headsOf(host).map(s => ({...s,
    sub: s.el.id === "ty-tools" ? cards("#tyTools") : s.el.id === "ty-tech" ? cards("#tyTech") :
      s.el.id === "ty-mats" ? Object.keys(CAT).map(k => ({t: L(CAT[k]), go: () => { F.cat = k; drawMats(); }, el: $("#tyMats")})) : []})));
})();
