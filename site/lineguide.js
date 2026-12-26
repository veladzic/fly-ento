"use strict";
/* Schnur-Ratgeber im Ruten-Konfigurator: fragt, was und wie tief gefischt wird, und zeigt passende Schnüre von RIO,
   Scientific Anglers, Vision, Guideline und Royal Wulff. Gefiltert wird auch nach Typ, System und Dichte; der Reiter „Taper“ erklärt sie mit Zeichnung (taper.js). Die Rute oben im Konfigurator filtert Klasse (oder grain-Fenster) und sortiert nach Aktion.
   Daten: line-data.js, gebaut aus build/lines-*.json (Herstellerseiten). Quellen stehen im Quellen-Verzeichnis. */
(function lineGuide() {
  const host = $("#tab-rod"), box = $("#lineGuide"); if (!host || !box || typeof LINE_DATA === "undefined") return;
  const D = LINE_DATA.lines, BR = LINE_DATA.brands, PARTS = LINE_DATA.parts || [];
  const h = s => esc(String(s ?? ""));
  addSrc("rod", D.map(l => [`${BR[l.b].n}: ${l.n}`, l.url]).concat(PARTS.map(p => [`${BR[p.b].n}: ${p.n}`, p.url]), (LINE_DATA.weights && LINE_DATA.weights.src) || [], [
    ["Scientific Anglers: Understanding fly line tapers", "https://scientificanglers.com/understanding-fly-line-tapers/"],
    ["Scientific Anglers: Application-specific spey lines by design", "https://scientificanglers.com/overview-application-specific-spey-lines-design/"],
    ["Fly Fisherman: WF vs. DT fly lines", "https://www.flyfisherman.com/editorial/wf-vs-dt-fly-lines-the-great-debate/152383"],
    ["Fly Fisherman: Tackle checklist, fly lines", "https://www.flyfisherman.com/editorial/flyfishermans-tackle-checklist-fly-lines/544700"],
    ["Big Sky Fishing: Fly line taper", "https://bigskyfishing.com/fly-fishing-articles/fly-lines-guide3.php"],
    ["Encyclopedia.com: Lines (Fly Fishing: The Lifetime Sport)", "https://www.encyclopedia.com/local-interest/sports-fitness-recreation-and-leisure-magazines/lines"],
    ["Orvis: Sink tip or full sink fly line", "https://www.orvis.com/should-i-use-a-sink-tip-or-full-sink-fly-line.html"],
    ["Outdoor Life: Types of fly fishing line", "https://www.outdoorlife.com/fishing/types-of-fly-fishing-line/"],
    ["Field & Stream: Euro nymphing for trout", "https://www.fieldandstream.com/fishing/euro-nymphing-for-trout-fishing/"],
    ["Global FlyFisher: Shooting heads", "https://globalflyfisher.com/node/14019"]]));

  const TWO = ["skagit", "scandi", "trout-spey"];
  /* Was fischst du? Jede Wahl ist ein Einsatz-Schlagwort aus den Daten */
  const USES = [
    [T("Fluss", "River"), [["trout-dry", T("Trockenfliege", "Dry fly")], ["trout-nymph", T("Nymphe", "Nymph")], ["indicator", T("Nymphe mit Bissanzeiger", "Nymph under an indicator")],
      ["euro", T("Euro-Nymphing", "Euro nymphing")], ["small-stream", T("Kleiner Bach", "Small stream")], ["streamer", T("Streamer", "Streamers")]]],
    [T("See und Raubfisch", "Lake and predators"), [["stillwater", T("See und Teich", "Lakes and ponds")], ["pike-musky", T("Hecht", "Pike")], ["bass", T("Barsch und Popper", "Bass and poppers")], ["carp", T("Karpfen", "Carp")]]],
    [T("Meer", "Sea"), [["salt-cold", T("Küste: Meerforelle, Wolfsbarsch", "Coast: sea trout, sea bass, stripers")], ["salt-tropical", T("Tropen: Bonefish, Permit, Tarpun", "Tropics: bonefish, permit, tarpon")]]],
    [T("Zweihand und Spey", "Two-hand and spey"), [["skagit", T("Skagit-Kopf", "Skagit head")], ["scandi", T("Scandi-Kopf", "Scandi head")], ["trout-spey", T("Trout Spey und Switch", "Trout spey and switch")],
      ["single-hand-spey", T("Spey mit der Einhandrute", "Spey casts with a single-hand rod")]]]
  ].map(([t, us]) => [t, us.filter(([u]) => D.some(l => has(l, u)))]).filter(([, us]) => us.length);
  /* „any“ = jeder Einsatz, der zur Rutenart passt (Einhand oder Zweihand); „g0“, „g1“ … = jeder Einsatz dieser Gruppe (Fluss, See …) */
  function inGrp(u) { return /^g\d+$/.test(u) && USES[+u.slice(1)] ? USES[+u.slice(1)][1].map(([k]) => k) : null; }
  function has(l, u) { const g = inGrp(u); if (g) return g.some(k => okForRod(k) && has(l, k)); return u === "any" ? l.u.some(x => rod.two ? TWO.includes(x) || x === "switch" : !TWO.includes(x) && x !== "switch") : l.u.includes(u) || (u === "trout-spey" && l.u.includes("switch")); }
  /* Bauteile der Schnur: Typ (Taper), System und Dichte; Kürzel wie in build/line-classes.js */
  const ALL = ["all", T("Alle", "All")];
  const PART = {
    ty: [T("Typ", "Type"), [ALL, ["WF", "WF"], ["DT", "DT"], ["L", "L"], ["TT", "TT"], ["SP", "Spey"], ["SC", "Scandi"], ["SK", "Skagit"], ["EU", "Euro"]]],
    sy: [T("System", "System"), [ALL, ["C", T("Komplette Schnur", "Complete line")], ["H", T("Schusskopf", "Shooting head")], ["M", "Multi-Tip"], ["V", T("Versi-/Polyleader", "Versi-/polyleader")]]],
    dz: [T("Dichte", "Density"), [ALL, ["F", "Floating"], ["I", "Intermediate"], ["ST", "Sink Tip"], ["FS", "Full Sink (FS)"]]]
  };
  const DZ = {F: "Floating", I: "Intermediate", ST: "Sink Tip", FS: "Full Sink"};
  const flt = {ty: "all", sy: "all", dz: "all"};
  const okPart = (l, f = flt) => ["ty", "sy", "dz"].every(k => f[k] === "all" || l[k].includes(f[k]));

  /* sel = Schnur in der Belastungsanzeige; picked = vom Nutzer gewählt (sonst nimmt der Ratgeber die beste vergleichbare) */
  let use = null, note = "", fit = true, brand = "all", all = false, sel = null, picked = false;
  /* mode: "find" = Schnur finden, "check" = eine bestimmte Schnur für die Rute prüfen (chk = Schnur, q = Suchtext), "taper" = Typen, Systeme und Dichten erklärt */
  let mode = "find", chk = null, q = "", fixCfg = null;
  let rod = window.rodNow ? rodNow() : {type: "single", w: 5, act: 2, two: false, gr: null, name: ""};
  /* Vorschlag aus der Rute, solange nichts gewählt ist oder die Wahl nicht zur Rute passt */
  const fromRod = r => r.type === "euro" ? "euro" : r.type === "spey" ? r.line : r.type === "switch" ? "trout-spey" : r.w <= 3 ? "small-stream" : r.w >= 9 ? "salt-tropical" : r.w >= 7 ? "streamer" : "trout-dry";
  const okForRod = u => u === "any" ? true : inGrp(u) ? inGrp(u).some(okForRod) : rod.two ? TWO.includes(u) : !TWO.includes(u);
  const avail = u => u === "any" || !!inGrp(u) || USES.some(([, us]) => us.some(([k]) => k === u));
  const grpOf = u => inGrp(u) ? +u.slice(1) : USES.findIndex(([, us]) => us.some(([k]) => k === u));
  /* Nach Klasse verkauft? Schnüre mit beiden Angaben (Ambush) zählen an der Zweihandrute nach Kopfgewicht */
  const byCls = l => !!l.byClass && !(rod.two && l.gr);
  const pickUse = () => { if (!use || !okForRod(use) || !avail(use)) { const s = fromRod(rod); use = avail(s) ? s : USES[0][1][0][0]; } };

  /* Klasse passt? Einhand nach Schnurklasse, Zweihand nach grain (Gramm werden umgerechnet) */
  const GR = 15.432;
  function fits(l) {
    if (rod.two) {
      const gr = l.gr || (l.g && [l.g[0] * GR, l.g[1] * GR]);
      if (gr && rod.gr) return gr[0] <= rod.gr.hi + 25 && gr[1] >= rod.gr.lo - 25;
      if (l.w) return l.w[0] <= rod.w && l.w[1] >= rod.w;
      return null;
    }
    if (l.w) return l.w[0] <= rod.w && l.w[1] >= rod.w;
    return null;
  }
  /* Sortierung: Herstellerangabe zur Rutenaktion und Gewicht über der Norm passen zur gewählten Aktion */
  function rank(l) {
    let s = 0;
    if (rod.act === 3) { if (l.a === "fast") s += 2; if (l.heavy >= 0.5) s += 1; if (l.a === "slow") s -= 2; }
    if (rod.act === 0) { if (l.a === "slow") s += 2; if (l.heavy >= 1) s -= 1; if (l.a === "fast") s -= 2; }
    /* Bei Gleichstand zuerst die Spezialisten: je weniger Einsätze eine Schnur hat, desto genauer passt sie */
    /* Belastung: in der Norm nach vorne, überladen nach hinten, denn dann bleibt nichts für die Fliege */
    const st = load(l).st;
    const ld0 = load(l);
    /* Einhand: eine schnelle Rute verträgt bis zu einer Klasse mehr, langsame und mittlere nicht */
    s += st === "ok" || ld0.tol === "yes" ? 0.5 : ld0.tol === "no" ? (st === "max" ? -2 : -1) : ld0.des ? (st === "max" ? -0.6 : -0.3) : st === "lo" ? -0.5 : st === "over" ? -1 : st === "max" ? -2 : 0;
    return s - l.u.length * 0.05;
  }
  const rg = (a, pre = "", post = "") => a[0] === a[1] ? `${pre}${a[0]}${post}` : `${pre}${a[0]}–${pre}${a[1]}${post}`;
  const wTxt = l => l.w && !(rod.two && l.gr) ? rg(l.w, "#") : l.gr ? `${l.gr[0]}–${l.gr[1]} grain` : l.g ? `${l.g[0]}–${l.g[1]} g` : "";
  /* Keulengewicht passend zur Rute: Einhand nach Klasse, Zweihand die Größe im grain-Fenster (nächste zur Mitte) */
  const grOf = x => x.gr != null ? x.gr : x.g != null ? x.g * GR : null;
  /* Vergleichbares Gewicht: Einhand die ersten 9,1 m, Zweihand der ganze Kopf */
  const cmpW = hx => !hx || !rod.gr ? null : rod.two ? (hx.base !== "30" ? hx.gr : null) : (hx.g30 != null ? hx.g30 : null);
  function headFor(l) {
    if (!l.hw) return null;
    const sz = Object.entries(l.hw).map(([k, x]) => { const base = x.base || l.base, gr = grOf(x); return {k, gr, ft: x.ft, base, g30: x.g30 != null ? x.g30 : base === "30" ? gr : null, g30e: x.g30e, g30p: x.g30p, g30q: x.g30q, body: x.body, tip: x.tip}; }).filter(x => x.gr);
    if (!rod.two || byCls(l)) return sz.find(x => x.k === String(rod.w)) || null;
    if (!rod.gr) return null;
    const mid = (rod.gr.lo + rod.gr.hi) / 2, inWin = sz.filter(x => x.gr >= rod.gr.lo - 25 && x.gr <= rod.gr.hi + 25);
    return inWin.sort((a, b) => Math.abs(a.gr - mid) - Math.abs(b.gr - mid))[0] || null;
  }
  const n1 = (x, d = 0) => { const s = x.toFixed(d); return LANG === "de" ? s.replace(".", ",") : s; };
  const grG = gr => `${Math.round(gr)} grain (${n1(gr / GR, gr / GR < 10 ? 1 : 0)} g)`;
  /* Keule: Gewicht der ganzen Keule mit Länge; dazu das Gewicht der ersten 9,1 m, wenn der Hersteller es nennt */
  const hwVal = x => x.tip ? T(`${grG(x.gr)} mit Spitze: Körper ${x.body} grain${x.ft ? `, ${n1(x.ft, x.ft % 1 ? 1 : 0)} Fuß` : ""}, dazu die empfohlene Spitze ${n1(x.tip[0], 0)}–${n1(x.tip[1], 0)} g (gerechnet mit der Mitte)`,
      `${grG(x.gr)} with tip: body ${x.body} gr${x.ft ? `, ${x.ft} ft` : ""}, plus the recommended tip of ${x.tip[0]}–${x.tip[1]} g (counted at the midpoint)`)
    : x.base === "30" ? T(`erste 9,1 m ${grG(x.gr)}`, `first 30 ft ${grG(x.gr)}`)
    : `${grG(x.gr)}${x.ft ? T(`, ${n1(x.ft, x.ft % 1 ? 1 : 0)} Fuß`, `, ${x.ft} ft`) : ""}${x.g30e && !rod.two ? T(", Kopf kürzer als 9,1 m, zählt ganz", ", head shorter than 30 ft, counts in full") : x.g30p != null ? T(`, erste 9,1 m etwa ${Math.round(x.g30)} grain (geschätzt)`, `, first 30 ft about ${Math.round(x.g30)} gr (estimated)`) : x.g30 ? T(`, erste 9,1 m ${Math.round(x.g30)} grain`, `, first 30 ft ${Math.round(x.g30)} gr`) : ""}`;
  /* Schätzung der ersten 9,1 m: wie genau sie bei Schnüren mit beiden Angaben trifft */
  const EST = LINE_DATA.est || [];
  const estTxt = x => { const e = EST[x.g30p]; if (!e) return ""; return T(`Geschätzt: Der Hersteller nennt nur den ganzen Kopf (${n1(x.ft, x.ft % 1 ? 1 : 0)} Fuß, ${Math.round(x.gr)} grain). Die ersten 9,1 m sind daraus nach Länge umgerechnet. Bei ${e.n} Schnurgrößen, für die Hersteller beides nennen, liegt so eine Schätzung meist zwischen −${-e.lo} % und +${e.hi} % vom echten Wert.`,
    `Estimated: the maker only gives the whole head (${x.ft} ft, ${Math.round(x.gr)} gr). The first 30 ft are worked out from it by length. Across ${e.n} line sizes where makers give both, such an estimate usually lands between −${-e.lo} % and +${e.hi} % of the real value.`); };
  const hwTxt = (l, x) => x ? `${x.base === "30" ? T("Gewicht", "Weight") : T("Keule", "Head")} ${rod.two && !byCls(l) ? Math.round(x.gr) + " gr" : "#" + rod.w}: ${hwVal(x)}` : "";
  const FR = {0.25: "¼", 0.5: "½", 0.75: "¾", 1: "1", 1.5: "1½", 2: "2", 2.5: "2½"};
  const heavyTxt = x => x === 0 ? T("nach AFFTA-Norm", "true to AFFTA") : T(`${FR[x] || x} ${x > 1 ? "Klassen" : "Klasse"} schwerer als die Norm`, `${FR[x] || x} ${x > 1 ? "sizes" : "size"} heavier than the standard`);
  /* Belastung: Keule gegen das Fenster der Rute (Einhand die ersten 9,1 m, Zweihand der ganze Kopf) */
  /* Reserve: das Fenster der nächsten Klasse; über der höchsten Klasse ist nur seine Obergrenze geschätzt (upEst aus rod.js) */
  const upOf = () => rod.up || rod.upEst || null;
  function load(l) {
    const hx = headFor(l), cw = cmpW(hx), win = rod.gr, up = upOf();
    if (cw == null) return {hx, cw: null, st: hx ? "na" : "none"};
    const st = cw < win.lo ? "lo" : cw <= win.hi ? "ok" : up && cw <= up.hi ? "over" : "max";
    /* mk: der Hersteller verkauft genau diese Größe für die Klasse der Rute. Dann ist mehr oder weniger Gewicht als die Norm seine Bauweise, keine Fehlwahl */
    const mk = !rod.two || byCls(l), des = mk && st !== "ok";
    const eq = des ? eqClass(cw) : null;
    /* tol: was die Rutenaktion zu Übergewicht sagt (nur Einhand). yes = schnelle Rute, höchstens eine Klasse mehr; top = schnelle Rute, mehr als eine Klasse;
       no = langsame oder mittlere Rute und mindestens eine halbe Klasse mehr, außer der Hersteller nennt die Schnur ausdrücklich für solche Ruten */
    let tol = "";
    if (des && st !== "lo") {
      const fc = fracClass(cw);
      if (rod.over === 2) tol = st === "max" ? "top" : "yes";
      else if (rod.over === 0 && l.a !== "slow" && l.a !== "all" && (st === "max" || fc == null || fc - rod.w >= 0.5)) tol = "no";
    }
    return {hx, cw, st, mk, des, eq, tol, free: win.hi - cw, freeUp: up ? up.hi - cw : null};
  }
  const ST = {ok: ["✓", T("in der Norm", "within the norm")], lo: ["▽", T("leichter als die Norm", "lighter than the norm")],
    over: ["▲", T("überladen, in der Reserve einer Klasse", "overloaded, within one class of reserve")], max: ["▲▲", T("überladen, auch über einer Klasse mehr", "overloaded, even beyond one class up")],
    na: ["–", T("nicht vergleichbar", "not comparable")], none: ["–", T("keine Gewichtsangabe", "no weight given")]};
  const DES = {hv: ["◆", T("schwerer als die Norm, vom Hersteller so gebaut", "heavier than the norm, built that way by the maker")], lt: ["◇", T("leichter als die Norm, vom Hersteller so gebaut", "lighter than the norm, built that way by the maker")]};
  const pill = (ld, long) => {
    if (ld.tol === "yes" || ld.tol === "no") {
      const ok = ld.tol === "yes", like = ld.eq && ld.eq !== rod.w ? T(`wie #${ld.eq}`, `like #${ld.eq}`) : `+${Math.round(-ld.free)} gr`;
      return `<span class="lg-st ${ok ? "st-ok" : "st-over"}"><i aria-hidden="true">${ok ? "✓" : "!"}</i>${h(long ? (ok ? T("schwerer als die Norm, für eine schnelle Rute gut", "heavier than the norm, fine for a fast rod")
        : rod.act === 0 ? T("schwerer als die Norm, für eine langsame Rute eher zu viel", "heavier than the norm, rather too much for a slow rod") : T("schwerer als die Norm, für eine mittlere Rute eher zu viel", "heavier than the norm, rather too much for a medium rod"))
        : ok ? T(`${like}, geht`, `${like}, fine`) : T(`${like}, eher zu schwer`, `${like}, rather heavy`))}</span>`; }
    if (ld.des) { const k = ld.st === "lo" ? "lt" : "hv", n = Math.round(ld.st === "lo" ? rod.gr.lo - ld.cw : -ld.free);
      return `<span class="lg-st st-hv"><i aria-hidden="true">${DES[k][0]}</i>${h(long ? DES[k][1] : ld.eq && ld.eq !== rod.w ? T(`wie #${ld.eq} gebaut`, `built like #${ld.eq}`) : T(`${k === "hv" ? "+" : "−"}${n} gr, so gebaut`, `${k === "hv" ? "+" : "−"}${n} gr, by design`))}</span>`; }
    const t = long ? ST[ld.st][1] : ld.st === "ok" ? T(`${Math.round(ld.free)} gr frei`, `${Math.round(ld.free)} gr free`)
      : ld.st === "lo" ? T(`${Math.round(rod.gr.lo - ld.cw)} gr leichter`, `${Math.round(rod.gr.lo - ld.cw)} gr light`)
      : ld.st === "over" || ld.st === "max" ? T(`${Math.round(-ld.free)} gr überladen`, `${Math.round(-ld.free)} gr over`) : ST[ld.st][1];
    return `<span class="lg-st st-${ld.st}"><i aria-hidden="true">${ST[ld.st][0]}</i>${h(t)}</span>`;
  };
  /* Einsätze des Herstellers als Text (für „Gebaut für“) */
  const UN = {...Object.fromEntries(USES.flatMap(([, us]) => us)), switch: T("Switch-Rute", "Switch rod"), "all-round": T("Allround", "All-round")};
  const useTxt = l => [...new Set(l.u.map(u => UN[u]).filter(Boolean))].join(", ");
  function det(l, ld, i) {
    const f = fits(l), tags = [], hx = ld.hx;
    if (f === true) tags.push(`<span class="lg-ok">${h(rod.two ? T("passt ins grain-Fenster", "fits the grain window") : T(`gibt es in #${rod.w}`, `made in #${rod.w}`))}</span>`);
    if (l.heavy != null) tags.push(`<span>${h(heavyTxt(l.heavy))}</span>`);
    if (l.a) tags.push(`<span>${h(l.a === "fast" ? T("für schnelle Ruten", "for fast rods") : l.a === "slow" ? T("für langsame und mittlere Ruten", "for slow and medium rods") : T("für jede Aktion", "for any action"))}</span>`);
    if (l.t && l.t !== "all") tags.push(`<span>${h(l.t === "cold" ? T("kaltes Wasser", "cold water") : l.t === "tropical" ? T("tropisch", "tropical") : l.t === "warm" ? T("warmes Wasser", "warm water") : T("gemäßigt", "temperate"))}</span>`);
    const len = l.head && !(hx && hx.ft) ? `<p>${h(T(`Kopf ${String(l.head).replace(/\./g, ",")} Fuß`, `Head ${l.head} ft`))}</p>` : "";
    return `<div class="lg-det">${hx ? `<p class="lg-hw">${h(hwTxt(l, hx))}</p>` : ""}${hx && hx.g30p != null && !rod.two ? `<p class="rd-note">${h(estTxt(hx))}</p>` : ""}${ld.st === "na" && hx && hx.g30q && mode !== "check" ? `<p class="rd-note">${h(T(`Unklar: Der Hersteller nennt ${Math.round(hx.gr)} grain als Gewicht des ganzen Kopfs (${n1(hx.ft, hx.ft % 1 ? 1 : 0)} Fuß). Das ist so viel, wie die Norm für die ersten 9,1 m erlaubt; bei so langem Kopf wären die ersten 9,1 m dann weit leichter als die Norm. Ob die Angabe den ganzen Kopf oder die ersten 9,1 m meint, ist offen, deshalb keine Schätzung.`, `Unclear: the maker gives ${Math.round(hx.gr)} gr as the weight of the whole head (${hx.ft} ft). That is the most the standard allows for the first 30 ft; with a head this long, the first 30 ft would then be far lighter than the standard. Whether the figure means the whole head or the first 30 ft is open, so no estimate.`))}</p>` : ""}${ld.st === "na" && hx && hx.ft && !hx.g30q ? `<p class="rd-note">${h(T(`Nicht vergleichbar: Der Hersteller nennt nur den ganzen Kopf (${n1(hx.ft, hx.ft % 1 ? 1 : 0)} Fuß). Bei Köpfen über 50 Fuß ist die Umrechnung auf die ersten 9,1 m zu ungenau.`, `Not comparable: the maker only gives the whole head (${hx.ft} ft). For heads over 50 ft, working out the first 30 ft is too inaccurate.`))}</p>` : ""}${len}<p>${h(T(l.de, l.en))}</p>${tags.length ? `<p class="lg-tags">${tags.join("")}</p>` : ""}${mode === "find" && i != null ? `<button type="button" class="linkbtn" data-lg="check" data-v="${i}">${h(T("Für meine Rute prüfen →", "Check it for my rod →"))}</button>` : ""}${window.TAPER ? TAPER.block(l, useTxt(l)) : ""}</div>`;
  }
  /* Tabellenzeile: antippen zeigt Einzelheiten darunter und lädt die Schnur in die Belastungsanzeige */
  const dzTxt = l => (l.dz || []).map(k => DZ[k]).join(", ") + (l.sink ? ` (${l.sink})` : "");
  /* Spalte Keule: der Wert, mit dem die Belastung rechnet (erste 9,1 m, wenn der Hersteller sie nennt) */
  const hwCell = hx => { if (!hx) return "–"; const f30 = hx.base === "30" || (hx.g30 != null && !hx.g30e); return `${hx.g30p != null ? "≈" : ""}${Math.round(f30 && hx.base !== "30" ? hx.g30 : hx.gr)} gr<small>${h(f30 ? (hx.g30p != null ? T("erste 9,1 m, geschätzt", "first 30 ft, estimated") : T("erste 9,1 m", "first 30 ft")) : hx.tip ? T("mit Spitze", "with tip") : hx.ft ? T(`Kopf ${n1(hx.ft, hx.ft % 1 ? 1 : 0)} Fuß`, `${hx.ft} ft head`) : "")}</small>`; };
  function row(l, i) {
    const ld = load(l), on = sel === i;
    let mini = "";
    if (ld.cw != null) {
      const top = (upOf() || rod.gr).hi * 1.08, pc = v => (Math.min(v, top) / top * 100).toFixed(1) + "%";
      mini = `<span class="lg-mini m-${ld.des ? "hv" : ld.st}" aria-hidden="true"><i style="width:${pc(ld.cw)}"></i><b style="left:${pc(rod.gr.hi)}"></b></span>`;
    }
    const kind = T(l.kd || l.k, l.k);
    return `<tr class="lg-tr${on ? " on" : ""}" id="lg-${i}" data-lg="pick" data-v="${i}">
      <td><button type="button" class="lg-nb" data-lg="pick" data-v="${i}" aria-expanded="${on}">${h(l.n)}</button><small>${h(BR[l.b].n)}<span class="m-o"> · ${h(kind)} · ${h(dzTxt(l))}</span></small>${window.TAPER ? TAPER.mini(l) : ""}</td>
      <td class="c-o">${h(kind)}${l.sy.includes("M") && !l.ty.includes("SK") ? "<small>Multi-Tip</small>" : ""}</td><td class="c-o">${h(dzTxt(l))}</td><td>${h(forTxt(i)) || "–"}</td><td class="c-o">${hwCell(ld.hx)}</td><td class="lg-cr">${mini}${pill(ld)}</td></tr>
      ${on ? `<tr class="lg-dr"><td colspan="6">${det(l, ld, i)}</td></tr>` : ""}`;
  }

  box.innerHTML = `<div id="lgMode"></div><div class="lg-grid"><div class="lg-ctl" id="lgCtl"></div><div class="lg-res"><div class="rod-wt lg-wt" id="lgWt" aria-live="polite"></div><div class="lg-list" id="lgOut"></div></div></div>
    <p class="rd-note">${h(T(`Stand: Herstellerseiten, ${LINE_DATA.checked}. Sortimente und Klassen ändern sich, vor dem Kauf beim Hersteller nachsehen. „Schwerer als die Norm“ heißt: mehr grain auf den ersten 9 m als die AFFTA-Tabelle für die Klasse vorsieht. ips = Zoll pro Sekunde, 1 ips sind etwa 2,5 cm pro Sekunde.`,
      `As of: makers' websites, ${LINE_DATA.checked}. Ranges and weights change, check with the maker before buying. "Heavier than the standard" means more grains in the first 30 ft than the AFFTA table gives for the class. ips = inches per second.`))}</p>`;

  /* ab fünf Möglichkeiten ein Dropdown; unpassende Einträge sind gesperrt, leere mit „keine Schnur“ gekennzeichnet */
  const segB = (k, opts, cur, label) => opts.length > 4 ? `<select class="dd" data-lgs="${k}" aria-label="${h(label)}">${opts.map(([v, t, dis, none]) => `<option value="${v}"${String(v) === String(cur) ? " selected" : ""}${dis ? " disabled" : ""}>${h(t)}${none ? T(" (keine Schnur)", " (no line)") : dis ? T(" (nicht für diese Rute)", " (not for this rod)") : ""}</option>`).join("")}</select>` : `<div class="seg rod-seg seg-${k}" role="group" aria-label="${h(label)}">${opts.map(([v, t, dis, none]) => `<button type="button" data-lg="${k}" data-v="${v}" class="${String(v) === String(cur) ? "on" : ""}${none ? " none" : ""}" aria-pressed="${String(v) === String(cur)}"${dis ? " disabled" : ""}>${h(t)}</button>`).join("")}</div>`;
  function drawCtl() {
    pickUse();
    const g = grpOf(use);
    const L = [T("Wo fischst du?", "Where do you fish?"), T("Was fischst du?", "What do you fish?"), T("Taper, System und Dichte", "Taper, system and density"), T("Marke", "Brand"), T("Klasse", "Weight")];
    const LM = T("Was willst du?", "What do you want?");
    $("#lgMode").innerHTML = segB("mode", [["find", T("Schnur finden", "Find a line")], ["check", T("Schnur prüfen", "Check a line")], ["taper", T("Taper erklärt", "Tapers explained")]], mode, LM);
    const head = `<p class="rod-l">${h(T("Deine Rute", "Your rod"))}</p>
      <div class="lg-rodbox"><b>${h(rod.name)}</b><button type="button" class="linkbtn" data-lg="torod">${h(T("im Konfigurator ändern ↑", "change in the configurator ↑"))}</button></div>`;
    if (mode === "taper") { $("#lgCtl").innerHTML = head + `<p class="rd-note">${h(T("Rechts steht zu jedem Typ, System und jeder Dichte eine Zeichnung und wofür sie taugt. „Schnüre zeigen“ setzt den Filter und führt zurück zur Liste.", "On the right each type, system and density has a drawing and what it is good for. “Show lines” sets the filter and takes you back to the list."))}</p>`; return; }
    const brandSeg = `<p class="rod-l">${h(L[3])}</p>${segB("brand", [["all", T("Alle", "All")]].concat(Object.keys(BR).map(b => [b, BR[b].n])), brand, L[3])}`;
    if (mode === "check") {
      $("#lgCtl").innerHTML = head + brandSeg + `<label class="rod-l" for="lgQ">${h(T("Schnur", "Line"))}</label>
        <input type="search" id="lgQ" class="lg-q" autocomplete="off" spellcheck="false" placeholder="${h(T("Name, z. B. Skagit Max oder Amplitude", "Name, e.g. Skagit Max or Amplitude"))}" value="${h(q)}">
        <ul class="lg-pl" id="lgPl"></ul>`;
      drawPick(); return;
    }
    $("#lgCtl").innerHTML = head + `
      <p class="rod-l">${h(L[0])}</p>${segB("grp", [[-1, T("Egal", "Any")]].concat(USES.map(([t, us], j) => [j, t, !us.some(([k]) => okForRod(k))])), g, L[0])}
      ${g < 0 ? "" : `<p class="rod-l">${h(L[1])}</p>${segB("use", [["g" + g, T("Egal", "Any")]].concat(USES[g][1].map(([k, t]) => [k, t, !okForRod(k)])), use, L[1])}`}
      ${(g < 0 ? !rod.two : USES[g][1].some(([k]) => !okForRod(k))) ? `<p class="rd-note">${h(rod.two ? T("Mit einer Zweihand- oder Switch-Rute stehen hier nur Zweihand-Köpfe.", "With a two-hand or switch rod only two-hand heads are available here.")
        : T("Zweihand-Köpfe werden wählbar, wenn du im Konfigurator eine Switch- oder Spey-Rute einstellst.", "Two-hand heads become available once you set a switch or spey rod in the configurator."))}</p>` : ""}
      <fieldset class="lg-parts"><legend>${h(L[2])}</legend>${["ty", "sy", "dz"].map(k => `<p class="rod-l">${h(PART[k][0])}</p>${segB(k, PART[k][1].map(([v, t]) => [v, t, 0, v !== "all" && !count({[k]: v})]), flt[k], PART[k][0])}`).join("")}
        <button type="button" class="linkbtn" data-lg="mode" data-v="taper">${h(T("Was heißt das? Taper mit Zeichnung erklärt →", "What does this mean? Tapers explained with drawings →"))}</button></fieldset>
      ${brandSeg}
      <p class="rod-l">${h(L[4])}</p>${segB("fit", [["1", rod.two ? T("Passend zur Rute", "Matching the rod") : T(`Nur #${rod.w}`, `#${rod.w} only`)], ["0", T("Alle Klassen", "All weights")]], fit ? "1" : "0", L[4])}`;
  }
  /* ---------- Schnur prüfen: passt eine bestimmte Schnur zur eingestellten Rute, und wenn nicht, warum ---------- */
  const TW = new Set(TWO.concat("switch"));
  const ACTN = [T("langsam", "slow"), T("mittel", "medium"), T("mittel-schnell", "medium-fast"), T("schnell", "fast")];
  const sizeOf = (l, k) => { const x = l.hw && l.hw[k]; if (!x) return null; const base = x.base || l.base, gr = grOf(x); return gr ? {k, gr, ft: x.ft, base, g30: x.g30 != null ? x.g30 : base === "30" ? gr : null, g30e: x.g30e, g30p: x.g30p, g30q: x.g30q, body: x.body, tip: x.tip} : null; };
  /* Rute, für die eine Schnur gebaut ist: Typ aus den Einsätzen, Klasse aus dem Angebot (Zweihand: Fenster nahe der Mitte der Kopfgewichte) */
  function rodFor(l) {
    const u = l.u.find(x => avail(x) || x === "switch") || "";
    const type = u === "skagit" || u === "scandi" ? "spey" : u === "trout-spey" || u === "switch" ? "switch" : u === "euro" ? "euro" : "single";
    const TY = window.rodTypes && rodTypes[type]; if (!TY) return null;
    const cfg = {type, len: TY.len[2], line: u === "skagit" ? "skagit" : "scandi"}, gr = l.gr || (l.g && [l.g[0] * GR, l.g[1] * GR]);
    if (TY.two && gr && (!l.byClass || l.gr) && window.rodGrains) {
      const mid = (gr[0] + gr[1]) / 2; let best = null;
      for (let w = TY.w[0]; w <= TY.w[1]; w++) { const g = rodGrains({...cfg, w}), d = Math.abs((g.lo + g.hi) / 2 - mid); if (!best || d < best.d) best = {w, d}; }
      cfg.w = best.w;
    } else cfg.w = l.w ? Math.min(TY.w[1], Math.max(TY.w[0], Math.round((l.w[0] + l.w[1]) / 2))) : TY.w[2];
    return cfg;
  }
  /* Für welche Ruten des Konfigurators passt eine Schnur? Alle Typen und Klassen durchprobieren (hängt nicht von der eingestellten Rute ab, daher einmal) */
  const TYN = {single: T("Einhand", "Single-hand"), euro: T("Euro", "Euro"), switch: T("Switch", "Switch"), spey: T("Spey", "Spey")};
  const FOR = new Map();
  function rodsFor(i) {
    if (FOR.has(i)) return FOR.get(i);
    const l = D[i], save = rod, res = [];
    const euroOnly = l.u.length > 0 && l.u.every(u => u === "euro"), lineTwo = l.u.length > 0 && l.u.every(u => TW.has(u)), lineOne = l.u.every(u => !TW.has(u));
    if (window.rodTypes && window.rodGrains) for (const [type, TY] of Object.entries(rodTypes)) {
      if (TY.two ? lineOne : lineTwo) continue;
      if (type === "euro" ? !l.u.includes("euro") : type === "single" && euroOnly) continue;
      const ok = [], norm = [];
      for (let w = TY.w[0]; w <= TY.w[1]; w++) {
        const c = {type, len: TY.len[2], w, act: 2, line: l.u.includes("skagit") ? "skagit" : "scandi"};
        let up = null; try { up = rodGrains({...c, w: w + 1}); } catch (e) { up = null; }
        rod = {...c, two: TY.two, gr: rodGrains(c), up, name: ""};
        if (fits(l) === false) continue;
        const st = load(l).st;
        /* Schwerer als die Norm schließt nicht aus: der Hersteller baut die Schnur für diese Klasse. Aus fällt nur, was es in der Klasse nicht gibt */
        if (st === "none" && TY.two && !byCls(l) && l.hw) continue;
        ok.push(w); if (st === "ok") norm.push(w);
      }
      if (ok.length) res.push({type, ok, norm});
    }
    rod = save; FOR.set(i, res); return res;
  }
  const ranges = ws => ws.reduce((a, w) => { const r = a[a.length - 1]; if (r && w === r[1] + 1) r[1] = w; else a.push([w, w]); return a; }, []).map(([a, b]) => a === b ? `#${a}` : `#${a}–#${b}`).join(", ");
  const forTxt = i => rodsFor(i).map(r => `${TYN[r.type]} ${ranges(r.ok)}`).join(" · ");
  /* Knopf „Rute passend einstellen“: nur Einstellungen, die der Konfigurator kennt und für die die Schnur laut rodsFor passt.
     Gleicher Rutentyp: nur die Klasse ändern (die Länge bleibt, wenn die Schnur dann noch passt), sonst Typ, Länge, Klasse und Kopf */
  function fixFor(l) {
    const i = D.indexOf(l), r = i < 0 || !window.rodTypes ? [] : rodsFor(i);
    if (!r.length) return rodFor(l);
    const pick = r.find(x => x.type === rod.type) || r.find(x => !!rodTypes[x.type].two === !!rod.two) || r[0];
    const ws = pick.norm.length ? pick.norm : pick.ok, w = ws.reduce((a, b) => Math.abs(b - rod.w) < Math.abs(a - rod.w) ? b : a);
    const TY = rodTypes[pick.type], sk = l.u.includes("skagit"), sc = l.u.includes("scandi"), line = sk && !sc ? "skagit" : sc && !sk ? "scandi" : rod.line || "skagit";
    if (pick.type === rod.type) {
      const save = rod, c = {...rod, w, line};
      let ok = false; try { rod = {...c, gr: rodGrains(c), up: null, two: TY.two}; ok = fits(l) !== false; } catch (e) { ok = false; }
      rod = save;
      if (ok) return TY.two && line !== rod.line ? {w, line} : {w};
    }
    return {type: pick.type, len: TY.len[2], w, line};
  }
  window.lineGuideFor = i => ({txt: forTxt(i), r: rodsFor(i)});
  /* Welche Klasse nach Norm hätte dieses Gewicht? (Einhand: AFFTA, Zweihand: Fenster des eingestellten Typs) */
  function eqClass(cw) {
    if (!window.rodTypes || !window.rodGrains) return null;
    const TY = rodTypes[rod.type]; let best = null;
    for (let w = TY.w[0]; w <= TY.w[1]; w++) { const g = rodGrains({...rod, w}); if (cw >= g.lo - 1 && cw <= g.hi + 1) return w; const d = Math.min(Math.abs(cw - g.lo), Math.abs(cw - g.hi)); if (!best || d < best.d) best = {w, d}; }
    return best && best.d < 15 ? best.w : null;
  }
  /* Gewicht als Kommaklasse nach Norm (zwischen den Fenstermitten linear), für die Faustregel 1,5 m Schnur = eine Klasse */
  function fracClass(cw) {
    if (!window.rodTypes || !window.rodGrains) return null;
    const TY = rodTypes[rod.type], M = [];
    for (let w = TY.w[0]; w <= TY.w[1]; w++) { const x = rodGrains({...rod, w}); M.push([w, (x.lo + x.hi) / 2]); }
    for (let i = 0; i < M.length - 1; i++) if (cw >= M[i][1] && cw < M[i + 1][1]) return M[i][0] + (cw - M[i][1]) / (M[i + 1][1] - M[i][1]);
    /* schwerer als die Mitte der höchsten Klasse: mit dem Abstand der letzten beiden Klassen weiterrechnen */
    const a = M[M.length - 2], b = M[M.length - 1];
    if (a && cw >= b[1]) return b[0] + (cw - b[1]) / (b[1] - a[1]);
    return null;
  }
  /* Dieselbe Schnur eine Klasse höher: Gewicht der ersten 9,1 m und ob eine schnelle Einhandrute das noch verträgt */
  const upW = l => rod.two ? null : cmpW(sizeOf(l, String(rod.w + 1)));
  const upOk = l => { const c = upW(l); return rod.over === 2 && !!rod.up && c != null && c <= rod.up.hi; };
  /* Schnelle Rute und eine Schnur, die erst eine Klasse höher beginnt: warum es trotzdem nicht oder nur vielleicht passt */
  function upNo(l) {
    if (rod.over !== 2 || !rod.up || !l.w || l.w[0] !== rod.w + 1) return "";
    const c = upW(l), n = rod.w + 1;
    return c != null ? T(` Eine Klasse mehr verträgt deine schnelle Rute, aber diese Schnur wiegt in #${n} schon ${grG(c)}, mehr als die Norm für #${n}.`, ` Your fast rod handles one size more, but in #${n} this line already weighs ${grG(c)}, more than the norm for #${n}.`)
      : T(` Eine Klasse mehr verträgt deine schnelle Rute, aber für #${n} ist kein vergleichbares Gewicht angegeben. Viele Schnüre sind schwerer als die Norm, also vorher das Gewicht prüfen.`, ` Your fast rod handles one size more, but no comparable weight is given for #${n}. Many lines run heavier than the norm, so check the weight first.`);
  }
  function checks(l) {
    const it = []; let K = T("Rutentyp", "Rod type");
    const add = (st, t) => it.push({k: K, s: st, t});
    let tip = null, fix = null;
    const kind = T(l.kd || l.k, l.k), lo = rod.gr ? Math.round(rod.gr.lo) : 0, hi = rod.gr ? Math.round(rod.gr.hi) : 0;
    const rodKind = rod.two ? T("Zweihand- oder Switch-Rute", "two-hand or switch rod") : rod.type === "euro" ? T("Euro-Rute", "euro rod") : T("Einhandrute", "single-hand rod");
    const lineTwo = l.u.length > 0 && l.u.every(u => TW.has(u)), lineOne = l.u.every(u => !TW.has(u));
    /* 1. Schnurtyp und Rutentyp */
    if (rod.two && lineOne) add("no", T(`${kind} für Einhandruten, deine Rute ist eine ${rodKind}.`, `${kind} for single-hand rods; yours is a ${rodKind}.`));
    else if (!rod.two && lineTwo) add("no", T(`${kind} für Zweihand- und Switch-Ruten, deine Rute ist eine ${rodKind}.`, `${kind} for two-hand and switch rods; yours is a ${rodKind}.`));
    else add("ok", T(`Schnurtyp passt zu deiner ${rodKind}.`, `Line type suits your ${rodKind}.`));
    if (it[0].s === "no") { fix = fixFor(l); return {it, tip, fix, lvl: "no"}; }
    K = T("Bauart", "Design");
    if (l.k === "Euro nymph" && rod.type !== "euro") add("warn", T("Für Euro-Nymphing gebaut, deine Rute ist keine Euro-Rute.", "Built for euro nymphing; your rod is not a euro rod."));
    K = T("Kopf", "Head type");
    if (rod.type === "spey" && l.u.includes("skagit") !== l.u.includes("scandi")) {
      const lt = l.u.includes("skagit") ? "skagit" : "scandi", nm = x => x === "skagit" ? "Skagit" : "Scandi";
      if (lt !== rod.line) { add("warn", T(`${nm(lt)}-Kopf, im Konfigurator ist ${nm(rod.line)} eingestellt.`, `${nm(lt)} head, but the configurator is set to ${nm(rod.line)}.`)); fix = {line: lt}; }
    }
    /* 2. Klasse oder grain-Fenster */
    const f = fits(l), byGr = rod.two && !!(l.gr || l.g) && !!rod.gr;
    K = byGr ? T("grain-Fenster", "Grain window") : T("Klasse", "Line class");
    if (f === true) add("ok", byGr ? T(`Kopfgrößen ${wTxt(l)}, deine Rute braucht ${lo}–${hi} grain.`, `Head sizes ${wTxt(l)}; your rod needs ${lo}–${hi} grains.`) : T(`Gibt es in #${rod.w} (${wTxt(l)}).`, `Made in #${rod.w} (${wTxt(l)}).`));
    else if (f === false && upOk(l)) add("warn", T(`Gibt es nur in ${wTxt(l)}. Deine schnelle #${rod.w}-Rute verträgt aber auch #${rod.w + 1}, eine Klasse schwerer: ${grG(upW(l))}.`,
      `Only made in ${wTxt(l)}. Your fast #${rod.w} rod does handle #${rod.w + 1}, though, one size heavier: ${grG(upW(l))}.`));
    else if (f === false) {
      add("no", byGr ? T(`Kopfgrößen nur ${wTxt(l)}, deine Rute braucht ${lo}–${hi} grain.`, `Head sizes only ${wTxt(l)}; your rod needs ${lo}–${hi} grains.`) : T(`Gibt es nur in ${wTxt(l)}, deine Rute ist #${rod.w}.`, `Only made in ${wTxt(l)}; your rod is #${rod.w}.`) + upNo(l));
      fix = fixFor(l);
    } else add("unk", T("Der Hersteller nennt keine Klassen.", "The maker gives no line classes."));
    /* 3. Belastung: Keule gegen das Fenster */
    if (f !== false) {
      const ld = load(l), w = rod.w;
      K = ld.hx && ld.hx.g30p != null && !rod.two ? T("Belastung (geschätzt)", "Load (estimated)") : T("Belastung", "Load");
      /* Vom Hersteller für diese Klasse gebaut: Abweichung von der Norm ist Bauweise, Wirkung nach der Faustregel 1,5 m Schnur = eine Klasse */
      const ftM = f => n1(f * 0.3048, 1);
      if (ld.des) {
        const hv = ld.st !== "lo", n = Math.round(hv ? -ld.free : rod.gr.lo - ld.cw), eq = ld.eq, fc = fracClass(ld.cw), d = fc == null ? 0 : Math.abs(fc - w), fte = Math.round(hv ? 30 - 5 * d : 30 + 5 * d);
        const like = eq && eq !== w ? T(` und wiegt so viel wie #${eq}`, `, as heavy as a #${eq}`) : "";
        const why = l.heavy != null && l.heavy > 0 && hv ? T(`Der Hersteller baut sie bewusst ${heavyTxt(l.heavy)}.`, `The maker builds it ${heavyTxt(l.heavy)} on purpose.`)
          : T(`Der Hersteller verkauft sie für #${w}, das Mehrgewicht ist also seine Bauweise. Viele moderne Schnüre sind schwerer als die Norm.`, `The maker sells it for #${w}, so the extra weight is by design. Many modern lines run heavier than the standard.`);
        const eff = rod.two || d < 0.5 || d > 4 ? "" : hv
          ? T(` Sie lädt die Rute schon mit etwa ${ftM(fte)} m Schnur vor der Spitze so wie eine Norm-#${w} mit 9,1 m: gut, wenn wenig Schnur draußen ist, etwa bei kurzen Würfen, Rollwürfen und Spey-Würfen.`, ` It loads the rod with about ${fte} ft of line outside the tip the way a standard #${w} does with 30 ft: good when little line is out, as in short casts, roll casts and spey casts.`)
          : T(` Sie lädt die Rute erst mit etwa ${ftM(fte)} m Schnur vor der Spitze so wie eine Norm-#${w} mit 9,1 m: eher für weite Würfe.`, ` It only loads the rod with about ${fte} ft of line outside the tip the way a standard #${w} does with 30 ft: more for long casts.`);
        const an = [T("langsame", "slow"), T("mittlere", "medium")][rod.act];
        const tl = ld.tol === "yes" ? T(" Deine schnelle Rute verträgt das, bis eine Klasse mehr geht gut.", " Your fast rod handles that; up to one size more is fine.")
          : ld.tol === "top" ? T(" Das ist mehr als eine Klasse über der Norm. Auch bei schnellen Ruten nennen die Quellen ein bis zwei Klassen als Grenze.", " That is more than one size above the norm. Even for fast rods the sources name one to two sizes as the limit.")
          : ld.tol === "no" ? T(` Für deine ${an} Rute ist das eher zu viel: Mit einer schweren Schnur wirkt sie schwerfällig und träge.`, ` For your ${an} rod that is rather too much: a heavy line makes it feel heavy and sluggish.`) : "";
        add(ld.tol === "no" ? "warn" : "info", hv ? T(`Erste 9,1 m ${grG(n)} über der Norm${like}. `, `First 30 ft ${grG(n)} above the norm${like}. `) + why + eff + tl
          : T(`Erste 9,1 m ${grG(n)} leichter als die Norm${like}. Der Hersteller verkauft sie für #${w}, das ist also seine Bauweise.`, `First 30 ft ${grG(n)} lighter than the norm${like}. The maker sells it for #${w}, so this is by design.`) + eff);
      }
      else if (ld.st === "ok") add("ok", T(`Keule in der Norm: ${grG(ld.free)} frei für die Fliege.`, `Head within the norm: ${grG(ld.free)} left for the fly.`));
      else if (ld.st === "lo") add("warn", T(`Keule ${grG(rod.gr.lo - ld.cw)} leichter als die Norm deiner Rute.`, `Head ${grG(rod.gr.lo - ld.cw)} lighter than your rod's norm.`));
      else if (ld.st === "over") add("warn", T(`Keule ${grG(-ld.free)} über der Norm, noch innerhalb einer Klasse mehr${rod.up ? ` (#${w + 1})` : ""}.`, `Head ${grG(-ld.free)} above the norm, still within one class up${rod.up ? ` (#${w + 1})` : ""}.`));
      else if (ld.st === "max") {
        const eq = eqClass(ld.cw), byMaker = !rod.two || byCls(l);
        add(byMaker ? "warn" : "no", byMaker ? T(`Der Hersteller baut sie für #${w}, die Keule liegt aber ${grG(-ld.free)} über der Norm${eq ? ` und wiegt so viel wie #${eq}` : ""}. Sie lädt die Rute deutlich stärker.`, `The maker builds it for #${w}, but the head is ${grG(-ld.free)} above the norm${eq ? `, as heavy as a #${eq}` : ""}. It loads the rod much harder.`)
          : T(`Keule ${grG(-ld.free)} über der Norm, schwerer als eine Klasse mehr.`, `Head ${grG(-ld.free)} above the norm, heavier than one class up.`));
      }
      else if (ld.st === "na" && ld.hx && ld.hx.g30q) { const hx = ld.hx; add("unk", T(`Unklar: Der Hersteller nennt ${Math.round(hx.gr)} grain als Gewicht des ganzen Kopfs (${n1(hx.ft, hx.ft % 1 ? 1 : 0)} Fuß). Das ist so viel, wie die Norm für die ersten 9,1 m erlaubt; bei so langem Kopf wären die ersten 9,1 m dann weit leichter als die Norm. Ob die Angabe den ganzen Kopf oder die ersten 9,1 m meint, ist offen, deshalb keine Schätzung.`, `Unclear: the maker gives ${Math.round(hx.gr)} gr as the weight of the whole head (${hx.ft} ft). That is the most the standard allows for the first 30 ft; with a head this long, the first 30 ft would then be far lighter than the standard. Whether the figure means the whole head or the first 30 ft is open, so no estimate.`)); }
      else if (ld.st === "na") add("unk", T("Belastung nicht prüfbar: Hersteller und Norm messen verschieden (ganzer Kopf gegen die ersten 9,1 m).", "Load can't be checked: maker and norm measure differently (whole head vs the first 30 ft)."));
      else if (rod.two && !byCls(l) && l.hw && rod.gr) {
        const ks = Object.values(l.hw).map(x => Math.round(grOf(x))).filter(Boolean).sort((a, b) => a - b), below = ks.filter(k => k < rod.gr.lo).pop(), above = ks.find(k => k > rod.gr.hi);
        add("no", T(`Keine Kopfgröße im Fenster ${lo}–${hi} grain; die nächsten: ${[below, above].filter(Boolean).join(" und ")} grain.`, `No head size within ${lo}–${hi} grains; nearest: ${[below, above].filter(Boolean).join(" and ")} grains.`));
        if (!fix) fix = fixFor(l);
      } else add("unk", T("Der Hersteller nennt für diese Größe kein Gewicht.", "The maker gives no weight for this size."));
      /* Tipp: dieselbe Schnur eine Klasse leichter oder schwerer */
      if ((ld.st === "over" || ld.st === "max" || ld.st === "lo") && ld.tol !== "yes" && (!rod.two || byCls(l)) && rod.gr) {
        const w2 = ld.st === "lo" ? w + 1 : w - 1, c = cmpW(sizeOf(l, String(w2)));
        if (c != null && c >= rod.gr.lo && c <= rod.gr.hi) tip = T(`Wer es nach Norm will: Dieselbe Schnur in #${w2} liegt mit ${grG(c)} in der Norm deiner #${w}-Rute.`, `If you want it true to the standard: the same line in #${w2} sits within your #${w} rod's norm at ${grG(c)}.`);
      }
      /* Schnelle Einhandrute: geht dieselbe Schnur auch eine Klasse höher, oder ist sie dort schon zu schwer? */
      if (rod.over === 2 && rod.up && ld.cw != null) {
        const c = upW(l), e = c != null && c > rod.up.hi ? eqClass(c) : null;
        const t2 = c == null ? "" : c <= rod.up.hi ? T(`Auf deiner schnellen Rute geht diese Schnur auch in #${w + 1}, ${grG(c)}: für kurze Würfe, große Fliegen und Wind.`, `On your fast rod this line also works in #${w + 1}, ${grG(c)}: for short casts, big flies and wind.`)
          : T(`Nimm sie nicht noch eine Klasse höher: In #${w + 1} wiegt sie schon ${grG(c)}${e && e !== w + 1 ? `, so viel wie #${e}` : ""}.`, `Do not go up another size: in #${w + 1} it already weighs ${grG(c)}${e && e !== w + 1 ? `, as much as a #${e}` : ""}.`);
        if (t2) tip = (tip ? tip + " " : "") + t2;
      }
      /* 4. Aktion laut Hersteller */
      K = T("Aktion", "Action");
      if (l.a === "fast" && rod.act <= 1) add("warn", T(`Der Hersteller baut sie für schnelle Ruten, deine ist ${ACTN[rod.act]}.`, `The maker builds it for fast rods; yours is ${ACTN[rod.act]}.`));
      else if (l.a === "slow" && rod.act === 3) add("warn", T("Der Hersteller baut sie für langsame und mittlere Ruten, deine ist schnell.", "The maker builds it for slow and medium rods; yours is fast."));
      else if (l.a) add("ok", T("Passt zur Aktion deiner Rute.", "Suits your rod's action."));
    }
    const lvl = it.some(x => x.s === "no") ? "no" : it.some(x => x.s === "warn") ? "warn" : it.some(x => x.s === "info") ? "okm" : "ok";
    return {it, tip, fix, lvl};
  }
  function drawPick() {
    const el = $("#lgPl"); if (!el) return;
    const ws = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = D.map((l, i) => ({l, i})).filter(({l}) => (brand === "all" || l.b === brand) && ws.every(w => `${BR[l.b].n} ${l.n} ${l.s || ""} ${l.kd} ${l.k}`.toLowerCase().includes(w)))
      .sort((a, b) => a.l.n.localeCompare(b.l.n));
    const shown = ws.length || brand !== "all" ? hits.slice(0, 8) : [];
    el.innerHTML = shown.map(({l, i}) => `<li><button type="button" class="lg-pb${i === chk ? " on" : ""}" data-lg="chk" data-v="${i}" aria-pressed="${i === chk}"><b>${h(l.n)}</b><small>${h([BR[l.b].n, T(l.kd || l.k, l.k), wTxt(l)].filter(Boolean).join(" · "))}</small></button></li>`).join("")
      + (shown.length && shown.length < hits.length ? `<li class="rd-note">${h(T(`${hits.length - shown.length} weitere, Namen genauer eingeben`, `${hits.length - shown.length} more, type more of the name`))}</li>` : "")
      + (!shown.length ? `<li class="rd-note">${h(ws.length ? T("Keine Schnur gefunden.", "No line found.") : T(`${hits.length} Schnüre: Namen eintippen oder eine Marke wählen.`, `${hits.length} lines: type a name or pick a brand.`))}</li>` : "");
  }
  function drawCheck() {
    const l = chk != null ? D[chk] : null;
    fixCfg = null;
    if (!l) { $("#lgOut").innerHTML = `<div class="lg-lh"><h4>${h(T("Schnur prüfen", "Check a line"))}</h4></div><p class="rd-note">${h(T("Links eine Schnur suchen und antippen.", "Search for a line on the left and tap it."))}</p>`; return; }
    const c = checks(l), ld = load(l);
    const V = {ok: ["✓", "st-ok", T("Passt zu deiner Rute", "Fits your rod")], okm: ["✓", "st-ok", T("Passt zu deiner Rute, laut Hersteller", "Fits your rod, per the maker")], warn: ["!", "st-over", T("Passt mit Einschränkungen", "Fits with caveats")], no: ["✗", "st-max", T("Passt nicht zu deiner Rute", "Doesn't fit your rod")]}[c.lvl];
    const CK = {ok: "st-ok", warn: "st-over", no: "st-max", unk: "st-na", info: "st-hv"};
    const IC = {info: ["◆", T("so gebaut", "by design")], ok: ["✓", T("passt", "fits")], warn: ["!", T("Einschränkung", "caveat")], no: ["✗", T("passt nicht", "doesn't fit")], unk: ["?", T("unbekannt", "unknown")]};
    const meta = [BR[l.b].n, T(l.kd || l.k, l.k), dzTxt(l), wTxt(l)].filter(Boolean).join(" · ");
    fixCfg = c.fix;
    $("#lgOut").innerHTML = `<div class="lg-vd"><p class="lg-vk">${h(T("Prüfung für deine Rute:", "Check for your rod:"))} ${h(rod.name)}</p><h4>${h(l.n)}</h4><p class="lg-vm">${h(meta)}</p>
      <p class="lg-vv ${V[1]}"><i aria-hidden="true">${V[0]}</i>${h(V[2])}</p>
      <table class="lg-tab lg-ckt"><thead><tr><th scope="col">${h(T("Prüfpunkt", "Check"))}</th><th scope="col">${h(T("Ergebnis", "Result"))}</th><th scope="col">${h(T("Warum", "Why"))}</th></tr></thead><tbody>
        ${c.it.map(x => `<tr><th scope="row">${h(x.k)}</th><td><span class="lg-st ${CK[x.s]}"><i aria-hidden="true">${IC[x.s][0]}</i>${h(IC[x.s][1])}</span></td><td>${h(x.t)}</td></tr>`).join("")}
        <tr><th scope="row">${h(T("Passende Ruten", "Suits rods"))}</th><td colspan="2">${h(forTxt(chk) || "–")}</td></tr></tbody></table>
      ${c.tip ? `<p class="lg-tip">${h(c.tip)}</p>` : ""}
      ${c.fix ? `<button type="button" class="chip-btn lg-fix" data-lg="fix">${h(c.fix.line && Object.keys(c.fix).length === 1 ? T(`Kopf im Konfigurator auf ${c.fix.line === "skagit" ? "Skagit" : "Scandi"} stellen`, `Set the configurator to ${c.fix.line === "skagit" ? "Skagit" : "Scandi"}`)
        : c.fix.w != null && Object.keys(c.fix).length === 1 ? T(`Rute auf #${c.fix.w} stellen`, `Set the rod to #${c.fix.w}`) : T("Rute passend zur Schnur einstellen", "Set the rod to match this line"))}</button>` : ""}
      ${det(l, ld)}</div>`;
  }
  /* Wie viele Schnüre blieben mit dieser Wahl? (für blasse Knöpfe und fürs Lockern) */
  function count(over = {}, u = use) { const f = {...flt, ...over}; return D.filter(l => has(l, u) && okPart(l, f) && (!fit || fits(l) !== false) && (brand === "all" || l.b === brand)).length; }
  /* Passt die neue Wahl nicht zu den übrigen Filtern, die kleinste Menge davon zurücksetzen und es sagen */
  function relax(k) {
    note = ""; if (flt[k] === "all" || count()) return;
    const o = ["ty", "sy", "dz"].filter(x => x !== k && flt[x] !== "all"), sets = [["use"], ...o.map(x => [x]), ...o.map(x => ["use", x]), o, ["use", ...o]].filter(x => x.length);
    for (const f of [[], ["brand"], ["fit"]]) for (const st of (f.length ? [[], ...sets] : sets)) {
      const over = {}; st.filter(x => x !== "use").forEach(x => { over[x] = "all"; });
      const sb = brand, sf = fit; if (f[0] === "brand") brand = "all"; if (f[0] === "fit") { fit = false; brand = "all"; }
      if (count(over, st.includes("use") ? "any" : use)) {
        const names = []; if (st.includes("use")) { if (use !== "any") names.push(T("Einsatz", "use")); use = "any"; }
        Object.keys(over).forEach(x => { flt[x] = "all"; names.push(PART[x][0]); }); if (sb !== brand) names.push(T("Marke", "brand")); if (sf !== fit) names.push(T("Klasse", "weight"));
        if (names.length) note = T(`Mit den übrigen Filtern gab es keine Schnur. Auf „Alle“ gestellt: ${names.join(", ")}.`, `The other filters left no line. Set to “All”: ${names.join(", ")}.`);
        return;
      }
      brand = sb; fit = sf;
    }
  }
  function list() {
    const pool = D.map((l, i) => ({l, i})).filter(({l}) => has(l, use) && okPart(l));
    const inCls = pool.filter(({l}) => !fit || fits(l) !== false);
    const ls = inCls.filter(({l}) => brand === "all" || l.b === brand)
      .sort((p, q) => rank(q.l) - rank(p.l) || (fits(q.l) === true) - (fits(p.l) === true) || p.l.n.localeCompare(q.l.n));
    return {ls, hidden: pool.length - inCls.length};
  }
  const INFO_KEY = {ty: {SP: "SP"}, sy: {}, dz: {F: "F", I: "I", ST: "S", FS: "X"}};
  const infoOf = (k, v) => window.TAPER && TAPER.INFO[INFO_KEY[k][v] || v];
  /* Beispielschnur je Bauteil für die Zeichnung in der Übersicht: echte Schnüre mit Herstellermaßen */
  const EX = {WF: "RIO Premier Gold", DT: "RIO Premier Technical Trout DT", L: "Air Cel Level", TT: "Triangle Taper Classic", SP: "RIO InTouch Long Head Spey", SC: "RIO Elite Scandi Launch", SK: "RIO Elite Skagit Max Launch", EU: "Euro Nymph Competition",
    C: "RIO Premier Gold", H: "Sonar Deep Water Express Shooting Head", M: "RIO Elite Scandi MDC-Kit Long", V: "Scandi", F: "RIO Premier Gold", I: "RIO Elite Sub-Surface CamoLux", ST: "Wet Cel Sink Tip", FS: "RIO Premier Fathom"};
  const exOf = v => D.find(l => l.n === EX[v]);
  function infoCard(k, v) {
    const I = infoOf(k, v); if (!I) return "";
    return `<div class="tp-info"><p><b>${h(I.n)}.</b> ${h(I.d)}</p>${TAPER.gb(I)}</div>`;
  }
  /* Systemteile zur Wahl im Filter System: Runninglines, Wechselspitzen, Versi-/Polyleader */
  function sysPart() {
    const c = {H: "run", M: "tip", V: "lead"}[flt.sy]; if (!c) return "";
    const ps = PARTS.filter(p => p.c === c && (brand === "all" || p.b === brand)); if (!ps.length) return "";
    const t = {run: T("Dazu: Runninglines", "Add: running lines"), tip: T("Dazu: Wechselspitzen", "Add: interchangeable tips"), lead: T("Versi- und Polyleader", "VersiLeaders and polyleaders")}[c];
    return `<details class="lg-parts-l"${c === "lead" ? " open" : ""}><summary>${h(t)} <span>${ps.length}</span></summary><ul>${ps.map(p => `<li><b>${h(p.n)}</b> <small>${h(BR[p.b].n)}</small><br>${h(T(p.de, p.en))}</li>`).join("")}</ul></details>`;
  }
  /* Dieselbe Auswahl für die andere Rutenart (Skagit an der Einhandrute und so weiter): Zahl und Knopf, der die Rute umstellt */
  function otherRod() {
    fixCfg = null; if (["ty", "sy", "dz"].every(k => flt[k] === "all") || !["SP", "SC", "SK"].includes(flt.ty) && !["H", "M"].includes(flt.sy)) return "";
    const o = D.filter(l => okPart(l) && (brand === "all" || l.b === brand) && !has(l, "any")); if (!o.length) return "";
    fixCfg = fixFor(o[0]);
    return `<p class="rd-note">${h(rod.two ? T(`${o.length} weitere sind für Einhandruten.`, `${o.length} more are for single-hand rods.`) : T(`${o.length} weitere sind für Zweihand- und Switch-Ruten.`, `${o.length} more are for two-hand and switch rods.`))} <button type="button" class="linkbtn" data-lg="fix">${h(T("Rute umstellen", "Change the rod"))}</button></p>`;
  }
  /* Nichts gefunden: die kleinste Lockerung (Marke, Klasse, Einsatz) suchen, die Treffer bringt, und als Knopf anbieten; hilft keine, passt die Rutenart nicht */
  const LOOSE = ["brand", "fit", "use"];
  function loosened() {
    const on = {brand: brand !== "all", fit, use: use !== "any"}, ks = LOOSE.filter(k => on[k]);
    const sets = ks.map(k => [k]).concat(ks.flatMap((a, i) => ks.slice(i + 1).map(b => [a, b])), ks.length > 2 ? [ks] : []);
    for (const s of sets) {
      const n = D.filter(l => has(l, s.includes("use") ? "any" : use) && okPart(l) && (!fit || s.includes("fit") || fits(l) !== false) && (brand === "all" || s.includes("brand") || l.b === brand)).length;
      if (n) return {s, n};
    }
    return null;
  }
  function emptyTxt() {
    const lo = loosened();
    if (lo) {
      const NM = {brand: () => T(`die Marke ${BR[brand].n}`, `the brand ${BR[brand].n}`), fit: () => rod.two ? T("das grain-Fenster deiner Rute", "your rod's grain window") : T(`die Klasse #${rod.w}`, `weight #${rod.w}`),
        use: () => { const t = inGrp(use) ? USES[+use.slice(1)][0] : UN[use] || use; return T(`den Einsatz „${t}“`, `the use “${t}”`); }};
      const without = lo.s.map(k => NM[k]()).join(T(" und ", " and "));
      return `<p class="rd-note">${h(T(`Zu dieser Auswahl gibt es keine Schnur. Ohne ${without} ${lo.n === 1 ? "ist es eine" : `sind es ${lo.n}`}.`, `No line matches this choice. Without ${without} there ${lo.n === 1 ? "is one" : `are ${lo.n}`}.`))}</p><button type="button" class="chip-btn lg-fix" data-lg="loose" data-v="${lo.s.join(",")}">${h(lo.n === 1 ? T("Diese Schnur zeigen", "Show this line") : T(`Diese ${lo.n} Schnüre zeigen`, `Show these ${lo.n} lines`))}</button>`;
    }
    const ot = D.find(l => okPart(l) && (brand === "all" || l.b === brand)) || D.find(l => okPart(l));
    if (!ot) return `<p class="rd-note">${h(T("Diese Kombination aus Typ, System und Dichte gibt es bei keinem der Hersteller.", "None of the makers offers this combination of type, system and density."))}</p>`;
    fixCfg = fixFor(ot);
    return `<p class="rd-note">${h(rod.two ? T("Für deine Zweihand- oder Switch-Rute gibt es das nicht.", "Not made for your two-hand or switch rod.") : T("Für deine Einhandrute gibt es das nicht.", "Not made for your single-hand rod."))}</p><button type="button" class="chip-btn lg-fix" data-lg="fix">${h(T("Rute passend einstellen", "Set a matching rod"))}</button>`;
  }
  /* ---------- Taper erklärt: Zeichnung, Text und Filterknopf je Typ, System und Dichte ---------- */
  function drawTaper() {
    const card = (k, v) => { const I = infoOf(k, v), l = exOf(v); if (!I || !l) return "";
      let tp = TAPER.of(l)[0]; const n = D.filter(x => x[k].includes(v)).length;
      /* Versi-/Polyleader: 10 Fuß (3 m) sinkender Leader an der Schlaufe vor dem Kopf */
      if (v === "V") tp = {...tp, p: tp.s.length, s: tp.s.concat([["V", 10, .3, .1, "S"]])};
      return `<article class="tp-card"><h5><b>${h(I.t)}</b> ${h(I.n.toLowerCase().startsWith(I.t.toLowerCase() + ":") ? I.n.slice(I.t.length + 2) : I.n)}</h5>${TAPER.draw(l, tp, {plain: 1, max: k === "ty" ? 95 : 0})}<p class="tp-z">${h(T("Gezeichnet: ", "Drawn: ") + l.n)}${v === "V" ? h(T(" mit 3 m Polyleader", " with a 10 ft polyleader")) : ""}${TAPER.headFt(tp) ? " · " + h(TAPER.len(TAPER.headFt(tp))) : ""}</p>
        <p>${h(I.d)}</p>${TAPER.gb(I)}<button type="button" class="linkbtn" data-lg="show" data-v="${k}:${v}">${h(T(`${n} Schnüre zeigen →`, `Show ${n} lines →`))}</button></article>`; };
    const sec = (k, t, sub) => `<h4>${h(t)}</h4><p class="rd-note">${h(sub)}</p><div class="tp-cards">${PART[k][1].slice(1).map(([v]) => card(k, v)).join("")}</div>`;
    $("#lgOut").innerHTML = `<div class="tp-all">
      <p class="tp-key">${h(T("Links die Runningline (gekürzt), rechts die Spitze. Dicke überhöht.", "Running line on the left (shortened), tip on the right. Thickness exaggerated."))} <span><u class="tp-f"></u>${h(T("schwimmt", "floats"))}</span> <span><u class="tp-h"></u>Hover</span> <span><u class="tp-i"></u>Intermediate</span> <span><u class="tp-d"></u>${h(T("sinkt", "sinks"))}</span></p>
      ${sec("ty", T("Typ: Verlauf der Schnur", "Type: how the line tapers"), T("Alle im gleichen Maßstab, so siehst du die Kopflängen im Vergleich.", "All to the same scale, so you can compare head lengths."))}
      ${sec("sy", T("System: aus wie vielen Teilen", "System: how many parts"), T("Jede Zeichnung füllt die Breite, die Maßstäbe unterscheiden sich.", "Each drawing fills the width, so the scales differ."))}
      ${sec("dz", T("Dichte: wo und wie schnell sie sinkt", "Density: where and how fast it sinks"), T("ips = Zoll pro Sekunde, 1 ips sind etwa 2,5 cm pro Sekunde.", "ips = inches per second."))}</div>`;
  }
  function drawOut() {
    const {ls, hidden} = list(), max = all ? ls.length : 8, vis = ls.slice(0, max);
    /* Ohne eigene Wahl: die erste vergleichbare Schnur in die Belastungsanzeige */
    if (!picked || !vis.some(x => x.i === sel)) { const c = vis.find(x => load(x.l).cw != null) || vis[0]; sel = c ? c.i : null; picked = false; }
    const more = otherRod(), sysBox = sysPart(), only = ["ty", "sy", "dz"].filter(k => flt[k] !== "all");
    const cnt = brand === "all" && ls.length ? " · " + Object.keys(BR).map(b => [BR[b].n, ls.filter(x => x.l.b === b).length]).filter(x => x[1]).map(x => x.join(" ")).join(" · ") : "";
    $("#lgOut").innerHTML = `${only.map(k => infoCard(k, flt[k])).join("")}${note ? `<p class="lg-tip">${h(note)}</p>` : ""}<div class="lg-lh"><h4>${h(T(`${ls.length} passende ${ls.length === 1 ? "Schnur" : "Schnüre"}`, `${ls.length} matching ${ls.length === 1 ? "line" : "lines"}`))}</h4><span>${h(T("sortiert für deine Rute", "sorted for your rod") + cnt)}</span></div>
      ${ls.length ? `<div class="lg-tw"><table class="lg-tab"><thead><tr><th scope="col">${h(T("Schnur", "Line"))}</th><th scope="col" class="c-o">${h(T("Typ", "Type"))}</th><th scope="col" class="c-o">${h(T("Dichte", "Density"))}</th><th scope="col">${h(T("Passende Ruten", "Suits rods"))}</th><th scope="col" class="c-o">${h(rod.two ? T("Kopf", "Head") : T(`Keule #${rod.w}`, `Head #${rod.w}`))}</th><th scope="col">${h(T("Belastung", "Load"))}</th></tr></thead>
        <tbody>${vis.map(({l, i}) => row(l, i)).join("")}</tbody></table></div>` : `${emptyTxt()}`}
      ${ls.length > max ? `<button type="button" class="linkbtn lg-more" data-lg="more">${h(T(`Alle ${ls.length} zeigen`, `Show all ${ls.length}`))}</button>` : ""}
      ${hidden && fit && ls.length ? `<p class="rd-note">${h(T(`${hidden} weitere gibt es nicht in deiner Klasse.`, `${hidden} more are not made in your weight.`))} <button type="button" class="linkbtn" data-lg="fit" data-v="0">${h(T("Trotzdem zeigen", "Show them anyway"))}</button></p>` : ""}${ls.length ? more : ""}${sysBox}`;
  }
  /* ---------- Gewichte: Rute, was sie trägt, Keule der gewählten Schnur, Rest für die Fliege ---------- */
  const W = LINE_DATA.weights || {rods: [], flies: []};
  /* Rutengewicht: Schätzformel je Rutentyp aus den Herstellerangaben, dazu die Spanne ähnlicher Modelle */
  function rodWeight() {
    const F = W.fit && W.fit[rod.type]; if (!F) return null;
    const est = Math.max(35, Math.round(F.c[0] + F.c[1] * rod.len + F.c[2] * rod.w));
    const out = rod.len < F.len[0] - 0.25 || rod.len > F.len[1] + 0.25 || rod.w < F.w[0] || rod.w > F.w[1];
    const near = W.rods.filter(r => r.type === rod.type && Math.abs(r.len - rod.len) <= 0.5 && r.w === rod.w).map(r => r.g).sort((a, b) => a - b);
    return {est, res: F.res, n: F.n, mk: F.mk, out, near: near.length >= 2 ? [near[0], near[near.length - 1], near.length] : null};
  }
  /* ---------- Belastungsanzeige: Fenster der Rute, Keule, Rest für die Fliege, Reserve einer Klasse ---------- */
  function drawWt() {
    const rw = rodWeight(), win = rod.gr, up = upOf(), est = !rod.up, l = sel != null ? D[sel] : null, ld = l ? load(l) : {st: "none", cw: null}, hx = ld.hx, cw = ld.cw;
    const oz = g => n1(g / 28.35, 1);
    const wl = $("#rodWline");
    if (wl) wl.innerHTML = rw ? `${h(T("Gewicht", "Weight"))} <b>${h(T(`etwa ${rw.est} g`, `about ${oz(rw.est)} oz`))}</b> <span>(${h(T(`${oz(rw.est)} oz, geschätzt aus Herstellerangaben`, `${rw.est} g, estimated from maker data`))})</span>` : "";
    if (!win) { $("#lgWt").innerHTML = ""; return; }
    const winTxt = rod.two ? T(`Kopf ${Math.round(win.lo)}–${Math.round(win.hi)} grain (${n1(win.lo / GR, 1)}–${n1(win.hi / GR, 1)} g)${rod.type === "spey" ? (rod.line === "scandi" ? ", Scandi eher am unteren Ende" : ", Skagit") : ""}`, `head ${Math.round(win.lo)}–${Math.round(win.hi)} grains${rod.type === "spey" ? (rod.line === "scandi" ? ", Scandi towards the low end" : ", Skagit") : ""}`)
      : T(`${win.lo}–${win.hi} grain (${n1(win.lo / GR, 1)}–${n1(win.hi / GR, 1)} g) auf den ersten 9,1 m Schnur (AFFTA #${rod.w})`, `${win.lo}–${win.hi} grains on the first 30 ft of line (AFFTA #${rod.w})`);
    /* Rutenaktion (nur Einhand): schnell = eine Klasse mehr ist nutzbar, langsam und mittel = keine Reserve über der Norm */
    const fast = rod.over === 2 && !!up, noUp = rod.over === 0, res = noUp ? null : up;
    const actTxt = noUp ? (rod.act === 0 ? T("Langsame Aktion: bei der Klasse bleiben, schwerer wirkt sie träge.", "Slow action: stay with the rod's size; heavier makes it sluggish.") : T("Mittlere Aktion: bei der Klasse bleiben, schwerer wirkt sie träge.", "Medium action: stay with the rod's size; heavier makes it sluggish.")) : "";
    const upG = up ? n1(up.hi / GR, 1) : "", upTxt = noUp ? actTxt : !up ? "" : est ? (fast ? T(`Schnelle Aktion: verträgt auch etwas mehr, geschätzt bis ${Math.round(up.hi)} grain (${upG} g)`, `Fast action: also handles a little more, estimated up to ${Math.round(up.hi)} grains`)
      : T(`eine Klasse schwerer: geschätzt bis ${Math.round(up.hi)} grain (${upG} g)`, `one class heavier: estimated up to ${Math.round(up.hi)} grains`)) : fast ? T(`Schnelle Aktion: verträgt auch #${rod.w + 1}, bis ${Math.round(up.hi)} grain (${n1(up.hi / GR, 1)} g)`, `Fast action: also handles #${rod.w + 1}, up to ${Math.round(up.hi)} grains`) : T(`eine Klasse schwerer (#${rod.w + 1}): bis ${Math.round(up.hi)} grain (${n1(up.hi / GR, 1)} g)`, `one class heavier (#${rod.w + 1}): up to ${Math.round(up.hi)} grains`);
    const big = cw == null ? `<p class="lg-big na">${h(!l ? T("Keine Schnur bei dieser Auswahl.", "No line for this choice.")
        : hx ? (rod.two ? T("Nicht vergleichbar: Der Hersteller nennt hier die ersten 9,1 m, das Fenster der Rute gilt für den ganzen Kopf.", "Not comparable: the maker gives the first 30 ft here, the rod window covers the whole head.")
          : T("Nicht vergleichbar: Der Hersteller nennt nur die ganze Keule, das Fenster der Rute gilt für die ersten 9,1 m.", "Not comparable: the maker only gives the whole head, the rod window covers the first 30 ft."))
        : T("Der Hersteller nennt für diese Größe kein Gewicht.", "The maker gives no weight for this size."))}</p>`
      : `<p class="lg-big">${ld.free >= 0 ? `<b>${h(grG(ld.free))}</b> ${h(T("frei für die Fliege", "left for the fly"))}` : `<b>${h(grG(-ld.free))}</b> ${h(T("über der Norm", "above the norm"))}`}
        ${noUp ? "" : ld.freeUp != null ? `<span>${h(fast ? (ld.freeUp > 0 ? T(`Eine Klasse mehr verträgt sie: ${grG(ld.freeUp)} frei`, `It handles one size more: ${grG(ld.freeUp)} free`) : T("Mehr als eine Klasse über der Norm, auch für eine schnelle Rute viel.", "More than one size above the norm, a lot even for a fast rod.")) : ld.freeUp > 0 ? T(`Mit einer Klasse Reserve: ${grG(ld.freeUp)} frei`, `With one class of reserve: ${grG(ld.freeUp)} free`) : T("Auch eine Klasse schwerer bleibt nichts.", "Nothing left even one class heavier."))}</span>` : ""}</p>`;
    /* Balken ab null: Keule (blau), frei (orange) oder überladen (rot), Reserve (schraffiert); Striche = Fenster, gestrichelt = eine Klasse mehr */
    const top = res ? res.hi : win.hi, max = Math.max(top, cw || 0) * 1.08, pc = v => (Math.min(v, max) / max * 100).toFixed(2) + "%";
    let bar = "";
    if (cw != null) {
      const a = Math.max(cw, win.hi);
      bar += `<i class="wl" style="width:${pc(Math.min(cw, win.hi))}"></i>`;
      const ot = fast ? Math.min(cw, up.hi) : win.hi;
      bar += cw > win.hi ? (ot > win.hi ? `<i class="wt" style="left:${pc(win.hi)};width:${pc(ot - win.hi)}"></i>` : "") + (cw > ot ? `<i class="wo" style="left:${pc(ot)};width:${pc(cw - ot)}"></i>` : "") : `<i class="wf" style="left:${pc(cw)};width:${pc(win.hi - cw)}"></i>`;
      if (res && top > a) bar += `<i class="wr" style="left:${pc(a)};width:${pc(top - a)}"></i>`;
    } else bar += `<i class="wn" style="left:${pc(win.lo)};width:${pc(win.hi - win.lo)}"></i>`;
    bar += `<b style="left:${pc(win.lo)}"></b><b style="left:${pc(win.hi)}"></b>${res ? `<b class="bu" style="left:${pc(res.hi)}"></b>` : ""}`;
    const unit = rod.two ? T("Kopfgewicht in grain", "head weight in grains") : T("Gewicht der ersten 9,1 m in grain", "weight of the first 30 ft in grains");
    const fl = (W.flies || []).map(f => `${T(f.de, f.en)} ${n1(f.g, f.g < 1 ? 2 : 1)} g`).join(" · ");
    $("#lgWt").innerHTML = `<div class="lg-wh"><h4>${h(T("Belastung der Rute", "Rod load"))}</h4>${pill(ld, true)}</div>${big}
      <div class="wt-bar" role="img" aria-label="${h(T("Keule gegen das Fenster der Rute", "Head against the rod window"))}: ${h(cw == null ? "–" : grG(cw))}">${bar}</div>
      <div class="wt-scale" aria-hidden="true"><span>0</span><span style="left:${pc((win.lo + win.hi) / 2)}">#${rod.w}</span>${res ? `<span style="left:${pc(res.hi)}">${est ? "+1" : `#${rod.w + 1}`}</span>` : ""}</div>
      <div class="wt-leg"><span><i class="wl"></i>${h(T("Keule", "Head"))}</span><span><i class="wf"></i>${h(T("frei nach Norm", "free by the norm"))}</span>${fast && cw > win.hi ? `<span><i class="wt"></i>${h(T("über der Norm, verträgt die schnelle Rute", "above the norm, fine for the fast rod"))}</span>` : ""}${!fast || cw > up.hi ? `<span><i class="wo"></i>${h(fast ? T("mehr als eine Klasse darüber", "more than one class above") : T("über der Norm", "above the norm"))}</span>` : ""}${res && (cw == null || cw < res.hi) ? `<span><i class="wr"></i>${h(fast ? T("verträgt sie auch: bis eine Klasse schwerer", "also fine: up to one class heavier") : T("Reserve bis eine Klasse schwerer", "reserve up to one class heavier"))}</span>` : ""}<span>${h(unit)}</span></div>
      <dl>
        <dt>${h(T("Rutengewicht", "Rod weight"))}</dt><dd>${rw ? `${h(T(`etwa ${rw.est} g`, `about ${oz(rw.est)} oz`))} <span>(${h(T(`${oz(rw.est)} oz, meist ± ${rw.res} g`, `${rw.est} g, usually ± ${rw.res} g`))})</span>
          <br><span>${h(rw.near ? T(`${rw.near[2]} ähnliche Modelle: ${rw.near[0]}–${rw.near[1]} g`, `${rw.near[2]} similar models: ${rw.near[0]}–${rw.near[1]} g`)
            : rw.out ? T("außerhalb der Herstellerdaten, nur grob geschätzt", "outside the maker data, only a rough estimate") : T(`geschätzt aus ${rw.n} Ruten von ${rw.mk} Herstellern`, `estimated from ${rw.n} rods by ${rw.mk} makers`))}</span>` : "–"}</dd>
        <dt>${h(T("Die Rute trägt", "The rod carries"))}</dt><dd>${h(winTxt)}${upTxt ? `<br><span>${h(upTxt)}</span>` : ""}</dd>
        <dt>${h(T("Keule", "Head"))}</dt><dd>${l ? `${h(l.n)}${hx ? `<br><span>${h(hwVal(hx))}</span>` : ""}` : "–"}</dd>
      </dl>
      <p class="rd-note">${h(T("Frei = Obergrenze des Fensters minus Keule, rein rechnerisch; Reserve = Obergrenze eine Klasse höher minus Keule. Die Schnurklasse wiegt nur die Schnur, die Fliege zählt nicht mit. Für große Streamer nimmt man meist eine Klasse schwerer, beim Skagit einen schwereren Kopf oder eine schwerere Sinkspitze.",
        "Free = upper limit of the window minus the head, plain arithmetic; reserve = upper limit one class up minus the head. The line class weighs only the line; the fly is not included. For big streamers go one line size up; with Skagit use a heavier head or a heavier sink tip."))}${fl ? " " + h(T("Zum Vergleich: ", "For comparison: ")) + h(fl) + "." : ""}</p>`;
  }
  /* Neuer Einsatz ohne Treffer mit den Bauteil-Filtern: diese zurücksetzen */
  function unzero() { if (count()) return; const ks = ["ty", "sy", "dz"].filter(k => flt[k] !== "all"); if (!ks.length) return; ks.forEach(k => { flt[k] = "all"; }); note = T(`Mit den übrigen Filtern gab es keine Schnur. Auf „Alle“ gestellt: ${ks.map(k => PART[k][0]).join(", ")}.`, `The other filters left no line. Set to “All”: ${ks.map(k => PART[k][0]).join(", ")}.`); }
  const draw = () => { drawCtl(); if (mode === "check") { sel = chk; drawCheck(); } else if (mode === "taper") drawTaper(); else drawOut(); drawWt(); $("#lgWt").classList.toggle("hidden", mode === "taper"); };

  box.addEventListener("change", e => { const s = e.target.closest("[data-lgs]"); if (!s) return; const k = s.dataset.lgs; choose(k, s.value); const n = box.querySelector(`[data-lgs="${k}"]`); if (n) n.focus({preventScroll: true}); });
  box.addEventListener("click", e => { const b = e.target.closest("[data-lg]"); if (b && !b.disabled) choose(b.dataset.lg, b.dataset.v); });
  function choose(k, v) {
    if (k === "torod" && window.rodMenu && smNarrow()) { rodMenu.open(true, true); return; }
    if (k === "torod") { const c = $("#rodCtl"); for (let d = c.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true; c.scrollIntoView({behavior: "smooth", block: "start"}); return; }
    if (k !== "pick" && k !== "more" && k !== "mode") note = "";
    /* neuer Ort: erst alles dort zeigen („Egal“), dann eingrenzen */
    if (k === "grp") { use = +v < 0 ? "any" : "g" + v; all = false; unzero(); }
    else if (k === "use") { use = v; all = false; unzero(); }
    else if (flt[k]) { flt[k] = v; all = false; relax(k); }
    else if (k === "show") { const [f, x] = v.split(":"); mode = "find"; flt.ty = flt.sy = flt.dz = "all"; flt[f] = x; all = false; relax(f); draw(); $("#lgOut").scrollIntoView({block: "start"}); return; }
    else if (k === "brand") { brand = v; all = false; }
    else if (k === "loose") { const s = v.split(","); if (s.includes("brand")) brand = "all"; if (s.includes("fit")) fit = false; if (s.includes("use")) use = "any"; all = false; }
    else if (k === "fit") fit = v === "1"; else if (k === "more") all = true;
    else if (k === "pick") { sel = +v; picked = true; }
    else if (k === "mode") { mode = v; if (mode === "check" && chk == null) chk = sel; if (mode === "check" && chk != null) q = D[chk].n; if (mode === "find" && chk != null) { sel = chk; picked = true; } }
    else if (k === "check") { mode = "check"; chk = +v; q = D[chk].n; }
    else if (k === "chk") { chk = +v; q = D[chk].n; }
    else if (k === "fix") { if (fixCfg && window.rodSet) rodSet(fixCfg); return; }
    draw();
  }
  box.addEventListener("input", e => { if (e.target.id === "lgQ") { q = e.target.value; drawPick(); } });
  host.addEventListener("rod-change", e => { rod = e.detail; draw(); });
  draw();
  sideMenu({name: T("Auswahl", "Selection"), panel: $("#lgCtl"), closeOn: "[data-lg=torod],[data-lg=chk],[data-lg=mode]", tags: () => [rod.name].concat(mode === "check" ? [chk != null && D[chk] ? D[chk].n : ""] : mode === "taper" ? [] :
    [...$("#lgCtl").querySelectorAll(".seg .on")].filter(b => b.dataset.lg !== "fit" && !/^(all|any|-1|g-?\d+)$/.test(b.dataset.v)).map(b => b.textContent))});
  /* Suche: die Schnur für die eingestellte Rute prüfen (die Rute bleibt, der Ratgeber sagt, ob und warum nicht) */
  window.lineGuideShow = i => {
    const l = D[i]; if (!l) return null; if (window.rodPart) rodPart("line");
    mode = "check"; chk = i; q = l.n; draw();
    const el = $("#lgOut");
    for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    return el;
  };
})();
