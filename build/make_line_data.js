/* Baut site/line-data.js aus den Rechercheergebnissen (Herstellerseiten):
   lines-rio.json, lines-sa.json, lines-vision.json, lines-guideline.json, lines-wulff.json und rod-weights.json in diesem Ordner,
   Taper aus tapers.txt, Einteilung (Typ, System, Dichte) aus line-classes.js, Systemteile aus line-parts.js.
   Aufruf im Ordner build: node make_line_data.js */
"use strict";
const fs = require("fs"), path = require("path");
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8"));
const GR = 15.432;

const BRANDS = {rio: {n: "RIO"}, sa: {n: "Scientific Anglers"}, vision: {n: "Vision"}, guideline: {n: "Guideline"}, wulff: {n: "Royal Wulff"}};
const FILES = {rio: "lines-rio.json", sa: "lines-sa.json", vision: "lines-vision.json", guideline: "lines-guideline.json", wulff: "lines-wulff.json"};
const {classify, NAMES} = require("./line-classes.js"), PARTS = require("./line-parts.js");
const KIND = {"WF": "WF", "DT": "DT", "Triangle Taper": "Triangle Taper", "Level": "Level", "Shooting head": "Schusskopf", "Skagit head": "Skagit-Kopf", "Scandi head": "Scandi-Kopf",
  "Integrated spey": "Integrierte Spey-Schnur", "Switch": "Switch-Schnur", "Single-hand spey": "Einhand-Spey-Schnur", "Single-hand scandi head": "Einhand-Scandi-Kopf", "Euro nymph": "Euro-Nymph-Schnur", "Indicator": "Indikator-Schnur"};
const TWO_KINDS = ["Skagit head", "Scandi head", "Integrated spey", "Switch"];
const USES = ["trout-dry", "trout-nymph", "indicator", "euro", "small-stream", "streamer", "stillwater", "bass", "pike-musky", "carp", "salt-cold", "salt-tropical",
  "skagit", "scandi", "trout-spey", "switch", "single-hand-spey", "all-round"];

