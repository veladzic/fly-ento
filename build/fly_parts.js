/* Bauteile und Materialien, die über den ursprünglichen Baukasten hinausgehen: Flügelscheide, Beine, zweite Hechel, Überzug, Hotspot, Fühler.
   Wird von make_builder_data.js zuletzt angewendet: PARTS und MATS erweitern die Auswahl, PATCH stellt die Muster darauf um. */
const M = (id, de, en) => ({ id, de, en });
const PHEASANT = M("pheasant", "Fasanenfasern", "Pheasant tail fibers"), HACKLEFIB = M("hacklefib", "Hechelfasern", "Hackle fibers"), RUBBER = M("rubber", "Gummibeine", "Rubber legs"), BIOT = M("biot", "Biots", "Biots");
const PARTRIDGE = M("partridge", "Rebhuhn (gesprenkelt)", "Partridge (speckled)"), WOODDUCK = M("woodduck", "Wood Duck (gebänderte Flankenfeder)", "Wood duck (barred flank)"), TURKEY = M("turkey", "Truthahnfeder", "Turkey quill");

/* neue Materialien, immer am Ende der Liste: builder-data-en.js zählt nach Position */
const MATS = {
  tail: [M("biot", "Biots (gegabelt)", "Biots (forked)"), M("moose", "Moose-Haar", "Moose hair"), M("elk", "Elkhaar (Wapiti)", "Elk hair"), M("bucktail", "Bucktail", "Bucktail"), WOODDUCK, M("microfib", "Microfibetts (gespreizt)", "Microfibetts (split)"), M("rabbit", "Kaninchenstreifen", "Rabbit strip"), RUBBER, M("zelon", "Zelon (Schuck)", "Zelon (shuck)")],
  body: [M("thread", "Bindefaden", "Tying thread"), M("wire", "Draht", "Wire"), M("quill", "Gestreifter Pfauenkiel", "Stripped peacock quill"), M("deerhair", "Rehhaar (gesponnen, geschnitten)", "Deer hair (spun, trimmed)"), M("crystal", "Crystal-Chenille", "Crystal chenille"), M("brush", "Glitzer-Dubbing (Schlaufe)", "Flash dubbing (loop)"), M("rabbit", "Kaninchenstreifen (gewickelt)", "Rabbit strip (wrapped)"), M("mop", "Mopp-Chenille", "Mop chenille"), M("yarn", "Eigarn (Glo-Bug-Garn)", "Egg yarn (Glo Bug yarn)"), M("pearl", "Perlmutt-Tinsel", "Pearl tinsel")],
  rib: [M("pearl", "Perlmutt-Tinsel", "Pearl tinsel")],
  hackle: [PARTRIDGE],
  wing: [M("marabou", "Marabou", "Marabou"), M("rabbit", "Kaninchenstreifen (Zonker)", "Rabbit strip (zonker)"), M("squirrel", "Pine-Squirrel-Streifen", "Pine squirrel strip"), BIOT, WOODDUCK, TURKEY, M("poly", "Polygarn", "Poly yarn")],
  case: [PHEASANT, HACKLEFIB, TURKEY, M("flash", "Flash", "Flash"), M("epoxy", "Flash unter Epoxid", "Flash under epoxy"), M("foam", "Schaumstoff", "Foam")],
  legs: [PHEASANT, HACKLEFIB, RUBBER],
  hackle2: [M("rooster", "Hahnenhechel (Premium)", "Rooster hackle (premium)"), M("hen", "Hennenhechel (weich)", "Hen hackle (soft)"), M("cdc", "CDC", "CDC"), M("synthetic", "Synthetisch", "Synthetic"), PARTRIDGE],
  coat: [M("uv", "UV-Harz", "UV resin"), M("epoxy", "Epoxid", "Epoxy")],
  hotspot: [M("thread", "Leuchtfaden", "Fluorescent thread"), M("dubbing", "Dubbing", "Dubbing")],
  antennae: [RUBBER, M("pheasant", "Fasanenfasern", "Pheasant tail fibers"), BIOT],
};
/* neue Bauteile */
const PARTS = {
  coat: { de: "Überzug", en: "Coating", optional: true },
  case: { de: "Flügelscheide (Wing Case)", en: "Wing case", optional: true, hasColor: true, hasStyle: true },
  legs: { de: "Beine", en: "Legs", optional: true, hasColor: true, hasStyle: true, hasLength: true },
  hackle2: { de: "Zweite Hechel", en: "Second hackle", optional: true, hasColor: true, hasStyle: true, hasLength: true },
  hotspot: { de: "Hotspot", en: "Hotspot", optional: true, hasColor: true, hasStyle: true },
  antennae: { de: "Fühler", en: "Antennae", optional: true, hasColor: true },
};
const ORDER = ["bead", "hook", "thread", "weight", "tail", "body", "rib", "coat", "thorax", "case", "legs", "hackle", "hackle2", "wing", "hotspot", "antennae", "head"];

