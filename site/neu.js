"use strict";
/* Angaben zu den Mustern (Baukasten), Probe & Wasserqualität, Offline-Modus */

/* ============ MUSTER: Vorbild, Haken, Einsatz (gezeigt in „Fliegen bauen“) ============ */
const PATTERNS = [
  ["Pheasant Tail", T("Nymphe", "Nymph"), T("Schlanke Eintagsfliegen-Nymphen (Baetis, Sumpfeintagsfliegen)", "Slender mayfly nymphs (Baetis, prong-gilled mayflies)"), "#12–18", T("ganzjährig, Standardnymphe", "year-round, standard nymph"), ["baetidae", "leptophlebiidae"], "pheasant-tail", "ptn"],
  ["Gold Ribbed Hare’s Ear", T("Nymphe", "Nymph"), T("Kriecher, Klammerer und Köcherfliegenlarven: ein Allrounder", "Crawlers, clingers and caddis larvae: an all-rounder"), "#10–16", T("ganzjährig", "year-round"), ["ephemerellidae", "heptageniidae", "limnephilidae"], "hares-ear"],
  ["Prince Nymph", T("Nymphe", "Nymph"), T("Vor allem Attraktor; groß gebunden auch Steinfliegennymphe", "Mainly an attractor; tied large, also a stonefly nymph"), "#10–14", T("Frühjahr, leicht getrübtes Wasser", "spring, slightly stained water"), ["perlodidae", "perlidae"], "", "prince"],
  ["Copper John", T("Nymphe", "Nymph"), T("Eintagsfliegen-Nymphen; Kupferdraht und Kugelkopf, sinkt schnell", "Mayfly nymphs; copper wire and bead head, sinks fast"), "#12–18", T("tiefe Pools, schnelle Strömung, Hochwasser", "deep pools, fast current, high water"), ["baetidae", "heptageniidae"], "", "copperjohn"],
  ["Zebra Midge", T("Nymphe", "Nymph"), T("Zuckmückenlarve und -puppe", "Midge larva and pupa"), "#16–22", T("ganzjährig, im Winter besonders wichtig", "year-round, especially important in winter"), ["midge_larva", "midge_pupa"], "zebra-midge", "zebra"],
  ["Perdigon", T("Nymphe", "Nymph"), T("Schlanke Nymphen, Zuckmückenlarven; sehr schlank und schwer, sinkt schnell", "Slender nymphs, midge larvae; very slim and heavy, sinks fast"), "#12–18", T("Euronymphing, Strömung", "Euro nymphing, current"), ["baetidae", "midge_larva"], "", "perdigon"],
  ["Frenchie", T("Nymphe", "Nymph"), T("Eintagsfliegen-Nymphen, Pheasant-Tail-Variante mit auffälligem Punkt", "Mayfly nymphs, Pheasant Tail variant with a conspicuous spot"), "#14–18", T("Euronymphing, klares Wasser", "Euro nymphing, clear water"), ["baetidae"], "", "frenchie"],
  ["Czech Nymph", T("Nymphe", "Nymph"), T("Freilebende Köcherfliegenlarven und Flohkrebse; schwer, gerippt", "Free-living caddis larvae and scuds; heavy, ribbed"), "#8–14", T("schnelles Wasser, Tightline", "fast water, tight-line"), ["rhyacophilidae", "hydropsychidae", "gammarus"], "", "czech"],
  [T("Flohkrebs (Scud)", "Scud"), T("Nymphe", "Nymph"), T("Gammarus: halbmondförmig, grau-oliv bis orange", "Gammarus: crescent-shaped, gray-olive to orange"), "#12–16", T("kalkreiche Bäche, Krautbänke, ganzjährig", "calcium-rich streams, weed beds, year-round"), ["gammarus"], "", "scud"],
  ["Kaufmann’s Stonefly", T("Nymphe", "Nymph"), T("Große Steinfliegen-Nymphe, flach und dunkel", "Large stonefly nymph, flat and dark"), "#6–10", T("vor und während des Steinfliegenschlupfs", "before and during the stonefly hatch"), ["perlidae", "pteronarcyidae"], ""],
  ["Damselfly Nymph", T("Nymphe", "Nymph"), T("Kleinlibellenlarve, schlank mit Schwanzblättchen", "Damselfly larva, slender with tail gills"), "#10–12", T("Sommer, Krautbänke, Seen", "summer, weed beds, lakes"), ["zygoptera"], "", "damsel"],
  ["San Juan Worm", T("Nymphe", "Nymph"), T("Würmer; wirkt besonders nach Regen und bei trübem Wasser", "Worms; works especially after rain and in murky water"), "#10–14", T("nach Regen, Hochwasser", "after rain, high water"), [], "san-juan-worm", "sanjuan"],
  ["Partridge & Orange", T("Nassfliege", "Wet fly"), T("Emerger und aufsteigende Nymphe (Soft Hackle)", "Emerger and rising nymph (soft hackle)"), "#12–16", T("Schlupf, Swing am Ende der Drift", "hatch, swing at the end of the drift"), ["baetidae", "ephemerellidae"], "partridge-orange", "partridgeorange"],
  ["Klinkhamer", "Emerger", T("Emerger, Zuckmücke und Köcherfliege im Oberflächenfilm", "Emerger, midge and caddisfly in the surface film"), "#10–18", T("Schlupf, ruhige Strecken", "hatch, calm stretches"), ["baetidae", "midge_pupa", "limnephilidae"], "klinkhamer", "klinkhammer"],
  ["Barr’s Emerger", "Emerger", T("Baetis/BWO-Emerger", "Baetis/BWO emerger"), "#16–20", T("kühle, bedeckte Tage, Herbst und Frühjahr", "cool, overcast days, fall and spring"), ["baetidae"], ""],
  ["RS2", "Emerger", T("Winzige Baetis- und Zuckmücken-Emerger", "Tiny Baetis and midge emergers"), "#20–24", T("selektive Fische, klares Wasser", "selective fish, clear water"), ["baetidae", "midge_pupa"], "", "rs2"],
  ["Sparkle Pupa", T("Puppe", "Pupa"), T("Aufsteigende Köcherfliegenpuppe mit Luftblase", "Rising caddis pupa with air bubble"), "#12–16", T("Köcherfliegenschlupf, Swing", "caddis hatch, swing"), ["limnephilidae", "hydropsychidae"], "sparkle-emerger"],
  ["Griffith’s Gnat", T("Trockenfliege", "Dry fly"), T("Zuckmücken im Cluster; sichtbar und dennoch klein", "Clustered midges; visible yet small"), "#18–22", T("ruhige Pools, kalte Tage", "calm pools, cold days"), ["midge_adult"], "griffiths-gnat"],
  ["Adams", T("Trockenfliege", "Dry fly"), T("Allgemeine graue Eintagsfliege", "General gray mayfly"), "#12–18", T("ganzjährig, wenn nichts Genaueres bekannt", "year-round, when nothing more specific is known"), ["baetidae", "ephemerellidae"], "adams", "adams_std"],
  ["Parachute Adams", T("Trockenfliege", "Dry fly"), T("Wie Adams, liegt tiefer im Film, gut sichtbar", "Like the Adams, sits lower in the film, easy to see"), "#12–20", T("ruhige bis mittlere Strömung", "slow to moderate current"), ["baetidae", "ephemerellidae"], "", "adams"],
  ["BWO Comparadun", T("Trockenfliege", "Dry fly"), T("Baetis-Dun, ohne Hackle, im Film", "Baetis dun, no hackle, in the film"), "#16–20", T("Herbst und Frühjahr, kühle Tage", "fall and spring, cool days"), ["baetidae"], "", "comparadun"],
  ["CDC Spent Spinner", "Spinner", T("Spinner mit flachen Flügeln im Film", "Spinner with flat wings in the film"), "#12–18", T("Abend, Spinnerfall", "evening, spinner fall"), ["baetidae", "ephemerellidae", "heptageniidae"], ""],
  ["Rusty Spinner", "Spinner", T("Rostfarbener Spinner vieler Eintagsfliegen", "Rust-colored spinner of many mayflies"), "#14–18", T("Abend, Spinnerfall", "evening, spinner fall"), ["baetidae", "heptageniidae"], "rusty-spinner", "rustyspinner"],
  ["Light Cahill", T("Trockenfliege", "Dry fly"), T("Helle, cremefarbene Eintagsfliegen im Sommer", "Pale, cream-colored mayflies in summer"), "#12–16", T("Sommerabende", "summer evenings"), ["heptageniidae"], "", "cahill"],
  ["Elk Hair Caddis", T("Trockenfliege", "Dry fly"), T("Adulte Köcherfliege; schwimmt auch in rauem Wasser", "Adult caddisfly; floats even in rough water"), "#12–18", T("Sommer, Abend, mit Skitter", "summer, evening, with a skitter"), ["limnephilidae", "brachycentridae", "hydropsychidae"], "elk-hair-caddis", "caddis"],
  ["Goddard Caddis", T("Trockenfliege", "Dry fly"), T("Adulte Köcherfliege, Hirschhaar-Körper, sehr schwimmfähig", "Adult caddisfly, deer-hair body, very buoyant"), "#10–14", T("Köcherfliegenschlupf, schnelles Wasser", "caddis hatch, fast water"), ["limnephilidae"], "", "goddard"],
  ["Stimulator", T("Trockenfliege", "Dry fly"), T("Große Steinfliegen und Köcherfliegen, auch Attraktor und Indikator", "Large stoneflies and caddisflies, also an attractor and indicator"), "#6–12", T("Sommer, Dry-Dropper", "summer, dry-dropper"), ["perlidae", "limnephilidae"], "stimulator", "stimulator"],
  ["Royal Wulff", T("Attraktor", "Attractor"), T("Kein genaues Insekt; sichtbar, schwimmt gut in rauer Strömung", "No specific insect; visible, floats well in rough current"), "#8–16", T("Gebirgsbäche, Taschenwasser", "mountain streams, pocket water"), [], "", "wulff"],
  ["Humpy", T("Attraktor", "Attractor"), T("Pocketwater-Fliege, hoch schwimmend, gut sichtbar", "Pocket-water fly, rides high, easy to see"), "#10–16", T("Taschenwasser und Riffles", "pocket water and riffles"), [], "", "humpy"],
  ["Foam Ant", "Terrestrial", T("Ameise", "Ant"), "#14–18", T("Sommer und Spätsommer, Ufer", "summer and late summer, banks"), ["lasius", "alate"], "foam-ant"],
  ["Foam Beetle", "Terrestrial", T("Käfer", "Beetle"), "#12–16", T("Sommer, bewachsene Ufer", "summer, vegetated banks"), ["coccinellidae", "phyllopertha"], "", "beetle"],
  ["Dave’s Hopper", "Terrestrial", T("Heuschrecke", "Grasshopper"), "#8–12", T("Sommer, windige Tage, Wiesenufer", "summer, windy days, meadow banks"), ["caelifera", "tettigonia"], ""],
  ["Hawthorn Fly", "Terrestrial", T("Märzfliege (Bibio): schwarz, lange Beine", "March fly (Bibio): black, long legs"), "#12–14", T("Frühjahr (April, Mai), windige Tage", "spring (April, May), windy days"), ["bibio"], ""],
  ["Woolly Bugger", "Streamer", T("Fischbrut, Egel, Libellenlarven", "Fish fry, leeches, dragonfly larvae"), "#4–10", T("Hochwasser, große Fische, kaltes Wasser", "high water, big fish, cold water"), ["leech", "anisoptera"], "woolly-bugger", "woolly"],
  ["Muddler Minnow", "Streamer", T("Koppe (Groppe) und große Heuschrecke", "Sculpin and large grasshopper"), "#4–10", T("Dämmerung, trübes Wasser", "dusk, murky water"), ["caelifera"], "", "muddler"]
];

