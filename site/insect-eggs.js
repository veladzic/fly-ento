"use strict";
/* Eiablage und letzte Stunde der erwachsenen Insekten in 3D. Baut auf insect-hatch.js auf: Körper als Haltungen, zwischen denen fly-render.js weich blendet; die Flügel sind eigene Spuren und schlagen über eine Drehmatrix.
   Achsen wie dort: x = Körper (Kopf links), y nach oben, y = 0 ist der Wasserspiegel. t läuft von 0 (Flug) bis 1 (ermattet auf dem Wasser) */
(function () {
  const { mode, lin, PI, TAU, clamp, mix, sm, add, sub, len, norm, gauss, noise, sheet, tube, kit } = InsectModel.TOOL, { UP, vmix, axis, put, blob, hairs } = InsectModel.KIT, MADE = InsectModel.MADE, { flow } = InsectHatch.TOOL, { abs, cos, sin, pow, max, min, sqrt, floor, hypot } = Math;

  /* ---------- Matrizen, spaltenweise wie in three.js ---------- */
  const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const mv = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], rx = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, ry = a => { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, rz = a => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const all = (...M) => M.reduce(mul), hit = (M, p) => [0, 1, 2].map(r => M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2] + M[12 + r]), WEG = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1e4, 0, 1];

  /* ---------- Eier ----------
     Jedes sinkt für sich, etwas verschieden schnell, und treibt dabei auseinander. Haltung k = Tiefe k * step. o: n Anzahl, r Größe, R Ballen, col Farbe, spread wie weit sie auseinandertreiben */
  function eggs(k, o) {
    const K = kit(o.seed || 5); K.own("eggs"); const r = K.r, q = k * o.step;
    for (let i = 0; i < o.n; i++) {
      const h = r() * TAU, y = 2 * r() - 1, w = sqrt(1 - y * y), l = pow(r(), 0.4), v = 0.72 + 0.56 * r(), a = r() * TAU, b = pow(r(), 0.6) * o.spread, turn = r() * TAU, c = o.col[floor(r() * o.col.length)], s = q * v, g = 1 - Math.exp(-s / 60);
      const p = [o.R[0] * w * cos(h) * l + (cos(a) * b + 0.16 * o.spread) * g + 1.4 * sin(s * 0.045 + turn), o.R[1] * y * l - s, o.R[2] * w * sin(h) * l + sin(a) * b * 0.8 * g], e = o.r * (0.88 + 0.24 * r()), t = turn + s * 0.02, ct = cos(t), st = sin(t);
      K.solid(sheet(10, 12, (u, z) => { const f = u * PI, x = cos(f) * e * o.long, m = sin(f) * e, Y = m * cos(z * TAU), Z = m * sin(z * TAU); return [[p[0] + x * ct - Y * st, p[1] + x * st + Y * ct, p[2] + Z], c, 0.9]; }, true), "cuti");
    }
    return K;
  }
  /* Ringe auf dem Wasser nach einer Berührung: Haltungen 0 bis RN, die ersten und letzten beiden glatt; danach o.rest = weitere Eindrücke [x, z, rx, rz, Tiefe] */
  const RN = 15;
  function rings(k, last) {
    const D = k > RN ? last[k - RN - 1] : [], R = 5.4 * (k - 1), A = k < 2 || k > RN - 2 ? 0 : 1.5 * (1 - sm(3, RN - 1, k)) * sm(1, 2.5, k), e = 0.4, n = [], f = t => { const q = t * 2 - 1; return q * (0.034 + 0.966 * pow(q, 6)) * 3400; };
    const w = d => { const q = d - R; return A * (sin(-q * TAU / 13) * Math.exp(-q * q / 150) * sm(0, 9, d + 4) - (k < 4 ? 1.6 * Math.exp(-d * d / 22) : 0)); };
    const g = sheet(132, 132, (u, v) => { const x = f(u), z = f(v), h = (a, b) => { let y = A ? w(hypot(a, b)) : 0; for (const [c, d, rx, rz, z] of D) { const q = pow((a - c) / rx, 2) + pow((b - d) / rz, 2); if (q < 14) y -= z * Math.exp(-q * 0.8); } return y; }; n.push(...norm([h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)])); return [[x, h(x, z), z], [0, 0, 0], 1]; }); g.n = n; return { solids: [{ geo: g, mat: "film", part: "water", color: [0, 0, 0] }], done: () => [] };
  }

  /* Schwanzfäden mit fester Länge: verlassen den Hinterleib in seiner Richtung und biegen sich um up (Bogenmaß) nach oben, spread = seitliche Spreizung */
  const sweep = (up, spread, soon) => (s, q, L) => { const P = [put(q, 0.8, s * 1.2)], n = 12; let p = P[0]; for (let i = 1; i <= n; i++) { const f = (i - 0.5) / n, a = up * sm(-0.02, soon || 0.75, f), z = s * spread * (0.4 + 0.9 * f) * (s < 0 ? 1.12 : 1), c = cos(a), v = norm(add(add(q.d.map(x => x * c), q.u, sin(a)), [0, 0, 1], z)); p = add(p, v, L / n); P.push(p); } return P; };

  /* ========== Große Maifliege (Ephemera danica): Weibchen tupft die Eier ab und treibt danach mit ausgebreiteten Flügeln im Film ========== */
  function mayfly() {
    const T1 = 0.375, T2 = 0.475, DOWN = 0.70, PV = [30, 3, 0];
    /* Haltungen: 0 und 1 liegt flach, 2 steht noch, 3 kurz vor dem Wasser, 4 Flug, 5 halb gebeugt, 6 Hinterleib im Wasser */
    const FLY = { ax: [[0, 5.6, 0], [10, 5.2, 0], [24, 4.4, 0], [40, 3.0, 0], [58, 2.8, 0.3], [78, 4.4, 0.3], [100, 8.2, 0]], up: 0.22, legs: [{ hip: [11, 1.5, 6], knee: [1, -1.5, 10], ank: [-15, 3.5, 9.4], toe: [-30, 6.5, 7.6], wf: 1.9 }, { hip: [21, 1.0, 8], knee: [15.5, -8, 15], ank: [23, -19, 14.4], toe: [32, -23, 12.6] }, { hip: [31, 1.0, 7.6], knee: [38, -9, 14.4], ank: [53, -13.5, 13.6], toe: [65, -15, 12] }] };
    const DIP = { ax: [[0, 5.2, 0], [10, 5.1, 0], [24, 4.4, 0], [40, 2.4, 0], [57.5, -2.4, 0], [75.5, -12, 0], [92, -26, 0]], up: 1.75, legs: FLY.legs };
    const LAND = { ax: [[0, 5.4, 0], [10, 5.2, 0], [24, 4.4, 0], [40, 2.8, 0], [58, 2.2, 0.3], [78, 2.8, 0.6], [100, 5.4, 0.2]], up: 0.05, legs: [{ hip: [11, 1.5, 6], knee: [-1, 2.5, 12], ank: [-15, -4.5, 15], toe: [-28, -7.5, 18], wf: 1.9 }, { hip: [21, 1.0, 8], knee: [15.5, 0.5, 20], ank: [10, -11, 27], toe: [4, -14.5, 32] }, { hip: [31, 1.0, 7.6], knee: [42, 0.5, 17], ank: [54, -9.5, 23], toe: [63, -12.5, 27] }] };
    const LIE = { ax: [[0, 5.0, 0], [10, 5.0, 0], [24, 4.4, 0], [40, 3.0, 0], [58, 2.4, 0.6], [78, 2.4, 1.2], [100, 3.6, 0.4]], up: -0.03, legs: [{ hip: [11, 1.5, 6], knee: [0, 5.2, 10.5], ank: [-15, 0.2, 14.5], toe: [-29, 0.1, 19.5], wf: 1.9 }, { hip: [21, 1.0, 8], knee: [15.5, 5.0, 20], ank: [7, 0.2, 29], toe: [-1, 0.1, 35] }, { hip: [31, 1.0, 7.6], knee: [42, 4.6, 16], ank: [54, 0.2, 23], toe: [63, 0.1, 28] }] };
    const lerp = (a, b, f) => { const g = (p, q) => Array.isArray(p) ? p.map((v, i) => g(v, q[i])) : typeof p === "object" ? Object.fromEntries(Object.keys(p).map(k => [k, g(p[k], q[k])])) : mix(p, q, f); return { ax: g(a.ax, b.ax), legs: g(a.legs, b.legs), up: mix(a.up, b.up, f) }; }, POSE = [LIE, LIE, lerp(LIE, LAND, 0.45), LAND, FLY, lerp(FLY, DIP, 0.5), DIP];
    const free = P => ({ ax: P.ax, tailPath: sweep(P.up, 0.30, mix(0.75, 0.22, sm(0.3, 1.9, P.up))), legs: P.legs.map(l => ({ ...l, free: true })), floor: () => {}, gnd: () => -9e3 });
    /* Beugung des Hinterleibs: 0 Flug, 1 im Wasser */
    const touch = [T1, T2], dip = t => max(...touch.map(q => sm(q - 0.040, q - 0.008, t) * (1 - sm(q + 0.006, q + 0.045, t)))), pose = flow([[0, 4], [0.60, 4], [0.665, 3], [0.71, 2.9], [0.76, 2], [0.90, 1.2], [0.96, 0.4], [1, 0]]);
    /* Flügelschlag: ph zählt die Schläge; zu den Schritten stehen die Flügel oben */
    const ph = flow([[0, 0], [0.115, 7], [0.25, 16], [T1 + 0.008, 24], [T2 + 0.008, 31], [0.585, 38], [DOWN, 45]]), air = t => 1 - sm(DOWN - 0.03, DOWN + 0.004, t), beat = t => TAU * (ph(t)[0] + 0.06);
    const fade = [[DOWN - 0.03, 0.75], [DOWN + 0.01, 1.05], [0.735, 0.55], [0.755, 0.98], [0.785, 0.40], [0.805, 0.74], [0.835, 0.16], [0.86, 0.42], [0.895, 0.03], [0.915, 0.12], [0.95, 0], [1, 0]], rest = [flow(fade), flow(fade.map(([t, a], i) => [i && i < 11 ? t + 0.006 : t, a * (i > 3 ? 0.84 : 1)]))];
    /* Bahn: Ort der Brust und Neigung (minus = Kopf hoch) */
    const low = axis(DIP.ax).at(0.995), TIP = put(low, -1, 0, 0), hT = a => -1.6 - sin(a) * (TIP[0] - PV[0]) - cos(a) * (TIP[1] - PV[1]); /* hT: so hoch steht die Brust, wenn das Ende des Hinterleibs gerade eintaucht */
    const P = flow([[0, 150, 168, -0.26], [0.05, 140, 214, -0.34], [0.11, 130, 236, -0.10], [0.16, 120, 184, 0.02], [0.205, 108, 116, -0.05], [0.25, 92, 82, -0.14], [0.31, 76, 66, -0.18], [T1, 58, hT(-0.30), -0.30], [0.425, 30, 62, -0.20], [T2, 4, hT(-0.30), -0.30], [0.53, -16, 62, -0.20], [0.585, -26, 74, -0.15], [0.64, -34, 46, -0.16], [DOWN, -44, 15.5, 0], [0.76, -48, 8.8, 0], [0.90, -55, 3.7, 0], [0.96, -59, 3, 0], [1, -62, 3, 0]]);
    const place = t => { const [x, y, a] = P(t), b = air(t) * (1 - 0.8 * dip(t)); return { x, y: y - 3.2 * b * cos(beat(t)), a: a + 0.02 * b * sin(beat(t)) }; };
    const base = t => { const p = place(t); return all(mv(p.x, p.y, 0), rz(p.a), mv(-PV[0], -PV[1], 0)); };
    const wing = s => t => { const w = air(t), b = beat(t), th = mix(rest[s > 0 ? 0 : 1](t)[0], 0.42 + 0.80 * cos(b), w), pit = w * 0.34 * sin(b), sw = w * (0.10 - 0.16 * cos(b)), H = [25, 8, 5.5 * s]; return all(base(t), mv(...H), rx(-s * th), ry(s * sw), rz(pit), mv(-H[0], -H[1], -H[2])); };
    /* Biegung der Flügel: 0 Spitzen hängen nach, 1 gerade, 2 hochgebogen, 3 gerade, 4 und 5 liegen auf dem Wasser */
    const bend = t => { const w = air(t); return mix(flow([[DOWN - 0.03, 1], [0.86, 3], [0.95, 4.4], [1, 5]])(t)[0], 1 + 0.9 * sin(beat(t)), w); };
    const W = s => ({ at: bend, mat: wing(s) }), WP = [[0, -1], [0, 0], [0, 1], [0, 0], [1, 0], [1, 0]], E = { n: 90, r: 1.2, long: 1.2, R: [4.2, 2.6, 3.6], step: 26, spread: 30, col: [lin("#efe3bd"), lin("#e2d29e"), lin("#f3ead0")] };
    const egg = i => { const q = touch[i]; return { at: t => clamp((t - q) * 46, 0, 9), mat: t => { if (t < q - 0.012 || t > 0.68) return WEG; const p = hit(base(q), TIP), z = 0.02 + 0.98 * sm(q - 0.012, q + 0.006, t); return [p[0] + 1.5 - 26 * (t - q), -3.4, 0, 0, z]; } }; };
    const wx = flow([[0, 60], [0.33, 60], [0.42, 60], [0.45, 0], [0.56, 0], [0.62, -74], [1, -92]]), X1 = hit(base(T1), TIP)[0], X2 = hit(base(T2), TIP)[0];
    const DIPS = [[[14, 0, 24, 11, 0.5], [68, 0, 34, 10, 0.4]], [[24, 0, 20, 13, 1.5], [68, 0, 34, 11, 1.2], [-26, 19, 4, 4, 0.8], [-26, -19, 4, 4, 0.8], [62, 27, 4, 4, 0.8], [62, -27, 4, 4, 0.8]]].map(l => l.map(([x, ...r]) => [x - 30, ...r]));
    return { N: 7, count: { left: 6, right: 6, water: RN + 5, eggs1: 10, eggs2: 10 }, front: flow([[0, 130], [0.3, 70], [0.6, 64], [0.75, 78], [1, 92]]),
      tracks: { body: { at: t => mix(pose(t)[0], 6, dip(t)), mat: base }, left: W(1), right: W(-1), eggs1: egg(0), eggs2: egg(1),
        water: { at: t => t < 0.64 ? (() => { for (const q of touch) if (t > q - 0.012 && t < q + 0.078) return 1 + clamp((t - q + 0.012) / 0.085, 0, 1) * (RN - 1); return 0; })() : RN + 1 + 3 * sm(DOWN - 0.03, 0.82, t), mat: t => [t < 0.425 ? X1 : t < 0.62 ? X2 : P(t)[0], 0, 0, 0, 1] } },
      make: { body: k => MADE.spinner(free(POSE[k])), left: k => MADE.spinner({ wing: 1, flat: WP[k][0], bend: WP[k][1] }), right: k => MADE.spinner({ wing: -1, flat: WP[k][0], bend: WP[k][1] }), eggs1: k => eggs(k, { ...E, seed: 5 }), eggs2: k => eggs(k, { ...E, seed: 9 }), water: k => rings(k, [[], [], ...DIPS]) },
      box: t => { const p = P(t), f = flow([[0, -66, -70, 150, 108], [0.20, -66, -72, 150, 108], [0.27, -66, -96, 150, 108], [T1, -76, -60, 140, 118], [0.45, -76, -110, 140, 110], [0.52, -76, -190, 150, 104], [0.585, -76, -226, 150, 112], [0.66, -80, -70, 150, 92], [DOWN, -76, -34, 150, 96], [0.85, -76, -50, 158, 62], [1, -84, -74, 168, 62]])(t), y = t < T1 - 0.06 || t > 0.60 ? p[1] : mix(p[1], 62, sm(T1 - 0.06, T1 - 0.02, t) * (1 - sm(0.58, 0.60, t))); return [p[0] + f[0], y + f[1], p[0] + f[2], y + f[3]]; },
      homeAt: t => flow([[0, -0.40, 0.06], [0.25, -0.38, 0.08], [0.45, -0.34, 0.12], [0.60, -0.34, 0.12], [0.74, -0.34, 0.20], [0.92, -0.32, 0.44], [1, -0.30, 0.46]])(t), home: [-0.34, 0.12], reach: 170, lim: [0.02, 0.95], scene: "film" };
  }

  InsectHatch.enlist("danicalay", mayfly);
})();
