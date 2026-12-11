/* build/knots.json -> site/knots-data.js: KNOTS (Knoten-Anleitungen, Texte je { de, en }, Quellen als [Titel, URL]) */
const fs = require("fs"), path = require("path");
const src = JSON.parse(fs.readFileSync(path.join(__dirname, "knots.json"), "utf8"));
const CATS = ["fly", "loop", "join", "line", "stop"];
src.forEach(k => {
  if (!k.id || !CATS.includes(k.cat) || !k.name || !k.use || !Array.isArray(k.steps) || !k.steps.length) throw new Error("Knoten unvollständig: " + k.id);
  k.src = k.src || [];
});
const js = '"use strict";\n/* Erzeugt von build/make_knots_data.js aus build/knots.json */\nconst KNOTS = ' + JSON.stringify(src) + ";\n";
fs.writeFileSync(path.join(__dirname, "../site/knots-data.js"), js);
console.log("site/knots-data.js", src.length, "Knoten", (js.length / 1024).toFixed(0) + " KB");
