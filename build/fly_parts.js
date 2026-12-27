/* Bauteile und Materialien, die über den ursprünglichen Baukasten hinausgehen: Flügelscheide, Beine, zweite Hechel, Überzug, Hotspot, Fühler, Augen, Schlupfhülle, Kiemen, Flash.
   Wird von make_builder_data.js zuletzt angewendet: PARTS und MATS erweitern die Auswahl, PATCH und PATCH2 stellen die Muster darauf um. */
const M = (id, de, en) => ({ id, de, en });
const PHEASANT = M("pheasant", "Fasanenfasern", "Pheasant tail fibers"), HACKLEFIB = M("hacklefib", "Hechelfasern", "Hackle fibers"), RUBBER = M("rubber", "Gummibeine", "Rubber legs"), BIOT = M("biot", "Biots", "Biots");
const PARTRIDGE = M("partridge", "Rebhuhn (gesprenkelt)", "Partridge (speckled)"), WOODDUCK = M("woodduck", "Wood Duck (gebänderte Flankenfeder)", "Wood duck (barred flank)"), TURKEY = M("turkey", "Truthahnfeder", "Turkey quill");
const MALLARD = M("mallard", "Stockente (gesprenkelte Flankenfeder)", "Mallard (speckled flank)"), CDC = M("cdc", "CDC", "CDC"), FLASHABOU = M("flashabou", "Flashabou (glatte Folie)", "Flashabou (flat foil)"), KRYSTAL = M("krystal", "Krystal Flash (gedreht)", "Krystal Flash (twisted)"), MARABOU = M("marabou", "Marabou", "Marabou"), DEER = M("deer", "Rehhaar", "Deer hair"), ZELON = M("zelon", "Zelon / Antron", "Z-Lon / Antron"), CRAFTFUR = M("craftfur", "Craft Fur (Kunstfell)", "Craft fur"), FOX = M("fox", "Fuchshaar", "Fox fur"), CALFTAIL = M("calftail", "Kälberhaar", "Calf tail"), OSTRICH = M("ostrich", "Straußenfasern", "Ostrich herl");
/* Körpermaterialien, die mit den neuen Einstellungen dazukamen; der Brustkorb kann seither alles, was der Körper kann */
const ICEDUB = M("icedub", "Glitzer-Dubbing (Ice Dub)", "Flash dubbing (Ice Dub)"), SEALFUR = M("sealfur", "Seal’s Fur (grob, glänzend)", "Seal’s fur (coarse, shiny)"), BODYBIOT = M("biot", "Biot (gewickelt)", "Biot (wrapped)"), VINYL = M("vinyl", "Vinyl-Rib (durchscheinend)", "Vinyl rib (translucent)"), BODYCDC = M("cdc", "CDC (gewickelt oder gedubbt)", "CDC (wrapped or dubbed)");
const EP = M("ep", "EP-Fiber (feine Kunstfaser)", "EP fiber (fine synthetic)"), NAYAT = M("nayat", "Nayat (langes, weiches Haar)", "Nayat (long, soft hair)"), BUCKTAIL = M("bucktail", "Bucktail", "Bucktail");
const FUR = M("fur", "Fellhaare in der Dubbingschlaufe", "Fur in a dubbing loop");

