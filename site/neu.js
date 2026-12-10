"use strict";
/* Muster-Atlas, Probe & Wasserqualität, Beute der Fische, Offline-Modus */

/* ============ MUSTER-ATLAS ============ */
const PATTERNS = [
  ["Pheasant Tail", "Nymphe", "Schlanke Eintagsfliegen-Nymphen (Baetis, Sumpfeintagsfliegen)", "#12–18", "ganzjährig, Standardnymphe", ["baetidae", "leptophlebiidae"], "pheasant-tail", "ptn"],
  ["Gold Ribbed Hare’s Ear", "Nymphe", "Kriecher, Klammerer und Köcherfliegenlarven: ein Allrounder", "#10–16", "ganzjährig", ["ephemerellidae", "heptageniidae", "limnephilidae"], "hares-ear"],
  ["Prince Nymph", "Nymphe", "Vor allem Attraktor; groß gebunden auch Steinfliegennymphe", "#10–14", "Frühjahr, leicht getrübtes Wasser", ["perlodidae", "perlidae"], "", "prince"],
  ["Copper John", "Nymphe", "Eintagsfliegen-Nymphen; Kupferdraht und Kugelkopf, sinkt schnell", "#12–18", "tiefe Pools, schnelle Strömung, Hochwasser", ["baetidae", "heptageniidae"], "", "copperjohn"],
  ["Zebra Midge", "Nymphe", "Zuckmückenlarve und -puppe", "#16–22", "ganzjährig, im Winter besonders wichtig", ["midge_larva", "midge_pupa"], "zebra-midge", "zebra"],
  ["Perdigon", "Nymphe", "Schlanke Nymphen, Zuckmückenlarven; sehr schlank und schwer, sinkt schnell", "#12–18", "Euronymphing, Strömung", ["baetidae", "midge_larva"], "", "perdigon"],
  ["Frenchie", "Nymphe", "Eintagsfliegen-Nymphen, Pheasant-Tail-Variante mit auffälligem Punkt", "#14–18", "Euronymphing, klares Wasser", ["baetidae"], "", "frenchie"],
  ["Czech Nymph", "Nymphe", "Freilebende Köcherfliegenlarven und Flohkrebse; schwer, gerippt", "#8–14", "schnelles Wasser, Tightline", ["rhyacophilidae", "hydropsychidae", "gammarus"], "", "czech"],
  ["Flohkrebs (Scud)", "Nymphe", "Gammarus: halbmondförmig, grau-oliv bis orange", "#12–16", "kalkreiche Bäche, Krautbänke, ganzjährig", ["gammarus"], "", "scud"],
  ["Kaufmann’s Stonefly", "Nymphe", "Große Steinfliegen-Nymphe, flach und dunkel", "#6–10", "vor und während des Steinfliegenschlupfs", ["perlidae", "pteronarcyidae"], ""],
  ["Damselfly Nymph", "Nymphe", "Kleinlibellenlarve, schlank mit Schwanzblättchen", "#10–12", "Sommer, Krautbänke, Seen", ["zygoptera"], "", "damsel"],
  ["San Juan Worm", "Nymphe", "Würmer; wirkt besonders nach Regen und bei trübem Wasser", "#10–14", "nach Regen, Hochwasser", [], "san-juan-worm", "sanjuan"],
  ["Partridge & Orange", "Nassfliege", "Emerger und aufsteigende Nymphe (Soft Hackle)", "#12–16", "Schlupf, Swing am Ende der Drift", ["baetidae", "ephemerellidae"], "partridge-orange", "partridgeorange"],
  ["Klinkhamer", "Emerger", "Emerger, Zuckmücke und Köcherfliege im Oberflächenfilm", "#10–18", "Schlupf, ruhige Strecken", ["baetidae", "midge_pupa", "limnephilidae"], "klinkhamer", "klinkhammer"],
  ["Barr’s Emerger", "Emerger", "Baetis/BWO-Emerger", "#16–20", "kühle, bedeckte Tage, Herbst und Frühjahr", ["baetidae"], ""],
  ["RS2", "Emerger", "Winzige Baetis- und Zuckmücken-Emerger", "#20–24", "selektive Fische, klares Wasser", ["baetidae", "midge_pupa"], "", "rs2"],
  ["Sparkle Pupa", "Puppe", "Aufsteigende Köcherfliegenpuppe mit Luftblase", "#12–16", "Köcherfliegenschlupf, Swing", ["limnephilidae", "hydropsychidae"], "sparkle-pupa"],
  ["Griffith’s Gnat", "Trockenfliege", "Zuckmücken im Cluster; sichtbar und dennoch klein", "#18–22", "ruhige Pools, kalte Tage", ["midge_adult"], "griffiths-gnat"],
  ["Adams", "Trockenfliege", "Allgemeine graue Eintagsfliege", "#12–18", "ganzjährig, wenn nichts Genaueres bekannt", ["baetidae", "ephemerellidae"], "adams", "adams_std"],
  ["Parachute Adams", "Trockenfliege", "Wie Adams, liegt tiefer im Film, gut sichtbar", "#12–20", "ruhige bis mittlere Strömung", ["baetidae", "ephemerellidae"], "", "adams"],
  ["BWO Comparadun", "Trockenfliege", "Baetis-Dun, ohne Hackle, im Film", "#16–20", "Herbst und Frühjahr, kühle Tage", ["baetidae"], "", "comparadun"],
  ["CDC Spent Spinner", "Spinner", "Spinner mit flachen Flügeln im Film", "#12–18", "Abend, Spinnerfall", ["baetidae", "ephemerellidae", "heptageniidae"], "cdc-spinner"],
  ["Rusty Spinner", "Spinner", "Rostfarbener Spinner vieler Eintagsfliegen", "#14–18", "Abend, Spinnerfall", ["baetidae", "heptageniidae"], "", "rustyspinner"],
  ["Light Cahill", "Trockenfliege", "Helle, cremefarbene Eintagsfliegen im Sommer", "#12–16", "Sommerabende", ["heptageniidae"], "", "cahill"],
  ["Elk Hair Caddis", "Trockenfliege", "Adulte Köcherfliege; schwimmt auch in rauem Wasser", "#12–18", "Sommer, Abend, mit Skitter", ["limnephilidae", "brachycentridae", "hydropsychidae"], "elk-hair-caddis", "caddis"],
  ["Goddard Caddis", "Trockenfliege", "Adulte Köcherfliege, Hirschhaar-Körper, sehr schwimmfähig", "#10–14", "Köcherfliegenschlupf, schnelles Wasser", ["limnephilidae"], "", "goddard"],
  ["Stimulator", "Trockenfliege", "Große Steinfliegen und Köcherfliegen, auch Attraktor und Indikator", "#6–12", "Sommer, Dry-Dropper", ["perlidae", "limnephilidae"], "stimulator", "stimulator"],
  ["Royal Wulff", "Attraktor", "Kein genaues Insekt; sichtbar, schwimmt gut in rauer Strömung", "#8–16", "Gebirgsbäche, Taschenwasser", [], "", "wulff"],
  ["Humpy", "Attraktor", "Pocketwater-Fliege, hoch schwimmend, gut sichtbar", "#10–16", "Taschenwasser und Riffles", [], "", "humpy"],
  ["Foam Ant", "Terrestrial", "Ameise", "#14–18", "Sommer und Spätsommer, Ufer", ["lasius", "alate"], "foam-ant"],
  ["Foam Beetle", "Terrestrial", "Käfer", "#12–16", "Sommer, bewachsene Ufer", ["coccinellidae", "phyllopertha"], "", "beetle"],
  ["Dave’s Hopper", "Terrestrial", "Heuschrecke", "#8–12", "Sommer, windige Tage, Wiesenufer", ["caelifera", "tettigonia"], ""],
  ["Hawthorn Fly", "Terrestrial", "Märzfliege (Bibio): schwarz, lange Beine", "#12–14", "Frühjahr (April, Mai), windige Tage", ["bibio"], ""],
  ["Woolly Bugger", "Streamer", "Fischbrut, Egel, Libellenlarven", "#4–10", "Hochwasser, große Fische, kaltes Wasser", ["leech", "anisoptera"], "woolly-bugger", "woolly"],
  ["Muddler Minnow", "Streamer", "Koppe (Groppe) und große Heuschrecke", "#4–10", "Dämmerung, trübes Wasser", ["caelifera"], "", "muddler"]
];