/* Teil setzen; step = Nummer des Bindeschritts (ab 1), in dem es dazukommt, sonst der Schritt des Teils „bei“ */
const put = (f, type, patch, at) => {
  let s = f.slots.find(x => x.type === type); if (!s) { s = { type }; f.slots.push(s); }
  Object.assign(s, patch); delete s.enabled;
  if (f.stepParts.some(p => p.includes(type))) return;
  const i = typeof at === "number" ? at - 1 : f.stepParts.findIndex(p => p.includes(at || "body"));
  if (i < 0 || !f.stepParts[i]) throw new Error("Schritt fehlt: " + f.id + " " + type); f.stepParts[i].push(type);
};
const steps = (f, list) => { f.stepParts = list.map(x => x[0]); f.steps = list.map(x => ({ de: x[1] })); };
const PATCH = {
  ptn: f => { put(f, "case", { material: "pheasant", color: "brown" }, "head"); put(f, "legs", { material: "pheasant", color: "brown", style: "legs", hackLen: "med" }, "head"); },
  hares: f => { put(f, "thorax", { style: "pick" }); put(f, "case", { material: "turkey", color: "brown" }, "thorax"); },
  flashpt: f => put(f, "case", { material: "flash", color: "silver" }, "thorax"),
  flashhares: f => { put(f, "thorax", { style: "pick" }); put(f, "case", { material: "flash", color: "silver" }, "thorax"); },
  copperjohn: f => { put(f, "tail", { material: "biot" }); put(f, "body", { material: "wire" }); put(f, "case", { material: "epoxy", color: "black" }, "thorax"); },
  brassie: f => put(f, "body", { material: "wire" }),
  wd40: f => put(f, "case", { material: "hacklefib", color: "brown" }, "thorax"),
  barrsemerger: f => { put(f, "case", { material: "hacklefib", color: "gray" }, "thorax"); put(f, "legs", { material: "hacklefib", color: "gray", style: "legs", hackLen: "short" }, "thorax"); },
  kaufmannstone: f => { put(f, "tail", { material: "biot" }); put(f, "thorax", { style: "pick" }); put(f, "case", { material: "turkey", color: "black", style: "pads" }, "thorax"); },
  goldenstone: f => { put(f, "tail", { material: "biot" }); put(f, "thorax", { style: "pick" }); put(f, "case", { material: "turkey", color: "tan", style: "pads" }, "thorax"); },
  twobit: f => { put(f, "bead", { style: "double" }); put(f, "body", { material: "thread" }); put(f, "legs", { material: "hacklefib", color: "brown", style: "legs", hackLen: "short" }, "thorax"); },
  zebra: f => put(f, "body", { material: "thread" }),
  perdigon: f => { put(f, "body", { style: "slim" }); put(f, "coat", { material: "uv" }, "head"); },
  rainbowwarrior: f => put(f, "body", { material: "pearl" }),
  sparkledun: f => put(f, "tail", { material: "zelon" }),
  rs2: f => { put(f, "tail", { material: "microfib" }); put(f, "wing", { style: "stub" }); },
  prince: f => { put(f, "tail", { material: "biot" }); put(f, "wing", { material: "biot" }); },
  czech: f => put(f, "hotspot", { material: "thread", color: "orange", style: "mid" }, "thorax"),
  rubberlegs: f => { put(f, "tail", { material: "rubber", color: "brown" }, "body"); put(f, "antennae", { material: "rubber", color: "brown" }, "head"); },
  waltsworm: f => put(f, "body", { style: "cigar" }),
  sexywalts: f => { put(f, "body", { style: "cigar" }); put(f, "rib", { material: "pearl" }); },
  mopfly: f => put(f, "body", { material: "mop" }),
  globug: f => put(f, "body", { material: "yarn" }),
  birdsnest: f => put(f, "tail", { material: "woodduck" }),
  partridgeorange: f => put(f, "hackle", { material: "partridge" }),
  adams: f => { put(f, "hackle", { color2: "grizzly" }); put(f, "tail", { color2: "brown" }); },
  adams_std: f => { put(f, "hackle", { color2: "brown" }); put(f, "tail", { color2: "brown" }); },
  marchbrown: f => { put(f, "hackle", { color2: "grizzly" }); put(f, "wing", { material: "woodduck" }); },
  cahill: f => put(f, "wing", { material: "woodduck", color: "tan" }),
  quillgordon: f => { put(f, "body", { material: "quill", color: "tan" }); put(f, "wing", { material: "woodduck", color: "tan" }); },
  wulff: f => put(f, "tail", { material: "moose" }),
  humpy: f => put(f, "tail", { material: "moose" }),
  greywulff: f => put(f, "tail", { material: "bucktail" }),
  goddard: f => put(f, "body", { material: "deerhair" }),
  irresistible: f => put(f, "body", { material: "deerhair" }),
  stimulator: f => { put(f, "tail", { material: "elk", color: "tan" }); put(f, "hackle2", { material: "rooster", color: "grizzly", style: "front", hackLen: "med" }, "thorax"); },
  renegade: f => {
    put(f, "hackle", { color: "white" }); put(f, "hackle2", { material: "rooster", color: "brown", style: "rear", hackLen: "med" }, "body");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["hackle2"], "Braune Hechel am Hakenbogen wickeln."], [["body"], "Körper wickeln."], [["hackle", "head"], "Weiße Hechel vorn wickeln, Kopf formen und abbinden."]]);
  },
  daveshopper: f => put(f, "wing", { material: "turkey", color: "brown" }),
  zonker: f => put(f, "wing", { material: "rabbit" }),
  bunnyleech: f => { put(f, "tail", { material: "rabbit" }); put(f, "body", { material: "rabbit" }); },
  slumpbuster: f => { put(f, "bead", { style: "cone" }); put(f, "wing", { material: "squirrel" }); },
  coneheadmuddler: f => put(f, "bead", { style: "cone" }),
  meatwhistle: f => put(f, "bead", { style: "cone" }),
  sparkleminnow: f => { put(f, "bead", { style: "cone" }); put(f, "body", { material: "brush" }); },
  crystalbugger: f => put(f, "body", { material: "crystal" }),
  mickeyfinn: f => put(f, "wing", { color2: "red" }),
  maraboumuddler: f => put(f, "wing", { material: "marabou" }),
  dahlberg: f => put(f, "head", { style: "diver" }),
};

