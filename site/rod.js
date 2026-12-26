"use strict";
/* Ruten-Konfigurator (Wiki): Typ, Länge, Klasse, Aktion und bei Zweihandruten Skagit oder Scandi wählen.
   Netzdiagramm mit acht Werten wie in einem Spiel. Die Werte sind eine eigene Einschätzung aus den Faustregeln der Quellen,
   keine Messwerte: Keine Quelle bewertet Ruten auf einer Skala. Jede Regel hat Quellen (im Quellen-Verzeichnis unter Ressourcen, nicht im Text). */
(function rodTool() {
  const host = $("#tab-rod"); if (!host) return;
  const h = s => esc(String(s));
  const DE = LANG === "de";
  const nf = (x, d = 1) => { const s = x.toFixed(d); return DE ? s.replace(".", ",") : s; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- Quellen ---------- */
  const U = {
    orvisAct: ["Orvis: Aktion", "https://www.orvis.com/which-action-is-best-for-a-fly-rod-fast-medium-or-slow"],
    orvisUK: ["Orvis UK: Aktion", "https://www.orvis.co.uk/blogs/explore-orvis/breaking-down-fly-fishing-rod-actions-fast-medium-and-slow-explained"],
    orvisLen: ["Orvis UK: Länge", "https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-rod-lengths-explained-what-works-best-and-why"],
    orvisSel: ["Orvis: Rutenwahl", "https://www.orvis.com/fly-fishing/fly-fishing-resources/fly-rod-selector"],
    orvisRods: ["Orvis: Fliegenruten", "https://www.orvis.com/fly-fishing-fly-rods"],
    orvisEuro: ["Orvis: Euro-Nymphing", "https://www.orvis.com/what-is-european-style-nymphing.html"],
    orvisTS: ["Orvis: Trout Spey", "https://www.orvis.com/troutspey"],
    trident: ["Trident: Aktion", "https://www.tridentflyfishing.com/blogs/all/which-fly-rod-action-is-best"],
    tridentEuro: ["Trident: Euro-Ruten", "https://www.tridentflyfishing.com/blogs/all/best-euro-nymphing-fly-rods"],
    tridentSS: ["Trident: Skagit und Scandi", "https://www.tridentflyfishing.com/blogs/all/skagit-vs-scandi-grain-weight"],
    tridentSteel: ["Trident: Steelhead-Schnüre", "https://www.tridentflyfishing.com/blogs/all/how-to-choose-the-best-fly-line-for-steelhead"],
    redington: ["Redington: Grundlagen", "https://farbank.com/blogs/redington/in-the-loop-fly-rod-basics"],
    gink: ["Gink & Gasoline: Aktion", "https://www.ginkandgasoline.com/fly-fishing-gear/which-fly-rod-action-is-best-for-you/"],
    ginkSw: ["Gink & Gasoline: Switch und Spey", "https://www.ginkandgasoline.com/fly-fishing-gear/switch-vs-spey-rods/"],
    mcLen: ["MidCurrent: Rutenlänge", "https://midcurrent.com/techniques/ask-midcurrent-the-long-and-short-of-fly-rod-length/"],
    mcWt: ["MidCurrent: Schnurklassen", "https://midcurrent.com/techniques/ask-midcurrent-understanding-the-fly-rod-and-line-weight-system/"],
    mcFish: ["MidCurrent: Fisch- und Fliegengröße", "https://midcurrent.com/techniques/ask-midcurrent-fish-size-vs-fly-size-when-choosing-a-fly-rod-weight/"],
    swSport: ["Salt Water Sportsman: kurze und lange Ruten", "https://www.saltwatersportsman.com/fly-fishing/fly-fishing-short-vs-long-fly-rods/"],
    fs: ["Field & Stream: Rutenklassen", "https://www.fieldandstream.com/fly-fishing-gear/fly-rod-weights"],
    wiki: ["Wikipedia: Fly line", "https://en.wikipedia.org/wiki/Fly_line"],
    affta: ["AFFTA-Tabelle", "https://www.murraysflyshop.com/pages/standard-fly-line-weight-charts"],
    ffHeavy: ["Fly Fisherman: schwerere Schnüre", "https://www.flyfisherman.com/editorial/why-are-fly-lines-getting-heavier/453085"],
    ffBeg: ["Fly Fisherman: Schnüre für Einsteiger", "https://www.flyfisherman.com/editorial/beginners-guide-fly-lines/506515"],
    ffScandi: ["Fly Fisherman: Scandi-Werfen", "https://www.flyfisherman.com/editorial/scandi-casting-what-exactly-does-that-mean/152854"],
    letsfly: ["Hakengrößen je Klasse", "https://www.letsflyfish.com/fishing_flies_fly_lines.htm"],
    rioSw: ["RIO: Switch-Ruten und -Schnüre (PDF)", "https://cdn-tp2.mozu.com/15440-m1/cms/files/0aeaccd5-b007-4405-8ccc-d6a45d432845"],
    rioSp: ["RIO: Spey-Schnüre (PDF)", "https://cdn-tp2.mozu.com/15440-m1/cms/files/8dfbecaa-ce10-4890-a26d-468c85a8f6dd"],
    rioTips: ["RIO: Sinkspitzen", "https://farbank.com/blogs/rio/skagit-tips"],
    echo: ["ECHO: Zweihand-Schnüre (PDF)", "https://cdn.shopify.com/s/files/1/0022/3854/5969/files/2019_ECHO_Two_Hand_Line_Recommendations.pdf"],
    jans: ["Jans: Switch und Spey", "https://blog.jans.com/what-is-the-difference-between-a-switch-rod-and-a-spey-rod/"],
    hatch: ["Hatch Magazine: Skagit-Köpfe", "https://www.hatchmag.com/articles/skagit-heads-explained/7712350"],
    deneki: ["Deneki: Skagit und Scandi", "https://deneki.com/2025/02/whats-the-differnence-skagit-and-scandi/"],
    deneki2: ["Deneki: Skagit und Scandi einfach", "https://deneki.com/2013/05/skagit-vs-scandi-heads-and-keeping-it-simple/"],
    flyfield: ["Fly & Field: Spey-Schnüre", "https://flyandfield.com/blogs/news/a-brief-introduction-to-modern-spey-lines"],
    bearsden: ["Bear's Den: Euro-Ruten", "https://bearsden.com/blogs/articles-by-the-experts/the-bear-s-den-2026-euro-nymphing-rod-buyers-guide"],
    troutbitten: ["Troutbitten: Vorfachschutz", "https://troutbitten.com/2024/04/01/tippet-protection-and-nymphing-rods/"],
    sa: ["Scientific Anglers: Schnurklasse", "https://scientificanglers.com/choose-right-fly-line-weight/"],
    feather: ["Feather-Craft: Schnur und Rute abstimmen", "https://feather-craft.com/blogs/the-guide/pairing-the-right-fly-line-to-your-rod-finding-the-perfect-match"],
    orvisOver: ["Orvis: Schnur schwerer oder leichter wählen", "https://howtoflyfish.orvis.com/video-lessons/toms-short-tips/1729-underline-or-overline"],
    meatOver: ["MeatEater: Rutenklasse, Aktion und Biegung", "https://themeateater.com/fish/fly/fly-fishing-rod-weight-action-and-flex-explained"],
    mcOver: ["MidCurrent: Overlining und Underlining", "https://midcurrent.com/?p=64530"],
    epicOver: ["Epic: Overlining und Underlining", "https://www.epicflyrods.com/blogs/news/overlining-and-underlining-a-fly-rod"],
    guidesly: ["Guidesly: Overlining und Underlining", "https://guidesly.com/fishing/blog/fly-fishing-rods-should-you-underline-or-overline"],
    tuHeavy: ["Trout Unlimited: Schnurgewichte", "https://www.tu.org/?p=117402"]
  };
  /* Schnur schwerer als die Rutenklasse (Einhand): 2 = verträgt eine Klasse mehr, 1 = kommt auf die Rute an, 0 = bei der Klasse bleiben.
     Für Zweihand- und Euro-Ruten sagen die Quellen dazu nichts, dort bleibt es beim Fenster der Rute */
  const overOf = c => c.type === "single" ? [0, 0, 1, 2][c.act] : null;
  const overTxt = c => { const o = overOf(c), w = c.w; if (o == null) return "";
    return o === 2 ? (w < 12 ? T(`Schnur: #${w}, verträgt auch #${w + 1}`, `Line: #${w}, also handles #${w + 1}`) : T("Schnur: #12, verträgt auch etwas mehr", "Line: #12, also handles a little more"))
      : o === 1 ? T(`Schnur: #${w}, eine Klasse mehr je nach Rute`, `Line: #${w}, one size up depends on the rod`)
      : T(`Schnur: #${w}, nicht schwerer`, `Line: #${w}, not heavier`); };
  /* Alle Quellen dieser Seite stehen im Quellen-Verzeichnis (Ressourcen), nicht mehr am Abschnitt */
  const srcs = () => "";
  addSrc("rod", Object.values(U));

  /* ---------- Daten aus den Quellen ---------- */
  const TYPES = {
    single: {t: T("Einhand", "Single-hand"), len: [6, 10, 9], w: [1, 12, 5], two: false},
    euro: {t: T("Euro-Nymphe", "Euro nymph"), len: [9, 11, 10], w: [2, 5, 3], two: false},
    switch: {t: T("Switch / Trout Spey", "Switch / trout spey"), len: [10, 12.5, 11], w: [1, 8, 3], two: true},
    spey: {t: T("Zweihand (Spey)", "Two-hand (Spey)"), len: [12.5, 15, 13], w: [6, 9, 7], two: true}
  };
  const ACT = [T("Langsam", "Slow"), T("Mittel", "Medium"), T("Mittel-schnell", "Medium-fast"), T("Schnell", "Fast")];
  /* AFFTA: grain auf den ersten 30 Fuß ohne Spitze (niedrig, Ziel, hoch) */
  const AFFTA = {1: [54, 60, 66], 2: [74, 80, 86], 3: [94, 100, 106], 4: [114, 120, 126], 5: [134, 140, 146], 6: [152, 160, 168], 7: [177, 185, 193], 8: [202, 210, 218], 9: [230, 240, 250], 10: [270, 280, 290], 11: [318, 330, 342], 12: [368, 380, 392]};
  /* RIO: Startwerte für Switch und Trout Spey (grain) */
  const RIO = {1: [150, 200], 2: [200, 250], 3: [225, 275], 4: [250, 325], 5: [300, 375], 6: [350, 450], 7: [450, 525], 8: [475, 550]};
  /* ECHO 2019: Skagit-Fenster für Spey-Ruten (12' kompakt, 13' voll, 13' Klasse 9) */
  const ECHO = {compact: {6: [390, 420], 7: [450, 480], 8: [510, 540]}, full: {6: [420, 450], 7: [480, 510], 8: [540, 570]}, 9: [630, 720]};
  const HOOK = {1: "22–26", 2: "20–24", 3: "16–20", 4: "14–18", 5: "12–16", 6: "10–14", 7: "6–10", 8: "4–8", 9: "2–1/0"};
  /* RIO: Zweihandklasse und Fischgröße (bis etwa, Pfund) */
  const FISH2 = {1: [T("Forellen", "trout"), 3], 2: [T("Forellen", "trout"), 4], 3: [T("Forellen", "trout"), 6], 4: [T("Forellen, Sommer-Steelhead", "trout, summer steelhead"), 8],
    5: [T("Forellen, Sommer-Steelhead", "trout, summer steelhead"), 10], 6: [T("große Forellen, Steelhead, Grilse", "big trout, steelhead, grilse"), 12],
    7: [T("Steelhead, Silberlachs, Striped Bass", "steelhead, silver salmon, stripers"), 15], 8: [T("Steelhead, Königslachs, Atlantischer Lachs", "steelhead, king salmon, Atlantic salmon"), 20],
    9: [T("Königslachs, Atlantischer Lachs", "king salmon, Atlantic salmon"), 25]};
  /* Einhandklassen und Einsatz */
  const USE1 = [
    [1, 3, T("kleine Forellen und kleine Fische wie Sonnenbarsche", "small trout and panfish"), ["orvisRods", "mcWt", "fs"]],
    [2, 4, T("kleine Bäche mit Fliegen der Größe 12 bis 20", "small streams with flies in sizes 12 to 20"), ["orvisSel"]],
    [4, 6, T("Forellen von mittel bis groß, Schwarzbarsch", "average to larger trout, bass"), ["orvisRods", "mcFish"]],
    [5, 5, T("der klassische Allrounder für Forellen, auch für kleine Streamer", "the classic all-round trout rod, small streamers included"), ["fs", "orvisSel"]],
    [6, 6, T("Schwarzbarsch mit Poppern und Streamern", "bass with poppers and streamers"), ["fs"]],
    [6, 8, T("Karpfen, Lachse, Steelhead, leichtes Salzwasser", "carp, salmon, steelhead, light saltwater"), ["orvisRods"]],
    [7, 7, T("Lachse in Alaska und große Regenbogenforellen (7 als Minimum)", "Alaska salmon and big rainbows (7 as the minimum)"), ["orvisSel"]],
    [8, 9, T("Bonefish und leichtes Salzwasser", "bonefish and light saltwater"), ["orvisSel", "mcWt"]],
    [9, 10, T("große Lachse, Striped Bass, Muskie", "big salmon, stripers, muskie"), ["orvisRods"]],
    [10, 10, T("Permit, kleine Tarpune, Barrakuda", "permit, small tarpon, barracuda"), ["orvisSel"]],
    [11, 12, T("Tarpun und ähnlich große Fische", "tarpon and fish of that size"), ["orvisRods", "fs"]]
  ];
  const PRESETS = [
    [T("Bach 7'6\" #3", "Creek 7'6\" #3"), {type: "single", len: 7.5, w: 3, act: 0}],
    [T("Allrounder 9' #5", "All-rounder 9' #5"), {type: "single", len: 9, w: 5, act: 2}],
    [T("Streamer und Salz 9' #8", "Streamer & salt 9' #8"), {type: "single", len: 9, w: 8, act: 3}],
    [T("Euro 10' #3", "Euro 10' #3"), {type: "euro", len: 10, w: 3, act: 2}],
    [T("Trout Spey 11' #3 Scandi", "Trout spey 11' #3 Scandi"), {type: "switch", len: 11, w: 3, act: 1, line: "scandi"}],
    [T("Spey 13' #7 Skagit", "Spey 13' #7 Skagit"), {type: "spey", len: 13, w: 7, act: 2, line: "skagit"}]
  ];
  const REF = {type: "single", len: 9, w: 5, act: 2, line: "skagit"};

  /* ---------- Die acht Werte ---------- */
  const AX = [
    {k: "dist", s: T("Weite", "Distance"), d: T("Wie weit du mit vertretbarem Aufwand wirfst.", "How far you cast with reasonable effort."),
     r: T("Schwerere Schnur, schnellere Aktion und mehr Länge bringen Weite. Euro-Ruten sind für kurze Würfe gebaut. Scandi-Köpfe tragen weit, kurze Skagit-Köpfe geben etwas Weite ab.", "Heavier line, faster action and more length add distance. Euro rods are built for short casts. Scandi heads carry far, short Skagit heads give up some distance."),
     src: ["orvisRods", "redington", "orvisUK", "mcLen", "orvisEuro", "flyfield", "hatch"]},
    {k: "acc", s: T("Genauigkeit", "Accuracy"), d: T("Wie genau die Fliege dort landet, wo du hinzielst.", "How precisely the fly lands where you aim."),
     r: T("Kürzere Ruten sind auf engem Raum genauer, schnelle Ruten bilden engere Schlaufen. Die Quellen sind hier uneins: Langsame Ruten legen auf kurze Distanz ebenfalls genau ab.", "Shorter rods are more accurate in tight spaces, fast rods form tighter loops. Sources disagree here: slow rods also place flies accurately at short range."),
     src: ["orvisLen", "redington", "orvisUK"]},
    {k: "pow", s: T("Kraft", "Power"), d: T("Wie viel Druck die Rute auf einen großen Fisch bringt und wie viel Gewicht sie anhebt.", "How much pressure the rod puts on a big fish and how much weight it lifts."),
     r: T("Mit der Klasse steigt die Fischgröße. Schnelle Ruten haben die meiste Kraft, Skagit-Köpfe heben schwere Sinkspitzen leicht an. Nach den Fischgrößen-Tabellen trägt eine Zweihandrute etwas größere Fische als eine Einhandrute derselben Klasse.", "Fish size rises with line class. Fast rods have the most power, Skagit heads lift heavy sink tips easily. Going by the fish-size tables, a two-hander handles somewhat bigger fish than a single-hander of the same class."),
     src: ["mcFish", "rioSw", "gink", "rioSp"]},
    {k: "fly", s: T("Schwere Fliegen", "Heavy flies"), d: T("Wie große, schwere oder windanfällige Fliegen und Sinkspitzen die Rute trägt.", "How big, heavy or wind-resistant flies and sink tips the rod carries."),
     r: T("Die Schnurklasse bestimmt, wie große Fliegen die Rute bringt. Schnelle Ruten werfen schwere Fliegen besser, mittlere tun sich mit großen Fliegen schwer. Skagit ist für schwere Streamer und Sinkspitzen gebaut, Scandi nicht.", "Line weight sets the fly size a rod can deliver. Fast rods cast heavy flies better, medium rods struggle with big flies. Skagit is built for heavy streamers and sink tips, Scandi is not."),
     src: ["ffBeg", "orvisUK", "redington", "deneki", "rioSp"]},
    {k: "wind", s: T("Wind", "Wind"), d: T("Wie gut die Schnur gegen Wind durchkommt.", "How well the line gets through wind."),
     r: T("Schwerere Schnur, schnelle Aktion und eine längere Rute helfen gegen Wind, Skagit kommt besser durch als Scandi. Ein Schnurhersteller rät dagegen, eine Klasse leichter zu nehmen und mehr Schnur hinauszulassen.", "Heavier line, fast action and a longer rod help against wind, and Skagit gets through better than Scandi. One line maker advises the opposite: go one size lighter and carry more line."),
     src: ["mcFish", "trident", "orvisAct", "mcLen", "deneki", "flyfield", "sa"]},
    {k: "pres", s: T("Präsentation", "Presentation"), d: T("Wie leise und weich Schnur und Fliege landen.", "How quietly and softly line and fly land."),
     r: T("Leichte Schnur und langsame Aktion legen die Fliege am sanftesten ab. Scandi präsentiert weich, Skagit landet eher plump.", "Light line and slow action lay the fly down most softly. Scandi presents softly, Skagit lands rather clumsily."),
     src: ["orvisAct", "trident", "deneki", "rioSp"]},
    {k: "ctrl", s: T("Schnurkontrolle", "Line control"), d: T("Wie gut du Schnur vom Wasser hältst, mendest und die Drift steuerst.", "How well you keep line off the water, mend and steer the drift."),
     r: T("Länge hält mehr Schnur vom Wasser und erleichtert das Menden. Zweihandruten führen die Fliege gut an einer Strömungskante entlang. Euro-Ruten sind dafür gebaut, die Nymphe auf kurze Distanz in Kontakt zu führen.", "Length keeps more line off the water and makes mending easier. Two-handers steer the fly well along a seam. Euro rods are built to keep the nymph in contact at short range."),
     src: ["mcLen", "swSport", "rioSw", "orvisEuro"]},
    {k: "feel", s: T("Gefühl", "Feel"), d: T("Wie viel du von Grund, Biss und Rute spürst und wie gut feine Vorfächer geschützt sind.", "How much you feel of bottom, take and rod, and how well fine tippets are protected."),
     r: T("Langsame Ruten geben mehr Rückmeldung. Schnelle geben weniger und schützen feine Vorfächer am wenigsten. Euro-Ruten spüren den Grund und zeigen feinste Bisse. Umstritten: Eine Quelle bezweifelt, dass eine weiche Spitze das Vorfach wirklich schützt.", "Slow rods give more feedback. Fast rods give less and protect fine tippets least. Euro rods feel the bottom and show the lightest takes. Disputed: one source doubts that a soft tip really protects the tippet."),
     src: ["trident", "gink", "orvisEuro", "tridentEuro", "troutbitten"]}
  ];

  function grains(c) {
    if (!TYPES[c.type].two) { const a = AFFTA[c.w]; return {lo: a[0], hi: a[2], mid: a[1]}; }
    if (c.type === "switch") { const r = RIO[c.w]; return {lo: r[0], hi: r[1], mid: (r[0] + r[1]) / 2}; }
    const e = c.w === 9 ? ECHO[9] : ECHO[c.len < 12.75 ? "compact" : "full"][c.w];
    return {lo: e[0], hi: e[1], mid: (e[0] + e[1]) / 2};
  }
  /* Kennzahlen 0..1: Schnurmasse (über grain, so liegen Zweihandschnüre richtig), Klasse für den Drill, Aktion, Länge */
  function norm(c) {
    const two = TYPES[c.type].two;
    return {
      line: clamp((Math.log(grains(c).mid) - Math.log(60)) / (Math.log(450) - Math.log(60)), 0, 1),
      cls: clamp((c.w + (two ? 1.5 : 0) - 1) / 11, 0, 1),
      act: c.act / 3, len: clamp((c.len - 6) / 9, 0, 1),
      euro: c.type === "euro", sk: two && c.line === "skagit", sc: two && c.line === "scandi"
    };
  }
  /* Jede Achse: Grundwert plus Beiträge [Schlüssel, Wert]. Die Gewichte sind eine eigene Übersetzung der Faustregeln. */
  function score(c) {
    const n = norm(c), R = {
      dist: [2, ["line", 4 * n.line], ["act", 2 * n.act], ["len", 2 * n.len], n.euro && ["euro", -3], n.sk && ["sk", -0.5], n.sc && ["sc", 0.5]],
      acc: [4, ["len", 2 * (1 - n.len)], ["act", 1.5 * n.act]],
      pow: [1, ["cls", 6 * n.cls], ["act", 1.5 * n.act], n.sk && ["sk", 1]],
      fly: [1, ["line", 6 * n.line], ["act", 1.5 * n.act], n.sk && ["sk", 2], n.sc && ["sc", -1.5]],
      wind: [1, ["line", 5 * n.line], ["act", 2 * n.act], ["len", n.len], n.sk && ["sk", 1.5], n.sc && ["sc", -1]],
      pres: [9, ["line", -4 * n.line], ["act", -2.5 * n.act], n.sc && ["sc", 1.5], n.sk && ["sk", -1.5]],
      ctrl: [2, ["len", 6 * n.len], n.euro && ["euro", 2]],
      feel: [8, ["line", -4 * n.line], ["act", -2 * n.act], n.euro && ["euro", 3]]
    };
    const out = {n};
    for (const k in R) {
      const [b, ...ps] = R[k], parts = Object.fromEntries(ps.filter(Boolean));
      const raw = b + Object.values(parts).reduce((s, v) => s + v, 0);
      out[k] = {raw, v: Math.round(clamp(raw, 1, 10)), parts};
    }
    return out;
  }
  /* Warum ein Wert vom Allrounder abweicht: Beiträge mit deutlichem Unterschied, benannt nach der Richtung der Einstellung */
  function why(k, S, Sr, dir) {
    const p = S[k].parts, q = Sr[k].parts, keys = [...new Set([...Object.keys(p), ...Object.keys(q)])];
    const word = key => {
      const d = (S.n[key] || 0) - (Sr.n[key] || 0);
      return {line: d > 0 ? T("schwerere Schnur", "heavier line") : T("leichtere Schnur", "lighter line"),
        cls: d > 0 ? T("höhere Klasse", "higher class") : T("niedrigere Klasse", "lower class"),
        act: d > 0 ? T("schnellere Aktion", "faster action") : T("langsamere Aktion", "slower action"),
        len: d > 0 ? T("längere Rute", "longer rod") : T("kürzere Rute", "shorter rod"),
        euro: T("Euro-Bauweise", "Euro design"), sk: T("Skagit-Kopf", "Skagit head"), sc: T("Scandi-Kopf", "Scandi head")}[key];
    };
    return keys.map(key => [key, (p[key] || 0) - (q[key] || 0)]).filter(([, d]) => dir ? d * dir >= 0.4 : Math.abs(d) >= 0.4)
      .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([key, d]) => ({w: word(key), up: d > 0}));
  }

  /* ---------- Anzeige-Helfer ---------- */
  const ft = L => `${Math.floor(L)}'${L % 1 ? "6\"" : ""}`;
  const m = feet => nf(feet * 0.3048, feet * 0.3048 < 10 ? 2 : 1);
  const g = gr => nf(gr * 0.0648, gr * 0.0648 < 10 ? 1 : 0);
  const label = c => `${TYPES[c.type].t} ${ft(c.len)} #${c.w} ${ACT[c.act].toLowerCase()}${TYPES[c.type].two ? ` · ${c.line === "skagit" ? "Skagit" : "Scandi"}` : ""}`;

  /* ---------- Zustand ---------- */
  let A = {...REF}, B = null, focus = null;
  /* 3D-Ansicht: "" = noch nicht geladen, wait, on, off */
  let r3 = "";
  const RV = ((document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src)) || [0, "0"])[1];
  function setType(t) {
    const ty = TYPES[t]; A.type = t;
    A.len = clamp(A.len, ty.len[0], ty.len[1]); A.w = clamp(A.w, ty.w[0], ty.w[1]);
    if (A.len === clamp(A.len, ty.len[0], ty.len[1]) && (A.len < ty.len[0] || A.len > ty.len[1])) A.len = ty.len[2];
    if (!A.line) A.line = "skagit";
  }

  /* ---------- Netzdiagramm ---------- */
  const COL = {a: "#1172A6", b: "#C9701E", ref: "#8B9A90"};
  function radar(SA, SB, SR) {
    const W = 440, H = 330, cx = 220, cy = 163, R = 108, n = AX.length;
    const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
    const pt = (i, v) => [cx + Math.cos(ang(i)) * R * v / 10, cy + Math.sin(ang(i)) * R * v / 10];
    const poly = S => AX.map((a, i) => pt(i, S[a.k].v).map(x => x.toFixed(1)).join(",")).join(" ");
    let s = `<svg class="rd" viewBox="0 0 ${W} ${H}" role="img" aria-label="${h(T("Netzdiagramm: ", "Radar chart: ") + AX.map(a => a.s + " " + SA[a.k].v).join(", "))}">`;
    [2, 4, 6, 8, 10].forEach(v => { s += `<polygon class="rd-grid${v === 10 ? " out" : ""}" points="${AX.map((a, i) => pt(i, v).join(",")).join(" ")}"/>`; });
    AX.forEach((a, i) => { const [x, y] = pt(i, 10); s += `<line class="rd-spoke${focus === i ? " on" : ""}" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; });
    s += `<text class="rd-tick" x="${cx + 4}" y="${(cy - R * 0.5 + 4).toFixed(1)}">5</text><text class="rd-tick" x="${cx + 4}" y="${(cy - R + 4).toFixed(1)}">10</text>`;
    if (SB) s += `<polygon class="rd-b" points="${poly(SB)}" fill="${COL.b}" stroke="${COL.b}"/>`;
    else s += `<polygon class="rd-ref" points="${poly(SR)}" stroke="${COL.ref}"/>`;
    s += `<polygon class="rd-a" points="${poly(SA)}" fill="${COL.a}" stroke="${COL.a}"/>`;
    const dots = (S, col, cls) => AX.map((a, i) => { const [x, y] = pt(i, S[a.k].v); return `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${focus === i ? 6 : 4.5}" fill="${col}"/>`; }).join("");
    if (SB) s += dots(SB, COL.b, "rd-dot");
    s += dots(SA, COL.a, "rd-dot");
    /* Beschriftung und große Trefferflächen je Achse */
    AX.forEach((a, i) => {
      const c = Math.cos(ang(i)), sn = Math.sin(ang(i)), lx = cx + c * (R + 16), ly = cy + sn * (R + 16) + (sn > 0.5 ? 12 : sn < -0.5 ? -4 : 4);
      const anc = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle", [hx, hy] = pt(i, 7);
      s += `<g class="rd-ax${focus === i ? " on" : ""}" data-ax="${i}" tabindex="0" role="button" aria-label="${h(a.s + ": " + SA[a.k].v + T(" von 10", " of 10"))}">
        <circle class="rd-hit" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="26"/><circle class="rd-hit" cx="${lx.toFixed(1)}" cy="${(ly - 4).toFixed(1)}" r="22"/>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anc}">${h(a.s)}</text></g>`;
    });
    return s + "</svg>";
  }
  /* Werte als Liste (Tabellenansicht): Balken je Achse, Zahl in Textfarbe */
  function stats(SA, SB, SR) {
    return `<table class="rd-tab"><caption class="sr">${h(T("Werte als Tabelle", "Values as a table"))}</caption><thead><tr><th scope="col">${h(T("Wert", "Value"))}</th><th scope="col">${h(T("Deine Rute", "Your rod"))}</th><th scope="col">${h(SB ? T("Vergleich", "Comparison") : T("Allrounder", "All-rounder"))}</th></tr></thead><tbody>${AX.map((a, i) => {
      const o = SB || SR, va = SA[a.k].v, vo = o[a.k].v;
      return `<tr class="${focus === i ? "on" : ""}" data-ax="${i}" tabindex="0"><th scope="row">${h(a.s)}</th>
        <td><span class="rd-bar"><i style="width:${va * 10}%;background:${COL.a}"></i></span><b>${va}</b></td>
        <td><span class="rd-bar"><i style="width:${vo * 10}%;background:${SB ? COL.b : COL.ref}"></i></span><b>${vo}</b></td></tr>`;
    }).join("")}</tbody></table>`;
  }
  function axisInfo(SA, SB, SR) {
    if (focus === null) return `<p class="rd-hint">${h(T("Tippe auf einen Wert im Diagramm oder in der Tabelle: Du siehst, was ihn bestimmt.", "Tap a value in the chart or table to see what drives it."))}</p>`;
    const a = AX[focus], o = SB || SR, ws = why(a.k, SA, SR, 0);
    return `<div class="rd-info"><p class="rd-info-h"><b>${h(a.s)}: ${SA[a.k].v} / 10</b> <span>${h((SB ? T("Vergleich", "Comparison") : T("Allrounder", "All-rounder")) + ": " + o[a.k].v)}</span></p>
      <p>${h(a.d)}</p>${ws.length ? `<p class="rd-why">${h(T("Gegenüber dem Allrounder 9' #5: ", "Compared with the 9' #5 all-rounder: "))}${ws.map(x => `<span class="${x.up ? "up" : "dn"}">${x.up ? "▲" : "▼"} ${h(x.w)}</span>`).join(" ")}</p>` : ""}
      <p class="rd-rule">${h(a.r)}</p>${srcs(a.src)}</div>`;
  }

  /* ---------- Texte zur gewählten Rute ---------- */
  function purpose(c) {
    const out = [], src = [];
    const add = (s, k) => { out.push(s); src.push(...k); };
    if (c.type === "single") {
      USE1.filter(u => c.w >= u[0] && c.w <= u[1]).forEach(u => add(u[2], u[3]));
      if (HOOK[c.w]) add(T(`Hakengrößen etwa ${HOOK[c.w]} (grober Richtwert für normal dicke Fliegen)`, `hook sizes about ${HOOK[c.w]} (rough guide for normally dressed flies)`), ["letsfly"]);
    } else if (c.type === "euro") {
      add(T("Nymphen in schnellem, steinigem Taschenwasser, mit Gefühl für den Grund", "nymphs in fast, boulder-strewn pocket water, with a feel for the bottom"), ["orvisEuro"]);
      add(T("kurze Distanz: eher ein Schwingen der Nymphen stromauf als ein Wurf mit viel Schnur", "short range: more an upstream lob of the nymphs than a cast with lots of line"), ["orvisEuro"]);
      add(T("zeigt auch feinste Bisse an", "registers even the lightest takes"), ["tridentEuro"]);
      if (c.len <= 10.5) add(T("Modelle um 10' werfen auch Trockenfliegen und leichte Bissanzeiger-Montagen ordentlich", "models around 10' also cast dry flies and light indicator rigs reasonably well"), ["tridentEuro"]);
      add(T("ersetzt keine Allround-Forellenrute", "not a replacement for an all-round trout rod"), ["tridentEuro"]);
    } else {
      const f = FISH2[c.w];
      add(T(`${f[0]} bis etwa ${Math.round(f[1] * 0.4536)} kg`, `${f[0]} up to about ${f[1]} lb`), ["rioSw"]);
      if (c.type === "switch" && c.w <= 4) add(T("mit Scandi weiche Hechelfliegen (Soft Hackles) der Größe 12 bis 22, mit Skagit und Sinkspitze Streamer bis etwa 10 cm; übliche Würfe 12 bis 18 m", "with Scandi soft hackles in sizes 12 to 22, with Skagit and a sink tip streamers up to about 4 in; typical casts 40 to 60 ft"), ["orvisTS"]);
      add(c.line === "skagit" ? T("Skagit: die übliche Wahl für tiefe, kalte Wintertage mit Sinkspitzen und für schnelle Strömung", "Skagit: the usual choice for deep, cold winter days with sink tips and for fast current")
        : T("Scandi: niedriges, klares Wasser im Spätsommer und Herbst, normale Fliegen nah der Oberfläche", "Scandi: low, clear water in late summer and autumn, normal flies near the surface"),
        c.line === "skagit" ? ["tridentSteel", "deneki", "rioSp"] : ["flyfield", "rioSp"]);
    }
    return {out, src};
  }
  function lineFacts(c) {
    const out = [], src = [], gr = grains(c), two = TYPES[c.type].two;
    const add = (s, k) => { out.push(s); src.push(...k); };
    if (!two) {
      add(T(`#${c.w} nach AFFTA-Norm: ${gr.mid} grain (${gr.lo}–${gr.hi}), also etwa ${g(gr.mid)} g auf den ersten 9,1 m Schnur ohne die dünne Spitze.`,
        `#${c.w} by the AFFTA standard: ${gr.mid} grains (${gr.lo}–${gr.hi}) for the first 30 ft of line, level tip excluded.`), ["affta", "wiki"]);
      add(T("Viele moderne Schnüre sind schwerer als die Norm, damit die Rute auf üblichen Fischdistanzen richtig lädt.",
        "Many modern lines run heavier than the standard so the rod loads properly at real fishing distances."), ["ffHeavy"]);
      add(T("Faustregel: Die Norm wiegt die ersten 9,1 m (30 ft). Je 1,5 m (5 ft) Schnur mehr vor der Rutenspitze wiegt die Schnur in der Luft etwa eine Klasse mehr, je 1,5 m weniger eine Klasse weniger. 10,7 m einer #7 wiegen also etwa so viel wie 9,1 m einer #8.",
        "Rule of thumb: the standard weighs the first 30 ft. Every 5 ft more line outside the rod tip weighs about one class more in the air, every 5 ft less about one class less. So 35 ft of a #7 weighs about as much as 30 ft of a #8."), ["ffHeavy"]);
      const ov = overOf(c);
      if (ov === 2) add(T("Schnelle Aktion: Die Rute verträgt eine Klasse schwerere Schnur, manche Quellen nennen höchstens zwei. Sie lädt dann mit weniger Schnur vor der Spitze. Das hilft bei kurzen Würfen, großen Fliegen und Wind und wenn du die Rute kaum laden spürst. Dafür verlierst du Weite, und die Schnur landet weniger fein. Ist die Schnur schon schwerer als die Norm gebaut, nimm nicht noch eine Klasse mehr.",
        "Fast action: the rod handles a line one size heavier; some sources name two as the limit. It then loads with less line outside the tip. That helps with short casts, big flies and wind, and if you can hardly feel the rod load. The price is distance and a less delicate landing. If the line is already built heavier than the standard, do not go up another size."), ["feather", "meatOver", "mcOver", "epicOver", "guidesly", "tuHeavy"]);
      else if (ov === 1) add(T("Mittel-schnelle Aktion: Bleib zuerst bei der Klasse der Rute. Eine Klasse mehr kann bei kurzen Würfen gehen, das hängt von der Rute ab; weite Würfe werden damit schwerer.",
        "Medium-fast action: start with the rod's own size. One size up can work for short casts, depending on the rod; long casts get harder."), ["orvisOver"]);
      else if (ov === 0) add(T(`${c.act ? "Mittlere" : "Langsame"} Aktion: Bleib bei der Klasse der Rute. Mit einer schwereren Schnur wirkt sie schwerfällig und träge.`,
        `${ACT[c.act]} action: stay with the rod's own size. A heavier line makes it feel heavy and sluggish.`), ["feather", "guidesly"]);
      if (c.type === "euro") add(T("#4 hilft bei größeren Fliegen und Wind, #2 bringt mehr Gefühl, #3 gilt als am vielseitigsten.", "#4 helps with bigger flies and wind, #2 gives more feel, #3 counts as the most versatile."), ["bearsden", "tridentEuro"]);
    } else {
      add(c.type === "switch"
        ? T(`#${c.w} Switch / Trout Spey: Startwert ${gr.lo}–${gr.hi} grain (etwa ${g(gr.lo)}–${g(gr.hi)} g) für den Kopf.`, `#${c.w} switch / trout spey: starting point ${gr.lo}–${gr.hi} grains for the head.`)
        : T(`#${c.w} Spey-Rute um ${ft(c.len)}: Skagit-Kopf ${gr.lo}–${gr.hi} grain (etwa ${g(gr.lo)}–${g(gr.hi)} g).`, `#${c.w} Spey rod around ${ft(c.len)}: Skagit head ${gr.lo}–${gr.hi} grains.`), [c.type === "switch" ? "rioSw" : "echo"]);
      add(T("Zweihandschnüre werden nach grain verkauft, die Klasse auf der Rute ist nur ein grober Hinweis. Für das Überkopfwerfen mit der Zweihandrute etwa 60 grain leichter wählen.",
        "Two-hand lines are sold by grain weight; the class on the rod is only a rough guide. For overhead casting with a two-hander go about 60 grains lighter."), ["ginkSw", "echo"]);
      if (c.line === "scandi") {
        add(T(`Scandi-Köpfe liegen meist am unteren Ende des Fensters, einzelne Hersteller weichen ab. Kopf mit Spitze höchstens etwa dreimal die Rutenlänge, hier also bis rund ${m(c.len * 3)} m. Typisch sind 9 bis 12 m.`,
          `Scandi heads usually sit at the low end of the window, though some makers differ. Head plus tip at most about three times the rod length, here up to about ${Math.round(c.len * 3)} ft. Typical: 30 to 40 ft.`), ["echo", "tridentSS", "rioSp", "rioSw", "deneki"]);
        add(T(`Platz hinter dir: etwa ein Fünftel der Kopflänge, hier gut ${m(c.len * 3 / 5)} m.`, `Room behind you: about a fifth of the head length, here roughly ${Math.round(c.len * 3 / 5)} ft.`), ["rioSp"]);
      } else {
        const head = c.len <= 12.5 ? [18, 20.5] : [22, 26];
        add(T(`Skagit-Kopf für diese Länge: etwa ${m(head[0])}–${m(head[1])} m. Die Sinkspitze sollte nicht länger sein als die Rute, hier also höchstens ${m(c.len)} m.`,
          `Skagit head for this length: about ${head[0]}–${head[1]} ft. The sink tip should be no longer than the rod, here at most ${ft(c.len)}.`), ["hatch", "rioTips"]);
        add(T(`Platz hinter dir: etwa ein Fünftel der Kopflänge, hier gut ${m((head[0] + head[1]) / 10)} m.`, `Room behind you: about a fifth of the head length, here roughly ${Math.round((head[0] + head[1]) / 10)} ft.`), ["rioSp"]);
      }
      if (c.type === "switch") add(T("Einhandschnur auf der Zweihandrute: etwa drei Klassen höher wählen.", "Single-hand line on a two-hander: step up about three sizes."), ["rioSw"]);
    }
    return {out, src};
  }
  function lengthFacts(c) {
    const L = c.len;
    if (c.type === "single") {
      if (L < 8) return [T("Kurz: leicht, handlich unter Bäumen und am kleinen Bach, genauer auf engem Raum.", "Short: light, handy under trees and on small streams, more accurate in tight spaces."), ["mcLen", "orvisLen", "orvisRods"]];
      if (L <= 9) return [T("8'6\" bis 9' gelten als die vielseitigsten Längen, 9' als die Allround-Länge schlechthin.", "8'6\" to 9' count as the most versatile lengths, 9' as the all-round length."), ["orvisSel", "orvisRods"]];
      return [T("Lang: hält mehr Schnur vom Wasser, mendet besser, bringt mehr Kraft gegen Gegenwind und lädt mehr Schnur. Auf Dauer ermüdet sie aber mehr.", "Long: keeps more line off the water, mends better, punches harder into a headwind and loads more line. It tires you more over a long day, though."), ["mcLen", "swSport", "orvisLen"]];
    }
    if (c.type === "euro") return [L <= 10.5 ? T("10' bis 10'6\" gilt als guter Mittelweg für Euro-Ruten.", "10' to 10'6\" counts as the sweet spot for Euro rods.") : T("11' reicht weiter, ist auf engem Raum aber unhandlicher.", "11' reaches further but is less handy in tight quarters."), ["bearsden", "tridentEuro"]];
    if (c.type === "switch") return [T("Switch-Ruten liegen meist zwischen 10'6\" und 12'6\", Trout-Spey-Ruten sind sehr leichte Switch-Ruten unter 12'. Die Länge hilft beim Menden und beim Führen der Fliege an einer Strömungskante. Kurze Ruten brauchen kürzere Köpfe, weil ihnen der Hub fehlt.",
      "Switch rods mostly run from 10'6\" to 12'6\", trout spey rods are very light switch rods under 12'. The length helps with mending and steering the fly along a seam. Short rods need shorter heads because they lack lift."), ["jans", "rioSw", "rioSp", "mcLen"]];
    return [T("Spey-Ruten beginnen bei etwa 12'6\" und sind meist 12 bis 15 Fuß lang. Zweihänder werfen auch überkopf weiter als Einhandruten, wegen des längeren Hebels.", "Spey rods start at about 12'6\" and mostly run 12 to 15 ft. Two-handers also cast farther overhead than single-handers thanks to the longer lever."), ["jans", "ginkSw", "mcLen", "rioSw"]];
  }
  const ACTF = [
    [T("Langsam: lädt schon mit wenig Schnur draußen, legt Trockenfliegen auf kurze Distanz sanft ab und gibt viel Rückmeldung. Auf Weite und im Wind tut sie sich schwer.", "Slow: loads with little line out, lays dry flies down softly at short range and gives lots of feedback. It struggles at distance and in wind."), ["orvisAct", "orvisSel", "trident", "orvisUK", "gink"]],
    [T("Mittel: der beste Kompromiss für viele Einsätze. Trockenfliege und Nymphe gehen gut, und du spürst, wann die Rute geladen ist. Bei großen Fliegen und im Wind wirkt sie schwach, extreme Weiten schafft sie nicht.", "Medium: the best compromise for many uses. Dry flies and nymphs both work, and you feel when the rod is loaded. With big flies and in wind it feels underpowered, and extreme distance is out of reach."), ["orvisAct", "orvisUK", "gink", "redington"]],
    [T("Mittel-schnell: genug Reserve für Wind und Streamer, aber noch gutmütig im Timing. Manche empfehlen sie Anfängern als Start, andere raten zu mittel.", "Medium-fast: enough reserve for wind and streamers, yet still forgiving in timing. Some recommend it as a first rod, others advise medium."), ["trident", "gink", "orvisUK"]],
    [T("Schnell: hohe Schnurgeschwindigkeit, enge Schlaufen, große Weiten, schwere Fliegen und Sinkschnüre, gut gegen Wind und im Salzwasser. Sie verlangt genaues Timing, verzeiht Fehler kaum, gibt weniger Gefühl und schützt feine Vorfächer am wenigsten.", "Fast: high line speed, tight loops, long casts, heavy flies and sinking lines, good in wind and saltwater. It demands precise timing, hardly absorbs mistakes, gives less feel and protects fine tippets least."), ["orvisAct", "redington", "trident", "orvisUK", "gink"]]
  ];
  function headFacts(c) {
    return c.line === "skagit"
      ? [T("Skagit: kurzer, schwerer Kopf (etwa 5,5 bis 7,5 m), gebaut für schwere Streamer und Sinkspitzen. Er lädt die Rute auch mit wenig Platz hinter dir, kommt besser durch Wind, packt schnelle Strömung und gilt als einsteigerfreundlich. Dafür landet er eher plump. Er passt zu Würfen mit liegendem Anker wie Snap-T, Circle-C, Double Spey und Perry Poke.",
        "Skagit: short, heavy head (about 18 to 25 ft), built for heavy streamers and sink tips. It loads the rod with little room behind you, gets through wind better, handles fast current and counts as beginner-friendly. In return it lands rather clumsily. It suits sustained-anchor casts such as the Snap-T, Circle-C, Double Spey and Perry Poke."), ["deneki", "rioSp", "rioSw", "flyfield", "ffScandi"]]
      : [T("Scandi: längerer, schlanker Kopf (etwa 9 bis 12 m) für normale Fliegen, mit enger Schlaufe und weicher Präsentation, auch auf große Distanz. Schwere Fliegen und schnell sinkende Spitzen wirft er schlecht, dafür nimmst du sinkende Polyleader. Er ist windanfälliger als Skagit, braucht auf längeren Ruten am wenigsten Mühe und passt zu Würfen mit kurzem Anker wie Single Spey und Snake Roll.",
        "Scandi: longer, slimmer head (about 30 to 40 ft) for normal flies, with tight loops and a soft presentation, even at long range. It casts heavy flies and fast-sinking tips poorly; use sinking polyleaders instead. It is more affected by wind than Skagit, works best on longer rods and suits touch-and-go casts such as the Single Spey and Snake Roll."), ["deneki", "rioSp", "rioSw", "flyfield", "deneki2", "ffScandi"]];
  }

  /* ---------- Seite ---------- */
  /* drei Teile statt einer langen Seite: Rute, Schnur, Vergleich; die Einstellungen der Rute gelten für alle drei */
  const PARTS3 = [["rod", T("Rute", "Rod")], ["line", T("Schnur", "Line")], ["cmp", T("Vergleich", "Compare")]];
  /* Farbe je Aktion für das Bild der Biegung */
  const ACOL = ["#2A8F68", "#1172A6", "#C9701E", "#A8327D"];
  const BEND = [T("Langsam: biegt sich tief, oft bis in den Griff.", "Slow: bends deep, often right into the handle."), T("Mittel: biegt sich in der oberen Hälfte.", "Medium: bends in the top half."),
    T("Mittel-schnell: liegt zwischen mittel und schnell.", "Medium-fast: sits between medium and fast."), T("Schnell: biegt sich vor allem im oberen Drittel, der Rest bleibt fast gerade.", "Fast: bends mainly in the top third, the rest stays almost straight.")];
  host.innerHTML = `<div class="page-head"><h2>${h(T("Ruten-Konfigurator", "Rod configurator"))}</h2><p>${h(T("Rute zusammenstellen, passende Schnur finden und zwei Ruten vergleichen.", "Put a rod together, find the matching line and compare two rods."))}</p></div>
    <div class="seg rp-seg" role="group" aria-label="${h(T("Teil der Seite", "Part of the page"))}">${PARTS3.map(([k, t], i) => `<button type="button" data-rp="${k}" class="${i ? "" : "on"}" aria-pressed="${!i}">${h(t)}</button>`).join("")}</div>
    <div class="rod" data-part="rod">
      <div class="rod-ctl" id="rodCtl"></div>
      <div class="rod-out">
        <div class="rp" data-p="rod">
          <section class="rod-3d"><h3>${h(T("So biegt sie sich unter Last", "How it bends under load"))}</h3>
            <div id="rsA"><div class="r3-stage" id="r3Stage" tabindex="0" role="img"><p class="rd-hint">${h(T("3D wird geladen …", "Loading 3D …"))}</p></div></div>
            <label class="rb-load" for="rbLoad"><span>${h(T("Last", "Load"))}</span><input type="range" id="rbLoad" min="0" max="100" step="1" value="60"><b id="rbTxt"></b></label>
            <div class="rb-act" id="rbAct" role="group" aria-label="${h(T("Aktion", "Action"))}"></div>
            <p class="r3-t" id="rbZone" aria-live="polite"></p>
            <p class="rd-note">${h(T("Deine Rute ist dick gezeichnet, die anderen Aktionen tragen dieselbe Last. Die Kurven sind schematisch gerechnet, keine Messung einer bestimmten Rute. Ziehen dreht die Ansicht.", "Your rod is drawn thick, the other actions carry the same load. The curves are calculated schematically, not measured on a particular rod. Drag to turn the view."))}</p></section>
          <section class="rod-sec rp-card"><h3>${h(T("Wofür sie gebaut ist", "What it is built for"))}</h3><div id="rtUse"></div></section>
        </div>
        <div class="rp" data-p="line" hidden>
          <section class="rod-sec rp-card"><h3 id="rtLineH"></h3><div id="rtLine"></div></section>
          <h3 class="rp-h">${h(T("Schnur-Ratgeber", "Line advisor"))}</h3><div class="lg-wrap" id="lineGuide"></div>
        </div>
        <div class="rp" data-p="cmp" hidden>
          <section class="rod-chart"><h3>${h(T("Stärken im Vergleich", "Strengths compared"))}</h3><div class="rc-with" id="rcWith"></div><div class="rd-legend" id="rdLeg"></div><div id="rdSvg"></div><div id="rdInfo" aria-live="polite"></div>
            <details class="rc-tab"><summary>${h(T("Werte als Tabelle", "Values as a table"))}</summary><div id="rdTab"></div></details></section>
          <section class="rod-3d"><h3>${h(T("Länge im Vergleich", "Length compared"))}</h3><div class="rd-legend" id="r3Leg"></div><div id="rsB"></div><p class="r3-t" id="r3Txt"></p>
            <p class="rd-note">${h(T("Ziehen dreht die Ansicht. Längen sind maßstäblich; Griff, Rolle, Ringe und Dicke sind schematisch.", "Drag to turn the view. Lengths are to scale; handle, reel, guides and thickness are schematic."))}</p></section>
        </div>
      </div>
    </div>`;
  let part = "rod", load = 60, rafL = 0;
  /* Teil wechseln; das 3D-Bild gibt es nur einmal, es zieht mit */
  function rodPart(p) {
    if (!PARTS3.some(x => x[0] === p) || p === part) return; part = p; host.querySelector(".rod").dataset.part = p;
    host.querySelectorAll("[data-rp]").forEach(b => { const on = b.dataset.rp === p; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    host.querySelectorAll(".rp").forEach(x => { x.hidden = x.dataset.p !== p; });
    if (p !== "line") $(p === "rod" ? "#rsA" : "#rsB").append($("#r3Stage")); draw3d();
  }
  window.rodPart = rodPart;
  const cards = PRESETS.map((p, i) => [String(i), p[0], p[1]]);

  const isPre = p => ["type", "len", "w", "act"].every(k => A[k] === p[k]) && (!p.line || A.line === p.line), prePick = () => { const s = $("#rcPre"); if (s) s.value = PRESETS.findIndex(p => isPre(p[1])) + 1 ? String(PRESETS.findIndex(p => isPre(p[1]))) : ""; };
  function drawCtl() {
    const ty = TYPES[A.type];
    const seg = (name, opts, cur) => `<div class="seg rod-seg" role="group" aria-label="${h(name)}">${opts.map(([v, t]) => `<button type="button" data-set="${name}" data-v="${v}" class="${String(v) === String(cur) ? "on" : ""}" aria-pressed="${String(v) === String(cur)}">${h(t)}</button>`).join("")}</div>`;
    $("#rodCtl").innerHTML = `
      <label class="rod-l" for="rcPre">${h(T("Typische Ruten", "Typical rods"))}</label><select class="dd" id="rcPre"><option value="">${h(T("Eigene Einstellung", "Own setup"))}</option>${PRESETS.map((p, i) => `<option value="${i}"${isPre(p[1]) ? " selected" : ""}>${h(p[0])}</option>`).join("")}</select>
      <p class="rod-l">${h(T("Rutentyp", "Rod type"))}</p>${seg("type", Object.keys(TYPES).map(k => [k, TYPES[k].t]), A.type)}
      <label class="rod-l" for="rcLen">${h(T("Länge", "Length"))} <b>${ft(A.len)}</b> <span>(${m(A.len)} m)</span></label>
      <input type="range" id="rcLen" min="${ty.len[0]}" max="${ty.len[1]}" step="0.5" value="${A.len}">
      <label class="rod-l" for="rcW">${h(T("Schnurklasse", "Line weight"))} <b>#${A.w}</b></label>
      <input type="range" id="rcW" min="${ty.w[0]}" max="${ty.w[1]}" step="1" value="${A.w}">
      <p class="rod-l">${h(T("Aktion", "Action"))}</p>${seg("act", ACT.map((t, i) => [i, t]), A.act)}${overTxt(A) ? `<p class="rod-over o${overOf(A)}">${h(overTxt(A))}</p>` : ""}
      ${ty.two ? `<p class="rod-l">${h(T("Schusskopf", "Shooting head"))}</p>${seg("line", [["skagit", "Skagit"], ["scandi", "Scandi"]], A.line)}` : ""}
      <p class="rod-wline" id="rodWline" aria-live="polite"></p>`;
  }
  /* Mit welcher Rute verglichen wird: Allrounder, eine typische Rute oder die eigene, die man sich gemerkt hat */
  function drawWith() {
    const same = p => B && ["type", "len", "w", "act"].every(k => B[k] === p[k]) && (!p.line || B.line === p.line), i = cards.findIndex(c => same(c[2]));
    const html = `<label for="rcB">${h(T("Vergleichen mit", "Compare with"))}</label><select class="dd" id="rcB"><option value="">${h(T("Allrounder 9' #5 (gestrichelt)", "All-rounder 9' #5 (dashed)"))}</option>${cards.filter(c => c[2].type !== REF.type || c[2].len !== REF.len || c[2].w !== REF.w).map(c => `<option value="${c[0]}"${cards[i] === c ? " selected" : ""}>${h(c[1])}</option>`).join("")}${B && i < 0 ? `<option value="own" selected>${h(T("Gemerkt: ", "Kept: ") + label(B))}</option>` : ""}</select>
      <button type="button" class="chip-btn" data-cmp="on">${h(T("Meine Rute merken", "Keep my rod"))}</button>`;
    const el = $("#rcWith"); if (el._h !== html) el.innerHTML = el._h = html;
  }
  const loadTxt = v => v < 4 ? T("keine", "none") : v < 35 ? T("leicht", "light") : v < 70 ? T("mittel", "medium") : T("stark", "strong");
  function drawBend() {
    const html = ACT.map((t, i) => `<button type="button" data-set="act" data-v="${i}" class="${i === A.act ? "on" : ""}" aria-pressed="${i === A.act}"><i style="background:${ACOL[i]}"></i>${h(t)}</button>`).join(""), el = $("#rbAct");
    if (el._h !== html) { const f = el.contains(document.activeElement); el.innerHTML = el._h = html; if (f) el.querySelector(".on").focus({preventScroll: true}); }
    $("#rbTxt").textContent = loadTxt(load); if ($("#rbZone").textContent !== BEND[A.act]) $("#rbZone").textContent = BEND[A.act];
  }
  /* ---------- 3D (rod3d.js, lädt erst, wenn der Kasten ins Bild kommt): Biegung unter Last, sonst Rute neben einer 1,80 m großen Person ---------- */
  const MAN = 1.8;
  const inch = d => { const n = Math.round(Math.abs(d) * 12), f = Math.floor(n / 12); return (f ? `${f}'` : "") + (n % 12 || !f ? `${n % 12}"` : ""); };
  const gap = d => DE ? (Math.abs(d) * 0.3048 < 1 ? `${Math.round(Math.abs(d) * 30.48)} cm` : `${m(Math.abs(d))} m`) : inch(d);
  function draw3d(live) {
    drawBend();
    /* zum Vergleich: die gemerkte Rute, sonst der Allrounder (nicht, wenn er gleich lang ist) */
    const C = B || (A.len !== REF.len ? REF : null), one = (c, hex, ghost) => ({len: c.len, two: TYPES[c.type].two, hex, ghost, label: `<b>${ft(c.len)}</b><span>${m(c.len)} m</span>`});
    const x = A.len * 0.3048 / MAN, d = A.len - MAN / 0.3048;
    $("#r3Leg").innerHTML = `<span><i style="background:${COL.a}"></i>${h(T("Deine Rute", "Your rod"))}: ${h(TYPES[A.type].t)} ${ft(A.len)}</span>` + (C ? `<span><i style="background:${B ? COL.b : COL.ref}"></i>${h(B ? T("Vergleich", "Comparison") : T("Allrounder", "All-rounder"))}: ${B ? h(TYPES[C.type].t) + " " : ""}${ft(C.len)}</span>` : "");
    const s = (Math.abs(d) < 0.25 ? T(`Deine Rute ist mit ${m(A.len)} m etwa so lang, wie die Person groß ist (1,80 m).`, `At ${ft(A.len)} (${m(A.len)} m) your rod is about as long as the person is tall (5'11", 1.80 m).`)
      : T(`Deine Rute ist ${m(A.len)} m lang: ${nf(x)}-mal so lang, wie die Person groß ist (1,80 m), also ${gap(d)} länger.`, `Your rod is ${ft(A.len)} (${m(A.len)} m) long: ${nf(x)} times the height of the person (5'11", 1.80 m), or ${gap(d)} longer.`))
      + (C && C.len !== A.len ? " " + T(`Gegenüber ${B ? "der Vergleichsrute" : "dem Allrounder 9'"} ist sie ${gap(A.len - C.len)} ${A.len > C.len ? "länger" : "kürzer"}.`, `Against the ${B ? "comparison rod" : "9' all-rounder"} it is ${gap(A.len - C.len)} ${A.len > C.len ? "longer" : "shorter"}.`) : "");
    if ($("#r3Txt").textContent !== s) $("#r3Txt").textContent = s;
    $("#r3Stage").setAttribute("aria-label", T("3D-Zeichnung: ", "3D drawing: ") + (part === "rod" ? BEND[A.act] : s));
    if (r3 !== "on" || part === "line") return;
    if (part === "rod") { ROD3D.update({view: "load", a: one(A, ACOL[A.act]), act: A.act, load: load / 100, cols: ACOL, frame: TYPES[A.type].len[1], live}); return; }
    ROD3D.update({view: "side", a: one(A, COL.a), b: C && one(C, B ? COL.b : COL.ref, !B), frame: Math.max(TYPES[A.type].len[1], C ? C.len : 0), man: DE ? "1,80 m" : "5'11\"<br>1.80 m",
      step: DE ? {m: 1, t: i => `${i} m`} : {m: 0.9144, t: i => `${i * 3} ft`}});
  }
  function load3d() {
    if (r3) return; r3 = "wait";
    loadThree(RV).then(() => window.PERSON ? 0 : loadScript("person3d.js?v=" + RV)).then(() => window.ROD3D ? 0 : loadScript("rod3d.js?v=" + RV)).then(() => { ROD3D.mount($("#r3Stage")); r3 = "on"; draw3d(); })
      .catch(err => { console.error("3D-Ansicht der Rute fehlgeschlagen", err); r3 = "off"; $("#r3Stage").innerHTML = `<p class="rd-hint">${h(T("Die 3D-Ansicht läuft auf diesem Gerät nicht. Das Wichtigste steht darunter.", "The 3D view does not run on this device. The key facts are below."))}</p>`; });
  }
  function drawOut() {
    draw3d(); drawWith();
    const SA = score(A), SB = B && score(B), SR = score(REF);
    $("#rdLeg").innerHTML = `<span><i style="background:${COL.a}"></i>${h(T("Deine Rute", "Your rod"))}: ${h(label(A))}</span>` +
      (SB ? `<span><i style="background:${COL.b}"></i>${h(T("Vergleich", "Comparison"))}: ${h(label(B))}</span>` : `<span><i class="dash" style="border-color:${COL.ref}"></i>${h(T("Allrounder 9' #5 mittel-schnell", "All-rounder 9' #5 medium-fast"))}</span>`);
    $("#rdSvg").innerHTML = radar(SA, SB, SR);
    $("#rdInfo").innerHTML = axisInfo(SA, SB, SR);
    $("#rdTab").innerHTML = stats(SA, SB, SR) + `<p class="rd-note">${h(T("Die Werte sind eine eigene Einschätzung aus den Faustregeln der Quellen, keine Messwerte. Niemand misst Ruten auf einer Skala von 1 bis 10, und Hersteller benennen Aktionen uneinheitlich.", "The values are our own estimate from the sources’ rules of thumb, not measurements. Nobody rates rods on a 1-to-10 scale, and makers label actions inconsistently."))}</p>`;
    /* Texte */
    const pu = purpose(A), lf = lineFacts(A), [lt, lk] = lengthFacts(A), [at, ak] = ACTF[A.act];
    const two = TYPES[A.type].two, castLink = A.type === "single" ? "overhead" : two ? "spey" : "";
    /* Einsatz, Aktion und Länge als eine Tabelle */
    $("#rtUse").innerHTML = `<table class="rod-kv"><tbody>
        <tr><th scope="row">${h(T("Einsatz", "Use"))}</th><td><ul>${pu.out.map(s => `<li>${h(s)}</li>`).join("")}</ul></td></tr>
        <tr><th scope="row">${h(T("Aktion", "Action"))} <span>${h(ACT[A.act])}</span></th><td>${h(at.replace(/^[^:]{2,20}:\s*/, "").replace(/^./, c => c.toUpperCase()))}</td></tr>
        <tr><th scope="row">${h(T("Länge", "Length"))} <span>${ft(A.len)}</span></th><td>${h(lt)}</td></tr></tbody></table>
      <p class="rd-note">${h(T("Aktion ist nicht genormt: Was ein Hersteller schnell nennt, heißt beim anderen mittel-schnell.", "Action is not standardised: what one maker calls fast, another calls medium-fast."))}</p>
      ${castLink ? `<button type="button" class="linkbtn" data-go="${castLink}">${h(castLink === "spey" ? T("Spey-Würfe ansehen →", "See Spey casts →") : T("Einhandwürfe ansehen →", "See single-hand casts →"))}</button>` : ""}${srcs(pu.src.concat(ak, lk, ["trident"]))}`;
    /* die wichtigste Angabe steht da, der Rest in der Klappe; sie bleibt offen, wenn man an der Rute dreht */
    const more = $("#rtLine details"), op = !!(more && more.open); $("#rtLineH").textContent = T("Schnur für deine Rute: ", "Line for your rod: ") + label(A);
    $("#rtLine").innerHTML = `<p>${h(lf.out[0])}</p><details${op ? " open" : ""}><summary>${h(T("Worauf du achten solltest", "What to watch for"))}</summary><ul>${lf.out.slice(1).map(s => `<li>${h(s)}</li>`).join("")}${two ? `<li>${h(headFacts(A)[0])}</li>` : ""}</ul></details>${srcs(lf.src.concat(two ? headFacts(A)[1] : []))}`;
  }
  /* Der Schnur-Ratgeber (lineguide.js) hört mit: Rutentyp, Klasse, Aktion, Kopf und das grain-Fenster */
  /* Fenster der nächsten Klasse: so viel Reserve hat man, wenn man für große Fliegen eine Klasse schwerer wählt */
  const upGr = c => { try { return grains({...c, w: c.w + 1}); } catch (e) { return null; } };
  /* Über der höchsten Klasse gibt es kein Fenster mehr: Obergrenze aus dem Abstand der Klassen darunter geschätzt (der kleinere der letzten beiden Schritte) */
  const upEst = c => { if (upGr(c)) return null; const hi = n => grains({...c, w: n}).hi, w = c.w; try { return {hi: hi(w) + Math.min(hi(w) - hi(w - 1), hi(w - 1) - hi(w - 2))}; } catch (e) { return null; } };
  const now = () => ({...A, gr: grains(A), up: upGr(A), upEst: upEst(A), two: TYPES[A.type].two, over: overOf(A), name: label(A)});
  const tell = () => host.dispatchEvent(new CustomEvent("rod-change", {detail: now()}));
  function draw() { drawCtl(); drawOut(); tell(); }

  host.addEventListener("click", e => {
    const rp = e.target.closest("[data-rp]"); if (rp) { rodPart(rp.dataset.rp); return; }
    const s = e.target.closest("[data-set]"), c = e.target.closest("[data-cmp]"), ax = e.target.closest("[data-ax]"), go = e.target.closest("#rtUse [data-go]");
    if (go) { showTab(go.dataset.go); scrollTo(0, 0); return; }
    if (s) {
      const k = s.dataset.set, v = s.dataset.v;
      if (k === "type") { if (v !== A.type) { const ty = TYPES[v]; A.type = v; A.len = ty.len[2]; A.w = ty.w[2]; } }
      else if (k === "act") A.act = +v; else A.line = v;
      draw(); return;
    }
    if (c) { B = {...A}; draw(); return; }
    if (ax) { const i = +ax.dataset.ax; focus = focus === i ? null : i; drawOut(); const el = $(`#rdSvg [data-ax="${i}"]`); if (el && document.activeElement && document.activeElement.closest("#rdSvg")) el.focus(); }
  });
  $("#r3Stage").addEventListener("keydown", e => { const k = {ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1]}[e.key]; if (k && r3 === "on") { e.preventDefault(); ROD3D.turn(...k); } });
  host.addEventListener("keydown", e => { const ax = e.target.closest("[data-ax]"); if (ax && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ax.click(); } });
  host.addEventListener("pointerover", e => { const ax = e.target.closest("#rdSvg [data-ax]"); if (ax && e.pointerType === "mouse" && focus !== +ax.dataset.ax) { focus = +ax.dataset.ax; drawOut(); } });
  host.addEventListener("input", e => {
    if (e.target.id === "rbLoad") { load = +e.target.value; cancelAnimationFrame(rafL); rafL = requestAnimationFrame(() => draw3d(true)); return; } /* höchstens einmal je Bild rechnen */
    if (e.target.id === "rcLen") { A.len = +e.target.value; $('label[for="rcLen"]').innerHTML = `${h(T("Länge", "Length"))} <b>${ft(A.len)}</b> <span>(${m(A.len)} m)</span>`; drawOut(); tell(); prePick(); }
    if (e.target.id === "rcW") { A.w = +e.target.value; $('label[for="rcW"]').innerHTML = `${h(T("Schnurklasse", "Line weight"))} <b>#${A.w}</b>`; const o = $("#rodCtl .rod-over"); if (o) o.textContent = overTxt(A); drawOut(); tell(); prePick(); }
  });
  host.addEventListener("change", e => { if (e.target.id === "rcB") { const v = e.target.value; if (v !== "own") { B = v === "" ? null : {line: "skagit", ...cards[+v][2]}; draw(); const s = $("#rcB"); if (s) s.focus({preventScroll: true}); } return; } if (e.target.id !== "rcPre") return; const p = PRESETS[e.target.value]; if (e.target.value !== "" && p) { A = {line: "skagit", ...p[1]}; draw(); } $("#rcPre").focus({preventScroll: true}); });
  window.rodNow = now;
  /* Für die Schnur-Prüfung: Fenster und Bereiche je Rutentyp */
  window.rodGrains = grains; window.rodTypes = TYPES;
  /* Für den Schnur-Ratgeber: Rute auf einen passenden Typ stellen, wenn eine Schnur aus der Suche nicht zur Rute passt */
  /* Nur Werte, die der Konfigurator kennt: Typ, Länge und Klasse in den Bereich des Typs (sonst gibt es kein grain-Fenster) */
  window.rodSet = c => {
    const n = {...A, ...c}; if (!TYPES[n.type]) n.type = A.type;
    const ty = TYPES[n.type], cl = (v, r, d) => isFinite(v) ? Math.min(r[1], Math.max(r[0], v)) : d;
    n.w = Math.round(cl(+n.w, ty.w, ty.w[2])); n.len = cl(+n.len, ty.len, ty.len[2]); n.act = Math.round(cl(+n.act, [0, 3], 2));
    if (n.line !== "skagit" && n.line !== "scandi") n.line = "skagit";
    A = n; draw();
  };
  draw();
  if (typeof IntersectionObserver === "undefined") load3d();
  else { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); load3d(); } }, {rootMargin: "300px"}); io.observe($("#r3Stage")); }
  window.rodMenu = sideMenu({name: T("Rute einstellen", "Set up rod"), panel: $("#rodCtl"), tags: () => [now().name]});
})();
