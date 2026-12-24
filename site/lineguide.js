"use strict";
/* Schnur-Ratgeber im Ruten-Konfigurator: fragt, was und wie tief gefischt wird, und zeigt passende Schnüre von RIO,
   Scientific Anglers und Vision. Die Rute oben im Konfigurator filtert Klasse (oder grain-Fenster) und sortiert nach Aktion.
   Daten: line-data.js, gebaut aus build/lines-*.json (Herstellerseiten). Quellen stehen im Quellen-Verzeichnis. */
(function lineGuide() {
  const host = $("#tab-rod"), box = $("#lineGuide"); if (!host || !box || typeof LINE_DATA === "undefined") return;
  const D = LINE_DATA.lines, BR = LINE_DATA.brands;
  const h = s => esc(String(s ?? ""));
  addSrc("rod", D.map(l => [`${BR[l.b].n}: ${l.n}`, l.url]).concat((LINE_DATA.weights && LINE_DATA.weights.src) || []));

  /* Was fischst du? Jede Wahl ist ein Einsatz-Schlagwort aus den Daten */
  const USES = [
    [T("Fluss", "River"), [["trout-dry", T("Trockenfliege", "Dry fly")], ["trout-nymph", T("Nymphe", "Nymph")], ["indicator", T("Nymphe mit Bissanzeiger", "Nymph under an indicator")],
      ["euro", T("Euro-Nymphing", "Euro nymphing")], ["small-stream", T("Kleiner Bach", "Small stream")], ["streamer", T("Streamer", "Streamers")]]],
    [T("See und Raubfisch", "Lake and predators"), [["stillwater", T("See und Teich", "Lakes and ponds")], ["pike-musky", T("Hecht", "Pike")], ["bass", T("Barsch und Popper", "Bass and poppers")], ["carp", T("Karpfen", "Carp")]]],
    [T("Meer", "Sea"), [["salt-cold", T("Küste: Meerforelle, Wolfsbarsch", "Coast: sea trout, sea bass, stripers")], ["salt-tropical", T("Tropen: Bonefish, Permit, Tarpun", "Tropics: bonefish, permit, tarpon")]]],
    [T("Zweihand und Spey", "Two-hand and spey"), [["skagit", T("Skagit-Kopf", "Skagit head")], ["scandi", T("Scandi-Kopf", "Scandi head")], ["trout-spey", T("Trout Spey und Switch", "Trout spey and switch")],
      ["single-hand-spey", T("Spey mit der Einhandrute", "Spey casts with a single-hand rod")]]]
  ].map(([t, us]) => [t, us.filter(([u]) => D.some(l => has(l, u)))]).filter(([, us]) => us.length);
  function has(l, u) { return l.u.includes(u) || (u === "trout-spey" && l.u.includes("switch")); }
  const TWO = ["skagit", "scandi", "trout-spey"];
  const DEPTH = [["all", T("Alle", "All")], ["F", T("Oberfläche", "Surface")], ["I", T("Knapp darunter", "Just below")], ["S", T("Tief", "Deep")]];
  const DZ = {F: T("schwimmend", "floating"), I: T("Intermediate", "intermediate"), S: T("sinkend", "sinking")};
  const depthOf = l => l.dz || [];

  /* sel = Schnur in der Belastungsanzeige; picked = vom Nutzer gewählt (sonst nimmt der Ratgeber die beste vergleichbare) */
  let use = null, depth = "all", fit = true, brand = "all", all = false, sel = null, picked = false;
  /* mode: "find" = Schnur finden, "check" = eine bestimmte Schnur für die Rute prüfen (chk = Schnur, q = Suchtext) */
  let mode = "find", chk = null, q = "", fixCfg = null;
  let rod = window.rodNow ? rodNow() : {type: "single", w: 5, act: 2, two: false, gr: null, name: ""};
  /* Vorschlag aus der Rute, solange nichts gewählt ist oder die Wahl nicht zur Rute passt */
  const fromRod = r => r.type === "euro" ? "euro" : r.type === "spey" ? r.line : r.type === "switch" ? "trout-spey" : r.w <= 3 ? "small-stream" : r.w >= 9 ? "salt-tropical" : r.w >= 7 ? "streamer" : "trout-dry";
  const okForRod = u => rod.two ? TWO.includes(u) : !TWO.includes(u);
  const avail = u => USES.some(([, us]) => us.some(([k]) => k === u));
  const grpOf = u => Math.max(0, USES.findIndex(([, us]) => us.some(([k]) => k === u)));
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
    s += st === "ok" ? 0.5 : ld0.des ? (st === "max" ? -0.6 : -0.3) : st === "lo" ? -0.5 : st === "over" ? -1 : st === "max" ? -2 : 0;
    return s - l.u.length * 0.05;
  }
  const rg = (a, pre = "", post = "") => a[0] === a[1] ? `${pre}${a[0]}${post}` : `${pre}${a[0]}–${pre}${a[1]}${post}`;
  const wTxt = l => l.w ? rg(l.w, "#") : l.gr ? `${l.gr[0]}–${l.gr[1]} grain` : l.g ? `${l.g[0]}–${l.g[1]} g` : "";
  /* Keulengewicht passend zur Rute: Einhand nach Klasse, Zweihand die Größe im grain-Fenster (nächste zur Mitte) */
  const grOf = x => x.gr != null ? x.gr : x.g != null ? x.g * GR : null;
  /* Vergleichbares Gewicht: Einhand die ersten 9,1 m, Zweihand der ganze Kopf */
  const cmpW = hx => !hx || !rod.gr ? null : rod.two ? (hx.base !== "30" ? hx.gr : null) : (hx.g30 != null ? hx.g30 : null);
  function headFor(l) {
    if (!l.hw) return null;
    const sz = Object.entries(l.hw).map(([k, x]) => { const base = x.base || l.base, gr = grOf(x); return {k, gr, ft: x.ft, base, g30: x.g30 != null ? x.g30 : base === "30" ? gr : null, g30e: x.g30e, g30p: x.g30p, g30q: x.g30q, body: x.body, tip: x.tip}; }).filter(x => x.gr);
    if (!rod.two || l.byClass) return sz.find(x => x.k === String(rod.w)) || null;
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
    : `${grG(x.gr)}${x.ft ? T(`, ${n1(x.ft, x.ft % 1 ? 1 : 0)} Fuß`, `, ${x.ft} ft`) : ""}${x.g30e ? T(", Kopf kürzer als 9,1 m, zählt ganz", ", head shorter than 30 ft, counts in full") : x.g30p != null ? T(`, erste 9,1 m etwa ${Math.round(x.g30)} grain (geschätzt)`, `, first 30 ft about ${Math.round(x.g30)} gr (estimated)`) : x.g30 ? T(`, erste 9,1 m ${Math.round(x.g30)} grain`, `, first 30 ft ${Math.round(x.g30)} gr`) : ""}`;
  /* Schätzung der ersten 9,1 m: wie genau sie bei Schnüren mit beiden Angaben trifft */
  const EST = LINE_DATA.est || [];
  const estTxt = x => { const e = EST[x.g30p]; if (!e) return ""; return T(`Geschätzt: Der Hersteller nennt nur den ganzen Kopf (${n1(x.ft, x.ft % 1 ? 1 : 0)} Fuß, ${Math.round(x.gr)} grain). Die ersten 9,1 m sind daraus nach Länge umgerechnet. Bei ${e.n} Schnurgrößen, für die Hersteller beides nennen, liegt so eine Schätzung meist zwischen −${-e.lo} % und +${e.hi} % vom echten Wert.`,
    `Estimated: the maker only gives the whole head (${x.ft} ft, ${Math.round(x.gr)} gr). The first 30 ft are worked out from it by length. Across ${e.n} line sizes where makers give both, such an estimate usually lands between −${-e.lo} % and +${e.hi} % of the real value.`); };
  const hwTxt = (l, x) => x ? `${x.base === "30" ? T("Gewicht", "Weight") : T("Keule", "Head")} ${rod.two && !l.byClass ? x.k + " gr" : "#" + rod.w}: ${hwVal(x)}` : "";
  const FR = {0.25: "¼", 0.5: "½", 0.75: "¾", 1: "1", 1.5: "1½", 2: "2", 2.5: "2½"};
  const heavyTxt = x => x === 0 ? T("nach AFFTA-Norm", "true to AFFTA") : T(`${FR[x] || x} ${x > 1 ? "Klassen" : "Klasse"} schwerer als die Norm`, `${FR[x] || x} ${x > 1 ? "sizes" : "size"} heavier than the standard`);
  /* Belastung: Keule gegen das Fenster der Rute (Einhand die ersten 9,1 m, Zweihand der ganze Kopf) */
  function load(l) {
    const hx = headFor(l), cw = cmpW(hx), win = rod.gr, up = rod.up;
    if (cw == null) return {hx, cw: null, st: hx ? "na" : "none"};
    const st = cw < win.lo ? "lo" : cw <= win.hi ? "ok" : up && cw <= up.hi ? "over" : "max";
    /* mk: der Hersteller verkauft genau diese Größe für die Klasse der Rute. Dann ist mehr oder weniger Gewicht als die Norm seine Bauweise, keine Fehlwahl */
    const mk = !rod.two || !!l.byClass, des = mk && st !== "ok";
    return {hx, cw, st, mk, des, eq: des ? eqClass(cw) : null, free: win.hi - cw, freeUp: up ? up.hi - cw : null};
  }
  const ST = {ok: ["✓", T("in der Norm", "within the norm")], lo: ["▽", T("leichter als die Norm", "lighter than the norm")],
    over: ["▲", T("überladen, in der Reserve einer Klasse", "overloaded, within one class of reserve")], max: ["▲▲", T("überladen, auch über einer Klasse mehr", "overloaded, even beyond one class up")],
    na: ["–", T("nicht vergleichbar", "not comparable")], none: ["–", T("keine Gewichtsangabe", "no weight given")]};
  const DES = {hv: ["◆", T("schwerer als die Norm, vom Hersteller so gebaut", "heavier than the norm, built that way by the maker")], lt: ["◇", T("leichter als die Norm, vom Hersteller so gebaut", "lighter than the norm, built that way by the maker")]};
  const pill = (ld, long) => {
    if (ld.des) { const k = ld.st === "lo" ? "lt" : "hv", n = Math.round(ld.st === "lo" ? rod.gr.lo - ld.cw : -ld.free);
      return `<span class="lg-st st-hv"><i aria-hidden="true">${DES[k][0]}</i>${h(long ? DES[k][1] : ld.eq && ld.eq !== rod.w ? T(`wie #${ld.eq} gebaut`, `built like #${ld.eq}`) : T(`${k === "hv" ? "+" : "−"}${n} gr, so gebaut`, `${k === "hv" ? "+" : "−"}${n} gr, by design`))}</span>`; }
    const t = long ? ST[ld.st][1] : ld.st === "ok" ? T(`${Math.round(ld.free)} gr frei`, `${Math.round(ld.free)} gr free`)
      : ld.st === "lo" ? T(`${Math.round(rod.gr.lo - ld.cw)} gr leichter`, `${Math.round(rod.gr.lo - ld.cw)} gr light`)
      : ld.st === "over" || ld.st === "max" ? T(`${Math.round(-ld.free)} gr überladen`, `${Math.round(-ld.free)} gr over`) : ST[ld.st][1];
    return `<span class="lg-st st-${ld.st}"><i aria-hidden="true">${ST[ld.st][0]}</i>${h(t)}</span>`;
  };
  function det(l, ld, i) {
    const f = fits(l), tags = [], hx = ld.hx;
    if (f === true) tags.push(`<span class="lg-ok">${h(rod.two ? T("passt ins grain-Fenster", "fits the grain window") : T(`gibt es in #${rod.w}`, `made in #${rod.w}`))}</span>`);
    if (l.heavy != null) tags.push(`<span>${h(heavyTxt(l.heavy))}</span>`);
    if (l.a) tags.push(`<span>${h(l.a === "fast" ? T("für schnelle Ruten", "for fast rods") : l.a === "slow" ? T("für langsame und mittlere Ruten", "for slow and medium rods") : T("für jede Aktion", "for any action"))}</span>`);
    if (l.t && l.t !== "all") tags.push(`<span>${h(l.t === "cold" ? T("kaltes Wasser", "cold water") : l.t === "tropical" ? T("tropisch", "tropical") : l.t === "warm" ? T("warmes Wasser", "warm water") : T("gemäßigt", "temperate"))}</span>`);
    const len = l.head && !(hx && hx.ft) ? `<p>${h(T(`Kopf ${String(l.head).replace(/\./g, ",")} Fuß`, `Head ${l.head} ft`))}</p>` : "";
    return `<div class="lg-det">${hx ? `<p class="lg-hw">${h(hwTxt(l, hx))}</p>` : ""}${hx && hx.g30p != null && !rod.two ? `<p class="rd-note">${h(estTxt(hx))}</p>` : ""}${ld.st === "na" && hx && hx.g30q && mode !== "check" ? `<p class="rd-note">${h(T(`Unklar: Der Hersteller nennt ${Math.round(hx.gr)} grain als Gewicht des ganzen Kopfs (${n1(hx.ft, hx.ft % 1 ? 1 : 0)} Fuß). Das ist so viel, wie die Norm für die ersten 9,1 m erlaubt; bei so langem Kopf wären die ersten 9,1 m dann weit leichter als die Norm. Ob die Angabe den ganzen Kopf oder die ersten 9,1 m meint, ist offen, deshalb keine Schätzung.`, `Unclear: the maker gives ${Math.round(hx.gr)} gr as the weight of the whole head (${hx.ft} ft). That is the most the standard allows for the first 30 ft; with a head this long, the first 30 ft would then be far lighter than the standard. Whether the figure means the whole head or the first 30 ft is open, so no estimate.`))}</p>` : ""}${ld.st === "na" && hx && hx.ft && !hx.g30q ? `<p class="rd-note">${h(T(`Nicht vergleichbar: Der Hersteller nennt nur den ganzen Kopf (${n1(hx.ft, hx.ft % 1 ? 1 : 0)} Fuß). Bei Köpfen über 50 Fuß ist die Umrechnung auf die ersten 9,1 m zu ungenau.`, `Not comparable: the maker only gives the whole head (${hx.ft} ft). For heads over 50 ft, working out the first 30 ft is too inaccurate.`))}</p>` : ""}${len}<p>${h(T(l.de, l.en))}</p>${tags.length ? `<p class="lg-tags">${tags.join("")}</p>` : ""}${mode === "find" && i != null ? `<button type="button" class="linkbtn" data-lg="check" data-v="${i}">${h(T("Für meine Rute prüfen →", "Check it for my rod →"))}</button>` : ""}</div>`;
  }
  /* Tabellenzeile: antippen zeigt Einzelheiten darunter und lädt die Schnur in die Belastungsanzeige */
  const dzTxt = l => (l.dz || []).map(k => DZ[k]).join(", ") + (l.sink ? ` (${l.sink})` : "");
  /* Spalte Keule: der Wert, mit dem die Belastung rechnet (erste 9,1 m, wenn der Hersteller sie nennt) */
  const hwCell = hx => { if (!hx) return "–"; const f30 = hx.base === "30" || (hx.g30 != null && !hx.g30e); return `${hx.g30p != null ? "≈" : ""}${Math.round(f30 && hx.base !== "30" ? hx.g30 : hx.gr)} gr<small>${h(f30 ? (hx.g30p != null ? T("erste 9,1 m, geschätzt", "first 30 ft, estimated") : T("erste 9,1 m", "first 30 ft")) : hx.tip ? T("mit Spitze", "with tip") : hx.ft ? T(`Kopf ${n1(hx.ft, hx.ft % 1 ? 1 : 0)} Fuß`, `${hx.ft} ft head`) : "")}</small>`; };
  function row(l, i) {
    const ld = load(l), on = sel === i;
    let mini = "";
    if (ld.cw != null) {
      const top = (rod.up ? rod.up.hi : rod.gr.hi) * 1.08, pc = v => (Math.min(v, top) / top * 100).toFixed(1) + "%";
      mini = `<span class="lg-mini m-${ld.des ? "hv" : ld.st}" aria-hidden="true"><i style="width:${pc(ld.cw)}"></i><b style="left:${pc(rod.gr.hi)}"></b></span>`;
    }
    const kind = T(l.kd || l.k, l.k);
    return `<tr class="lg-tr${on ? " on" : ""}" id="lg-${i}" data-lg="pick" data-v="${i}">
      <td><button type="button" class="lg-nb" data-lg="pick" data-v="${i}" aria-expanded="${on}">${h(l.n)}</button><small>${h(BR[l.b].n)}<span class="m-o"> · ${h(kind)} · ${h(dzTxt(l))}</span></small></td>
      <td class="c-o">${h(kind)}</td><td class="c-o">${h(dzTxt(l))}</td><td>${h(forTxt(i)) || "–"}</td><td class="c-o">${hwCell(ld.hx)}</td><td class="lg-cr">${mini}${pill(ld)}</td></tr>
      ${on ? `<tr class="lg-dr"><td colspan="6">${det(l, ld, i)}</td></tr>` : ""}`;
  }

  const bn = Object.values(BR).map(b => b.n), bList = (and) => bn.length > 1 ? bn.slice(0, -1).join(", ") + and + bn[bn.length - 1] : bn[0];
  box.innerHTML = `<p class="lg-intro">${h(T(`Sag, wo, was und wie tief du fischst: Der Ratgeber zeigt die passenden Schnüre von ${bList(" und ")} für die Rute aus dem Konfigurator und rechnet aus, wie stark die Keule die Rute belastet. Oder prüf eine bestimmte Schnur: Er sagt, ob sie passt, und wenn nicht, warum.`,
      `Say where, what and how deep you fish: the advisor shows the matching lines from ${bList(" and ")} for the rod from the configurator and works out how much the head loads the rod. Or check a specific line: it tells you whether it fits and, if not, why.`))}</p>
    <div class="lg-grid"><div class="lg-ctl" id="lgCtl"></div><div class="lg-res"><div class="rod-wt lg-wt" id="lgWt" aria-live="polite"></div><div class="lg-list" id="lgOut"></div></div></div>
    <p class="rd-note">${h(T(`Stand: Herstellerseiten, ${LINE_DATA.checked}. Sortimente und Klassen ändern sich, vor dem Kauf beim Hersteller nachsehen. „Schwerer als die Norm“ heißt: mehr grain auf den ersten 9 m als die AFFTA-Tabelle für die Klasse vorsieht. ips = Zoll pro Sekunde, 1 ips sind etwa 2,5 cm pro Sekunde.`,
      `As of: makers' websites, ${LINE_DATA.checked}. Ranges and weights change, check with the maker before buying. "Heavier than the standard" means more grains in the first 30 ft than the AFFTA table gives for the class. ips = inches per second.`))}</p>`;

  const segB = (k, opts, cur, label) => `<div class="seg rod-seg" role="group" aria-label="${h(label)}">${opts.map(([v, t, dis]) => `<button type="button" data-lg="${k}" data-v="${v}" class="${String(v) === String(cur) ? "on" : ""}" aria-pressed="${String(v) === String(cur)}"${dis ? " disabled" : ""}>${h(t)}</button>`).join("")}</div>`;
  function drawCtl() {
    pickUse();
    const g = grpOf(use), pool = D.filter(l => has(l, use)), dOk = DEPTH.filter(([k]) => k === "all" || pool.some(l => depthOf(l).includes(k)));
    if (!dOk.some(([k]) => k === depth)) depth = "all";
    const L = [T("Wo fischst du?", "Where do you fish?"), T("Was fischst du?", "What do you fish?"), T("Wo soll die Fliege laufen?", "Where should the fly fish?"), T("Marke", "Brand"), T("Klasse", "Weight")];
    const LM = T("Was willst du?", "What do you want?");
    const head = `<p class="rod-l">${h(LM)}</p>${segB("mode", [["find", T("Schnur finden", "Find a line")], ["check", T("Schnur prüfen", "Check a line")]], mode, LM)}
      <p class="rod-l">${h(T("Deine Rute", "Your rod"))}</p>
      <div class="lg-rodbox"><b>${h(rod.name)}</b><button type="button" class="linkbtn" data-lg="torod">${h(T("im Konfigurator ändern ↑", "change in the configurator ↑"))}</button></div>`;
    const brandSeg = `<p class="rod-l">${h(L[3])}</p>${segB("brand", [["all", T("Alle", "All")]].concat(Object.keys(BR).map(b => [b, BR[b].n])), brand, L[3])}`;
    if (mode === "check") {
      $("#lgCtl").innerHTML = head + brandSeg + `<label class="rod-l" for="lgQ">${h(T("Schnur", "Line"))}</label>
        <input type="search" id="lgQ" class="lg-q" autocomplete="off" spellcheck="false" placeholder="${h(T("Name, z. B. Skagit Max oder Amplitude", "Name, e.g. Skagit Max or Amplitude"))}" value="${h(q)}">
        <ul class="lg-pl" id="lgPl"></ul>`;
      drawPick(); return;
    }
    $("#lgCtl").innerHTML = head + `
      <p class="rod-l">${h(L[0])}</p>${segB("grp", USES.map(([t, us], j) => [j, t, !us.some(([k]) => okForRod(k))]), g, L[0])}
      <p class="rod-l">${h(L[1])}</p>${segB("use", USES[g][1].map(([k, t]) => [k, t, !okForRod(k)]), use, L[1])}
      ${USES[g][1].some(([k]) => !okForRod(k)) ? `<p class="rd-note">${h(rod.two ? T("Mit einer Zweihand- oder Switch-Rute stehen hier nur Zweihand-Köpfe.", "With a two-hand or switch rod only two-hand heads are available here.")
        : T("Zweihand-Köpfe werden wählbar, wenn du im Konfigurator eine Switch- oder Spey-Rute einstellst.", "Two-hand heads become available once you set a switch or spey rod in the configurator."))}</p>` : ""}
      <p class="rod-l">${h(L[2])}</p>${segB("depth", dOk, depth, L[2])}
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
    if (TY.two && gr && !l.byClass && window.rodGrains) {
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
        if (st === "none" && TY.two && !l.byClass && l.hw) continue;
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
    return null;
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
    else if (f === false) {
      add("no", byGr ? T(`Kopfgrößen nur ${wTxt(l)}, deine Rute braucht ${lo}–${hi} grain.`, `Head sizes only ${wTxt(l)}; your rod needs ${lo}–${hi} grains.`) : T(`Gibt es nur in ${wTxt(l)}, deine Rute ist #${rod.w}.`, `Only made in ${wTxt(l)}; your rod is #${rod.w}.`));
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
        add("info", hv ? T(`Erste 9,1 m ${n} grain über der Norm${like}. `, `First 30 ft ${n} grains above the norm${like}. `) + (hv ? why : "") + eff
          : T(`Erste 9,1 m ${n} grain leichter als die Norm${like}. Der Hersteller verkauft sie für #${w}, das ist also seine Bauweise.`, `First 30 ft ${n} grains lighter than the norm${like}. The maker sells it for #${w}, so this is by design.`) + eff);
      }
      else if (ld.st === "ok") add("ok", T(`Keule in der Norm: ${grG(ld.free)} frei für die Fliege.`, `Head within the norm: ${grG(ld.free)} left for the fly.`));
      else if (ld.st === "lo") add("warn", T(`Keule ${Math.round(rod.gr.lo - ld.cw)} grain leichter als die Norm deiner Rute.`, `Head ${Math.round(rod.gr.lo - ld.cw)} grains lighter than your rod's norm.`));
      else if (ld.st === "over") add("warn", T(`Keule ${Math.round(-ld.free)} grain über der Norm, noch innerhalb einer Klasse mehr (#${w + 1}).`, `Head ${Math.round(-ld.free)} grains above the norm, still within one class up (#${w + 1}).`));
      else if (ld.st === "max") {
        const eq = eqClass(ld.cw), byMaker = !rod.two || l.byClass;
        add(byMaker ? "warn" : "no", byMaker ? T(`Der Hersteller baut sie für #${w}, die Keule liegt aber ${Math.round(-ld.free)} grain über der Norm${eq ? ` und wiegt so viel wie #${eq}` : ""}. Sie lädt die Rute deutlich stärker.`, `The maker builds it for #${w}, but the head is ${Math.round(-ld.free)} grains above the norm${eq ? `, as heavy as a #${eq}` : ""}. It loads the rod much harder.`)
          : T(`Keule ${Math.round(-ld.free)} grain über der Norm, schwerer als eine Klasse mehr.`, `Head ${Math.round(-ld.free)} grains above the norm, heavier than one class up.`));
      }
      else if (ld.st === "na" && ld.hx && ld.hx.g30q) { const hx = ld.hx; add("unk", T(`Unklar: Der Hersteller nennt ${Math.round(hx.gr)} grain als Gewicht des ganzen Kopfs (${n1(hx.ft, hx.ft % 1 ? 1 : 0)} Fuß). Das ist so viel, wie die Norm für die ersten 9,1 m erlaubt; bei so langem Kopf wären die ersten 9,1 m dann weit leichter als die Norm. Ob die Angabe den ganzen Kopf oder die ersten 9,1 m meint, ist offen, deshalb keine Schätzung.`, `Unclear: the maker gives ${Math.round(hx.gr)} gr as the weight of the whole head (${hx.ft} ft). That is the most the standard allows for the first 30 ft; with a head this long, the first 30 ft would then be far lighter than the standard. Whether the figure means the whole head or the first 30 ft is open, so no estimate.`)); }
      else if (ld.st === "na") add("unk", T("Belastung nicht prüfbar: Hersteller und Norm messen verschieden (ganzer Kopf gegen die ersten 9,1 m).", "Load can't be checked: maker and norm measure differently (whole head vs the first 30 ft)."));
      else if (rod.two && !l.byClass && l.hw && rod.gr) {
        const ks = Object.keys(l.hw).map(Number).filter(Boolean).sort((a, b) => a - b), below = ks.filter(k => k < rod.gr.lo).pop(), above = ks.find(k => k > rod.gr.hi);
        add("no", T(`Keine Kopfgröße im Fenster ${lo}–${hi} grain; die nächsten: ${[below, above].filter(Boolean).join(" und ")} grain.`, `No head size within ${lo}–${hi} grains; nearest: ${[below, above].filter(Boolean).join(" and ")} grains.`));
        if (!fix) fix = fixFor(l);
      } else add("unk", T("Der Hersteller nennt für diese Größe kein Gewicht.", "The maker gives no weight for this size."));
      /* Tipp: dieselbe Schnur eine Klasse leichter oder schwerer */
      if ((ld.st === "over" || ld.st === "max" || ld.st === "lo") && (!rod.two || l.byClass) && rod.gr) {
        const w2 = ld.st === "lo" ? w + 1 : w - 1, c = cmpW(sizeOf(l, String(w2)));
        if (c != null && c >= rod.gr.lo && c <= rod.gr.hi) tip = T(`Wer es nach Norm will: Dieselbe Schnur in #${w2} liegt mit ${Math.round(c)} grain in der Norm deiner #${w}-Rute.`, `If you want it true to the standard: the same line in #${w2} sits within your #${w} rod's norm at ${Math.round(c)} grains.`);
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
    const meta = [BR[l.b].n, T(l.kd || l.k, l.k), (l.dz || []).map(k => DZ[k]).join(", ") + (l.sink ? ` (${l.sink})` : ""), wTxt(l)].filter(Boolean).join(" · ");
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
  function list() {
    const pool = D.map((l, i) => ({l, i})).filter(({l}) => has(l, use) && (depth === "all" || depthOf(l).includes(depth)));
    const inCls = pool.filter(({l}) => !fit || fits(l) !== false);
    const ls = inCls.filter(({l}) => brand === "all" || l.b === brand)
      .sort((p, q) => rank(q.l) - rank(p.l) || (fits(q.l) === true) - (fits(p.l) === true) || p.l.n.localeCompare(q.l.n));
    return {ls, hidden: pool.length - inCls.length};
  }
  function drawOut() {
    const {ls, hidden} = list(), max = all ? ls.length : 8, vis = ls.slice(0, max);
    /* Ohne eigene Wahl: die erste vergleichbare Schnur in die Belastungsanzeige */
    if (!picked || !vis.some(x => x.i === sel)) { const c = vis.find(x => load(x.l).cw != null) || vis[0]; sel = c ? c.i : null; picked = false; }
    const cnt = brand === "all" && ls.length ? " · " + Object.keys(BR).map(b => `${BR[b].n} ${ls.filter(x => x.l.b === b).length}`).join(" · ") : "";
    $("#lgOut").innerHTML = `<div class="lg-lh"><h4>${h(T(`${ls.length} passende ${ls.length === 1 ? "Schnur" : "Schnüre"}`, `${ls.length} matching ${ls.length === 1 ? "line" : "lines"}`))}</h4><span>${h(T("sortiert für deine Rute", "sorted for your rod") + cnt)}</span></div>
      ${ls.length ? `<div class="lg-tw"><table class="lg-tab"><thead><tr><th scope="col">${h(T("Schnur", "Line"))}</th><th scope="col" class="c-o">${h(T("Typ", "Type"))}</th><th scope="col" class="c-o">${h(T("Tiefe", "Depth"))}</th><th scope="col">${h(T("Passende Ruten", "Suits rods"))}</th><th scope="col" class="c-o">${h(rod.two ? T("Kopf", "Head") : T(`Keule #${rod.w}`, `Head #${rod.w}`))}</th><th scope="col">${h(T("Belastung", "Load"))}</th></tr></thead>
        <tbody>${vis.map(({l, i}) => row(l, i)).join("")}</tbody></table></div>` : `<p class="rd-note">${h(T("Keine passende Schnur bei dieser Auswahl.", "No matching line for this choice."))}</p>`}
      ${ls.length > max ? `<button type="button" class="linkbtn lg-more" data-lg="more">${h(T(`Alle ${ls.length} zeigen`, `Show all ${ls.length}`))}</button>` : ""}
      ${hidden && fit ? `<p class="rd-note">${h(T(`${hidden} weitere gibt es nicht in deiner Klasse.`, `${hidden} more are not made in your weight.`))} <button type="button" class="linkbtn" data-lg="fit" data-v="0">${h(T("Trotzdem zeigen", "Show them anyway"))}</button></p>` : ""}`;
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
    const rw = rodWeight(), win = rod.gr, up = rod.up, l = sel != null ? D[sel] : null, ld = l ? load(l) : {st: "none", cw: null}, hx = ld.hx, cw = ld.cw;
    const oz = g => n1(g / 28.35, 1);
    const wl = $("#rodWline");
    if (wl) wl.innerHTML = rw ? `${h(T("Gewicht", "Weight"))} <b>${h(T(`etwa ${rw.est} g`, `about ${oz(rw.est)} oz`))}</b> <span>(${h(T(`${oz(rw.est)} oz, geschätzt aus Herstellerangaben`, `${rw.est} g, estimated from maker data`))})</span>` : "";
    if (!win) { $("#lgWt").innerHTML = ""; return; }
    const winTxt = rod.two ? T(`Kopf ${Math.round(win.lo)}–${Math.round(win.hi)} grain (${n1(win.lo / GR, 1)}–${n1(win.hi / GR, 1)} g)${rod.type === "spey" ? (rod.line === "scandi" ? ", Scandi eher am unteren Ende" : ", Skagit") : ""}`, `head ${Math.round(win.lo)}–${Math.round(win.hi)} grains${rod.type === "spey" ? (rod.line === "scandi" ? ", Scandi towards the low end" : ", Skagit") : ""}`)
      : T(`${win.lo}–${win.hi} grain (${n1(win.lo / GR, 1)}–${n1(win.hi / GR, 1)} g) auf den ersten 9,1 m Schnur (AFFTA #${rod.w})`, `${win.lo}–${win.hi} grains on the first 30 ft of line (AFFTA #${rod.w})`);
    const upTxt = !up ? "" : T(`eine Klasse schwerer (#${rod.w + 1}): bis ${Math.round(up.hi)} grain (${n1(up.hi / GR, 1)} g)`, `one class heavier (#${rod.w + 1}): up to ${Math.round(up.hi)} grains`);
    const big = cw == null ? `<p class="lg-big na">${h(!l ? T("Keine Schnur bei dieser Auswahl.", "No line for this choice.")
        : hx ? (rod.two ? T("Nicht vergleichbar: Der Hersteller nennt hier die ersten 9,1 m, das Fenster der Rute gilt für den ganzen Kopf.", "Not comparable: the maker gives the first 30 ft here, the rod window covers the whole head.")
          : T("Nicht vergleichbar: Der Hersteller nennt nur die ganze Keule, das Fenster der Rute gilt für die ersten 9,1 m.", "Not comparable: the maker only gives the whole head, the rod window covers the first 30 ft."))
        : T("Der Hersteller nennt für diese Größe kein Gewicht.", "The maker gives no weight for this size."))}</p>`
      : `<p class="lg-big">${ld.free >= 0 ? `<b>${h(grG(ld.free))}</b> ${h(T("frei für die Fliege", "left for the fly"))}` : `<b>${h(`${Math.round(-ld.free)} grain`)}</b> ${h(T("über der Norm", "above the norm"))}`}
        ${ld.freeUp != null ? `<span>${h(ld.freeUp > 0 ? T(`Mit einer Klasse Reserve: ${grG(ld.freeUp)} frei`, `With one class of reserve: ${grG(ld.freeUp)} free`) : T("Auch eine Klasse schwerer bleibt nichts.", "Nothing left even one class heavier."))}</span>` : ""}</p>`;
    /* Balken ab null: Keule (blau), frei (orange) oder überladen (rot), Reserve (schraffiert); Striche = Fenster, gestrichelt = eine Klasse mehr */
    const top = up ? up.hi : win.hi, max = Math.max(top, cw || 0) * 1.08, pc = v => (Math.min(v, max) / max * 100).toFixed(2) + "%";
    let bar = "";
    if (cw != null) {
      const a = Math.max(cw, win.hi);
      bar += `<i class="wl" style="width:${pc(Math.min(cw, win.hi))}"></i>`;
      bar += cw > win.hi ? `<i class="wo" style="left:${pc(win.hi)};width:${pc(cw - win.hi)}"></i>` : `<i class="wf" style="left:${pc(cw)};width:${pc(win.hi - cw)}"></i>`;
      if (up && top > a) bar += `<i class="wr" style="left:${pc(a)};width:${pc(top - a)}"></i>`;
    } else bar += `<i class="wn" style="left:${pc(win.lo)};width:${pc(win.hi - win.lo)}"></i>`;
    bar += `<b style="left:${pc(win.lo)}"></b><b style="left:${pc(win.hi)}"></b>${up ? `<b class="bu" style="left:${pc(up.hi)}"></b>` : ""}`;
    const unit = rod.two ? T("Kopfgewicht in grain", "head weight in grains") : T("Gewicht der ersten 9,1 m in grain", "weight of the first 30 ft in grains");
    const fl = (W.flies || []).map(f => `${T(f.de, f.en)} ${n1(f.g, f.g < 1 ? 2 : 1)} g`).join(" · ");
    $("#lgWt").innerHTML = `<div class="lg-wh"><h4>${h(T("Belastung der Rute", "Rod load"))}</h4>${pill(ld, true)}</div>${big}
      <div class="wt-bar" role="img" aria-label="${h(T("Keule gegen das Fenster der Rute", "Head against the rod window"))}: ${h(cw == null ? "–" : grG(cw))}">${bar}</div>
      <div class="wt-scale" aria-hidden="true"><span>0</span><span style="left:${pc((win.lo + win.hi) / 2)}">#${rod.w}</span>${up ? `<span style="left:${pc(up.hi)}">#${rod.w + 1}</span>` : ""}</div>
      <div class="wt-leg"><span><i class="wl"></i>${h(T("Keule", "Head"))}</span><span><i class="wf"></i>${h(T("frei nach Norm", "free by the norm"))}</span><span><i class="wo"></i>${h(T("über der Norm", "above the norm"))}</span>${up ? `<span><i class="wr"></i>${h(T("Reserve bis eine Klasse schwerer", "reserve up to one class heavier"))}</span>` : ""}<span>${h(unit)}</span></div>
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
  const draw = () => { drawCtl(); if (mode === "check") { sel = chk; drawCheck(); } else drawOut(); drawWt(); };

  box.addEventListener("click", e => {
    const b = e.target.closest("[data-lg]"); if (!b || b.disabled) return;
    const k = b.dataset.lg, v = b.dataset.v;
    if (k === "torod") { const c = $("#rodCtl"); for (let d = c.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true; c.scrollIntoView({behavior: "smooth", block: "start"}); return; }
    if (k === "grp") { const us = USES[+v][1]; use = (us.find(([u]) => okForRod(u)) || us[0])[0]; all = false; }
    else if (k === "use") { use = v; all = false; }
    else if (k === "depth") depth = v; else if (k === "brand") { brand = v; all = false; }
    else if (k === "fit") fit = v === "1"; else if (k === "more") all = true;
    else if (k === "pick") { sel = +v; picked = true; }
    else if (k === "mode") { mode = v; if (mode === "check" && chk == null) chk = sel; if (mode === "check" && chk != null) q = D[chk].n; if (mode === "find" && chk != null) { sel = chk; picked = true; } }
    else if (k === "check") { mode = "check"; chk = +v; q = D[chk].n; }
    else if (k === "chk") { chk = +v; q = D[chk].n; }
    else if (k === "fix") { if (fixCfg && window.rodSet) rodSet(fixCfg); return; }
    draw();
  });
  box.addEventListener("input", e => { if (e.target.id === "lgQ") { q = e.target.value; drawPick(); } });
  host.addEventListener("rod-change", e => { rod = e.detail; draw(); });
  draw();
  /* Suche: die Schnur für die eingestellte Rute prüfen (die Rute bleibt, der Ratgeber sagt, ob und warum nicht) */
  window.lineGuideShow = i => {
    const l = D[i]; if (!l) return null;
    mode = "check"; chk = i; q = l.n; draw();
    const el = $("#lgOut");
    for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    return el;
  };
})();
