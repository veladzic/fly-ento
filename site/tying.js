"use strict";
/* Wiki (Fliegen): Fliegen binden. Lernseite mit Werkzeug, Haken, Faden, Materialkatalog und Techniken. Daten: tying-data.js */
(function tyingPage() {
  const host = $("#tab-tying");
  if (!host || typeof TYING === "undefined") return;
  const D = TYING, L = x => Array.isArray(x) ? T(x[0], x[1] ?? x[0]) : x;
  const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  /* Quellen: nicht im Text, sondern zugeklappt am Ende eines Abschnitts. Bücher ohne Link, Webseiten mit Link */
  let SRC = new Set();
  const cite = ks => { (ks || []).forEach(k => D.src[k] && SRC.add(k)); return ""; };
  const srcs = () => {
    const by = new Map();
    SRC.forEach(k => { const s = D.src[k], t = L(s.t); if (!by.has(t)) by.set(t, []); by.get(t).push(s); });
    const a = (s, t) => s.u ? `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(t)}</a>` : `<i>${esc(t)}</i>`;
    const out = [...by].map(([t, ss]) => ss.length === 1 ? a(ss[0], t) : `${esc(t)} ${ss.map((s, i) => a(s, String(i + 1))).join(", ")}`).join(" · ");
    SRC = new Set();
    return out ? `<details class="spy-src"><summary>${esc(T("Quellen", "Sources"))}</summary><p>${out}</p></details>` : "";
  };
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const p = x => `<p>${md(L(x))}</p>`;
  const h = (id, x) => `<h3 class="sub" id="ty-${id}">${esc(L(x))}</h3>`;
  const list = (tag, items) => `<${tag}>${items.map(x => `<li>${md(L(x))}</li>`).join("")}</${tag}>`;
  const table = (head, rows) => {
    const hd = head.map(L);
    return `<div class="cal-wrap"><table class="cmp stack spy-tbl"><thead><tr>${hd.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r =>
      `<tr>${r.map((c, i) => `<td data-label="${esc(hd[i])}">${md(L(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  };
  const wiki = (id, x) => `<button type="button" class="ty-wiki" data-wiki="${esc(id)}">${esc(L(x))} →</button>`;
  const fold1 = (title, body, chip) => `<details class="gl"><summary>${esc(title)}${chip ? `<span class="chip">${esc(chip)}</span>` : ""}</summary><div class="gl-b">${body}</div></details>`;

  /* ---------- Bausteine ---------- */
  const PART = D.parts, TYPE = D.types, CAT = D.cats;
  const tags = (ks, M) => (ks || []).map(k => `<span class="ty-tag">${esc(L(M[k]))}</span>`).join("");

  function toolCard(t) {
    cite(t.src);
    return fold1(L(t.n), `${p(t.d)}${t.look ? `<p><b>${esc(T("Worauf achten:", "What to look for:"))}</b> ${md(L(t.look))}</p>` : ""}`, t.must ? T("Grundausstattung", "Basic kit") : "");
  }
  function techCard(t) {
    cite(t.src);
    const b = (lab, x) => x ? `<p><b>${esc(lab)}</b> ${md(L(x))}</p>` : "";
    return fold1(L(t.n), `${t.d ? p(t.d) : ""}${t.steps ? list("ol", t.steps) : ""}${b(T("Darauf achten:", "Watch for:"), t.tip)}${b(T("Typischer Fehler:", "Typical mistake:"), t.err)}${t.wiki ? `<p>${wiki(t.wiki, ["Mehr im Wiki", "More in the wiki"])}</p>` : ""}`, t.lvl ? L(t.lvl) : "");
  }
  function matCard(m) {
    const ex = m.ex ? `<p><b>${esc(T("Beispiele:", "Examples:"))}</b> ${esc(L(m.ex))}</p>` : "";
    return `<details class="gl ty-mat"><summary><span>${esc(L(m.n))}${m.alt ? `<small> · ${esc(L(m.alt))}</small>` : ""}</span><span class="chip">${esc(L(CAT[m.cat]))}</span></summary><div class="gl-b">
      ${p(m.d)}
      <p class="ty-use"><b>${esc(T("Wofür:", "Used for:"))}</b> ${tags(m.parts, PART)}<span class="ty-sep"></span>${tags(m.types, TYPE)}</p>${ex}</div></details>`;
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
  const JUMP = [["start", ["Einstieg", "Getting started"]], ["tools", ["Werkzeug", "Tools"]], ["hooks", ["Haken", "Hooks"]], ["thread", ["Bindefaden", "Thread"]],
    ["mats", ["Materialien", "Materials"]], ["tech", ["Techniken", "Techniques"]], ["prop", ["Proportionen", "Proportions"]], ["desk", ["Arbeitsplatz", "Workspace"]]];

  const S = D.sec;
  host.innerHTML = `<div class="spey ty">
  <div class="page-head"><h2>${esc(T("Fliegen binden", "Fly tying"))}</h2>${p(S.intro)}</div>
  <nav class="ty-jump" aria-label="${esc(T("Abschnitte", "Sections"))}">${JUMP.map(([id, x]) => `<button type="button" class="chip-btn" data-jump="${id}">${esc(L(x))}</button>`).join("")}</nav>

  ${h("start", ["Einstieg: was du zuerst brauchst", "Getting started: what you need first"])}
  ${p(S.kit.intro)}${list("ul", S.kit.items)}${S.kit.first ? p(S.kit.first) : ""}${cite(S.kit.src)}${srcs()}

  ${h("tools", ["Werkzeug", "Tools"])}
  ${p(S.tools)}<div class="glossary">${D.tools.map(toolCard).join("")}</div>${srcs()}

  ${h("hooks", ["Haken", "Hooks"])}
  ${S.hooks.map(p).join("")}${S.hookTable ? table(S.hookTable.head, S.hookTable.rows) : ""}
  <p>${wiki("haken/anatomy", ["Haken-Anatomie im Wiki", "Hook anatomy in the wiki"])} ${wiki("haken/sizes", ["Größensystem im Wiki", "Size system in the wiki"])}</p>${cite(S.hookSrc)}${srcs()}

  ${h("thread", ["Bindefaden", "Thread"])}
  ${S.thread.map(p).join("")}${table(S.threadSize.head, S.threadSize.rows)}${table(S.threadKind.head, S.threadKind.rows)}${cite(S.threadSrc)}${srcs()}

  ${h("mats", ["Materialien und wofür sie taugen", "Materials and what they are for"])}
  ${p(S.mats)}
  <div class="filterbar">
    <div class="fb-row"><label class="sr" for="tyQ">${esc(T("Material suchen", "Search materials"))}</label><input type="search" id="tyQ" placeholder="${esc(T("Material, Fliegenteil oder Muster suchen …", "Search material, fly part or pattern …"))}"></div>
    <div class="fb-row pillrow" id="tyCats"><button type="button" class="chip-btn on" data-c="">${esc(T("Alle", "All"))}</button>${Object.keys(CAT).map(k => `<button type="button" class="chip-btn" data-c="${k}">${esc(L(CAT[k]))}</button>`).join("")}</div>
    <div class="fb-row ty-sels"><label><span>${esc(T("Teil der Fliege", "Fly part"))}</span><select id="tyPart">${opt(PART, T("alle Teile", "all parts"))}</select></label>
      <label><span>${esc(T("Fliegentyp", "Fly type"))}</span><select id="tyType">${opt(TYPE, T("alle Typen", "all types"))}</select></label></div>
  </div>
  <p class="hint" id="tyCount"></p><div class="glossary" id="tyMats"></div>${D.mats.forEach(m => cite(m.src)) ?? ""}${srcs()}

  ${h("tech", ["Grundtechniken", "Basic techniques"])}
  ${p(S.tech)}<div class="glossary">${D.tech.map(techCard).join("")}</div>${srcs()}

  ${h("prop", ["Proportionen", "Proportions"])}
  ${p(S.prop.intro)}${table(S.prop.head, S.prop.rows)}<p>${wiki("anatomie/proportions", ["Proportionen im Wiki", "Proportions in the wiki"])} ${wiki("anatomie/types", ["Aufbau nach Fliegentyp", "Build by fly type"])}</p>${cite(S.prop.src)}${srcs()}

  ${h("desk", ["Arbeitsplatz und Pflege", "Workspace and care"])}
  ${list("ul", S.desk.items)}${cite(S.desk.src)}${srcs()}
  </div>`;

  host.addEventListener("click", e => {
    const j = e.target.closest("[data-jump]"), w = e.target.closest("[data-wiki]"), c = e.target.closest("#tyCats [data-c]");
    if (j) $("#ty-" + j.dataset.jump)?.scrollIntoView({block: "start", behavior: "smooth"});
    if (w && window.openWiki) openWiki(w.dataset.wiki);
    if (c) { F.cat = c.dataset.c; drawMats(); }
  });
  $("#tyQ").addEventListener("input", e => { F.q = e.target.value; drawMats(); });
  $("#tyPart").addEventListener("change", e => { F.part = e.target.value; drawMats(); });
  $("#tyType").addEventListener("change", e => { F.type = e.target.value; drawMats(); });
  drawMats();
})();