/* ============ PROBE & WASSERQUALITÄT ============ */
/* Kick-Sampling: [Kurztitel, Text]; Szene und Seite baut wasser.js */
const KICK_STEPS = [
  [T("Regeln prüfen", "Check the rules"), T("Prüfe vorher die Regeln: Das Entnehmen von Tieren aus dem Wasser kann eingeschränkt sein. In Bayern z. B. erstreckt sich das Fischereirecht auch auf Fischnährtiere, in Schottland ist das Stören von Laichbetten verboten. Frage den Bewirtschafter.", "Check the rules first: taking animals out of the water may be restricted. In Bavaria, for example, fishing rights also cover fish-food organisms, and in Scotland disturbing spawning beds is prohibited. Ask the fishery manager.")],
  [T("Netz stellen", "Set the net"), T("Wähle eine Stelle mit Kies oder Steinen in Strömung. Stelle das Netz flussabwärts von dir senkrecht auf den Grund, die Öffnung gegen die Strömung. Du stehst direkt oberhalb des Netzes.", "Pick a spot with gravel or stones in the current. Set the net upright on the bottom downstream of you, with the opening facing into the current. You stand directly upstream of the net.")],
  [T("Kicken", "Kick"), T("Wirble mit den Füßen den Boden etwa einen Meter oberhalb des Netzes auf (kicken), etwa 20 bis 30 Sekunden. Die Tiere treiben ins Netz.", "Stir up the bottom with your feet about one meter upstream of the net (kicking) for about 20 to 30 seconds. The animals drift into the net.")],
  [T("In die Schale kippen", "Empty into a tray"), T("Kippe den Inhalt in eine helle Schale mit sauberem Wasser. So erkennst du Größe, Form und Farbe.", "Empty the contents into a light-colored tray with clean water. That way you can see size, shape and color.")],
  [T("Vergleichen", "Compare"), T("Vergleiche die häufigsten Tiere mit den Fliegen in deiner Box. Du brauchst keinen Artnamen, nur Größe, Form und Farbe.", "Compare the most common animals with the flies in your box. You don't need a species name, just size, shape and color.")],
  [T("Zurücksetzen", "Put everything back"), T("Setze alle Tiere sofort zurück ins Wasser, geschützte Arten (Krebse, Muscheln) sofort.", "Put all animals back in the water right away, protected species (crayfish, mussels) immediately.")]
];
/* Fund aus dem Netz: [gerechnetes Bild uw_t_<id>, Kurzname, Merkmal, Gruppe, Angebot, Muster im Baukasten, Insektengruppe, Foto, Ausschnitt, Toleranz (0 empfindlich, 1 mittel, 2 tolerant)] */
const KICK_MAP = [
  ["baetis", T("Schwimmer", "Swimmer"), T("Schlanke Nymphe, 3 Schwanzfäden, schwimmt flink", "Slender nymph, 3 tails, swims quickly"), T("Eintagsfliege (z. B. Baetis)", "Mayfly (e.g. Baetis)"), "Pheasant Tail #16–20", ["ptn"], "baetidae", "sub_g-nigrobaetis-niger.jpg", "62% 50%", 1],
  ["klammer", T("Klammerer", "Clinger"), T("Flache, breite Nymphe unter Steinen, 2–3 Schwanzfäden", "Flat, wide nymph under stones, 2–3 tails"), T("Eintagsfliege, Klammerer (Heptageniidae)", "Mayfly, clinger (Heptageniidae)"), T("Hare’s Ear oder flache Nymphe #10–14", "Hare’s Ear or flat nymph #10–14"), ["hares"], "heptageniidae", "sub_epeorus-pleuralis.jpg", "50% 60%", 0],
  ["kriecher", T("Kriecher", "Crawler"), T("Robuste Nymphe, ruppiges Aussehen, zwischen Steinen", "Sturdy nymph, rough-looking, between stones"), T("Eintagsfliege, Kriecher (Ephemerellidae)", "Mayfly, crawler (Ephemerellidae)"), "Hare’s Ear #12–16", ["hares"], "ephemerellidae", "sub_g-ephemerella-notata.jpg", "", 0],
  ["koecher", T("Mit Köcher", "Cased larva"), T("Larve im Köcher aus Sand oder Steinchen", "Larva in a case of sand or small stones"), T("Köcherfliege (z. B. Limnephilidae)", "Caddisfly (e.g. Limnephilidae)"), T("Köcherlarven-Imitation #10–14", "Cased caddis imitation #10–14"), ["peepingcaddis"], "limnephilidae", "sub_g-agapetus.jpg", "z", 1],
  ["rhyaco", T("Ohne Köcher", "Caseless larva"), T("Grüne oder gelbliche Larve ohne Köcher", "Green or yellowish larva without a case"), T("Freilebende Köcherfliege (Rhyacophila)", "Free-living caddisfly (Rhyacophila)"), "Czech Nymph, Green Rock Worm #10–14", ["czech", "caddislarva"], "rhyacophilidae", "", "", 0],
  ["stein", T("Steinfliege", "Stonefly"), T("Große, kräftige Nymphe mit 2 Schwanzfäden", "Large, robust nymph with 2 tails"), T("Steinfliege", "Stonefly"), "Stonefly Nymph #6–10", ["goldenstone", "kaufmannstone"], "perlidae", "sub_perla-bipunctata-grandis.jpg", "", 0],
  ["gamm", T("Flohkrebs", "Scud"), T("Seitlich gedrückt, krümmt sich, hüpft", "Flattened sideways, curls up, hops"), T("Flohkrebs (Gammarus)", "Scud (Gammarus)"), "Scud #12–16", ["scud", "gammarusbead"], "gammarus", "ins_gammarus.jpg", "", 1],
  ["mueck", T("Zuckmücke", "Midge larva"), T("Rote oder helle Würmchen", "Red or pale little worms"), T("Zuckmückenlarven", "Midge larvae"), "Zebra Midge #16–20", ["zebra"], "midge_larva", "ins_bloodworm.jpg", "", 2],
  ["assel", T("Wasserassel", "Sowbug"), T("Flach, grau, viele Beine", "Flat, gray, many legs"), T("Wasserassel", "Aquatic sowbug"), T("Isopod / Scud in grau", "Isopod / scud in gray"), ["sowbug"], "asellus", "ins_asellus.jpg", "", 2]
];
const AMPEL = [
  [T("Empfindlich", "Sensitive"), T("gute Wasserqualität", "good water quality"), T("Steinfliegen allgemein, Klammerer (Heptageniidae), Kriecher (Ephemerellidae), viele Köcherfliegen (z. B. Rhyacophilidae, Brachycentridae)", "Stoneflies in general, clingers (Heptageniidae), crawlers (Ephemerellidae), many caddisflies (e.g. Rhyacophilidae, Brachycentridae)")],
  [T("Mittel", "Moderate"), T("breite Toleranz", "broad tolerance"), T("Schwimmer (Baetidae), Netzbauer (Hydropsychidae), Köcherbauer (Limnephilidae, mittel bis empfindlich), Flohkrebse", "Swimmers (Baetidae), net-spinners (Hydropsychidae), case builders (Limnephilidae, moderate to sensitive), scuds")],
  [T("Tolerant", "Tolerant"), T("belastete oder schlammige Strecken", "polluted or silty stretches"), T("Rote Zuckmückenlarven (Chironomus), Wasserasseln, Egel, Schlammröhrenwürmer", "Red midge larvae (Chironomus), aquatic sowbugs, leeches, sludge worms")]
];
/* Güteklasse, Zustand, Index, Beispiele [gerechnetes Bild oder "", Text] */
const SAPRO = [
  ["I", T("unbelastet bis sehr gering belastet", "unpolluted to very slightly polluted"), T("unter 1,5", "below 1.5"), [["stein", T("Steinfliege Perla marginata 1,2", "Stonefly Perla marginata 1.2")], ["klammer", T("Eintagsfliege Epeorus assimilis 1,3", "Mayfly Epeorus assimilis 1.3")]]],
  ["I–II", T("gering belastet", "slightly polluted"), T("1,5–1,8", "1.5–1.8"), []],
  ["II", T("mäßig belastet", "moderately polluted"), T("1,8–2,3", "1.8–2.3"), [["", T("Köcherfliege Brachycentrus subnubilus 2,0", "Caddisfly Brachycentrus subnubilus 2.0")], ["gamm", T("Flohkrebs Gammarus roeseli 2,2", "Scud Gammarus roeseli 2.2")]]],
  ["II–III", T("kritisch belastet", "critically polluted"), T("2,3–2,7", "2.3–2.7"), []],
  ["III", T("stark verschmutzt", "heavily polluted"), T("2,7–3,2", "2.7–3.2"), [["assel", T("Wasserassel Asellus aquaticus 2,8", "Aquatic sowbug Asellus aquaticus 2.8")], ["", T("Eintags-, Stein- und Köcherfliegen fehlen meist", "Mayflies, stoneflies and caddisflies are usually absent")]]],
  ["III–IV", T("sehr stark verschmutzt", "very heavily polluted"), T("3,2–3,5", "3.2–3.5"), [["mueck", T("Rote Zuckmückenlarve Chironomus plumosus 3,4", "Red midge larva Chironomus plumosus 3.4")]]],
  ["IV", T("übermäßig verschmutzt", "excessively polluted"), T("3,5–4,0", "3.5–4.0"), []]
];

