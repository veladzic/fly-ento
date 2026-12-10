/* Faktencheck der Baukasten-Muster (Dezember 2026): Korrekturen nach Originalrezepten.
   Wird von make_builder_data.js nach fly_overrides.js angewendet.
   Wo der Baukasten ein Originalmaterial nicht kennt, sagt der Kurztext das offen ("im Baukasten …").
   Hauptquellen: Orvis Fly-Tying-Videos, Charlie's Fly Box (Charlie Craven), Global FlyFisher,
   Fly Fisherman, Wikipedia, first-nature.com, flyfishfood.com. */
const set = (f, type, patch) => {
  let s = f.slots.find(x => x.type === type);
  if (!s) { s = { type }; f.slots.push(s); }
  Object.assign(s, patch);
  if (s.enabled === false) s.enabled = true;
};
const off = (f, ...types) => types.forEach(t => { const s = f.slots.find(x => x.type === t); if (s) s.enabled = false; });
const tag = (f, de) => { f.tagline = { de }; };
const steps = (f, list) => { f.stepParts = list.map(x => x[0]); f.steps = list.map(x => ({ de: x[1] })); };
/* Catskill-Trockenfliege: Flügel zuerst (Orvis Adams/Hendrickson) */
const catskill = (f, body = "Körper wickeln.") => steps(f, [
  [["hook", "thread", "wing"], "Faden anlegen, Flügel einbinden, aufrichten und teilen."],
  [["tail"], "Schwanz einbinden."],
  [["body", "rib"].filter(t => f.slots.some(s => s.type === t && s.enabled !== false)), body],
  [["hackle", "head"], "Hechel hinter und vor dem Flügel wickeln, Kopf abbinden."]]);

