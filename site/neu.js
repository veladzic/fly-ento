"use strict";
/* Muster-Atlas, Probe & Wasserqualität, Beute der Fische, Offline-Modus */

/* ============ MUSTER-ATLAS ============ */
const PATTERNS = [
  ["Pheasant Tail", "Nymphe", "Schlanke Eintagsfliegen-Nymphen (Baetis, Sumpfeintagsfliegen)", "#12–18", "ganzjährig, Standardnymphe", ["baetidae", "leptophlebiidae"], "pheasant-tail", "ptn"],
  ["Gold Ribbed Hare’s Ear", "Nymphe", "Kriecher, Klammerer und Köcherfliegenlarven: ein Allrounder", "#10–16", "ganzjährig", ["ephemerellidae", "heptageniidae", "limnephilidae"], "hares-ear"],
  ["Prince Nymph", "Nymphe", "Steinfliegennymphen und Köcherfliegenlarven, auch als Attraktor", "#10–14", "Frühjahr, leicht getrübtes Wasser", ["perlodidae", "limnephilidae"], "", "prince"],
  ["Copper John", "Nymphe", "Eintagsfliegen-Nymphen; Kupferdraht und Kugelkopf, sinkt schnell", "#12–18", "tiefe Pools, schnelle Strömung, Hochwasser", ["baetidae", "heptageniidae"], "", "copperjohn"],
  ["Zebra Midge", "Nymphe", "Zuckmückenlarve und -puppe", "#16–22", "ganzjährig, im Winter besonders wichtig", ["midge_larva", "midge_pupa"], "zebra-midge", "zebra"],
  ["Perdigon", "Nymphe", "Schlanke Nymphen, Zuckmückenlarven; sehr schlank und schwer, sinkt schnell", "#12–18", "Euronymphing, Strömung", ["baetidae", "midge_larva"], "", "perdigon"],
  ["Frenchie", "Nymphe", "Eintagsfliegen-Nymphen, Pheasant-Tail-Variante mit auffälligem Punkt", "#14–18", "Euronymphing, klares Wasser", ["baetidae"], "", "frenchie"],
  ["Czech Nymph", "Nymphe", "Freilebende Köcherfliegenlarven und Flohkrebse; schwer, gerippt", "#8–14", "schnelles Wasser, Tightline", ["rhyacophilidae", "limnephilidae", "gammarus"], "", "czech"],
  ["Flohkrebs (Scud)", "Nymphe", "Gammarus: halbmondförmig, grau-oliv bis orange", "#12–16", "kalkreiche Bäche, Krautbänke, ganzjährig", ["gammarus"], "", "scud"],
  ["Kauffmann’s Stonefly", "Nymphe", "Große Steinfliegen-Nymphe, flach und dunkel", "#6–10", "vor und während des Steinfliegenschlupfs", ["perlidae", "pteronarcyidae"], ""],
  ["Damselfly Nymph", "Nymphe", "Kleinlibellenlarve, schlank mit Schwanzblättchen", "#10–12", "Sommer, Krautbänke, Seen", ["zygoptera"], "", "damsel"],
  ["San Juan Worm", "Nymphe", "Würmer; wirkt besonders nach Regen und bei trübem Wasser", "#10–14", "nach Regen, Hochwasser", ["leech"], "san-juan-worm", "sanjuan"],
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
  ["Muddler Minnow", "Streamer", "Koppe (Groppe) und große Heuschrecke", "#4–10", "Dämmerung, trübes Wasser", ["anisoptera"], "", "muddler"]
];

/* ============ PROBE & WASSERQUALITÄT ============ */
const KICK_STEPS = [
  "Prüfe vorher die Regeln: Das Entnehmen von Tieren aus dem Wasser kann am Gewässer eingeschränkt oder verboten sein (in Schottland z. B. rechtlich beschränkt). Frage den Bewirtschafter.",
  "Wähle eine Stelle mit Kies oder Steinen in Strömung. Stelle dich flussabwärts des Netzes und halte es mit der Öffnung gegen die Strömung auf den Grund.",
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
  ["Mittel (breite Toleranz)", "Schwimmer (Baetidae), Netzbauer (Hydropsychidae), Köcherbauer (Limnephilidae), Flohkrebse"],
  ["Tolerant (belastete oder schlammige Strecken)", "Rote Zuckmückenlarven (Chironomus), Wasserasseln, Egel, Schlammröhrenwürmer"]
];
const SAPRO = [
  ["I", "unbelastet bis sehr gering", "bis 1,5", "Perla marginata (Steinfliege, 1,2); Epeorus assimilis (Eintagsfliege, 1,3)"],
  ["II", "mäßig belastet", "bis 2,3", "Brachycentrus subnubilus (Köcherfliege, 2,0); Gammarus roeseli (Flohkrebs, 2,2)"],
  ["III", "stark verschmutzt", "bis 3,2", "Wasserassel Asellus aquaticus (2,8); Eintags-, Stein- und Köcherfliegen fehlen meist"],
  ["III–IV", "sehr stark verschmutzt", "bis 3,5", "Rote Zuckmückenlarve Chironomus plumosus (3,4)"]
];