/* neue Materialien, immer am Ende der Liste: builder-data-en.js zählt nach Position */
const MATS = {
  tail: [M("biot", "Biots (gegabelt)", "Biots (forked)"), M("moose", "Moose-Haar", "Moose hair"), M("elk", "Elkhaar (Wapiti)", "Elk hair"), M("bucktail", "Bucktail", "Bucktail"), WOODDUCK, M("microfib", "Microfibetts (gespreizt)", "Microfibetts (split)"), M("rabbit", "Kaninchenstreifen", "Rabbit strip"), RUBBER, M("zelon", "Zelon (Schuck)", "Zelon (shuck)"),
    M("cdl", "Coq de León (gesprenkelt)", "Coq de León (speckled)"), M("tippet", "Goldfasan-Tippets", "Golden pheasant tippets"), M("yarn", "Wolle / Garn", "Wool / yarn"), PARTRIDGE, CDC, MALLARD, CALFTAIL, CRAFTFUR, FOX, DEER, FLASHABOU, EP, NAYAT, OSTRICH],
  body: [M("thread", "Bindefaden", "Tying thread"), M("wire", "Draht", "Wire"), M("quill", "Gestreifter Pfauenkiel", "Stripped peacock quill"), M("deerhair", "Rehhaar (gesponnen, geschnitten)", "Deer hair (spun, trimmed)"), M("crystal", "Crystal-Chenille", "Crystal chenille"), M("brush", "Glitzer-Dubbing (Schlaufe)", "Flash dubbing (loop)"), M("rabbit", "Kaninchenstreifen (gewickelt)", "Rabbit strip (wrapped)"), M("mop", "Mopp-Chenille", "Mop chenille"), M("yarn", "Eigarn (Glo-Bug-Garn)", "Egg yarn (Glo Bug yarn)"), M("pearl", "Perlmutt-Tinsel", "Pearl tinsel"), BODYBIOT, ICEDUB, SEALFUR, OSTRICH, BODYCDC, VINYL],
  rib: [M("pearl", "Perlmutt-Tinsel", "Pearl tinsel"), M("krystal", "Krystal Flash", "Krystal Flash"), M("thread", "Bindefaden", "Tying thread")],
  thorax: [ICEDUB, SEALFUR, OSTRICH, BODYCDC, PHEASANT, M("chenille", "Chenille", "Chenille"), M("crystal", "Crystal-Chenille", "Crystal chenille"), M("brush", "Glitzer-Dubbing (Schlaufe)", "Flash dubbing (loop)"), M("rabbit", "Kaninchenstreifen (gewickelt)", "Rabbit strip (wrapped)"), BODYBIOT, M("thread", "Bindefaden", "Tying thread"), M("wire", "Draht", "Wire"), VINYL, M("pearl", "Perlmutt-Tinsel", "Pearl tinsel"), M("yarn", "Wolle / Garn", "Wool / yarn"), M("foam", "Schaumstoff", "Foam")],
  hackle: [PARTRIDGE, MALLARD, FUR, MARABOU],
  head: [M("wool", "Gebürsteter Kopf (Wolle, Dubbing)", "Brushed head (wool, dubbing)"), M("resin", "Harzkopf (UV-Harz, Epoxid)", "Resin head (UV resin, epoxy)"), M("foam", "Schaumstoffkopf (Popper)", "Foam head (popper)"), M("brush", "Kopf aus der Dubbingschlaufe (ausgebürstet)", "Dubbing-loop head (brushed out)"), M("reversed", "Rückwärts gebundenes Haar, lackiert (Thunder Creek)", "Reversed hair, varnished (Thunder Creek)")],
  wing: [M("marabou", "Marabou", "Marabou"), M("rabbit", "Kaninchenstreifen (Zonker)", "Rabbit strip (zonker)"), M("squirrel", "Pine-Squirrel-Streifen", "Pine squirrel strip"), BIOT, WOODDUCK, TURKEY, M("poly", "Polygarn", "Poly yarn"),
    M("snowshoe", "Schneeschuhhase", "Snowshoe rabbit"), DEER, ZELON, MALLARD, PARTRIDGE, M("foam", "Schaumstoff", "Foam"), FOX, CRAFTFUR, FLASHABOU, EP, NAYAT, M("jungle", "Jungle Cock (Augenfeder)", "Jungle cock (eyed feather)")],
  case: [PHEASANT, HACKLEFIB, TURKEY, M("flash", "Flash", "Flash"), M("epoxy", "Flash unter Epoxid", "Flash under epoxy"), M("foam", "Schaumstoff", "Foam"), CDC, M("skin", "Scud-Folie / Latex", "Scud film / latex")],
  legs: [PHEASANT, HACKLEFIB, RUBBER, CDC, PARTRIDGE, M("biot", "Biots", "Biots")],
  hackle2: [M("rooster", "Hahnenhechel (Premium)", "Rooster hackle (premium)"), M("hen", "Hennenhechel (weich)", "Hen hackle (soft)"), M("cdc", "CDC", "CDC"), M("synthetic", "Synthetisch", "Synthetic"), PARTRIDGE, MALLARD, FUR, MARABOU, BUCKTAIL, EP, NAYAT],
  coat: [M("uv", "UV-Harz", "UV resin"), M("epoxy", "Epoxid", "Epoxy")],
  hotspot: [M("thread", "Leuchtfaden", "Fluorescent thread"), M("dubbing", "Dubbing", "Dubbing"), ICEDUB],
  antennae: [RUBBER, M("pheasant", "Fasanenfasern", "Pheasant tail fibers"), BIOT, WOODDUCK, MALLARD],
  eyes: [M("stick", "Klebeaugen (3D)", "Stick-on eyes (3D)"), M("chain", "Kugelkettenaugen", "Bead-chain eyes"), M("mono", "Mono-Augen (geschmolzen)", "Mono eyes (melted)"), M("jungle", "Jungle Cock", "Jungle cock")],
  shuck: [ZELON, CDC, MARABOU, WOODDUCK, MALLARD],
  gills: [OSTRICH, ZELON, CDC, MARABOU],
  flash: [KRYSTAL, FLASHABOU],
  rear: [M("glass", "Draht mit Glasperle", "Wire with a glass bead"), M("plastic", "Draht mit zwei großen Perlen", "Wire with two large beads"), M("wire", "Nur Draht", "Wire only")],
};
/* neue Bauteile */
const PARTS = {
  rear: { de: "Zweiter Haken (Gelenk)", en: "Second hook (joint)", optional: true, hasColor: true, hasStyle: true, hasSize: true },
  coat: { de: "Überzug", en: "Coating", optional: true },
  case: { de: "Flügelscheide (Wing Case)", en: "Wing case", optional: true, hasColor: true, hasStyle: true },
  legs: { de: "Beine", en: "Legs", optional: true, hasColor: true, hasStyle: true, hasLength: true },
  hackle2: { de: "Zweite Hechel", en: "Second hackle", optional: true, hasColor: true, hasStyle: true, hasLength: true },
  hotspot: { de: "Hotspot", en: "Hotspot", optional: true, hasColor: true, hasStyle: true },
  antennae: { de: "Fühler", en: "Antennae", optional: true, hasColor: true, hasLength: true },
  eyes: { de: "Augen", en: "Eyes", optional: true, hasColor: true },
  shuck: { de: "Schlupfhülle (Shuck)", en: "Trailing shuck", optional: true, hasColor: true, hasLength: true, hasColor2: true },
  gills: { de: "Kiemen", en: "Gills", optional: true, hasColor: true, hasStyle: true, hasLength: true },
  flash: { de: "Flash-Fäden", en: "Flash strands", optional: true, hasColor: true, hasStyle: true, hasLength: true, hasColor2: true },
};
/* zusätzliche Einstellungen der Bauteile: Stil, Länge, zweite Farbe und Dichte (beim Körper Dicke, bei der Rippung Abstand, bei der Perle Größe) */
const FLAGS = {
  hasStyle: ["bead", "thorax", "head", "tail"], hasLength: ["tail", "wing"], hasColor2: ["tail", "hackle", "hackle2", "wing", "body", "thorax", "head"], hasSweep: ["hackle2"], hasColor: ["weight"],
  hasDens: ["bead", "tail", "shuck", "body", "rib", "thorax", "hackle", "hackle2", "wing", "gills", "flash"],
};
const ORDER = ["bead", "hook", "rear", "thread", "weight", "eyes", "tail", "shuck", "body", "rib", "coat", "gills", "thorax", "case", "legs", "hackle", "hackle2", "wing", "flash", "hotspot", "antennae", "head"];

