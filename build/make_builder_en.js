/* Englisch für die Einträge aus fly_parts.js, cdc_flies.js und streamer_flies.js: hängt an site/builder-data-en.js einen erzeugten Block an.
   Nach make_builder_data.js aufrufen: node build/make_builder_en.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
const p = require("./fly_parts.js"), { CDC } = require("./cdc_flies.js"), { REDO, NEW: NEW1 } = require("./streamer_flies.js"), NEW = NEW1.concat(require("./insect_flies.js").NEW2), site = f => path.join(__dirname, "..", "site", f);
const c = vm.createContext({}); vm.runInContext(fs.readFileSync(site("builder-data.js"), "utf8") + ";globalThis.FB=FB", c);
const FB = c.FB, l = [], add = (q, de, en) => { if (en && de !== en) l.push([q, de, en]); };
p.COLORS.forEach(x => add(["COLORS", FB.COLORS.findIndex(y => y.id === x.id), "n"], x.de, x.en));
for (const t in p.PARTS) add(["SLOT_DEFS", t, "n"], p.PARTS[t].de, p.PARTS[t].en);
for (const t in p.MATS) p.MATS[t].forEach(m => add(["MATERIALS", t, FB.MATERIALS[t].findIndex(y => y.id === m.id), "n"], m.de, m.en));
p.HOOKS.forEach(h => { add(["MATERIALS", "hook", FB.MATERIALS.hook.findIndex(y => y.id === h.id), "n"], h.de, h.en); add(["HOOKS", h.id, "use"], h.use.de, h.use.en); });
CDC.filter(f => !REDO.some(r => r.id === f.id)).concat(REDO, NEW).forEach(f => { const i = FB.FLIES.findIndex(y => y.id === f.id); if (i < 0) return; /* nicht mehr in der Liste */ add(["FLIES", i, "name"], f.name, f.nameEn); add(["FLIES", i, "tag"], f.tagline.de, f.tagline.en); f.steps.forEach((s, k) => add(["FLIES", i, "steps", k], s.de, s.en)); });
const MARK = "/* ---------- ab hier erzeugt von build/make_builder_en.js ---------- */", F = site("builder-data-en.js");
const hand = fs.readFileSync(F, "utf8").split(MARK)[0].trimEnd(), own = new Set(l.map(x => JSON.stringify(x[0])));
/* von Hand geführte Zeilen, die jetzt erzeugt werden, fallen weg */
const keep = hand.split("\n").filter(z => { const m = z.match(/^\[(\[.*?\]),"/); return !(m && own.has(m[1])); }).join("\n").replace(/,\n\]\);/, "\n]);");
fs.writeFileSync(F, keep + "\n\n" + MARK + "\napplyEN(FB, [\n" + l.map(x => JSON.stringify(x)).join(",\n") + "\n]);\n");
console.log(l.length, "erzeugt,", hand.split("\n").length - keep.split("\n").length, "alte Zeilen ersetzt");