/* ============ BEUTE DER FISCHE ============ */
const PREY = [
  {k: "bachforelle", t: "Bachforelle", lead: "Opportunist: frisst, was in der Drift ankommt und mit wenig Aufwand zu fangen ist.",
   stand: "Strömungskanten, hinter Steinen, unter Ufern. Größere Fische stehen mit Deckung im Rücken.",
   food: "In nahrungsreichen Bächen stammt der Hauptteil der Beute aus dem Wasser (in einer Studie an der Donau über 90 %): Eintagsfliegen, Zweiflügler (Zuckmücken und andere), Krebse. In Seen und Stauräumen spielen Fische und Krebse eine größere Rolle. Große Forellen fressen zunehmend Fische, Krebse und große Insekten.",
   season: "Spätsommer: weniger Wasserinsekten, mehr Landinsekten (Ameisen, Käfer, Heuschrecken). Winter: Nymphen und Zuckmücken. Frühjahr und Herbst: Baetis und andere Eintagsfliegen.",
   tips: "Größe und Silhouette zuerst, dann Muster. Prüfe, was treibt, bevor du die Fliege wählst.",
   src: "Quellen: Fischstudien (Donau, Spanien, Michigan), allgemeine Fachliteratur"},
  {k: "regenbogen", t: "Regenbogenforelle", lead: "In Mitteleuropa meist besetzt. Sehr aktiv, nimmt auch auffällige Fliegen.",
   stand: "Schnelleres, freies Wasser, Strömungszungen, Pool-Einläufe.",
   food: "Wie die Bachforelle: Insektenlarven, Zuckmücken, Flohkrebse, Landinsekten, kleine Fische. Besetzte Fische nehmen nach dem Besatz zunächst oft alles Auffällige, später werden sie selektiver.",
   season: "Frühjahr: Nymphen, Streamer; Sommer: Trockenfliegen und Terrestrials; Herbst: Baetis.",
   tips: "Gröberes Tippet und größere Muster sind eher möglich als bei Bachforelle oder Äsche.",
   src: "Quelle: allgemeine Erfahrung; keine gewässerspezifische Studie geprüft"},
  {k: "aesche", t: "Äsche", lead: "Feiner Fresser mit vielen kleinen Aufnahmen, steht oft im offenen Wasser.",
   stand: "Run und Pool, freie Strömung, tiefere Strecken. Steigt zum Futter senkrecht auf.",
   food: "Überwiegend Wasserinsekten. In Untersuchungen wurden aus der Drift vor allem Eintagsfliegen bevorzugt gefressen. Sie nimmt auch Bodentiere (Köcherfliegenlarven, Muscheln, Krebse). Landinsekten spielen bei wilden Äschen eine geringe Rolle. Ein einzelner Fisch ist oft auf nur 2–3 Beutetypen fixiert.",
   season: "Ändert sich mit Saison, Alter und Fluss. Ältere Äschen fressen mehr am Boden.",
   tips: "Auf Eintagsfliegen-Schlupf und -Spinnerfall setzen. Kleine Fliegen, feines Tippet, sauber präsentieren. Wenn sie ablehnt: Größe und Silhouette prüfen.",
   src: "Quelle: Nature Scientific Reports (2019) und weitere Arbeiten zur Äschenernährung"},
  {k: "barbe", t: "Barbe", lead: "Grundfresser mit unterständigem Maul, wühlt im Kies.",
   stand: "Schnelle Kiesbänke und Rinnen, hinter Steinen. Oft in Gruppen.",
   food: "Vorwiegend Bodentiere: kleine Krebse, Insektenlarven, Muscheln, Eintags- und Zuckmückenlarven. Junge Fische fressen viele Zuckmückenlarven und Kieselalgen.",
   season: "Wärmere Monate: aktiv am Grund, bei Hochwasser nahe der Ufer.",
   tips: "Beschwerte Nymphe oder Streamer am Grund. Trockenfliegen spielen selten eine Rolle.",
   src: "Quellen: FishBase, Wikipedia (Barbus barbus), Studien zu Barben"},
  {k: "doebel", t: "Döbel", lead: "Allesfresser mit großem Maul, nimmt auch große Fliegen.",
   stand: "Unter Überhängen und Bäumen, in Pool-Köpfen, im Schatten.",
   food: "Wasser- und Landinsekten, Pflanzenteile, Detritus, Fische und andere Kleintiere. Junge Fische fressen gemischt in flachen Uferzonen, große vor allem Krebse und Kleinfische. Krebse sind eine wichtige Beute.",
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
  const BFLY = {"Gold Ribbed Hare’s Ear": "hares", "Kauffmann’s Stonefly": "kaufmannstone", "Barr’s Emerger": "barrsemerger", "Sparkle Pupa": "caddispupa", "Griffith’s Gnat": "griffith", "CDC Spent Spinner": "cdcspent", "Foam Ant": "foamant", "Dave’s Hopper": "daveshopper", "Hawthorn Fly": "hawthorn"};
  let at = "Alle", aq = "", EXTRA = [], atLim = 24;
  const baseRows = () => PATTERNS.map(p => { const q = p.slice(); q[7] = p[7] || BFLY[p[0]] || ""; return q; });
  const allRows = () => baseRows().concat(EXTRA);
  function buildExtras() {
    if (typeof FB === "undefined") return;
    const used = new Set(baseRows().map(p => p[7]).filter(Boolean));
    EXTRA = FB.FLIES.filter(f => !used.has(f.id)).map(f => { const h = f.slots.find(s => s.type === "hook"); return [f.name, FB.TYPES[f.type] || "", f.tag, h ? "#" + h.size : "", "Schwierigkeit: " + FB.DIFF[f.diff], [], "", f.id]; });
  }
  const typesOf = () => ["Alle", ...Array.from(new Set(allRows().map(p => p[1]).filter(Boolean)))];
  function drawAtlas() {
    buildExtras();
    $("#atTypes").innerHTML = typesOf().map(t => `<button type="button" class="chip-btn ${t === at ? "on" : ""}" data-at="${E(t)}">${E(t)}</button>`).join("");
    const q = fold(aq.trim());
    const list = allRows().filter(p => (at === "Alle" || p[1] === at) && (!q || fold(p.slice(0, 5).join(" ")).includes(q)));
    $("#atCount").textContent = list.length + " Muster · " + list.filter(p => p[7]).length + " davon im Baukasten";
    const shown = list.slice(0, atLim);
    $("#atBody").innerHTML = shown.map(p => `<tr><td data-label="Muster"><b>${E(p[0])}</b>${p[6] ? ` <button type="button" class="pill" data-rec="${p[6]}">Rezept</button>` : ""}${p[7] ? ` <button type="button" class="pill" data-bfly="${p[7]}">Im Baukasten</button>` : ""}</td><td data-label="Typ">${E(p[1])}</td><td data-label="Imitiert">${E(p[2])}${p[5].length ? `<div class="pillrow">${p[5].map(pill).join("")}</div>` : ""}</td><td data-label="Haken">${E(p[3])}</td><td data-label="Einsatz">${E(p[4])}</td></tr>`).join("") || `<tr><td colspan="5">Kein Muster gefunden.</td></tr>`;
    const more = $("#atMore"); more.classList.toggle("hidden", list.length <= atLim); more.textContent = "Weitere " + Math.min(24, list.length - atLim) + " Muster anzeigen (" + (list.length - atLim) + " übrig)";
  }
  window.atlasRefresh = drawAtlas;
  window.atlasRowFor = id => baseRows().find(p => p[7] === id) || null;
  window.atlasFind = name => { aq = name || ""; at = "Alle"; atLim = 24; const i = $("#atQ"); if (i) i.value = aq; drawAtlas(); showTab("atlas"); };
  $("#tab-atlas").innerHTML = `<div class="page-head"><h2>Muster &amp; Rezepte</h2><p>Bewährte Muster mit Typ, Imitation, Hakengröße und Einsatzzeit. Jedes Muster lässt sich im Baukasten nachbauen, bei vielen gibt es ein Binderezept.</p></div>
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