/* ============ PROBE & WASSERQUALITÄT ============ */
const KICK_STEPS = [
  "Prüfe vorher die Regeln: Das Entnehmen von Tieren aus dem Wasser kann eingeschränkt sein. In Bayern z. B. erstreckt sich das Fischereirecht auch auf Fischnährtiere, in Schottland ist das Stören von Laichbetten verboten. Frage den Bewirtschafter.",
  "Wähle eine Stelle mit Kies oder Steinen in Strömung. Stelle das Netz flussabwärts von dir senkrecht auf den Grund, die Öffnung gegen die Strömung. Du stehst direkt oberhalb des Netzes.",
  "Wirble mit den Füßen den Boden etwa einen Meter oberhalb des Netzes auf (kicken), etwa 20 bis 30 Sekunden. Die Tiere treiben ins Netz.",
  "Kippe den Inhalt in eine helle Schale mit sauberem Wasser. So erkennst du Größe, Form und Farbe.",
  "Vergleiche die häufigsten Tiere mit den Fliegen in deiner Box. Du brauchst keinen Artnamen, nur Größe, Form und Farbe.",
  "Setze alle Tiere sofort zurück ins Wasser, geschützte Arten (Krebse, Muscheln) sofort."
];
const KICK_MAP = [
  ["Schlanke Nymphe, 3 Schwanzfäden, schwimmt flink", "Eintagsfliege (z. B. Baetis)", "Pheasant Tail #16–20"],
  ["Flache, breite Nymphe unter Steinen, 2–3 Schwanzfäden", "Klammerer (Heptageniidae)", "Hare’s Ear oder flache Nymphe #10–14"],
  ["Robuste Nymphe, ruppiges Aussehen, zwischen Steinen", "Kriecher (Ephemerellidae)", "Hare’s Ear #12–16"],
  ["Larve im Köcher aus Sand oder Steinchen", "Köcherfliege (z. B. Limnephilidae)", "Köcherlarven-Imitation #10–14"],
  ["Grüne oder gelbliche Larve ohne Köcher", "Freilebende Köcherfliege (Rhyacophila)", "Czech Nymph, Green Rock Worm #10–14"],
  ["Große, kräftige Nymphe mit 2 Schwanzfäden", "Steinfliege", "Stonefly Nymph #6–10"],
  ["Seitlich gedrückt, krümmt sich, hüpft", "Flohkrebs (Gammarus)", "Scud #12–16"],
  ["Rote oder helle Würmchen", "Zuckmückenlarven", "Zebra Midge #16–20"],
  ["Flach, grau, viele Beine", "Wasserassel", "Isopod / Scud in grau"]
];
const AMPEL = [
  ["Empfindlich (gute Wasserqualität)", "Steinfliegen allgemein, Klammerer (Heptageniidae), Kriecher (Ephemerellidae), viele Köcherfliegen (z. B. Rhyacophilidae, Brachycentridae)"],
  ["Mittel (breite Toleranz)", "Schwimmer (Baetidae), Netzbauer (Hydropsychidae), Köcherbauer (Limnephilidae, mittel bis empfindlich), Flohkrebse"],
  ["Tolerant (belastete oder schlammige Strecken)", "Rote Zuckmückenlarven (Chironomus), Wasserasseln, Egel, Schlammröhrenwürmer"]
];
const SAPRO = [
  ["I", "unbelastet bis sehr gering belastet", "unter 1,5", "Perla marginata (Steinfliege, 1,2); Epeorus assimilis (Eintagsfliege, 1,3)"],
  ["I–II", "gering belastet", "1,5–1,8", "–"],
  ["II", "mäßig belastet", "1,8–2,3", "Brachycentrus subnubilus (Köcherfliege, 2,0); Gammarus roeseli (Flohkrebs, 2,2)"],
  ["II–III", "kritisch belastet", "2,3–2,7", "–"],
  ["III", "stark verschmutzt", "2,7–3,2", "Wasserassel Asellus aquaticus (2,8); Eintags-, Stein- und Köcherfliegen fehlen meist"],
  ["III–IV", "sehr stark verschmutzt", "3,2–3,5", "Rote Zuckmückenlarve Chironomus plumosus (3,4)"],
  ["IV", "übermäßig verschmutzt", "3,5–4,0", "–"]
];

