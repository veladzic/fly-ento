"use strict";
/* Taper der Fliegenschnüre: Zeichnung aus den Abschnitten in line-data.js (l.tp) und kurze Texte, wofür Typ, System und Dichte taugen.
   Gezeichnet wird von hinten (Runningline, links) nach vorn (Spitze, rechts); Längen im Maßstab, Dicke überhöht. Gebraucht von lineguide.js. */
window.TAPER = (() => {
  const h = s => esc(String(s ?? ""));
  const n1 = (x, d = 1) => { const s = String(Math.round(x * 10 ** d) / 10 ** d); return LANG === "de" ? s.replace(".", ",") : s; };
  const len = ft => T(`${n1(ft * 0.3048)} m`, `${n1(ft)} ft`);
  const SEG = {R: T("Runningline", "Running line"), H: T("Handling-Teil", "Handling section"), B: T("Rücktaper", "Rear taper"), K: T("hintere Keule", "rear body"), M: T("Keule", "Belly"),
    Y: T("Keulentaper", "Body taper"), F: T("vordere Keule", "front body"), V: T("Fronttaper", "Front taper"), T: T("Spitze", "Tip"), S: T("Sinkteil", "Sinking section"), L: T("überall gleich dick", "level")};
  const DENS = {F: ["tp-f", T("schwimmt", "floats")], H: ["tp-h", "Hover"], I: ["tp-i", "Intermediate"], S: ["tp-d", T("sinkt", "sinks")]};
  const RUN = c => c === "R" || c === "H";
  const headFt = tp => tp.s.reduce((a, x) => a + (RUN(x[0]) ? 0 : x[1] || 0), 0);

  /* Schnüre ohne Taper-Maße: Schema nach Typ. Länge = Kopflänge des Herstellers, der Verlauf ist nur der übliche des Typs */
  const SHAPE = {WF: [["B", .15, .25, 1], ["M", .65, 1, 1], ["V", .2, 1, .2]], DT: [["V", .08, .2, 1], ["M", .84, 1, 1], ["V", .08, 1, .2]], TT: [["V", 1, 1, .15]], SC: [["B", .08, .2, 1], ["M", .4, 1, .85], ["V", .52, .85, .2]],
    SK: [["B", .08, .4, 1], ["M", .67, 1, .9], ["V", .25, .9, .4]], SP: [["B", .1, .3, 1], ["M", .3, 1, 1], ["V", .6, 1, .2]], ST: [["B", .08, .3, 1], ["M", .72, 1, 1], ["V", .2, 1, .3]], L: [["L", 1, 1, 1]], EU: [["L", 1, 1, 1]]};
  function schema(l) {
    const k = l.ty.includes("TT") ? "TT" : l.ty.includes("SK") && !l.head ? "SK" : l.ty[0], r = String(l.head || "").match(/\d+(?:[.,]\d+)?/g), ft = r ? r.map(x => +x.replace(",", ".")).reduce((a, b) => a + b, 0) / r.length : null, L = ft || (k === "DT" ? 90 : 30);
    const s = (SHAPE[k] || SHAPE.WF).map(([c, f, a, b]) => [c, f * L, a, b]); if (!l.sy.includes("H") && k !== "DT" && k !== "L") s.unshift(["R", null, .25, .25]);
    return {z: "", s, x: 1, ft};
  }
  const of = l => l.tp && l.tp.length ? l.tp : [schema(l)];
  /* Dichte der Abschnitte: aus der Zeichnung; ohne Angabe wie die ganze Schnur, wenn es nur eine gibt */
  const base = l => l.dz.length === 1 && l.dz[0] === "I" ? "I" : l.dz.length === 1 && l.dz[0] === "FS" ? "S" : "F";
  const anyD = tp => tp.s.some(x => x[4]);
  const dOf = (l, tp, x) => x[4] || (anyD(tp) ? "F" : base(l));

  /* Zeichnung: Runningline fest 12 % breit mit Bruchstelle, der Rest im Maßstab. max = gemeinsamer Maßstab in Fuß (Übersicht, Mini) */
  function geo(tp, max) {
    const run = tp.s[0][0] === "R", W0 = run ? 120 : 0, body = tp.s.filter(x => x[0] !== "R"), sum = body.reduce((a, x) => a + (x[1] || 0), 0) || 1;
    const k = (1000 - W0) / Math.max(sum, max || 0); let x = 1000 - sum * k; const out = [];
    if (run) out.push({s: tp.s[0], x0: max ? 0 : 0, x1: x, i: 0});
    tp.s.forEach((s, i) => { if (s[0] === "R") return; const w = (s[1] || 0) * k; out.push({s, x0: x, x1: x + w, i}); x += w; });
    return out;
  }
  const H2 = 22;
  function shapes(l, tp, G) {
    const y = t => Math.max(1.6, t * (H2 - 2));
    /* parallele Schnüre dünner zeichnen: Euro-Schnüre sind sehr dünn */
    const par = l.ty.includes("EU") ? .2 : tp.s.length === 1 ? .5 : 1;
    return G.map(({s, x0, x1}) => { const a = y(s[2] * par), b = y(s[3] * par), f = v => v.toFixed(1);
      return `<path class="${DENS[dOf(l, tp, s)][0]}" d="M${f(x0)} ${f(H2 - a)}L${f(x1 + .6)} ${f(H2 - b)}L${f(x1 + .6)} ${f(H2 + b)}L${f(x0)} ${f(H2 + a)}Z"/>`; }).join("");
  }
  const aria = (l, tp) => T("Taper von hinten nach vorn: ", "Taper from back to front: ") + (tp.x ? T("Schema", "schematic") : tp.s.map(s => SEG[s[0]] + (s[1] ? " " + len(s[1]) : "")).join(", "));
  function mini(l) {
    const tp = of(l)[0], G = geo(tp, 75);
    return `<svg class="tp-mini" viewBox="0 0 1000 ${2 * H2}" preserveAspectRatio="none" aria-hidden="true">${shapes(l, tp, G)}</svg>`;
  }
  function draw(l, tp, o = {}) {
    const G = geo(tp, o.max), num = !tp.x && !o.plain;
    /* Nummern über den Abschnitten; schmale Abschnitte: Nummern auseinanderrücken */
    let c = G.map(g => (g.x0 + g.x1) / 20); const gap = 5.2;
    for (let i = 1; i < c.length; i++) c[i] = Math.max(c[i], c[i - 1] + gap);
    if (c.length && c[c.length - 1] > 98) { c[c.length - 1] = 98; for (let i = c.length - 2; i >= 0; i--) c[i] = Math.min(c[i], c[i + 1] - gap); }
    const cuts = G.slice(1).map(g => `<line class="tp-cut" x1="${g.x0.toFixed(1)}" x2="${g.x0.toFixed(1)}" y1="0" y2="${2 * H2}"/>`).join("");
    const loop = tp.p != null ? G.find(g => g.i === tp.p) : null, headLoop = l.sy.includes("H") ? G[0] : null;
    const ring = g => `<i class="tp-loop" style="left:${(g.x0 / 10).toFixed(1)}%"></i>`;
    return `<div class="tp-g${num ? " num" : ""}">${num ? `<div class="tp-n" aria-hidden="true">${G.map((g, i) => `<i style="left:${c[i].toFixed(1)}%">${i + 1}</i>`).join("")}</div>` : ""}
      <div class="tp-s"><svg viewBox="0 0 1000 ${2 * H2}" preserveAspectRatio="none" role="img" aria-label="${h(aria(l, tp))}">${shapes(l, tp, G)}${tp.x ? "" : cuts}</svg>${G[0].s[0] === "R" ? `<b class="tp-br" style="left:${(o.max ? G[0].x1 / 20 : 6).toFixed(1)}%"></b>` : ""}${loop ? ring(loop) : ""}${headLoop ? ring(headLoop) : ""}</div></div>`;
  }
  /* Legende: Nummer, Abschnitt, Länge, Dichte (nur wenn gemischt) */
  function legend(l, tp) {
    const mix = new Set(tp.s.map(s => dOf(l, tp, s))).size > 1;
    return `<ol class="tp-l">${tp.s.map((s, i) => `<li>${tp.p === i ? `<em>${h(T("Schlaufe, ab hier wechselbar:", "loop, changeable from here:"))}</em> ` : ""}<i>${i + 1}</i>${mix ? `<u class="${DENS[dOf(l, tp, s)][0]}"></u>` : ""}${h(SEG[s[0]])}${s[1] ? ` <b>${h(len(s[1]))}</b>` : ""}${mix && dOf(l, tp, s) !== "F" ? ` <span>${h(DENS[dOf(l, tp, s)][1])}</span>` : ""}</li>`).join("")}</ol>`;
  }

  /* ---------- Texte: Typ, System, Dichte ---------- */
  const INFO = {
    WF: {t: "WF", n: T("Weight Forward: Gewicht vorn", "Weight forward"), d: T("Das Gewicht sitzt vorn im Kopf, dahinter läuft eine dünne Runningline durch die Ringe.", "The weight sits in the head up front, with a thin running line behind it that shoots through the guides."),
      g: T("weite Würfe mit wenigen Leerwürfen, Wind, größere und sperrige Fliegen", "long casts with few false casts, wind, larger and air-resistant flies"), b: T("lange Rollwürfe und Menden weit draußen", "long roll casts and mends far out")},
    DT: {t: "DT", n: T("Double Taper: beide Enden gleich", "Double taper"), d: T("Langer Bauch, vorne und hinten gleich verjüngt. Ist ein Ende abgenutzt, dreht man die Schnur um.", "A long belly with the same taper at both ends. When one end is worn, turn the line around."),
      g: T("Trockenfliege auf kurze Distanz, genaues und leises Ablegen, Rollwürfe, Menden", "dry flies at short range, accurate and quiet presentation, roll casts, mending"), b: T("Weite, Wind, große Fliegen", "distance, wind, big flies")},
    L: {t: "L", n: T("Level: überall gleich dick", "Level"), d: T("Kein Taper, vorne so dick wie hinten. Schwimmt gut und ist billig.", "No taper, the same thickness from end to end. Floats well and is cheap."),
      g: T("Schleppfischen oder als Runningline hinter einem Schusskopf", "trolling, or as a running line behind a shooting head"), b: T("genaues und sanftes Ablegen; lässt sich schwer werfen", "accurate, soft presentation; hard to cast")},
    TT: {t: "TT", n: T("Triangle Taper: ein einziger Keil", "Triangle Taper: one long wedge"), d: T("Der Kopf wird von der Spitze nach hinten stetig dicker, dadurch streckt immer die schwerere Schnur die leichtere.", "The head gets thicker all the way from the tip back, so heavier line always turns over lighter line."),
      g: T("leises Ablegen, Rollwürfe bis etwa 18 m, wenig Platz; kurze Versionen auch für beschwerte und sperrige Fliegen", "quiet presentation, roll casts up to about 60 ft, tight spots; short versions also for weighted and air-resistant flies")},
    SP: {t: "Spey", n: T("Spey und Switch: Würfe vom Wasser", "Spey and switch: casts off the water"), d: T("Schnüre für Roll- und Spey-Würfe, meist mit fester Runningline. Lange Köpfe laufen nach vorn lang und gleichmäßig aus.", "Lines for roll and spey casts, mostly with a fixed running line. Long heads run out in a long, even front taper."),
      g: T("lange Köpfe: weite Würfe, ohne viel einzustrippen, und gute Kontrolle beim Schwingen; kurze Köpfe: wenig Platz", "long heads: long casts without much stripping and good control on the swing; short heads: little room"), b: T("lange Köpfe bei wenig Rückraum, schweren Fliegen und Spitzen oder starkem Wind", "long heads with little back-cast room, heavy flies and tips, or strong wind")},
    SC: {t: "Scandi", n: T("Scandi: kurzer Kopf, langes Fronttaper", "Scandi: short head, long front taper"), d: T("Kurzer Kopf, der nach vorn lang ausläuft und sich leicht vom Wasser heben lässt.", "A short head with a long front taper that lifts off the water easily."),
      g: T("schnelle Flüsse mit wenig Rückraum, kleine bis mittlere Fliegen, Versi- und Polyleader", "fast rivers with little back-cast room, small to medium flies, Versi- and polyleaders"), b: T("sehr große und schwere Fliegen", "very big or heavy flies")},
    SK: {t: "Skagit", n: T("Skagit: kurz, dick, schwer", "Skagit: short, thick, heavy"), d: T("Kurzer, dicker Körper; vorne kommt immer eine Spitze dran, von schwimmend bis sehr schnell sinkend.", "A short, thick body that always takes a tip up front, from floating to very fast sinking."),
      g: T("schwere Sinkspitzen und große Fliegen bei wenig Rückraum", "heavy sink tips and big flies with little back-cast room"), b: T("Weite: Vor jedem Wurf muss Schnur eingestrippt werden", "distance: line has to be stripped in before every cast")},
    EU: {t: "Euro", n: T("Euro-Nymph: dünn und parallel", "Euro nymph: thin and level"), d: T("Sehr dünne Schnur ohne schweren Kopf. Geworfen wird das lange Vorfach mit den beschwerten Nymphen, nicht die Schnur.", "A very thin line without a heavy head. You cast the long leader with weighted nymphs, not the line."),
      g: T("Nymphen am gestreckten Vorfach auf kurze Distanz", "nymphs on a tight leader at short range"), b: T("alles, was die Schnur werfen muss, etwa Trockenfliegen auf Distanz", "anything the line has to cast, such as dry flies at distance")},
    ST: {t: "ST", n: T("Schusskopf", "Shooting head"), d: T("Nur der Kopf, meist um 9 m lang. Hinten kommt eine dünne Runningline an die Schlaufe.", "Only the head, usually about 30 ft long. A thin running line is looped on behind it."),
      g: T("weite Würfe und schnelles Hinausbringen großer Fliegen", "long casts and getting big flies out fast"), b: T("Handhabung: Die Verbindung zur Runningline läuft beim Einholen durch die Ringe", "handling: the join to the running line passes through the guides when you strip in")},
    H: {t: T("Schusskopf", "Shooting head"), n: T("Schusskopf: Kopf ohne Runningline", "Shooting head: head without a running line"), d: T("Der Kopf ist ein eigenes Teil und wird an eine dünne Runningline geschlauft. Einhandköpfe sind meist um 9 m lang, Skagit- und Scandi-Köpfe je nach Rute.", "The head is a separate part, looped to a thin running line. Single-hand heads are usually about 30 ft long; Skagit and Scandi heads depend on the rod."),
      g: T("weite Würfe; Köpfe lassen sich tauschen, ohne die ganze Schnur zu wechseln", "long casts; heads can be swapped without changing the whole line")},
    M: {t: "Multi-Tip", n: T("Multi-Tip: Körper mit Wechselspitze", "Multi-tip: body with interchangeable tips"), d: T("Vorne am Körper sitzt eine Schlaufe für Spitzen verschiedener Länge und Dichte. So wechselst du die Tiefe, ohne die ganze Schnur zu tauschen. Länge und Gewicht der Spitze nach der Empfehlung für den Körper wählen.", "A loop at the front of the body takes tips of different length and density. You change depth without changing the whole line. Pick tip length and weight as recommended for the body."),
      g: T("Lachs, Meerforelle und Trout Spey: Tiefe am Wasser wechseln", "salmon, sea trout and trout spey: change depth on the water")},
    V: {t: "Versi-/Polyleader", n: T("Versi-/Polyleader: beschichtetes Vorfach", "Versi-/polyleader: coated leader"), d: T("Verjüngtes, beschichtetes Vorfach mit Schlaufe, 1,5–3 m lang, von schwimmend bis 6 ips. VersiLeader heißt es bei RIO, sonst Polyleader.", "A tapered, coated leader with a loop, 5–10 ft long, from floating to 6 ips. RIO calls it VersiLeader, others polyleader."),
      g: T("aus einer schwimmenden Schnur eine leichte Sink-Tip-Schnur machen: an Einhandschnüren, Scandi-Köpfen und langen Spey-Schnüren", "turning a floating line into a light sink-tip line: on single-hand lines, Scandi heads and long spey lines"), b: T("Skagit-Köpfe: Der dicke Kopf und das dünne Vorfach passen nicht zusammen, dort gehört eine Sinkspitze hin", "Skagit heads: the thick head and thin leader don't match; they need a sink tip")},
    C: {t: T("Komplette Schnur", "Complete line"), n: T("Komplette Schnur: alles in einem Stück", "Complete line: all in one piece"), d: T("Kopf und Runningline sind fest verbunden.", "Head and running line are permanently joined."), g: T("einfaches Fischen ohne Schlaufe in den Ringen", "simple fishing without a loop in the guides")},
    F: {t: "Floating", n: T("Floating: schwimmt ganz", "Floating: floats throughout"), d: T("Die ganze Schnur schwimmt.", "The whole line floats."), g: T("Trockenfliege und Nymphe; mit beschwerter Fliege auch 0,6–1,2 m tief", "dry flies and nymphs; with a weighted fly also water 2–4 ft deep")},
    I: {t: "Intermediate", n: T("Intermediate: sinkt langsam", "Intermediate: sinks slowly"), d: T("Der ganze Kopf sinkt langsam, meist 1,25–1,75 ips (3–4,5 cm pro Sekunde). Hover ist noch langsamer.", "The whole head sinks slowly, usually 1.25–1.75 ips. Hover is slower still."), g: T("flaches Wasser und See, wenn die Fliege unter der Oberfläche, aber über dem Grund laufen soll", "shallow water and lakes, when the fly should run below the surface but above the bottom")},
    S: {t: "Sink Tip", n: T("Sink Tip: nur vorne sinkend", "Sink Tip: only the front sinks"), d: T("Nur der vordere Teil sinkt, der Rest schwimmt und lässt sich menden. Die Spitze bringt die Fliege schnell unter die Oberfläche.", "Only the front part sinks; the rest floats and can be mended. The tip gets the fly below the surface quickly."), g: T("Streamer und Nassfliegen im Fluss", "streamers and wet flies in rivers"), b: T("tiefe Seen, da ist Full Sink besser; Nymphen, da ist die schwimmende Schnur besser", "deep lakes, where full sink is better; nymphs, where a floating line is better")},
    X: {t: "Full Sink", n: T("Full Sink: der ganze Kopf sinkt (FS)", "Full Sink: the whole head sinks (FS)"), d: T("Der ganze Kopf sinkt, bis etwa 10 ips (25 cm pro Sekunde). Die Runningline kann sinken oder schwimmen.", "The whole head sinks, up to about 10 ips. The running line may sink or float."), g: T("Stillwasser, tiefes Wasser und Fische am Grund", "still water, deep water and fish near the bottom"), b: T("Menden in der Strömung", "mending in current")}
  };

  /* ---------- Was das Taper dieser Schnur tut: aus Kopf-, Front- und Rücktaperlänge, abgeglichen mit den Einsätzen des Herstellers ---------- */
  function notes(l) {
    const tp = of(l)[0], out = []; if (tp.x || !l.ty.includes("WF")) return out;
    const H = headFt(tp), s = tp.s, any = (...u) => u.some(x => l.u.includes(x));
    let fr = 0; for (let i = s.length - 1; i >= 0 && !RUN(s[i][0]) && s[i][3] <= s[i][2] && (s[i][2] > s[i][3] || s[i][0] === "T"); i--) fr += s[i][1] || 0;
    const bk = s.filter(x => x[0] === "B").reduce((a, x) => a + (x[1] || 0), 0);
    if (H >= 45) out.push(T(`Langer Kopf (${len(H)}): mehr Kontrolle, Genauigkeit und Weite.`, `Long head (${len(H)}): more control, accuracy and distance.`));
    else if (H <= 34) out.push(T(`Kurzer Kopf (${len(H)}): schnelle, kurze Würfe mit wenig Schnur draußen.`, `Short head (${len(H)}): quick, short casts with little line out.`));
    else out.push(T(`Mittellanger Kopf (${len(H)}), wie bei den meisten WF-Schnüren.`, `Medium head (${len(H)}), like most WF lines.`));
    if (fr >= 8 && any("trout-dry", "trout-nymph", "stillwater", "salt-tropical", "salt-cold")) out.push(T(`Langes Fronttaper (${len(fr)}): legt die Fliege sanft ab.`, `Long front taper (${len(fr)}): sets the fly down softly.`));
    else if (fr > 0 && fr <= 6.6 && any("streamer", "bass", "pike-musky", "indicator", "salt-tropical", "salt-cold")) out.push(T(`Kurzes Fronttaper (${len(fr)}): streckt kräftig, auch mit großen oder schweren Fliegen und bei Wind.`, `Short front taper (${len(fr)}): turns over hard, even with big or heavy flies and in wind.`));
    if (bk >= 12) out.push(T(`Langes Rücktaper (${len(bk)}): hält mehr Schnur in der Luft und hilft beim Menden.`, `Long rear taper (${len(bk)}): carries more line in the air and helps with mending.`));
    /* Dickste Stelle erst im vorderen Teil des Kopfs, dahinter eine dünnere Keule: Gewicht ganz vorn */
    let d = 0, mx = null, thin = false; for (let i = s.length - 1; i >= 0 && !RUN(s[i][0]); i--) { const hi = Math.max(s[i][2], s[i][3]); if (mx == null && hi >= .98) mx = d; else if (mx != null && s[i][0] !== "B" && hi < .86) thin = true; d += s[i][1] || 0; }
    if (mx != null && thin && mx < H * .45 && any("streamer", "bass", "pike-musky", "salt-tropical", "salt-cold")) out.push(T("Gewicht ganz vorn im Kopf: trägt große, sperrige Fliegen.", "Weight right at the front of the head: carries big, air-resistant flies."));
    return out;
  }
  const gb = I => `<p class="tp-gb"><b>${h(T("Gut für:", "Good for:"))}</b> ${h(I.g)}.${I.b ? ` <b>${h(T("Weniger für:", "Less for:"))}</b> ${h(I.b)}.` : ""}</p>`;
  /* Block in den Einzelheiten einer Schnur */
  function block(l, uses) {
    const tps = of(l), t0 = tps[0], k = l.ty.includes("TT") ? "TT" : l.ty[0], ns = notes(l);
    /* Körper für Scandi und Skagit ohne Maße: über das System erklären, nicht über einen Typ */
    const both = t0.x && l.ty.includes("SC") && l.ty.includes("SK"), I = both ? INFO.M : INFO[k];
    const multi = l.sy.includes("M") && k !== "SK" && !both ? `<p>${h(INFO.M.d)}</p>` : "";
    const src = t0.x ? T(`Schema: Der Hersteller nennt keine Maße der Abschnitte. Gezeichnet ist der übliche Verlauf des Typs${t0.ft ? ` mit ${len(t0.ft)} Kopf` : ""}.`, `Schematic: the maker gives no section lengths. Drawn is the usual course of this type${t0.ft ? ` with a ${len(t0.ft)} head` : ""}.`)
      : (t0.m ? T("Längen aus der Zeichnung des Herstellers gemessen oder gemittelt, auf etwa 0,2 m genau.", "Lengths measured or averaged from the maker's drawing, accurate to about half a foot.") : T("Längen vom Hersteller.", "Lengths from the maker.")) + " " + T("Die Dicke ist überhöht gezeichnet; andere Klassen weichen etwas ab.", "Thickness is exaggerated; other line weights differ a little.");
    return `<section class="tp"><h5>Taper: ${h(I.n)}</h5>${tps.map(tp => `<div class="tp-1">${tp.z ? `<p class="tp-z">${h(T(`Beispiel ${tp.z}`, `Example ${tp.z.replace(/alle Klassen|alle/, "all weights").replace(/(\d),(\d)/g, "$1.$2")}`))}${headFt(tp) ? h(` · ${k === "DT" || k === "L" || k === "EU" ? T("Länge", "length") : T("Kopf", "head")} ${len(headFt(tp))}`) : ""}</p>` : ""}${draw(l, tp)}${tp.x ? "" : legend(l, tp)}</div>`).join("")}
      <p>${h(I.d)}</p>${k === "WF" ? (uses ? `<p class="tp-gb"><b>${h(T("Gebaut für:", "Built for:"))}</b> ${h(uses)}.</p>` : "") : gb(I)}${ns.length ? `<ul class="tp-u">${ns.map(x => `<li>${h(x)}</li>`).join("")}</ul>` : ""}${multi}<p class="rd-note">${h(src)}</p></section>`;
  }
  return {INFO, of, draw, mini, legend, block, gb, headFt, len, SEG};
})();