/* neue Farben, am Ende der Liste */
const COLORS = [{ id: "dun", de: "Khaki-Grau (natürliches CDC)", en: "Khaki gray (natural CDC)", hex: "#978974" }, { id: "ginger", de: "Hellbraun (Ginger)", en: "Ginger", hex: "#bb8145" }, { id: "purple", de: "Violett", en: "Purple", hex: "#5c3d8e" }, { id: "blue", de: "Blau", en: "Blue", hex: "#2f629f" },
  { id: "uvbrown", de: "UV-Braun (schimmert pink)", en: "UV brown (pink sheen)", hex: "#8a3a66" }, { id: "claret", de: "Weinrot (Claret)", en: "Claret", hex: "#5f1c2b" }, { id: "green", de: "Grün", en: "Green", hex: "#3d7a30" }];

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

/* Zweite Umstellung: Parachute ist jetzt eine Wicklung der Hechel um einen Pfosten, Flügel und Schwanz haben eigene Formen */
const tail = (f, p) => put(f, "tail", p), wing = (f, p) => put(f, "wing", p), para = f => { wing(f, { style: "post" }); put(f, "hackle", { style: "parachute" }); };
/* der Schwanz dieser Muster ist in Wirklichkeit eine Schlupfhülle */
const toShuck = (f, p) => { f.slots = f.slots.filter(s => s.type !== "tail"); f.slots.push({ type: "shuck", ...p }); f.stepParts = f.stepParts.map(l => l.map(t => t === "tail" ? "shuck" : t)); };
const PATCH2 = {
  adams: para,
  klinkhammer: f => { para(f); put(f, "hook", { material: "emerger" }); },
  chernobyl: f => wing(f, { hackLen: "short" }),
  comparadun: f => wing(f, { style: "fan" }),
  sparkledun: f => { wing(f, { style: "fan" }); toShuck(f, { material: "zelon", color: "brown" }); },
  xcaddis: f => { toShuck(f, { material: "zelon", color: "cream" }); const i = f.stepParts.findIndex(p => p.includes("shuck")); f.steps[i] = { de: "Kurze Schlupfhülle aus Zelon einbinden." }; },
  coachman: f => { wing(f, { style: "split" }); tail(f, { material: "tippet", color: "ginger" }); },
  cdcdun: f => tail(f, { material: "microfib" }),
};
["wulff", "greendrake", "greywulff", "cahill", "marchbrown", "quillgordon", "humpy", "adams_std", "hendrickson", "irresistible", "blackgnat", "mosquito"].forEach(id => { PATCH2[id] = f => wing(f, { style: "split" }); });
["rustyspinner", "trico", "cdcspent"].forEach(id => { PATCH2[id] = f => tail(f, { style: "fan" }); });

