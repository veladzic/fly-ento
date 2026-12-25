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
  /* gerechnete Bilder (build/bind_bilder.html): bw_ = Werkzeug, bt_ = Technik, bf_ = beschriftete Figur */
  const IMG = f => `<img loading="lazy" alt="" src="${flySrc(f + ".webp")}">`;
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
  const fold1 = (title, body, chip, art) => `<details class="gl${art ? " ty-has-art" : ""}" data-t="${esc(title)}"><summary>${art ? `<span class="ty-thumb">${art}</span>` : ""}<span class="ty-st">${esc(title)}</span>${chip ? `<span class="chip">${esc(chip)}</span>` : ""}</summary><div class="gl-b">${body}</div></details>`;
  /* Figur mit Beschriftung: Linien und Namen liegen als SVG über dem Bild */
  const tx = (x, y, s, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}">${esc(s)}</text>`, dim = (x1, y1, x2, y2) => { const v = Math.abs(x1 - x2) < 1, a = v ? 11 : 0, b = v ? 0 : 11; return `<path d="M${x1} ${y1}L${x2} ${y2}M${x1 - a} ${y1 - b}L${x1 + a} ${y1 + b}M${x2 - a} ${y2 - b}L${x2 + a} ${y2 + b}"/>`; };
  const FIG = {
    anatomy: {h: 560, s: () => dim(325, 148, 706, 148) + dim(440, 212, 440, 376) + `<path class="t" d="M735 214L790 262M150 318L182 322M396 384L440 432M318 372L288 470"/>` + tx(515, 128, T("Schenkel", "Shank")) + tx(812, 296, T("Öhr", "Eye")) + tx(138, 330, T("Bogen", "Bend"), "end") + tx(458, 308, T("Öffnung (Gap)", "Gap"), "start") + tx(452, 458, T("Spitze", "Point"), "start") + tx(280, 506, T("Widerhaken", "Barb"))},
    prop: {h: 640, s: () => dim(184, 262, 447, 262) + dim(447, 300, 740, 300) + dim(838, 51, 838, 343) + dim(838, 352, 838, 601) + dim(530, 352, 530, 478) + tx(315, 244, T("Schwanz", "Tail")) + tx(545, 284, T("Schenkel", "Shank")) + tx(856, 186, T("Flügel", "Wing"), "start") + tx(856, 470, T("Hechel", "Hackle"), "start") + tx(856, 506, T("1,5–2 ×", "1.5–2 ×"), "start") + tx(856, 542, T("Gap", "gap"), "start") + tx(516, 428, "Gap", "end")}
  };
  const big = (k, x) => `<figure class="ty-fig"><div class="ty-3d">${IMG("bf_" + k)}<svg viewBox="0 0 1000 ${FIG[k].h}" role="img" aria-label="${esc(L(x))}">${FIG[k].s()}</svg></div><figcaption>${esc(L(x))}</figcaption></figure>`;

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
    return fold1(L(t.n), `${t.pic ? "" : `<div class="ty-pic">${IMG("bw_" + t.art)}</div>`}${p(t.d)}${pic(t.pic)}${t.look ? `<p><b>${esc(T("Worauf achten:", "What to look for:"))}</b> ${md(L(t.look))}</p>` : ""}`, t.must ? T("Grundausstattung", "Basic kit") : "", IMG("bw_" + t.art));
  }
  /* ---------- Grundtechniken: Animation am Bindestock (tie3d.js), daneben die Schritte ---------- */
  const TK = D.tech, tkPic = k => flySrc("bt_" + k + ".webp");
  /* Bilder dieser Seite für „Offline speichern“ (neu.js) */
  window.tyPics = TK.map(t => "bt_" + t.k).concat(D.tools.map(t => "bw_" + t.art), ["bf_anatomy", "bf_prop"]).map(f => flySrc(f + ".webp"));
  function bench() {
    TK.forEach(t => cite(t.src)); const I = CASTKIT.ICO, ib = (act, i, t, x = "") => `<button type="button" class="cs-ib" data-tb="${act}" title="${esc(t)}" aria-label="${esc(t)}"${x}>${i}</button>`;
    return `<div class="cs-page tb" id="tyBench"><div class="cs-left"><div class="spy-w cs">
      <div class="cs-nav"><button type="button" data-tb="tech" data-d="-1" aria-label="${esc(T("Vorherige Technik", "Previous technique"))}">‹</button><select id="tyTk" aria-label="${esc(T("Technik wählen", "Choose a technique"))}">${TK.map((t, i) => `<option value="${i}">${esc(L(t.n))}</option>`).join("")}</select><button type="button" data-tb="tech" data-d="1" aria-label="${esc(T("Nächste Technik", "Next technique"))}">›</button></div>
      <div class="cs-stage tb-st"><img alt="" id="tyPos"><div class="cs-box"></div>
        <div class="cs-views" role="group" aria-label="${esc(T("Bindehand", "Tying hand"))}" hidden>${[[0, T("Rechtshand", "Right hand")], [1, T("Linkshand", "Left hand")]].map(([v, x]) => `<button type="button" data-tb="hand" data-v="${v}" aria-pressed="${!v}">${esc(x)}</button>`).join("")}</div>
        <button type="button" class="cs-re" data-tb="home" hidden>${esc(T("Zurücksetzen", "Reset"))}</button></div>
      <div class="cs-bar">${ib("play", I.play, T("Abspielen", "Play"), " data-ico")}<div class="cs-time"><div class="cs-ticks" aria-hidden="true"></div><input type="range" class="spy-range" min="0" max="1" step="0.001" value="0" aria-label="${esc(T("Zeitleiste", "Timeline"))}"></div>
        <select class="cs-sp" aria-label="${esc(T("Tempo", "Speed"))}"><option value="0.5">${T("0,5", "0.5")}×</option><option value="1" selected>1×</option><option value="2">2×</option></select></div>
      <div class="cs-step">${ib("prev", I.prev, T("Schritt zurück", "Step back"))}<p><b></b> <span></span></p>${ib("next", I.next, T("Schritt vor", "Step forward"))}</div>
    </div></div><div class="cs-card tb-card" aria-live="polite"></div></div>
    <div class="tb-all" id="tyTech">${TK.map((t, i) => `<button type="button" data-tk="${i}"><img loading="lazy" alt="" src="${tkPic(t.k)}"><span>${esc(L(t.n))}</span></button>`).join("")}</div>`;
  }
  let pickTech = () => {};
  function startBench() {
    const R = $("#tyBench"), q = s => R.querySelector(s), box = q(".cs-box"), stage = q(".tb-st"), sel = $("#tyTk"), rng = q(".spy-range"), I = CASTKIT.ICO, V_ = (document.querySelector('script[src*="tying.js"]')?.src.match(/v=(\d+)/) || [])[1] || "0"; let n = 0, k = 0, V = null, job = null, flat = false, seen = false, on = false;
    const row = (lab, x, c = "") => x ? `<p class="cs-row${c}"><b>${esc(lab)}</b>${md(L(x))}</p>` : "", steps = () => TK[n].steps, nA = () => Math.min(steps().length, window.TIE3D ? TIE3D.steps(TK[n].k) : 99);
    const paint = () => { const s = steps(); q(".cs-step b").textContent = `${k + 1}/${s.length}`; q(".cs-step span").innerHTML = md(L(s[k])); q(".tb-card").querySelectorAll("ol>li").forEach((li, i) => { li.classList.toggle("on", i === k); i === k ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); }); };
    const playIco = v => { on = v; const b = q('[data-tb="play"]'), t = v ? T("Pause", "Pause") : T("Abspielen", "Play"); b.innerHTML = v ? I.pause : I.play; b.title = t; b.setAttribute("aria-label", t); };
    const ticks = () => { const D_ = window.TIE3D ? TIE3D.marks(TK[n].k) : []; q(".cs-ticks").innerHTML = D_.map(v => `<i style="--p:${v.toFixed(4)}"></i>`).join(""); };
    const aria = () => T("Animation am Bindestock: ", "Animation at the vise: ") + L(TK[n].n);
    const noGL = () => { flat = true; V = null; stage.classList.remove("load"); stage.classList.add("still"); q(".cs-bar").hidden = true; q(".cs-views").hidden = q(".cs-re").hidden = true; };
    const load = () => job || (job = loadThree(V_).then(() => typeof FlyModel === "undefined" ? loadScript("fly-model.js?v=" + V_) : 0).then(() => window.FlyRender ? 0 : loadScript("fly-render.js?v=" + V_)).then(() => { if (!FlyRender.supported()) throw new Error("WebGL 2 fehlt"); return window.TIE3D ? 0 : loadScript("tie3d.js?v=" + V_); }).catch(e => { job = null; throw e; }));
    function start() {
      if (V || flat || stage.classList.contains("load")) return; stage.classList.add("load");
      load().then(() => { V = TIE3D.view(box, {onstep: s => { k = Math.min(s, steps().length - 1); paint(); }, ontime: u => { if (document.activeElement !== rng || on) rng.value = u; rng.style.setProperty("--p", u); }, onturn: v => { q(".cs-re").hidden = !v; }, onplay: playIco, onfail: noGL, onready: () => stage.classList.remove("load")}); q(".cs-views").hidden = false; V.speed(+q(".cs-sp").value); V.show(TK[n].k, aria()); ticks(); }).catch(noGL);
    }
    function show(i) {
      n = (i + TK.length) % TK.length; k = 0; const t = TK[n]; sel.value = n; $("#tyPos").src = tkPic(t.k);
      q(".tb-card").innerHTML = `<h3 class="sub">${esc(L(t.n))}</h3>${t.d ? p(t.d) : ""}<ol>${t.steps.map((s, j) => `<li data-ts="${j}">${md(L(s))}</li>`).join("")}</ol>${row(T("Darauf achten", "Watch for"), t.tip)}${row(T("Typischer Fehler", "Typical mistake"), t.err, " err")}${t.wiki ? `<p class="tb-more">${wiki(t.wiki, ["Mehr dazu", "More on this"])}</p>` : ""}`;
      $$("#tyTech [data-tk]").forEach((b, j) => b.setAttribute("aria-pressed", j === n)); paint(); if (V) { V.show(t.k, aria()); ticks(); }
    }
    /* Schritt zeigen: abspielen und am Ende anhalten; Schritt ohne eigenes Bild (Verweis auf die nächste Technik) wechselt dorthin */
    const go = j => { if (j < 0) return; if (j >= nA()) { if (j < steps().length) show(n + 1); return; } if (V) V.go(j); else { k = j; paint(); } };
    pickTech = (i, jump) => { show(i); if (jump) { const y = q(".cs-nav").getBoundingClientRect().top - navBottom() - 70; if (y < 0 || y > innerHeight * .5) scrollTo({top: scrollY + y, behavior: "smooth"}); } };
    R.addEventListener("click", e => { const b = e.target.closest("[data-tb]"), li = e.target.closest("[data-ts]"); if (li) { go(+li.dataset.ts); return; } if (!b) return; const a = b.dataset.tb;
      if (a === "tech") show(n + +b.dataset.d); else if (a === "prev") go(Math.max(0, k - 1)); else if (a === "next") go(k + 1 < steps().length ? k + 1 : k); else if (!V) return; else if (a === "play") V.play(!on); else if (a === "home") V.reset(); else if (a === "hand") { V.left(b.dataset.v === "1"); R.querySelectorAll('[data-tb="hand"]').forEach(x => x.setAttribute("aria-pressed", x === b)); } });
    $("#tyTech").addEventListener("click", e => { const b = e.target.closest("[data-tk]"); if (b) pickTech(+b.dataset.tk, true); });
    sel.addEventListener("change", () => show(+sel.value)); rng.addEventListener("input", () => V && V.seek(+rng.value)); q(".cs-sp").addEventListener("change", e => V && V.speed(+e.target.value));
    /* erst laden, wenn der Bindestock zu sehen ist */
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) start(); }, {rootMargin: "60px"}).observe(stage); show(0);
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
  ${p(S.tech)}${bench()}${window.wikiFolds ? wikiFolds(["technik/thread", "technik/dubbing", "technik/finishing", "technik/hair"]) : ""}${srcs()}

  ${h("prop", ["Proportionen", "Proportions"])}
  ${p(S.prop.intro)}${big("prop", ["Trockenfliege: Schwanz und Flügel etwa eine Schenkellänge, Hechelfasern 1,5- bis 2-mal die Öffnung.", "Dry fly: tail and wing about one shank length, hackle fibres 1.5 to 2 times the gap."])}${table(S.prop.head, S.prop.rows)}${window.wikiFolds ? wikiFolds(["anatomie/parts", "anatomie/proportions", "anatomie/types"]) : ""}${cite(S.prop.src)}${srcs()}

  ${h("desk", ["Arbeitsplatz und Pflege", "Workspace and care"])}
  ${list("ul", S.desk.items)}${pic("bench")}${cite(S.desk.src)}${srcs()}
  </div>`;

  foldSections(host.firstElementChild, [0, 5]);
  startBench();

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
  SX_LISTS.push({tab: "tying", skip: "#tyBench", kind: "tech", items: () => TK.map((t, i) => ({t: L(t.n), sub: "", text: [t.d, ...t.steps, t.tip, t.err].filter(Boolean).map(L).join(" ").replace(/\*\*/g, ""), show: () => { pickTech(i); return $("#tyBench"); }}))});
  $("#tyPart").addEventListener("change", e => { F.part = e.target.value; drawMats(); });
  $("#tyType").addEventListener("change", e => { F.type = e.target.value; drawMats(); });
  drawMats();
  sideMenu({search: $("#tyQ"), groups: [[T("Material", "Material"), $("#tyCats")], [T("Teil der Fliege", "Fly part"), $("#tyPart")], [T("Fliegentyp", "Fly type"), $("#tyType")]], count: $("#tyCount"), main: [$("#tyMats")], old: host.querySelector(".filterbar")});
  /* ☰ Inhalt: Abschnitte, darunter Werkzeuge, Materialarten und Techniken */
  const cards = sel => $$(sel + " > details").map(d => ({t: d.dataset.t, el: d}));
  pageMenu(host, () => headsOf(host).map(s => ({...s,
    sub: s.el.id === "ty-tools" ? cards("#tyTools") : s.el.id === "ty-tech" ? TK.map((t, i) => ({t: L(t.n), go: () => pickTech(i), el: $("#tyBench")})) :
      s.el.id === "ty-mats" ? Object.keys(CAT).map(k => ({t: L(CAT[k]), go: () => { F.cat = k; drawMats(); }, el: $("#tyMats")})) : []})));
})();
