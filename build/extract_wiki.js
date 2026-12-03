// Einmal-Skript: liest WIKI_TREE aus dem Repo veladzic/fly-builder (index.html) und schreibt build/wiki-src.json
const fs = require("fs");
const src = process.argv[2];
const t = fs.readFileSync(src, "utf8");
const a = t.indexOf("WIKI_TREE = [");
if (a < 0) throw new Error("WIKI_TREE nicht gefunden");
let i = t.indexOf("[", a), depth = 0, j = i, inStr = null, esc = false;
for (; j < t.length; j++) {
  const c = t[j];
  if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === inStr) inStr = null; continue; }
  if (c === "'" || c === '"' || c === "`") { inStr = c; continue; }
  if (c === "[") depth++;
  else if (c === "]") { depth--; if (depth === 0) break; }
}
const tree = (0, eval)("(" + t.slice(i, j + 1) + ")");
fs.writeFileSync(__dirname + "/wiki-src.json", JSON.stringify(tree, null, 1));
let rows = 0, secs = 0, nodes = 0;
tree.forEach(c => c.nodes.forEach(n => { nodes++; (n.sections || []).forEach(s => { secs++; rows += (s.rows || []).length; }); }));
console.log("Kategorien", tree.length, "Knoten", nodes, "Abschnitte", secs, "Zeilen", rows);
tree.forEach(c => console.log(c.id, c.label.de, c.nodes.map(n => n.label.de).join(" | ")));