const C = {
  woolly: f => tag(f, "Vielseitiger Streamer: je nach Farbe Egel, Kleinfisch oder große Nymphe."),
  adams: f => tag(f, "Eine der beliebtesten Trockenfliegen, mit gut sichtbarem Pfosten."),
  caddis: f => { tag(f, "Köcherfliegen-Trockenfliege mit Elkhaar-Flügel."); f.steps[3] = { de: "Elkhaar-Flügel aufsetzen, Kopf formen." }; },
  ptn: f => {
    off(f, "bead");
    tag(f, "Schlanke Nymphe aus Fasanenfasern (Frank Sawyer, 1958); hier die Variante mit Pfauen-Thorax (Al Troth), ohne Perle.");
    steps(f, [[["hook", "thread", "tail"], "Faden anlegen, Fasanenfasern als Schwanz einbinden."],
      [["body", "rib"], "Fasern zum Körper wickeln, Kupferdraht gegenwickeln."],
      [["thorax"], "Fasanenfasern für die Flügeldecke einbinden, Pfauengras-Thorax wickeln."],
      [["head"], "Fasern als Flügeldecke nach vorn legen, abbinden, Spitzen als Beine zurücklegen."]]);
  },
  hares: f => tag(f, "Impressionistische Nymphe aus Hasenohr."),
  wulff: f => tag(f, "Haarflügel-Trockenfliege von Lee Wulff. Im Original ist der Schwanz aus Moose-Haar, im Baukasten aus Hechelfasern."),
  clouser: f => {
    tag(f, "Streamer von Bob Clouser, läuft mit der Hakenspitze nach oben. Im Original ohne Körper, mit Bauch aus weißem Bucktail.");
    steps(f, [[["weight", "hook", "thread"], "Bleiaugen oben auf den Schenkel binden."],
      [["body", "tail"], "Weißen Bucktail als Bauch hinter den Augen auf den Schenkel binden."],
      [["wing"], "Haken umdrehen, Flash und Rücken aus Bucktail aufbinden."],
      [["head"], "Kopf formen und lackieren."]]);
  },
  griffith: f => tag(f, "Kleine Zuckmücken-Trockenfliege: einzelne Mücke oder Paarungsknäuel."),
  zebra: f => tag(f, "Einfache Zuckmückenpuppe aus Faden, Silberdraht und Perle. Im Original ist der Körper aus Bindefaden."),
  prince: f => {
    set(f, "tail", { material: "hacklefib", color: "brown" }); set(f, "wing", { style: "tent" });
    tag(f, "Vor allem Attraktor; groß gebunden auch Steinfliegennymphe. Im Original Schwanz aus braunen, Flügel aus weißen Biots.");
  },
  adams_std: f => { set(f, "wing", { color: "grizzly" }); tag(f, "Klassische graue Trockenfliege, ursprünglich als Köcherfliege gedacht."); catskill(f); },
  bwo: f => { set(f, "tail", { color: "gray" }); tag(f, "Kleine olivfarbene Eintagsfliege mit grauem Flügel."); catskill(f); },
  pmd: f => { set(f, "hackle", { color: "gray" }); set(f, "wing", { color: "gray" }); tag(f, "Hellgelbe Eintagsfliegen-Imitation."); catskill(f); },
  cahill: f => { tag(f, "Helle, cremefarbene Catskill-Trockenfliege. Im Original ist der Flügel aus Wood-Duck-Federn."); catskill(f); },
  coachman: f => catskill(f, "Pfau – rotes Mittelband – Pfau als Körper wickeln."),
  stimulator: f => {
    set(f, "thorax", { material: "dubbing_syn", color: "orange" });
    tag(f, "Schwimmt Steinfliegen und Hopper. Im Original mit Elkhaar-Schwanz und zweiter Hechel (Grizzly) über dem Thorax.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."],
      [["body", "rib", "hackle"], "Körper dubben, Hechel palmern, mit Draht sichern."], [["wing"], "Elkhaar-Flügel einbinden."],
      [["thorax", "head"], "Thorax in Orange dubben, Thoraxhechel darüber wickeln, Kopf abbinden."]]);
  },
  humpy: f => {
    set(f, "wing", { material: "elk", color: "tan", style: "upright" });
    tag(f, "Schwimmstarke Trockenfliege mit Buckel aus Elkhaar. Im Original ist der Schwanz aus Moose-Haar.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."],
      [["body"], "Elkhaar mit den Spitzen nach hinten einbinden, Unterkörper wickeln."],
      [["hackle", "wing", "head"], "Haar als Buckel nach vorn legen, Spitzen aufrichten und teilen, Hechel wickeln, Kopf abbinden."]]);
  },
  comparadun: f => {
    tag(f, "Hechellose Eintagsfliege mit Haar-Fächerflügel für ruhiges Wasser.");
    steps(f, [[["hook", "thread", "wing"], "Faden anlegen, Haarflügel einbinden und fächerförmig aufrichten."], [["tail"], "Schwanz einbinden."],
      [["body"], "Körper dubben."], [["head"], "Vor dem Flügel weiterdubben, Kopf abbinden."]]);
  },
  sparkledun: f => {
    set(f, "tail", { material: "krystal", color: "brown" });
    tag(f, "Comparadun mit Glitzer-Schuck statt Schwanz (Craig Mathews). Im Original ist der Schuck aus Zelon.");
    steps(f, [[["hook", "thread", "wing"], "Faden anlegen, Haarflügel einbinden und fächerförmig aufrichten."], [["tail"], "Schuck einbinden."],
      [["body"], "Körper dubben."], [["head"], "Vor dem Flügel weiterdubben, Kopf abbinden."]]);
  },
  klinkhammer: f => {
    f.name = "Klinkhåmer Special"; set(f, "hackle", { color: "gray" });
    tag(f, "Emerger von Hans van Klinken: der Hinterleib hängt unter der Oberfläche.");
    steps(f, [[["hook", "thread", "wing"], "Haken einspannen, Faden anlegen, Pfosten einbinden."], [["body"], "Hinterleib dubben."],
      [["thorax", "hackle", "head"], "Pfauengras-Thorax wickeln, Hechel parachute um den Pfosten wickeln, abbinden."]]);
  },
  goddard: f => {
    off(f, "wing");
    tag(f, "Köcherfliege mit Körper aus gesponnenem, geschnittenem Rehhaar; im Baukasten als Dubbing dargestellt.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["body"], "Rehhaar spinnen, Körper keilförmig schneiden."],
      [["hackle", "head"], "Hechel wickeln, Kopf abbinden."]]);
  },
  marchbrown: f => { off(f, "rib"); tag(f, "Catskill-Trockenfliege für die March Brown. Im Original Flügel aus Wood Duck, Hechel braun und Grizzly gemischt."); catskill(f); },
  quillgordon: f => {
    set(f, "hackle", { color: "gray" });
    tag(f, "Catskill-Klassiker von Theodore Gordon. Im Original Körper aus gestripptem Pfauenkiel, Flügel aus Wood Duck."); catskill(f);
  },
  hendrickson: f => { set(f, "hackle", { color: "gray" }); tag(f, "Catskill-Trockenfliege für die Hendrickson-Eintagsfliege."); catskill(f); },
  greywulff: f => {
    set(f, "hackle", { color: "gray" }); set(f, "wing", { material: "bucktail", color: "brown", style: "upright" });
    tag(f, "Hochschwimmende Haarflügel-Trockenfliege von Lee Wulff. Im Original ist der Schwanz aus Haar."); catskill(f);
  },
  irresistible: f => {
    set(f, "wing", { material: "hackletip", color: "grizzly" });
    tag(f, "Trockenfliege von Joe Messinger mit gesponnenem Rehhaar-Körper; im Baukasten als Dubbing dargestellt."); catskill(f);
  },
  renegade: f => tag(f, "Attraktor mit zwei Hecheln, hinten braun, vorn weiß. Im Baukasten nur die hintere Hechel."),
  blackgnat: f => catskill(f),
  mosquito: f => {
    set(f, "body", { material: "floss", color: "black" }); set(f, "rib", { material: "floss", color: "white" }); set(f, "wing", { color: "grizzly" });
    catskill(f, "Körper aus schwarzem Floss, mit weißem Floss gerippt.");
  },
  greendrake: f => { off(f, "rib"); catskill(f); },
  beetle: f => {
    tag(f, "Käfer mit Schaumstoff-Rücken über Pfauengras-Bauch.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen, Schaumstoffstreifen am Bogen einbinden."],
      [["body"], "Pfauengras als Bauch wickeln, Schaumstoff über den Rücken legen und abbinden."], [["hackle", "head"], "Beine einbinden, Kopf abbinden."]]);
  },
  daveshopper: f => {
    off(f, "rib"); set(f, "hook", { material: "streamer", size: 8 });
    tag(f, "Grashüpfer-Imitation von Dave Whitlock. Im Original ist der Flügel aus Truthahnfeder.");
    steps(f, [[["hook", "thread"], "Langen Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."], [["body"], "Körper wickeln."],
      [["hackle", "wing", "head"], "Beine und Flügel einbinden, Rehhaar spinnen und den Kopf schneiden."]]);
  },
  chernobyl: f => {
    set(f, "hook", { material: "streamer", size: 10 });
    tag(f, "Schaumstoff-Attraktor mit Gummibeinen.");
    steps(f, [[["hook", "thread"], "Langen Haken einspannen, Faden anlegen."], [["body"], "Schaumstoff auf den Schenkel binden."],
      [["hackle", "wing"], "Gummibeine und Sichtpfosten einbinden."], [["head"], "Kopf abbinden."]]);
  },
  flyingant: f => tag(f, "Geflügelte Ameise für die Schwarmzeit im Spätsommer."),
  yellowsally: f => { off(f, "tail"); f.stepParts = f.stepParts.filter(p => !(p.length === 1 && p[0] === "tail")); f.steps = f.steps.filter(s => s.de !== "Schwanz einbinden."); },
  copperjohn: f => {
    set(f, "weight", { material: "lead" }); set(f, "hackle", { material: "hen", color: "brown", style: "legs", hackLen: "short", hackSweep: 30 });
    tag(f, "Schwere Glanznymphe mit Kupferkörper. Im Original Schwanz aus Biots, Flügeldecke mit Flash unter Epoxid.");
    steps(f, [[["bead", "hook", "thread", "weight"], "Perle aufziehen, Haken einspannen, Bleidraht wickeln."], [["tail"], "Schwanz einbinden."],
      [["body"], "Körper aus Kupferdraht wickeln."],
      [["thorax", "hackle", "head"], "Flügeldecke einbinden, Pfauengras-Thorax wickeln, Beine einbinden, Flügeldecke vorlegen und mit Epoxid überziehen."]]);
  },
  flashpt: f => {
    tag(f, "Pheasant Tail mit Flügeldecke aus Flash.");
    f.steps[3] = { de: "Flash für die Flügeldecke einbinden, Pfauengras-Thorax wickeln, Flash nach vorn legen, abbinden." };
  },
  frenchie: f => {
    set(f, "thorax", { color: "pink" }); set(f, "thread", { color: "red" }); set(f, "head", { color: "red" });
    tag(f, "Euro-Nymphe von Lance Egan mit pinkem Hotspot und rotem Fadenkragen.");
  },
  perdigon: f => {
    off(f, "thorax"); set(f, "head", { material: "thread", color: "orange" });
    tag(f, "Schlanke, harzüberzogene Nymphe, die schnell sinkt.");
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."],
      [["body", "rib"], "Schlanken Körper wickeln, Rippung gegenwickeln."],
      [["head"], "Hinter der Perle ein schmales Band aus orangem Faden, ganzen Körper dünn mit UV-Harz überziehen."]]);
  },
  rainbowwarrior: f => {
    set(f, "tail", { material: "pheasant", color: "brown" }); set(f, "hook", { material: "scud" });
    tag(f, "Glitzernde Attraktor-Nymphe von Lance Egan. Im Original Körper aus Perlmutt-Tinsel, Thorax aus Regenbogen-Dubbing.");
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["tail"], "Fasanenfasern als Schwanz einbinden."],
      [["body"], "Körper aus Tinsel wickeln."], [["thorax", "head"], "Thorax dubben, Kopf abbinden."]]);
  },
  wd40: f => {
    set(f, "body", { color: "olive" });
    tag(f, "Kleine Nymphe für Baetis und Zuckmücken.");
    f.steps[3] = { de: "Schwanzfasern als Flügeldecke nach vorn legen, Thorax dubben, Kopf abbinden." };
  },
  rs2: f => {
    set(f, "wing", { material: "cdc", color: "gray", style: "tent" });
    tag(f, "Kleines Muster von Rim Chung (Haken 18–24).");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."], [["body"], "Körper wickeln."],
      [["wing", "thorax", "head"], "Kurzes CDC-Büschel vor dem Thorax einbinden, Thorax dubben, Kopf abbinden."]]);
  },
  brassie: f => { tag(f, "Simple Kupferdraht-Midge."); f.steps[1] = { de: "Körper aus Kupferdraht wickeln." }; f.steps[2] = { de: "Pfauengras-Thorax wickeln, Kopf abbinden." }; },
  rubberlegs: f => {
    set(f, "hook", { material: "streamer", size: 8 });
    tag(f, "Steinfliegen-Nymphe aus Chenille mit Gummibeinen.");
    steps(f, [[["hook", "thread", "weight"], "Langen Haken einspannen, Faden anlegen, Beschwerungsdraht wickeln."],
      [["body", "hackle"], "Schwanzfäden einbinden, Chenille wickeln und dabei Beinpaare einbinden."], [["head"], "Fühler einbinden, Kopf abbinden."]]);
  },
  kaufmannstone: f => {
    off(f, "bead", "hackle"); set(f, "rib", { material: "mono", color: "black" });
    tag(f, "Große, schwere Steinfliegen-Nymphe (Randall Kaufmann). Im Original Flügelscheiden aus Truthahnfeder.");
    steps(f, [[["hook", "thread", "weight"], "Haken einspannen, Faden anlegen, Bleidraht wickeln."], [["tail"], "Schwanz einbinden."],
      [["body", "rib"], "Körper dubben, Rippung gegenwickeln."],
      [["thorax", "head"], "Flügelscheiden einbinden, Thorax dubben, Dubbing als Beine auszupfen, Kopf abbinden."]]);
  },
  goldenstone: f => tag(f, "Beschwerte, goldbraune Steinfliegenlarve."),
  flashhares: f => {
    tag(f, "Hare's Ear mit Flügeldecke aus Flash.");
    f.steps[3] = { de: "Flash für die Flügeldecke einbinden, Thorax dubben, Flash nach vorn legen, abbinden." };
  },
  scud: f => { tag(f, "Bachflohkrebs-Imitation für Bäche, Flüsse und Seen."); f.steps[1] = { de: "Rückenschild einbinden, Körper dubben, Rückenschild vorlegen, Rippung gegenwickeln." }; },
  damsel: f => {
    off(f, "bead"); tag(f, "Schlanke Kleinlibellen-Larve mit Marabou-Schwanz.");
    f.stepParts[0] = ["hook", "thread"]; f.steps[0] = { de: "Haken einspannen, Faden anlegen." };
  },
  czech: f => {
    set(f, "thorax", { material: "dubbing_nat", color: "brown" }); set(f, "rib", { material: "mono", color: "white" });
    set(f, "body", { style: "scud", shell: "tan" });
    tag(f, "Schwere Nymphe fürs Czech-Nymphing, mit Rückenschild und schmalem Hotspot.");
    steps(f, [[["hook", "thread", "weight"], "Haken einspannen, Faden anlegen, Bleidraht wickeln."],
      [["body", "rib"], "Rückenschild einbinden, Körper dubben, Rückenschild vorlegen, mit Monofil rippen."],
      [["thorax", "head"], "Schmales oranges Band, dunklen Thorax dubben, Kopf abbinden."]]);
  },
  mopfly: f => {
    set(f, "thorax", { material: "dubbing_syn", color: "chartreuse" });
    tag(f, "Mopp-Chenille-Muster von Jim Estes, bei Wettkämpfen umstritten.");
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["body"], "Ein Stück Mopp-Chenille auf den Schenkel binden."],
      [["thorax", "head"], "Dubbing-Kragen hinter der Perle, abbinden."]]);
  },
  squirmy: f => { tag(f, "Silikonwurm, Variante des San Juan Worm."); f.steps[1] = { de: "Silikonstreifen oben auf den Schenkel binden, Enden überstehen lassen." }; },
  sanjuan: f => { tag(f, "Wurm aus Ultra Chenille, bewährt bei Hochwasser und trübem Wasser."); f.steps[1] = { de: "Chenille oben auf den Schenkel legen, an zwei Stellen festbinden, Enden überstehen lassen." }; },
  globug: f => { tag(f, "Leuchtendes Ei für die Laichzeit. Im Original aus Glo-Bug-Garn."); f.steps[1] = { de: "Garnbündel einbinden, hochziehen, abschneiden, zur Kugel formen." }; },
  partridgeorange: f => {
    off(f, "thorax");
    tag(f, "North-Country-Soft-Hackle aus Nordengland. Im Original ist die Hechel vom Rebhuhn.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["body"], "Körper aus orangem Floss wickeln."],
      [["hackle", "head"], "Rebhuhnfeder als Kragen wickeln, Kopf abbinden."]]);
  },
  ptsofthackle: f => {
    set(f, "thorax", { material: "peacock", color: "peacock" });
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."], [["body", "rib"], "Körper wickeln, Rippung gegenwickeln."],
      [["thorax", "hackle", "head"], "Pfauengras-Thorax wickeln, Hechel als Kragen, Kopf abbinden."]]);
  },
  waltsworm: f => {
    off(f, "rib"); tag(f, "Schlichte Hasenohr-Nymphe von Walt Young (Pennsylvania).");
    f.stepParts[1] = ["body"]; f.steps[1] = { de: "Zigarrenförmigen Körper aus Hasendubbing wickeln." };
  },
  hotspotpt: f => { set(f, "hook", { material: "scud", size: 18 }); tag(f, "Kleine Pheasant Tail mit leuchtendem Thorax (Hotspot)."); },
  twobit: f => {
    set(f, "hook", { material: "nymph", size: 16 }); set(f, "bead", { material: "tungsten", color: "copper" });
    set(f, "thread", { color: "brown" }); set(f, "head", { color: "brown" });
    set(f, "body", { material: "floss", color: "brown" }); set(f, "rib", { material: "floss", color: "black" });
    set(f, "thorax", { material: "dubbing_syn", color: "brown" });
    tag(f, "Schlanke, schwere Nymphe von Charlie Craven. Im Original zwei Tungstenperlen und Fadenkörper.");
    steps(f, [[["bead", "hook", "thread"], "Zwei Perlen aufziehen, Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."],
      [["body", "rib"], "Schlanken Fadenkörper wickeln, schwarze Rippung gegenwickeln."], [["thorax", "head"], "Thorax zwischen den Perlen dubben, Beine einbinden, abbinden."]]);
  },
  duracell: f => {
    off(f, "thorax"); set(f, "hackle", { material: "cdc", color: "gray" }); set(f, "body", { material: "dubbing_syn", color: "brown" });
    set(f, "bead", { color: "silver" }); set(f, "rib", { color: "red" });
    tag(f, "Jig-Nymphe von Craig McDonald mit Glitzer-Dubbing und CDC-Kragen.");
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."],
      [["body", "rib"], "Körper dubben, roten Draht gegenwickeln."], [["hackle", "head"], "CDC-Kragen wickeln, abbinden."]]);
  },
  birdsnest: f => tag(f, "Zerzauste Allround-Nymphe (Cal Bird, 1959). Im Original Schwanz aus Wood Duck."),
  serendipity: f => {
    off(f, "wing", "bead"); set(f, "head", { material: "deerhair", color: "tan" });
    tag(f, "Zuckmücken- und Köcherfliegenpuppe mit kurz geschnittenem Rehhaar-Kopf.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["body"], "Körper wickeln."], [["head"], "Rehhaar als Kopf einbinden und knapp schneiden."]]);
  },
  discomidge: f => {
    set(f, "thorax", { material: "peacock", color: "peacock" });
    tag(f, "Kleine Zuckmückenpuppe mit Flash-Körper.");
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["body", "rib"], "Körper wickeln, Rippung gegenwickeln."],
      [["thorax", "head"], "Pfauengras-Kragen wickeln, abbinden."]]);
  },
  blowtorch: f => {
    off(f, "thorax"); set(f, "tail", { material: "krystal", color: "orange" }); set(f, "hackle", { material: "cdc", color: "gray" });
    set(f, "body", { material: "dubbing_syn", color: "black" }); set(f, "thread", { color: "orange" }); set(f, "head", { color: "orange" });
    tag(f, "Jig-Nymphe von Devin Olsen mit zwei Hotspots (Schwanz und Kragen).");
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["tail"], "Kurzen orangen Schwanz einbinden."],
      [["body"], "Körper dubben."], [["hackle", "head"], "CDC-Kragen wickeln, mit orangem Faden einen Hotspot hinter der Perle bilden."]]);
  },
  sexywalts: f => {
    set(f, "rib", { material: "silverw", color: "silver" });
    tag(f, "Walt's Worm mit Glitzerrippe und fluoreszierendem Hotspot (Loren Williams). Im Original ist die Rippe aus Perlmutt-Garn.");
  },
  muddler: f => {
    set(f, "wing", { material: "bucktail", color: "tan", style: "streamer" });
    tag(f, "Rehhaarkopf-Klassiker (Don Gapen) für Groppen. Im Original zusätzlich Flügel und Schwanz aus Truthahnfeder.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."], [["body"], "Goldtinsel-Körper wickeln."],
      [["wing"], "Unterflügel aus Haar einbinden."], [["head"], "Rehhaar spinnen, Kopf trimmen."]]);
  },
  zonker: f => {
    off(f, "tail");
    tag(f, "Kaninchenstreifen-Streamer (Dan Byford). Im Baukasten Bucktail statt Kaninchenstreifen.");
    steps(f, [[["hook", "thread", "weight"], "Haken einspannen, Faden anlegen, Beschwerungsdraht wickeln."], [["body"], "Tinsel-Körper wickeln."],
      [["wing", "head"], "Kaninchenstreifen als Flügel aufbinden, Kopf formen und abbinden."]]);
  },
  sculpin: f => {
    f.steps[0] = { de: "Haken einspannen, Faden anlegen, Bleiaugen einbinden." };
    f.steps[3] = { de: "Flügel aufsetzen, Rehhaar spinnen und den Kopf trimmen." };
  },
  woolyworm: f => { f.name = "Woolly Worm"; tag(f, "Gepalmerter Vorfahr des Woolly Buggers."); },
  mickeyfinn: f => {
    set(f, "thread", { color: "black" }); set(f, "head", { color: "black" }); set(f, "rib", { material: "silverw", color: "silver" });
    tag(f, "Rot-gelber Bucktail-Klassiker. Im Original Flügel gelb und rot geschichtet.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["body", "rib"], "Tinsel-Körper wickeln, Silberdraht gegenwickeln."],
      [["wing", "head"], "Bucktail gelb, rot, gelb aufbinden, Kopf formen und abbinden."]]);
  },
  blackghost: f => { set(f, "hackle", { color: "yellow" }); tag(f, "Maine-Streamer von Herbert Welch."); },
  grayghost: f => { set(f, "body", { color: "orange" }); set(f, "thread", { color: "black" }); set(f, "head", { color: "black" }); },
  eggleech: f => { set(f, "head", { material: "thread", color: "black" }); },
  bunnyleech: f => {
    off(f, "wing");
    tag(f, "Pulsierender Kaninchenstreifen-Egel. Im Baukasten Marabou und Chenille statt Kaninchenstreifen.");
    steps(f, [[["hook", "thread", "weight"], "Haken einspannen, Faden anlegen, Beschwerungsdraht wickeln."], [["tail"], "Kaninchenstreifen als Schwanz einbinden."],
      [["body"], "Kaninchenstreifen nach vorn wickeln."], [["head"], "Kopf formen und abbinden."]]);
  },
  sexdungeon: f => {
    off(f, "wing"); set(f, "weight", { material: "dumbbell" }); set(f, "body", { material: "dubbing_syn", color: "olive" }); set(f, "hackle", { color: "olive" });
    tag(f, "Gegliederter Streamer von Kelly Galloup. Im Baukasten nur ein Haken.");
    steps(f, [[["hook", "thread", "weight"], "Haken einspannen, Faden anlegen, Bleiaugen einbinden."], [["tail"], "Schwanz einbinden."],
      [["body", "hackle"], "Körper dubben, Hechel palmern."], [["head"], "Rehhaar spinnen und den Kopf trimmen."]]);
  },
  sparkleminnow: f => {
    off(f, "wing"); set(f, "tail", { material: "marabou", color: "olive" }); set(f, "body", { material: "dubbing_syn", color: "olive" });
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["tail"], "Marabou und etwas Flash als Schwanz einbinden."],
      [["body", "head"], "Glitzer-Dubbing in einer Schlaufe zum Körper wickeln, abbinden."]]);
  },
  kreelex: f => {
    set(f, "weight", { material: "dumbbell" });
    tag(f, "Minimalistischer Flash-Streamer (Chuck Kraft), läuft mit der Hakenspitze nach oben.");
    steps(f, [[["hook", "thread", "weight"], "Haken einspannen, Faden anlegen, Bleiaugen einbinden."], [["tail"], "Flash einbinden."],
      [["body"], "Körper wickeln."], [["wing", "head"], "Flash oben und unten aufbinden, Kopf formen und abbinden."]]);
  },
  dahlberg: f => {
    off(f, "wing");
    tag(f, "Tauchender Rehhaar-Köder (Larry Dahlberg). Im Original ohne Körper.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["tail"], "Marabou und Hechelfedern als Schwanz einbinden."],
      [["body"], "Körper wickeln."], [["head"], "Rehhaar spinnen, Kopf mit Tauchkragen trimmen."]]);
  },
  deceiver: f => tag(f, "Köderfisch-Streamer von Lefty Kreh. Im Original Kragen aus Bucktail rundum."),
  coneheadmuddler: f => {
    set(f, "wing", { material: "bucktail", color: "tan", style: "streamer" });
    tag(f, "Muddler mit Konuskopf für die Tiefe.");
    f.steps[3] = { de: "Unterflügel aus Haar einbinden, Rehhaar spinnen und den Kopf trimmen." };
  },
  slumpbuster: f => {
    off(f, "tail"); set(f, "rib", { material: "copperw", color: "copper" });
    tag(f, "Conehead-Streamer von John Barr. Im Baukasten Bucktail statt Pine-Squirrel-Streifen.");
    steps(f, [[["bead", "hook", "thread", "weight"], "Perle aufziehen, Haken einspannen, Faden anlegen, Beschwerungsdraht wickeln."],
      [["body", "rib"], "Körper wickeln, Kupferdraht gegenwickeln."], [["wing", "head"], "Pine-Squirrel-Streifen als Flügel aufbinden, Kragen wickeln, abbinden."]]);
  },
  complextwist: f => {
    off(f, "rib"); set(f, "hook", { size: 4 });
    tag(f, "Bugger mit verdrillter Chenille-Schlappen-Wicklung.");
    steps(f, [[["bead", "hook", "thread"], "Perle aufziehen, Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."],
      [["body", "hackle"], "Chenille und Schlappen zusammen verdrillen und nach vorn wickeln."], [["head"], "Kopf formen und abbinden."]]);
  },
  homeinvader: f => {
    tag(f, "Streamer von Doug McKnight aus gestaffelten Marabou- oder Fuchshaarbüscheln. Im Baukasten vereinfacht.");
    f.steps[0] = { de: "Haken einspannen, Faden anlegen, Bleiaugen einbinden." };
  },
  circuspeanut: f => {
    off(f, "wing"); set(f, "body", { color: "olive" });
    tag(f, "Gegliederter Streamer von Russ Maddin. Im Baukasten nur ein Haken, ohne Gummibeine.");
    steps(f, [[["hook", "thread", "weight"], "Haken einspannen, Faden anlegen, Bleiaugen einbinden."], [["tail"], "Schwanz einbinden."],
      [["body", "hackle"], "Körper wickeln, Hechel palmern."], [["head"], "Kopf formen und abbinden."]]);
  },
  meatwhistle: f => {
    off(f, "weight"); set(f, "hook", { material: "jig", size: 4 }); set(f, "body", { material: "tinsel", color: "copper" });
    set(f, "rib", { material: "copperw", color: "copper" });
    tag(f, "Jig-Streamer von John Barr. Im Original Flügel aus Kaninchenstreifen und Gummibeine.");
    steps(f, [[["bead", "hook", "thread"], "Konus aufziehen, Jig-Haken einspannen, Faden anlegen."], [["tail"], "Schwanz einbinden."],
      [["body", "rib", "hackle"], "Körper wickeln, Draht gegenwickeln, Kragen wickeln."], [["head"], "Abbinden."]]);
  },
  thinmint: f => { set(f, "body", { material: "peacock", color: "peacock" }); set(f, "hackle", { color: "brown" }); tag(f, "Bugger mit dreifarbigem Marabouschwanz und Pfauenkörper."); },
  jjspecial: f => { set(f, "tail", { color: "brown" }); set(f, "body", { color: "brown" }); tag(f, "Bugger von Jimmy Jones (Jackson, Wyoming). Im Original mit Gummibeinen."); },
  crystalbugger: f => {
    off(f, "rib"); tag(f, "Bugger mit glitzerndem Crystal-Chenille-Körper.");
    f.stepParts[2] = ["body"]; f.steps[2] = { de: "Crystal-Chenille wickeln." };
  },
  autumnsplendor: f => {
    off(f, "wing"); set(f, "tail", { color: "brown" }); set(f, "hackle", { color: "grizzly" }); set(f, "rib", { material: "copperw", color: "copper" });
    tag(f, "Goldbrauner Streamer von Tim Heng. Im Original mit Gummibeinen und zwei gefärbten Grizzly-Hecheln.");
    steps(f, [[["bead", "hook", "thread", "weight"], "Perle aufziehen, Haken einspannen, Faden anlegen, Beschwerungsdraht wickeln."], [["tail"], "Marabou-Schwanz einbinden."],
      [["body", "rib"], "Körper wickeln, Kupferdraht gegenwickeln."], [["hackle", "head"], "Hechel palmern, Kopf abbinden."]]);
  },
  maraboumuddler: f => {
    tag(f, "Muddler mit Marabou-Flügel; im Baukasten als Bucktail dargestellt.");
    f.steps[3] = { de: "Marabou-Flügel einbinden, Rehhaar spinnen und den Kopf trimmen." };
  },
  minidungeon: f => {
    set(f, "weight", { material: "dumbbell" }); set(f, "body", { material: "dubbing_syn", color: "tan" });
    tag(f, "Kompakter gegliederter Streamer (Kelly Galloup). Im Baukasten nur ein Haken.");
    f.steps[0] = { de: "Haken einspannen, Faden anlegen, Bleiaugen einbinden." };
    f.steps[3] = { de: "Hechel und Flügel einbinden, Rehhaar spinnen und den Kopf trimmen." };
  },
  foamant: f => tag(f, "Schwarze Schaumstoff-Ameise für den Sommer."),
  hawthorn: f => {
    set(f, "hackle", { color: "black" }); set(f, "hook", { size: 14 });
    tag(f, "Märzfliege (Bibio marci) mit hängenden schwarzen Beinen, fliegt Ende April bis Mitte Mai.");
  },
  barrsemerger: f => {
    off(f, "wing");
    tag(f, "Emerger von John Barr mit Flügeldecke aus Hechelfasern.");
    steps(f, [[["hook", "thread"], "Haken einspannen, Faden anlegen."], [["tail"], "Schwanzfasern einbinden."], [["body"], "Schlanken Körper dubben."],
      [["thorax", "head"], "Dunkelgraue Hechelfasern einbinden, Thorax grau dubben, Fasern als Flügeldecke vorlegen, Spitzen als Beine."]]);
  },
  cdcspent: f => tag(f, "Flach liegender Spinner mit CDC-Flügeln für den Spinnerfall."),
  stimiduo: f => { f.steps = f.steps.map(s => ({ de: s.de.replace("Elchhaar", "Elkhaar") })); },
};
module.exports = { C };
