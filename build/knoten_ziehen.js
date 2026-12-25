/* Zieht die lockeren Knoten rechnerisch fest und schreibt die Zwischenbilder nach site/knot-tight.js (für site/knot3d.js).
   Die Schnur strafft sich (jeder Punkt rückt zur Mitte seiner Nachbarn), Stränge halten ihren Abstand, das Hakenöhr steht fest,
   Hauptschnüre und freie Enden werden gehalten. Aufruf: node build/knoten_ziehen.js id ... rechnet einzelne Knoten (mehrere Aufrufe dürfen
   gleichzeitig laufen), node build/knoten_ziehen.js ohne Angabe setzt alles zur Datei der Seite zusammen, "kette" prüft die Anschlüsse */
const fs = require("fs"), vm = require("vm"), P = require("path"), S = f => fs.readFileSync(P.join(__dirname, "../site", f), "utf8");
const cx = vm.createContext({ console, Math, performance, WeakMap, Map, Set, window: {}, document: {}, matchMedia: () => ({}), T: d => d, esc: s => s });
vm.runInContext("var THREE={};var FlyRender={GL:{U:{},HEAD:'',COMMON:''},supported(){}};var performance={now:()=>0};", cx);
const TMP = P.join(__dirname, "sheets/knoten/ziehen"); fs.mkdirSync(TMP, { recursive: true });
const ready = {}; fs.readdirSync(TMP).filter(f => f.endsWith(".json")).forEach(f => { ready[f.slice(0, -5)] = JSON.parse(fs.readFileSync(P.join(TMP, f), "utf8")); });
vm.runInContext("const KNOT_TIGHT=" + JSON.stringify(ready) + ";", cx);
vm.runInContext(S("knot-art.js") + ";window.CASTKIT=0;globalThis.KNOTKIT=KNOTKIT;globalThis.KNOT_ART=KNOT_ART;", cx);
vm.runInContext(S("knot3d.js") + ";globalThis.K3=window.KNOT3D;", cx);
const { K3, KNOT_ART } = cx, PLAN = require("./knoten_plan.js"), H = 3, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const only = process.argv.slice(2), out = P.join(__dirname, "../site/knot-tight.js");

