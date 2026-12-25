"use strict";
/* Angaben zu den Mustern (Baukasten), Probe & Wasserqualität, Beute der Fische, Offline-Modus */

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
const KICK_STEPS = [
  T("Prüfe vorher die Regeln: Das Entnehmen von Tieren aus dem Wasser kann eingeschränkt sein. In Bayern z. B. erstreckt sich das Fischereirecht auch auf Fischnährtiere, in Schottland ist das Stören von Laichbetten verboten. Frage den Bewirtschafter.", "Check the rules first: taking animals out of the water may be restricted. In Bavaria, for example, fishing rights also cover fish-food organisms, and in Scotland disturbing spawning beds is prohibited. Ask the fishery manager."),
  T("Wähle eine Stelle mit Kies oder Steinen in Strömung. Stelle das Netz flussabwärts von dir senkrecht auf den Grund, die Öffnung gegen die Strömung. Du stehst direkt oberhalb des Netzes.", "Pick a spot with gravel or stones in the current. Set the net upright on the bottom downstream of you, with the opening facing into the current. You stand directly upstream of the net."),
  T("Wirble mit den Füßen den Boden etwa einen Meter oberhalb des Netzes auf (kicken), etwa 20 bis 30 Sekunden. Die Tiere treiben ins Netz.", "Stir up the bottom with your feet about one meter upstream of the net (kicking) for about 20 to 30 seconds. The animals drift into the net."),
  T("Kippe den Inhalt in eine helle Schale mit sauberem Wasser. So erkennst du Größe, Form und Farbe.", "Empty the contents into a light-colored tray with clean water. That way you can see size, shape and color."),
  T("Vergleiche die häufigsten Tiere mit den Fliegen in deiner Box. Du brauchst keinen Artnamen, nur Größe, Form und Farbe.", "Compare the most common animals with the flies in your box. You don't need a species name, just size, shape and color."),
  T("Setze alle Tiere sofort zurück ins Wasser, geschützte Arten (Krebse, Muscheln) sofort.", "Put all animals back in the water right away, protected species (crayfish, mussels) immediately.")
];
const KICK_MAP = [
  [T("Schlanke Nymphe, 3 Schwanzfäden, schwimmt flink", "Slender nymph, 3 tails, swims quickly"), T("Eintagsfliege (z. B. Baetis)", "Mayfly (e.g. Baetis)"), "Pheasant Tail #16–20"],
  [T("Flache, breite Nymphe unter Steinen, 2–3 Schwanzfäden", "Flat, wide nymph under stones, 2–3 tails"), T("Klammerer (Heptageniidae)", "Clinger (Heptageniidae)"), T("Hare’s Ear oder flache Nymphe #10–14", "Hare’s Ear or flat nymph #10–14")],
  [T("Robuste Nymphe, ruppiges Aussehen, zwischen Steinen", "Sturdy nymph, rough-looking, between stones"), T("Kriecher (Ephemerellidae)", "Crawler (Ephemerellidae)"), "Hare’s Ear #12–16"],
  [T("Larve im Köcher aus Sand oder Steinchen", "Larva in a case of sand or small stones"), T("Köcherfliege (z. B. Limnephilidae)", "Caddisfly (e.g. Limnephilidae)"), T("Köcherlarven-Imitation #10–14", "Cased caddis imitation #10–14")],
  [T("Grüne oder gelbliche Larve ohne Köcher", "Green or yellowish larva without a case"), T("Freilebende Köcherfliege (Rhyacophila)", "Free-living caddisfly (Rhyacophila)"), "Czech Nymph, Green Rock Worm #10–14"],
  [T("Große, kräftige Nymphe mit 2 Schwanzfäden", "Large, robust nymph with 2 tails"), T("Steinfliege", "Stonefly"), "Stonefly Nymph #6–10"],
  [T("Seitlich gedrückt, krümmt sich, hüpft", "Flattened sideways, curls up, hops"), T("Flohkrebs (Gammarus)", "Scud (Gammarus)"), "Scud #12–16"],
  [T("Rote oder helle Würmchen", "Red or pale little worms"), T("Zuckmückenlarven", "Midge larvae"), "Zebra Midge #16–20"],
  [T("Flach, grau, viele Beine", "Flat, gray, many legs"), T("Wasserassel", "Aquatic sowbug"), T("Isopod / Scud in grau", "Isopod / scud in gray")]
];
const AMPEL = [
  [T("Empfindlich (gute Wasserqualität)", "Sensitive (good water quality)"), T("Steinfliegen allgemein, Klammerer (Heptageniidae), Kriecher (Ephemerellidae), viele Köcherfliegen (z. B. Rhyacophilidae, Brachycentridae)", "Stoneflies in general, clingers (Heptageniidae), crawlers (Ephemerellidae), many caddisflies (e.g. Rhyacophilidae, Brachycentridae)")],
  [T("Mittel (breite Toleranz)", "Moderate (broad tolerance)"), T("Schwimmer (Baetidae), Netzbauer (Hydropsychidae), Köcherbauer (Limnephilidae, mittel bis empfindlich), Flohkrebse", "Swimmers (Baetidae), net-spinners (Hydropsychidae), case builders (Limnephilidae, moderate to sensitive), scuds")],
  [T("Tolerant (belastete oder schlammige Strecken)", "Tolerant (polluted or silty stretches)"), T("Rote Zuckmückenlarven (Chironomus), Wasserasseln, Egel, Schlammröhrenwürmer", "Red midge larvae (Chironomus), aquatic sowbugs, leeches, sludge worms")]
];
const SAPRO = [
  ["I", T("unbelastet bis sehr gering belastet", "unpolluted to very slightly polluted"), T("unter 1,5", "below 1.5"), T("Perla marginata (Steinfliege, 1,2); Epeorus assimilis (Eintagsfliege, 1,3)", "Perla marginata (stonefly, 1.2); Epeorus assimilis (mayfly, 1.3)")],
  ["I–II", T("gering belastet", "slightly polluted"), T("1,5–1,8", "1.5–1.8"), "–"],
  ["II", T("mäßig belastet", "moderately polluted"), T("1,8–2,3", "1.8–2.3"), T("Brachycentrus subnubilus (Köcherfliege, 2,0); Gammarus roeseli (Flohkrebs, 2,2)", "Brachycentrus subnubilus (caddisfly, 2.0); Gammarus roeseli (scud, 2.2)")],
  ["II–III", T("kritisch belastet", "critically polluted"), T("2,3–2,7", "2.3–2.7"), "–"],
  ["III", T("stark verschmutzt", "heavily polluted"), T("2,7–3,2", "2.7–3.2"), T("Wasserassel Asellus aquaticus (2,8); Eintags-, Stein- und Köcherfliegen fehlen meist", "Aquatic sowbug Asellus aquaticus (2.8); mayflies, stoneflies and caddisflies are usually absent")],
  ["III–IV", T("sehr stark verschmutzt", "very heavily polluted"), T("3,2–3,5", "3.2–3.5"), T("Rote Zuckmückenlarve Chironomus plumosus (3,4)", "Red midge larva Chironomus plumosus (3.4)")],
  ["IV", T("übermäßig verschmutzt", "excessively polluted"), T("3,5–4,0", "3.5–4.0"), "–"]
];