/* ============ BEUTE DER FISCHE ============ */
const PREY = [
  {k: "bachforelle", t: "Bachforelle", lead: "Opportunist: frisst, was in der Drift ankommt und mit wenig Aufwand zu fangen ist.",
   stand: "Strömungskanten, hinter Steinen, unter Ufern. Größere Fische stehen mit Deckung im Rücken.",
   food: "In nahrungsreichen Bächen stammt der Hauptteil der Beute aus dem Wasser: Eintagsfliegen, Zweiflügler (Zuckmücken und andere), Krebse. In Seen und Stauräumen spielen Fische und Krebse eine größere Rolle. Große Forellen fressen zunehmend Fische, Krebse und große Insekten.",
   season: "Spätsommer: weniger Wasserinsekten, mehr Landinsekten (Ameisen, Käfer, Heuschrecken). Winter: Nymphen und Zuckmücken. Frühjahr und Herbst: Baetis und andere Eintagsfliegen.",
   tips: "Größe und Silhouette zuerst, dann Muster. Prüfe, was treibt, bevor du die Fliege wählst.",
   src: "Quelle: allgemeine Fachliteratur; keine einzelne Studie geprüft"},
  {k: "regenbogen", t: "Regenbogenforelle", lead: "In Mitteleuropa meist besetzt. Sehr aktiv, nimmt auch auffällige Fliegen.",
   stand: "Schnelleres, freies Wasser, Strömungszungen, Pool-Einläufe.",
   food: "Wie die Bachforelle: Insektenlarven, Zuckmücken, Flohkrebse, Landinsekten, kleine Fische. Besetzte Fische nehmen nach dem Besatz zunächst oft alles Auffällige, später werden sie selektiver.",
   season: "Frühjahr: Nymphen, Streamer; Sommer: Trockenfliegen und Terrestrials; Herbst: Baetis.",
   tips: "Gröberes Tippet und größere Muster sind eher möglich als bei Bachforelle oder Äsche.",
   src: "Quelle: allgemeine Erfahrung; keine gewässerspezifische Studie geprüft"},
  {k: "aesche", t: "Äsche", lead: "Feiner Fresser mit vielen kleinen Aufnahmen, steht oft im offenen Wasser.",
   stand: "Run und Pool, freie Strömung, tiefere Strecken. Steigt zum Futter senkrecht auf.",
   food: "Überwiegend Wasserinsekten. In Untersuchungen wurden aus der Drift vor allem Eintagsfliegen bevorzugt gefressen. Sie nimmt auch Bodentiere (Köcherfliegenlarven, Schnecken und Muscheln, Krebstiere). Landinsekten ergänzen die Nahrung, besonders im Spätsommer. Ein einzelner Fisch ist oft auf nur 2–3 Beutetypen fixiert.",
   season: "Ändert sich mit Saison, Alter und Fluss. Ältere Äschen fressen mehr am Boden.",
   tips: "Auf Eintagsfliegen-Schlupf und -Spinnerfall setzen. Kleine Fliegen, feines Tippet, sauber präsentieren. Wenn sie ablehnt: Größe und Silhouette prüfen.",
   src: "Quelle: Nature Scientific Reports (2019) und weitere Arbeiten zur Äschenernährung"},
  {k: "barbe", t: "Barbe", lead: "Grundfresser mit unterständigem Maul, wühlt im Kies.",
   stand: "Schnelle Kiesbänke und Rinnen, hinter Steinen. Oft in Gruppen.",
   food: "Vorwiegend Bodentiere: kleine Krebse, Insektenlarven, Muscheln, Eintags- und Zuckmückenlarven. Junge Fische fressen viele Zuckmückenlarven und Kieselalgen.",
   season: "Wärmere Monate: aktiv am Grund. Im Winter oft in großen Gruppen in ruhigeren Abschnitten.",
   tips: "Beschwerte Nymphe oder Streamer am Grund. Trockenfliegen spielen selten eine Rolle.",
   src: "Quellen: FishBase, Wikipedia (Barbus barbus), Studien zu Barben"},
  {k: "doebel", t: "Döbel", lead: "Allesfresser mit großem Maul, nimmt auch große Fliegen.",
   stand: "Unter Überhängen und Bäumen, in Pool-Köpfen, im Schatten.",
   food: "Wasser- und Landinsekten, Pflanzenteile, Fische und andere Kleintiere. Junge Fische fressen gemischt in flachen Uferzonen, große vor allem Flohkrebse und Kleinfische, gelegentlich Flusskrebse.",
   season: "Spätsommer: Heuschrecken und Käfer wirken gut.",
   tips: "Hopper, Käfer, Nymphen, kleine Streamer. Vorsichtig anschleichen: Döbel sind scheu.",
   src: "Quellen: Wikipedia (Squalius cephalus), Fachartikel zur Ernährung"}
];