const num = s => parseFloat(String(s).replace(",", "."));
/* Sinkrate als Text aus der Herstellerangabe */
function sinkTxt(d) {
  const s = String(d || "").toLowerCase();
  const ips = [...s.matchAll(/(\d+(?:[.,]\d+)?)(?:\s*(?:-|–|to)\s*(\d+(?:[.,]\d+)?))?\s*ips/g)].flatMap(m => [num(m[1]), m[2] ? num(m[2]) : null]).filter(v => v != null);
  const lo = Math.min(...ips), hi = Math.max(...ips), f = v => String(v).replace(".", ",");
  return ips.length ? (lo === hi ? `${f(lo)} ips` : `${f(lo)}–${f(hi)} ips`) : null;
}
/* Taper-Zeilen: "Marke | Name | Beispielgröße | Abschnitte von hinten nach vorn" (Format oben in tapers.txt) → tp = [{z Größe, m 1 = gemessen, s [[Kürzel, Länge in Fuß oder null, Dicke hinten, Dicke vorn, Dichte]], p Index der Schlaufe}] */
const TAP = {};
for (const row of fs.readFileSync(path.join(__dirname, "tapers.txt"), "utf8").split(/\r?\n/)) {
  if (!row.trim() || row[0] === "#") continue;
  const [b, n, z, seg] = row.split("|").map(x => x.trim()); if (!seg) { console.warn("Taper-Zeile unlesbar:", row); continue; }
  const s = []; let p = null;
  for (const t of seg.split(/\s+/)) {
    if (t === "+") { p = s.length; continue; }
    const m = t.match(/^([A-Z])(\d*\.?\d+)?(m)?(?::(\d*\.?\d+)-(\d*\.?\d+))?(?:@([ISH]))?$/); if (!m) { console.warn("Abschnitt unlesbar:", n, t); continue; }
    const len = m[2] == null ? null : Math.round(+m[2] * (m[3] ? 3.2808 : 1) * 10) / 10, run = m[1] === "R" || m[1] === "H";
    s.push([m[1], len, m[4] != null ? +m[4] : run ? 0.25 : 1, m[5] != null ? +m[5] : run ? 0.25 : 1].concat(m[6] ? [m[6]] : []));
  }
  const e = {z: z.replace(/^~/, "").trim(), s}; if (z[0] === "~") e.m = 1; if (p != null) e.p = p; if (b === "wulff") e.w = 1;
  (TAP[b + "|" + n] = TAP[b + "|" + n] || []).push(e);
}
const tapUsed = new Set(), clsUsed = new Set();
function range(str, unit) {
  const s = String(str || "");
  const re = unit === "gr" ? /(\d{3,4})\s*(?:gr|grain)?\s*(?:-|–|to)\s*(\d{3,4})\s*(?:gr|grain)/i
    : unit === "g" ? /(\d{1,2}(?:[.,]\d)?)\s*g?\s*(?:-|–|to)\s*(\d{1,2}(?:[.,]\d)?)\s*g\b/i
    : /(?:WF|DT|#|SH|L)?\s*(\d{1,2})\s*(?:wt|F|I|S\d?|\/\d)?\s*(?:-|–|to)\s*(?:WF|DT|#|SH|L)?\s*(\d{1,2})\b/i;
  const m = s.match(re); if (m) return [num(m[1]), num(m[2])];
  if (unit === "w") { const one = s.match(/(?:WF|DT|#)\s*(\d{1,2})|^(\d{1,2})\s*(?:wt)?$/i); if (one) { const v = num(one[1] || one[2]); return [v, v]; } }
  if (unit === "gr") { const one = s.match(/(\d{3,4})\s*(?:gr|grain)/i); if (one) return [num(one[1]), num(one[1])]; }
  return null;
}
function heavy(r) {
  const s = String(r || "").toLowerCase(); if (!s) return null;
  if (/true to|afftA standard|true-to/i.test(s) && !/heavy/.test(s)) return 0;
  if (/two and a half|2\.5/.test(s)) return 2.5;
  if (/two size|2 size|2 line size/.test(s)) return 2;
  if (/one and a half|1\.5|1 1\/2/.test(s)) return 1.5;
  if (/3\/4|three.quarter/.test(s)) return 0.75;
  if (/half/.test(s)) return 0.5;
  if (/one size|1 size|one line size|full size/.test(s)) return 1;
  return null;
}
function action(a) {
  const s = String(a || "").toLowerCase(); if (!s) return null;
  if (/all|any|wide range|every/.test(s)) return "all";
  if (/fast/.test(s) && !/slow|medium|moderate/.test(s)) return "fast";
  if (/slow|medium|moderate|glass|bamboo|cane|soft/.test(s)) return "slow";
  return null;
}
function sizes(l) {
  if (!l.sizes || typeof l.sizes !== "object") return null;
  const base = /30/.test(l.weight_basis || "") ? "30" : /head/.test(l.weight_basis || "") ? "head" : null;
  const out = {};
  for (const [k0, v] of Object.entries(l.sizes)) {
    if (!v) continue;
    let gr = v.head_gr != null ? num(v.head_gr) : v.head_g != null ? Math.round(num(v.head_g) * GR) : null;
    if (!gr) continue;
    /* Nur der Körper gewogen (Guideline-Multi-Tip-Körper): Kopf = Körper + empfohlene Spitze, gerechnet mit der Mitte der Spanne */
    let body = null, tip = null;
    const tr = /body/i.test(l.name) && v.tip_rec && String(v.tip_rec).match(/(\d+(?:[.,]\d)?)\s*[-–]\s*(\d+(?:[.,]\d)?)\s*g\b/);
    if (tr) { body = Math.round(gr); tip = [num(tr[1]), num(tr[2])]; gr = gr + (tip[0] + tip[1]) / 2 * GR; }
    /* Schlüssel: grain-Größe ("450 gr"), Gramm-Größe ("7g" wird zu grain) oder Schnurklasse ("WF5") */
    const lab = String(k0), mg = lab.match(/(\d{3,4})\s*(?:gr|grain)/i) || lab.match(/^\s*(\d{3,4})\s*$/), mgram = lab.match(/^\s*(\d{1,2}(?:[.,]\d)?)\s*g\b/i), mc = lab.match(/\d{1,2}/);
    let k = mg ? mg[1] : mgram ? String(Math.round(gr)) : mc ? mc[0] : null; if (!k) continue;
    /* Doppelklassen wie "6/7": nur übernehmen, wenn es die erste Klasse nicht schon einzeln gibt */
    if (!mg && !mgram && /^\s*#?\d{1,2}\s*\/\s*\d{1,2}\s*(?:wt)?\s*$/i.test(lab) && Object.keys(l.sizes).some(o => String(o).trim() === k)) continue;
    const e = {gr: Math.round(gr)}; if (body) { e.body = body; e.tip = tip; }
    if (v.head_ft != null && !isNaN(num(v.head_ft))) e.ft = Math.round(num(v.head_ft) * 10) / 10;
    const b1 = v.basis ? (/30/.test(v.basis) ? "30" : /head/.test(v.basis) ? "head" : base) : base;
    if (b1) e.base = b1;
    const w30 = v.gr_30ft != null ? v.gr_30ft : v.w30_gr;
    if (w30 != null && !isNaN(num(w30))) e.g30 = Math.round(num(w30));
    /* Kopf kürzer als 9,1 m (Einhand): der ganze Kopf liegt in den ersten 30 Fuß, sein Gewicht zählt etwa als AFFTA-Gewicht */
    if (e.g30 == null && e.base === "head" && e.ft && e.ft <= 30 && !TWO_KINDS.includes(l.kind)) { e.g30 = e.gr; e.g30e = 1; }
    out[k] = e;
    /* Doppelklasse "5/6": die zweite Klasse bekommt dieselbe Größe, wenn es sie nicht einzeln gibt */
    const dbl = !mg && !mgram && lab.match(/^\s*#?(\d{1,2})\s*\/\s*(\d{1,2})\s*(?:wt)?\s*$/i);
    if (dbl && !out[dbl[2]] && !Object.keys(l.sizes).some(o => String(o).trim() === dbl[2])) out[dbl[2]] = e;
  }
  return Object.keys(out).length ? out : null;
}

const lines = [], src = [];
const checked = {};
for (const [b, f] of Object.entries(FILES)) {
  if (!fs.existsSync(path.join(__dirname, f))) { console.warn("fehlt:", f); continue; }
  const J = read(f); checked[b] = J.checked;
  for (const l of J.lines || []) {
    if (!l.name || !l.url) continue;
    const sink = sinkTxt(l.density), {ty, sy, ds: dz} = classify(l); clsUsed.add(l.name.trim());
    const hw = sizes(l);
    /* Einhandschnüre mit gemischter Tabelle (Klassen und grain-Köpfe): nach Klasse, die grain-Zeilen fallen weg */
    const byClass = hw ? (TWO_KINDS.includes(l.kind) ? Object.keys(hw).every(k => +k <= 15) : Object.keys(hw).some(k => +k <= 15)) : !TWO_KINDS.includes(l.kind);
    if (hw && byClass) Object.keys(hw).forEach(k => { if (+k > 15 || isNaN(+k)) delete hw[k]; });
    const e = {b, n: l.name.trim(), s: l.series || null, k: l.kind || "", kd: KIND[l.kind] || l.kind || "", ty, sy, dz, sink,
      u: (l.uses || []).filter(u => USES.includes(u)), wt: l.weights || "", heavy: heavy(l.rating), head: l.head_ft != null ? String(l.head_ft).replace(/\s*\(?belly\)?|\s*ft\b/gi, "").replace(/\s*-\s*/g, "–").trim() : null,
      t: ["cold", "temperate", "warm", "tropical", "all"].includes(l.temp) ? l.temp : null, a: action(l.rod_action), de: l.note_de || "", en: l.note_en || "", url: l.url};
    const w = range(l.weights, "w"), gr = range(l.weights, "gr"), g = range(l.weights, "g");
    /* Zweihand nach grain (oder Gramm), alles andere nach Schnurklasse */
    if (TWO_KINDS.includes(l.kind)) { if (gr) e.gr = gr; else if (g) e.g = g; else if (w && w[1] <= 15) e.w = w; }
    else if (w && w[1] <= 15) e.w = w; else if (gr) e.gr = gr; else if (g) e.g = g;
    /* Liegt eine Größentabelle vor, gibt sie den Bereich vor (die Texte nennen oft Doppelgrößen oder Kopfgewichte) */
    if (hw) { const ks = Object.keys(hw).map(Number); if (byClass) { e.w = [Math.min(...ks), Math.max(...ks)]; delete e.gr; delete e.g; } else { e.gr = [Math.min(...ks), Math.max(...ks)]; delete e.w; delete e.g; } }
    if (hw) { e.hw = hw; if (byClass) e.byClass = true; }
    /* Einhand nach Klasse, Zweihand nach Kopfgewicht (Ambush): beide Bereiche */
    if (l.two_gr && hw) { const g2 = Object.values(hw).map(x => x.gr); e.gr = [Math.min(...g2), Math.max(...g2)]; }
    const tk = b + "|" + e.n; if (TAP[tk]) { e.tp = TAP[tk]; tapUsed.add(tk); }
    if (!e.u.length) { console.warn("ohne Einsatz:", b, e.n); continue; }
    lines.push(e);
  }
}
for (const k of Object.keys(TAP)) if (!tapUsed.has(k)) console.warn("Taper ohne Schnur:", k);
for (const n of NAMES) if (!clsUsed.has(n)) console.warn("Einteilung ohne Schnur:", n);
console.log("mit Taper-Maßen:", lines.filter(l => l.tp).length, "ohne:", lines.filter(l => !l.tp).map(l => l.n).join(", "));
const parts = PARTS.map(([b, n, c, de, en]) => { const a = (read(FILES[b]).accessories || []).find(x => x.name === n); if (!a) console.warn("Teil fehlt:", b, n); return {b, n, c, de, en, url: a && a.url}; });
/* Einhandköpfe länger als 9,1 m ohne Herstellerwert für die ersten 30 Fuß: aus Kopfgewicht und Kopflänge schätzen.
   Geeicht an allen Größen, für die der Hersteller beides nennt: erste 30 ft / (Kopf · 30 / Länge), Median und 10–90 %-Spanne je Längenbereich */
const EST = [[30, 36], [36, 42], [42, 50]].map(([a, b]) => {
  const r = [];
  for (const l of lines) if (l.hw && l.byClass && !TWO_KINDS.includes(l.k)) for (const x of new Set(Object.values(l.hw)))
    if ((x.base || l.base) === "head" && x.ft > a && x.ft <= b && x.g30 != null && !x.g30e) r.push(x.g30 / (x.gr * 30 / x.ft));
  r.sort((p, q) => p - q); const q = f => r[Math.floor(f * (r.length - 1))], f = q(0.5);
  return {from: a, to: b, f: Math.round(f * 1000) / 1000, lo: Math.round((q(0.1) / f - 1) * 100), hi: Math.round((q(0.9) / f - 1) * 100), n: r.length};
});
/* Unplausibel: ein langer Kopf (ab 38 ft), dessen Gesamtgewicht nicht über der AFFTA-Obergrenze seiner Klasse liegt. Dann ist unklar, ob die Angabe den ganzen Kopf oder die ersten 30 ft meint: keine Schätzung */
const AF_HI = {1: 66, 2: 86, 3: 106, 4: 126, 5: 146, 6: 168, 7: 193, 8: 218, 9: 250, 10: 290, 11: 342, 12: 392, 13: 465, 14: 515, 15: 580};
let nEst = 0, nQ = 0;
for (const l of lines) if (l.hw && l.byClass && !TWO_KINDS.includes(l.k)) for (const [k, x] of Object.entries(l.hw)) {
  if (x.g30p != null || x.g30q) continue;
  const e = EST.findIndex(b => x.ft > b.from && x.ft <= b.to);
  if ((x.base || l.base) !== "head" || x.g30 != null || e < 0) continue;
  if (x.ft >= 38 && AF_HI[k] && x.gr <= AF_HI[k] + 8) { x.g30q = 1; nQ++; continue; }
  x.g30 = Math.round(x.gr * 30 / x.ft * EST[e].f); x.g30p = e; nEst++;
}
console.log("unklare Kopfangaben:", nQ);
console.log("geschätzte erste 30 ft:", nEst, JSON.stringify(EST));

/* Gewichte: Ruten aus Herstellertabellen, Fliegen und Perlen zum Vergleich */
let weights = {rods: [], flies: []};
if (fs.existsSync(path.join(__dirname, "rod-weights.json"))) {
  const R = read("rod-weights.json");
  weights.rods = (R.rods || []).map(r => ({type: r.type, len: num(r.len_ft), w: num(r.w), g: r.g != null ? Math.round(num(r.g)) : r.oz != null ? Math.round(num(r.oz) * 28.35) : null, m: r.maker, url: r.url}))
    .filter(r => r.type && r.len && r.w && r.g);
  const FL = fs.existsSync(path.join(__dirname, "fly-ref.json")) ? read("fly-ref.json") : [];
  weights.flies = FL;
  weights.src = [...new Map(weights.rods.map(r => [r.url, [`Rutengewichte: ${r.m}`, r.url]])).values()].concat(FL.map(f => [f.label, f.url]));
  /* Wie schwere Fliegen die Schnurwahl ändern (Text im Kasten Gewichte) */
  weights.src.push(["AFFTA-Schnurnorm: Gewicht der ersten 30 Fuß ohne Spitze", "https://spinozarods.com/pages/affta-official-fly-line-specifications"],
    ["Orvis: Fliegenschnur wählen (große Streamer eine Klasse schwerer)", "https://www.orvis.com/how-do-i-choose-a-fly-fishing-line/how-do-i-choose-a-fly-fishing-line.html"],
    ["RIO: Skagit-Spitzen nach Kopfgewicht und Fliegengröße", "https://farbank.com/blogs/rio/skagit-tips"],
    ["Deneki: Skagit-Kopf schwerer für Sinkspitzen und große Fliegen", "https://deneki.com/2015/02/getting-your-brain-around-the-grains/"],
    ["Fly Fisherman: große Fliegen mit schwererer Sinkspitze werfen", "https://www.flyfisherman.com/editorial/tip-of-the-day-casting-bigger-flies/152861"]);
  weights.rods.forEach(r => { delete r.m; delete r.url; });
  /* Schätzformel je Rutentyp: Gewicht = a + b·Länge + c·Klasse (kleinste Quadrate über alle Herstellerangaben) */
  weights.fit = {};
  for (const t of ["single", "euro", "switch", "spey"]) {
    const rs = weights.rods.filter(r => r.type === t); if (rs.length < 6) continue;
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [0, 0, 0];
    rs.forEach(r => { const x = [1, r.len, r.w]; for (let j = 0; j < 3; j++) { v[j] += x[j] * r.g; for (let k = 0; k < 3; k++) A[j][k] += x[j] * x[k]; } });
    const M = A.map((row, i) => [...row, v[i]]);
    for (let i = 0; i < 3; i++) { let p = i; for (let k = i + 1; k < 3; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]];
      for (let k = i + 1; k < 3; k++) { const q = M[k][i] / M[i][i]; for (let j = i; j < 4; j++) M[k][j] -= q * M[i][j]; } }
    const c = [0, 0, 0]; for (let i = 2; i >= 0; i--) c[i] = (M[i][3] - M[i].slice(i + 1, 3).reduce((s, m, j) => s + m * c[i + 1 + j], 0)) / M[i][i];
    const res = Math.sqrt(rs.reduce((s, r) => s + (r.g - (c[0] + c[1] * r.len + c[2] * r.w)) ** 2, 0) / rs.length);
    const mk = new Set(R.rods.filter(r => r.type === t).map(r => r.maker)).size;
    weights.fit[t] = {c: c.map(x => Math.round(x * 100) / 100), res: Math.round(res), n: rs.length, mk,
      len: [Math.min(...rs.map(r => r.len)), Math.max(...rs.map(r => r.len))], w: [Math.min(...rs.map(r => r.w)), Math.max(...rs.map(r => r.w))]};
  }
}
const months = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const d = new Date(), checkedTxt = `${months[d.getMonth()]} ${d.getFullYear()}`;
const out = `/* Schnur-Ratgeber: Fliegenschnüre von RIO, Scientific Anglers, Vision, Guideline und Royal Wulff nach den Herstellerseiten (${checkedTxt}).
   Gebaut von build/make_line_data.js, nicht von Hand ändern. */
const LINE_DATA = ${JSON.stringify({checked: checkedTxt, est: EST, brands: Object.fromEntries(Object.entries(BRANDS).filter(([b]) => lines.some(l => l.b === b))), lines, parts, weights})};
`;
fs.writeFileSync(path.join(__dirname, "..", "site", "line-data.js"), out);
const by = {}; lines.forEach(l => by[l.b] = (by[l.b] || 0) + 1);
console.log("Schnüre:", lines.length, by, "mit Keulengewicht:", lines.filter(l => l.hw).length, "Ruten:", weights.rods.length, "Fliegen:", weights.flies.length);
