/* build/wiki-src.json (aus extract_wiki.js, Repo veladzic/fly-builder) -> site/wiki-data.js: WIKI (Deutsch) und WIKI_EN (Englisch).
   Fehlt ein englischer Text, steht in WIKI_EN der deutsche. Reine Zahlen-/Größenangaben ohne Übersetzung bekommen in WIKI_EN einen Dezimalpunkt.
   Abschnitt: { h, r: [[Begriff, Text, (Link)], ...] } oder Tabelle { h, c: [Spalten], r: [[Zellen], ...] } */
const fs = require("fs"), path = require("path");
const src = JSON.parse(fs.readFileSync(path.join(__dirname, "wiki-src.json"), "utf8"));
const pick = lang => v => {
  if (v && typeof v === "object" && "de" in v) return lang === "en" && v.en ? v.en : v.de;
  return lang === "en" && typeof v === "string" ? v.replace(/(\d),(\d)/g, "$1.$2") : v;
};
const build = lang => { const L = pick(lang); return src.map(c => ({
  id: c.id, t: L(c.label),
  nodes: c.nodes.map(n => ({
    id: n.id, t: L(n.label),
    s: (n.sections || []).map(s => s.isTable
      ? { h: L(s.heading), c: (s.cols || []).map(L), r: (s.rows || []).map(r => r.map(L)) }
      : { h: L(s.heading), r: (s.rows || []).map(r => r.url ? [L(r.term), L(r.text), r.url] : [L(r.term), L(r.text)]) }),
  })),
})); };
const js = '"use strict";\n/* Erzeugt von build/make_wiki_data.js aus dem Fliegenbinden-Wiki (Repo veladzic/fly-builder) */\nconst WIKI = ' + JSON.stringify(build("de")) + ";\nconst WIKI_EN = " + JSON.stringify(build("en")) + ";\n";
fs.writeFileSync(path.join(__dirname, "../site/wiki-data.js"), js);
console.log("site/wiki-data.js", (js.length / 1024).toFixed(0) + " KB");
