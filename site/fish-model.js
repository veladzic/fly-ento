"use strict";
/* Fische für insect-model.js: Koppe. Werkzeug aus insect-nymphs.js und insect-adults.js.
   x = Körper (Maul links bei 0, Ende der Schwanzflosse bei 100), y nach oben, z zum Betrachter. Der Körper entsteht aus drei Profilen (oben, unten, Breite), dazu Furchen für Maul und Kiemendeckel; Flossen haben einzelne Strahlen */
(function () {
  const { lin, PI, TAU, clamp, mix, sm, add, sub, cross, len, norm, gauss, curve, noise, sheet, tube, kit, stone, ground } = InsectModel.TOOL, { UP, vmix, axis, put } = InsectModel.KIT, { smooth } = InsectModel.MADE, { abs, cos, sin, pow, max, min, sqrt, floor, sign, hypot, atan2, exp } = Math;
  /* Kurve durch Stützpunkte [[x, y], …] ohne Überschwingen */
  function prof(P) {
    const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
    return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; };
  }
  /* Rauschen aus mehreren Größen, 0 bis 1 */
  const fbm = (x, y, z) => noise(x, y, z) * 0.55 + noise(x * 2.1 + 5, y * 2.1 - 3, z + 7) * 0.29 + noise(x * 4.3 - 2, y * 4.3 + 8, z + 13) * 0.16;

  /* ---------- Körper ----------
     o: x0/x1 = Anfang und Ende, T/B/W = Höhe über und unter der Achse, halbe Breite; k(x) = Form des Querschnitts; rings = Ringe [bis x, Anzahl]; nv rundherum;
     push(x, y, z, seite) = Beule oder Furche nach außen, col(x, y, z, c, sn) = [Farbe, Silber]; sc = Schuppen [Stärke, längs, rundherum, ab x] */
  function body(K, ax, o) {
    const X = x => (x - ax.x0) / ax.len, xs = []; let a = o.x0; for (const [e, n] of o.rings) { for (let i = 0; i < n; i++) xs.push(mix(a, e, i / n)); a = e; } xs.push(a);
    const at = (x, h) => { const c = cos(h), s = sin(h), k = o.k ? o.k(x) : 2, e = pow(max(0, 1 - pow(abs(c), k)), 1 / k), y = (s > 0 ? o.T(x) : -o.B(x)) * e, z = o.W(x) * c, u = o.push ? o.push(x, y, z, c, s) : 0, l = hypot(y / max(o.T(x), 0.1), z / max(o.W(x), 0.1)) || 1; return [y + u * y / max(o.T(x), 0.1) / l, z + u * z / max(o.W(x), 0.1) / l, c, s, y, z]; };
    const nu = xs.length - 1, nv = o.nv || 150, g = sheet(nu, nv, (u, v) => { const x = xs[Math.round(u * nu)], q = at(x, v * TAU + PI / 2), C = o.col(x, q[4], q[5], q[2], q[3]); return [put(ax.at(X(x)), q[0], q[1]), C[0], C[1]]; }, true);
    for (let i = 0; i <= nu; i++) for (let j = 0; j < g.w; j++) g.u[(i * g.w + j) * 2] = (xs[i] - o.x0) / (o.x1 - o.x0); /* Schuppen gleich lang, egal wie dicht die Ringe stehen */
    const S = o.sc || [0, 1, 1, 0]; K.solid(g, "fish", [S[1], S[2], (S[3] - o.x0) / (o.x1 - o.x0)], S[0]);
    return { X, at: (x, h, out) => { const q = at(x, h); return put(ax.at(X(x)), q[0] + (out || 0) * sin(h), q[1] + (out || 0) * cos(h)); }, top: x => put(ax.at(X(x)), o.T(x), 0), low: x => put(ax.at(X(x)), -o.B(x), 0) };
  }
  /* ---------- Flosse ----------
     n Strahlen; base(w), dir(w), l(w) mit w = 0 bis 1 von der ersten zur letzten; bow(t, w) = Verschiebung, cup = Wölbung; hard = Stachelstrahlen (ungeteilt, Haut dazwischen eingezogen);
     col(t, w, strahl) = [Farbe, Deckkraft]; split = ab wo sich die Strahlen teilen */
  function fin(K, o) {
    const n = o.n, per = o.per || 10, nv = (n - 1) * per, nu = o.nu || 44, sp = o.split == null ? 0.42 : o.split, R = o.r || 0.12;
    const ray = (t, w) => { const q = w * (n - 1), d = abs(q - Math.round(q)), wd = (o.hard ? 0.13 : 0.10) * (1 - 0.30 * t); if (o.hard) return gauss(d, 0, wd); if (sp >= 1) return gauss(d, 0, wd * 1.15); const s = 0.25 * sm(sp, 1.05, t), e = 0.10 * sm(sp + 0.28, 1.1, t); return max(gauss(d, s + e, wd), gauss(d, max(0, s - e), wd)); };
    const pt = (t, w) => { const b = o.base(w), d = norm(o.dir(w)), q = w * (n - 1), dq = abs(q - Math.round(q)), L = o.l(w) * (1 - (o.notch || (o.hard ? 0.16 : 0.03)) * pow(sin(PI * min(1, dq * 2) / 2), 1.5) * (o.free ? 1 + o.free(w) : 1)); let p = add(b, d, t * L); if (o.bow) p = add(p, o.bow(t, w)); return p; };
    const nrm = (t, w) => { const e = 0.02, a = sub(pt(min(1, t + e), w), pt(max(0, t - e), w)), b = sub(pt(t, min(1, w + e)), pt(t, max(0, w - e))); return norm(cross(a, b)); };
    const N = []; for (let i = 0; i <= 12; i++) for (let j = 0; j <= 24; j++) N.push(nrm(max(0.04, i / 12), j / 24)); const nAt = (t, w) => { const x = t * 12, y = w * 24, i = min(11, floor(x)), j = min(23, floor(y)), f = x - i, g = y - j, a = k => N[k]; return norm(vmix(vmix(a(i * 25 + j), a(i * 25 + j + 1), g), vmix(a(i * 25 + 25 + j), a(i * 25 + 26 + j), g), f)); };
    K.solid(sheet(nu, nv, (t, w) => { const r = ray(t, w), seg = o.hard ? 0 : pow(0.5 + 0.5 * cos(t * (o.seg || 26) * TAU), 6) * r * sm(0.15, 0.35, t), c = o.col(t, w, r, seg), p = add(pt(t, w), nAt(t, w), R * r * (1 - 0.7 * t)); return [p, c[0], clamp(c[1], 0, 1)]; }), "memb");
    return pt;
  }
  /* Auge: Kugel mit Blick in Richtung d, Iris und Pupille; am Rand verschwindet sie in der Haut */
  function eye(K, c, d, r, o) {
    K.own("eyes"); d = norm(d); const s = norm(cross(UP, d)), u = cross(d, s), P = o.pupil || 0.46, dark = lin("#050505");
    K.solid(sheet(40, 48, (a, v) => { const t = a * PI * 0.62, h = v * TAU, n = sin(t), q = n / sin(PI * 0.5), nose = P * (1 + (o.notch || 0) * pow(max(0, cos(h) * (o.side || 1)), 6)), f = [d, s, u], k = [cos(t) * (o.flat || 0.8), n * cos(h), n * sin(h)], p = [0, 1, 2].map(i => c[i] + r * (f[0][i] * k[0] + f[1][i] * k[1] + f[2][i] * k[2]));
      let C = vmix(o.iris, o.iris2, noise(cos(h) * q * 4 + 3, sin(h) * q * 4, 5) * 1.3 - 0.15); C = vmix(C, lin("#0b0a08"), 0.62 * sm(0.70, 0.95, q) + 0.45 * sm(0.4, 0.9, noise(h * 3, q * 5, 2)) * (0.4 + 0.6 * sm(-0.2, 1, sin(h)))); C = vmix(C, o.ring || o.iris, 0.85 * gauss(q, nose + 0.05, 0.035)); C = vmix(dark, C, sm(nose - 0.02, nose + 0.02, q)); return [p, C, 2.7]; }, true), "cuti", [1, 0, 0]);
  }
  /* Flecken: gleichmäßig verstreute Punkte je Seite; near(x, s, r) = Liste der nahen */
  function dots(seed, n, x0, x1, s0, s1, gap, ok) {
    const r = InsectModel.TOOL.kit(seed).r, L = []; for (let i = 0; i < n * 30 && L.length < n; i++) { const x = mix(x0, x1, r()), s = mix(s0, s1, r()), q = r(), g = gap(x, s); if (ok && !ok(x, s, r())) continue; if (L.every(e => hypot(e[0] - x, e[1] - s) > g)) L.push([x, s, q, r(), r()]); }
    const G = new Map(), C = 6, key = (a, b) => a * 1000 + b; L.forEach(e => { const a = floor(e[0] / C), b = floor(e[1] / C); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = key(a + i, b + j); (G.get(k) || G.set(k, []).get(k)).push(e); } });
    return (x, s) => G.get(key(floor(x / C), floor(s / C))) || [];
  }

  /* ========== Koppe (Cottus gobio): breiter, flacher Kopf mit den Augen oben, keine Schuppen, zwei Rückenflossen, Brustflossen wie Flügel gespreizt ========== */
  function bullhead() {
    const K = smooth(kit(91)), { own } = K, D = lin("#1a140d"), M = lin("#3f3322"), O = lin("#6a5a3d"), A = lin("#94805a"), P = lin("#c9bd9c"), W0 = lin("#ddd6c2");
    stone(K);
    const T = prof([[0, 0], [0.10, 0.7], [0.8, 1.7], [3, 3.6], [7, 6.0], [11, 7.9], [16, 9.0], [23, 9.9], [31, 10.2], [42, 9.1], [55, 7.2], [68, 5.0], [78, 3.7], [84, 3.9], [86.6, 3.5], [88.4, 1.8], [89, 0.2]]), B = prof([[0, 0], [0.10, 0.9], [0.8, 2.1], [3, 3.7], [8, 5.4], [15, 6.7], [24, 7.4], [34, 7.6], [46, 6.7], [58, 5.0], [70, 3.7], [79, 3.0], [84, 3.4], [86.6, 3.1], [88.4, 1.6], [89, 0.2]]), W = prof([[0, 0], [0.10, 1.7], [0.7, 4.2], [2.4, 7.0], [6, 10.0], [11, 12.2], [17, 13.7], [22, 13.6], [28, 11.4], [36, 9.3], [48, 7.3], [60, 5.2], [72, 3.3], [80, 2.0], [85, 1.0], [87.5, 0.45], [89, 0.10]]);
    const yG = x => ground(x, 0), ax = axis([[0, yG(0) + 9.6, 1.5], [14, yG(14) + 8.6, 0.4], [28, yG(28) + 8.5, 0], [45, yG(45) + 8.3, 0.2], [62, yG(62) + 7.2, 1.6], [80, yG(80) + 7.0, 6.0], [100, yG(100) + 8.4, 14]]); ax.x0 = 0; ax.len = 100;
    const mouth = x => -0.9 - 0.13 * x, opX = y => 24.4 - 0.055 * pow(y + 1.5, 2);
    const pushB = (x, y, z, c, s) => { let u = 0; const m = 1 - sm(8.6, 10.6, x), dy = y - mouth(x); u += m * (0.62 * gauss(dy, 1.15, 0.85) + 0.62 * gauss(dy, -1.2, 0.95) - 0.85 * gauss(dy, 0, 0.34)); /* Lippen und Maulspalte */
      const dx = x - opX(y); u += 0.55 * sm(-9, -0.8, dx) * (1 - sm(-0.7, 0.9, dx)) * sm(0.94, 0.62, abs(s)) - 0.22 * gauss(dx, 0.9, 0.8) * sm(0.92, 0.6, abs(s)); /* Kiemendeckel steht hinten ab */
      u -= 0.35 * gauss(x - 16.6 + 0.06 * y * y, 0, 0.8) * sm(6, 1, abs(y)) ; if (s > 0) u += 1.3 * exp(-(pow(x - 11.2, 2) + pow(abs(z) - 5.4, 2)) / 10) - 0.7 * gauss(abs(z), 0, 1.5) * gauss(x, 11, 4); /* Augenhöcker, dazwischen eine Mulde */
      u += 0.14 * (noise(x * 0.8, z * 0.8 + y, 4) - 0.5); return u; };
    const paint = (x, y, z, c, s) => { const a = abs(c), S0 = z * 0.9, n1 = fbm(x * 0.105, S0 * 0.13 + (z > 0 ? 3 : 41), 1), n2 = fbm(x * 0.34, y * 0.32 + S0 * 0.30, 9), n3 = noise(x * 1.3, y * 1.3 + z * 1.2, 5);
      let q = vmix(O, A, sm(0.32, 0.68, n2)); let sad = 0; for (const [m, w] of [[33, 3.6], [49.5, 4.2], [64, 3.4], [77.5, 2.6]]) sad = max(sad, gauss(x + 9 * (n2 - 0.5) + 7 * (n1 - 0.5) + 0.35 * (y < 0 ? y : 0), m, w) * sm(-6, 1.5, y));
      const n4 = fbm(x * 0.21 + 9, y * 0.20 + S0 * 0.19, 31), mar = sm(0.49, 0.60, n4 * 0.6 + n2 * 0.4); q = vmix(q, M, 0.85 * mar); q = vmix(q, D, 0.78 * sm(0.42, 0.80, sad * (0.72 + 0.5 * n4) + 0.35 * (n2 - 0.5))); q = vmix(q, P, 0.62 * sm(0.60, 0.70, fbm(x * 0.40 + 20, y * 0.42 + S0 * 0.3, 21)) * (1 - 0.7 * sad)); q = vmix(q, D, 0.65 * sm(0.62, 0.74, n3));
      const bel = sm(-2.2, -6.2, y + 1.6 * (n2 - 0.5) + 0.02 * (x > 60 ? x - 60 : 0) * 3); q = vmix(q, vmix(P, W0, 0.6), 0.92 * bel);
      if (x < 11) { const dy = y - mouth(x); q = vmix(q, D, 0.85 * gauss(dy, 0, 0.26) * (1 - sm(8.8, 10.2, x))); q = vmix(q, vmix(A, P, 0.5), 0.45 * gauss(dy, -1.3, 1.0) * sm(0.35, 0.6, n2)); q = vmix(q, M, 0.5 * gauss(dy, 1.2, 0.9) * sm(0.45, 0.6, n1)); }
      const dx = x - opX(y); q = vmix(q, D, 0.45 * gauss(dx, 0.5, 0.6) * sm(-7, -3.5, y) * sm(7, 3, y));
      { const e = hypot(x - 4.4, abs(z) - 3.9); if (s > 0) { q = vmix(q, D, 0.9 * sm(0.42, 0.25, e)); q = vmix(q, P, 0.4 * gauss(e, 0.62, 0.16)); } if (s > 0) q = vmix(q, M, 0.55 * gauss(hypot(x - 11.2, abs(z) - 5.6), 3.4, 0.9)); } return [q, 0.10 + 0.12 * bel]; };
    own("body"); const F = body(K, ax, { x0: 0, x1: 89, T, B, W, k: x => mix(2.5, 2.05, sm(14, 40, x)), rings: [[0.6, 12], [3, 20], [28, 120], [85, 180], [89, 24]], nv: 170, push: pushB, col: paint });
    /* Augen: oben auf dem Kopf, schräg nach außen */
    const lid = (x, z) => vmix(M, O, 0.2 + 0.6 * noise(x * 2, z * 2, 6));
    for (const s of [1, -1]) { const c = F.at(11.2, PI / 2 - s * 0.47, -1.45), d = norm([-0.20, 0.62, s * 0.80]); eye(K, c, d, 2.75, { iris: lin("#8f6a34"), iris2: lin("#33230f"), ring: lin("#c79a4e"), pupil: 0.52, flat: 0.86 });
      own("head"); const a1 = norm(cross(UP, d)), a2 = cross(d, a1), L = []; for (let i = 0; i <= 48; i++) { const h = i / 48 * TAU; L.push(add(add(add(c, a1, cos(h) * 2.58), a2, sin(h) * 2.58), d, 0.72 + 0.25 * sin(h))); } K.solid(tube(L, () => 0.40, 12, t => lid(cos(t * TAU) * 3, sin(t * TAU) * 3 + s), 0.08), "fish", [1, 1, 1], 0); }
    /* Flossen: Strahlen hell und dunkel gebändert, Haut fast klar */
    const band = (n, sh, dk) => (t, w, r, seg) => { const k = noise(w * 21, t * 2.2, 4) - 0.5, b = sm(0.44, 0.74, 0.5 + 0.5 * cos((t * n + sh + 0.75 * k) * TAU) + 0.5 * (noise(w * 34 + 5, t * 9, 8) - 0.5)) * sm(0.02, 0.12, t), c = vmix(vmix(A, P, 0.35), dk ? D : M, 0.92 * b); return [vmix(vmix(c, D, 0.30 * seg), M, 0.40 * (1 - r)), 0.13 + 0.80 * r + 0.20 * b * (1 - r) + 0.25 * (1 - sm(0, 0.14, t))]; };
    own("dorsal"); fin(K, { n: 7, hard: true, notch: 0.22, base: w => put(ax.at(F.X(mix(31, 44.5, w))), T(mix(31, 44.5, w)) - 0.35, 0), dir: w => [mix(0.10, 0.75, w), 1, 0.05], l: w => 5.6 * pow(sin(PI * mix(0.24, 0.90, w)), 0.7), r: 0.09, bow: (t, w) => [0, 0, 0.7 * sin(w * 5) * t], col: (t, w, r, seg) => { const q = band(2.1, 0.1, true)(t, w, r, seg); return [vmix(q[0], lin("#b98a45"), 0.35 * sm(0.80, 0.95, t)), q[1] + 0.12]; } });
    fin(K, { n: 17, split: 2, base: w => put(ax.at(F.X(mix(46.5, 76, w))), T(mix(46.5, 76, w)) - 0.3, 0), dir: w => [mix(0.45, 1.15, w), 1, 0.04], l: w => 10.2 * pow(sin(PI * mix(0.17, 0.83, pow(w, 0.85))), 0.55), r: 0.07, bow: (t, w) => [0.9 * t * t, -0.5 * t * t, (0.9 * sin(w * 7 + 1) + 0.5) * t * t], col: band(3.4, 0.15) });
    own("anal"); fin(K, { n: 12, split: 2, base: w => put(ax.at(F.X(mix(50, 73, w))), 0.35 - B(mix(50, 73, w)), 0), dir: w => [mix(0.75, 1.5, w), -0.62, 0.18], l: w => 7.6 * pow(sin(PI * mix(0.18, 0.84, pow(w, 0.9))), 0.55), r: 0.07, bow: (t, w) => [0.6 * t * t, 0.9 * t * t, 0.6 * sin(w * 6) * t * t], col: (t, w, r, s) => { const q = band(2.6, 0.2)(t, w, r, s); return [vmix(q[0], P, 0.45), q[1] * 0.85]; } });
    own("tail"); { const e = ax.at(F.X(86)), d0 = e.d; fin(K, { n: 13, split: 0.36, seg: 30, base: w => add(put(ax.at(F.X(85.2)), mix(3.5, -3.1, w), 0), d0, 1.6 * sin(w * PI)), dir: w => { const a = mix(0.52, -0.52, w); return add(add(d0.map(v => v * cos(a)), e.u, sin(a)), [0, 0, 0]); }, l: w => 15.2 * (0.84 + 0.16 * pow(sin(PI * w), 0.7)), r: 0.07, bow: (t, w) => add([0, 0, 0], e.z, 1.7 * t * t + 0.5 * sin(w * 8) * t), col: band(4.1, 0.05) }); }
    /* Brustflossen: große Fächer, die unteren Strahlen stützen auf dem Stein */
    own("pectoral");
    for (const s of [1, -1]) { const hAt = w => mix(0.10, -0.74, w), base = w => { const h = hAt(w); return F.at(25.6 + 0.9 * w, s > 0 ? h : PI - h, -0.4); };
      const dir = w => { const a = mix(0.32, 1.72, pow(w, 0.95)); return norm([cos(a) + 0.12, mix(0.30, -0.42, w), s * sin(a) + s * 0.34]); }, l = w => mix(20, 16, w) * (0.82 + 0.24 * sin(PI * mix(0.12, 0.92, w)));
      const raw = (t, w) => { const p = add(base(w), dir(w), t * l(w)); p[1] += 1.5 * sin(t * PI * 0.9) * (1 - 0.4 * w); const g = ground(p[0], p[2]) + 0.35; return p[1] < g ? g + 0.12 * (p[1] - g) + 0.3 : p[1]; };
      fin(K, { n: 14, split: 2, notch: 0.07, free: w => 2.8 * sm(0.45, 1, w), base, dir, l, r: 0.09, nu: 60, bow: (t, w) => [0, raw(t, w) - (base(w)[1] + norm(dir(w))[1] * t * l(w)), 0], col: band(4.6, 0.12) }); }
    /* Bauchflossen: schmal, brustständig */
    own("pelvic"); for (const s of [1, -1]) fin(K, { n: 5, split: 2, notch: 0.12, base: w => add(F.at(27 + 0.5 * w, s > 0 ? -1.12 + 0.12 * w : PI + 1.12 - 0.12 * w, -0.3), [0, 0, 0]), dir: w => [1, -0.10, s * mix(0.34, 0.82, w)], l: w => 13.5 * (0.70 + 0.34 * sin(PI * mix(0.2, 0.85, w))), r: 0.09, bow: (t, w) => { const p = add(F.at(27, s > 0 ? -1.1 : PI + 1.1, -0.3), norm([1, -0.10, s * 0.56]), t * 13); return [0, max(0, ground(p[0], p[2]) + 0.5 - p[1]) - 0.0, 0]; }, col: (t, w, r) => [vmix(P, A, 0.4 * r), 0.40 + 0.55 * r] });
    return { K, F };
  }

  /* ========== Anmeldung ========== */
  InsectModel.enlist("bullhead", { make: bullhead, box: [3, -20, 99, 20], home: [-0.55, 0.42], lim: [-0.05, 1.35], scene: "creek", deep: 58, marks: {
    head: [14, 9, 8, -0.75, 0.55, 2.2], eyes: [11, 10, 5.4, -0.7, 0.7, 3.6], skin: [56, 5, 5, 0.05, 0.30, 2.6], pectoral: [34, -3, 21, -0.35, 0.75, 2.2], dorsal: [40, 14, 0.5, 0.05, 0.25, 2.2], tail: [94, 3, 11, 0.3, 0.3, 2.4], pelvic: [35, -6.2, 9.5, 0.85, 0.16, 3] } });
  InsectModel.FISH = { prof, fbm, body, fin, eye, dots };
})();