(function neuPages() {
  const E = esc;
  const pill = id => GROUP_BY_ID[id] ? `<button type="button" class="pill" data-open="${id}">${E(GROUP_BY_ID[id].de)}</button>` : "";
  const fold = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  /* ---------- Atlas ---------- */
  /* Verknüpfung Atlas <-> Baukasten: fehlende Zuordnungen ergänzen, alle weiteren Baukasten-Muster als eigene Zeilen anhängen */
  const BFLY = {"Gold Ribbed Hare’s Ear": "hares", "Kaufmann’s Stonefly": "kaufmannstone", "Barr’s Emerger": "barrsemerger", "Sparkle Pupa": "caddispupa", "Griffith’s Gnat": "griffith", "CDC Spent Spinner": "cdcspent", "Foam Ant": "foamant", "Dave’s Hopper": "daveshopper", "Hawthorn Fly": "hawthorn"};
  /* Atlas-Angaben für alle Baukasten-Muster, die nicht in PATTERNS stehen: [Typ, Imitiert, Haken, Einsatz, Gruppen] */
  const BINFO = {
    cdcemerger: ["Emerger", T("Schlüpfende Eintagsfliege, vor allem Baetis", "Hatching mayfly, above all Baetis"), "#16", T("Schlupf, glatte Strecken", "hatch, smooth stretches"), ["baetidae"]],
    cdcloop: ["Emerger", T("Schlüpfende Eintagsfliege, deren Flügel gerade frei wird", "Hatching mayfly with its wing just coming free"), "#14–22", T("Schlupf, ruhiges Wasser", "hatch, calm water"), ["baetidae", "ephemerellidae"]],
    cdcbubble: ["Emerger", T("Eintagsfliege am Beginn des Schlupfs, hängt im Film", "Mayfly at the start of the hatch, hanging in the film"), "#16", T("Beginn des Schlupfs", "start of the hatch"), ["baetidae", "ephemerellidae"]],
    cdcbubblemidge: ["Emerger", T("Schlüpfende Zuckmücke oder kleine Köcherfliege", "Hatching midge or small caddisfly"), "#10", T("Seen und Flüsse", "lakes and rivers"), ["midge_pupa", "hydropsychidae"]],
    cdcbubblecaddis: ["Emerger", T("Schlüpfende Köcherfliege", "Hatching caddisfly"), "#12", T("Köcherfliegenschlupf, abends", "caddis hatch, evenings"), ["hydropsychidae", "limnephilidae"]],
    bubbleback: ["Emerger", T("Köcherfliege mit Luftblase beim Aufsteigen", "Caddisfly rising with its air bubble"), "#16", T("Köcherfliegenschlupf, abends", "caddis hatch, evenings"), ["hydropsychidae", "brachycentridae"]],
    shuttlecock: ["Emerger", T("Schlüpfende Zuckmückenpuppe, hängt senkrecht im Film", "Hatching midge pupa hanging vertically in the film"), "#14", T("Seen, Fische steigen", "lakes, rising fish"), ["midge_pupa"]],
    cdcquillemerger: ["Emerger", T("Kleine schlüpfende Eintagsfliege oder Zuckmücke", "Small hatching mayfly or midge"), "#20", T("klares Wasser, heikle Fische", "clear water, fussy fish"), ["baetidae", "midge_pupa"]],
    cdcptemerger: ["Emerger", T("Schlüpfende Baetis-Nymphe im Film", "Hatching Baetis nymph in the film"), "#20", T("klares Wasser, heikle Fische", "clear water, fussy fish"), ["baetidae"]],
    cdcsquirrel: ["Emerger", T("Kleiner Emerger ohne festes Vorbild", "Small emerger with no single model"), "#20", T("wenn nicht klar ist, was schlüpft", "when it is unclear what is hatching"), ["baetidae"]],
    cdccripple: ["Emerger", T("Beim Schlupf hängen gebliebene Eintagsfliege", "Mayfly stuck while hatching"), "#12–18", T("Schlupf, glatte Strecken und Seen", "hatch, smooth stretches and lakes"), ["baetidae", "ephemerellidae"]],
    captivedun: ["Emerger", T("Dun, der noch in der Nymphenhaut steckt", "Dun still trapped in the nymphal skin"), "#16", T("Schlupf, ruhiges Wasser", "hatch, calm water"), ["baetidae", "ephemerellidae"]],
    cdccaddisem: ["Emerger", T("Köcherfliege beim Aufsteigen und Schlüpfen", "Caddisfly rising and hatching"), "#14–18", T("Köcherfliegenschlupf, abends", "caddis hatch, evenings"), ["hydropsychidae", "brachycentridae"]],
    transmidge: ["Emerger", T("Zuckmücke im Übergang von der Puppe zum fertigen Insekt", "Midge changing from pupa to adult"), "#18–22", T("ruhiges Wasser, auch im Winter", "calm water, in winter too"), ["midge_pupa", "midge_adult"]],
    ffly: [T("Trockenfliege", "Dry fly"), T("Kleine Köcherfliegen, dazu Eintagsfliegen", "Small caddisflies, mayflies as well"), "#16", T("Schlupf kleiner Insekten, Äschen und Forellen", "hatches of small insects, grayling and trout"), ["hydropsychidae", "baetidae"]],
    cdcelk: [T("Trockenfliege", "Dry fly"), T("Köcherfliege", "Caddisfly"), "#14–16", T("Suchfliege, abends", "searching fly, evenings"), ["hydropsychidae", "limnephilidae"]],
    cdccomparadun: [T("Trockenfliege", "Dry fly"), T("Eintagsfliegen-Dun, liegt flach auf dem Wasser", "Mayfly dun, lies flat on the water"), "#16–26", T("ruhiges Wasser, selektive Fische", "calm water, selective fish"), ["baetidae", "ephemerellidae"]],
    cdcbiotdun: [T("Trockenfliege", "Dry fly"), T("Eintagsfliegen-Dun mit gegliedertem Hinterleib", "Mayfly dun with a segmented abdomen"), "#16", T("ruhiges Wasser, selektive Fische", "calm water, selective fish"), ["baetidae", "ephemerellidae"]],
    cdcbiotpara: [T("Trockenfliege", "Dry fly"), T("Kleine graue Eintagsfliegen", "Small gray mayflies"), "#18", T("klares Wasser, heikle Fische", "clear water, fussy fish"), ["baetidae"]],
    cdcpara: [T("Trockenfliege", "Dry fly"), T("Größere Eintagsfliegen, liegt flach im Film", "Larger mayflies, lies flat in the film"), "#12", T("wenn die Fliege gut sichtbar sein soll", "when you need to see the fly well"), ["heptageniidae", "ephemerellidae"]],
    cdcolivedun: [T("Trockenfliege", "Dry fly"), T("Olive Eintagsfliegen-Duns", "Olive mayfly duns"), "#18–20", T("bedeckte Tage, schlechtes Licht", "overcast days, poor light"), ["baetidae"]],
    ped: [T("Trockenfliege", "Dry fly"), T("Eintagsfliegen-Dun mit geteiltem Flügel", "Mayfly dun with a divided wing"), "#12–20", T("ruhiges Wasser, selektive Fische", "calm water, selective fish"), ["baetidae", "ephemerellidae"]],
    iobohumpy: [T("Trockenfliege", "Dry fly"), T("Kleine Insekten ohne festes Vorbild: Mücken, Eintagsfliegen, Köcherfliegen", "Small insects with no single model: midges, mayflies, caddisflies"), "#14–20", T("ruhiges Wasser, kleine Insekten", "calm water, small insects"), ["midge_adult", "baetidae"]],
    cdcant: ["Terrestrial", T("Geflügelte Ameise", "Winged ant"), "#16", T("schwüle Sommertage, Ameisenflug", "muggy summer days, ant flights"), ["lasius", "formica"]],
    cdcmidge: [T("Trockenfliege", "Dry fly"), T("Erwachsene Zuckmücke", "Adult midge"), "#18–24", T("ruhiges Wasser, auch im Winter", "calm water, in winter too"), ["midge_adult"]],
    graylingmagnet: [T("Trockenfliege", "Dry fly"), T("Kleine dunkle Insekten", "Small dark insects"), "#20–22", T("Äschen", "grayling"), ["midge_adult"]],
    cdcorangetag: [T("Trockenfliege", "Dry fly"), T("Reizfliege ohne festes Vorbild", "Attractor with no single model"), "#18", T("Äschen, Herbst", "grayling, fall"), []],
    cdcgams: [T("Trockenfliege", "Dry fly"), T("Köcherfliege", "Caddisfly"), "#12", T("Sommer, abends", "summer, evenings"), ["limnephilidae", "hydropsychidae"]],
    cdcdrakeem: ["Emerger", T("Schlüpfende große Maifliege (Ephemera danica)", "Hatching large mayfly (Ephemera danica)"), "#8", T("Mai bis Juni, Maifliegenschlupf", "May to June, Ephemera danica hatch"), ["ephemeridae"]],
    cdcstone: [T("Trockenfliege", "Dry fly"), T("Große erwachsene Steinfliege", "Large adult stonefly"), "#8", T("schnelles Wasser", "fast water"), ["perlidae", "perlodidae"]],
    cdcpt: [T("Nymphe", "Nymph"), T("Eintagsfliegennymphen", "Mayfly nymphs"), "#10–16", T("ganzjährig, Rinnen und Züge", "year-round, runs and glides"), ["baetidae", "ephemerellidae"]],
    cdcpinktail: [T("Nymphe", "Nymph"), T("Reiznymphe ohne festes Vorbild", "Attractor nymph with no single model"), "#14", T("Äschen, Herbst und Winter", "grayling, fall and winter"), []],
    cdcnatur: [T("Nymphe", "Nymph"), T("Nymphen und Larven ohne festes Vorbild", "Nymphs and larvae with no single model"), "#14", T("ganzjährig", "year-round"), ["baetidae", "hydropsychidae"]],
    peepingcaddis: [T("Nymphe", "Nymph"), T("Köcherfliegenlarve, die aus dem Köcher schaut", "Cased caddis larva peeping out of its case"), "#10", T("am Grund, ganzjährig", "along the bottom, year-round"), ["limnephilidae", "sericostomatidae"]],
    cdcgammarus: [T("Nymphe", "Nymph"), T("Flohkrebs", "Scud"), "#12", T("schnelles, tiefes Wasser", "fast, deep water"), ["gammarus"]],
    gammarusbead: [T("Nymphe", "Nymph"), T("Flohkrebs", "Scud"), "#16", T("krautreiche Strecken, ganzjährig", "weedy stretches, year-round"), ["gammarus"]],
    biotnymph: [T("Nymphe", "Nymph"), T("Flache Steinklammerer-Nymphen", "Flat clinger nymphs"), "#14", T("steiniger Grund, schnelles Wasser", "stony bottom, fast water"), ["heptageniidae"]],
    cdcjigstreamer: ["Streamer", T("Kleine Fischchen, viel Bewegung durch CDC", "Small fish, plenty of movement from CDC"), "#10", T("kleine Streamer an der leichten Rute", "small streamers on a light rod"), []],
    gulpsculp: ["Streamer", T("Kleine Koppe oder Flusskrebs", "Small sculpin or crayfish"), "#10–12", T("dicht über dem Grund", "close to the bottom"), []],
    jigpin: ["Streamer", T("Koppe am Grund", "Sculpin on the bottom"), "#6", T("tiefe Gumpen", "deep pools"), []],
    jiggyfat: ["Streamer", T("Kleinfisch mit dunklem Rücken", "Baitfish with a dark back"), "#6", T("Kleinfische am Ufer", "baitfish along the banks"), []],
    crayjig: ["Streamer", T("Kleiner Flusskrebs", "Small crayfish"), "#12", T("steiniger Grund, Forelle und Barsch", "stony bottom, trout and perch"), []],
    flashgrab: ["Streamer", T("Blinkender Kleinfisch", "Flashing baitfish"), "#4", T("trübes Wasser", "murky water"), []],
    cdcdun: [T("Trockenfliege", "Dry fly"), T("Eintagsfliegen-Dun mit CDC-Flügel, sehr natürlich im Film", "Mayfly dun with CDC wing, very natural in the film"), "#14–20", T("ruhiges Wasser, selektive Fische", "calm water, selective fish"), ["baetidae", "ephemerellidae"]],
    bwo: [T("Trockenfliege", "Dry fly"), T("Blue Winged Olive: olivgraue Baetis- und Serratella-Duns", "Blue Winged Olive: olive-gray Baetis and Serratella duns"), "#16–22", T("kühle, bedeckte Tage im Frühjahr und Herbst", "cool, overcast days in spring and fall"), ["baetidae", "ephemerellidae"]],
    pmd: [T("Trockenfliege", "Dry fly"), T("Pale Morning Dun: helle, gelbliche Ephemerella-Duns", "Pale Morning Dun: pale, yellowish Ephemerella duns"), "#14–18", T("Sommer, späte Vormittage", "summer, late mornings"), ["ephemerellidae"]],
    marchbrown: [T("Trockenfliege", "Dry fly"), T("Märzbraune: große braune Klammerer-Duns (Rhithrogena, Ecdyonurus)", "March Brown: large brown clinger duns (Rhithrogena, Ecdyonurus)"), "#12–14", T("März bis Mai, mittags", "March to May, midday"), ["heptageniidae"]],
    quillgordon: [T("Trockenfliege", "Dry fly"), T("Frühe graue Eintagsfliege (Epeorus)", "Early gray mayfly (Epeorus)"), "#12–14", T("Frühjahr, erste Schlüpfe", "spring, first hatches"), ["heptageniidae"]],
    hendrickson: [T("Trockenfliege", "Dry fly"), T("Rötlich-grauer Ephemerella-Dun", "Reddish-gray Ephemerella dun"), "#12–14", T("April bis Mai, Nachmittag", "April to May, afternoon"), ["ephemerellidae"]],
    greendrake: [T("Trockenfliege", "Dry fly"), T("Große Maifliege (Ephemera danica)", "Large mayfly (Ephemera danica)"), "#8–12", T("Mai bis Juni, Maifliegenschlupf", "May to June, Ephemera danica hatch"), ["ephemeridae"]],
    yellowsally: [T("Trockenfliege", "Dry fly"), T("Gelbe kleine Steinfliegen (Isoperla, Chloroperla)", "Small yellow stoneflies (Isoperla, Chloroperla)"), "#14–16", T("Mai bis Juli, abends", "May to July, evenings"), ["chloroperlidae", "perlodidae"]],
    blackgnat: [T("Trockenfliege", "Dry fly"), T("Kleine schwarze Fliegen, Märzfliege, Zuckmücken", "Small black flies, March fly, midges"), "#16–20", T("Frühjahr, windige Tage", "spring, windy days"), ["bibio", "midge_adult"]],
    mosquito: [T("Trockenfliege", "Dry fly"), T("Mücken und kleine graue Fliegen", "Gnats and small gray flies"), "#14–18", T("Sommer, Bäche und Seen", "summer, streams and lakes"), ["midge_adult"]],
    sparkledun: ["Emerger", T("Schlüpfende Eintagsfliege mit Larvenhülle", "Emerging mayfly with nymphal shuck"), "#14–20", T("Schlupf, glatte Strecken", "hatch, smooth stretches"), ["baetidae", "ephemerellidae"]],
    xcaddis: ["Emerger", T("Schlüpfende Köcherfliege mit Puppenhülle", "Emerging caddisfly with pupal shuck"), "#14–18", T("Köcherfliegenschlupf, abends", "caddis hatch, evenings"), ["hydropsychidae", "brachycentridae"]],
    trico: ["Spinner", T("Winzige Tricos und Kleine Weiße beim Spinnerfall", "Tiny Tricos and Caenis during the spinner fall"), "#20–24", T("Sommermorgen, Spinnerfall", "summer mornings, spinner fall"), ["leptohyphidae", "caenidae"]],
    coachman: [T("Attraktor", "Attractor"), T("Kein bestimmtes Insekt: klassischer Attraktor mit rotem Band", "No specific insect: classic attractor with a red band"), "#10–16", T("Gebirgsbäche, Erkunden", "mountain streams, prospecting"), []],
    greywulff: [T("Attraktor", "Attractor"), T("Große graue Eintagsfliegen (ursprünglich Gray Drakes), schwimmt in rauem Wasser", "Large gray mayflies (originally Gray Drakes), floats in rough water"), "#10–14", T("Gebirgsbäche", "mountain streams"), ["siphlonuridae", "ephemeridae"]],
    irresistible: [T("Attraktor", "Attractor"), T("Sehr schwimmfähiger, gesponnener Hirschhaar-Körper (Joe Messinger); Attraktor, auch Eintagsfliegen", "Very buoyant spun deer-hair body (Joe Messinger); attractor, also mayflies"), "#10–16", T("Taschenwasser, Dry-Dropper", "pocket water, dry-dropper"), []],
    globug: [T("Attraktor", "Attractor"), T("Fischei", "Fish egg"), "#10–16", T("Winter und Frühjahr, zur Laichzeit", "winter and spring, during spawning"), []],
    chernobyl: ["Terrestrial", T("Große Heuschrecken (Mormon Cricket) und Steinfliegen; trägt eine schwere Nymphe", "Large grasshoppers (Mormon cricket) and stoneflies; holds up a heavy nymph"), "#6–10", T("Sommer, Dry-Dropper", "summer, dry-dropper"), ["caelifera", "tettigonia", "perlidae"]],
    flyingant: ["Terrestrial", T("Fliegende Ameisen beim Schwärmflug", "Flying ants during swarming flights"), "#14–18", T("Spätsommer, schwüle Tage", "late summer, muggy days"), ["alate"]],
    stimiduo: ["Terrestrial", T("Heuschrecke aus Schaumstoff", "Foam grasshopper"), "#8–12", T("Sommer, Wiesenufer", "summer, meadow banks"), ["caelifera", "tettigonia"]],
    renegade: [T("Trockenfliege", "Dry fly"), T("Allround-Fliege mit zwei Hecheln, nass oder trocken", "All-round fly with two hackles, wet or dry"), "#12–18", T("Gebirgsbäche, Seen", "mountain streams, lakes"), []],
    ptsofthackle: [T("Nassfliege", "Wet fly"), T("Aufsteigende Eintagsfliegen-Nymphe mit Rebhuhn-Hechel", "Rising mayfly nymph with partridge hackle"), "#12–16", T("Schlupf, Swing am Ende der Drift", "hatch, swing at the end of the drift"), ["baetidae"]],
    woolyworm: [T("Nassfliege", "Wet fly"), T("Ursprünglich Bärenspinner-Raupe (Woolly Bear); heute große Larven von Steinfliegen und Libellen", "Originally a tiger moth caterpillar (woolly bear); today large stonefly and dragonfly larvae"), "#6–12", T("Seen, Gebirgsbäche", "lakes, mountain streams"), ["perlidae", "anisoptera"]],
    flashpt: [T("Nymphe", "Nymph"), T("Eintagsfliegen-Nymphe; der Glitzerrücken soll die Gasblase schlupfbereiter Nymphen andeuten (Händlerangabe)", "Mayfly nymph; the flashback is meant to suggest the gas bubble of nymphs about to hatch (retailer claim)"), "#14–18", T("ganzjährig, vor allem vor dem Schlupf", "year-round, especially before the hatch"), ["baetidae", "leptophlebiidae"]],
    flashhares: [T("Nymphe", "Nymph"), T("Kriecher und Klammerer; der Glitzerrücken soll die Gasblase schlupfbereiter Nymphen andeuten (Händlerangabe)", "Crawlers and clingers; the flashback is meant to suggest the gas bubble of nymphs about to hatch (retailer claim)"), "#10–16", T("ganzjährig", "year-round"), ["ephemerellidae", "heptageniidae"]],
    hotspotpt: [T("Nymphe", "Nymph"), T("Pheasant Tail mit leuchtendem Thorax (Hotspot)", "Pheasant Tail with a bright thorax (hot spot)"), "#14–18", T("klares Wasser", "clear water"), ["baetidae"]],
    twobit: [T("Nymphe", "Nymph"), T("Eintagsfliegen-Nymphe mit zwei Kugeln, sinkt sehr schnell", "Mayfly nymph with two beads, sinks very fast"), "#14–18", T("tiefe, schnelle Rinnen", "deep, fast runs"), ["baetidae", "heptageniidae"]],
    jignymph: [T("Nymphe", "Nymph"), T("Schwere Jig-Nymphe: Eintagsfliegen-Nymphen am Grund", "Heavy jig nymph: mayfly nymphs near the bottom"), "#12–18", T("Euronymphing, tiefe Strömung", "Euro nymphing, deep current"), ["baetidae", "heptageniidae"]],
    duracell: [T("Nymphe", "Nymph"), T("Jig-Nymphe mit pink schimmerndem Ice-Dub-Körper und CDC-Kragen, Euro-Muster", "Jig nymph with a pink-shimmering Ice Dub body and CDC collar, Euro pattern"), "#12–16", T("Euronymphing, Herbst", "Euro nymphing, fall"), ["baetidae"]],
    blowtorch: [T("Nymphe", "Nymph"), T("Jig-Nymphe mit Glitzerkörper und zwei orangen Hotspots (Schwanz und Kragen), Attraktor", "Jig nymph with flashy body and two orange hot spots (tail and collar), attractor"), "#12–16", T("Euronymphing, trübes Wasser", "Euro nymphing, murky water"), ["baetidae"]],
    rainbowwarrior: [T("Nymphe", "Nymph"), T("Attraktor-Nymphe (Lance Egan); kann Zuckmückenpuppen, Flohkrebse oder Wasserasseln andeuten", "Attractor nymph (Lance Egan); can suggest midge pupae, scuds or sowbugs"), "#16–20", T("Staustrecken", "impounded stretches"), ["midge_pupa", "gammarus", "asellus"]],
    wd40: [T("Nymphe", "Nymph"), T("Zuckmückenpuppe und kleine Baetis-Emerger", "Midge pupa and small Baetis emergers"), "#18–22", T("Winter, ruhige Strecken", "winter, calm stretches"), ["midge_pupa", "baetidae"]],
    brassie: [T("Nymphe", "Nymph"), T("Zuckmückenlarve aus Kupferdraht, sinkt schnell", "Copper-wire midge larva, sinks fast"), "#16–22", T("Winter, Staustrecken", "winter, impounded stretches"), ["midge_larva"]],
    discomidge: [T("Nymphe", "Nymph"), T("Glitzernde Zuckmückenpuppe (wird auch als Larve gefischt)", "Flashy midge pupa (also fished as a larva)"), "#18–22", T("Winter, klares Wasser", "winter, clear water"), ["midge_pupa", "midge_larva"]],
    serendipity: [T("Nymphe", "Nymph"), T("Zuckmücken- und Köcherfliegenpuppe", "Midge and caddis pupa"), "#14–20", T("Seen und Staustrecken", "lakes and impounded stretches"), ["midge_pupa"]],
    rubberlegs: [T("Nymphe", "Nymph"), T("Große Steinfliegennymphe mit Gummibeinen", "Large stonefly nymph with rubber legs"), "#6–12", T("ganzjährig, tiefe schnelle Rinnen", "year-round, deep fast runs"), ["perlidae", "pteronarcyidae"]],
    goldenstone: [T("Nymphe", "Nymph"), T("Goldgelbe Steinfliegennymphe (Perla)", "Golden-yellow stonefly nymph (Perla)"), "#6–10", T("Frühjahr bis Sommer, schnelles Wasser", "spring to summer, fast water"), ["perlidae"]],
    sowbug: [T("Nymphe", "Nymph"), T("Wasserassel", "Aquatic sowbug"), "#14–18", T("kalkreiche Bäche, Krautbänke, ganzjährig", "calcium-rich streams, weed beds, year-round"), ["asellus"]],
    caddislarva: [T("Nymphe", "Nymph"), T("Köcherfliegenlarve ohne Köcher, grün oder creme", "Caseless caddis larva, green or cream"), "#10–16", T("ganzjährig, Strömung", "year-round, current"), ["rhyacophilidae", "hydropsychidae"]],
    birdsnest: [T("Nymphe", "Nymph"), T("Struppige Allround-Nymphe: Köcherlarven und Eintagsfliegen", "Scruffy all-round nymph: caddis larvae and mayflies"), "#10–16", T("ganzjährig", "year-round"), ["limnephilidae", "heptageniidae"]],
    waltsworm: [T("Nymphe", "Nymph"), T("Unauffällige Allround-Nymphe: Flohkrebs, Köcherlarve, Eintagsfliegennymphe", "Drab all-round nymph: scud, caddis larva, mayfly nymph"), "#10–16", T("ganzjährig, Euronymphing", "year-round, Euro nymphing"), ["gammarus", "limnephilidae"]],
    sexywalts: [T("Nymphe", "Nymph"), T("Walt's Worm mit Glanz: Flohkrebs und Köcherlarve", "Walt's Worm with sparkle: scud and caddis larva"), "#12–16", T("Euronymphing", "Euro nymphing"), ["gammarus", "limnephilidae"]],
    mopfly: [T("Nymphe", "Nymph"), T("Schnakenlarve (Tipula), große Köcherfliegenlarve; in Chartreuse auch Raupe", "Crane fly larva (Tipula), large caddis larva; in chartreuse also a caterpillar"), "#8–12", T("Hochwasser, trübes Wasser", "high water, murky water"), ["tipulidae", "limnephilidae"]],
    squirmy: [T("Nymphe", "Nymph"), T("Wurm, sehr beweglich", "Worm, very lively"), "#10–14", T("nach Regen, Hochwasser", "after rain, high water"), []],
    clouser: ["Streamer", T("Kleinfische und Brut, läuft mit der Hakenspitze nach oben", "Baitfish and fry, rides hook point up"), "#2–8", T("Seen, tiefe Rinnen, Barsch und Hecht", "lakes, deep runs, perch and pike"), []],
    zonker: ["Streamer", T("Kleinfische; der Kaninchenstreifen bewegt sich lebendig", "Baitfish; the rabbit strip moves in a lifelike way"), "#2–8", T("Hochwasser, große Forellen", "high water, big trout"), []],
    mickeyfinn: ["Streamer", T("Klassischer Bucktail in Gelb und Rot: Kleinfische", "Classic bucktail in yellow and red: baitfish"), "#6–10", T("trübes Wasser, Bachforelle", "murky water, brown trout"), []],
    blackghost: ["Streamer", T("Klassischer Federstreamer: Kleinfische", "Classic feather-wing streamer: baitfish"), "#4–10", T("Seen, Dämmerung", "lakes, dusk"), []],
    grayghost: ["Streamer", T("Klassischer Federstreamer: Stint (Smelt) und andere schlanke Kleinfische", "Classic feather-wing streamer: smelt and other slender baitfish"), "#2–8", T("Seen, Frühjahr", "lakes, spring"), []],
    eggleech: ["Streamer", T("Egel mit Ei-Kopf", "Leech with an egg head"), "#4–10", T("Herbst und Winter, zur Laichzeit", "fall and winter, during spawning"), ["leech"]],
    bunnyleech: ["Streamer", T("Egel aus Kaninchenstreifen", "Rabbit-strip leech"), "#4–10", T("Seen, trübes Wasser", "lakes, murky water"), ["leech"]],
    sexdungeon: ["Streamer", T("Großer Gelenkstreamer (Kelly Galloup): Koppe, Krebs, Kleinfisch", "Large articulated streamer (Kelly Galloup): sculpin, crayfish, baitfish"), T("#1/0 vorn, #2 hinten", "#1/0 front, #2 rear"), T("Hochwasser, große Bachforellen, Herbst", "high water, big brown trout, fall"), []],
    circuspeanut: ["Streamer", T("Gelenkstreamer (Russ Maddin): Koppe", "Articulated streamer (Russ Maddin): sculpin"), T("#6 vorn, #8 hinten, größere Varianten üblich", "#6 front, #8 rear, larger variants common"), T("Herbst, trübes Wasser", "fall, murky water"), []],
    sparkleminnow: ["Streamer", T("Glitzernder Kleinfisch", "Flashy baitfish"), "#4–8", T("klares Wasser, sonnige Tage", "clear water, sunny days"), []],
    kreelex: ["Streamer", T("Blinkender Kleinfisch aus Flash", "Flashing baitfish made of flash"), "#2–6", T("trübes Wasser, Barsch und Forelle", "murky water, perch and trout"), []],
    dahlberg: ["Streamer", T("Hirschhaar-Diver: Maus, Frosch oder Kleinfisch an der Oberfläche", "Deer-hair diver: mouse, frog or baitfish at the surface"), "#2–6", T("Hecht und Barsch, Abenddämmerung", "pike and perch, at dusk"), []],
    deceiver: ["Streamer", T("Beutefisch, im Süß- und Salzwasser", "Baitfish, in fresh and salt water"), "#2–6", T("Hecht, Meer", "pike, sea"), []],
    maraboumuddler: ["Streamer", T("Muddler mit Marabou-Schwanz: Koppe", "Muddler with marabou tail: sculpin"), "#4–10", T("Dämmerung", "dusk"), []],
    hacklestacker: ["Emerger", T("Schlüpfende und frisch geschlüpfte Eintagsfliege, hier Baetis; auch als Spinner", "Hatching and freshly hatched mayfly, here Baetis; also as a spinner"), "#16–22", T("Schlupf, im Film ohne Zug treiben lassen; Baetis auch im Winter", "hatch, drift it drag-free in the film; Baetis in winter too"), ["baetidae"]],
    stackeradams: ["Emerger", T("Eintagsfliegen allgemein, tief im Film", "Mayflies in general, low in the film"), "#10–24", T("Schlupf, im Film ohne Zug treiben lassen", "hatch, drift it drag-free in the film"), ["baetidae", "heptageniidae"]],
    drunkdisorderly: ["Streamer", T("Gelenkstreamer mit Keilkopf: Kleinfisch, der seitlich ausbricht", "Articulated streamer with a wedge head: baitfish darting sideways"), T("#3/0 vorn, #1/0 hinten", "#3/0 front, #1/0 rear"), T("große Forellen, Hecht", "big trout, pike"), []],
    huchenaesche: ["Streamer", T("Huchenstreamer: Äsche", "Huchen streamer: grayling"), T("#5/0 vorn, #3/0 hinten, 15–25 cm lang", "#5/0 front, #3/0 rear, 15–25 cm long"), T("Huchen: Herbst und Winter, tiefe Gumpen und Strömungskanten, langsam am Grund", "huchen: fall and winter, deep pools and current seams, slowly along the bottom"), []],
    huchennase: ["Streamer", T("Huchenstreamer: Nase, Döbel und andere Weißfische", "Huchen streamer: nase, chub and other coarse fish"), T("#5/0 vorn, #3/0 hinten, 15–25 cm lang", "#5/0 front, #3/0 rear, 15–25 cm long"), T("Huchen: langsamere, wärmere Strecken, Herbst und Winter", "huchen: slower, warmer stretches, fall and winter"), []],
    huchenforelle: ["Streamer", T("Huchenstreamer: Regenbogenforelle", "Huchen streamer: rainbow trout"), T("#5/0 vorn, #3/0 hinten, 15–25 cm lang", "#5/0 front, #3/0 rear, 15–25 cm long"), T("Huchen: kalte, schnelle Strecken, Herbst und Winter", "huchen: cold, fast stretches, fall and winter"), []],
    huchenkanin: ["Streamer", T("Huchenstreamer, dunkel und schwer: Koppe und andere Bodenfische", "Huchen streamer, dark and heavy: sculpin and other bottom fish"), T("#5/0 vorn, #3/0 hinten, rund 20 cm lang", "#5/0 front, #3/0 rear, about 20 cm long"), T("Huchen: tiefe Gumpen, langsam am Grund", "huchen: deep pools, slowly along the bottom"), []],
    huchenschwarzgelb: ["Streamer", T("Huchenstreamer in Kontrastfarben, kein bestimmtes Vorbild", "Huchen streamer in contrasting colors, no specific model"), T("#4/0 vorn, #2/0 hinten, rund 17 cm lang", "#4/0 front, #2/0 rear, about 17 cm long"), T("Huchen: trübes Wasser, Morgen- und Abenddämmerung", "huchen: murky water, dawn and dusk"), []],
    dubsculpin: ["Streamer", T("Koppe", "Sculpin"), T("#2, mit Gelenk", "#2, articulated"), T("nah am Grund, große Forellen", "close to the bottom, big trout"), []],
    epbaitfish: ["Streamer", T("Kleinfisch mit hohem, schmalem Körper", "Baitfish with a deep, narrow body"), "#1/0", T("Hecht, Barsch und andere Raubfische", "pike, perch and other predators"), []],
    nayatbaitfish: ["Streamer", T("Schlanker Kleinfisch", "Slim baitfish"), "#2", T("Raubfische, klares Wasser", "predators, clear water"), []],
    hollowfleye: ["Streamer", T("Großer Beutefisch", "Large baitfish"), "#1/0–6/0", T("Hecht und andere Raubfische, auch im Meer", "pike and other predators, in the sea too"), []],
    blacknosedace: ["Streamer", T("Kleiner Karpfenfisch mit dunklem Seitenstreifen", "Small minnow with a dark side stripe"), "#4–10", T("Forellen, Bäche und kleine Flüsse", "trout, streams and small rivers"), []],
    littlebrooktrout: ["Streamer", T("Junger Bachsaibling", "Young brook trout"), "#6–10", T("Forellen und Saiblinge", "trout and char"), []],
    thundercreek: ["Streamer", T("Schlanker Kleinfisch mit glattem Kopf", "Slim baitfish with a smooth head"), "#2–8", T("Forellen", "trout"), []],
    brightbutt: [T("Nymphe", "Nymph"), T("Zuckmückenpuppe mit Reizpunkt", "Midge pupa with a hotspot"), "#20", T("tief geführt, auch im Winter", "fished deep, in winter too"), ["midge_pupa"]],
    cdcltolive: [T("Trockenfliege", "Dry fly"), T("Helle, olive Eintagsfliegen-Duns", "Pale olive mayfly duns"), "#18–20", T("schlechtes Licht, Äschen und Forellen", "poor light, grayling and trout"), ["baetidae"]],
    cdcblackant: ["Terrestrial", T("Kleine geflügelte Ameise", "Small winged ant"), "#20–22", T("Ameisenflug im Sommer", "ant flights in summer"), ["lasius", "formica"]],
  };
  /* Ansicht „Im Wasser“: Blick des Fisches und wie sich Materialien bewegen */
  addSrc("builder", [
    ["The Field: How does a trout see a fly?", "https://www.thefield.co.uk/?p=44347"],
    ["Wikipedia: Snell’s window", "https://en.wikipedia.org/wiki/Snell%27s_window"],
    ["Wikipedia: Klinkhammer", "https://en.wikipedia.org/wiki/Klinkhammer"],
    ["MidCurrent: Marabou, The Soft Sell", "https://midcurrent.com/?p=724"],
    ["California Fly Fisher: Making the Right Moves", "https://calflyfisher.com/tips-and-techniques/catchy-ideas-making-the-right-moves/"],
    ["Umpqua: Why Jig Hooks?", "https://umpqua.com/stories/why-jig-hooks"]
  ]);
  /* Vorlagen der Hakenformen (Maße in fly-model.js) */
  addSrc("builder", [
    [T("Fulling Mill: Haken ohne Widerhaken", "Fulling Mill: barbless hooks"), "https://www.fullingmill.com/products-us/Fly-Tying-Materials-US/Hooks-US/Barbless-Hooks-US"],
    [T("Fulling Mill: Trockenhaken", "Fulling Mill: dry-fly hook"), "https://www.fullingmill.com/Complete-Dry-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Trockenhaken, weiter Bogen", "Fulling Mill: dry-fly hook, wide gape"), "https://www.fullingmill.com/Ultimate-Dry-Fly-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Trockenhaken, langer Schenkel", "Fulling Mill: dry-fly hook, long shank"), "https://www.fullingmill.com/Complete-Dry-Long-Shank-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Midge-Haken", "Fulling Mill: midge hook"), "https://www.fullingmill.com/Tactical-Midge-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Nymphenhaken", "Fulling Mill: nymph hook"), "https://www.fullingmill.com/Nymph-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Allround-Haken", "Fulling Mill: all-round hook"), "https://www.fullingmill.com/Ideal-Trout-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Wettkampfhaken", "Fulling Mill: competition hook"), "https://www.fullingmill.com/Comp-Heavyweight-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Kurzschenkelhaken", "Fulling Mill: short-shank hook"), "https://www.fullingmill.com/Grab-Gape-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Larvenhaken", "Fulling Mill: larva hook"), "https://www.fullingmill.com/Czech-Nymph-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Jig-Haken", "Fulling Mill: jig hook"), "https://www.fullingmill.com/Jig-Force-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Jig-Haken, kurz und weit", "Fulling Mill: jig hook, short and wide"), "https://www.fullingmill.com/Jig-Force-Short-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Jig-Haken, langer Schenkel", "Fulling Mill: jig hook, long shank"), "https://www.fullingmill.com/Jig-Force-Long-Black-Nickel-Barbless-US"],
    [T("Fulling Mill: Großer Bogenhaken", "Fulling Mill: big bug hook"), "https://www.fullingmill.com/Tactical-Big-Bug-Non-Reflective-Black-Barbless-US"],
    [T("Fulling Mill: Kurzschenkelhaken für Käfer und Humpies", "Fulling Mill: short-shank hook for beetles and Humpies"), "https://www.fullingmill.com/Tactical-Shorty-Non-Reflective-Black-Barbless-US"],
    [T("J. Stockard: kurzer Jig-Haken für Euro-Nymphen", "J. Stockard: short jig hook for Euro nymphs"), "https://www.jsflyfishing.com/products/fm5125-jig-force-short-barbless-black-nickel-fly-hooks"],
    [T("DIY Fly Fishing: CDC Bubble Midge, kurzer runder Haken", "DIY Fly Fishing: CDC bubble midge, short curved hook"), "https://diyflyfishing.com/video-cdc-bubble-midge-by-davie-mcphail/"],
    [T("Fly Fish Food: Duracell Jig, Material und Aufbau", "Fly Fish Food: Duracell Jig, materials and build"), "https://www.flyfishfood.com/blogs/nymph-tutorials/duracell-jig"]
  ]);
  /* Vorlagen der CDC-Muster und Jig-Streamer aus build/cdc_flies.js */
  addSrc("builder", [
    ["California Fly Fisher: CDC Emerger", "https://calflyfisher.com/tips-and-techniques/cdc-emerger/"],
    ["Global FlyFisher: CDC Loop Wing Emerger", "https://globalflyfisher.com/node/52627"],
    ["The Fly Bench: CDC Loop Wing Emerger", "https://theflybench.com/patterns/cdc-loop-wing-emerger/"],
    ["Northern Illinois Fly Tyers: Loop Wing Emerger", "https://northernillinoisflytyers.blogspot.com/2014/10/loop-wing-emerger.html"],
    ["Jump Creek Flies: CDC Bubble Emerger", "http://blog.jumpcreekflies.com/2011/05/featured-product-cdc-bubble-emerger.html"],
    ["Global FlyFisher: CDC Bubble Emerger Midge/Caddis", "https://globalflyfisher.com/video/cdc-bubble-emerger-midgecaddis"],
    ["Global FlyFisher: CDC Bubble Emerger Caddis", "https://globalflyfisher.com/video/cdc-bubble-emerger-caddis"],
    ["Fly Fishing the Sierra: CDC Bubbleback Caddis", "https://flyfishingthesierra.com/?p=20842"],
    ["Fly Fishing the Sierra: Bubbleback Emerger", "https://flyfishingthesierra.com/?p=20808"],
    ["Hatch Magazine: CDC Shuttlecock Buzzer", "https://www.hatchmag.com/articles/stillwater-flies-tying-cdc-shuttlecock-buzzer/7711168"],
    ["Fly Fishing the Sierra: CDC Cripple Dun", "https://flyfishingthesierra.com/?p=20127"],
    ["Fly Fishing the Sierra: CDC Captive Dun", "https://flyfishingthesierra.com/?p=20132"],
    ["Fly Fishing the Sierra: CDC Dun", "https://flyfishingthesierra.com/?p=20113"],
    ["Fly Fishing the Sierra: Biot Body Parachute Dun", "https://flyfishingthesierra.com/?p=20064"],
    ["Tackle Village: CDC Caddis Emerger", "https://tacklevillage.com/tying-the-cdc-caddis-emerger/"],
    ["Orvis: CDC Transitional Midge", "https://howtoflyfish.orvis.com/fly-tying-videos/emerger-flies/820-cdc_transitional_midge"],
    ["MidCurrent: F-Fly", "https://midcurrent.com/?p=46942"],
    ["Tackle Village: CDC F-Fly", "https://tacklevillage.com/?p=6490"],
    ["MidCurrent: CDC & Elk", "https://midcurrent.com/videos/tying-cdc-elk-fly/"],
    ["Fly Fisherman: CDC & Elk", "https://www.flyfisherman.com/editorial/fly-tying-the-cdc-and-elk/151851"],
    ["Charlie’s Fly Box: CDC Comparadun", "https://charliesflybox.com/blogs/step-by-step-tutorials/cdc-comparadun"],
    ["Charlie’s Fly Box: CDC Pheasant Tail", "https://charliesflybox.com/blogs/step-by-step-tutorials/cdc-pheasant-tail"],
    ["NetKnots: CDC Biot Dun", "https://www.netknots.com/fly-tying/cdc-biot-dun"],
    ["Global FlyFisher: CDC Para Emerger", "https://globalflyfisher.com/video/cdc-para-emerger"],
    ["Global FlyFisher: CDC Adult Midge", "https://globalflyfisher.com/video/cdc-adult-midge"],
    ["Tactical Fly Fisher: Performance Enhancing Dun", "https://tacticalflyfisher.com/blogs/news/tying-the-ped-performance-enhancing-dun"],
    ["Dakota Angler & Outfitter: IOBO Humpy", "https://flyfishsd.com/blogs/blog/iobo-humpy"],
    ["CDC Ant", "https://www.johnkreft.com/terrestrial-fly-patterns/harrops-cdc-ant/"],
    ["Fly Fishing Bosnia: Ado Flies", "https://flyfishing-bosnia.com/product-category/ado-flies/"],
    ["Kuchelmeister Flies: Trockenfliegen", "https://www.kuchelmeisterflies.com/trockenfliegen"],
    ["Kuchelmeister Flies: Nymphen", "https://www.kuchelmeisterflies.com/nymphen"],
    ["Fulling Mill: Top 10 Jig Streamers", "https://blog.fullingmill.com/top-10-jig-streamers/"],
    ["Fly Fish Food: Jiggy Fat Minnow", "https://www.flyfishfood.com/2019/11/jiggy-fat-minnow.html"],
    ["Fly Fish Food: Jig Streamer Sculpin", "https://www.flyfishfood.com/blogs/streamer-tutorials/jig-streamer-sculpin"],
    ["North 40: Flash N’ Grab", "https://north40.com/blog/fly-tying-learning-to-tie-the-flash-n-grab-streamer-pattern"],
    ["MidCurrent: Mini Jig Crayfish", "https://midcurrent.com/v2/how-to-tie-the-mini-jig-crayfish/"],
    ["Big Y Fly Co: Mini Gulp Sculp", "https://bigyflyco.com/products/keslars-mini-gulp-sculp-byfullingmill"],
    ["California Fly Fisher: Hackle Stacker BWO", "https://calflyfisher.com/tips-and-techniques/hackle-stacker-bwo/"],
    ["Fly Fishing the Sierra: Hackle Stacker", "https://flyfishingthesierra.com/hackle-stacker/"],
    ["Northern Illinois Fly Tyers: Hackle Stacker Adams", "https://northernillinoisflytyers.blogspot.com/2014/12/hackle-stacker-adams.html"],
    ["Orvis: Hackle Stacker Hendrickson", "https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/874-hackle_stacker_hendrickson"]]);
  /* Vorlagen der Gelenk- und Huchenstreamer aus build/streamer_flies.js */
  addSrc("builder", [
    ["Fly Fishing the Sierra: Circus Peanut", "https://flyfishingthesierra.com/circus-peanut/"],
    ["Fly Fisherman: Circus Peanut", "https://www.flyfisherman.com/editorial/circus-peanut-great-lakes-steelhead/548434"],
    ["Trident Fly Fishing: Galloup’s Dungeon", "https://www.tridentflyfishing.com/blogs/all/how-to-tie-galloups-dungeon"],
    ["Charlie’s Fly Box: Drunk & Disorderly", "https://charliesflybox.com/blogs/step-by-step-tutorials/drunk-disorderly"],
    ["Fly Fisherman: How to Make Jointed Flies", "https://www.flyfisherman.com/editorial/how-to-make-jointed-flies/152940"],
    [T("Huchen mit der Fliege: Fly Fishing Online", "Huchen on the fly: Fly Fishing Online"), "https://flyfishing.online/en/fly-fishing-for-hucho-hucho.html"],
    [T("Huchen in Slowenien: Fly Fishing Odec", "Huchen in Slovenia: Fly Fishing Odec"), "https://flyfishingodec.com/en/huchen-fly-fishing-slovenia/"],
    [T("Huchen im Winter: Fly Fishing Alpe Adria", "Huchen in winter: Fly Fishing Alpe Adria"), "https://flyfishingalpeadria.com/winter-sunsets-with-the-thousand-cast-fish/"],
    [T("Huchenstreamer: Hucho Fishing", "Huchen flies: Hucho Fishing"), "https://huchofishing.com/huchen-flies/"],
    [T("Huchenstreamer: Websta", "Huchen streamers: Websta"), "https://www.websta.at/fliegenfischen/fliegen/huchenstreamer/"],
    [T("Huchenstreamer: Rudi Heger", "Huchen streamers: Rudi Heger"), "https://www.rudiheger.eu/fliegen/streamer/huchen.html"],
    ["Streamer Fishing: Hucho hucho", "https://streamerfishing.com/hucho-hucho-europes-ultimate-streamer-fish/"],
    [T("Huchenfischen in Slowenien: Fly Fishing Odec", "Huchen fly fishing in Slovenia: Fly Fishing Odec"), "https://www.flyfishingodec.com/en/huchen-fly-fishing-slovenia/"]]);
  /* EP-Fiber, Bucktail, Nayat und klassische Streamer */
  addSrc("builder", [
    ["Fly Fish Food: Dubbing Loop Sculpin", "https://flyfishfood.com/blogs/streamer-tutorials/dubbing-loop-sculpin"],
    ["Trident Fly Fishing: EP Baitfish", "https://www.tridentflyfishing.com/blogs/all/ep-baitfish-fly-tying-tutorial"],
    ["Fly Fisherman: Juvenile Trout Imitations", "https://www.flyfisherman.com/editorial/staton-kliens-juvenile-trout-lmitations/152316"],
    ["Fly Fisherman: Tying Hollow Fleyes", "https://www.flyfisherman.com/editorial/fly-tying-hollow-fleyes/151795"],
    ["ADH-Fishing: Articulated Hollow Bucktail Fleye", "https://www.adh-fishing.com/adh-world/adh-fishing-tv/tying-video-articulated-hollow-bucktail-fleye-pike-streamer-by-martin-rieck"],
    ["Global FlyFisher: Simple Nayat Baitfish", "https://globalflyfisher.com/node/71133"],
    ["ADH-Fishing: Pike Runner Streamer", "https://www.adh-fishing.com/adh-world/adh-fishing-tv/fly-tying-video-pike-runner-streamer"],
    ["Global FlyFisher: Blacknosed Dace", "https://globalflyfisher.com/forage-fish-streamers/blacknosed-dace"],
    ["SST Flies: Black Nose Dace", "https://sstflies.blogspot.com/2018/08/black-nose-dace.html"],
    ["Fly Fishing the Sierra: Little Brook Trout", "https://flyfishingthesierra.com/?p=21437"],
    ["Global FlyFisher: Thunder Creek", "https://globalflyfisher.com/streamers/thunder-creek-flies"],
    ["J’s Fly Fishing: Brite Butt Zebra Midge", "https://www.jsflyfishing.com/pages/flybrary/brite-butt-zebra-midge"]]);
  /* Einordnung modern, traditionell, zeitlos (build/fly_era.js) */
  addSrc("builder", [
    ["Wikipedia: Adams (dry fly)", "https://en.wikipedia.org/wiki/Adams_(dry_fly)"], ["Wikipedia: Royal Wulff", "https://en.wikipedia.org/wiki/Royal_Wulff"],
    ["MidCurrent: The Four Horsemen of Classic Trout Streamers", "https://midcurrent.com/?p=46163"],
    ["Charlie’s Fly Box: The Evolution of Modern Streamer Design", "https://charliesflybox.com/blogs/blog/the-evolution-of-modern-streamer-design"],
    ["Fly Fishing the Sierra: Walt’s Worm", "https://flyfishingthesierra.com/waltworm.htm"], ["Fly Fishing the Sierra: WD-40", "https://flyfishingthesierra.com/wd40.htm"]]);
  /* Typ-Namen wie in PATTERNS/BINFO (gleiche Sprache, damit der Typ-Filter passt); FB.TYPES nur als Rückfall */
  const FTYPE = {dry: T("Trockenfliege", "Dry fly"), nymph: T("Nymphe", "Nymph"), streamer: "Streamer"};
  let EXTRA = [];
  /* Name wie im Baukasten, der alte Atlas-Name bleibt als Suchbegriff (Spalte 8) */
  /* Binderezept zum Baukasten-Muster (Starter-Box), falls die Zeile keins nennt */
  const recOf = id => { if (!id || typeof RECIPES === "undefined") return ""; const r = RECIPES.find(x => x.bfly === id); return r ? r.id : ""; };
  const baseRows = () => PATTERNS.map(p => { const q = p.slice(); q[7] = p[7] || BFLY[p[0]] || ""; q[6] = p[6] || recOf(q[7]); const f = typeof FB !== "undefined" && FB.FLIES.find(x => x.id === q[7]); if (f && f.name !== p[0]) { q[0] = f.name; q[8] = p[0]; } return q; });
  const allRows = () => baseRows().concat(EXTRA);
  /* ohne eigene Angaben: die Insekten, bei denen das Muster genannt ist */
  const patGroups = id => ALL.filter(g => g.flies.some(n => PAT[n] === id)).map(g => g.id);
  function buildExtras() {
    if (typeof FB === "undefined") return;
    const used = new Set(baseRows().map(p => p[7]).filter(Boolean));
    EXTRA = FB.FLIES.filter(f => !used.has(f.id)).map(f => { const h = f.slots.find(s => s.type === "hook"); const i = BINFO[f.id]; return i ? [f.name, i[0], i[1], i[2], i[3], i[4].filter(g => GROUP_BY_ID[g]), recOf(f.id), f.id] : [f.name, FTYPE[f.type] || FB.TYPES[f.type] || "", f.tag, h ? "#" + h.size : "", "", patGroups(f.id), recOf(f.id), f.id]; }).sort((a, b) => a[0].localeCompare(b[0], LANG));
  }
  /* Suchtext einer Zeile: Name, Typ, Imitation, Haken, Einsatz, alter Name und Insektengruppen */
  const rowText = p => fold(p.slice(0, 5).join(" ") + " " + (p[8] || "") + " " + p[5].map(g => GROUP_BY_ID[g] ? GROUP_BY_ID[g].de : "").join(" "));
  /* Kennt der Atlas einen Musternamen? Damit nur Namen zum Knopf in den Atlas werden, zu denen er etwas zeigt. Die Suchtexte werden neu gebaut, sobald der Baukasten geladen ist */
  let TXT = null, txtFb = false;
  window.atlasHas = name => { const fb = typeof FB !== "undefined", q = fold(String(name || "").trim());
    if (!TXT || txtFb !== fb) { buildExtras(); TXT = allRows().map(rowText); txtFb = fb; }
    return !!q && TXT.some(t => t.includes(q)); };
  /* Angaben zu einem Baukasten-Muster: [Name, Typ, Imitiert, Haken, Einsatz, Gruppen, Rezept der Starter-Box, Muster-ID, alter Name], dazu der Suchtext */
  let ROW = null; /* einmal gebaut, sobald der Baukasten da ist: Listen fragen über 150 Muster einzeln ab */
  window.atlasRowFor = id => { if (!ROW) { if (typeof FB === "undefined") return allRows().find(p => p[7] === id) || null; buildExtras(); ROW = new Map(); allRows().forEach(p => { if (!ROW.has(p[7])) ROW.set(p[7], p); }); } return ROW.get(id) || null; };
  window.atlasText = p => rowText(p);

  /* ---------- Beute und Probe: die Seiten selbst baut wasser.js ---------- */
  /* Nachweise im Quellen-Verzeichnis (Ressourcen): je Fisch die Grundlage, dazu die verlinkten Arbeiten */
  /* Rezepte der Muster aus build/insect_flies.js */
  addSrc("builder", [["johnkreft.com: Blue Wing Olive (BWO) Parachute", "https://www.johnkreft.com/mayfly-fly-patterns/blue-wing-olive-bwo-parachute/"], ["flyanglersonline.com: March Brown Nymph, Fly of the Week #70", "https://www.flyanglersonline.com/t/march-brown-nymph-fly-of-the-week-70/3641"], ["Flytying: New and Old: Walker's Mayfly Nymph", "https://flytyingnewandold.blogspot.com/2021/08/walkers-mayfly-nymph.html"], ["Mission Viejo Fly Fishers (mvff.us): Spent Gnat (Mayfly)", "https://mvff.us/wp-content/uploads/2019/08/SPENT_GNAT.pdf"], ["Gwent Angling Society: Caenis, the angler's curse", "https://gwentanglingsociety.co.uk/2021/03/04/caenis-the-fishers-curse/"], ["Fishing Megastore blog: How to catch trout during a caenis hatch", "https://blog.fishingmegastore.com/2015/06/how-to-catch-trout-during-caenis-hatch.html"], ["All Things Fly Fishing: CDC Trico Dun", "https://allthingsflyfishing.blogspot.com/2011/06/featured-fly-cdc-trico-dun.html"], ["Identafly: Last Chance Cripple (Rene Harrop pattern)", "https://my.identafly.app/pattern/last-chance-cripple"], ["thefeatherbender.com: Sepia & Claret Dun", "https://thefeatherbender.com/sepia-claret-dun/"], ["Soft-Hackle Journal: Black Quill Emerging Nymph", "http://soft-hacklejournal.blogspot.com/2014/07/black-quill-emerging-nymph.html"], ["Trident Fly Fishing: How to tie the Gray Drake Spinner", "https://www.tridentflyfishing.com/blogs/all/how-to-tie-the-gray-drake-spinner-dry-fly-pattern"], ["Terry Drinkwine Outdoors: Ephoron (White Fly)", "https://terrydrinkwineoutdoors.com/2014/09/ephoron-white-fly/"], ["Orvis How to Fly Fish: Isonychia Parachute", "https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/726-isonychia_parachute"], ["howtoflyfish.orvis.com: Isonychia Nymph", "https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/673-isonychia-nymph"], ["howtoflyfish.orvis.com: Corded Cased Caddis", "https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/1207-corded_cased_caddis"], ["gbflycasters.org: Green Rockworm", "https://gbflycasters.org/fly_tying/patterns/Green%20Rockworm/Green%20Rockworm.htm"], ["flyfishfood.com: Micro Caddis Pupa", "https://www.flyfishfood.com/blogs/nymph-tutorials/micro-caddis-pupa"], ["gbflycasters.org: Micro Caddis Fuzzball", "https://gbflycasters.org/fly_tying/patterns/Micro_Caddis_Fuzzball/Micro_Caddis_Fuzzball.htm"], ["globalflyfisher.com: Great Red Sedge / Murrough", "https://globalflyfisher.com/node/62619"], ["globalflyfisher.com: The Real Deer Hair", "https://globalflyfisher.com/node/13764"], ["flyfysher.com: Adult Caddis", "https://flyfysher.com/patterns/adult-caddis"], ["thefeatherbender.com: Long Horn Caddis Pupa", "https://thefeatherbender.com/long-horn-caddis-pupa/"], ["fish4flies.com: Black Sedge", "https://www.fish4flies.com/Dry/Sedge/Black-Sedge"], ["globalflyfisher.com: Small GH Cinnamon Sedge", "https://globalflyfisher.com/video/small-gh-cinnamon-sedge"], ["flyfishingthesierra.com: Deep Sparkle Pupa", "https://flyfishingthesierra.com/?p=20854"], ["theflybench.com: CDC Caddis", "https://theflybench.com/patterns/cdc-caddis/"], ["Fly Fisherman: Chubby Chernobyl elevated", "https://www.flyfisherman.com/editorial/chubby-chernobyl-elevated/370481"], ["Frosty Fly: Little Brown Stonefly with Jim Misiura", "https://frostyfly.com/blogs/fly-tying-tutorials/fly-tying-little-brown-hemingways-stonefly-jim-misiura/"], ["Planettrout: Nemoura stone flymph", "https://planettrout.wordpress.com/tag/nemoura-stone-flymph/"], ["Tanfield Angling Club: Walbran's recommended flies", "https://www.tanfieldac.co.uk/walbrans-recommended-flies/"], ["SST Flies: February Red soft hackle", "https://sstflies.blogspot.com/2015/11/february-red-soft-hackle.html"], ["SWTU: Dark Spanish Needle", "https://www.swtu.org/2023/11/07/dark-spanish-needle/"], ["Orvis: Little Black Stonefly", "https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/816-little_black_stonefly"], ["Orvis: Little Black Stonefly Nymph", "https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/669-little_black_stonefly_nymph"], ["Charlie's Fly Box: Parachute Damsel Adult", "https://charliesflybox.com/blogs/step-by-step-tutorials/parachute-damsel-adult"], ["Sea-Run: Butler's Bug Dragonfly Nymph", "https://sea-run.com/blogs/articles/butlers-bug-dragon-fly-nymph"], ["AvidMax: Hilbert's Black Fly Larvae", "https://www.avidmax.com/fly-tying-tuesday/hilberts-black-fly-larvae/"], ["intoflyfishing.com: How To Tie A Bloodworm Larva", "https://intoflyfishing.com/how-to-tie-a-bloodworm-larva/"], ["intoflyfishing.com: How to Tie a Basic Buzzer Fly", "https://intoflyfishing.com/how-to-tie-a-buzzer/"], ["avidmax.com: Shipman Buzzer", "https://www.avidmax.com/fly-tying-tuesday/shipman-buzzer/"], ["flytyinginventory.com: Corixa, How to Tie", "https://www.flytyinginventory.com/explore/corixa"], ["sexyloops.com: Sunk Lines and Big Women", "https://www.sexyloops.com/articles/boobies.shtml"], ["globalflyfisher.com: Bob's Backswimmer", "https://globalflyfisher.com/node/53671"], ["sea-ex.com: Fly Patterns (Alder wet)", "https://www.sea-ex.com/recreational1/fly1.htm"], ["hawker-overend.com: Alderfly identification and how to tie my best fly pattern", "https://hawker-overend.com/alderfly-trout-wet-fly-pattern/"], ["murraysflyshop.com: How to Fish and Tie the Murray's Hellgrammite", "https://www.murraysflyshop.com/pages/how-to-fish-and-tie-the-murrays-hellgrammite"], ["anglersentomology.libsyn.com: Episode 29 pics, patterns and links for beetles", "https://anglersentomology.libsyn.com/episode-29-pics-patterns-and-links-for-beetles"], ["theriffle.blogspot.com: Fly Focus: Pink Scud", "https://theriffle.blogspot.com/2018/12/fly-focus-pink-scud.html"], ["globalflyfisher.com: black and peacock spider", "https://globalflyfisher.com/video/black-and-peacock-spider-0"], ["globalflyfisher.com: Bigfoot Floating Snail", "https://globalflyfisher.com/node/69330"], ["tridentflyfishing.com: How to tie marabou leech fly pattern", "https://www.tridentflyfishing.com/blogs/all/how-to-tie-marabou-leech-fly-pattern"], ["Charlie's FlyBox: Parachute Ant", "https://charliesflybox.com/blogs/step-by-step-tutorials/parachute-ant"], ["Orvis: Cinnamon Flying Ant", "https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/899-cinnamon_flying_ant"], ["Missouri Trout Fisherman's Association: Coch-y-Bonddu", "https://www.mtfa-springfield.org/resources/fly-tying-recipes-patterns/wet-flies/coch-y-bonddu/"], ["Washington Fly Fishing forum: Lady Bug patterns", "https://www.washingtonflyfishing.com/threads/lady-bug-patterns.20402/"], ["Trident Fly Fishing: How to Tie the Morrish Hopper", "https://www.tridentflyfishing.com/blog/how-to-tie-the-morrish-hopper-fly-pattern/"], ["J. Stockard Flybrary: Letort Cricket", "https://www.jsflyfishing.com/pages/flybrary/letort-cricket"], ["Into Fly Fishing: How to Tie a GFA Hopper", "https://intoflyfishing.com/how-to-tie-a-gfa-hopper/"], ["Fly Fishing Club UK: Daddy Long Legs", "https://www.fly-fishing-club.co.uk/daddylonglegs.html"], ["Fly Anglers OnLine: Jassid (excerpt of Marinaro)", "https://www.flyanglersonline.com/flytying/fotw2/072002fotw.php"], ["tridentflyfishing.com: How to tie Hoov's Cicada fly", "https://www.tridentflyfishing.com/blogs/all/how-to-tie-hoovs-cicada-fly"], ["sunrayflyfish.com: Grayling flies, aphids, what pattern and how to fish them", "https://sunrayflyfish.com/en-us/blogs/news/grayling-flies-aphids-what-pattern-and-how-to-fish-them"], ["globalflyfisher.com: Foam Caterpillar", "https://globalflyfisher.com/node/14803"], ["tridentflyfishing.com: How to tie the White Moth dry fly", "https://www.tridentflyfishing.com/blog/how-to-tie-the-white-moth-dry-fly/"], ["flyfisherman.com: Tying Craven's Lucky B Fly", "https://www.flyfisherman.com/editorial/tying-cravens-lucky-b-fly/462101"], ["bart-lombardo-lnib.squarespace.com: Fly tying Friday, the Killer Bee", "https://bart-lombardo-lnib.squarespace.com/blog/2021/1/5/fly-tying-friday-the-killer-bee"], ["globalflyfisher.com: Soldier Palmer", "https://globalflyfisher.com/video/soldier-palmer"], ["softhacklepatternbook.blogspot.com: Eric's Beetle", "https://softhacklepatternbook.blogspot.com/2016/08/eric-beetle.html"], ["globalflyfisher.com: Domestic Fly", "https://globalflyfisher.com/patterns/domestic-fly"], ["softhacklepatternbook.blogspot.com: Cow Turd Flie or more commonly Cowdung", "https://softhacklepatternbook.blogspot.com/2014/07/cow-turd-flie-or-more-commonly-and.html"], ["globalflyfisher.com: Blue Bottle variant", "https://globalflyfisher.com/node/70828"], ["fish4flies.com: Termite", "https://www.fish4flies.com/Lures/Terrestrials-and-Grasshoppers/Termite"], ["flyfisherman.com: Beetle patterns that take summer trout", "https://www.flyfisherman.com/editorial/beetle-patterns-take-summer-trout/152218"], ["dakotaedge.com: Tying the Foam Spider", "https://dakotaedge.com/2019/06/29/tying-the-foam-spider/"], ["Fly Anglers OnLine: Phantom Midges", "https://www.flyanglersonline.com/t/phantom-midges/15891"], ["Orvis: Foam Beetle", "https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/733-foam_beetle"]]);
  addSrc("prey", PREY.flatMap(x => x.src).concat(PREY.map(x => [T("Foto", "Photo") + ": " + x.t + ", " + x.img.by + ", " + x.img.lic, x.img.page])));
})();