/* Beine steckten früher als Stil in der Hechel: in das eigene Bauteil umziehen */
const LEGGY = new Set(["legs", "bugs", "knot"]);
const moveLegs = f => {
  const i = f.slots.findIndex(s => s.type === "hackle" && LEGGY.has(s.style)); if (i < 0) return; const h = f.slots[i];
  const l = { type: "legs", material: h.material === "synthetic" ? "rubber" : h.style === "knot" ? "pheasant" : "hacklefib", color: h.color, style: h.style, hackLen: h.hackLen || "med" }; if (h.enabled === false) l.enabled = false;
  f.slots.splice(i, 1, l); f.stepParts = f.stepParts.map(p => p.map(t => t === "hackle" ? "legs" : t));
};

/* Haken: Formen nach den gängigen Haken von Fulling Mill, dazu Klinkhamer-, Scud- und Streamerhaken; alle ohne Widerhaken und dunkel. Die Maße stehen in site/fly-model.js (HOOK),
   make_builder_data.js rechnet daraus die Umrisse für die Auswahl. use = kurze Hilfe unter der Auswahl */
const HK = (id, de, en, uDe, uEn) => ({ id, de, en, use: { de: uDe, en: uEn } });
const HOOKS = [
  HK("dry", "Trockenhaken", "Dry-fly hook", "Der Standard für Parachutes, CDC-Fliegen und Köcherfliegen. Die Spitze steht leicht nach oben.", "The standard for parachutes, CDC flies and caddis. The point angles slightly upwards."),
  HK("nymph", "Nymphenhaken (langer Schenkel)", "Nymph hook (long shank)", "Für Steinfliegen, Köcherfliegen und Prince Nymph: langer Schenkel, enger Bogen, lange Spitze.", "For stoneflies, caddis and the Prince Nymph: long shank, narrow gape, long point."),
  HK("streamer", "Streamerhaken (sehr langer Schenkel)", "Streamer hook (extra-long shank)", "Für Streamer: Der lange, gerade Schenkel gibt Platz für Körper und Flügel.", "For streamers: the long, straight shank leaves room for body and wing."),
  HK("scud", "Scud-Haken (rund gebogen)", "Scud hook (round, curved)", "Für Flohkrebse und Larven, die sich krümmen.", "For scuds and larvae with a curved body."),
  HK("jig", "Jig-Haken", "Jig hook", "Dreht die Fliege mit der Spitze nach oben und hängt deshalb seltener am Grund. Dazu passen geschlitzte Perlen.", "Turns the fly point up, so it snags the bottom less often. Goes with slotted beads."),
  HK("emerger", "Klinkhamer-Haken (Emerger)", "Klinkhamer hook (emerger)", "Für Klinkhamer und andere Emerger: Der Hinterleib hängt schräg ins Wasser.", "For Klinkhamers and other emergers: the abdomen hangs down into the water."),
  HK("drywide", "Trockenhaken, weiter Bogen", "Dry-fly hook, wide gape", "Für Trockenfliegen am Fluss und kleine Nymphen: Der weite Bogen lässt neben buschigem Material genug Platz.", "For river dry flies and small nymphs: the wide gape leaves enough room next to bushy material."),
  HK("drylong", "Trockenhaken, langer Schenkel", "Dry-fly hook, long shank", "Für große Trockenfliegen: Maifliegen und Landinsekten.", "For large dry flies: mayflies and terrestrials."),
  HK("midge", "Midge-Haken (klein, gebogen)", "Midge hook (small, curved)", "Für winzige Zuckmücken, trocken und nass. Üblich sind #18 bis #26.", "For tiny midges, dry and wet. #18 to #26 are usual."),
  HK("allround", "Allround-Haken (mittlerer Draht)", "All-round hook (medium wire)", "Für leichte Nymphen, Nassfliegen und Trockenfliegen.", "For light nymphs, wet flies and dry flies."),
  HK("heavy", "Kräftiger Wettkampfhaken", "Heavy competition hook", "Dicker Draht für Nymphen und Reizfliegen, vor allem am See.", "Heavy wire for nymphs and lures, above all on lakes."),
  HK("shorty", "Kurzschenkelhaken (weiter Bogen)", "Short-shank hook (wide gape)", "Für Euro-Nymphen ohne Jig-Haken und für kompakte Fliegen wie Käfer, Humpies und Eier.", "For euro nymphs without a jig hook and for compact flies such as beetles, Humpies and eggs."),
  HK("czech", "Larvenhaken (gebogen)", "Larva hook (curved)", "Für tschechische Nymphen, Köcherfliegenpuppen und Emerger.", "For Czech nymphs, caddis pupae and emergers."),
  HK("bigbug", "Großer Bogenhaken (extralang)", "Big bug hook (extra-long, curved)", "Für große Steinfliegennymphen und Landinsekten aus Schaumstoff.", "For big stonefly nymphs and foam terrestrials."),
  HK("jigshort", "Jig-Haken, kurz und weit", "Jig hook, short and wide", "Der übliche Haken für moderne Euro-Nymphen: kurzer Schenkel, sehr weiter Bogen.", "The usual hook for modern euro nymphs: short shank, very wide gape."),
  HK("jiglong", "Jig-Haken, langer Schenkel", "Jig hook, long shank", "Für Jig-Streamer und lange Nymphen, mit starkem Draht.", "For jig streamers and long nymphs, with strong wire."),
  HK("emshort", "Emerger-Haken, kurz und rund", "Emerger hook, short and round", "Für Bubble Emerger und andere kompakte Emerger: kurzer, gebogener Schenkel und weiter Bogen.", "For bubble emergers and other compact emergers: short, curved shank and wide gape."),
];
/* Dritte Umstellung: welche Muster auf eine der neuen Formen wechseln */
const HOOK_OF = {
  drywide: ["caddis", "goddard", "cdcelk", "wulff", "greywulff", "irresistible"],
  drylong: ["greendrake", "stimulator", "stimiduo", "daveshopper", "chernobyl", "cdcdrakeem", "cdcstone"],
  midge: ["zebra", "wd40", "brassie", "serendipity", "discomidge"],
  allround: ["partridgeorange", "ptsofthackle", "birdsnest"],
  heavy: ["mopfly", "twobit", "waltsworm"],
  shorty: ["beetle", "humpy", "iobohumpy", "globug"],
  czech: ["czech", "caddislarva", "caddispupa"],
  bigbug: ["rubberlegs", "kaufmannstone", "goldenstone"],
  jigshort: ["perdigon", "jignymph", "cdcpinktail"],
  jiglong: ["meatwhistle", "cdcjigstreamer", "jigzonker", "gulpsculp", "polarjig", "jigpin", "bellyflop", "jiggyfat", "silverfish", "crayjig", "flashgrab"],
};

