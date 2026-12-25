"use strict";
/* Wiki-Artikel (Daten: wiki-data.js). Jeder Artikel steht dort, wo er hingehört, als aufklappbarer Abschnitt:
   Insektenkunde bei den Insekten, Haken, Material, Bindetechniken und Anatomie bei „Fliegen binden“,
   Fischen bei Gewässer lesen, Vorfach und Technik nach Stadium. Unter Nachschlagen bleiben nur die Ressourcen. */
(function wikiPage() {
  /* Inhalt: WIKI (Deutsch) oder WIKI_EN (Englisch, fehlende Texte dort schon auf Deutsch ergänzt) */
  const W = EN && typeof WIKI_EN !== "undefined" ? WIKI_EN : WIKI;
  const nodes = {};
  W.forEach(c => c.nodes.forEach(n => { nodes[n.id] = {...n, cat: c.id, catT: c.t}; }));
  /* Wohin jeder Artikel gehört: Seite (Tab). Die Bindeseite setzt ihre Artikel selbst ein (tying.js) */
  const HOME = {
    "insekten/mayfly": "mayfly", "insekten/caddis": "caddis", "insekten/stonefly": "stone", "insekten/midge": "tree", "insekten/emerger": "life",
    "haken/anatomy": "tying", "haken/sizes": "tying", "material/thread": "tying", "material/hackle": "tying", "material/dubbing": "tying", "material/hair": "tying", "material/flash": "tying",
    "technik/thread": "tying", "technik/dubbing": "tying", "technik/finishing": "tying", "technik/hair": "tying",
    "anatomie/parts": "tying", "anatomie/proportions": "tying", "anatomie/types": "tying",
    "fischen/gewaesser": "read", "fischen/vorfach": "tip", "fischen/praesentation": "tech", "fischen/euro": "tech"
  };
  /* Nachweise der Artikel (früher als Klammer im Text), gemeldet an das Quellen-Verzeichnis der Seite, auf der sie stehen */
  addSrc(HOME["fischen/vorfach"], [[T("Orvis: Tippet-Tabelle, Faustregel Haken ÷ 3, Blutknoten", "Orvis: tippet chart, hook ÷ 3 rule, blood knot")], [T("Fly Fisherman: Vorfach-Aufteilung 60/20/20 (2016)", "Fly Fisherman: leader split 60/20/20 (2016)")]]);
  addSrc(HOME["fischen/euro"], [[T("Fly Fisherman: Jig-Haken (2025)", "Fly Fisherman: jig hooks (2025)")], [T("Fly Fisherman: Perdigón (2023)", "Fly Fisherman: perdigón (2023)")],
    [T("Fly Fisherman: Euro-Nymphing, Durchhang und Absinken (2024)", "Fly Fisherman: euro nymphing, sag and the drop (2024)")], [T("Firehole: Jig-Fliegen und Tungsten-Perlen (2026)", "Firehole: jig flies and tungsten beads (2026)")],
    [T("Global FlyFisher: Geschichte des Czech Nymphing", "Global FlyFisher: history of Czech nymphing")]]);
  /* Weiterführende Seiten; die Seite, auf der der Artikel steht, fällt weg */
  const LINKS = {
    "insekten/mayfly": [["cal", T("Schlupfkalender", "Hatch calendar")]],
    "insekten/caddis": [["cal", T("Schlupfkalender", "Hatch calendar")]],
    "insekten/stonefly": [["cal", T("Schlupfkalender", "Hatch calendar")]],
    "insekten/midge": [["key", T("Bestimmung", "Identification")]],
    "insekten/emerger": [["builder", T("Emerger-Muster mit Rezept", "Emerger patterns with recipes")]],
    "haken/anatomy": [["builder", T("Hakentypen im Baukasten", "Hook types in the fly builder")]],
    "haken/sizes": [["tip", T("Vorfach & Haken", "Leader & hook")]],
    "technik/thread": [["starter", T("Binderezepte in der Starter-Box", "Tying recipes in the starter box")]],
    "anatomie/types": [["builder", T("Fliege im Baukasten bauen", "Build a fly in the fly builder")]],
    "fischen/vorfach": [["knot", T("Knoten-Anleitungen", "Knot instructions")]],
    "fischen/praesentation": [["cond", T("Bedingungen & Tipps", "Conditions & tips")]],
    "fischen/euro": [["gear", T("Ausrüstung für Euro-Nymphing", "Gear for Euro nymphing")]]
  };
  const table = s => `<div class="cal-wrap"><table class="cmp"><thead><tr>${s.c.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${s.r.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const rows = s => `<dl class="wk-dl">${s.r.map(([t, x, u]) => `<div><dt>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>` : esc(t)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>`;
  const goBtns = (list, here) => { const l = (list || []).filter(([id]) => id !== here);
    return l.length ? `<div class="pillrow wk-go">${l.map(([id, t]) => `<button type="button" class="pill" data-go="${id}">${esc(t)} →</button>`).join("")}</div>` : ""; };
  const body = n => n.s.map(s => `<section><h4>${esc(s.h)}</h4>${s.c ? table(s) : rows(s)}</section>`).join("") + goBtns(LINKS[n.id], HOME[n.id]);
  /* Ein Artikel als aufklappbarer Abschnitt: Titel und die Abschnittsnamen als Vorschau */
  const fold = id => { const n = nodes[id]; if (!n) return "";
    return `<details class="wk-fold" id="wk-${id.replace("/", "-")}"><summary><span class="wk-ft">${esc(n.t)}</span><span class="wk-fs">${esc(n.s.map(s => s.h).join(" · "))}</span></summary><div class="wk-art">${body(n)}</div></details>`; };
  /* Für andere Seiten: mehrere Artikel als Block */
  window.wikiFolds = ids => `<div class="wk-folds">${ids.map(fold).join("")}</div>`;
  /* Artikel öffnen: Seite zeigen, aufklappen, hinscrollen */
  window.openWiki = id => {
    const tab = HOME[id]; if (!tab) return showTab("wiki");
    showTab(tab);
    const d = document.getElementById("wk-" + id.replace("/", "-")); if (!d) return;
    d.open = true;
    const go = () => { const y = d.getBoundingClientRect().top - (typeof navBottom === "function" ? navBottom() : 0) - 70; if (Math.abs(y) > 3) scrollTo(0, scrollY + y); };
    go(); setTimeout(go, 250); setTimeout(go, 700);
  };
  /* Insekten- und Fischen-Seiten sind schon gebaut: Artikel am Ende anhängen, mit Überschrift */
  const PLACE = [
    ["mayfly", ["insekten/mayfly"], T("Steckbrief", "Fact sheet")], ["caddis", ["insekten/caddis"], T("Steckbrief", "Fact sheet")], ["stone", ["insekten/stonefly"], T("Steckbrief", "Fact sheet")],
    ["tree", ["insekten/midge"], T("Mücken", "Midges")], ["life", ["insekten/emerger"], "Emerger"],
    ["read", ["fischen/gewaesser"], T("Mehr zum Gewässer", "More on reading water")], ["tip", ["fischen/vorfach"], T("Mehr zu Vorfach und Tippet", "More on leader and tippet")],
    ["tech", ["fischen/praesentation", "fischen/euro"], T("Präsentation und Euro-Nymphing", "Presentation and Euro nymphing")]
  ];
  PLACE.forEach(([tab, ids, head]) => { const host = document.getElementById("tab-" + tab); if (!host) return;
    const sec = document.createElement("section"); sec.className = "wk-moved";
    sec.innerHTML = `<h3 class="sub">${esc(head)}</h3>${wikiFolds(ids)}`; host.append(sec); });

  /* Nachschlagen: nur noch die Ressourcen */
  const host = $("#tab-wiki");
  const res = W.filter(c => c.id === "ressourcen").flatMap(c => c.nodes);
  host.innerHTML = `<div class="page-head"><h2>${T("Ressourcen", "Resources")}</h2><p>${T("Eigene Unterlagen zum Nachlesen. Die Wiki-Artikel stehen jetzt bei ihren Themen: Insektenkunde bei den Insekten, Haken, Material, Bindetechniken und Anatomie bei „Fliegen binden“, Fischen bei Gewässer lesen, Vorfach und Technik nach Stadium.", "Your own material to read. The wiki articles now sit with their topics: entomology with the insects, hooks, materials, tying techniques and anatomy under “Fly tying”, fishing under reading water, leader and technique by stage.")}</p></div>
    <div class="wk">${res.map(n => `<article class="wk-art"><h3>${esc(n.t)}</h3>${body(n)}</article>`).join("")}
    <article class="wk-art" id="srcIndex"><h3>${T("Quellen", "Sources")}</h3><p class="src-intro">${T("Alle Nachweise der Seiten, nach Seite geordnet. Beispielvideos stehen weiter auf den Seiten selbst. Bücher und allgemeine Grundlagen ohne Link.", "All references of the pages, sorted by page. Example videos stay on the pages themselves. Books and general background without a link.")}</p><div id="srcPages"></div></article>
    <article class="wk-art" id="credits"><h3>${T("Bildnachweis", "Image credits")}</h3><section><dl class="wk-dl">
      <div><dt>${T("Fotos", "Photos")}</dt><dd>${T("Wikimedia Commons, GBIF / iNaturalist, Umpqua, Fulling Mill", "Wikimedia Commons, GBIF / iNaturalist, Umpqua, Fulling Mill")}</dd></div>
      <div><dt>${T("Karte", "Map")}</dt><dd>Natural Earth</dd></div>
      <div><dt>${T("Am Bild", "On the photo")}</dt><dd>${T("Bei den Arten, den Bindematerialien und der Ausrüstung steht der Nachweis direkt am Foto.", "For species, tying materials and gear the credit is shown right on the photo.")}</dd></div></dl></section></article></div>`;
  /* Quellen-Verzeichnis: was die Seiten mit addSrc gemeldet haben, je Seite zugeklappt */
  const host2 = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
  window.drawSources = () => {
    const box = $("#srcPages"); if (!box) return;
    const open = new Set([...box.querySelectorAll("details[open]")].map(d => d.id));
    const order = [...new Set([...GROUPS[0].tabs.map(t => t[0]), ...WIKI_MAP.flatMap(sec => sec.items.map(i => i[0])), ...Object.keys(SOURCES)])];
    const a = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
    box.innerHTML = order.filter(id => SOURCES[id] && SOURCES[id].size).map(id => {
      const by = new Map();
      SOURCES[id].forEach(([t, u]) => { if (!by.has(t)) by.set(t, []); if (u) by.get(t).push(u); });
      const items = [...by].sort((x, y) => x[0].localeCompare(y[0], LANG)).map(([t, us]) =>
        !us.length ? `<li><i>${esc(t)}</i></li>` : us.length === 1 ? `<li>${a(us[0], t)} <span class="src-host">${esc(host2(us[0]))}</span></li>` : `<li>${esc(t)}: ${us.map((u, i) => a(u, String(i + 1))).join(" · ")}</li>`).join("");
      return `<details class="src-page" id="src-${id}"${open.has("src-" + id) ? " open" : ""}><summary>${esc(PAGE_NAME[id] || id)}<span class="chip">${SOURCES[id].size}</span></summary>
        <ul class="src-list">${items}</ul><p class="src-go"><button type="button" class="linkbtn" data-go="${id}">${esc(T("Zur Seite", "Go to page"))} →</button></p></details>`;
    }).join("");
  };
  document.addEventListener("DOMContentLoaded", () => drawSources());
})();
