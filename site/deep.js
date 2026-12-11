"use strict";
/* Ausführliche Seiten: Eintagsfliegen, Köcherfliegen, Steinfliegen */

const DEEP = {
mayfly: {
  orderId: "mayfly", title: T("Eintagsfliegen", "Mayflies"), en: "Mayflies", lat: "Ephemeroptera", icon: "ins_ephemeroptera.jpg",
  lead: T("Das Herzstück des Fliegenfischens: Sie schlüpfen in Massen, treiben hilflos im Film und lösen die berühmtesten Steigphasen aus. Als einzige Insekten haben sie zwei geflügelte Stadien: Dun und Spinner.", "The heart of fly fishing: they hatch in masses, drift helplessly in the film and trigger the most famous rises. They are the only insects with two winged stages: dun and spinner."),
  facts: [[T("Verwandlung", "Metamorphosis"), T("unvollständig, mit Dun-Stadium", "incomplete, with a dun stage")], [T("Larvenzeit", "Larval period"), T("meist 1 Jahr, manche 2", "usually 1 year, some 2")], [T("Adulte", "Adults"), T("Stunden bis wenige Tage", "hours to a few days")], [T("Schwanzfäden", "Tails"), T("2–3, sehr lang", "2–3, very long")], [T("Haken", "Hook"), "#8–26"], [T("Hauptsaison", "Main season"), T("März–Oktober, Spitze Mai–Juni", "March–October, peak May–June")]],
  stages: [
    {k: "ei", t: T("Ei", "Egg"), when: T("Sommer bis Herbst", "Summer to fall"), look: [T("Winzig, in Klumpen oder Streifen", "Tiny, in clumps or strings"), T("Sinkt auf den Grund", "Sinks to the bottom")],
     behavior: T("Die Weibchen lassen die Eier im Flug fallen, tauchen den Hinterleib ein oder setzen sich aufs Wasser. Danach sterben sie, der Spinnerfall beginnt. Je nach Art schlüpfen die Larven nach Wochen oder erst nach einer Ruhephase.", "The females drop the eggs in flight, dip the abdomen into the water or land on the water. Then they die and the spinner fall begins. Depending on the species, the larvae hatch after weeks or only after a resting phase."),
     fish: {how: T("Nicht direkt befischbar. Der Eiablageflug kündigt den Spinnerfall an: Beobachte die tanzenden Schwärme am Ufer.", "Can’t be fished directly. The egg-laying flight announces the spinner fall: watch the dancing swarms along the bank."), depth: "–", flies: [], hook: "–"}, pics: []},
    {k: "nymph", t: T("Nymphe", "Nymph"), when: T("ganzjährig, 1–2 Jahre", "year-round, 1–2 years"), look: [T("Meist 3 Schwanzfäden (bei manchen Arten 2 oder ein stark verkürzter mittlerer)", "Usually 3 tails (in some species 2, or a much shortened middle one)"), T("Kiemenblättchen seitlich am Hinterleib", "Gill plates along the sides of the abdomen"), T("Nur 1 Kralle pro Fuß", "Only 1 claw per foot"), T("Flügelscheiden auf dem Rücken", "Wing pads on the back")],
     behavior: T("Die Nymphe lebt am Grund, zwischen Steinen, Pflanzen oder im Sediment. Je nach Lebensweise unterscheidet man Schwimmer, Kriecher, Klammerer und Grabende (siehe Tabelle unten). Vor dem Schlupf wird sie unruhig und driftet.", "The nymph lives on the bottom, among stones, plants or in the sediment. By way of life they are grouped as swimmers, crawlers, clingers and burrowers (see table below). Before the hatch it becomes restless and drifts."),
     fish: {how: T("Dead Drift knapp über dem Grund, Dropper unter einer Trockenfliege, bei Schlupf höher im Wasser.", "Dead drift just above the bottom, dropper under a dry fly, higher in the water during the hatch."), depth: T("Grundnah bis Mittelwasser", "Near the bottom to mid-water"), flies: ["Pheasant Tail Nymph", "Gold Ribbed Hare’s Ear"], hook: "#12–18"}, pics: ["ins_ephemerellidae.jpg", "fly_schwimmer.jpg", "fly_kriecher.jpg"]},
    {k: "aufstieg", t: T("Aufstieg & Emerger", "Ascent & emerger"), when: T("Beginn des Schlupfs", "Start of the hatch"), look: [T("Haut platzt im Film oder knapp darunter", "Skin splits in the film or just below it"), T("Ein Teil steckt noch in der Nymphenhaut", "Part of it is still stuck in the nymphal skin")],
     behavior: T("Die Nymphe löst sich vom Grund, treibt oder schwimmt nach oben und häutet sich am Oberflächenfilm. Dies ist der verletzlichste Moment: Die Fische nehmen oft gezielt Emerger und lassen schon fertige Duns durch.", "The nymph leaves the bottom, drifts or swims upward and molts at the surface film. This is the most vulnerable moment: fish often target emergers and let fully formed duns pass."),
     fish: {how: T("Emerger im Film, Soft Hackle mit leichtem Schwung am Ende der Drift. Wenn Fische steigen, aber keine Duns zu sehen sind: ein Emerger!", "Emerger in the film, soft hackle with a gentle swing at the end of the drift. If fish are rising but no duns are visible: an emerger!"), depth: T("Film bis 10 cm", "Film to 10 cm"), flies: ["Klinkhamer Special", "Partridge & Orange", "CDC Emerger"], hook: "#12–20"}, pics: []},
    {k: "dun", t: T("Dun (Subimago)", "Dun (subimago)"), when: T("je nach Art Vormittag bis Abend", "morning to evening, depending on species"), look: [T("Matt, oft dunkler gefärbt", "Dull, often darker in color"), T("Flügel aufrecht wie Segel", "Wings upright like sails"), T("Kürzere Schwanzfäden als der Spinner", "Shorter tails than the spinner")],
     behavior: T("Der Dun treibt Sekunden bis Minuten flugunfähig und fliegt dann zur Ufervegetation, wo er sich zum Spinner häutet. Baetis schlüpft oft mittags, die Maifliege ab dem frühen Nachmittag, viele Kriecher abends.", "The dun drifts unable to fly for seconds to minutes and then flies to the bankside vegetation, where it molts into the spinner. Baetis often hatch around midday, the Mayfly (Ephemera danica) from early afternoon, many crawlers in the evening."),
     fish: {how: T("Trockenfliege dragfrei, Parachute oder Comparadun. Auf gezielt steigende Einzelfische anspielen. Feines Tippet (5X–6X).", "Dry fly drag-free, parachute or Comparadun. Target individual rising fish. Fine tippet (5X–6X)."), depth: T("Oberfläche", "Surface"), flies: ["Adams", "Parachute BWO", "Comparadun"], hook: "#12–20"}, pics: ["ins_ephemeroptera.jpg", "fly_sumpfeintagsfliegen.jpg"]},
    {k: "spinner", t: T("Spinner (Imago)", "Spinner (imago)"), when: T("Abend und Morgen", "Evening and morning"), look: [T("Glänzender Körper, klare Flügel", "Shiny body, clear wings"), T("Sehr lange Schwanzfäden", "Very long tails"), T("Nach der Eiablage: Flügel flach im Film (spent)", "After egg-laying: wings flat in the film (spent)")],
     behavior: T("Spinner paaren sich im Tanzflug über Wasser oder Ufer, die Weibchen legen Eier und fallen erschöpft aufs Wasser. Der Spinnerfall ist oft ebenso wichtig wie der Schlupf. Die Fische steigen dabei sanft und gleichmäßig („sipping“).", "Spinners mate in a dancing flight over the water or bank; the females lay their eggs and fall exhausted onto the water. The spinner fall is often just as important as the hatch. Fish rise gently and steadily (“sipping”)."),
     fish: {how: T("Spent-Spinner flach im Film, möglichst nah an die Fische anspielen. Wenn Duns verschmäht werden, aber viele leise Ringe auftreten: Spinnerfall!", "Spent spinner flat in the film, cast as close to the fish as possible. If duns are refused but there are many quiet rings: spinner fall!"), depth: T("Oberfläche", "Surface"), flies: ["CDC Spent Spinner", "Rusty Spinner"], hook: "#14–22"}, pics: ["ins_caenidae.jpg", "fly_kleine-weisse.jpg"]}
  ],
  types: {title: T("Nymphen-Typen", "Nymph types"), cols: [T("Typ", "Type"), T("Körperform", "Body shape"), T("Lebensraum", "Habitat"), T("Familien", "Families"), T("Muster", "Patterns")], rows: [
    [T("Schwimmer", "Swimmers"), T("Torpedoförmig, schlank", "Torpedo-shaped, slender"), T("Strömung, Kraut, Kies", "Current, weed, gravel"), "Baetidae, Siphlonuridae", "Pheasant Tail #14–20"],
    [T("Kriecher", "Crawlers"), T("Robust, ruppig", "Sturdy, rough"), T("Zwischen Steinen, Laub, Sediment", "Among stones, leaves, sediment"), "Ephemerellidae, Leptophlebiidae, Caenidae", "Hare’s Ear #12–18"],
    [T("Klammerer", "Clingers"), T("Flach und breit", "Flat and wide"), T("Starke Strömung, Unterseite von Steinen", "Strong current, undersides of stones"), "Heptageniidae", "March Brown Nymph #10–16"],
    [T("Grabende", "Burrowers"), T("Zylindrisch, kräftige Grabzähne", "Cylindrical, strong digging tusks"), T("Sand und Schlamm", "Sand and silt"), "Ephemeridae, Polymitarcyidae", T("Danica Nymph #8–12 (lang)", "Danica Nymph #8–12 (long)")]]},
  mistakes: [T("Dun-Muster am Abend, obwohl ein Spinnerfall läuft: Fische ignorieren den Dun.", "Dun patterns in the evening even though a spinner fall is on: fish ignore the dun."), T("Zu grobes Tippet bei ruhigem, klarem Wasser – ein 6X (0,13 mm) rettet viele Drifts.", "Tippet too heavy in calm, clear water – a 6X (0.13 mm) saves many drifts."), T("Dragfreie Drift vernachlässigt: schon ein kleiner Zug lässt den Fisch abdrehen.", "Neglecting the drag-free drift: even slight drag makes the fish turn away."), T("Nur Trockenfliege gefischt, obwohl die Fische Emerger nehmen: dann zeigen Ringe ohne sichtbare Duns an.", "Fishing only a dry fly while the fish are taking emergers: rings without visible duns give it away.")]},

caddis: {
  orderId: "caddis", title: T("Köcherfliegen", "Caddisflies"), en: "Caddisflies · Sedges", lat: "Trichoptera", icon: "ins_trichoptera.jpg",
  lead: T("Wichtige Forellennahrung: ganzjährig als Larve am Grund, im Sommer als Puppe und als schnelle Adulte an der Oberfläche. Ihr Schlupf ist schneller und hektischer als der der Eintagsfliegen.", "Important trout food: year-round as larvae on the bottom, in summer as pupae and as fast adults at the surface. Their hatch is faster and more hectic than that of mayflies."),
  facts: [[T("Verwandlung", "Metamorphosis"), T("vollständig: Larve → Puppe → Adult", "complete: larva → pupa → adult")], [T("Larvenzeit", "Larval period"), T("meist 1 Jahr", "usually 1 year")], [T("Adulte", "Adults"), T("meist rund 4 Wochen, mit Sommerruhe bis 6 Monate", "usually about 4 weeks, up to 6 months with a summer rest")], [T("Schwanzfäden", "Tails"), T("keine", "none")], [T("Haken", "Hook"), "#8–22"], [T("Hauptsaison", "Main season"), T("April–Oktober, Spitze Juni–September", "April–October, peak June–September")]],
  stages: [
    {k: "ei", t: T("Ei", "Egg"), when: T("Sommer bis Herbst", "Summer to fall"), look: [T("In Gallertpaketen", "In jelly masses"), T("An Steinen oder Pflanzen", "On stones or plants")],
     behavior: T("Die Weibchen tauchen zur Eiablage teils bis zum Grund, laufen unter Wasser oder lassen die Eier aus der Luft fallen. Einige Arten tauchen dafür unter, getragen von einer silbrigen Luftschicht. Die Eiablage verläuft meist verstreuter als ein Spinnerfall bei Eintagsfliegen.", "To lay eggs, the females sometimes dive to the bottom, crawl underwater or drop the eggs from the air. Some species dive under for this, carried by a silvery layer of air. Egg-laying is usually more scattered than a mayfly spinner fall."),
     fish: {how: T("Nicht direkt befischbar. Beobachte tauchende oder skatende Weibchen: dann ist die Eiablage in vollem Gang.", "Can’t be fished directly. Watch for diving or skating females: then egg-laying is in full swing."), depth: "–", flies: [], hook: "–"}, pics: []},
    {k: "larve", t: T("Larve", "Larva"), when: T("ganzjährig", "year-round"), look: [T("Raupenartig, 3 Beinpaare vorn", "Caterpillar-like, 3 pairs of legs at the front"), T("Kleine Haken am Hinterende", "Small hooks at the rear end"), T("Oft in einem Köcher aus Steinchen, Sand, Holz oder Pflanzen", "Often in a case of small stones, sand, wood or plants")],
     behavior: T("Köcherbauer ziehen ihr Gehäuse mit sich, Netzbauer spinnen Fangnetze in der Strömung, freilebende Larven jagen räuberisch ohne Köcher. Bei Hochwasser und Schlupf-Drift werden viele Larven abgespült.", "Case builders drag their case along, net spinners spin capture nets in the current, free-living larvae hunt as predators without a case. During high water and hatch drift, many larvae get washed away."),
     fish: {how: T("Dead Drift am Grund (Czech Nymph, Euronymphe), bei Köcherlarven auch langsam am Grund führen.", "Dead drift on the bottom (Czech nymph, Euro nymph); with cased larvae also retrieve slowly along the bottom."), depth: T("Grundnah", "Near the bottom"), flies: ["Peeping Caddis", "Czech Nymph", "Green Caddis Larva"], hook: "#8–16"}, pics: ["ins_limnephilidae.jpg", "fly_kocherbauer.jpg", "fly_freilebende.jpg"]},
    {k: "puppe", t: T("Puppe & Aufstieg", "Pupa & ascent"), when: T("vor dem Schlupf", "before the hatch"), look: [T("Ruderbeine zum Schwimmen", "Oar-like legs for swimming"), T("Flügelscheiden und lange Fühler", "Wing pads and long antennae"), T("Oft von Luftbläschen glänzend", "Often shiny with air bubbles")],
     behavior: T("Im verschlossenen Köcher oder Kokon verpuppt sich die Larve. Die reife Puppe schneidet sich frei und driftet oft minutenlang am Grund, bevor sie, getragen von Luftbläschen, zur Oberfläche aufsteigt. Dabei und im Film ist sie besonders gefährdet. Viele Arten schlüpfen an der Oberfläche und fliegen sofort ab, andere kriechen dazu ans Ufer.", "The larva pupates in a sealed case or cocoon. The mature pupa cuts itself free and often drifts along the bottom for minutes before rising to the surface, carried by air bubbles. During the ascent and in the film it is especially vulnerable. Many species hatch at the surface and fly off at once; others crawl to the bank to do so."),
     fish: {how: T("Puppenmuster in Aufstiegsstrecken: schwingen lassen und am Ende leicht anheben (Lift). Dropper unter Trockenfliege.", "Pupa patterns where they ascend: let them swing and lift slightly at the end (lift). Dropper under a dry fly."), depth: T("Mittelwasser bis Film", "Mid-water to film"), flies: ["Sparkle Pupa", "Partridge & Orange", "Impostor Pupa"], hook: "#12–18"}, pics: ["fly_netzbauer.jpg"]},
    {k: "adult", t: "Adult", when: T("Abend bis Nacht", "Evening to night"), look: [T("Flügel dachförmig, behaart", "Wings tent-shaped, hairy"), T("Sehr lange Fühler", "Very long antennae"), T("Keine Schwanzfäden", "No tails")],
     behavior: T("Die Adulten laufen und flattern über die Oberfläche („skitten“). Das provoziert wilde Bisse. Tagsüber sitzen sie in der Ufervegetation, abends und nachts fliegen die Weibchen zur Eiablage aufs Wasser. Viele Arten sind nachtaktiv.", "The adults run and flutter across the surface (“skittering”). This provokes wild takes. During the day they sit in the bankside vegetation; in the evening and at night the females fly to the water to lay eggs. Many species are nocturnal."),
     fish: {how: T("Trockenfliege (Elk Hair Caddis) skaten oder zupfen, in der Dämmerung auch größere Sedges. Hier ist Drag erwünscht.", "Skate or twitch a dry fly (Elk Hair Caddis); at dusk also larger sedges. Here drag is welcome."), depth: T("Oberfläche", "Surface"), flies: ["Elk Hair Caddis", "Goddard Caddis", "Deer Hair Sedge"], hook: "#8–18"}, pics: ["ins_trichoptera.jpg", "fly_grannom.jpg", "fly_welshman-s-button.jpg"]}
  ],
  types: {title: T("Larven-Typen", "Larva types"), cols: [T("Typ", "Type"), T("Larve", "Larva"), T("Lebensraum", "Habitat"), T("Familien", "Families"), T("Muster", "Patterns")], rows: [
    [T("Köcherbauer", "Case builders"), T("Gehäuse aus Steinchen, Sand, Pflanzen", "Case of small stones, sand, plants"), T("Bäche und Seen", "Streams and lakes"), "Limnephilidae, Sericostomatidae, Leptoceridae, Phryganeidae", "Peeping Caddis #8–14"],
    [T("Netzbauer", "Net spinners"), T("Freilebend, grünlich bis gelb", "Free-living, greenish to yellow"), T("Strömung, Kiesbänke", "Current, gravel bars"), "Hydropsychidae, Polycentropodidae", "Czech Nymph #12–16"],
    [T("Freilebende Räuber", "Free-living predators"), T("Leuchtend grün, ohne Köcher", "Bright green, no case"), T("Schnelle Bäche", "Fast streams"), "Rhyacophilidae", "Green Caddis Larva #10–14"],
    [T("Sattel-Köcher", "Saddle cases"), T("Kuppelförmiger Steinköcher", "Dome-shaped stone case"), T("Starke Strömung", "Strong current"), "Glossosomatidae", T("Kleine Larve #16–18", "Small larva #16–18")],
    [T("Mikro-Köcher", "Micro caddis"), T("Winzig, flacher Köcher", "Tiny, flat case"), T("Bäche und Seen", "Streams and lakes"), "Hydroptilidae", "Micro Pupa #18–22"]]},
  mistakes: [T("Nur Adult-Muster am Abend, obwohl die Fische die aufsteigende Puppe nehmen.", "Only adult patterns in the evening even though the fish are taking the rising pupa."), T("Zu ruhige Drift: aktive Adulte brauchen Bewegung, also zupfen oder skaten.", "Drift too still: active adults need movement, so twitch or skate."), T("Puppenmuster ohne Glanz: Luftbläschen sind ein Schlüsselreiz, daher Antron oder CDC.", "Pupa patterns without sparkle: air bubbles are a key trigger, so use Antron or CDC."), T("Dämmerung verpasst: viele Sedges schlüpfen erst nach Sonnenuntergang.", "Missing dusk: many sedges only hatch after sunset.")]},

stone: {
  orderId: "stone", title: T("Steinfliegen", "Stoneflies"), en: "Stoneflies", lat: "Plecoptera", icon: "ins_plecoptera.jpg",
  lead: T("Zeiger für sauberes, kaltes, sauerstoffreiches Wasser. Die großen Steinfliegen sind das ganze Jahr ein fetter Happen, und ihr Schlupf ist am Ufer.", "Indicators of clean, cold, oxygen-rich water. The big stoneflies are a fat meal all year, and they hatch on the bank."),
  facts: [[T("Verwandlung", "Metamorphosis"), T("unvollständig, ohne Puppe", "incomplete, no pupa")], [T("Nymphenzeit", "Nymph period"), T("1 Jahr, große Arten bis 4 Jahre", "1 year, large species up to 4 years")], [T("Adulte", "Adults"), T("1–3 Wochen", "1–3 weeks")], [T("Schwanzfäden", "Tails"), T("2, bei großen Arten lang, bei kleinen kaum sichtbar", "2, long in large species, barely visible in small ones")], [T("Haken", "Hook"), "#4–20"], [T("Hauptsaison", "Main season"), T("ganzjährig, große Arten Mai–Juli", "year-round, large species May–July")]],
  stages: [
    {k: "ei", t: T("Ei", "Egg"), when: T("Sommer", "Summer"), look: [T("Dunkle Eipakete am Hinterleib der Weibchen", "Dark egg masses on the females’ abdomen")],
     behavior: T("Die Weibchen tragen die Eier am Hinterleib und tupfen sie beim Überfliegen oder Sitzen auf das Wasser. Die Larven schlüpfen nach Wochen.", "The females carry the eggs on the abdomen and dab them onto the water while flying over it or sitting on it. The larvae hatch after weeks."),
     fish: {how: T("Nicht direkt befischbar. Eiablageflüge am Abend deuten auf aktive Fische.", "Can’t be fished directly. Egg-laying flights in the evening point to active fish."), depth: "–", flies: [], hook: "–"}, pics: []},
    {k: "nymph", t: T("Nymphe", "Nymph"), when: T("ganzjährig, 1–3 Jahre", "year-round, 1–3 years"), look: [T("2 Schwanzfäden", "2 tails"), T("2 Krallen pro Fuß", "2 claws per foot"), T("Breit, flach, kräftige Beine", "Wide, flat, strong legs"), T("Flügelscheiden parallel", "Wing pads parallel")],
     behavior: T("Steinfliegennymphen leben unter Steinen und in Kies. Sie sind schlechte Schwimmer und werden bei Hochwasser leicht abgespült. Vor dem Schlupf wandern sie zum Ufer.", "Stonefly nymphs live under stones and in gravel. They are poor swimmers and are easily washed away in high water. Before the hatch they migrate to the bank."),
     fish: {how: T("Schwere Nymphe knapp über dem Grund, Dead Drift an Steinen; vor dem Schlupf zum Ufer führen, Ufernähe befischen.", "Heavy nymph just above the bottom, dead drift along stones; before the hatch retrieve toward the bank and fish close to shore."), depth: T("Grund, Ufer", "Bottom, bank"), flies: ["Pat’s Rubber Legs", "Kaufmann’s Stone", "Golden Stone Nymph"], hook: "#4–12"}, pics: ["ins_perlidae.jpg", "fly_grosse-steinfliegen.jpg", "fly_riesensteinfliegen.jpg"]},
    {k: "wanderung", t: T("Wanderung & Schlupf", "Migration & hatch"), when: T("je nach Art: große Arten nachts oder früh morgens, Yellow Sally tagsüber", "depending on species: large species at night or early morning, Yellow Sally during the day"), look: [T("Nymphe krabbelt ans Ufer", "Nymph crawls onto the bank"), T("Leere Hüllen (Exuvien) an Steinen und Büschen", "Empty shucks (exuviae) on stones and bushes")],
     behavior: T("Die Nymphen verlassen das Wasser, krabbeln an Steine oder Pflanzen und häuten sich dort. Das Schlupfsignal ist oft die Wassertemperatur. Eine Exuvienkontrolle am Ufer verrät, welche Art gerade schlüpft.", "The nymphs leave the water, crawl onto stones or plants and molt there. The trigger for the hatch is often water temperature. Checking the shucks on the bank tells you which species is hatching."),
     fish: {how: T("Nymphe im Uferbereich langsam führen. Fische fressen in der Uferzone besonders aktiv.", "Retrieve the nymph slowly near the bank. Fish feed especially actively in the bank zone."), depth: T("Ufer, flach", "Bank, shallow"), flies: ["Kaufmann’s Stone", "Prince Nymph"], hook: "#6–14"}, pics: []},
    {k: "adult", t: "Adult", when: T("je nach Art Winter bis Sommer", "winter to summer, depending on species"), look: [T("Flügel flach und parallel auf dem Rücken", "Wings flat and parallel on the back"), T("2 kurze Schwanzfäden", "2 short tails"), T("Kräftige Fühler", "Strong antennae")],
     behavior: T("Steinfliegen sind schwache Flieger. Sie sitzen auf Steinen und Büschen und fallen bei Wind oft ins Wasser. Die Weibchen flattern zur Eiablage über das Wasser.", "Stoneflies are weak fliers. They sit on stones and bushes and often fall into the water in wind. The females flutter over the water to lay eggs."),
     fish: {how: T("Trockenfliege (Stimulator, Golden Stone Adult) an Ufern, unter überhängenden Büschen. Wenn der Salmonfly schlüpft, genügt ein lauter Aufprall.", "Dry fly (Stimulator, Golden Stone Adult) along the banks, under overhanging bushes. When the salmonfly is hatching, a loud splat is enough."), depth: T("Oberfläche am Ufer", "Surface near the bank"), flies: ["Stimulator", "Golden Stone Adult", "Yellow Sally"], hook: "#4–16"}, pics: ["ins_plecoptera.jpg", "fly_uferfliegen.jpg"]}
  ],
  types: {title: T("Nymphen-Gruppen", "Nymph groups"), cols: [T("Gruppe", "Group"), T("Aussehen", "Appearance"), T("Lebensraum", "Habitat"), T("Familien", "Families"), T("Muster", "Patterns")], rows: [
    [T("Große Steinfliegen", "Large stoneflies"), T("Goldbraun, gemustert, Kiementuft an der Brust", "Golden brown, patterned, gill tufts on the thorax"), T("Starke Strömung", "Strong current"), "Perlidae", "Golden Stone #6–10"],
    [T("Mittlere Steinfliegen", "Medium stoneflies"), T("Schlank, gelblich-grün, lange Schwänze", "Slender, yellowish green, long tails"), T("Kiesige Bäche", "Gravelly streams"), "Perlodidae, Chloroperlidae", "Yellow Sally #12–16"],
    [T("Riesen", "Giants"), T("Schwarz bis dunkelbraun, sehr groß", "Black to dark brown, very large"), T("Große Flüsse (Nordamerika)", "Large rivers (North America)"), "Pteronarcyidae", "Rubber Legs #4–8"],
    [T("Kleine dunkle", "Small dark ones"), T("Schlank, dunkelbraun bis schwarz", "Slender, dark brown to black"), T("Kalt, Winter und Frühjahr", "Cold, winter and spring"), "Nemouridae, Leuctridae, Taeniopterygidae, Capniidae", T("Kleine Nymphe #14–20", "Small nymph #14–20")]]},
  mistakes: [T("Nymphe zu hoch im Wasser: Steinfliegennymphen sind Grundbewohner.", "Nymph too high in the water: stonefly nymphs live on the bottom."), T("Ufer ignoriert: der Schlupf passiert am Rand, nicht in der Flussmitte.", "Ignoring the bank: the hatch happens at the edge, not mid-river."), T("Hochwasser unterschätzt: Dann driften viele Nymphen, und große Muster am Rand fangen.", "Underestimating high water: many nymphs drift then, and big patterns along the edge catch fish."), T("Winter-Steinfliegen übersehen: an sonnigen Wintertagen die erste Chance des Jahres.", "Overlooking winter stoneflies: on sunny winter days they are the first chance of the year.")]}
};

