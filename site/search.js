"use strict";
/* Suche über die ganze Seite: Insekten, Fliegenmuster, Wiki-Artikel, Knoten, Bindematerial, Würfe und alle Überschriften
   und aufklappbaren Einträge der Seiten. Der Index entsteht beim ersten Öffnen aus den Daten und dem fertigen Seiteninhalt.
   Öffnen: Lupe oben, Taste "/" oder Strg+K. */
(function siteSearch() {
  const fold = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
  /* Text mit Leerzeichen zwischen den Elementen, sonst kleben Listenpunkte aneinander */
  const txt = el => { if (!el) return ""; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), a = []; let n; while ((n = w.nextNode())) if (!n.parentElement.closest("svg,.chip,.spy-badge,.gr-more,.sx-skip")) a.push(n.nodeValue); return a.join(" ").replace(/\s+/g, " ").replace(/ ([,.;:)])/g, "$1").replace(/\( /g, "(").trim(); };
  const LBL = T("Suche", "Search");
  const MAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';

  /* ---------- Oberfläche ---------- */
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "sx-btn"; btn.setAttribute("aria-label", LBL);
  btn.innerHTML = `${MAG}<span>${esc(LBL)}</span><kbd>/</kbd>`;
  ($(".top-in > .cfg") || $(".top-in .lang")).before(btn);
  const box = document.createElement("div");
  box.className = "sx"; box.hidden = true;
  box.innerHTML = `<div class="sx-box" role="dialog" aria-modal="true" aria-label="${esc(LBL)}">
    <div class="sx-in">${MAG}<input type="search" id="sxQ" autocomplete="off" spellcheck="false" placeholder="${esc(T("Insekt, Muster, Wurf, Knoten, Material, Begriff …", "Insect, pattern, cast, knot, material, term …"))}" aria-controls="sxRes"><button type="button" class="sx-x">${esc(T("Schließen", "Close"))}</button></div>
    <p class="sx-info" id="sxInfo"></p><ul class="sx-res" id="sxRes" role="listbox" aria-label="${esc(T("Treffer", "Results"))}"></ul></div>`;
  document.body.append(box);
  const inp = $("#sxQ"), res = $("#sxRes"), info = $("#sxInfo");

  /* ---------- Index ---------- */
  let IDX = null;
  const add = (kind, t, sub, text, act) => IDX.push({kind, t, sub, text, ft: fold(t), fx: fold(t + " " + (sub || "") + " " + (text || "")), act});
  const pageName = sec => txt(sec.querySelector(".page-head h2")) || PAGE_NAME[sec.id.slice(4)] || sec.id.slice(4);
  /* Ziel anzeigen: Tab wechseln, Klappen öffnen, gewählten Wurf setzen, hinscrollen, kurz markieren */
  function reveal(tab, el, before) {
    showTab(tab);
    if (before) before();
    const t = typeof el === "function" ? el() : el; if (!t) { scrollTo(0, 0); return; }
    const rp = t.closest(".rp"); if (rp && window.rodPart) rodPart(rp.dataset.p); /* Teil der Ruten-Seite, in dem der Treffer steht */
    for (let d = t.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    const go = () => { const y = t.getBoundingClientRect().top - (typeof navBottom === "function" ? navBottom() : 0) - 70; if (Math.abs(y) > 3) scrollTo(0, scrollY + y); };
    go(); setTimeout(go, 250); setTimeout(go, 700);
    t.classList.remove("sx-hit"); void t.offsetWidth; t.classList.add("sx-hit"); setTimeout(() => t.classList.remove("sx-hit"), 2200);
  }
  /* Wurfseiten zeigen nur den gewählten Wurf; Wurf vorher auswählen */
  const pickCast = (sec, id) => () => { const sel = sec.querySelector("[data-pick]"), o = sel && sel.querySelector(`option[data-id="${id}"]`);
    if (o && sel.value !== o.value) { sel.value = o.value; sel.dispatchEvent(new Event("change")); } };
  /* Klick auf einen unsichtbaren Knopf nutzt die vorhandenen Sprung-Mechanismen der Seiten (Wiki-Artikel, Knoten) */
  const fakeClick = (parent, attr, val) => { const b = document.createElement("button"); b.type = "button"; b.hidden = true; b.setAttribute(attr, val); parent.append(b); b.click(); b.remove(); };

  /* Einträge von anderer Stelle öffnen (Quiz): aus den Listen der Seiten, Knoten, Würfe oder eine Überschrift */
  window.siteOpen = {
    list: (tab, t) => { const it = (window.SX_LISTS || []).filter(L => L.tab === tab).flatMap(L => L.items()).find(x => x.t === t); if (it) reveal(tab, () => it.show()); else showTab(tab); },
    at: (tab, fn) => reveal(tab, fn),
    knot: id => fakeClick(document.body, "data-knot", id),
    cast: (tab, id) => { const sec = document.getElementById("tab-" + tab); reveal(tab, sec.querySelector("[data-pick]"), pickCast(sec, id)); },
    find: (tab, t) => reveal(tab, [...document.querySelectorAll(`#tab-${tab} :is(summary, h3, h4)`)].find(x => txt(x).startsWith(t)))
  };

  function build() {
    IDX = [];
    /* Insekten */
    if (typeof ALL !== "undefined") ALL.forEach(g => { const op = () => { showTab("tree"); openGroup(g.id); }, gn = g.de;
      add("ins", gn, [g.lat, g.orderDe].filter(Boolean).join(" · "), [g.de, g.en, g.lat, g.nameNote, g.info, g.tip, (g.flies || []).join(" ")].join(" "), op);
      /* Arten in der Gruppe als eigene Treffer */
      (g.sub || []).forEach(a => a && a[0] && add("ins", a[0], gn + (a[1] ? " · " + a[1] : ""), a[2] || "", op)); });
    /* Fliegenmuster: aus den Insektengruppen und dem Baukasten */
    const pats = new Map();
    const addPat = name => { const k = fold(name); if (name && !pats.has(k)) pats.set(k, name); };
    if (typeof ALL !== "undefined") ALL.forEach(g => (g.flies || []).forEach(addPat));
    if (typeof FB !== "undefined" && FB.FLIES) FB.FLIES.forEach(f => addPat(f.name));
    /* Gibt es den Namen im Baukasten nicht, führt der Treffer zum Insekt, bei dem das Muster steht */
    pats.forEach(name => { const gr = typeof ALL !== "undefined" ? ALL.filter(g => (g.flies || []).some(f => fold(f) === fold(name))) : [], gs = gr.map(g => g.de);
      const pid = typeof PAT !== "undefined" && Object.keys(PAT).find(n => fold(n) === fold(name));
      add("pat", name, gs.length ? T("imitiert ", "imitates ") + gs.slice(0, 3).join(", ") : "", gs.join(" "), () => { if (pid) return fakeClick(document.body, "data-sheet", PAT[pid]); if (gr.length && !inAtlas(name)) { showTab("tree"); openGroup(gr[0].id); } else if (window.atlasFind) atlasFind(name); else showTab("builder"); }); });
    add("page", T("Fliegen bauen", "Build flies"), "", T("Muster-Atlas: alle Muster mit Vorbild, Hakengröße, Einsatz, Binderezept und Einkaufsliste, im 3D-Baukasten zum Umbauen", "Pattern atlas: all patterns with what they imitate, hook size, use, tying recipe and shopping list, customizable in the 3D fly builder"), () => showTab("atlas"));
    /* Wiki-Artikel stehen als aufklappbare Abschnitte auf ihren Themenseiten und werden unten mit erfasst */
    /* Knoten */
    if (typeof KNOTS !== "undefined") KNOTS.forEach(k => add("knot", T(k.name.de, k.name.en), "", k.use ? T(k.use.de, k.use.en) : "", () => fakeClick(document.body, "data-knot", k.id)));
    /* Listen mit eigenem Filter (Bindematerial, Werf-Lexikon, Glossar, Rezepte): aus ihren Daten, damit ein gesetzter Filter keine Treffer versteckt.
       Der Treffer setzt die Filter der Seite zurück und öffnet den Eintrag (show) */
    const LISTS = window.SX_LISTS || [];
    LISTS.forEach(L => { const sec = document.getElementById("tab-" + L.tab); if (!sec) return; const pn = pageName(sec);
      L.items().forEach(it => it.t && add(L.kind || "sec", it.t, it.sub != null && it.sub !== "" ? it.sub : (L.kind ? "" : pn), it.text || "", () => reveal(L.tab, () => it.show()))); });
    /* Würfe: Auswahl der Wurfseiten */
    $$("section.panel-sec [data-pick]").forEach(sel => { const sec = sel.closest("section.panel-sec"), tab = sec.id.slice(4); if (LISTS.some(L => L.tab === tab)) return;
      [...sel.options].forEach(o => o.dataset.id && add("cast", txt(o), pageName(sec), "", () => reveal(tab, sel, pickCast(sec, o.dataset.id)))); });
    /* Fliegenschnüre aus dem Schnur-Ratgeber (Ruten-Konfigurator) */
    if (typeof LINE_DATA !== "undefined") LINE_DATA.lines.forEach((l, i) => add("line", l.n, LINE_DATA.brands[l.b].n + " · " + T(l.kd || l.k, l.k), [l.s, T(l.de, l.en)].filter(Boolean).join(" "), () => reveal("rod", () => window.lineGuideShow && lineGuideShow(i))));
    /* Alle übrigen Seiten: Seitentitel, Zwischenüberschriften, aufklappbare Einträge und Glossar */
    const SKIP = ["#nowSum,#nowGrid,#nowTips,#nowAct,#tab-whub,#tab-builder,#knotGrid,.pm,.bbar,.bfil,.bf-act,.spy-src,#srcIndex,#credits,.lg-ctl,.lg-res,.rod-wline,.see,svg,.sx,select,.gr-out"].concat(LISTS.map(L => L.skip).filter(Boolean)).join(",");
    $$("section.panel-sec").forEach(sec => {
      if (sec.matches(SKIP)) return;
      const tab = sec.id.slice(4), pn = pageName(sec), head = sec.querySelector(".page-head");
      if (head) add("page", pn, "", txt(head.querySelector("p")), () => reveal(tab, null));
      sec.querySelectorAll("h3, h4, summary, dt").forEach(el => {
        if (el.closest(SKIP) || el.closest(".page-head")) return;
        let t = txt(el), body = "";
        if (!t || t.length > 90) return;
        /* Seitenklappen: das summary enthält die Überschrift, Treffer ist die Überschrift mit dem Text der Klappe */
        if (el.matches("summary") && el.querySelector("h3,h4")) return;
        if (el.parentElement.matches("summary")) body = txt(el.closest("details")).slice(t.length);
        else if (el.matches("summary")) { const d = el.parentElement; body = txt(d).slice(t.length); }
        else if (el.matches("dt")) body = txt(el.nextElementSibling);
        else { for (let n = el.nextElementSibling, i = 0; n && i < 4 && !n.matches("h2,h3,h4"); n = n.nextElementSibling, i++) body += " " + txt(n); }
        const cd = el.closest("[data-casts]"), before = cd ? pickCast(sec, cd.dataset.casts.split(" ")[0]) : null;
        add("sec", t, pn, body.slice(0, 1500), () => reveal(tab, el, before));
      });
    });
  }

  /* ---------- Suchen und anzeigen ---------- */
  const KIND = {ins: T("Insekt", "Insect"), pat: T("Fliegenmuster", "Fly pattern"), knot: T("Knoten", "Knot"),
    mat: T("Bindematerial", "Tying material"), tech: T("Bindetechnik", "Tying technique"), cast: T("Wurf", "Cast"), line: T("Fliegenschnur", "Fly line"), fish: T("Fischart", "Fish species"), page: T("Seite", "Page"), sec: ""};
  const BOOST = {ins: 2, pat: 2, knot: 2, mat: 1, tech: 2, cast: 2, line: 2, fish: 2, page: 3, sec: 0};
  let hits = [], sel = 0;
  /* Wortanfang zählt mehr als Wortmitte; kurze Suchwörter (unter 4 Buchstaben) nur am Wortanfang, sonst trifft "elk" auch "Nagelknoten" */
  const atWord = (str, w) => { for (let i = str.indexOf(w); i >= 0; i = str.indexOf(w, i + 1)) if (i === 0 || !/[a-z0-9]/.test(str[i - 1])) return true; return false; };
  function score(e, ws) {
    let s = 0;
    for (const w of ws) {
      const mid = w.length >= 4;
      if (e.ft.startsWith(w)) s += 10; else if (atWord(e.ft, w)) s += 8; else if (atWord(e.fx, w)) s += 3;
      else if (mid && e.ft.includes(w)) s += 2; else if (mid && e.fx.includes(w)) s += 1; else return 0;
    }
    if (e.ft === ws.join(" ")) s += 10;
    return s + BOOST[e.kind];
  }
  const mark = (s, ws) => { let h = esc(s); ws.forEach(w => { if (w.length < 2) return;
    const f = fold(s), i = f.indexOf(w); if (i < 0) return; h = esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + w.length)) + "</mark>" + esc(s.slice(i + w.length)); }); return h; };
  /* Ausschnitt um den ersten Treffer im Text */
  const snip = (e, ws) => { const raw = (e.text || "").replace(/\s+/g, " "); if (!raw) return "";
    const f = fold(raw); let i = -1; for (const w of ws) { i = f.indexOf(w); if (i >= 0) break; }
    if (i < 0) return raw.slice(0, 110) + (raw.length > 110 ? " …" : "");
    const a = Math.max(0, i - 40), part = raw.slice(a, a + 130); return (a ? "… " : "") + mark(part, ws) + (a + 130 < raw.length ? " …" : ""); };
  let wait = null;
  function run() {
    const q = fold(inp.value.trim()), ws = q.split(/\s+/).filter(Boolean);
    if (!ws.length || (ws.length === 1 && ws[0].length < 2)) { hits = []; res.innerHTML = ""; info.textContent = T("Mindestens zwei Buchstaben eingeben. Pfeiltasten wählen, Enter öffnet.", "Type at least two letters. Arrow keys select, Enter opens."); return; }
    /* Gesucht wird in allen Seiten: fehlen noch Skripte, läuft die Suche, sobald sie da sind */
    if (!LAZY.ready("")) { hits = []; res.innerHTML = ""; info.textContent = T("Suche wird vorbereitet …", "Preparing the search …"); if (!wait) wait = LAZY.all().then(() => { if (!box.hidden) run(); }); return; }
    if (!IDX) { LAZY.paintAll(); build(); }
    const seen = new Set();
    hits = IDX.map(e => [score(e, ws), e]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1].t.length - b[1].t.length)
      .filter(([, e]) => { const k = e.kind + "|" + e.ft + "|" + fold(e.sub); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 40).map(x => x[1]);
    sel = 0;
    info.textContent = hits.length ? T(`${hits.length === 40 ? "40+" : hits.length} Treffer`, `${hits.length === 40 ? "40+" : hits.length} results`) : T("Nichts gefunden. Anders schreiben oder ein Wort weglassen.", "Nothing found. Try another spelling or fewer words.");
    res.innerHTML = hits.map((e, i) => `<li role="option" id="sx-o${i}" aria-selected="${i === sel}" data-i="${i}"><span class="sx-t">${mark(e.t, ws)}</span>${KIND[e.kind] ? `<span class="sx-k">${esc(KIND[e.kind])}</span>` : ""}${e.sub ? `<span class="sx-s">${esc(e.sub)}</span>` : ""}${e.kind === "pat" || e.kind === "ins" ? "" : `<span class="sx-p">${snip(e, ws)}</span>`}</li>`).join("");
    inp.setAttribute("aria-activedescendant", hits.length ? "sx-o0" : "");
  }
  const move = d => { if (!hits.length) return; sel = (sel + d + hits.length) % hits.length;
    res.querySelectorAll("li").forEach((li, i) => li.setAttribute("aria-selected", i === sel)); const li = $("#sx-o" + sel); li.scrollIntoView({block: "nearest"}); inp.setAttribute("aria-activedescendant", li.id); };
  let lastFocus = null;
  /* Index bei jedem Öffnen neu: Seiten zeichnen Inhalte neu, alte Verweise auf Elemente wären sonst tot */
  function open(q) {
    lastFocus = document.activeElement; box.hidden = false; IDX = null; document.body.classList.add("sx-open");
    if (q != null) inp.value = q; run(); inp.focus();
    /* übernommener Text: Cursor ans Ende, damit man weitertippen kann; sonst die letzte Suche markieren, damit Tippen sie ersetzt */
    if (q != null) inp.setSelectionRange(inp.value.length, inp.value.length); else inp.select();
  }
  function close() { box.hidden = true; document.body.classList.remove("sx-open"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function choose(i) { const e = hits[i]; if (!e) return; close(); try { e.act(); } catch (err) { console.error(err); } }

  btn.addEventListener("click", () => open());
  box.addEventListener("click", e => { if (e.target === box || e.target.closest(".sx-x")) return close(); const li = e.target.closest("li[data-i]"); if (li) choose(+li.dataset.i); });
  inp.addEventListener("input", run);
  inp.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter") { e.preventDefault(); choose(sel); } else if (e.key === "Escape") { e.preventDefault(); close(); }
  });
  document.addEventListener("keydown", e => {
    if (!box.hidden) { if (e.key === "Escape") close(); return; }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) { e.preventDefault(); open(); }
  });
  window.siteSearch = open;
})();