(function neuPages() {
  const E = esc;
  const pill = id => GROUP_BY_ID[id] ? `<button type="button" class="pill" data-open="${id}">${E(GROUP_BY_ID[id].de)}</button>` : "";
  const openDelegate = el => el.addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); });
  const fold = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  /* ---------- Atlas ---------- */
  /* Verknüpfung Atlas <-> Baukasten: fehlende Zuordnungen ergänzen, alle weiteren Baukasten-Muster als eigene Zeilen anhängen */
  const BFLY = {"Gold Ribbed Hare’s Ear": "hares", "Kaufmann’s Stonefly": "kaufmannstone", "Barr’s Emerger": "barrsemerger", "Sparkle Pupa": "caddispupa", "Griffith’s Gnat": "griffith", "CDC Spent Spinner": "cdcspent", "Foam Ant": "foamant", "Dave’s Hopper": "daveshopper", "Hawthorn Fly": "hawthorn"};
  /* Atlas-Angaben für alle Baukasten-Muster, die nicht in PATTERNS stehen: [Typ, Imitiert, Haken, Einsatz, Gruppen] */
  const BINFO = {
    cdcdun: ["Trockenfliege", "Eintagsfliegen-Dun mit CDC-Flügel, sehr natürlich im Film", "#14–20", "ruhiges Wasser, selektive Fische", ["baetidae", "ephemerellidae"]],
    bwo: ["Trockenfliege", "Blue Winged Olive: olivgraue Baetis- und Serratella-Duns", "#16–22", "kühle, bedeckte Tage im Frühjahr und Herbst", ["baetidae", "ephemerellidae"]],
    pmd: ["Trockenfliege", "Pale Morning Dun: helle, gelbliche Ephemerella-Duns", "#14–18", "Sommer, späte Vormittage", ["ephemerellidae"]],
    marchbrown: ["Trockenfliege", "Märzbraune: große braune Klammerer-Duns (Rhithrogena, Ecdyonurus)", "#12–14", "März bis Mai, mittags", ["heptageniidae"]],
    quillgordon: ["Trockenfliege", "Frühe graue Eintagsfliege (Epeorus)", "#12–14", "Frühjahr, erste Schlüpfe", ["heptageniidae"]],
    hendrickson: ["Trockenfliege", "Rötlich-grauer Ephemerella-Dun", "#12–14", "April bis Mai, Nachmittag", ["ephemerellidae"]],
    greendrake: ["Trockenfliege", "Große Maifliege (Ephemera danica)", "#8–12", "Mai bis Juni, Maifliegenschlupf", ["ephemeridae"]],
    yellowsally: ["Trockenfliege", "Gelbe kleine Steinfliegen (Isoperla, Chloroperla)", "#14–16", "Mai bis Juli, abends", ["chloroperlidae", "perlodidae"]],
    blackgnat: ["Trockenfliege", "Kleine schwarze Fliegen, Märzfliege, Zuckmücken", "#16–20", "Frühjahr, windige Tage", ["bibio", "midge_adult"]],
    mosquito: ["Trockenfliege", "Mücken und kleine graue Fliegen", "#14–18", "Sommer, Bäche und Seen", ["midge_adult"]],
    sparkledun: ["Emerger", "Schlüpfende Eintagsfliege mit Larvenhülle", "#14–20", "Schlupf, glatte Strecken", ["baetidae", "ephemerellidae"]],
    xcaddis: ["Emerger", "Schlüpfende Köcherfliege mit Puppenhülle", "#14–18", "Köcherfliegenschlupf, abends", ["hydropsychidae", "brachycentridae"]],
    trico: ["Spinner", "Winzige Tricos und Kleine Weiße beim Spinnerfall", "#20–24", "Sommermorgen, Spinnerfall", ["leptohyphidae", "caenidae"]],
    coachman: ["Attraktor", "Kein bestimmtes Insekt: klassischer Attraktor mit rotem Band", "#10–16", "Gebirgsbäche, Erkunden", []],
    greywulff: ["Attraktor", "Große graue Eintagsfliegen (ursprünglich Gray Drakes), schwimmt in rauem Wasser", "#10–14", "Gebirgsbäche", ["siphlonuridae", "ephemeridae"]],
    irresistible: ["Attraktor", "Sehr schwimmfähiger, gesponnener Hirschhaar-Körper (Joe Messinger); Attraktor, auch Eintagsfliegen", "#10–16", "Taschenwasser, Dry-Dropper", []],
    globug: ["Attraktor", "Fischei", "#10–16", "Winter und Frühjahr, zur Laichzeit", []],
    chernobyl: ["Terrestrial", "Große Heuschrecken (Mormon Cricket) und Steinfliegen; trägt eine schwere Nymphe", "#6–10", "Sommer, Dry-Dropper", ["caelifera", "tettigonia", "perlidae"]],
    flyingant: ["Terrestrial", "Fliegende Ameisen beim Schwärmflug", "#14–18", "Spätsommer, schwüle Tage", ["alate"]],
    stimiduo: ["Terrestrial", "Heuschrecke aus Schaumstoff", "#8–12", "Sommer, Wiesenufer", ["caelifera", "tettigonia"]],
    renegade: ["Trockenfliege", "Allround-Fliege mit zwei Hecheln, nass oder trocken", "#12–18", "Gebirgsbäche, Seen", []],
    ptsofthackle: ["Nassfliege", "Aufsteigende Eintagsfliegen-Nymphe mit Rebhuhn-Hechel", "#12–16", "Schlupf, Swing am Ende der Drift", ["baetidae"]],
    woolyworm: ["Nassfliege", "Ursprünglich Bärenspinner-Raupe (Woolly Bear); heute große Larven von Steinfliegen und Libellen", "#6–12", "Seen, Gebirgsbäche", ["perlidae", "anisoptera"]],
    flashpt: ["Nymphe", "Eintagsfliegen-Nymphe; der Glitzerrücken soll die Gasblase schlupfbereiter Nymphen andeuten (Händlerangabe)", "#14–18", "ganzjährig, vor allem vor dem Schlupf", ["baetidae", "leptophlebiidae"]],
    flashhares: ["Nymphe", "Kriecher und Klammerer; der Glitzerrücken soll die Gasblase schlupfbereiter Nymphen andeuten (Händlerangabe)", "#10–16", "ganzjährig", ["ephemerellidae", "heptageniidae"]],
    hotspotpt: ["Nymphe", "Pheasant Tail mit leuchtendem Thorax (Hotspot)", "#14–18", "klares Wasser", ["baetidae"]],
    twobit: ["Nymphe", "Eintagsfliegen-Nymphe mit zwei Kugeln, sinkt sehr schnell", "#14–18", "tiefe, schnelle Rinnen", ["baetidae", "heptageniidae"]],
    jignymph: ["Nymphe", "Schwere Jig-Nymphe: Eintagsfliegen-Nymphen am Grund", "#12–18", "Euronymphing, tiefe Strömung", ["baetidae", "heptageniidae"]],
    duracell: ["Nymphe", "Jig-Nymphe mit Glitzerkörper und CDC-Kragen, Euro-Muster", "#12–16", "Euronymphing, Herbst", ["baetidae"]],
    blowtorch: ["Nymphe", "Jig-Nymphe mit Glitzerkörper und zwei orangen Hotspots (Schwanz und Kragen), Attraktor", "#12–16", "Euronymphing, trübes Wasser", ["baetidae"]],
    rainbowwarrior: ["Nymphe", "Attraktor-Nymphe (Lance Egan); kann Zuckmückenpuppen, Flohkrebse oder Wasserasseln andeuten", "#16–20", "Staustrecken", ["midge_pupa", "gammarus", "asellus"]],
    wd40: ["Nymphe", "Zuckmückenpuppe und kleine Baetis-Emerger", "#18–22", "Winter, ruhige Strecken", ["midge_pupa", "baetidae"]],
    brassie: ["Nymphe", "Zuckmückenlarve aus Kupferdraht, sinkt schnell", "#16–22", "Winter, Staustrecken", ["midge_larva"]],
    discomidge: ["Nymphe", "Glitzernde Zuckmückenpuppe (wird auch als Larve gefischt)", "#18–22", "Winter, klares Wasser", ["midge_pupa", "midge_larva"]],
    serendipity: ["Nymphe", "Zuckmücken- und Köcherfliegenpuppe", "#14–20", "Seen und Staustrecken", ["midge_pupa"]],
    rubberlegs: ["Nymphe", "Große Steinfliegennymphe mit Gummibeinen", "#6–12", "ganzjährig, tiefe schnelle Rinnen", ["perlidae", "pteronarcyidae"]],
    goldenstone: ["Nymphe", "Goldgelbe Steinfliegennymphe (Perla)", "#6–10", "Frühjahr bis Sommer, schnelles Wasser", ["perlidae"]],
    sowbug: ["Nymphe", "Wasserassel", "#14–18", "kalkreiche Bäche, Krautbänke, ganzjährig", ["asellus"]],
    caddislarva: ["Nymphe", "Köcherfliegenlarve ohne Köcher, grün oder creme", "#10–16", "ganzjährig, Strömung", ["rhyacophilidae", "hydropsychidae"]],
    birdsnest: ["Nymphe", "Struppige Allround-Nymphe: Köcherlarven und Eintagsfliegen", "#10–16", "ganzjährig", ["limnephilidae", "heptageniidae"]],
    waltsworm: ["Nymphe", "Unauffällige Allround-Nymphe: Flohkrebs, Köcherlarve, Eintagsfliegennymphe", "#10–16", "ganzjährig, Euronymphing", ["gammarus", "limnephilidae"]],
    sexywalts: ["Nymphe", "Walt's Worm mit Glanz: Flohkrebs und Köcherlarve", "#12–16", "Euronymphing", ["gammarus", "limnephilidae"]],
    mopfly: ["Nymphe", "Schnakenlarve (Tipula), große Köcherfliegenlarve; in Chartreuse auch Raupe", "#8–12", "Hochwasser, trübes Wasser", ["tipulidae", "limnephilidae"]],
    squirmy: ["Nymphe", "Wurm, sehr beweglich", "#10–14", "nach Regen, Hochwasser", []],
    clouser: ["Streamer", "Kleinfische und Brut, läuft mit der Hakenspitze nach oben", "#2–8", "Seen, tiefe Rinnen, Barsch und Hecht", []],
    zonker: ["Streamer", "Kleinfische; der Kaninchenstreifen bewegt sich lebendig", "#2–8", "Hochwasser, große Forellen", []],
    sculpin: ["Streamer", "Koppe (Groppe) am Grund", "#2–6", "Dämmerung, große Bachforellen", []],
    mickeyfinn: ["Streamer", "Klassischer Bucktail in Gelb und Rot: Kleinfische", "#6–10", "trübes Wasser, Bachforelle", []],
    blackghost: ["Streamer", "Klassischer Federstreamer: Kleinfische", "#4–10", "Seen, Dämmerung", []],
    grayghost: ["Streamer", "Klassischer Federstreamer: Stint (Smelt) und andere schlanke Kleinfische", "#2–8", "Seen, Frühjahr", []],
    eggleech: ["Streamer", "Egel mit Ei-Kopf", "#4–10", "Herbst und Winter, zur Laichzeit", ["leech"]],
    bunnyleech: ["Streamer", "Egel aus Kaninchenstreifen", "#4–10", "Seen, trübes Wasser", ["leech"]],
    sexdungeon: ["Streamer", "Großer Gelenkstreamer (Kelly Galloup): Koppe, Krebs, Kleinfisch", "#1/0 vorn, #2 hinten", "Hochwasser, große Bachforellen, Herbst", []],
    minidungeon: ["Streamer", "Kleiner Gelenkstreamer", "#4–6", "Herbst, Bachforellen", []],
    homeinvader: ["Streamer", "Einhaken-Streamer (Doug McKnight): Kleinfische, kleine Forellen, Koppen", "#2–6", "Herbst, große Forellen", []],
    circuspeanut: ["Streamer", "Gelenkstreamer (Russ Maddin): Koppe", "#6–8 (Original), größere Varianten üblich", "Herbst, trübes Wasser", []],
    sparkleminnow: ["Streamer", "Glitzernder Kleinfisch", "#4–8", "klares Wasser, sonnige Tage", []],
    kreelex: ["Streamer", "Blinkender Kleinfisch aus Flash", "#2–6", "trübes Wasser, Barsch und Forelle", []],
    dahlberg: ["Streamer", "Hirschhaar-Diver: Maus, Frosch oder Kleinfisch an der Oberfläche", "#2–6", "Hecht und Barsch, Abenddämmerung", []],
    deceiver: ["Streamer", "Beutefisch, im Süß- und Salzwasser", "#2–6", "Hecht, Meer", []],
    coneheadmuddler: ["Streamer", "Koppe und Heuschrecke, Kegelkopf sinkt", "#4–10", "Dämmerung, trübes Wasser", ["caelifera"]],
    maraboumuddler: ["Streamer", "Muddler mit Marabou-Schwanz: Koppe", "#4–10", "Dämmerung", []],
    slumpbuster: ["Streamer", "Kleinfische; Flügel und Kragen aus Eichhörnchen-Zonkerstreifen (Pine Squirrel)", "#4–10", "ganzjährig, Hochwasser", []],
    meatwhistle: ["Streamer", "Jig-Streamer: Krebs und Koppe", "#1/0–2", "Barsch, große Forellen", []],
    jjspecial: ["Streamer", "Bugger mit Gummibeinen: Kleinfische und Krebse", "#4–8", "Hochwasser, trübes Wasser", []],
    autumnsplendor: ["Streamer", "Braun-oranger Bugger mit Gummibeinen", "#4–8", "Herbst, Bachforellen", []],
    complextwist: ["Streamer", "Bugger-artiger Streamer: Chenille und zwei Schlappen-Federn zusammen verdrillt", "#2–4", "Hochwasser", []],
    thinmint: ["Streamer", "Woolly-Bugger-Variante: Koppe und andere Kleinfische", "#6–10", "Seen und Bäche", []],
    crystalbugger: ["Streamer", "Woolly Bugger mit Glitzerkörper", "#6–10", "ganzjährig", ["leech", "anisoptera"]],
    beadbugger: ["Streamer", "Woolly Bugger mit Kugelkopf", "#6–10", "ganzjährig", ["leech", "anisoptera"]]
  };
  let at = "Alle", aq = "", EXTRA = [], atLim = 24;
  /* Name wie im Baukasten, der alte Atlas-Name bleibt als Suchbegriff (Spalte 8) */
  const baseRows = () => PATTERNS.map(p => { const q = p.slice(); q[7] = p[7] || BFLY[p[0]] || ""; const f = typeof FB !== "undefined" && FB.FLIES.find(x => x.id === q[7]); if (f && f.name !== p[0]) { q[0] = f.name; q[8] = p[0]; } return q; });
  const allRows = () => baseRows().concat(EXTRA);
  function buildExtras() {
    if (typeof FB === "undefined") return;
    const used = new Set(baseRows().map(p => p[7]).filter(Boolean));
    EXTRA = FB.FLIES.filter(f => !used.has(f.id)).map(f => { const h = f.slots.find(s => s.type === "hook"); const i = BINFO[f.id]; return i ? [f.name, i[0], i[1], i[2], i[3], i[4].filter(g => GROUP_BY_ID[g]), "", f.id] : [f.name, FB.TYPES[f.type] || "", f.tag, h ? "#" + h.size : "", "", [], "", f.id]; }).sort((a, b) => a[0].localeCompare(b[0], "de"));
  }
  const typesOf = () => ["Alle", ...Array.from(new Set(allRows().map(p => p[1]).filter(Boolean)))];
  function drawAtlas() {
    buildExtras();
    $("#atTypes").innerHTML = typesOf().map(t => `<button type="button" class="chip-btn ${t === at ? "on" : ""}" data-at="${E(t)}">${E(t)}</button>`).join("");
    const q = fold(aq.trim());
    const list = allRows().filter(p => (at === "Alle" || p[1] === at) && (!q || fold(p.slice(0, 5).join(" ") + " " + (p[8] || "") + " " + p[5].map(g => GROUP_BY_ID[g] ? GROUP_BY_ID[g].de : "").join(" ")).includes(q)));
    $("#atCount").textContent = list.length + " Muster, alle auch im Baukasten";
    const shown = list.slice(0, atLim);
    $("#atBody").innerHTML = shown.map(p => `<tr><td data-label="Muster"><b>${E(p[0])}</b>${p[8] ? `<small class="at-alias">${E(p[8])}</small>` : ""}${p[6] ? ` <button type="button" class="pill" data-rec="${p[6]}">Rezept</button>` : ""}${p[7] ? ` <button type="button" class="pill" data-bfly="${p[7]}">Im Baukasten</button>` : ""}</td><td data-label="Typ">${E(p[1])}</td><td data-label="Imitiert">${E(p[2])}${p[5].length ? `<div class="pillrow">${p[5].map(pill).join("")}</div>` : ""}</td><td data-label="Haken">${E(p[3])}</td><td data-label="Einsatz">${E(p[4])}</td></tr>`).join("") || `<tr><td colspan="5">Kein Muster gefunden.</td></tr>`;
    const more = $("#atMore"); more.classList.toggle("hidden", list.length <= atLim); more.textContent = "Weitere " + Math.min(24, list.length - atLim) + " Muster anzeigen (" + (list.length - atLim) + " übrig)";
  }
  window.atlasRefresh = drawAtlas;
  window.atlasRowFor = id => { buildExtras(); return allRows().find(p => p[7] === id) || null; };
  window.atlasFind = name => { aq = name || ""; at = "Alle"; atLim = 24; const i = $("#atQ"); if (i) i.value = aq; drawAtlas(); showTab("atlas"); };
  $("#tab-atlas").innerHTML = `<div class="page-head"><h2>Muster-Atlas</h2><p>Bewährte Muster mit Typ, Imitation, Hakengröße und Einsatzzeit. Jedes Muster lässt sich im Baukasten nachbauen, bei vielen gibt es ein Binderezept.</p></div>
    <div class="filterbar"><div class="fb-row"><label class="sr" for="atQ">Muster suchen</label><input type="search" id="atQ" placeholder="Muster, Insekt oder Einsatz suchen …"></div><div class="fb-row pillrow" id="atTypes"></div></div>
    <p class="hint" id="atCount"></p>
    <div class="cal-wrap"><table class="cmp stack"><thead><tr><th>Muster</th><th>Typ</th><th>Imitiert</th><th>Haken</th><th>Einsatz</th></tr></thead><tbody id="atBody"></tbody></table></div>
    <button type="button" class="btn more-btn hidden" id="atMore"></button>
    <p class="hint">Hakengrößen sind Richtwerte. Als Orientierung: Größe und Silhouette zuerst, Farbe danach.</p>`;
  $("#atQ").addEventListener("input", e => { aq = e.target.value; atLim = 24; drawAtlas(); });
  $("#atTypes").addEventListener("click", e => { const b = e.target.closest("[data-at]"); if (b) { at = b.dataset.at; atLim = 24; drawAtlas(); } });
  $("#atMore").addEventListener("click", () => { atLim += 24; drawAtlas(); });
  openDelegate($("#tab-atlas")); drawAtlas();
  $("#tab-atlas").addEventListener("click", e => { const b = e.target.closest("[data-bfly]"); if (b) openBuilder(b.dataset.bfly); });

  /* ---------- Probe & Wasserqualität ---------- */
  const tb = (cols, rows) => `<div class="cal-wrap"><table class="cmp"><thead><tr>${cols.map(c => `<th>${E(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${E(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  $("#tab-probe").innerHTML = `<div class="page-head"><h2>Probe &amp; Wasserqualität</h2><p>Mit einem Netz in wenigen Minuten sehen, was im Wasser lebt, und daraus Fliege und Gewässerzustand ableiten.</p></div>
    <h3 class="sub">Kick-Sampling in 6 Schritten</h3>
    <ol class="steps">${KICK_STEPS.map(s => `<li>${E(s)}</li>`).join("")}</ol>
    <div class="flowhl"><b>Nicht in Laichgruben kicken:</b> Forellen laichen im Herbst und Winter, Äschen im Frühjahr im Kies. Aufgewühlte Kiesflächen ohne Algenbewuchs und flache Gruben sind meist Laichplätze: Lass sie in Ruhe.</div>
    <h3 class="sub">Was du findest und was du anbietest</h3>
    ${tb(["Das siehst du", "Das ist es", "Das bietest du an"], KICK_MAP)}
    <p class="hint">Nimm die Tiere, die am häufigsten sind und in der Größe passen. Der Fisch frisst, was massenhaft da ist.</p>
    <h3 class="sub">Was die Probe über das Wasser sagt</h3>
    <p>Eintags-, Stein- und Köcherfliegen (EPT) reagieren empfindlich auf Verschmutzung. Viele verschiedene EPT-Tiere deuten auf gute Wasserqualität hin. Überwiegen rote Zuckmückenlarven und Wasserasseln, ist die Strecke belastet oder schlammig.</p>
    ${tb(["Toleranz", "Gruppen"], AMPEL)}
    <p class="hint">Grobe Faustregel. Die Toleranz schwankt auch innerhalb der Gruppen; genauere Werte gibt es auf Familienebene.</p>
    <h3 class="sub">Beispiel: Saprobien-System (Gewässergüte nach Indikatorarten)</h3>
    ${tb(["Güteklasse", "Zustand", "Saprobienindex", "Beispiele"], SAPRO)}
    <p class="hint">Angaben nach dem Hessen-Verfahren (HLNUG). Die Grenzen sind gewässertypspezifisch und gelten nicht in allen Ländern gleich.</p>`;

  /* ---------- Beute ---------- */
  let pk = "bachforelle";
  function drawPrey() {
    const p = PREY.find(x => x.k === pk);
    $("#prBtns").innerHTML = PREY.map(x => `<button type="button" role="tab" data-pk="${x.k}" aria-selected="${x.k === pk}">${E(x.t)}</button>`).join("");
    $("#prCard").innerHTML = `<article class="stage-card"><div class="st-h"><h3>${E(p.t)}</h3></div><p class="lead2">${E(p.lead)}</p>
      <h4>Wo sie steht</h4><p>${E(p.stand)}</p>
      <h4>Was sie frisst</h4><p>${E(p.food)}</p>
      <h4>Im Jahresverlauf</h4><p>${E(p.season)}</p>
      <div class="flowhl"><b>So nutzt du es:</b> ${E(p.tips)}</div>
      <p class="hint">${E(p.src)}</p></article>`;
  }
  $("#tab-prey").innerHTML = `<div class="page-head"><h2>Beute der Fische</h2><p>Was frisst welcher Fisch, wo steht er und was heißt das für die Fliege?</p></div>
    <div class="stagebar" id="prBtns" role="tablist"></div><div id="prCard"></div>
    <div class="flowhl"><b>Grundregel:</b> Fische sind oft auf wenige Beutetypen fixiert. Zuerst herausfinden, was treibt oder im Netz ist (siehe Probe), dann Größe und Silhouette passend wählen.</div>
    <p class="hint">Quellen: <a href="https://www.nature.com/articles/s41598-019-55000-5" target="_blank" rel="noopener">Nature Scientific Reports: Äschenernährung</a> · <a href="https://fishbase.se/summary/4472" target="_blank" rel="noopener">FishBase: Barbe</a> · <a href="https://en.wikipedia.org/wiki/Squalius_cephalus" target="_blank" rel="noopener">Wikipedia: Döbel</a></p>`;
  $("#prBtns").addEventListener("click", e => { const b = e.target.closest("[data-pk]"); if (b) { pk = b.dataset.pk; drawPrey(); } });
  drawPrey();

  /* ---------- Offline-Modus ---------- */
  const foot = document.querySelector(".site-foot");
  if (foot && /^https?:$/.test(location.protocol) && "serviceWorker" in navigator) {
    const box = document.createElement("div"); box.className = "offline";
    box.innerHTML = `<button type="button" class="btn" id="offBtn">Offline speichern</button><span class="hint" id="offMsg">Lädt alle Seiten und Fotos auf dieses Gerät, damit die Seite auch ohne Empfang läuft.</span>`;
    foot.insertBefore(box, foot.firstChild);
    navigator.serviceWorker.register("sw.js").catch(() => {});
    $("#offBtn").addEventListener("click", async () => {
      const msg = $("#offMsg"), btn = $("#offBtn"); btn.disabled = true;
      const names = new Set();
      ALL.forEach(g => g.img && names.add(g.img));
      Object.values(SUBPHOTO).forEach(v => names.add(v.f));
      document.querySelectorAll("img[src]").forEach(i => names.add(i.getAttribute("src").replace(/^fotos\//, "")));
      const urls = [...names].map(photo);
      try {
        const cache = await caches.open("flyento-photos-v1"); let n = 0;
        for (let i = 0; i < urls.length; i += 8) {
          await Promise.all(urls.slice(i, i + 8).map(u => cache.match(u).then(h => h || cache.add(u)).catch(() => {})));
          n = Math.min(urls.length, i + 8); msg.textContent = "Speichere … " + n + " von " + urls.length;
        }
        msg.textContent = "Fertig: " + urls.length + " Fotos gespeichert. Die Seite läuft jetzt auch ohne Empfang.";
      } catch (e) { msg.textContent = "Speichern nicht möglich (Speicher voll oder gesperrt)."; }
      btn.disabled = false;
    });
  }
})();
