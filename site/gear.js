"use strict";
/* Ausrüstung nach Technik: Technik wählen, dann steht da, was unverzichtbar und was hilfreich ist, jeweils mit Grund.
   Darunter alle Teile nach Bereich mit Tipps, Regeln je nach Land und wo die Quellen uneins sind.
   Jede Angabe hat Quellen (im Quellen-Verzeichnis unter Ressourcen, nicht im Text). Fotos von Fulling Mill mit Genehmigung. */
(function gearTool() {
  const host = $("#tab-gear"); if (!host) return;
  const h = s => esc(String(s));
  const L = a => T(a[0], a[1]);

  /* ---------- Quellen ---------- */
  const U = {
    S1: [["Orvis: Trockenfliege", "Orvis: dry fly"], "https://www.orvis.com/what-is-dry-fly-fishing.html"],
    S2: [["Orvis: weiteres Zubehör", "Orvis: other gear"], "https://www.orvis.com/what-other-gear-do-i-need-to-start-fly-fishing/what-other-gear-do-i-need-to-start-fly-fishing.html"],
    S3: [["Orvis: Nymphe mit Bissanzeiger", "Orvis: indicator nymphing"], "https://www.orvis.com/how-do-i-nymph-with-an-indicator-split-shot-and-multiple-flies.html"],
    S4: [["Orvis: Arten von Bissanzeigern", "Orvis: types of indicators"], "https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/4-indicators-and-dry-droppers/1396-5-types-of-indicators"],
    S5: [["Orvis: Bissanzeiger aus Wolle", "Orvis: yarn indicators"], "https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/4-indicators-and-dry-droppers/1397-6-advantages-of-yarn-indicators"],
    S6: [["Orvis: Euro-Nymphing", "Orvis: Euro nymphing"], "https://www.orvis.com/what-is-european-style-nymphing.html"],
    S7: [["Fly Fisherman: Euro-Nymphing", "Fly Fisherman: Euro nymphing"], "https://www.flyfisherman.com/editorial/euro-nymph-like-a-pro/452403"],
    S8: [["Troutbitten: Tippet", "Troutbitten: tippet"], "https://troutbitten.com/2018/10/26/lets-talk-about-tippet-three-questions-about-the-end-of-the-line-in-a-fly-fishing-rig/"],
    S9: [["MidCurrent: Tippet-Ringe", "MidCurrent: tippet rings"], "https://midcurrent.com/?p=67500"],
    S10: [["MidCurrent: Schwimmmittel", "MidCurrent: floatants"], "https://midcurrent.com/techniques/ask-midcurrent-how-can-i-make-my-dry-flies-float-better-and-longer/"],
    S11: [["Fulling Mill: Fuller's Mud", "Fulling Mill: Fuller's Mud"], "https://www.fullingmill.co.uk/Products-UK/FM-Fullers-Mud-UK"],
    S12: [["Orvis: Streamer-Gerät", "Orvis: streamer tackle"], "https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/354-tackle-for-streamer-fishing"],
    S13: [["MidCurrent: Schnur und Vorfach für Streamer", "MidCurrent: streamer lines and leaders"], "https://midcurrent.com/techniques/ask-midcurrent-what-lines-and-leaders-should-i-use-with-big-streamers/"],
    S14: [["Orvis: Sinkspitze oder Sinkschnur", "Orvis: sink tip or full sink"], "https://www.orvis.com/should-i-use-a-sink-tip-or-full-sink-fly-line.html"],
    S15: [["California Fly Fisher: Soft Hackles und Trout Spey", "California Fly Fisher: soft hackles and trout spey"], "https://calflyfisher.com/tips-and-techniques/swinging-soft-hackles-for-trout-plus-thoughts-on-spey-rods/"],
    S16: [["MidCurrent: Soft Hackles", "MidCurrent: soft hackles"], "https://midcurrent.com/techniques/how-to-fish-soft-hackles/"],
    S17: [["Fly Fisherman: Spey-Schnüre", "Fly Fisherman: spey lines"], "https://www.flyfisherman.com/editorial/modern-spey-lines/151757"],
    S18: [["RIO: Skagit-Spitzen", "RIO: Skagit tips"], "https://farbank.com/blogs/rio/skagit-tips"],
    S19: [["Fly Fisherman: Schnüre am See", "Fly Fisherman: stillwater lines"], "https://www.flyfisherman.com/editorial/stillwater-fly-lines/374310"],
    S20: [["Orvis: Wathosen", "Orvis: waders"], "https://www.orvis.com/should-i-get-bootfoot-or-stocking-foot-waders.html"],
    S21: [["Fly Fisherman: Kleidung", "Fly Fisherman: outerwear"], "https://www.flyfisherman.com/editorial/fly-fishermans-tackle-checklist-outerwear/544699"],
    S22: [["Orvis: Watschuhe", "Orvis: wading boots"], "https://www.orvis.com/how-do-i-pick-a-pair-of-wading-boots.html"],
    S23: [["Orvis: sicher waten", "Orvis: safe wading gear"], "https://www.orvis.com/what-gear-is-important-to-have-for-safe-wading.html"],
    S24: [["Orvis: Tipps zum Waten", "Orvis: wading tips"], "https://www.orvis.com/freshwater-wading-tips-for-moving-water.html"],
    S25: [["Orvis: Watjacken", "Orvis: wading jackets"], "https://www.orvis.com/fly-fishing-wading-jackets"],
    S26: [["Orvis: Kleidung im Winter", "Orvis: winter clothing"], "https://www.orvis.com/what-should-i-wear-for-winter-fly-fishing.html"],
    S27: [["Orvis: Sonnenschutz", "Orvis: sun protection"], "https://www.orvis.com/what-type-of-sun-protection-should-i-wear-when-fly-fishing.html"],
    S28: [["Orvis: Polbrillen", "Orvis: sunglasses"], "https://www.orvis.com/choosing-the-best-sunglasses-for-sight-fishing.html"],
    S29: [["Orvis: Westen und Taschen", "Orvis: packs"], "https://www.orvis.com/fly-fishing-packs-bags"],
    S30: [["Orvis UK: Checkliste", "Orvis UK: gear checklist"], "https://www.orvis.co.uk/blogs/explore-orvis/the-ultimate-fly-fishing-gear-checklist-equip-yourself-for-success"],
    S31: [["Orvis: Fliegendosen", "Orvis: fly boxes"], "https://www.orvis.com/what-are-the-best-fly-boxes-for-wading-and-float-fishing.html"],
    S32: [["Wisconsin DNR: schonend zurücksetzen", "Wisconsin DNR: responsible release"], "https://dnr.wisconsin.gov/topic/Fishing/outreach/ResponsibleRelease.html"],
    S33: [["Virginia DWR: Forellen im Sommer", "Virginia DWR: summer trout"], "https://dwr.virginia.gov/blog/safe-practices-for-summer-trout-fishing/"],
    S34: [["Montana FWP: Hoot Owl", "Montana FWP: hoot owl"], "https://fwp.mt.gov/binaries/content/assets/fwp/montana-outdoors/2024/hoot.pdf"],
    S35: [["Trout Unlimited: DEET", "Trout Unlimited: DEET"], "https://www.tu.org/magazine/fishing/trout-tips/deet-and-your-fly-line/"],
    S36: [["Scientific Anglers: Schnurpflege", "Scientific Anglers: line care"], "https://www.scientificanglers.com/how-not-to-ruin-your-fly-line/"],
    S37: [["Orvis: Schnurpflege", "Orvis: fly line care"], "https://www.orvis.com/how-do-i-make-my-fly-line-last-longer.html"],
    S38: [["RIO: Schnurpflege", "RIO: line care"], "https://farbank.com/blogs/rio/rios-guide-to-line-care-and-maintenance"],
    S39: [["Alaska ADF&G: Filzsohlen", "Alaska ADF&G: felt soles"], "https://adfg.alaska.gov/static/species/nonnative/invasive/pdfs/felt_soled_waders_faq.pdf"],
    S40: [["Missouri MDC: Filzsohlen", "Missouri MDC: porous soles"], "https://mdc.mo.gov/fishing/regulations/porous-soled-waders-ban"],
    S41: [["Vermont Public: Verbot aufgehoben", "Vermont Public: ban repealed"], "https://www.vermontpublic.org/vpr-news/2016-06-22/ban-on-felt-soled-waders-repealed-but-aquatic-invasive-species-still-a-concern"],
    S42: [["NPS Yellowstone: Angeln", "NPS Yellowstone: fishing"], "https://www.nps.gov/yell/planyourvisit/fishing.htm"],
    S43: [["MidCurrent: Filzverbot Neuseeland", "MidCurrent: New Zealand felt ban"], "https://midcurrent.com/?p=6587"],
    S44: [["NZ DOC: Fiordland", "NZ DOC: Fiordland"], "https://www.doc.govt.nz/parks-and-recreation/places-to-go/fiordland/places/fiordland-national-park/know-before-you-go/prevent-the-spread-of-freshwater-pests/notice-of-restrictions-on-fishing/"],
    S45: [["GOV.UK: erlaubtes Gerät", "GOV.UK: tackle rules"], "https://www.gov.uk/freshwater-rod-fishing-rules/tackle-you-can-use"],
    S46: [["Europäische Kommission: Blei", "European Commission: lead"], "https://single-market-economy.ec.europa.eu/news/commission-restricts-lead-fishing-weights-and-lures-protect-people-and-environment-2026-11-12_en"],
    S47: [["GOV.UK: Angellizenz", "GOV.UK: fishing licences"], "https://www.gov.uk/fishing-licences"],
    S48: [["Wikipedia: Fischereischein", "Wikipedia: Fischereischein"], "https://de.wikipedia.org/wiki/Fischereischein"],
    S49: [["Guideline: Sighter-Wachs", "Guideline: sighter wax"], "https://www.guidelineflyfish.com/en/hnd-sighter-wax-neon-pink"],
    S50: [["Tactical Fly Fisher: Sighter-Stifte und Wachs", "Tactical Fly Fisher: sighter markers and wax"], "https://tacticalflyfisher.com/blogs/news/adding-and-removing-sighter-markers-and-wax"],
    S51: [["Fly Fisherman: Nymphen im flachen Wasser", "Fly Fisherman: nymphing skinny water"], "https://www.flyfisherman.com/editorial/nymphing-skinny-water/152477"],
    S52: [["MidCurrent: den Sighter schwimmen lassen", "MidCurrent: floating the sighter"], "https://midcurrent.com/?p=51341"],
    S53: [["MidCurrent: CDC-Fliegen trocknen", "MidCurrent: drying CDC flies"], "https://midcurrent.com/techniques/ask-midcurrent-how-to-dry-cdc-flies/"],
    S54: [["Global FlyFisher: Fliegen trocknen", "Global FlyFisher: drying your flies"], "https://globalflyfisher.com/node/52558"]
  };
  /* Alle Quellen dieser Seite stehen im Quellen-Verzeichnis (Ressourcen), nicht mehr am Abschnitt */
  const srcs = () => "";
  addSrc("gear", Object.values(U).map(([t, u]) => [L(t), u]));

  /* ---------- Bereiche mit eigenem Symbol ---------- */
  const CATS = [
    ["wade", ["Kleidung und Waten", "Clothing and wading"], '<path d="M8 3h8v7l2 9H6l2-9z"/><path d="M6 19h5M13 19h5"/>'],
    ["carry", ["Tragen", "Carrying"], '<path d="M8 4h8l2 4v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8z"/><path d="M6 10h12M10 14h4"/>'],
    ["tools", ["Werkzeug", "Tools"], '<path d="M5 19l6-6M13 11l6-6M9 5l10 10"/><circle cx="6.5" cy="17.5" r="2"/>'],
    ["line", ["Schnur und Vorfach", "Line and leader"], '<path d="M3 17c4 0 4-10 9-10s5 10 9 10"/><circle cx="21" cy="17" r="1.2"/>'],
    ["float", ["Schwimmen, Sinken, Anzeigen", "Float, sink, indicate"], '<circle cx="12" cy="9" r="4"/><path d="M12 13v8M3 14c2 0 2-1 4.5-1s2.5 1 4.5 1 2-1 4.5-1 2.5 1 4.5 1"/>'],
    ["safe", ["Sicherheit und Papiere", "Safety and papers"], '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>']
  ];
  const ico = c => { const x = CATS.find(k => k[0] === c); return `<svg class="gr-ico" viewBox="0 0 24 24" aria-hidden="true">${x[2]}</svg>`; };

  /* ---------- Bild je Teil: gerechnet und freigestellt (build/gear_bilder.html) ---------- */
  const pix = k => `<span class="gp"><img src="${flySrc("ag_" + k + ".webp")}" alt="" width="300" height="300" loading="lazy" decoding="async"></span>`;

  /* ---------- Teile: Name, Bereich, Tipps mit Quellen, Foto (Fulling Mill, mit Genehmigung) ---------- */
  const I = {
    waders: {c: "wade", n: ["Wathose", "Waders"], f: [
      ["Atmungsaktiv ist leicht und vielseitig, die meisten nehmen das. Neopren hält bei großer Kälte warm, wird aber schnell heiß.", "Breathable fabric is light and versatile and most anglers choose it. Neoprene keeps you warm in bitter cold but soon gets hot.", ["S20"]],
      ["Mit Füßlingen brauchst du eigene Watschuhe, sitzt aber besser und läufst gut damit. Mit angesetzten Stiefeln ist sie wärmer und hält Steinchen draußen, ist aber klobig.", "Stockingfoot waders need separate boots but fit better and are good for walking. Bootfoot waders are warmer and keep grit out, but they are bulky.", ["S20"]],
      ["Brusthoch, wenn es kühl ist. An heißen Tagen nass waten oder die Wathose auf Hüfthöhe umschlagen. Keine Baumwolle darunter.", "Chest-high when it is cool. On hot days wet-wade or fold the waders down to waist height. No cotton underneath.", ["S21"]]]},
    boots: {c: "wade", n: ["Watschuhe", "Wading boots"], f: [
      ["Filz greift gut auf glatten Steinen, friert aber unter 0 °C und sammelt Schnee. Gummi ist im Fluss etwas rutschiger, aber der beste Kompromiss und besser zum Laufen. Spikes geben mehr Halt, am besten am Rand der Sohle.", "Felt grips well on slick rocks but freezes below 0 °C and collects snow. Rubber is a bit slicker in the river but the best compromise and better for walking. Studs add grip, best around the edge of the sole.", ["S22", "S23"]],
      ["Filz trocknet langsam und kann eingeschleppte Arten weitertragen. Deshalb ist er mancherorts verboten (siehe Regeln je nach Land).", "Felt dries slowly and can carry invasive species. That is why it is banned in some places (see rules by country).", ["S24"]]]},
    belt: {c: "wade", n: ["Watgürtel", "Wading belt"], f: [
      ["Hält bei einem Sturz das Wasser unterhalb der Hüfte. Nach der Schwimmweste der wichtigste Schutz gegen Ertrinken. Gurtband nehmen, kein Gummiband.", "Keeps water below your waist if you fall. After a life jacket it is the most important protection against drowning. Choose webbing, not elastic.", ["S24", "S23"]]]},
    staff: {c: "wade", n: ["Watstock", "Wading staff"], f: [
      ["Tastet Tiefe und Grund ab und stützt dich gegen die Strömung. Auf der stromab gelegenen Seite halten.", "Probes depth and bottom and braces you against the current. Hold it on the downstream side.", ["S24", "S23"]]]},
    jacket: {c: "wade", n: ["Watjacke", "Wading jacket"], f: [
      ["Wasserdicht und kurz, über der Wathose getragen, damit die Taschen erreichbar bleiben. Bei Kälte die winddichte äußere Schicht.", "Waterproof and short, worn over the waders so the pockets stay within reach. In the cold it is the windproof outer layer.", ["S25", "S26"]]]},
    layers: {c: "wade", n: ["Kleidung in Schichten", "Layers"], f: [
      ["Keine Baumwolle. Unten Wolle oder Kunstfaser, darüber Fleece, dazu zwei Paar Socken: ein dünnes und ein warmes.", "No cotton. Wool or synthetic next to the skin, fleece on top, and two pairs of socks: a thin liner and a warm one.", ["S26"]]]},
    hat: {c: "wade", n: ["Hut oder Kappe", "Hat or cap"], f: [
      ["Breite Krempe gegen die Sonne. Im Winter eine gefütterte Kappe mit Ohrenklappen oder eine Wollmütze.", "A broad brim against the sun. In winter a lined cap with ear flaps or a wool beanie.", ["S27", "S26"]]]},
    gloves: {c: "wade", n: ["Handschuhe", "Gloves"], f: [
      ["Fingerlose Handschuhe mit umklappbarer Kappe. Mit dicken Neopren-Handschuhen bindest du keinen Knoten. Ein Ersatzpaar mitnehmen.", "Fingerless gloves with a fold-over mitten. You cannot tie knots in thick neoprene gloves. Bring a spare pair.", ["S26"]]]},
    sun: {c: "wade", n: ["Sonnenschutz", "Sun protection"], f: [
      ["Kleidung mit UPF 30 oder mehr, UPF 50 hält etwa 98 % der UV-Strahlung ab. Nasser Stoff verliert bis zur Hälfte seines Schutzes, und das Wasser spiegelt zusätzlich.", "Clothing with UPF 30 or more; UPF 50 blocks about 98 % of UV. Wet fabric can lose up to half its protection, and the water reflects extra UV.", ["S27"]]]},
    glasses: {c: "wade", n: ["Polbrille", "Polarised glasses"], go: ["read"], f: [
      ["Polarisierte Gläser nehmen etwa drei Viertel der Spiegelung. So siehst du Fische, Steine und wohin du trittst.", "Polarised lenses cut about three quarters of the glare, so you see fish, rocks and where you step.", ["S28"]],
      ["Richtwerte für die Farbe: Bernstein, Kupfer oder Braun für flache Bäche, Bernstein oder Gelb bei bedecktem Himmel, Grau für tiefes und offenes Wasser. Test: Handydisplay hinter dem Glas drehen; wird es dunkel, ist das Glas polarisiert.", "Lens colour as a guide: amber, copper or brown for shallow streams, amber or yellow on overcast days, grey for deep and open water. Test: turn a phone screen behind the lens; if it goes dark, the lens is polarised.", ["S28"]]]},
    pack: {c: "carry", n: ["Weste oder Tasche", "Vest or pack"], f: [
      ["Weste: viele kleine Teile griffbereit. Brusttasche: am schnellsten beim Waten. Hüfttasche: Platz ohne viel Masse. Sling: trägt mehr und verteilt das Gewicht. Rucksack: am meisten Platz.", "Vest: lots of small items within reach. Chest pack: fastest access while wading. Hip pack: room without bulk. Sling: carries more and spreads the weight. Backpack: the most room.", ["S29"]],
      ["Nimm die kleinste, in die passt, was du wirklich brauchst.", "Pick the smallest one that holds what you actually use.", ["S29"]]]},
    nippers: {c: "tools", n: ["Knipser", "Nippers"], pic: ["nippers", "Fulling-Mill-Nippers-UK", ["Schnurknipser", "Line nippers"]], f: [
      ["Schneidet Vorfach und Tippet sauber ab. Nicht mit den Zähnen abbeißen, das schadet den Zähnen.", "Cuts leader and tippet cleanly. Don't bite through line, it damages your teeth.", ["S2"]]]},
    forceps: {c: "tools", n: ["Arterienklemme", "Forceps"], f: [
      ["Löst kleine Fliegen und drückt Widerhaken an. Sitzt der Haken tief, lieber die Schnur abschneiden.", "Removes small flies and crimps barbs. If the hook is deep, cut the line instead.", ["S2", "S42"]]]},
    net: {c: "tools", n: ["Kescher", "Net"], f: [
      ["Ein gummiertes Netz schont die Forelle. Fisch schnell landen und im Wasser lassen.", "A rubber or rubber-coated net is gentle on trout. Land the fish quickly and keep it in the water.", ["S32", "S34"]],
      ["In England und Wales sind Knotennetze und Metallgeflecht nicht erlaubt.", "In England and Wales knotted or metal mesh is not allowed.", ["S45"]]]},
    flybox: {c: "tools", n: ["Fliegendose", "Fly box"], go: ["starter"], pic: ["flybox", "FM-Xtreme-Fly-Box-Medium-UK", ["Streamer in einer Dose mit Schlitzschaum", "Streamer in a box with slotted foam"]], f: [
      ["Schlitze aus Silikon oder Gummi halten länger als Schaum. Der Deckel darf Hecheln und Parachute-Posts nicht zerdrücken.", "Silicone or rubber slots outlast foam. The lid must not crush hackles or parachute posts.", ["S31"]]]},
    thermo: {c: "tools", n: ["Wasserthermometer", "Stream thermometer"], go: ["now"], f: [
      ["Forellen fühlen sich unter etwa 20 °C am wohlsten, Stress kann schon ab etwa 18 °C beginnen. Im Sommer mitnehmen und messen.", "Trout are most comfortable below about 20 °C, and stress can start from about 18 °C. Carry one in summer and measure.", ["S33"]]]},
    linefloat: {c: "line", n: ["Schwimmschnur", "Floating line"], go: ["tip"], f: [
      ["Die normale Schnur für Trockenfliege und Nymphe. Mit Polyleader kommst du auch etwas tiefer.", "The standard line for dries and nymphs. With a polyleader you can also fish a little deeper.", ["S14", "S13"]]]},
    lineinter: {c: "line", n: ["Intermediate-Schnur", "Intermediate line"], f: [
      ["Sinkt langsam, etwa 2,5 bis 5 cm pro Sekunde. Fischt am See das Flache, ohne hängenzubleiben.", "Sinks slowly, about 2.5 to 5 cm per second. Fishes the shallows of a lake without snagging.", ["S19"]]]},
    linetip: {c: "line", n: ["Sinkspitzen-Schnur", "Sink-tip line"], f: [
      ["Nur die Spitze sinkt. So kommst du in schnelles, tiefes Wasser und kannst trotzdem menden.", "Only the tip sinks, so you reach fast, deep water and can still mend.", ["S14"]]]},
    linesink: {c: "line", n: ["Sinkschnur", "Full-sinking line"], f: [
      ["Die ganze Schnur sinkt: für tiefe Seen, starke Strömung und vom Boot. Am See Sink 3/5 bis etwa 4,5 m Tiefe, Sink 5/7 ab etwa 6 m.", "The whole line sinks: for deep lakes, strong current and fishing from a boat. On lakes sink 3/5 to about 4.5 m depth, sink 5/7 from about 6 m.", ["S14", "S19"]]]},
    leader: {c: "line", n: ["Verjüngtes Vorfach", "Tapered leader"], go: ["tip"], f: [
      ["Läuft von dick nach dünn, damit sich die Fliege streckt. Für Trockenfliegen um 9 ft mit Spitze 3X bis 4X.", "Tapers from thick to thin so the fly turns over. For dries about 9 ft with a 3X to 4X tip.", ["S1"]]]},
    tippet: {c: "line", n: ["Tippet: Nylon oder Fluorocarbon", "Tippet: nylon or fluorocarbon"], go: ["tip", "knot"], f: [
      ["Nylon für Trockenfliegen: weich, legt sich in lockeren Bögen ab. Fluorocarbon für Nymphen: steifer, abriebfester und sinkt etwas.", "Nylon for dries: supple, lays down in slack curves. Fluorocarbon for nymphs: stiffer, more abrasion-resistant and sinks slightly.", ["S8", "S13"]],
      ["Dünneres Tippet sinkt schneller, weil es weniger Widerstand hat.", "Thinner tippet sinks faster because it has less drag.", ["S8"]]]},
    rings: {c: "line", n: ["Tippet-Ringe", "Tippet rings"], go: ["knot"], pic: ["rings", "Mini-Rings-2mm-UK", ["Tippet-Ring zwischen zwei Schnurstücken", "Tippet ring tied between two lengths of line"]], f: [
      ["Kleine Metallringe zwischen Vorfach und Tippet. Das Vorfach wird beim Wechseln nicht kürzer, und ein Springer ist schnell angeknotet. 1 bis 2 mm für Forellen; sie gehen leicht verloren.", "Small metal rings between leader and tippet. The leader doesn't get shorter when you change tippet, and a dropper is quick to add. 1 to 2 mm for trout; they are easy to lose.", ["S9"]]]},
    euroleader: {c: "line", n: ["Euro-Vorfach", "Euro leader"], go: ["wk:fischen/euro"], f: [
      ["Langes, dünnes Monofil-Vorfach; ganz ohne Fliegenschnur 6 bis 9 m. Dünn heißt weniger Zug in der Strömung, und leichte Nymphen kommen weiter hinaus.", "A long, thin mono leader; 6 to 9 m when fished without fly line. Thin means less drag in the current, and light nymphs reach farther out.", ["S6", "S7"]],
      ["An manchen reinen Fliegenfischer-Strecken sind solche Montagen nicht erlaubt.", "Such rigs are not allowed on some fly-fishing-only waters.", ["S6"]]]},
    sighter: {c: "line", n: ["Sighter", "Sighter"], go: ["wk:fischen/euro"], pic: ["sighter", "Tactical-Sighter-Yellow-Pink-UK", ["Zweifarbiger Sighter", "Two-colour sighter"]], f: [
      ["Mehrfarbiges Stück im Euro-Vorfach. Es zeigt, wo und wie tief die Nymphe läuft, und den Biss. Ein Tiefenmesser, kein Schwimmer.", "A multi-coloured section in the Euro leader. It shows where and how deep the nymph is drifting, and the take. A depth gauge, not a float.", ["S6"]]]},
    euroline: {c: "line", n: ["Euro-Schnur", "Euro line"], go: ["wk:fischen/euro", "eurocast"], f: [
      ["Dünne Schnur mit gleicher Stärke. Eine Fliegenschnur ist beim Euro-Nymphing kein Muss.", "A thin level line. A fly line is optional for Euro nymphing.", ["S6", "S7"]]]},
    poly: {c: "line", n: ["Polyleader", "Polyleader"], go: ["spey"], f: [
      ["Kurzes Vorfach mit eigener Sinkrate auf der Schwimmschnur oder dem Spey-Kopf. Wirft sich auf Scandi- und längeren Köpfen besser als auf Skagit.", "A short leader with its own sink rate for a floating line or spey head. It casts better on Scandi and longer heads than on Skagit.", ["S13", "S18"]]]},
    skagit: {c: "line", n: ["Skagit-Kopf", "Skagit head"], go: ["spey", "rod"], f: [
      ["Kurz (7,5 bis 10,5 m) und schwer. Trägt schwere Sinkspitzen und große Fliegen und wirft auch auf engem Raum.", "Short (7.5 to 10.5 m) and heavy. Carries heavy sink tips and big flies and casts in tight spots.", ["S17", "S18"]]]},
    scandi: {c: "line", n: ["Scandi-Kopf", "Scandi head"], go: ["spey", "rod"], f: [
      ["9 bis 14 m lang mit langer, feiner Verjüngung und einer leichten Spitze. Für die Oberfläche bis mittlere Tiefe; schwere Spitzen trägt er schlecht.", "9 to 14 m long with a long, smooth taper and a light tip. For the surface to mid depth; it handles heavy tips poorly.", ["S17"]]]},
    tips: {c: "line", n: ["Sinkspitzen (Spey)", "Sink tips (spey)"], go: ["spey"], f: [
      ["Von Intermediate (etwa 4 bis 5 cm pro Sekunde) bis Type 8 (etwa 20 bis 23 cm pro Sekunde). T-Material ohne Verjüngung schneidest du selbst auf Länge.", "From intermediate (about 4 to 5 cm per second) to Type 8 (about 20 to 23 cm per second). Level T material is cut to length yourself.", ["S18"]]]},
    running: {c: "line", n: ["Schusslinie", "Running line"], go: ["spey"], f: [
      ["Dünne Schnur hinter dem Kopf, damit der Kopf weit hinausschießt.", "Thin line behind the head so the head shoots far.", ["S17"]]]},
    linecare: {c: "line", n: ["Schnurpflege", "Line care"], f: [
      ["Etwa alle 5 Angeltage reinigen, alle 3 nach Salz-, Sand- oder Schlammwasser. Manche Reiniger sind nur für Schwimmschnüre.", "Clean about every 5 trips, every 3 after salt, sand or mud. Some cleaners are for floating lines only.", ["S37", "S38"]]]},
    floatant: {c: "float", n: ["Schwimmmittel", "Floatant"], pic: ["floatant", "FM-High-Glide-30g-UK", ["Schwimm- und Trockenmittel", "Floatant and desiccant"]], f: [
      ["Gel: vor dem ersten Wurf, sparsam. Flüssig: Trockenfliege vorbehandeln. Pulver oder Trockenmittel: nach einem Fisch oder alle 10 bis 15 Würfe auffrischen.", "Gel: before the first cast, sparingly. Liquid: pre-treat a dry fly. Powder or desiccant: refresh after a fish or every 10 to 15 casts.", ["S10"]],
      ["CDC nur mit Pulver, nie mit Gel. Eine nasse Fliege trocken tupfen, nicht drücken.", "CDC gets powder only, never gel. Blot a wet fly dry, don't squeeze it.", ["S10", "S2"]]]},
    sighterwax: {c: "float", n: ["Schwimmwachs und Wachsstift", "Floatant wax and wax stick"], go: ["eurocast"], f: [
      ["Wachsstift: farbiges Wachs aus der Hülse, aufgetragen wie ein Lippenpflegestift. Es macht den Sighter besser sichtbar, setzt eine Tiefenmarke aufs Tippet oder verschiebt den Sighter, wenn du tiefer fischen willst. Es wiegt fast nichts und lässt sich mit einem Tuch abwischen.", "Wax stick: coloured wax in a tube, applied like lip balm. It makes the sighter easier to see, puts a depth mark on the tippet or moves the sighter when you want to fish deeper. It weighs next to nothing and wipes off with a cloth.", ["S49", "S50"]],
      ["Schwimmwachs oder Fett: Ein gefetteter Sighter liegt in flachem, ruhigem Wasser auf und trägt leichte Nymphen. Schwere Nymphen ziehen ihn unter.", "Floatant wax or grease: a greased sighter rides on shallow, calm water and carries light nymphs. Heavy nymphs pull it under.", ["S51", "S52"]]]},
    papertowel: {c: "float", n: ["Papiertuch zum Abwischen", "Paper towel for wiping"], f: [
      ["Trockenfliege: die einfache Alternative zu Schwimm- und Trockenmittel. Erst ein, zwei kurze Leerwürfe, dann die Fliege sanft ins Papiertuch drücken. Nicht reiben, sonst leidet der Flügel. Geht auch bei CDC.", "Dry fly: the simple alternative to floatant and desiccant. First make one or two short false casts, then press the fly gently into the paper towel. Don't rub, or the wing suffers. Works for CDC too.", ["S54", "S53"]],
      ["Euro-Nymphing: wischt Farbwachs vom Sighter und vom Tippet.", "Euro nymphing: wipes coloured wax off the sighter and tippet.", ["S49"]]]},
    sinkant: {c: "float", n: ["Sinkmittel", "Sinkant"], pic: ["sinkant", "Fullers-Mud-UK", ["Sinkmittel in der Dose", "Sinkant in a tin"]], f: [
      ["Entfettet das Tippet, damit es sinkt und nicht auf der Oberfläche blitzt.", "Degreases the tippet so it sinks and doesn't flash on the surface.", ["S11"]]]},
    shot: {c: "float", n: ["Schrot (bleifrei)", "Split shot (lead-free)"], f: [
      ["Bleifreie Alternativen: Wolfram, Bismut-Zinn oder Molybdän. Die Größen BB und AB sind am vielseitigsten.", "Lead-free options: tungsten, bismuth-tin or molybdenum. Sizes BB and AB are the most useful.", ["S42", "S2"]]]},
    indicator: {c: "float", n: ["Bissanzeiger", "Strike indicator"], pic: ["indicator", "Strike-Indicators-Yellow-UK", ["Bissanzeiger aus Schaum", "Foam strike indicators"]], f: [
      ["Luftgefüllte und harte Bissanzeiger schwimmen den ganzen Tag. Wolle landet weich und zeigt fein an, kann aber untergehen.", "Air-filled and hard indicators float all day. Yarn lands softly and is sensitive but can sink.", ["S4", "S5"]],
      ["Klebe-Schaum lässt sich nicht verschieben und landet oft als Müll am Ufer.", "Stick-on foam can't be moved and often ends up as litter on the bank.", ["S4"]]]},
    whistle: {c: "safe", n: ["Pfeife", "Whistle"], f: [["Am Watgürtel festmachen.", "Clip it to your wading belt.", ["S23"]]]},
    pfd: {c: "safe", n: ["Schwimmweste", "Life jacket"], f: [
      ["Für tiefes Wasser, starke Strömung und auf dem Boot. Watende tragen sie selten.", "For deep water, strong current and in a boat. Wading anglers rarely wear one.", ["S30", "S24"]]]},
    firstaid: {c: "safe", n: ["Erste Hilfe", "First aid"], f: [["Ein kleines Set für kleine Verletzungen.", "A small kit for minor injuries.", ["S30"]]]},
    repellent: {c: "safe", n: ["Mückenschutz", "Insect repellent"], f: [
      ["DEET greift die Beschichtung der Fliegenschnur an, auch Sonnencreme und Lotionen können schaden. Hände waschen, bevor du die Schnur anfasst. Alternative: mit Permethrin behandelte Kleidung.", "DEET eats the coating of fly lines, and sunscreen and lotions can harm them too. Wash your hands before touching the line. Alternative: permethrin-treated clothing.", ["S35", "S36", "S37"]]]},
    licence: {c: "safe", n: ["Angelschein und Erlaubnis", "Licence and permit"], f: [
      ["Deutschland: Fischereischein und dazu eine Erlaubnis für das Gewässer. Österreich: Fischerkarte oder Gastkarte. England und Wales: Angellizenz ab 13 Jahren, von 13 bis 16 kostenlos.", "Germany: Fischereischein plus a permit for the water. Austria: Fischerkarte or guest card. England and Wales: rod licence from age 13, free from 13 to 16.", ["S48", "S47"]]]}
  };

  /* ---------- Techniken: E = unverzichtbar, U = hilfreich, mit Grund für genau diese Technik ---------- */
  const TECH = [
    {id: "dry", n: ["Trockenfliege", "Dry fly"], d: ["Die Fliege treibt auf der Oberfläche, du siehst den Biss.", "The fly floats on the surface and you see the take."], go: ["tech", "overhead"], it: [
      ["linefloat", "E", "Die normale Schnur für Trockenfliegen.", "The standard line for dries.", ["S14"]],
      ["leader", "E", "Um 9 ft mit Spitze 3X bis 4X; bei scheuen Fischen 5X bis 8X.", "About 9 ft with a 3X to 4X tip; 5X to 8X for spooky fish.", ["S1"]],
      ["tippet", "E", "Nylon: weich, legt sich in lockeren Bögen ab und hilft gegen Dragging.", "Nylon: supple, lays down in slack curves and helps against drag.", ["S8"]],
      ["floatant", "E", "Fliege einfetten, bevor sie zum ersten Mal aufs Wasser kommt; für CDC nur Pulver.", "Treat the fly before it first touches the water; powder only for CDC.", ["S10", "S2"]],
      ["papertowel", "U", "Statt Schwimm- und Trockenmittel: die nasse Fliege sanft ins Papiertuch drücken.", "Instead of floatant and desiccant: press the wet fly gently into the paper towel.", ["S54", "S53"]],
      ["flybox", "E", "Der Deckel darf Hecheln und Posts nicht zerdrücken.", "The lid must not crush hackles or posts.", ["S31"]],
      ["sinkant", "U", "Lässt das Tippet absinken, dann blitzt es nicht neben der Fliege.", "Sinks the tippet so it doesn't flash next to the fly.", ["S11"]]]},
    {id: "ind", n: ["Nymphe mit Bissanzeiger", "Indicator nymphing"], d: ["Die Nymphe treibt tief, ein Schwimmer zeigt den Biss.", "The nymph drifts deep and a float shows the take."], go: ["tech", "tip"], it: [
      ["indicator", "E", "Der kleinste, der die Montage trägt; für die meisten Forellengewässer reichen etwa 1,3 cm. Wolle zeigt auf ruhigem, glattem Wasser feiner an.", "The smallest one that holds the rig up; about 1.3 cm suits most trout water. Yarn is more sensitive on slow, flat water.", ["S3", "S5"]],
      ["shot", "E", "Verteilt: eins über dem Tippet-Knoten, eins etwa 15 cm über der Fliege, damit das Vorfach nicht abknickt.", "Spread out: one above the tippet knot and one about 15 cm above the fly, so the leader doesn't hinge.", ["S3", "S2"]],
      ["leader", "E", "Verjüngt, 9 ft, 3X, dazu etwa 40 cm Tippet 3X; die zweite Fliege an 4X.", "Tapered, 9 ft, 3X, plus about 40 cm of 3X tippet; the second fly on 4X.", ["S3"]],
      ["linefloat", "E", "Schwimmschnur trägt Bissanzeiger und Montage.", "A floating line carries the indicator and rig.", ["S14"]],
      ["tippet", "U", "Fluorocarbon ist steifer und hält Steinen und Schrot besser stand.", "Fluorocarbon is stiffer and stands up better to rocks and split shot.", ["S8"]],
      ["rings", "U", "Damit hängst du die zweite Fliege schnell an.", "Makes adding the second fly quick.", ["S9"]],
      ["floatant", "U", "Pulver trocknet einen Woll-Bissanzeiger, der zu tief liegt.", "Powder dries out a yarn indicator that rides low.", ["S5"]]]},
    {id: "euro", n: ["Euro-Nymphing", "Euro nymphing"], d: ["Ohne Schwimmer, mit langem, dünnem Vorfach und direktem Kontakt zur Nymphe.", "No float: a long, thin leader and direct contact with the nymph."], go: ["wk:fischen/euro", "eurocast", "rod"], it: [
      ["euroleader", "E", "Langes, dünnes Monofil; weniger Zug in der Strömung, leichte Nymphen kommen weiter hinaus.", "Long, thin mono; less drag in the current, light nymphs reach farther.", ["S6", "S7"]],
      ["sighter", "E", "Zeigt, wo die Nymphe läuft, und den Biss.", "Shows where the nymph drifts, and the take.", ["S6"]],
      ["tippet", "E", "1,2 bis 2,4 m Fluorocarbon, 5,5X bis 8X; auch Copolymer geht.", "1.2 to 2.4 m of fluorocarbon, 5.5X to 8X; copolymer works too.", ["S6", "S7"]],
      ["sighterwax", "U", "Wachsstift für Sighter und Tiefenmarke; Schwimmwachs, wenn der Sighter im flachen Wasser aufliegen soll.", "Wax stick for the sighter and a depth mark; floatant wax when the sighter should ride on shallow water.", ["S49", "S51"]],
      ["papertowel", "U", "Wischt das Wachs wieder ab.", "Wipes the wax off again.", ["S49"]],
      ["flybox", "U", "Dieselben Muster in mehreren Perlengewichten.", "The same patterns in several bead weights.", ["S7"]],
      ["euroline", "U", "Dünne Schnur gleicher Stärke; eine Fliegenschnur ist kein Muss.", "A thin level line; a fly line is optional.", ["S6", "S7"]],
      ["rings", "U", "Manche setzen Ringe an die Enden des Sighters, andere knoten das Tippet direkt an.", "Some put rings at the ends of the sighter, others tie the tippet on directly.", ["S9", "S7", "S8"]]],
      rod: ["Rute 9 bis 11 ft für Klasse 2 bis 4. Eine 9-ft-#5 geht auch, ist aber nicht ideal.", "Rod 9 to 11 ft for 2 to 4 weight lines. A 9 ft #5 works but isn't ideal.", ["S6", "S7"]]},
    {id: "streamer", n: ["Streamer", "Streamer"], d: ["Große Fliege, aktiv eingestrippt, oft tief.", "A big fly, stripped in actively, often deep."], go: ["rod", "overhead"], it: [
      ["linetip", "E", "Kommt in schnelles, tiefes Wasser und lässt sich trotzdem menden.", "Reaches fast, deep water and can still be mended.", ["S12", "S14"]],
      ["leader", "E", "Kurz und kräftig; wie kurz, darüber sind sich die Quellen nicht einig.", "Short and strong; sources disagree on how short.", ["S12", "S13"]],
      ["net", "E", "Gummiertes Netz, damit der Fisch schnell gelandet ist.", "A rubber net so the fish is landed quickly.", ["S32"]],
      ["linesink", "U", "Für tiefe Seen, starke Strömung und vom Boot.", "For deep lakes, strong current and from a boat.", ["S14"]],
      ["poly", "U", "Auf der Schwimmschnur die Tiefe ändern, ohne die Spule zu wechseln.", "Changes depth on a floating line without swapping spools.", ["S13"]]],
      rod: ["Klasse 6 bis 7 für Forellen-Streamer, 7 bis 8 für große, gegliederte Muster.", "6 to 7 weight for trout streamers, 7 to 8 for big articulated flies.", ["S12", "S13"]]},
    {id: "wet", n: ["Nassfliege", "Wet fly"], d: ["Die Fliege schwingt unter der Oberfläche quer durch die Strömung.", "The fly swings across the current below the surface."], go: ["tech"], it: [
      ["linefloat", "E", "Schwimmschnur mit verjüngtem Forellenvorfach; für mehr Tiefe Schrot über dem Tippet-Knoten.", "Floating line with a tapered trout leader; split shot above the tippet knot for more depth.", ["S15"]],
      ["tippet", "E", "Etwa 60 cm Tippet ohne Gewicht, damit sich die Fliege in der Strömung bewegt.", "About 60 cm of unweighted tippet so the fly can move in the current.", ["S15"]],
      ["rings", "U", "Für einen Springer: 60 bis 90 cm Tippet mit einem 10 bis 15 cm langen Seitenarm.", "For a dropper: 60 to 90 cm of tippet with a 10 to 15 cm tag.", ["S16"]],
      ["poly", "U", "Sinkendes Polyleader statt Schrot.", "A sinking polyleader instead of split shot.", ["S15"]]]},
    {id: "spey", n: ["Spey / Zweihand", "Spey / two-handed"], d: ["Schwingen mit Zweihand- oder Switchrute, Würfe ohne Rückraum.", "Swinging with a two-handed or switch rod, casts without back room."], go: ["spey", "rod"], it: [
      ["running", "E", "Dünne Schusslinie hinter dem Kopf.", "Thin running line behind the head.", ["S17"]],
      ["skagit", "E", "Entweder Skagit, für tiefes Wasser und große Fliegen: kurzer, schwerer Kopf.", "Either Skagit, for deep water and big flies: a short, heavy head.", ["S17", "S18", "S15"]],
      ["tips", "E", "Gehören zum Skagit-Kopf: von Intermediate bis Type 8.", "Go with a Skagit head: from intermediate to Type 8.", ["S18"]],
      ["scandi", "E", "Oder Scandi, für Oberfläche bis mittlere Tiefe: langer Kopf mit feiner Spitze.", "Or Scandi, for the surface to mid depth: a long head with a fine tip.", ["S17", "S15"]],
      ["poly", "U", "Wirft sich auf Scandi besser als auf Skagit.", "Casts better on Scandi than on Skagit.", ["S18"]]],
      rod: ["Trout-Spey-Ruten 10½ bis 11½ ft, Klasse 2 bis 3; die Schnurklasse muss zur Rute passen.", "Trout spey rods 10½ to 11½ ft, 2 to 3 weight; the line weight must match the rod.", ["S15"]]},
    {id: "lake", n: ["Stillwasser", "Stillwater"], d: ["Am See, vom Ufer oder vom Boot.", "On a lake, from the bank or a boat."], go: ["now"], it: [
      ["linefloat", "E", "Mit langem Kopf, für Bissanzeiger und 4,5 bis 6 m lange Vorfächer.", "With a long head, for indicators and 4.5 to 6 m leaders.", ["S19"]],
      ["lineinter", "E", "Sinkt langsam und fischt das Flache, ohne hängenzubleiben.", "Sinks slowly and fishes the shallows without snagging.", ["S19"]],
      ["pfd", "E", "Vom Boot aus immer.", "Always when fishing from a boat.", ["S30"]],
      ["linesink", "U", "Für tieferes Wasser: Sink 3/5 bis etwa 4,5 m, Sink 5/7 ab etwa 6 m.", "For deeper water: sink 3/5 to about 4.5 m, sink 5/7 from about 6 m.", ["S19"]],
      ["indicator", "U", "Für Zuckmückenlarven (Buzzer).", "For chironomids (buzzers).", ["S19"]]]}
  ];
  /* Grundausstattung für jede Technik */
  const BASE = [
    ["licence", "E", "Ohne gültige Papiere kein Angeln.", "No fishing without valid papers.", ["S48", "S47"]],
    ["nippers", "E", "Schneidet Tippet, statt es abzubeißen.", "Cuts tippet instead of biting it.", ["S2"]],
    ["forceps", "E", "Haken lösen und Widerhaken andrücken.", "Unhook fish and crimp barbs.", ["S2"]],
    ["glasses", "E", "Weniger Spiegelung: du siehst Fische und Steine.", "Less glare: you see fish and rocks.", ["S28"]],
    ["hat", "E", "Breite Krempe gegen die Sonne.", "A broad brim against the sun.", ["S27"]],
    ["sun", "E", "Am Wasser ist die UV-Belastung höher.", "UV exposure is higher by the water.", ["S27"]],
    ["net", "U", "Gummiertes Netz schont den Fisch.", "A rubber net is gentle on the fish.", ["S32"]],
    ["firstaid", "U", "Für kleine Verletzungen.", "For minor injuries.", ["S30"]],
    ["thermo", "U", "Im Sommer: bei warmem Wasser Fische schonen.", "In summer: spare the fish when the water is warm.", ["S33"]]
  ];
  const WADE = [
    ["waders", "E", "Hält dich trocken und warm.", "Keeps you dry and warm.", ["S20"]],
    ["boots", "E", "Halt auf glattem Grund.", "Grip on slick bottoms.", ["S22"]],
    ["belt", "E", "Wichtiger Schutz bei einem Sturz.", "Key protection if you fall.", ["S24"]],
    ["staff", "U", "Halt in Strömung und auf unbekanntem Grund.", "Support in current and on unknown bottoms.", ["S24"]]
  ];

  /* ---------- Darstellung ---------- */
  const pic = x => x ? `<figure class="ty-photo fm"><img loading="lazy" src="${photo("gear_" + x[0] + ".jpg")}" alt="${h(L(x[2]))}"><figcaption>${h(L(x[2]))}<span>${h(T("Foto: ", "Photo: "))}<a href="${h("https://www.fullingmill.co.uk/" + x[1])}" target="_blank" rel="noopener">Fulling Mill</a></span></figcaption></figure>` : "";
  /* Querverweise: Seiten über ihren Namen, Wiki-Artikel mit eigenem Text */
  const GOLAB = {tip: ["Vorfach berechnen", "Work out the leader"], rod: ["Ruten-Konfigurator", "Rod configurator"], "wk:fischen/euro": ["Euro-Nymphing im Detail", "Euro nymphing in detail"]};
  const links = (list, skip) => { const l = (list || []).filter(x => x !== skip); return l.length ? `<p class="pillrow gr-links">${l.map(to => xref(to, GOLAB[to] ? L(GOLAB[to]) : "")).join("")}</p>` : ""; };
  const used = k => TECH.filter(t => t.it.some(x => x[0] === k)).map(t => L(t.n));
  const row = ([k, e, de, en]) => { const it = I[k];
    return `<li class="gr-row"><button type="button" class="gr-item" data-item="${k}" aria-expanded="false">${pix(k)}<span><b>${h(L(it.n))}</b><span>${h(T(de, en))}</span></span><span class="gr-more" aria-hidden="true">›</span></button></li>`; };
  const listBlock = (title, arr, cls) => arr.length ? `<div class="gr-block ${cls}"><h4>${h(title)}</h4><ul class="gr-list">${arr.map(row).join("")}</ul></div>` : "";
  let cur = "dry", wade = true;
  function drawPick() {
    const t = TECH.find(x => x.id === cur), keys = [];
    t.it.forEach(x => keys.push(...x[4])); if (t.rod) keys.push(...t.rod[2]);
    const base = BASE.concat(wade ? WADE : []); base.forEach(x => keys.push(...x[4]));
    $("#grOut").innerHTML = `<p class="gr-lead">${h(L(t.d))}</p>
      ${t.rod ? `<div class="gr-rod">${ico("tools")}<span><b>${h(T("Rute", "Rod"))}:</b> ${h(L(t.rod))}</span>${xref("rod", L(GOLAB.rod))}</div>` : ""}
      <div class="gr-cols">${listBlock(T("Unverzichtbar", "Essential"), t.it.filter(x => x[1] === "E"), "e")}${listBlock(T("Hilfreich", "Useful"), t.it.filter(x => x[1] === "U"), "u")}</div>
      <details class="gr-base"><summary>${h(T("Dazu für jede Technik: Grundausstattung", "Plus for every technique: the basics"))} <span>${base.length}</span></summary>
        <label class="gr-wade"><input type="checkbox" id="grWade"${wade ? " checked" : ""}> ${h(T("Ich wate (Wathose, Schuhe, Gürtel, Stock)", "I wade (waders, boots, belt, staff)"))}</label>
        <div class="gr-cols">${listBlock(T("Unverzichtbar", "Essential"), base.filter(x => x[1] === "E"), "e")}${listBlock(T("Hilfreich", "Useful"), base.filter(x => x[1] === "U"), "u")}</div></details>
      ${links(t.go, t.rod ? "rod" : "")}
      ${srcs(keys)}`;
    host.querySelectorAll(".gr-tech button").forEach(b => { b.setAttribute("aria-pressed", b.dataset.t === cur); b.classList.toggle("on", b.dataset.t === cur); });
  }
  /* Tipps zu einem Teil: klappen unter der Zeile oder Kachel auf */
  const info = k => { const it = I[k], u = used(k);
    return `<div class="gr-info${it.pic ? " p" : ""}">${it.pic ? pic(it.pic) : ""}<div class="gr-body"><h4>${h(L(it.n))}</h4>${it.f.map(x => `<p>${h(T(x[0], x[1]))}</p>`).join("")}
      ${u.length ? `<p class="gr-use"><b>${h(T("Gebraucht bei:", "Used for:"))}</b> ${u.map(n => `<span class="chip">${h(n)}</span>`).join(" ")}</p>` : ""}${links(it.go)}</div></div>`; };
  const inCat = c => Object.keys(I).filter(k => I[k].c === c);
  const TOP = {wade: "waders", carry: "pack", tools: "forceps", line: "tippet", float: "floatant", safe: "whistle"};
  let cat = "wade", open = "";
  function drawCat(focus) {
    $("#grCats").innerHTML = CATS.map(([c, n]) => `<button type="button" data-cat="${c}" aria-pressed="${c === cat}">${pix(TOP[c])}<span><b>${h(L(n))}</b><small>${inCat(c).length} ${h(inCat(c).length === 1 ? T("Teil", "item") : T("Teile", "items"))}</small></span></button>`).join("");
    $("#grTiles").innerHTML = inCat(cat).map(k => `<button type="button" class="gr-t" data-tile="${k}" aria-expanded="${k === open}">${pix(k)}<b>${h(L(I[k].n)).replace(/(Wasser|Arterien|Schwimm)(?=thermo|klemme|schnur|mittel|weste)/, "$1&shy;")}</b></button>${k === open ? info(k) : ""}`).join("");
    if (focus) { const b = host.querySelector(focus); if (b) b.focus({preventScroll: true}); }
  }
  const REG = [
    ["**Filzsohlen** sind verboten zum Beispiel in Neuseeland (seit 2008), im Yellowstone-Nationalpark, in Alaskas Süßwasser (seit 2012) und an manchen Gewässern in Missouri. Vermont hat sein Verbot 2016 wieder aufgehoben. Regeln ändern sich, vor Ort nachsehen.",
     "**Felt soles** are banned for example in New Zealand (since 2008), in Yellowstone National Park, in Alaska's fresh water (since 2012) and on some waters in Missouri. Vermont repealed its ban in 2016. Rules change, so check locally.", ["S43", "S44", "S42", "S39", "S40", "S41"]],
    ["**Blei:** Im Yellowstone nur bleifreies Gerät. In England und Wales sind Bleigewichte von 0,06 g bis 28,35 g verboten. In der EU wird der Verkauf von Bleigewichten und -ködern schrittweise verboten, zuerst ab 3. Juni 2027, Gewichte bis 50 g ab 3. Dezember 2029 und schwerere ab 2031. Das Fischen damit ist nicht EU-weit verboten, die Staaten dürfen es aber einschränken.",
     "**Lead:** Yellowstone allows lead-free tackle only. In England and Wales lead weights from 0.06 g to 28.35 g are banned. In the EU the sale of lead weights and lures is being phased out, starting 3 June 2027, weights up to 50 g from 3 December 2029 and heavier ones from 2031. Using them is not banned EU-wide, but member states may restrict it.", ["S42", "S45", "S46"]],
    ["**Kescher:** In England und Wales sind Knotennetze und Metallgeflecht nicht erlaubt.", "**Nets:** In England and Wales knotted or metal mesh is not allowed.", ["S45"]],
    ["**Warmes Wasser:** Montana schränkt das Angeln nachmittags ein, wenn das Wasser drei Tage in Folge etwa 23 °C erreicht.", "**Warm water:** Montana restricts afternoon fishing when the water reaches about 23 °C three days in a row.", ["S34"]],
    ["**Papiere:** Deutschland verlangt den Fischereischein und eine Erlaubnis für das Gewässer, Österreich eine Fischerkarte oder Gastkarte, England und Wales eine Angellizenz ab 13 Jahren.", "**Papers:** Germany requires the Fischereischein and a permit for the water, Austria a Fischerkarte or guest card, England and Wales a rod licence from age 13.", ["S48", "S47"]]
  ];
  const DIS = [
    ["**Tippet-Ringe beim Euro-Nymphing:** Die einen empfehlen sie, andere knoten das feine Tippet lieber direkt an oder setzen Ringe nur an die Enden des Sighters.", "**Tippet rings for Euro nymphing:** some recommend them, others prefer to tie fine tippet on directly or only put rings at the ends of the sighter.", ["S9", "S7", "S8"]],
    ["**Streamer-Vorfach:** etwa 9 ft auf der Schwimmschnur und 6 ft auf der Sinkspitze, mindestens 3X; oder nur 90 bis 120 cm kräftiges Fluorocarbon (0X bis 1X) auf Sinkschnüren.", "**Streamer leader:** about 9 ft on a floating line and 6 ft on a sink tip, at least 3X; or only 90 to 120 cm of strong fluorocarbon (0X to 1X) on sinking lines.", ["S12", "S13"]],
    ["**Fliege trocknen:** Einer Quelle reicht ein Papiertuch, sie hält es für besser als Schüttelpulver. Andere tupfen damit nur vor und nehmen danach Trockenpulver.", "**Drying a fly:** one source is happy with a paper towel and rates it above shake-in powder. Others only blot with it first and then use desiccant.", ["S54", "S53"]],
    ["**Schnurpflege:** Die einen tragen nach dem Reinigen ein Pflegemittel auf, andere raten davon ab.", "**Line care:** some apply a dressing after cleaning, others advise against it.", ["S37", "S36"]],
    ["**Temperaturgrenzen:** Je nach Quelle beginnt der Stress für Forellen bei etwa 18 bis 20 °C, Behörden schränken teils erst bei etwa 23 °C ein.", "**Temperature limits:** depending on the source, trout get stressed from about 18 to 20 °C, while some agencies only restrict fishing at about 23 °C.", ["S33", "S34"]],
    ["**Glasfarben** sind Richtwerte, keine festen Regeln.", "**Lens colours** are a guide, not fixed rules.", ["S28"]]
  ];
  const mdb = s => h(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  window.gearPics = Object.keys(I).map(k => "fliegen/ag_" + k + ".webp").concat(Object.values(I).filter(x => x.pic).map(x => photo("gear_" + x.pic[0] + ".jpg")));
  host.innerHTML = `<div class="page-head"><h2>${h(T("Ausrüstung", "Gear"))}</h2><p>${h(T("Technik wählen und sehen, was du dafür brauchst und warum. Teile antippen zeigt Tipps dazu.", "Pick a technique and see what you need for it and why. Tap an item for tips."))}</p></div>
    <h3 class="sub" id="grPickH">${h(T("Was brauche ich für …", "What do I need for …"))}</h3>
    <div class="gr-tech" role="group" aria-label="${h(T("Technik", "Technique"))}">${TECH.map(t => `<button type="button" class="chip-btn" data-t="${t.id}" aria-pressed="false">${h(L(t.n))}</button>`).join("")}</div>
    <div id="grOut" class="gr-out" aria-live="polite"></div>
    <h3 class="sub" id="grAll">${h(T("Alle Teile", "All items"))}</h3>
    <div class="gr-cats" id="grCats" role="group" aria-label="${h(T("Bereich", "Area"))}"></div>
    <div class="gr-tiles" id="grTiles"></div>
    <h3 class="sub">${h(T("Regeln je nach Land", "Rules by country"))}</h3>
    <ul class="gr-notes">${REG.map(x => `<li>${mdb(T(x[0], x[1]))}</li>`).join("")}</ul>${srcs(REG.flatMap(x => x[2]))}
    <details class="gr-dis"><summary>${h(T("Wo die Quellen uneins sind", "Where sources disagree"))}</summary><ul class="gr-notes">${DIS.map(x => `<li>${mdb(T(x[0], x[1]))}</li>`).join("")}</ul>${srcs(DIS.flatMap(x => x[2]))}</details>`;
  host.addEventListener("click", e => {
    const t = e.target.closest(".gr-tech button"); if (t) { cur = t.dataset.t; drawPick(); return; }
    const it = e.target.closest(".gr-item");
    if (it) { const li = it.parentNode, was = li.querySelector(".gr-info"); host.querySelectorAll(".gr-out .gr-info").forEach(n => { n.previousElementSibling.setAttribute("aria-expanded", "false"); n.remove(); });
      if (!was) { it.setAttribute("aria-expanded", "true"); li.insertAdjacentHTML("beforeend", info(it.dataset.item)); } return; }
    const ct = e.target.closest("[data-cat]"); if (ct) { cat = ct.dataset.cat; open = ""; drawCat(`[data-cat="${cat}"]`); return; }
    const ti = e.target.closest("[data-tile]"); if (ti) { open = open === ti.dataset.tile ? "" : ti.dataset.tile; drawCat(`[data-tile="${ti.dataset.tile}"]`); }
  });
  host.addEventListener("change", e => { if (e.target.id === "grWade") { wade = e.target.checked; drawPick(); host.querySelector(".gr-base").open = true; } });
  drawPick(); drawCat();
  dropList(host.querySelector(".gr-tech"), T("Technik", "Technique"));
  /* Seitensuche: alle Teile aus den Daten, denn auf der Seite steht nur der gewählte Bereich; ein Treffer öffnet Bereich und Teil */
  (window.SX_LISTS = window.SX_LISTS || []).push({tab: "gear", skip: "#grCats,#grTiles", items: () => Object.keys(I).map(k => ({t: L(I[k].n), sub: `${T("Ausrüstung", "Gear")} · ${L(CATS.find(c => c[0] === I[k].c)[1])}`, text: I[k].f.map(x => T(x[0], x[1])).join(" "),
    show: () => { cat = I[k].c; open = k; drawCat(); return host.querySelector(`[data-tile="${k}"]`); }}))});
  /* Von anderen Seiten: Ausrüstung mit gewählter Technik zeigen */
  window.gearPick = id => { if (!TECH.some(t => t.id === id)) return; cur = id; drawPick();
    const go = () => { const y = $("#grPickH").getBoundingClientRect().top - (typeof navBottom === "function" ? navBottom() : 0) - 70; if (Math.abs(y) > 3) scrollTo(0, scrollY + y); };
    go(); setTimeout(go, 250); setTimeout(go, 700); };
  if (typeof pageMenu === "function") pageMenu(host, () => [{t: T("Was brauche ich für …", "What do I need for …"), el: $("#grPickH"), sub: TECH.map(t => ({t: L(t.n), el: $("#grPickH"), go: () => { cur = t.id; drawPick(); }}))},
    {t: T("Alle Teile", "All items"), el: $("#grAll"), sub: CATS.map(([c, n]) => ({t: L(n), el: $("#grAll"), go: () => { cat = c; open = ""; drawCat(); }}))}].concat(headsOf(host).filter(x => !/Was brauche|What do I|Alle Teile|All items/.test(x.t))));
})();
