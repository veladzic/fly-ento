/* Prüft: jedes bei den Insekten genannte Muster steht im Baukasten und hat beide Bilder */
const fs = require("fs"), vm = require("vm"), path = require("path"), s = f => path.join(__dirname, "../site", f), t = ["data.js", "data_extra.js"].map(f => fs.readFileSync(s(f), "utf8")).join("\n");
const PAT = JSON.parse(t.match(/const PAT = (\{.*\});/)[1]), b = vm.createContext({}); vm.runInContext(fs.readFileSync(s("builder-data.js"), "utf8") + ";globalThis.FB=FB", b);
const names = new Set([...t.matchAll(/flies:\[([^\]]*)\]/g)].flatMap(m => [...m[1].matchAll(/"([^"]*)"/g)].map(x => x[1]))), bad = [];
names.forEach(n => { const id = PAT[n]; if (!id) return bad.push("kein Eintrag: " + n); if (!b.FB.FLIES.some(f => f.id === id)) bad.push("nicht im Baukasten: " + id); ["", "_s"].forEach(x => { if (!fs.existsSync(s("fliegen/" + id + x + ".webp"))) bad.push("Bild fehlt: " + id + x); }); });
console.log(names.size, "Namen,", bad.length, "Fehler", bad.slice(0, 20).join(" | ")); process.exitCode = bad.length ? 1 : 0;
