/* build/wiki-src.json (aus extract_wiki.js, Repo veladzic/fly-builder) -> site/wiki-data.js, nur Deutsch.
   Abschnitt: { h, r: [[Begriff, Text], ...] } oder Tabelle { h, c: [Spalten], r: [[Zellen], ...] } */
const fs = require("fs"), path = require("path");
const src = JSON.parse(fs.readFileSync(path.join(__dirname, "wiki-src.json"), "utf8"));
const de = v => (v && typeof v === "object" && "de" in v ? v.de : v);
const out = src.map(c => ({
  id: c.id, t: c.label.de,
  nodes: c.nodes.map(n => ({
    id: n.id, t: n.label.de,
    s: (n.sections || []).map(s => s.isTable
      ? { h: de(s.heading), c: (s.cols || []).map(de), r: (s.rows || []).map(r => r.map(de)) }
      : { h: de(s.heading), r: (s.rows || []).map(r => [de(r.term), de(r.text)]) }),
  })),
}));
const js = '"use strict";\n/* Erzeugt von build/make_wiki_data.js aus dem Fliegenbinden-Wiki (Repo veladzic/fly-builder) */\nconst WIKI = ' + JSON.stringify(out) + ";\n";
fs.writeFileSync(path.join(__dirname, "../site/wiki-data.js"), js);
console.log("site/wiki-data.js", (js.length / 1024).toFixed(0) + " KB");