const COMPARE = {cols: [T("Merkmal", "Feature"), T("Eintagsfliegen", "Mayflies"), T("Köcherfliegen", "Caddisflies"), T("Steinfliegen", "Stoneflies")], rows: [
  [T("Larve / Nymphe", "Larva / nymph"), T("Meist 3 Schwanzfäden, Kiemen seitlich, 1 Kralle pro Fuß", "Usually 3 tails, gills on the sides, 1 claw per foot"), T("Raupenartig, keine Schwanzfäden, Nachschieber mit Haken am Hinterende, oft im Köcher", "Caterpillar-like, no tails, prolegs with hooks at the rear end, often in a case"), T("2 Schwanzfäden, flach, 2 Krallen pro Fuß", "2 tails, flat, 2 claws per foot")],
  [T("Puppe", "Pupa"), T("keine", "none"), T("ja, im Köcher oder Kokon", "yes, in a case or cocoon"), T("keine", "none")],
  [T("Flügel in Ruhe", "Wings at rest"), T("aufrecht wie Segel", "upright like sails"), T("dachförmig, behaart", "tent-shaped, hairy"), T("flach auf dem Rücken", "flat on the back")],
  [T("Schwanzfäden (Adult)", "Tails (adult)"), T("2–3, sehr lang", "2–3, very long"), T("keine", "none"), T("2, bei kleinen Arten kaum sichtbar", "2, barely visible in small species")],
  [T("Fühler", "Antennae"), T("kurz", "short"), T("lang", "long"), T("mittel bis lang", "medium to long")],
  [T("Schlupf", "Hatch"), T("meist im Oberflächenfilm, manche kriechen ans Ufer", "usually in the surface film, some crawl onto the bank"), T("an der Oberfläche oder am Ufer, oft schnell", "at the surface or on the bank, often fast"), T("am Ufer auf Steinen", "on the bank, on stones")],
  [T("Wichtigster Moment", "Key moment"), T("Emerger, Dun, Spinnerfall", "Emerger, dun, spinner fall"), T("Puppe und skatende Adulte", "Pupa and skating adults"), T("Nymphe am Ufer, Adult am Ufer", "Nymph at the bank, adult at the bank")]]};