function apply(d) {
  HOOKS.forEach(h => { const o = d.MATERIALS.hook.find(m => m.id === h.id); if (o) Object.assign(o, h); else d.MATERIALS.hook.push({ ...h }); });
  d.SLOT_DEFS.hook.hasStyle = false;
  Object.entries(MATS).forEach(([t, l]) => { d.MATERIALS[t] = (d.MATERIALS[t] || []).concat(l); });
  d.MATERIALS.wing.find(m => m.id === "hackletip").de = "Hechelspitzen";
  d.COLORS = d.COLORS.concat(COLORS); d.SIZES = [-6, -5, -4, -3, -2, -1, 1, 2, ...d.SIZES, 24]; /* -1 = 1/0 bis -6 = 6/0 */
  Object.assign(d.SLOT_DEFS, PARTS); Object.entries(FLAGS).forEach(([k, l]) => l.forEach(t => { d.SLOT_DEFS[t][k] = true; }));
  d.SLOT_DEFS.body.optional = true; d.SLOT_ORDER = ORDER;
  d.FLIES.forEach(f => { f.stepParts = f.stepParts.map(p => p.slice()); moveLegs(f); });
  /* Teile, die sich hier ändern: alter Stand, damit gespeicherte Fliegen beim Laden mitziehen (upgrade in builder.js).
     OLD: Stand vor der ersten Umstellung, OLD2: Stand vor der zweiten. 0 = Teil gab es nicht */
  const migrate = (P, KEYS) => {
    const sig = s => KEYS.map(k => s[k] || "").join("/"), alt = {}, out = {};
    d.FLIES.forEach(f => { alt[f.id] = Object.fromEntries(f.slots.map(s => [s.type, sig(s)])); });
    Object.entries(P).forEach(([id, p]) => { const f = d.FLIES.find(x => x.id === id); if (!f) throw new Error("Muster fehlt: " + id); p(f); });
    d.FLIES.forEach(f => { const put = (t, v) => { (out[f.id] = out[f.id] || {})[t] = v; }; f.slots.forEach(s => { const o = alt[f.id][s.type]; if (o !== sig(s)) put(s.type, o == null ? 0 : o); }); Object.keys(alt[f.id]).forEach(t => { if (!f.slots.some(s => s.type === t)) put(t, alt[f.id][t]); }); });
    return out;
  };
  d.OLD = migrate(PATCH, ["material", "color", "color2", "style"]);
  d.OLD2 = migrate(PATCH2, ["material", "color", "color2", "style", "hackLen"]);
  /* OLD3: Haken, den ein Muster vor den neuen Hakenformen hatte */
  d.OLD3 = {}; Object.entries(HOOK_OF).forEach(([h, ids]) => ids.forEach(id => { const f = d.FLIES.find(x => x.id === id); if (!f) throw new Error("Muster fehlt: " + id); const s = f.slots.find(x => x.type === "hook"); d.OLD3[id] = s.material; s.material = h; }));
  d.FLIES.forEach(f => {
    f.slots.sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
    f.slots.forEach(s => { if (s.enabled === false) return; if (!d.MATERIALS[s.type].some(m => m.id === s.material)) throw new Error(`Material fehlt: ${f.id} ${s.type} ${s.material}`); });
  });
}
/* Vierte Umstellung: moderne Euro-Nymphen sitzen auf kurzen Haken (Jig und gerade), Bubble Emerger auf einem kurzen, runden.
   OLD5 = Haken davor, damit gespeicherte Fliegen beim Laden mitziehen */
