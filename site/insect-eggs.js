"use strict";
/* Eiablage und letzte Stunde der erwachsenen Insekten in 3D. Baut auf insect-hatch.js auf: Körper als Haltungen, zwischen denen fly-render.js weich blendet; die Flügel sind eigene Spuren und schlagen über eine Drehmatrix.
   Achsen wie dort: x = Körper (Kopf links), y nach oben, y = 0 ist der Wasserspiegel. t läuft von 0 (Flug) bis 1 (ermattet auf dem Wasser) */
(function () {
  const { mode, lin, PI, TAU, clamp, mix, sm, add, sub, len, norm, gauss, noise, sheet, tube, kit } = InsectModel.TOOL, { UP, vmix, axis, put, blob, hairs } = InsectModel.KIT, MADE = InsectModel.MADE, { flow, knee } = InsectHatch.TOOL, { abs, cos, sin, pow, max, min, sqrt, floor, hypot } = Math;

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
  const RN = 15, rings = (k, last) => k > RN ? surface(0, last[k - RN - 1]) : surface(k, []);
  /* Wasserspiegel mit Ring k und Eindrücken D = [x, z, rx, rz, Tiefe] */
  function surface(k, D) {
    const R = 5.4 * (k - 1), A = k < 2 || k > RN - 2 ? 0 : 1.5 * (1 - sm(3, RN - 1, k)) * sm(1, 2.5, k), e = 0.4, n = [], f = t => { const q = t * 2 - 1; return q * (0.034 + 0.966 * pow(q, 6)) * 3400; };
    const w = d => { const q = d - R; return A * (sin(-q * TAU / 13) * Math.exp(-q * q / 150) * sm(0, 9, d + 4) - (k < 4 ? 1.6 * Math.exp(-d * d / 22) : 0)); };
    const h = (a, b) => { let y = A ? w(hypot(a, b)) : 0; for (const [c, d, rx, rz, z] of D) { const q = pow((a - c) / rx, 2) + pow((b - d) / rz, 2); if (q < 14) y -= z * Math.exp(-q * 0.8); } return y; };
    const g = sheet(132, 132, (u, v) => { const x = f(u), z = f(v); n.push(...norm([h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)])); return [[x, h(x, z), z], [0, 0, 0], 1]; }); g.n = n; return { solids: [{ geo: g, mat: "film", part: "water", color: [0, 0, 0] }], done: () => [] };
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

  /* ========== Bachgrund ==========
     runde Kiesel in einem Raster, darauf ein großer Stein mit flachem Rücken */
  const cob = (x, z, g, seed) => { const i0 = floor(x / g), k0 = floor(z / g); let h = 0; for (let i = i0 - 1; i <= i0 + 1; i++) for (let k = k0 - 1; k <= k0 + 1; k++) { const a = noise(i * 7.31 + 0.5, k * 5.17 + 0.5, seed), b = noise(i * 3.73 + 9.5, k * 8.91 + 4.5, seed + 1), c = noise(i * 5.51 + 2.5, k * 6.13 + 7.5, seed + 2), r = g * (0.42 + 0.36 * c), dx = (x - (i + 0.2 + 0.6 * a) * g) / r, dz = (z - (k + 0.2 + 0.6 * b) * g) / (r * (0.72 + 0.3 * a)), q = 1 - dx * dx - dz * dz; if (q > 0) h = max(h, r * 0.62 * pow(q, 0.55)); } return h; };
  const ROCK = { x: -64, z: 4, a: 176, b: 118, h: 62, y: -214 }, bed = (x, z) => ROCK.y - 26 + max(cob(x, z, 62, 3), 0.8 * cob(x + 31, z + 17, 27, 8)) + 5 * (noise(x * 0.012, z * 0.012, 4) - 0.5);
  const rockY = (x, z) => { const a = (x - ROCK.x) / ROCK.a, b = (z - ROCK.z) / ROCK.b, q = 1 - a * a - b * b; return q > 0 ? ROCK.y + ROCK.h * pow(q, 0.36) + (1.5 * sin(x * 0.045 + 1) * cos(z * 0.05 + 0.5) + 0.8 * sin(x * 0.11 + z * 0.07) + 0.4 * sin(x * 0.23 - z * 0.19 + 2)) * min(1, q * 3) : -999; };
  function creek() {
    const K = kit(3); K.own("stone"); K.solid(sheet(110, 240, (u, v) => { const e = pow(u, 0.86), h = v * TAU, r = e < 0.806 ? sin(e * PI * 0.62) : 1 - (e - 0.806) * 0.25, x = ROCK.x + ROCK.a * r * cos(h), z = ROCK.z + ROCK.b * r * sin(h); return [[x, e < 0.806 ? max(ROCK.y, rockY(x, z)) : ROCK.y - (e - 0.806) * 320, z], [0.3, 0.3, 0.3], 1]; }, true), "stone");
    const f = (t, a, b) => { const q = t * 2 - 1; return mix(a, b, 0.5 + 0.5 * q * (0.45 + 0.55 * q * q)); }; K.solid(sheet(300, 260, (u, v) => { const x = f(u, -1100, 1000), z = f(v, -900, 560); return [[x, bed(x, z), z], [0.3, 0.3, 0.3], 1]; }), "stone"); return K;
  }

  /* ========== Köcherfliege (Hydropsyche und Verwandte): taucht zum Grund, klebt die Eier an einen Stein, treibt mit eingeschlossener Luft nach oben und liegt mit offenen Flügeln im Film ==========
     Körper liegt auf y = 0, die Füße stehen auf y = -15.4 */
  function caddis() {
    const PV = [30, 0, 0], FOOT = -15.4, HOLD = [-66, 0, 0.03], AX = [[0, -0.8, 0], [10, 0.2, 0], [24, 0, 0], [40, -1.4, 0], [55, -2.2, 0], [72, -2.6, 0], [88, -2.6, 0]];
    const HP = [HOLD[0], rockY(HOLD[0], 0) - FOOT - 1.2, HOLD[2]], hold = all(mv(HP[0], HP[1], 0), rz(HP[2]), mv(-PV[0], -PV[1], 0));
    /* Fuß auf den Stein stellen: Ort im Tier so lange nachziehen, bis er in der Welt aufliegt */
    const step = (x, z) => { let y = FOOT; for (let i = 0; i < 4; i++) { const p = hit(hold, [x, y, z]); y += rockY(p[0], p[2]) + 0.9 - p[1]; } return [x, y, z]; };
    const LEG = [{ x: 12, y: -8.6, z: 6.2, L: [13.1, 18.4, 13.3] }, { x: 21.5, y: -9.3, z: 7.6, L: [19.5, 20.4, 12] }, { x: 31, y: -8.1, z: 7.4, L: [24.3, 30.5, 23.5] }];
    const STAND = [[-22, FOOT, 23], [29, FOOT, 47], [84, FOOT, 40]], tuck = [[40, -18, 11], [0.95, -0.1, -0.1], [-0.2, -1, 0.4]], trail = [[101, -13, 20], [0.98, 0.05, 0.05], [0.2, -0.5, 1]];
    /* Haltung: ax, Beine [Fuß, Richtung des Fußes, Knie zeigt nach], ant = Fühler nach hinten (0–1), up = Flügel angehoben, open = ausgebreitet, wet = Härchen liegen an */
    const swim = (toe, d) => ({ ax: AX, legs: [tuck, [toe, d, [0, 0.5, 1]], trail], ant: 1, up: 0, open: 0 });
    const lay = (x, z) => ({ ax: [[0, -1.4, 0], [10, -0.2, 0], [24, 0, 0], [38, -2.0, z * 0.06], [51, -5.6, z * 0.3], [65, -9.6, z * 0.66], [x, -11.0, z]], legs: STAND.map(p => [step(p[0], p[2])]), ant: 0.12, up: 0.30, open: 0 });
    const limp = o => ({ ax: AX.map(([x, y, z]) => [x, y + 0.6 * sm(50, 88, x), z]), legs: [[[-14, -17, 19], [-0.7, -0.5, 0.2]], [[36, -21, 36], [0.5, -0.7, 0.4], [0, 0.4, 1]], [[88, -17, 27], [0.9, -0.3, 0.2], [0.1, 0.3, 1]]], ant: 0.55, up: 0.04, open: o });
    const spent = { ax: AX.map(([x, y, z]) => [x, y * 0.6, z]), legs: [[[-24, -1.6, 21], [-0.9, 0, 0.4]], [[30, -1.8, 49], [0.3, 0, 0.9]], [[92, -1.8, 30], [0.95, 0, 0.3]]], ant: 0.1, up: 0, open: 1 };
    const POSE = [{ ax: AX, legs: STAND.map(p => [p]), ant: 0, up: 0, open: 0 }, swim([4, -15, 51], [-0.55, -0.2, 0.8]), swim([33, -20, 55], [0.15, -0.25, 0.95]), swim([64, -15, 33], [0.9, -0.05, 0.4]), lay(80, 0), lay(79, 11), lay(76, -11), { ...limp(0) }, limp(0), limp(0.34), limp(0.70), spent, spent];
    const paw = P => (s, ax) => LEG.map((l, n) => { const [toe, d, pole] = P.legs[n], q = ax.at(l.x / 88), hip = put(q, l.y, l.z), h = norm([toe[0] - hip[0], 0, toe[2] - hip[2]]), dt = d ? norm(d) : norm([h[0], -0.16, h[2]]), [kn, ak] = knee(hip, add(toe, dt, -l.L[2]), l.L[0], l.L[1], pole || [h[0] * 0.25, 1, h[2] * 0.35]); return { hip, cox: put(q, l.y + 5, l.z - 1), knee: kn, ank: ak, toe: add(ak, dt, l.L[2]), free: true, wob: 0, bow: 0.3, ...(n === 1 ? { rt: 1.25, rs: 1.05 } : {}) }; });
    const feel = P => (s, ax, q0) => { const g = s > 0 ? 1 : 1.2, h = ax.at(0.05), F = [[1.9, 0.8, 0.5], [3.8, 1.5, 1.1], [17.8, 5.3, 6.1 * g], [45.8, 8.1, 17 * g], [79.8, 6.0, 26 * g], [107.8, -1, 31 * g]], B = [[1.7, 1.2, 0.6], [2.6, 3.2, 1.3], [-10, 9.6, 6], [-38, 13, 10 * g], [-72, 10, 13 * g], [-100, 3, 15 * g]], k = P.ant; return F.map(([l, y, z], i) => { const e = B[i], a = put(h, 2.8 + y, s * (1.7 + z), -5 - l), b = put(h, 2.8 + e[1], s * (1.7 + e[2]), -5 - e[0]); return add(add(vmix(a, b, k), [0, 1, 0], 90 * k * (1 - k) * l / 108), [0, 0, s], 60 * k * (1 - k) * l / 108); }); };
    /* Flügel: e = 0 Dach über dem Hinterleib, 1 flach ausgebreitet. S = Richtung der Länge, B = vom Vorder- zum Hinterrand */
    const L = 113, th = 1.12, frame = (s, e, back) => { const p = mix(0, back, sm(0, 1, e)), r = th * (1 - sm(0, 0.9, e)), S = [cos(p), 0, s * sin(p)], F = [sin(p), 0, -s * cos(p)]; return { S, B: [F[0] * cos(r), sin(r), F[2] * cos(r)], N: [-F[0] * sin(r) * s * s, cos(r), -F[2] * sin(r)] }; };
    const wings = P => (ax, bR) => { const q = ax.at(14.5 / 88), e = P.open, cu = cos(P.up), su = sin(P.up); return (s, lift) => { const f = frame(s, e, 1.24); return (a, b, t, m) => { const v = max(0, bR(a) - b) * L, bg = 1.9 * sin(clamp(v / 40, 0, 1) * PI), y1 = 7.0 + 12.5 * sm(0, 0.8, a) - v * sin(th) + bg * cos(th) + 0.72 * Math.exp(-v / 2.2) - 0.9 * Math.exp(-v / 1.6) + lift, z1 = 0.5 + (s > 0 ? 0.3 : 0) + v * cos(th) + bg * sin(th) * 1.25, x1 = a * L;
      const roof = put(q, x1 * su + y1 * cu + 5 * (1 - cu), s * z1, x1 * cu - (y1 - 5) * su); if (!e) return roof;
      const w = sm(0, 0.3, e), R = (a * L), Y = (b - bR(a) * (1 - w)) * L, h = 6.4 + (0.9 - 6.4) * sm(0.02, 0.34, a) * sm(0.4, 1, e) + 12.5 * sm(0, 0.8, a) * (1 - w) + (1 - sm(0.5, 1, e)) * 16 * a * w, o = bg * (1 - w) + 0.5 * sin(a * 7 + b * 5) * w * sm(0.2, 0.5, a), z0 = mix(0.8, 6.2, w);
      const p = [f.S[0] * R + f.B[0] * Y + f.N[0] * o, h + f.B[1] * Y + f.N[1] * o + lift * w * 0.6, f.S[2] * R + f.B[2] * Y + f.N[2] * o + s * z0]; return vmix(roof, put(q, p[1], p[2], p[0]), w); }; }; };
    /* Hinterflügel: gefaltet unter dem Dach, offen ein breiter Fächer */
    const fan = (P, fold) => (s, u, c) => { const e = P.open, a = 0.18 + u * 0.60, t = 4 + c * 24 * sm(0, 0.3, u) * (1 - 0.5 * sm(0.75, 1, u)), F = fold(s, -1.3)(a, 0, t); if (!e) return F; const f = frame(s, e, 1.12), R = u * 82, W = (c - 0.12) * 47 * pow(sin(PI * clamp(0.04 + 0.90 * pow(u, 0.8), 0, 1)), 0.6), w = sm(0, 0.5, e), p = [27 + f.S[0] * R + f.B[0] * W, mix(9, 0.5 + 4.2 * pow(1 - sm(0, 0.5, u), 1.5), e) + f.B[1] * W + (1 - e) * 10 * u + 0.25 * cos(c * 9 * TAU) * u, f.S[2] * R + f.B[2] * W + s * 5.4]; return vmix(F, p, w); };
    function fly(P) {
      let fold = null, bR0 = null; const lay0 = wings(P), K = MADE.sedge({ ax: P.ax, legs: paw(P), ant: feel(P), hl: 0.7, hn: 0.32, lay: (ax, bR, l) => { const f = lay0(ax, bR, l), g = wings({ ...P, open: 0 })(ax, bR, l); bR0 = bR; fold = (s, lift) => (a, b, t) => g(s, lift)(a, bR(a) - t / L, 0.5, 0.3); return f; }, fan: (s, u, c) => fan(P, fold)(s, u, c) }).K, ax = axis(P.ax), back = a => a < 0.768 ? bR0(a) : 0.262 * (1 - pow((a - 0.768) / 0.236, 1.8)), front = a => -0.022 - 0.112 * pow(sin(PI * clamp(pow(a, 1.25) * 0.98, 0, 1)), 0.8);
      /* Luft in den Härchen: eine dünne spiegelnde Hülle um Brust und Hinterleib und außen auf den Flügeln */
      K.own("air"); K.solid(sheet(50, 44, (u, v) => { const x = mix(5, 86, u), q = ax.at(x / 88), r = (mix(6.6, 9.6, sm(4, 18, x)) - 3.0 * sm(30, 44, x) - 2.0 * sm(50, 88, x) + 1.9) * pow(sin(PI * clamp(u * 0.985 + 0.0075, 0, 1)), 0.32), h = v * TAU; return [put(q, r * sin(h) - 0.6, r * cos(h) * 0.98), [0.6, 0.7, 0.7], 1]; }, true), "memb", [0, 500, 5], 2);
      const W = wings(P)(ax, bR0); for (const s of [1, -1]) { const g = W(s, 0); K.solid(sheet(44, 26, (u, v) => { const a = 0.02 + 0.93 * u, b = mix(back(a), front(a), v), p = g(a, b, 0.5, 0.5); return [[p[0], p[1] + 0.5, p[2] + s * 1.2], [0.6, 0.7, 0.7], 1]; }), "memb", [0, 500, 5], 2); }
      return K;
    }
    /* Ablauf: Haltung, Ort der Brust, Neigung (plus = Kopf nach unten) */
    const S0 = 0.205, S1 = 0.445, oar = t => 2 - cos((t - S0) / (S1 - S0) * TAU * 9), inn = t => sm(S0 - 0.02, S0 + 0.01, t) * (1 - sm(S1 - 0.02, S1, t));
    const pose = t => { if (t < S1) return mix(flow([[0, 0], [0.10, 0], [S0, 1], [S1, 1]])(t)[0], oar(t), inn(t)); if (t < 0.52) return mix(1, 4, sm(S1, 0.505, t)); if (t < 0.665) return 4 + 1.9 * sm(0.52, 0.535, t) * (0.5 - 0.5 * cos((t - 0.52) * TAU * 26)) * (1 - sm(0.655, 0.665, t)); return flow([[0.665, 4], [0.70, 7.4], [0.86, 8], [0.885, 8.7], [0.90, 8.3], [0.925, 9.6], [0.94, 9.2], [0.975, 11], [1, 12]])(t)[0]; };
    const P = flow([[0, 96, -FOOT + 0.3, 0], [0.09, 84, -FOOT, 0], [0.13, 78, 11, 0.30], [0.17, 62, -8, 0.78], [S0, 44, -34, 0.95], [0.30, 6, -78, 0.86], [0.40, -44, HP[1] + 36, 0.60], [0.455, HP[0], HP[1] + 5, 0.14], [0.485, ...HP], [0.665, ...HP], [0.70, HP[0] + 7, HP[1] + 14, -0.16], [0.78, HP[0] + 44, -78, -0.30], [0.86, HP[0] + 86, -13, -0.16], [0.90, HP[0] + 100, -5, -0.04], [0.95, HP[0] + 108, 1.4, 0], [1, HP[0] + 118, 1.8, 0]]);
    const at = t => { const p = P(t), w = sm(0.70, 0.74, t) * (1 - sm(0.84, 0.90, t)), g = inn(t); return [p[0] - 2.2 * g * sin((t - S0) / (S1 - S0) * TAU * 9), p[1] + w * 1.6 * sin(t * 90), p[2] + w * 0.10 * sin(t * 61) + (t > 0.87 && t < 0.95 ? 0.05 * sin(t * 260) * sm(0.87, 0.885, t) * (1 - sm(0.93, 0.95, t)) : 0)]; }, base = t => { const [x, y, a] = at(t); return all(mv(x, y, 0), rz(a), mv(-PV[0], -PV[1], 0)); };
    /* Gelege: eine Schicht dicht an dicht, von der Mitte nach außen */
    const TIP = hit(hold, [78, 0, 0]), EG = []; { const g = 2.36; for (let i = -9; i <= 9; i++) for (let k = -9; k <= 9; k++) { const x = (i + (k & 1) * 0.5) * g, z = k * g * 0.866, d = hypot(x / 13.5, z / 15.5) + 0.16 * (noise(x * 0.2 + 5, z * 0.2 + 5, 2) - 0.5); if (d < 1) EG.push([x, z, d]); } EG.sort((a, b) => a[2] - b[2]); }
    const patch = k => { const K = kit(7), r = K.r; K.own("eggs"); EG.forEach(([x, z], i) => { const e = 1.22 * sm(0, 1, clamp(k / 7 * (EG.length + 40) - i, 0, 40) / 40), X = TIP[0] + x + (r() - 0.5) * 0.4, Z = z + (r() - 0.5) * 0.4, Y = rockY(X, Z) + 0.55 * e - 0.3, c = vmix(lin("#d9cfa4"), lin("#bfae76"), r()); K.solid(sheet(8, 10, (u, v) => { const f = u * PI, q = sin(f) * e; return [[X + q * cos(v * TAU), Y + cos(f) * e * 0.8, Z + q * sin(v * TAU)], c, 1.3]; }, true), "cuti"); }); return K; };
    const near = (l, s) => l.map(([x, z, rx, rz, d]) => [x - 30, z, rx, rz, d * s]), FEET = STAND.flatMap(([x, , z]) => [[x, z, 4.8, 4.8, 1.7], [x, -z, 4.8, 4.8, 1.7]]), LIE = [[16, 0, 26, 12, 1.0], [62, 0, 34, 9, 0.7], [28, 60, 20, 44, 0.25], [28, -60, 20, 44, 0.25]];
    const WP = [near(FEET, 1), near(FEET, 1), near(FEET, 0.5), 1, ...Array.from({ length: RN }, (_, i) => i + 1), [], near(LIE, 0.5), near(LIE, 1), near(LIE, 1)], W0 = 4, W1 = W0 + RN, wx = [[0.10, t => P(t)[0]], [0.55, () => 60], [2, t => P(t)[0]]];
    return { N: POSE.length, count: { water: WP.length, rock: 1, patch: 8 }, front: flow([[0, 78], [0.2, 60], [0.8, 60], [1, 96]]), clearAt: t => sm(0.12, 0.24, t) * (1 - sm(0.84, 0.95, t)),
      tracks: { fly: { at: pose, mat: base }, rock: { at: () => 0 }, patch: { at: t => 7 * sm(0, 1, (t - 0.525) / 0.135), lin: true, mat: () => [0, 0, 0, 0, 1] },
        water: { at: t => t < 0.115 ? flow([[0, 0], [0.09, 1], [0.115, 3]])(t)[0] : t < 0.5 ? mix(W0, W1, clamp((t - 0.125) / 0.10, 0, 1)) : t < 0.94 ? mix(W0, W1, clamp((t - 0.875) / 0.07, 0, 1)) : W1 + 3 * sm(0.94, 1, t), mat: t => [t < 0.118 ? P(t)[0] : t < 0.5 ? 58 : t < 0.94 ? HP[0] + 96 : P(t)[0], 0, 0, 0, 1] } },
      make: { fly: k => fly(POSE[k]), rock: creek, patch, water: k => Array.isArray(WP[k]) ? surface(0, WP[k]) : surface(WP[k], []) },
      tune: { memb: t => [0, 500, 5, 1.0001 + 0.95 * (1 - sm(0.87, 0.93, t))] },
      box: t => { const [x, y] = P(t), f = flow([[0, -108, -46, 118, 64], [0.10, -108, -56, 118, 56], [0.17, -96, -78, 118, 62], [0.28, -100, -72, 112, 72], [0.42, -104, -66, 112, 66], [0.50, -72, -48, 112, 52], [0.58, -34, -44, 104, 46], [0.67, -44, -50, 108, 52], [0.76, -104, -62, 118, 60], [0.88, -108, -58, 118, 58], [1, -114, -62, 120, 58]])(t); return [x + f[0], y + f[1], x + f[2], y + f[3]]; },
      homeAt: t => flow([[0, -0.36, 0.16], [0.16, -0.36, 0.10], [0.30, -0.40, 0.10], [0.43, -0.34, 0.16], [0.545, 0.92, 0.30], [0.665, 1.00, 0.30], [0.77, -0.30, 0.06], [0.88, -0.36, 0.14], [1, -0.32, 0.50]])(t), home: [-0.36, 0.14], reach: 170, lim: [-0.10, 0.95], scene: "film" };
  }

  InsectHatch.enlist("danicalay", mayfly); InsectHatch.enlist("caddislay", caddis);
})();