(function deepPages() {
  const esc2 = esc;
  const stageSel = {};
  const recipesFor = key => RECIPES.filter(r => r.groups.some(id => GROUP_BY_ID[id] && GROUP_BY_ID[id].order === DEEP[key].orderId));
  const tbl = (cols, rows) => `<div class="cal-wrap"><table class="cmp"><thead><tr>${cols.map(c => `<th>${esc2(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc2(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const stageCard = (key, k) => {
    const d = DEEP[key], s = d.stages.find(x => x.k === k) || d.stages[0], rec = RECIPES;
    const pill = n => { const l = n.toLowerCase(); const r = rec.find(x => { const m = x.name.toLowerCase(); return m === l || m.startsWith(l) || l.startsWith(m); }); return r ? `<button type="button" class="pill" data-rec="${r.id}">${esc2(n)}</button>` : `<span class="pill plain">${esc2(n)}</span>`; };
    return `<article class="stage-card"><div class="st-h"><h3>${esc2(s.t)}</h3><span class="chip">${esc2(s.when)}</span></div>
      <div class="st-grid"><div><h4>${T("So erkennst du es", "How to recognize it")}</h4><ul>${s.look.map(x => `<li>${esc2(x)}</li>`).join("")}</ul>
      <h4>${T("Verhalten", "Behavior")}</h4><p>${esc2(s.behavior)}</p></div>
      <div class="st-fish"><h4>${T("So fischst du es", "How to fish it")}</h4><p>${esc2(s.fish.how)}</p>
      <div class="tiles"><div><b>${esc2(s.fish.depth)}</b><span>${T("Tiefe", "Depth")}</span></div><div><b>${esc2(s.fish.hook)}</b><span>${T("Haken", "Hook")}</span></div></div>
      ${s.fish.flies.length ? `<div class="pillrow">${s.fish.flies.map(pill).join("")}</div>` : ""}</div></div>
      ${s.pics.length ? `<div class="stpics">${s.pics.map(p => `<figure><img loading="lazy" src="${photo(p)}" alt=""></figure>`).join("")}</div>` : ""}</article>`;
  };
  const seasonBar = g => `<div class="secbar mini">${g.season.map(v => `<i class="a${v}"></i>`).join("")}</div>`;
  function render(key) {
    const d = DEEP[key], o = ORDER_OF(d.orderId), groups = o.groups, el = document.getElementById("tab-" + key);
    const first = d.stages[1].k; stageSel[key] = first;
    el.innerHTML = `<div class="deep water">
      <div class="deep-head"><img src="${photo(d.icon)}" alt=""><div><h2>${esc2(d.title)}</h2><p class="mono">${EN ? "" : `${esc2(d.en)} · `}<i>${esc2(d.lat)}</i></p><p class="lead2">${esc2(d.lead)}</p></div></div>
      <div class="tiles facts">${d.facts.map(f => `<div><b>${esc2(f[1])}</b><span>${esc2(f[0])}</span></div>`).join("")}</div>

      <h3 class="sub">${T("Lebenszyklus: Stadium wählen", "Life cycle: pick a stage")}</h3>
      <div class="stagebar" data-key="${key}" role="tablist">${d.stages.map((s, i) => (i ? '<span class="arr" aria-hidden="true">→</span>' : "") + `<button type="button" role="tab" data-stage="${s.k}" aria-selected="${s.k === first}">${esc2(s.t)}</button>`).join("")}</div>
      <div id="stage-${key}">${stageCard(key, first)}</div>

      <h3 class="sub">${esc2(d.types.title)}</h3>${tbl(d.types.cols, d.types.rows)}

      <h3 class="sub">${T("Familien und Gruppen", "Families and groups")} (${groups.length})</h3>
      <div class="dgroups">${groups.map(g => `<button type="button" class="dg" data-open="${g.id}"><img loading="lazy" src="${photo(g.img)}" alt=""><div><b>${esc2(g.de)}</b><i class="mono">${esc2(g.lat)}</i><span>${T("Haken", "Hook")} ${esc2(hookTxt(g))} · ${g.sub.length} ${T("Untergruppen", g.sub.length === 1 ? "subgroup" : "subgroups")}</span>${seasonBar(g)}</div></button>`).join("")}</div>

      <h3 class="sub">${T("Arten und Untergruppen", "Species and subgroups")}</h3>
      <div class="filterbar"><div class="fb-row"><label class="sr" for="sp-${key}">${T("Art suchen", "Search species")}</label><input type="search" id="sp-${key}" placeholder="${T("Art oder Name suchen …", "Search species or name …")}" data-species="${key}"></div></div>
      <div class="species" id="species-${key}"></div>

      <h3 class="sub">${T("Jahresverlauf", "Through the year")}</h3>
      <div class="cal-wrap"><table class="cal">${calRows(groups)}</table></div>

      <h3 class="sub">${T("Binderezepte", "Tying recipes")}</h3>
      <div class="pillrow">${recipesFor(key).map(r => `<button type="button" class="pill" data-rec="${r.id}">${esc2(r.name)}</button>`).join("") || `<span class='hint'>${T("Noch keine Rezepte.", "No recipes yet.")}</span>`}</div>

      <h3 class="sub">${T("Typische Fehler", "Common mistakes")}</h3>
      <ul class="mistakes">${d.mistakes.map(m => `<li>${esc2(m)}</li>`).join("")}</ul>

      <h3 class="sub">${T("Im Vergleich mit den anderen beiden", "Compared with the other two")}</h3>${tbl(COMPARE.cols, COMPARE.rows)}
    </div>`;
    drawSpecies(key, "");
  }
  function calRows(groups) {
    let h = `<thead><tr><th style="text-align:left;padding-left:12px">${T("Gruppe", "Group")}</th>${MONTHS.map((m, i) => `<th class="${i === NOW ? "cur" : ""}">${m}</th>`).join("")}</tr></thead><tbody>`;
    groups.forEach(g => { h += `<tr data-g="${g.id}"><td class="name">${esc2(g.de)}<small class="mono">${esc2(g.lat)}</small></td>${g.season.map((v, i) => `<td class="m ${v ? "w" + v : "z"}${i === NOW ? " cur" : ""}"><div></div></td>`).join("")}</tr>`; });
    return h + "</tbody>";
  }
  function drawSpecies(key, q) {
    const o = ORDER_OF(DEEP[key].orderId); q = q.trim().toLowerCase(); let n = 0;
    const html = o.groups.map(g => {
      const items = g.sub.filter(s => !q || s.join(" ").toLowerCase().includes(q) || g.de.toLowerCase().includes(q));
      if (!items.length) return "";
      n += items.length;
      return `<div class="sp-group"><button type="button" class="sp-h" data-open="${g.id}">${esc2(g.de)} <span class="mono">${esc2(g.lat)}</span></button><ul class="subs">${items.map(subLi).join("")}</ul></div>`;
    }).join("");
    $("#species-" + key).innerHTML = html || `<p class="empty">${T("Keine Art gefunden.", "No species found.")}</p>`;
  }
  ["mayfly", "caddis", "stone"].forEach(render);
  /* Abschnitte (h3.sub) als Ziehharmonika: erster offen, Rest zu */
  function foldSections(key) {
    const root = document.getElementById("tab-" + key).querySelector(".deep"); if (!root) return;
    Array.from(root.querySelectorAll("h3.sub")).forEach((h, i) => {
      const d = document.createElement("details"); d.className = "dsec"; if (i < 1) d.open = true;
      const sm = document.createElement("summary"); sm.textContent = h.textContent;
      const nodes = []; let n = h.nextSibling;
      while (n && !(n.nodeType === 1 && n.matches("h3.sub"))) { nodes.push(n); n = n.nextSibling; }
      h.replaceWith(d); d.append(sm); nodes.forEach(x => d.append(x));
    });
  }
  ["mayfly", "caddis", "stone"].forEach(foldSections);
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-stage]"); if (!b) return;
    const bar = b.closest(".stagebar"), key = bar.dataset.key;
    $$("button", bar).forEach(x => x.setAttribute("aria-selected", x === b));
    $("#stage-" + key).innerHTML = stageCard(key, b.dataset.stage);
  });
  document.addEventListener("input", e => { const t = e.target.closest("[data-species]"); if (t) drawSpecies(t.dataset.species, t.value); });
  ["mayfly", "caddis", "stone"].forEach(key => {
    const el = document.getElementById("tab-" + key);
    el.addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); const r = e.target.closest("tr[data-g]"); if (r) openGroup(r.dataset.g); const f = e.target.closest(".sfig"); if (f) lightbox(f); });
  });
  // Die großen Drei auf der Startseite
  const big = $("#big3");
  if (big) { big.innerHTML = ["mayfly", "caddis", "stone"].map(k => { const d = DEEP[k]; return `<button type="button" class="b3" data-go="${k}"><img src="${photo(d.icon)}" alt=""><span><b>${esc2(d.title)}</b><i class="mono">${esc2(d.lat)}</i><em>${T("Lebenszyklus, Arten, Muster", "Life cycle, species, patterns")}</em></span></button>`; }).join(""); }
})();