const HOOK5 = {
  jigshort: ["frenchie", "squirmy", "duracell", "blowtorch", "sexywalts", "brightbutt"],
  shorty: ["hotspotpt", "mopfly", "cdcnatur", "biotnymph"],
  emshort: ["cdcbubble", "cdcbubblemidge", "cdcbubblecaddis", "bubbleback"],
};
function hooks5(d) {
  d.OLD5 = {}; Object.entries(HOOK5).forEach(([h, ids]) => ids.forEach(id => { const f = d.FLIES.find(x => x.id === id); if (!f) throw new Error("Muster fehlt: " + id); const s = f.slots.find(x => x.type === "hook"); d.OLD5[id] = s.material; s.material = h; }));
}
/* Fünfte Umstellung: Muster nach echten Vorlagen nachgebessert. Ganz am Ende, damit die Vergleichsstände OLD bis OLD5 bleiben, wie sie sind;
   schon gespeicherte Fliegen behalten ihre Farben */
const RETIE = {
  duracell: f => {
    put(f, "tail", { material: "cdl", color: "brown" }); put(f, "body", { material: "icedub", color: "uvbrown" });
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["tail"], "Schwanz aus braunem Coq de León einbinden."],
      [["body", "rib"], "Schlanken Körper aus UV-braunem Ice Dub dubben (es schimmert pink bis violett), roten Draht gegenwickeln."], [["hackle"], "CDC-Kragen wickeln."],
      [["hotspot", "head"], "Vor dem CDC noch etwas vom selben Ice Dub dubben, hinter der Perle abbinden."]]);
    put(f, "hotspot", { material: "icedub", color: "uvbrown", style: "collar" });
    f.tagline = { de: "Euro-Jig mit pink schimmerndem Körper aus UV-braunem Ice Dub, rotem Draht und CDC-Kragen." };
  },
};
const retie = d => Object.keys(RETIE).forEach(id => { const f = d.FLIES.find(x => x.id === id); if (!f) throw new Error("Muster fehlt: " + id); RETIE[id](f); if (f.steps.length !== f.stepParts.length) throw new Error("Schritte passen nicht: " + id); f.slots.sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type)); });
/* Muster, die neu gebunden wurden: ganz ersetzen; OLD4 = letzter Stand, damit unveränderte gespeicherte Fliegen mitziehen */
function redo(d, list) {
  d.OLD4 = {}; list.forEach(({ nameEn, ...f }) => { const i = d.FLIES.findIndex(x => x.id === f.id); if (i < 0) throw new Error("Muster fehlt: " + f.id); d.OLD4[f.id] = d.FLIES[i].slots; d.FLIES[i] = f; });
}
/* Reihenfolge der Teile, Material und Bindeschritte prüfen */
function check(d) {
  d.FLIES.forEach(f => {
    f.slots.sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type));
    f.slots.forEach(s => { if (s.enabled !== false && !d.MATERIALS[s.type].some(m => m.id === s.material)) throw new Error(`Material fehlt: ${f.id} ${s.type} ${s.material}`); });
    if (f.steps.length !== f.stepParts.length) throw new Error("Schritte passen nicht: " + f.id);
  });
}
module.exports = { apply, redo, hooks5, retie, check, PARTS, MATS, COLORS, HOOKS };