/* ============ BEUTE DER FISCHE ============ */
const PREY = [
  {k: "bachforelle", t: T("Bachforelle", "Brown trout"), lead: T("Opportunist: frisst, was in der Drift ankommt und mit wenig Aufwand zu fangen ist.", "Opportunist: eats whatever comes down in the drift and can be caught with little effort."),
   stand: T("Strömungskanten, hinter Steinen, unter Ufern. Größere Fische stehen mit Deckung im Rücken.", "Current seams, behind rocks, under banks. Bigger fish hold with cover at their back."),
   food: T("In nahrungsreichen Bächen stammt der Hauptteil der Beute aus dem Wasser: Eintagsfliegen, Zweiflügler (Zuckmücken und andere), Krebse. In Seen und Stauräumen spielen Fische und Krebse eine größere Rolle. Große Forellen fressen zunehmend Fische, Krebse und große Insekten.", "In food-rich streams most of the prey comes from the water: mayflies, true flies (midges and others), crustaceans. In lakes and reservoirs, fish and crustaceans play a bigger role. Large trout increasingly eat fish, crustaceans and large insects."),
   season: T("Spätsommer: weniger Wasserinsekten, mehr Landinsekten (Ameisen, Käfer, Heuschrecken). Winter: Nymphen und Zuckmücken. Frühjahr und Herbst: Baetis und andere Eintagsfliegen.", "Late summer: fewer aquatic insects, more terrestrials (ants, beetles, grasshoppers). Winter: nymphs and midges. Spring and fall: Baetis and other mayflies."),
   tips: T("Größe und Silhouette zuerst, dann Muster. Prüfe, was treibt, bevor du die Fliege wählst.", "Size and silhouette first, then pattern. Check what is drifting before you choose the fly."),
   src: T("Quelle: allgemeine Fachliteratur; keine einzelne Studie geprüft", "Source: general technical literature; no single study checked")},
  {k: "regenbogen", t: T("Regenbogenforelle", "Rainbow trout"), lead: T("In Mitteleuropa meist besetzt. Sehr aktiv, nimmt auch auffällige Fliegen.", "Mostly stocked in Central Europe. Very active, also takes flashy flies."),
   stand: T("Schnelleres, freies Wasser, Strömungszungen, Pool-Einläufe.", "Faster, open water, current tongues, pool inlets."),
   food: T("Wie die Bachforelle: Insektenlarven, Zuckmücken, Flohkrebse, Landinsekten, kleine Fische. Besetzte Fische nehmen nach dem Besatz zunächst oft alles Auffällige, später werden sie selektiver.", "Like the brown trout: insect larvae, midges, scuds, terrestrials, small fish. Right after stocking, stocked fish often take anything conspicuous; later they become more selective."),
   season: T("Frühjahr: Nymphen, Streamer; Sommer: Trockenfliegen und Terrestrials; Herbst: Baetis.", "Spring: nymphs, streamers; summer: dry flies and terrestrials; fall: Baetis."),
   tips: T("Gröberes Tippet und größere Muster sind eher möglich als bei Bachforelle oder Äsche.", "Heavier tippet and larger patterns are more feasible than with brown trout or grayling."),
   src: T("Quelle: allgemeine Erfahrung; keine gewässerspezifische Studie geprüft", "Source: general experience; no water-specific study checked")},
  {k: "aesche", t: T("Äsche", "Grayling"), lead: T("Feiner Fresser mit vielen kleinen Aufnahmen, steht oft im offenen Wasser.", "Delicate feeder taking many small items, often holds in open water."),
   stand: T("Run und Pool, freie Strömung, tiefere Strecken. Steigt zum Futter senkrecht auf.", "Runs and pools, open current, deeper stretches. Rises vertically to food."),
   food: T("Überwiegend Wasserinsekten. In Untersuchungen wurden aus der Drift vor allem Eintagsfliegen bevorzugt gefressen. Sie nimmt auch Bodentiere (Köcherfliegenlarven, Schnecken und Muscheln, Krebstiere). Landinsekten ergänzen die Nahrung, besonders im Spätsommer. Ein einzelner Fisch ist oft auf nur 2–3 Beutetypen fixiert.", "Mostly aquatic insects. In studies, mayflies were the preferred prey taken from the drift. It also takes bottom-dwelling animals (caddis larvae, snails and mussels, crustaceans). Terrestrials supplement the diet, especially in late summer. A single fish is often fixed on just 2–3 prey types."),
   season: T("Ändert sich mit Saison, Alter und Fluss. Ältere Äschen fressen mehr am Boden.", "Changes with season, age and river. Older grayling feed more on the bottom."),
   tips: T("Auf Eintagsfliegen-Schlupf und -Spinnerfall setzen. Kleine Fliegen, feines Tippet, sauber präsentieren. Wenn sie ablehnt: Größe und Silhouette prüfen.", "Focus on mayfly hatches and spinner falls. Small flies, fine tippet, clean presentation. If it refuses: check size and silhouette."),
   src: T("Quelle: Nature Scientific Reports (2019) und weitere Arbeiten zur Äschenernährung", "Source: Nature Scientific Reports (2019) and further work on grayling diet")},
  {k: "barbe", t: T("Barbe", "Barbel"), lead: T("Grundfresser mit unterständigem Maul, wühlt im Kies.", "Bottom feeder with an underslung mouth, roots through the gravel."),
   stand: T("Schnelle Kiesbänke und Rinnen, hinter Steinen. Oft in Gruppen.", "Fast gravel bars and runs, behind rocks. Often in groups."),
   food: T("Vorwiegend Bodentiere: kleine Krebse, Insektenlarven, Muscheln, Eintags- und Zuckmückenlarven. Junge Fische fressen viele Zuckmückenlarven und Kieselalgen.", "Mainly bottom-dwelling animals: small crustaceans, insect larvae, mussels, mayfly and midge larvae. Young fish eat many midge larvae and diatoms."),
   season: T("Wärmere Monate: aktiv am Grund. Im Winter oft in großen Gruppen in ruhigeren Abschnitten.", "Warmer months: active on the bottom. In winter often in large groups in calmer sections."),
   tips: T("Beschwerte Nymphe oder Streamer am Grund. Trockenfliegen spielen selten eine Rolle.", "Weighted nymph or streamer on the bottom. Dry flies rarely play a role."),
   src: T("Quellen: FishBase, Wikipedia (Barbus barbus), Studien zu Barben", "Sources: FishBase, Wikipedia (Barbus barbus), studies on barbel")},
  {k: "doebel", t: T("Döbel", "Chub"), lead: T("Allesfresser mit großem Maul, nimmt auch große Fliegen.", "Omnivore with a big mouth, also takes large flies."),
   stand: T("Unter Überhängen und Bäumen, in Pool-Köpfen, im Schatten.", "Under overhangs and trees, at the heads of pools, in the shade."),
   food: T("Wasser- und Landinsekten, Pflanzenteile, Fische und andere Kleintiere. Junge Fische fressen gemischt in flachen Uferzonen, große vor allem Flohkrebse und Kleinfische, gelegentlich Flusskrebse.", "Aquatic and terrestrial insects, plant matter, fish and other small animals. Young fish eat a mixed diet in shallow margins, large ones mainly scuds and small fish, occasionally crayfish."),
   season: T("Spätsommer: Heuschrecken und Käfer wirken gut.", "Late summer: grasshoppers and beetles work well."),
   tips: T("Hopper, Käfer, Nymphen, kleine Streamer. Vorsichtig anschleichen: Döbel sind scheu.", "Hoppers, beetles, nymphs, small streamers. Approach carefully: chub are wary."),
   src: T("Quellen: Wikipedia (Squalius cephalus), Fachartikel zur Ernährung", "Sources: Wikipedia (Squalius cephalus), technical articles on diet")}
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
  function buildExtras() {
    if (typeof FB === "undefined") return;
    const used = new Set(baseRows().map(p => p[7]).filter(Boolean));
    EXTRA = FB.FLIES.filter(f => !used.has(f.id)).map(f => { const h = f.slots.find(s => s.type === "hook"); const i = BINFO[f.id]; return i ? [f.name, i[0], i[1], i[2], i[3], i[4].filter(g => GROUP_BY_ID[g]), recOf(f.id), f.id] : [f.name, FTYPE[f.type] || FB.TYPES[f.type] || "", f.tag, h ? "#" + h.size : "", "", [], recOf(f.id), f.id]; }).sort((a, b) => a[0].localeCompare(b[0], LANG));
  }
  /* Suchtext einer Zeile: Name, Typ, Imitation, Haken, Einsatz, alter Name und Insektengruppen */
  const rowText = p => fold(p.slice(0, 5).join(" ") + " " + (p[8] || "") + " " + p[5].map(g => GROUP_BY_ID[g] ? GROUP_BY_ID[g].de : "").join(" "));
  /* Kennt der Atlas einen Musternamen? Damit nur Namen zum Knopf in den Atlas werden, zu denen er etwas zeigt. Die Suchtexte werden neu gebaut, sobald der Baukasten geladen ist */
  let TXT = null, txtFb = false;
  window.atlasHas = name => { const fb = typeof FB !== "undefined", q = fold(String(name || "").trim());
    if (!TXT || txtFb !== fb) { buildExtras(); TXT = allRows().map(rowText); txtFb = fb; }
    return !!q && TXT.some(t => t.includes(q)); };
  /* Angaben zu einem Baukasten-Muster: [Name, Typ, Imitiert, Haken, Einsatz, Gruppen, Rezept der Starter-Box, Muster-ID, alter Name], dazu der Suchtext */
  window.atlasRowFor = id => { buildExtras(); return allRows().find(p => p[7] === id) || null; };
  window.atlasText = p => rowText(p);

  /* ---------- Probe & Wasserqualität ---------- */
  const tb = (cols, rows) => `<div class="cal-wrap"><table class="cmp"><thead><tr>${cols.map(c => `<th>${E(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${E(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  $("#tab-probe").innerHTML = `<div class="page-head"><h2>${T("Probe &amp; Wasserqualität", "Sampling &amp; water quality")}</h2><p>${T("Mit einem Netz in wenigen Minuten sehen, was im Wasser lebt, und daraus Fliege und Gewässerzustand ableiten.", "Use a net to see in a few minutes what lives in the water, and work out the fly and the condition of the stream from it.")}</p></div>
    <h3 class="sub">${T("Kick-Sampling in 6 Schritten", "Kick sampling in 6 steps")}</h3>
    <ol class="steps">${KICK_STEPS.map(s => `<li>${E(s)}</li>`).join("")}</ol>
    <div class="flowhl">${T("<b>Nicht in Laichgruben kicken:</b> Forellen laichen im Herbst und Winter, Äschen im Frühjahr im Kies. Aufgewühlte Kiesflächen ohne Algenbewuchs und flache Gruben sind meist Laichplätze: Lass sie in Ruhe.", "<b>Don't kick in redds:</b> trout spawn in the gravel in fall and winter, grayling in spring. Disturbed gravel patches without algae growth and shallow pits are usually spawning sites: leave them alone.")}</div>
    <h3 class="sub">${T("Was du findest und was du anbietest", "What you find and what you fish")}</h3>
    ${tb([T("Das siehst du", "What you see"), T("Das ist es", "What it is"), T("Das bietest du an", "What you fish")], KICK_MAP)}
    <p class="hint">${T("Nimm die Tiere, die am häufigsten sind und in der Größe passen. Der Fisch frisst, was massenhaft da ist.", "Go by the animals that are most common and match them in size. Fish eat what is there in large numbers.")}</p>
    <h3 class="sub">${T("Was die Probe über das Wasser sagt", "What the sample tells you about the water")}</h3>
    <p>${T("Eintags-, Stein- und Köcherfliegen (EPT) reagieren empfindlich auf Verschmutzung. Viele verschiedene EPT-Tiere deuten auf gute Wasserqualität hin. Überwiegen rote Zuckmückenlarven und Wasserasseln, ist die Strecke belastet oder schlammig.", "Mayflies, stoneflies and caddisflies (EPT) are sensitive to pollution. Many different EPT animals point to good water quality. If red midge larvae and aquatic sowbugs dominate, the stretch is polluted or silty.")}</p>
    ${tb([T("Toleranz", "Tolerance"), T("Gruppen", "Groups")], AMPEL)}
    <p class="hint">${T("Grobe Faustregel. Die Toleranz schwankt auch innerhalb der Gruppen; genauere Werte gibt es auf Familienebene.", "Rough rule of thumb. Tolerance also varies within the groups; more precise values exist at family level.")}</p>
    <h3 class="sub">${T("Beispiel: Saprobien-System (Gewässergüte nach Indikatorarten)", "Example: saprobic system (water quality by indicator species)")}</h3>
    ${tb([T("Güteklasse", "Quality class"), T("Zustand", "Condition"), T("Saprobienindex", "Saprobic index"), T("Beispiele", "Examples")], SAPRO)}
    <p class="hint">${T("Angaben nach dem Hessen-Verfahren (HLNUG). Die Grenzen sind gewässertypspezifisch und gelten nicht in allen Ländern gleich.", "Values follow the Hessen method (HLNUG). The limits are specific to each water type and are not the same in all countries.")}</p>`;

  /* ---------- Beute ---------- */
  let pk = "bachforelle";
  /* Nachweise im Quellen-Verzeichnis (Ressourcen): je Fisch die Grundlage, dazu die verlinkten Arbeiten */
  addSrc("prey", PREY.map(x => [E(x.t) + ": " + E(x.src).replace(/^(Quellen?|Sources?):\s*/, "")]).concat([
    [T("Nature Scientific Reports: Äschenernährung", "Nature Scientific Reports: grayling diet"), "https://www.nature.com/articles/s41598-019-55000-5"],
    [T("FishBase: Barbe", "FishBase: barbel"), "https://fishbase.se/summary/4472"],
    [T("Wikipedia: Döbel", "Wikipedia: chub"), "https://en.wikipedia.org/wiki/Squalius_cephalus"]]));
  function drawPrey() {
    const p = PREY.find(x => x.k === pk);
    $("#prBtns").innerHTML = PREY.map(x => `<button type="button" role="tab" data-pk="${x.k}" aria-selected="${x.k === pk}">${E(x.t)}</button>`).join("");
    $("#prCard").innerHTML = `<article class="stage-card"><div class="st-h"><h3>${E(p.t)}</h3></div><p class="lead2">${E(p.lead)}</p>
      <h4>${T("Wo sie steht", "Where it holds")}</h4><p>${E(p.stand)}</p>
      <h4>${T("Was sie frisst", "What it eats")}</h4><p>${E(p.food)}</p>
      <h4>${T("Im Jahresverlauf", "Through the year")}</h4><p>${E(p.season)}</p>
      <div class="flowhl"><b>${T("So nutzt du es:", "How to use it:")}</b> ${E(p.tips)}</div></article>`;
  }
  $("#tab-prey").innerHTML = `<div class="page-head"><h2>${T("Beute der Fische", "Fish prey")}</h2><p>${T("Was frisst welcher Fisch, wo steht er und was heißt das für die Fliege?", "What does each fish eat, where does it hold and what does that mean for your fly?")}</p></div>
    <div class="stagebar" id="prBtns" role="tablist"></div><div id="prCard"></div>
    <div class="flowhl">${T("<b>Grundregel:</b> Fische sind oft auf wenige Beutetypen fixiert. Zuerst herausfinden, was treibt oder im Netz ist (siehe Probe), dann Größe und Silhouette passend wählen.", "<b>Basic rule:</b> fish are often fixed on a few prey types. First find out what is drifting or in the net (see Sampling), then pick a matching size and silhouette.")}</div>`;
  $("#prBtns").addEventListener("click", e => { const b = e.target.closest("[data-pk]"); if (b) { pk = b.dataset.pk; drawPrey(); } });
  drawPrey();

  /* ---------- Offline-Modus ---------- */
  /* Offline-Stand: welche Version gespeichert ist. Seiten legt der Service Worker als Cache „flyento-v<Nr>“ an,
     die Fotos speichert der Knopf; Version, Datum und Anzahl merkt sich das Gerät unter „flyento.offline“ */
  const OFF_KEY = "flyento.offline";
  const CUR_V = ((document.querySelector('script[src*="app.js"]') || {getAttribute: () => ""}).getAttribute("src").match(/v=(\d+)/) || [])[1] || "";
  async function offStatus() {
    const el = document.getElementById("offVer"); if (!el) return;
    let rec = null; try { rec = JSON.parse(localStorage.getItem(OFF_KEY) || "null"); } catch (e) {}
    let pages = 0; try { (await caches.keys()).forEach(k => { const m = k.match(/^flyento-v(\d+)$/); if (m) pages = Math.max(pages, +m[1]); }); } catch (e) {}
    const day = t => new Date(t).toLocaleDateString(LANG === "de" ? "de-DE" : "en-GB", {day: "numeric", month: "long", year: "numeric"});
    let txt;
    const part = rec && rec.of && rec.n < rec.of;
    if (rec && rec.v) txt = part ? T(`Gespeichert: Version ${rec.v} vom ${day(rec.at)}, nur ${rec.n} von ${rec.of} Bildern.`, `Saved: version ${rec.v} from ${day(rec.at)}, only ${rec.n} of ${rec.of} pictures.`)
      : T(`Gespeichert: Version ${rec.v} vom ${day(rec.at)}, ${rec.n} Bilder.`, `Saved: version ${rec.v} from ${day(rec.at)}, ${rec.n} pictures.`);
    else if (pages) txt = T(`Seiten von Version ${pages} sind gespeichert, die Bilder noch nicht.`, `Pages of version ${pages} are saved, the pictures not yet.`);
    else txt = T("Noch nichts offline gespeichert.", "Nothing saved offline yet.");
    const old = rec && rec.v && CUR_V && +rec.v < +CUR_V, redo = old || part;
    /* Belegter Speicher dieser Seite auf dem Gerät (Seiten, Fotos, Einstellungen), wie der Browser ihn schätzt */
    let mb = "";
    try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e && e.usage != null) mb = (e.usage / 1048576).toLocaleString(LANG === "de" ? "de-DE" : "en-GB", {maximumFractionDigits: 1, minimumFractionDigits: 1}) + " MB"; } } catch (e) {}
    el.innerHTML = `${esc(txt)}${old ? ` <b>${esc(T(`Neu ist Version ${CUR_V}: noch einmal speichern.`, `Version ${CUR_V} is new: save again.`))}</b>` : part ? ` <b>${esc(T("Noch einmal speichern, damit alle Bilder da sind.", "Save again to get all pictures."))}</b>` : ""}${mb ? `<br><b class="cfg-mb">${esc(T("Belegt auf diesem Gerät", "Used on this device"))}: ${esc(mb)}</b>` : ""}<br><span>${esc(T("Aktuelle Version", "Current version"))}: ${esc(CUR_V)}</span>`;
    el.classList.toggle("old", !!redo);
  }
  /* Einstellungen: Zahnrad rechts oben, darin die Sprache und „Offline speichern“ */
  const langBox = document.querySelector(".top-in .lang");
  const canOffline = /^https?:$/.test(location.protocol) && "serviceWorker" in navigator;
  if (langBox) {
    const cfgL = T("Einstellungen", "Settings");
    const wrap = document.createElement("div"); wrap.className = "cfg";
    wrap.innerHTML = `<button type="button" class="cfg-btn" aria-label="${esc(cfgL)}" aria-expanded="false" aria-haspopup="dialog" title="${esc(cfgL)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M21.5 12h-2.6M5.1 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1L5.3 5.3"/><circle cx="12" cy="12" r="6.6"/></svg></button>
      <div class="cfg-pop" role="dialog" aria-label="${esc(cfgL)}" hidden><h3>${esc(cfgL)}</h3>
        <div class="cfg-row"><span class="cfg-l">Sprache / Language</span><span class="cfg-lang"></span></div>
        <div class="cfg-row"><span class="cfg-l">Info</span><button type="button" class="linkbtn" data-go="wiki">${T("Ressourcen und Bildnachweis", "Resources and image credits")} →</button></div>
        ${canOffline ? `<div class="cfg-row cfg-off"><span class="cfg-l">${T("Offline", "Offline")}</span><div class="offline"><button type="button" class="btn" id="offBtn">${T("Offline speichern", "Save offline")}</button><span class="hint" id="offMsg">${T("Lädt alle Seiten und Bilder auf dieses Gerät, damit die Seite auch ohne Empfang läuft.", "Downloads all pages and pictures to this device so the site also works without a signal.")}</span><p class="cfg-ver" id="offVer" aria-live="polite"></p></div></div>` : ""}</div>`;
    langBox.after(wrap);
    /* Der vorhandene Sprachschalter zieht ins Popup um und behält seine Klick-Funktion */
    wrap.querySelector(".cfg-lang").append(langBox);
    const cb = wrap.querySelector(".cfg-btn"), pop = wrap.querySelector(".cfg-pop");
    const setOpen = o => { pop.hidden = !o; cb.setAttribute("aria-expanded", o); if (o) offStatus(); };
    cb.addEventListener("click", () => setOpen(pop.hidden));
    pop.addEventListener("click", e => { if (e.target.closest("[data-go]")) setOpen(false); });
    document.addEventListener("click", e => { if (!pop.hidden && !wrap.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !pop.hidden) { setOpen(false); cb.focus(); } });
  }
  if (canOffline) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (canOffline && $("#offBtn")) {
    $("#offBtn").addEventListener("click", async () => {
      const msg = $("#offMsg"), btn = $("#offBtn"); btn.disabled = true;
      const names = new Set();
      ALL.forEach(g => g.img && names.add(g.img));
      Object.values(SUBPHOTO).forEach(v => names.add(v.f));
      document.querySelectorAll('img[src^="fotos/"]').forEach(i => names.add(i.getAttribute("src").replace(/^fotos\//, "")));
      ["fluss.webp", "fluss_a.webp", "fluss_b.webp", "fluss_k.webp"].forEach(f => names.add(f)); /* Fluss in „Gewässer lesen“ */
      ["ufer_kies.webp", "ufer_gras.webp", "ufer_baum.webp", "ufer_berge.webp"].forEach(f => names.add(f)); /* Wurf-Szene */
      const urls = [...names].map(photo).concat(FB.FLIES.flatMap(f => ["fliegen/" + f.id + ".webp", "fliegen/" + f.id + "_s.webp"]));
      try {
        /* Jedes Foto neu holen (ersetzte Fotos kommen so an); klappt das nicht, zählt eine schon gespeicherte Kopie. Gezählt wird nur, was wirklich da ist */
        const cache = await caches.open("flyento-photos-v1"); let n = 0, ok = 0;
        for (let i = 0; i < urls.length; i += 8) {
          const got = await Promise.all(urls.slice(i, i + 8).map(u => cache.add(u).then(() => true, () => cache.match(u).then(h => !!h, () => false))));
          ok += got.filter(Boolean).length;
          n = Math.min(urls.length, i + 8); msg.textContent = T("Speichere … " + n + " von " + urls.length, "Saving … " + n + " of " + urls.length);
        }
        const miss = urls.length - ok;
        try { localStorage.setItem(OFF_KEY, JSON.stringify({v: CUR_V, at: Date.now(), n: ok, of: urls.length})); } catch (e) {}
        msg.textContent = !miss ? T(`Fertig: Version ${CUR_V} mit ${ok} Bildern gespeichert. Die Seite läuft jetzt auch ohne Empfang.`, `Done: version ${CUR_V} with ${ok} pictures saved. The site now works without a signal too.`)
          : T(`Nur ${ok} von ${urls.length} Bildern gespeichert, ${miss} ließen sich nicht laden. Mit gutem Empfang noch einmal speichern.`, `Only ${ok} of ${urls.length} pictures saved, ${miss} could not be loaded. Save again with a good signal.`);
        offStatus();
      } catch (e) { msg.textContent = T("Speichern nicht möglich (Speicher voll oder gesperrt).", "Saving not possible (storage full or blocked)."); }
      btn.disabled = false;
    });
  }
})();