/* Linie gleichmäßig neu unterteilen */
function even(p, n) {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]));
  const tot = L[L.length - 1], o = [p[0].slice()]; let q = 1; n = n || Math.max(4, Math.round(tot / H));
  for (let j = 1; j < n; j++) { const w = tot * j / n; while (q < p.length - 1 && L[q] < w) q++; const f = (w - L[q - 1]) / (L[q] - L[q - 1] || 1), a = p[Math.max(0, q - 2)], b = p[q - 1], c = p[q], d = p[Math.min(p.length - 1, q + 1)];
    o.push([0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f))); }
  o.push(p[p.length - 1].slice()); o.len = tot; return o;
}
function pull(id) {
  const pl = PLAN[id], kid = pl.id || id, s = K3.solve(kid, pl.from), art = KNOT_ART[kid], my = art.y0 + art.h / 2, W2 = ([x, y, z]) => [x - 200, my - y, z || 0];
  const ropes = [], still = [];
  s.chains.forEach(ch => { const p = []; for (let i = ch.a; i <= ch.b; i++) p.push([s.x[i], s.y[i], s.z[i]]);
    if (ch.c === "h") p.forEach((q, i) => still.push([...q, 2.6])); else if (ch.c === "t") return; else ropes.push({ c: ch.c, p, r: ch.c === "f" ? 5.7 : 3.9 }); });
  const count = {}; ropes.forEach(r => { count[r.c] = (count[r.c] || 0) + 1; r.key = r.c + (count[r.c] > 1 ? count[r.c] : ""); Object.assign(r, { ten: [], ends: [null, null] }, (pl.ropes || {})[r.key]); r.ends = r.ends.map(e => e && W2(e)); r.p = even(r.p); r.from = [r.p[0].slice(), r.p[r.p.length - 1].slice()]; });
  if (pl.log) ropes.forEach(r => console.log(id, r.key, "Punkte", r.p.length, "von", r.from[0].map(Math.round).join(), "bis", r.from[1].map(Math.round).join()));
  const grabs = (pl.grabs || []).map(g => { const c = ropes.findIndex(r => r.key === g.rope), a = W2(g.at); let k = 0; ropes[c].p.forEach((q, i) => { if (Math.hypot(q[0] - a[0], q[1] - a[1], (q[2] - a[2]) * .3) < Math.hypot(ropes[c].p[k][0] - a[0], ropes[c].p[k][1] - a[1], (ropes[c].p[k][2] - a[2]) * .3)) k = i; }); return { c, r: g.r, grow: g.grow, till: g.till || 1e9, ten: g.ten || 1, w: g.w || 0, u: k / (ropes[c].p.length - 1), path: g.path.map(q => [q[0], ...W2(q.slice(1))]) }; });
  const pins = (pl.pins || []).map(q => ({ c: W2(q), rx: q[3], ry: q[4], t0: q[5] || 0 })), IT = pl.it || 3000, shots = [], total = () => ropes.reduce((a, r) => a + (r.hold ? 0 : r.p.len), 0);
  const keep = () => shots.push({ L: total(), ropes: ropes.map(r => r.p.map(q => q.slice())) });
  let hot = [], pairs = [], N, X, C, A, R, WW, idx;
  const pack = () => { X = []; C = []; A = []; R = []; WW = []; idx = []; ropes.forEach((r, c) => { const n = r.p.length - 1, h = r.p.len / n; r.h = h; r.o = X.length; r.p.forEach((q, i) => { X.push(q); C.push(c); A.push(i * h); R.push(r.r); WW.push(r.hold || i === 0 || i === n ? 0 : 1); }); }); N = X.length; still.forEach(q => { X.push(q); C.push(-1); A.push(0); R.push(q[3]); WW.push(0); }); };
  const near = () => { const g = new Map(), cs = 16, key = (a, b, c) => (a + 60) * 16384 + (b + 60) * 128 + c + 60; X.forEach((q, i) => { const k = key(Math.floor(q[0] / cs), Math.floor(q[1] / cs), Math.floor(q[2] / cs)); g.has(k) ? g.get(k).push(i) : g.set(k, [i]); }); pairs = []; hot = new Uint8Array(X.length);
    for (let i = 0; i < N; i++) { const q = X[i], a = Math.floor(q[0] / cs), b = Math.floor(q[1] / cs), c = Math.floor(q[2] / cs); for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (let w = -1; w <= 1; w++) for (const j of g.get(key(a + u, b + v, c + w)) || []) { if (j < N && j <= i || !(WW[i] + WW[j])) continue; let d = R[i] + R[j]; if (C[i] === C[j]) { const sd = Math.abs(A[i] - A[j]); if (sd < 7) continue; d = Math.min(d, d * Math.sin(Math.min(Math.PI / 2, sd / d))); } const e = X[j]; if ((q[0] - e[0]) ** 2 + (q[1] - e[1]) ** 2 + (q[2] - e[2]) ** 2 < (d + 2.5) ** 2) { pairs.push(i, j, d); if (j < N && (C[i] !== C[j] || Math.abs(A[i] - A[j]) > 14)) hot[i] = hot[j] = 1; } } } };
  ropes.forEach(r => { r.p = even(r.p); }); pack(); near(); keep(); let worst = 0;
  for (let t = 1; t <= IT; t++) {
    /* freie Enden zu ihrem Ziel führen */
    ropes.forEach(r => [0, 1].forEach(e => { const g = r.ends[e]; if (!g || r.hold) return; const q = r.p[e ? r.p.length - 1 : 0], d = [0, 1, 2].map(k => g[k] - q[k]), l = Math.hypot(...d), st = Math.min(l, pl.go || .25); if (l > .01) for (let k = 0; k < 3; k++) q[k] += d[k] / l * st; }));
    ropes.forEach(r => { if (r.hold) return; const n = r.p.length - 1, L = r.p.len, D = r.p.map((q, i) => { if (!i || i === n) return null; const s0 = i / n * L; let ten = 1; for (const [a, b, v] of r.ten) { const lo = a < 0 ? L + a : a, hi = b <= 0 ? L + b : b; if (s0 >= lo && s0 <= hi) ten = v; } for (const g of grabs) if (g.w && ropes[g.c] === r && t < g.till && Math.abs(s0 - g.u * L) < g.w) ten = g.ten; const a = r.p[i - 1], b = r.p[i + 1]; return [0, 1, 2].map(k => ((a[k] + b[k]) / 2 - q[k]) * .5 * ten); }); D.forEach((d, i) => { if (d) for (let k = 0; k < 3; k++) r.p[i][k] += d[k]; }); });
    /* Griff: hält die Schnur an einer Stelle und führt sie auf einem Weg (Schlaufe durchziehen oder offen halten); r = Rundung der gehaltenen Schlaufe */
    grabs.forEach(g => { const r = ropes[g.c], n = r.p.length - 1, w = g.path; if (t > g.till) return; let i = 0; while (i < w.length - 2 && t > w[i + 1][0]) i++; const f = clamp((t - w[i][0]) / (w[i + 1][0] - w[i][0]), 0, 1), G = [1, 2, 3].map(k => w[i][k] + (w[i + 1][k] - w[i][k]) * f), k0 = Math.round(g.u * n); let b = k0;
      for (let k = Math.max(1, k0 - 12); k < Math.min(n, k0 + 13); k++) if (Math.hypot(...[0, 1, 2].map(q => r.p[k][q] - G[q])) < Math.hypot(...[0, 1, 2].map(q => r.p[b][q] - G[q])) - .2) b = k; g.u = b / n;
      const rr = clamp((t - (g.grow || 0)) * .008, 0, g.r || 0), h = r.p.len / n; if (rr < 3) { for (let q = -1; q <= 1; q++) for (let k = 0; k < 3; k++) r.p[b + q][k] += (G[k] - r.p[b + q][k]) * (q ? .3 : .7); return; }
      /* Die Schlaufe öffnet sich dort, wo ihre Stränge gerade liegen, und dreht sich langsam in die Bildebene */
      const m = Math.min(b, n - b, Math.round(rr * (g.arc || 1.57) / h)), z0 = Math.min(b, n - b, 14); if (g.an == null) g.an = Math.atan2(r.p[b + z0][2] - r.p[b - z0][2], r.p[b + z0][0] - r.p[b - z0][0]); const to = Math.cos(g.an) >= 0 ? 0 : Math.sign(Math.sin(g.an) || 1) * Math.PI; g.an += clamp(to - g.an, -.0006, .0006);
      for (let q = -m; q <= m; q++) { const an = q * h / rr, w = Math.sin(an) * rr, T = [G[0] + Math.cos(g.an) * w, G[1] - (1 - Math.cos(an)) * rr, G[2] + Math.sin(g.an) * w]; for (let k = 0; k < 3; k++) r.p[b + q][k] += (T[k] - r.p[b + q][k]) * .5; } });
    /* Zug nach vorn oder hinten in einem Bereich: der Strang soll vor (oder hinter) dem Haken hochkommen */
    (pl.wind || []).forEach(q => { if (t > q.till) return; const [ax, ay] = W2([q.x[0], q.y[1]]), [bx, by] = W2([q.x[1], q.y[0]]); for (let i = 0; i < N; i++) if (WW[i] && X[i][0] > ax && X[i][0] < bx && X[i][1] > ay && X[i][1] < by) X[i][2] += (q.z - X[i][2]) * .05; });
    /* zusammenschieben: Windungen zur Stelle x rücken (zum Öhr, zur Mitte) */
    if (pl.push && t > (pl.push.t || 0) && t < (pl.push.till || 1e9)) { const x0 = pl.push.x - 200; for (let i = 0; i < N; i++) if (WW[i] && hot[i]) X[i][0] += clamp((x0 - X[i][0]) / 12, -1, 1) * (pl.push.f || .01); }
    /* flach halten: der Knoten liegt in der Bildebene */
    if (pl.flat) for (let i = 0; i < N; i++) if (WW[i]) X[i][2] *= 1 - pl.flat;
    const sweeps = 4; for (let q = 0; q < sweeps; q++) {
      for (let m = 0; m < pairs.length; m += 3) { const i = pairs[m], j = pairs[m + 1], d = pairs[m + 2], a = X[i], b = X[j], dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], l2 = dx * dx + dy * dy + dz * dz; if (l2 >= d * d) continue; const l = Math.sqrt(l2) || 1e-3, w = (d - l) / l / (WW[i] + WW[j]) * .8, wi = w * WW[i], wj = w * WW[j]; a[0] += dx * wi; a[1] += dy * wi; a[2] += dz * wi; b[0] -= dx * wj; b[1] -= dy * wj; b[2] -= dz * wj; }
      pins.forEach(n => { if (t < n.t0) return; const g = clamp((t - n.t0) * .0003 + .12, 0, 1); for (let i = 0; i < N; i++) { if (!WW[i] || Math.abs(X[i][2]) > 40) continue; const a = X[i], dx = a[0] - n.c[0], dy = a[1] - n.c[1], d = Math.hypot(dx / (n.rx * g + R[i]), dy / (n.ry * g + R[i])); if (d < 1 && d > 1e-3) { a[0] += dx * (1 / d - 1); a[1] += dy * (1 / d - 1); } } });
    }
    if (t % 8 === 0) { ropes.forEach(r => { if (!r.hold) r.p = even(r.p); }); pack(); near(); }
    if (t % 25 === 0) keep();
  }
  near(); for (let m = 0; m < pairs.length; m += 3) { const a = X[pairs[m]], b = X[pairs[m + 1]]; worst = Math.max(worst, 1 - Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / pairs[m + 2]); }
  /* Bilder nach zurückgelegtem Weg auswählen, damit das Zuziehen gleichmäßig läuft */
  const way = [0]; for (let i = 1; i < shots.length; i++) { let m = 0; shots[i].ropes.forEach((p, c) => { const a = even(p, 80), b = even(shots[i - 1].ropes[c], 80); let v = 0; a.forEach((q, j) => { v += Math.hypot(q[0] - b[j][0], q[1] - b[j][1], q[2] - b[j][2]); }); m += v / 80; }); way.push(way[i - 1] + m); }
  const F = pl.frames || 9, end = way[way.length - 1] * (pl.end || 1), pick = []; for (let f = 0; f < F; f++) { let i = 0; while (i < way.length - 1 && way[i] < end * f / (F - 1) - 1e-9) i++; pick.push(shots[i]); }
  const nn = ropes.map((r, c) => Math.min(300, Math.max(8, Math.round(Math.max(...pick.map(q => { const e = even(q.ropes[c], 60); return e.len; })) / (r.hold ? 12 : 4)))));
  console.log(id.padEnd(11), "Länge", Math.round(shots[0].L), "→", Math.round(total()), "Weg", end.toFixed(0), "größte Durchdringung", (worst * 100).toFixed(1) + " %", "Punkte", nn.join("+"));
  return ropes.map((r, c) => ({ c: r.c, f: pick.map(q => even(q.ropes[c], nn[c]).flat().map(v => Math.round(v * 10))) }));
}
const text = ch => ({ c: ch.c, n: ch.f[0].length / 3, f: ch.f.map(a => a.map((v, i) => v - (i > 2 ? a[i - 3] : 0)).join(" ")) });
if (only[0] === "kette") {
  for (const id in KNOT_ART) KNOT_ART[id].steps.forEach((st, k) => { const s = K3.solve(id, k), o = []; s.chains.forEach(ch => { if (ch.c === "h" || ch.c === "t") return; const e = i => Math.abs(s.x[i]) > 198.5 ? "Rand" : Math.round(s.x[i] + 200) + "," + Math.round(KNOT_ART[id].y0 + KNOT_ART[id].h / 2 - s.y[i]); o.push(ch.c + (ch.ring ? " Ring" : " " + e(ch.a) + "–" + e(ch.b))); }); console.log(id, k + 1, o.join(" | ")); });
} else if (only.length) only.forEach(id => fs.writeFileSync(P.join(TMP, id + ".json"), JSON.stringify(pull(id).map(text))));
else {
  const miss = Object.keys(PLAN).filter(id => !ready[id]); if (miss.length) throw new Error("Noch nicht gerechnet: " + miss.join(" "));
  fs.writeFileSync(out, '"use strict";\n/* Festziehen der Knoten, erzeugt mit build/knoten_ziehen.js: je Schnur die Punkte in Zehnteln, jeder als Unterschied zum vorigen */\nconst KNOT_TIGHT = ' + JSON.stringify(Object.fromEntries(Object.keys(PLAN).map(id => [id, ready[id]]))) + ";\n");
  console.log("site/knot-tight.js", Math.round(fs.statSync(out).size / 1024), "KB");
}