/* Beine steckten früher als Stil in der Hechel: in das eigene Bauteil umziehen */
const LEGGY = new Set(["legs", "bugs", "knot"]);
const moveLegs = f => {
  const i = f.slots.findIndex(s => s.type === "hackle" && LEGGY.has(s.style)); if (i < 0) return; const h = f.slots[i];
  const l = { type: "legs", material: h.material === "synthetic" ? "rubber" : h.style === "knot" ? "pheasant" : "hacklefib", color: h.color, style: h.style, hackLen: h.hackLen || "med" }; if (h.enabled === false) l.enabled = false;
  f.slots.splice(i, 1, l); f.stepParts = f.stepParts.map(p => p.map(t => t === "hackle" ? "legs" : t));
};

function apply(d) {
  Object.entries(MATS).forEach(([t, l]) => { d.MATERIALS[t] = (d.MATERIALS[t] || []).concat(l); });
  d.MATERIALS.wing.find(m => m.id === "hackletip").de = "Hechelspitzen";
  Object.assign(d.SLOT_DEFS, PARTS); ["bead", "thorax", "head"].forEach(t => { d.SLOT_DEFS[t].hasStyle = true; }); ["tail", "hackle", "wing"].forEach(t => { d.SLOT_DEFS[t].hasColor2 = true; });
  d.SLOT_DEFS.body.optional = true; d.SLOT_ORDER = ORDER;
  d.FLIES.forEach(f => { f.stepParts = f.stepParts.map(p => p.slice()); moveLegs(f); });
  /* Teile, die sich hier ändern: alter Stand, damit gespeicherte Fliegen beim Laden mitziehen (upgrade in builder.js) */
  const KEYS = ["material", "color", "color2", "style"], sig = s => KEYS.map(k => s[k] || "").join("/"), alt = {};
  d.FLIES.forEach(f => { alt[f.id] = Object.fromEntries(f.slots.map(s => [s.type, sig(s)])); });
  Object.entries(PATCH).forEach(([id, p]) => { const f = d.FLIES.find(x => x.id === id); if (!f) throw new Error("Muster fehlt: " + id); p(f); });
  d.OLD = {};
  d.FLIES.forEach(f => f.slots.forEach(s => { const o = alt[f.id][s.type]; if (o === sig(s)) return; (d.OLD[f.id] = d.OLD[f.id] || {})[s.type] = o == null ? 0 : o; }));
  d.FLIES.forEach(f => {
    f.slots.sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
    f.slots.forEach(s => { if (s.enabled === false) return; if (!d.MATERIALS[s.type].some(m => m.id === s.material)) throw new Error(`Material fehlt: ${f.id} ${s.type} ${s.material}`); });
  });
}
module.exports = { apply, PARTS, MATS };
