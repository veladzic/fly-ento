/* build/builder-data.json (aus extract_builder_data.js) -> site/builder-data.js, nur Deutsch, kompakt */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const d = JSON.parse(fs.readFileSync(path.join(root, "build/builder-data.json"), "utf8"));
const de = o => (o && typeof o === "object" && "de" in o ? o.de : o);
const { O } = require("./fly_overrides.js");
const { EXTRA } = require("./extra_flies.js");
const { C } = require("./fly_factcheck.js");
const { CDC } = require("./cdc_flies.js");
const parts = require("./fly_parts.js");
EXTRA.forEach(f => { if (!d.FLIES.some(x => x.id === f.id)) d.FLIES.push(f); });
d.MATERIALS.body.push({ id: "foam", de: "Schaumstoff", en: "Foam" }, { id: "rubber", de: "Gummi / Silikon", en: "Rubber" });
d.MATERIALS.head.push({ id: "deerhair", de: "Rehhaar (gesponnen)", en: "Spun deer hair" });
d.MATERIALS.hook.push({ id: "jig", de: "Jig-Haken (Öhr 60–90° abgewinkelt)", en: "Jig hook" });
d.MATERIALS.tail.push({ id: "hackletip", de: "Hechelspitzen", en: "Hackle tips" });
d.MATERIALS.wing.find(m => m.id === "elk").de = "Elkhaar (Wapiti)";
d.SLOT_DEFS.body.hasStyle = true;
d.FLIES.forEach(f => { if (O[f.id]) O[f.id](f); });
Object.keys(C).forEach(id => { const f = d.FLIES.find(x => x.id === id); if (!f) throw new Error("Faktencheck: Muster fehlt " + id); C[id](f); if (f.steps.length !== f.stepParts.length) throw new Error("Schritte passen nicht: " + id); });
CDC.forEach(({ nameEn, ...f }) => { if (d.FLIES.some(x => x.id === f.id)) throw new Error("Muster doppelt: " + f.id); d.FLIES.push(f); });
const { REDO, NEW, DROP } = require("./streamer_flies.js");
parts.apply(d); parts.redo(d, REDO);
NEW.forEach(({ nameEn, ...f }) => { if (d.FLIES.some(x => x.id === f.id)) throw new Error("Muster doppelt: " + f.id); d.FLIES.push(f); });
require("./insect_flies.js").NEW2.forEach(({ nameEn, era0, ...f }) => { if (d.FLIES.some(x => x.id === f.id)) throw new Error("Muster doppelt: " + f.id); d.FLIES.push(f); });
parts.hooks5(d); parts.retie(d); parts.check(d);
DROP.forEach(id => { if (!d.FLIES.some(f => f.id === id)) throw new Error("Muster fehlt: " + id); ["OLD", "OLD2", "OLD3", "OLD4", "OLD5"].forEach(k => delete d[k][id]); }); d.FLIES = d.FLIES.filter(f => !DROP.includes(f.id));
require("./fly_era.js")(d.FLIES);
/* Umriss je Haken aus dem 3D-Modell, damit Auswahl und Bild dieselbe Form zeigen */
const vm = require("vm"), box = vm.createContext({ Math }); vm.runInContext(fs.readFileSync(path.join(root, "site/fly-model.js"), "utf8") + ";globalThis.FM=FlyModel", box);
const hookPath = id => { const l = box.FM.hookLine(id), p = (a, step) => a.filter((_, i) => i % step === 0 || i === a.length - 1).map(v => v[0].toFixed(1) + " " + (-v[1]).toFixed(1)).join("L"); return { d: "M" + p(l.wire, 3) + "M" + p(l.eye, 4) + "Z", w: l.w }; };
if (parts.HOOKS.length !== box.FM.HOOKS.length) throw new Error("Haken in fly_parts.js und fly-model.js passen nicht zusammen");
const out = {
  SIZES: d.SIZES,
  COLORS: d.COLORS.map(c => ({ id: c.id, n: c.de, hex: c.hex, metal: !!c.metal, barred: !!c.barred })),
  MATERIALS: Object.fromEntries(Object.entries(d.MATERIALS).map(([k, v]) => [k, v.map(m => ({ id: m.id, n: m.de }))])),
  SLOT_DEFS: Object.fromEntries(Object.entries(d.SLOT_DEFS).map(([k, v]) => [k, { n: v.de, optional: !!v.optional, color: !!v.hasColor, size: !!v.hasSize, weight: !!v.hasWeight, style: !!v.hasStyle, len: !!v.hasLength, sweep: !!v.hasSweep, color2: !!v.hasColor2, dens: !!v.hasDens }])),
  SLOT_ORDER: d.SLOT_ORDER,
  OLD: d.OLD,
  OLD2: d.OLD2,
  OLD3: d.OLD3,
  OLD4: d.OLD4,
  OLD5: d.OLD5,
  HOOKS: Object.fromEntries(parts.HOOKS.map(h => [h.id, { use: h.use.de, ...hookPath(h.id) }])),
  TYPES: { dry: "Trockenfliege", nymph: "Nymphe", streamer: "Streamer" },
  DIFF: { 1: "Einfach", 2: "Mittel", 3: "Fortgeschritten" },
  FLIES: d.FLIES.map(f => ({
    id: f.id, type: f.type, era: f.era, diff: f.diff, name: f.name, tag: de(f.tagline),
    slots: f.slots.map(s => { const o = { ...s }; if (o.enabled === true) delete o.enabled; return o; }),
    stepParts: f.stepParts, steps: f.steps.map(de),
  })),
};
const js = '"use strict";\n/* Erzeugt von build/make_builder_data.js — Muster, Materialien und Farben des Fliegen-Baukastens */\nconst FB = ' + JSON.stringify(out) + ";\n";
fs.writeFileSync(path.join(root, "site/builder-data.js"), js);
console.log("site/builder-data.js", (js.length / 1024).toFixed(0) + " KB");
