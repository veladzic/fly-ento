"use strict";
/* Schlupf der Insekten in 3D: dasselbe Tier in vielen Haltungen, fly-render.js blendet dazwischen weich über (tracks). Körper aus insect-nymphs.js und insect-adults.js.
   Gleiche Achsen: x = Körper, y nach oben, z zum Betrachter. Bei Eintags- und Köcherfliege ist y = 0 der Wasserspiegel. t läuft von 0 (Schlupfbereit) bis 1 (fertig) */
(function () {
  const { mode, lin, PI, TAU, clamp, mix, sm, add, sub, cross, len, norm, gauss, curve, sheet, kit } = InsectModel.TOOL, { vmix, put } = InsectModel.KIT, MADE = InsectModel.MADE, { abs, cos, sin, pow, max, min, sqrt, floor, sign, hypot } = Math;

  /* ---------- Werkzeug ---------- */
  /* Verlauf durch Stützwerte [t, a, b, …], weich und ohne Überschwingen */
  function flow(R) {
    const n = R.length, m = R[0].length, D = R.map((r, i) => r.map((_, k) => { if (!k || !i || i === n - 1) return 0; const a = (r[k] - R[i - 1][k]) / (r[0] - R[i - 1][0]), b = (R[i + 1][k] - r[k]) / (R[i + 1][0] - r[0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }));
    return t => { t = clamp(t, R[0][0], R[n - 1][0]); let i = 0; while (i < n - 2 && t > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], h = b[0] - a[0], f = (t - a[0]) / h, o = []; for (let k = 1; k < m; k++) { const f2 = f * f, f3 = f2 * f; o.push((2 * f3 - 3 * f2 + 1) * a[k] + (f3 - 2 * f2 + f) * h * D[i][k] + (3 * f2 - 2 * f3) * b[k] + (f3 - f2) * h * D[i + 1][k]); } return o; };
  }
  /* Punkt auf einer Linie nach s Wegstrecke; hinter dem Ende geht es geradeaus weiter */
  function walk(P, m) { const C = curve(P, m || 14), S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + len(sub(C[i], C[i - 1]))); const n = C.length - 1; return { L: S[n], at: s => { if (s >= S[n]) return add(C[n], norm(sub(C[n], C[n - 1])), s - S[n]); let i = 0; while (i < n - 1 && S[i + 1] < s) i++; return vmix(C[i], C[i + 1], (s - S[i]) / (S[i + 1] - S[i] || 1)); } }; }
  /* zwei Knochen von A nach B, das Knie zeigt nach pole */
  function knee(A, B, a, b, pole) { let d = sub(B, A), l = len(d); const u = norm(d), L = clamp(l, abs(a - b) + 0.3, a + b - 0.15), E = add(A, u, L), x = (a * a - b * b + L * L) / (2 * L), h = sqrt(max(0, a * a - x * x)), p = norm(add(pole, u, -(pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2]))); return [add(add(A, u, x), p, h), E]; }

  /* Richtungen der Fläche je Punkt; Naht geschlossener Körper geglättet */
  function normals(g, N, o) {
    const p = g.p, I = g.i, m = p.length, n = g.n ? Float64Array.from(g.n) : new Float64Array(m);
    if (!g.n) { for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, x1 = p[c] - p[b], y1 = p[c + 1] - p[b + 1], z1 = p[c + 2] - p[b + 2], x2 = p[a] - p[b], y2 = p[a + 1] - p[b + 1], z2 = p[a + 2] - p[b + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z; }
      if (g.w) for (let k = 0; k + g.w <= m / 3; k += g.w) { const i = k * 3, j = (k + g.w - 1) * 3; if (abs(p[i] - p[j]) + abs(p[i + 1] - p[j + 1]) + abs(p[i + 2] - p[j + 2]) > 1e-3) continue; for (let q = 0; q < 3; q++) n[i + q] = n[j + q] = n[i + q] + n[j + q]; } }
    for (let k = 0, j = o * 4; k < m; k += 3, j += 4) { const l = hypot(n[k], n[k + 1], n[k + 2]) || 1; N[j] = n[k] / l * 32767; N[j + 1] = n[k + 1] / l * 32767; N[j + 2] = n[k + 2] / l * 32767; }
  }
  /* alle Teile eines Tiers mit gleichem Material zu einer Fläche: spart Zeichenaufrufe. full = auch Farben und Dreiecke */
  function pack(K, full) {
    const G = new Map(), S = [], out = [];
    for (const s of K.solids) { const k = s.mat + JSON.stringify(s.color) + (s.stripe || 0); let g = G.get(k); if (!g) { G.set(k, g = { mat: s.mat, color: s.color, stripe: s.stripe, l: [], n: 0, m: 0 }); S.push(g); } g.l.push(s.geo); g.n += s.geo.p.length / 3; g.m += s.geo.i.length; }
    for (const g of S) { const q = { mat: g.mat, color: g.color, stripe: g.stripe, key: { p: new Float32Array(g.n * 3), n: new Int16Array(g.n * 4) } }; if (full) { q.u = new Float32Array(g.n * 2); q.c = new Float32Array(g.n * 4); q.i = new Uint32Array(g.m); } let o = 0, z = 0;
      for (const e of g.l) { q.key.p.set(e.p, o * 3); normals(e, q.key.n, o); if (full) { q.u.set(e.u, o * 2); q.c.set(e.c, o * 4); for (let i = 0; i < e.i.length; i++) q.i[z++] = e.i[i] + o; } o += e.p.length / 3; } out.push(q); }
    return { solids: out, batches: K.done().map(b => ({ name: b.name, n: b.n, key: { p: new Float32Array(b.p), t: new Float32Array(b.t) }, ...(full ? { a: new Float32Array(b.a), b: new Float32Array(b.b), c: new Float32Array(b.c), i: new Uint32Array(b.i) } : {}) })) };
  }
  /* Haltungen sammeln: die erste bringt Farben und Dreiecke mit, die übrigen nur Orte */
  function collect(track, P) {
    const F = P[0]; P.forEach(q => F.solids.forEach((s, i) => { if (!q.solids[i] || q.solids[i].key.p.length !== s.key.p.length) throw Error("Haltung passt nicht: " + track + " " + s.mat + i); }));
    return { solids: F.solids.map((s, i) => ({ mat: s.mat, color: s.color, stripe: s.stripe, u: s.u, c: s.c, i: s.i, track, keys: P.map(q => q.solids[i].key) })), batches: F.batches.map((b, i) => ({ name: b.name, n: b.n, a: b.a, b: b.b, c: b.c, i: b.i, track, keys: P.map(q => q.batches[i].key) })) };
  }

  /* ---------- Die leere Haut ----------
     Haut der Nymphe: durchscheinend, je dunkler gefärbt, desto dichter. Sie reißt oben an Kopf und Brust entlang der Mitte auf; die beiden Hälften klappen um eine Linie an den Seiten nach außen */
  function skin(K, o) {
    const lum = (r, g, b) => 0.3 * r + 0.55 * g + 0.15 * b;
    for (const s of K.solids) { s.mat = "memb"; s.color = [0, 200, 5]; s.stripe = 0; const c = s.geo.c, e = s.part === "eyes" ? 0.34 : 0; for (let i = 0; i < c.length; i += 4) c[i + 3] = e || 0.34 + 0.50 * (1 - sm(0.02, 0.30, lum(c[i], c[i + 1], c[i + 2]))); s.geo = slit(s, o); }
    const base = K.solids.map(s => s.geo.p), pads = K.solids.map(s => s.part === "wings");
    return a => { K.solids.forEach((s, k) => { const p = base[k], q = new Array(p.length), sd = s.geo.side; for (let i = 0, j = 0; i < p.length; i += 3, j++) { const x = p[i], y = p[i + 1], z = p[i + 2], e = sd && sd[j] || sign(z) || 1, f = a * o.gape(pads[k] ? o.pad : x), hz = o.hinge(pads[k] ? min(x, o.pad + 6) : x) * e, hy = o.hy, w = f > 0 && y > hy ? (pads[k] ? 1 : sm(0, 2.2, y - hy)) : 0, h = f * w, c = cos(h), n = sin(h) * e, vz = z - hz, vy = y - hy; q[i] = x; if (w) { q[i + 1] = hy - vz * n + vy * c; q[i + 2] = hz + vz * c + vy * n; } else { q[i + 1] = y; q[i + 2] = z; } } s.geo = { ...s.geo, p: q }; }); return K; };
  }
  /* Dreiecke im Bereich des Risses entlang z = 0 aufschneiden */
  function slit(s, o) {
    const g = s.geo; if (!o.cut.includes(s.part)) return g; const p = g.p.slice(), u = g.u.slice(), c = g.c.slice(), I = [], side = new Int8Array(p.length), twin = new Map(); let n = p.length / 3; const sides = Array.from({ length: n }, () => 0);
    const mk = (a, b, f, e) => { for (let k = 0; k < 3; k++) p.push(k === 2 ? 0 : mix(p[a * 3 + k], p[b * 3 + k], f)); for (let k = 0; k < 2; k++) u.push(mix(u[a * 2 + k], u[b * 2 + k], f)); for (let k = 0; k < 4; k++) c.push(mix(c[a * 4 + k], c[b * 4 + k], f)); sides.push(e); return n++; };
    const own = (a, e) => { if (abs(p[a * 3 + 2]) > 1e-4) return a; const k = a + (e > 0 ? "+" : "-"); if (!twin.has(k)) { const q = mk(a, a, 0, e); twin.set(k, q); } return twin.get(k); };
    for (let k = 0; k < g.i.length; k += 3) { const t = [g.i[k], g.i[k + 1], g.i[k + 2]], z = t.map(a => p[a * 3 + 2]), y = max(...t.map(a => p[a * 3 + 1])), x = (p[t[0] * 3] + p[t[1] * 3] + p[t[2] * 3]) / 3;
      if (y < o.hy + 0.5 || x < o.x0 || x > o.x1 || (min(...z) > 1e-4) || (max(...z) < -1e-4)) { I.push(...t); continue; }
      for (const e of [1, -1]) { const L = []; for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, A = t[a], B = t[b], za = z[a] * e, zb = z[b] * e; if (za >= -1e-4) L.push(own(A, e)); if (za > 1e-4 && zb < -1e-4 || za < -1e-4 && zb > 1e-4) L.push(mk(A, B, za / (za - zb), e)); } if (L.length > 2 && L.some(a => abs(p[a * 3 + 2]) > 1e-4)) for (let a = 1; a < L.length - 1; a++) I.push(L[0], L[a], L[a + 1]); } }
    /* Richtungen vor dem Aufschneiden merken lohnt nicht: am Rand darf die Haut kantig sein */
    return { p, u, c, i: I, side: sides };
  }

  /* ---------- Wasserspiegel ---------- eingedrückt unter Füßen und Körper; dips = [x, z, rx, rz, Tiefe] */
  function pool(cx, dips) {
    const h = (x, z) => { let y = 0; for (const [a, b, rx, rz, d] of dips) { const q = pow((x - a) / rx, 2) + pow((z - b) / rz, 2); if (q < 14) y -= d * Math.exp(-q * 0.8); } return y; }, e = 0.4, n = [], f = t => { const q = t * 2 - 1; return q * (0.030 + 0.97 * pow(q, 6)) * 3400; };
    const g = sheet(118, 118, (u, v) => { const x = cx + f(u), z = f(v); n.push(...norm([h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)])); return [[x, h(x, z), z], [0, 0, 0], 1]; }); g.n = n; return { solids: [{ geo: g, mat: "film", part: "water", color: [0, 0, 0] }], done: () => [] };
  }

  /* ---------- Flügel, die sich entfalten ----------
     In der Scheide liegt der Flügel wie eine Ziehharmonika zusammengeschoben. Beim Füllen streckt er sich vom Ansatz zur Spitze; was an Länge fehlt, steckt in den Falten.
     o: L Länge, na/nb Zahl der Falten längs und quer, k0/k1 gefaltete Länge und Breite, w1 größte Breite, root [Körperstelle, Höhe], ang Winkel zum Rücken, roll 1 = flach auf dem Rücken, 0 = aufgestellt, E = wie weit entfaltet, out(a, b, m) fertige Wölbung */
  const wob = (x, y) => (sin(x * 5.1 + y * 3.3) + 0.6 * sin(x * 11.7 - y * 6.1 + 1.3) + 0.4 * sin(y * 13.1 + 2.1)) / 2, zig = x => { const f = x - floor(x), t = f < 0.5 ? f * 4 - 1 : 3 - f * 4; return t * (1.5 - 0.5 * t * t); };
  function unfold(ax, o) {
    const q = ax.at(o.root[0] / 100), M = 80, len0 = [0], ga = a => sm(0, 1, clamp(o.E * 1.75 - 0.75 * a, 0, 1)), gb = a => sm(0, 1, clamp(o.E * 1.5 - 0.5 * a, 0, 1)), ka = a => mix(o.k0, 1, ga(a)), kb = a => mix(o.k1, 1, gb(a)); for (let i = 1; i <= M; i++) len0.push(len0[i - 1] + ka((i - 0.5) / M) / M);
    const along = a => { if (a <= 0) return a * ka(0); const x = min(a, 1) * M, i = min(M - 1, floor(x)); return mix(len0[i], len0[i + 1], x - i) + max(0, a - 1); }, ca = cos(o.ang), sa = sin(o.ang), r = o.roll, v = norm([mix(-sa, 0, r), mix(ca, -0.42, r), mix(0, 0.90, r)]), n = norm([0, mix(0, 0.90, r), mix(1, 0.42, r)]);
    return s => (a, b, t, m) => { const A = ka(a), B = kb(a), X = o.L * along(a), Y = o.L * b * B, fold = 0.5 * o.pack * (o.L / (2 * o.na) * sqrt(max(0, 1 - A * A)) * zig(a * o.na + 0.42 * wob(a * 2 + s, b * 6)) * (0.75 + 0.35 * wob(b * 9 + 2, a * 5)) * sm(0, 0.06, a) + o.w1 / (2 * o.nb) * sqrt(max(0, 1 - B * B)) * zig(m * o.nb + 0.38 * wob(a * 5, m * 2 + s)) * (0.75 + 0.35 * wob(a * 8, m * 4 + 1))), up = o.out(a, b, m, t) * mix(0.10 + 0.25 * min(1, o.pack * 2), 1, gb(a)), w = r * o.w1 * o.k1 - Y, z = up + fold + r * 1.2, y = o.root[1];
      return put(q, y + X * sa + w * v[1] + z * n[1], s * max(0.12, w * v[2] + z * n[2]), X * ca + w * v[0]); };
  }

  /* ========== Eintagsfliege: Große Maifliege (Ephemera danica) schlüpft an der Oberfläche ========== */
  function mayfly() {
    const Q = 1.14, piv = [36, 6.2], sx = flow([[0, 60], [0.72, 60], [1, 108]]), sy = flow([[0, -30], [0.05, -20], [0.12, -2.0], [0.3, -0.8], [0.7, 0.2], [1, 0.4]]), tilt = flow([[0, 0.66], [0.12, 0.46], [0.34, 0.40], [0.72, 0.20], [1, 0.10]]);
    const shuck = t => { const h = tilt(t)[0], c = cos(h), s = sin(h); return { c, s, h, x: sx(t)[0] - Q * (piv[0] * c + piv[1] * s), y: sy(t)[0] - Q * (-piv[0] * s + piv[1] * c), z: -16 * sm(0.72, 1, t) }; };
    const M = (H, x, y, z) => [H.x + Q * (x * H.c + y * H.s), H.y + Q * (-x * H.s + y * H.c), H.z + Q * (z || 0)];
    /* Brust: Ort der Körperstelle 24, Neigung (Kopf hoch), Beugung des Kopfs. Vor 0,14 steckt alles in der Haut */
    const T = flow([[0.14, 54.5, -7, 0.46, 0.02], [0.20, 55, 1, 0.52, 0.45], [0.27, 52, 9.5, 0.74, 0.90], [0.34, 46.5, 16, 0.88, 0.80], [0.42, 39, 20, 0.80, 0.46], [0.50, 28, 21, 0.62, 0.26], [0.58, 13, 20.4, 0.46, 0.15], [0.66, -3, 19.2, 0.33, 0.08], [0.74, -18, 18.2, 0.22, 0.04], [0.82, -26, 17.5, 0.14, 0], [0.90, -29, 17.2, 0.115, 0], [1, -30, 17.2, 0.115, 0]]);
    const dir = (a, l) => [cos(a) * l, sin(a) * l, 0];
    function body(t) {
      const H = shuck(t), inn = 1 - sm(0.13, 0.20, t), w = T(max(0.14, t)), c0 = M(H, 32, 0.4), p24 = vmix([w[0], w[1], 0], c0, inn), ph = mix(w[2], H.h, inn), hd = w[3] * (1 - inn), kap = mix(0.16, 0, inn);
      const p10 = add(p24, dir(-ph, -14)), p0 = add(p10, dir(-ph + hd, -10)), p40 = add(p24, dir(-ph - kap, 16.6));
      /* Weg in die Haut hinein: durch den Riss, dann ihre Achse entlang */
      const nx = (p40[0] - H.x) * H.c - (p40[1] - H.y) * H.s, x0 = nx / Q, tail = add(p40, dir(-ph - kap, 5)), P = [p40]; if (x0 < 38) P.push(vmix(tail, M(H, 42, 5.0), 0.35)); for (const [x, y] of [[43, 4.4], [50, 1.6], [58, -0.2], [70, -1.0], [84, -1.4], [100, -1.2]]) if (x > x0 + 6) P.push(M(H, x, y)); const W = walk(P), S = x0 < 38 ? walk(P.slice(0, 3)).L : 0;
      /* frei: der Hinterleib steht leicht nach hinten oben */
      const f = ph - 0.115, q58 = add(p40, dir(-0.20 - f * 0.9, 18)), q78 = add(q58, dir(-0.05 - f * 0.7, 20)), q100 = add(q78, dir(0.12 - f * 0.5, 22.2)), rel = sm(0.70, 0.80, t);
      return { H, ph, S, P, rel, t, ax: [p0, p10, p24, p40, vmix(W.at(18), q58, rel), vmix(W.at(38), q78, rel), vmix(W.at(60), q100, rel)], p24 };
    }
    const E = t => sm(0.44, 0.90, t), up = t => sm(0.40, 0.66, t);
    /* Beine: in der Haut gestreckt am Bauch nach hinten, dann nach vorn und unten geschwungen, zuletzt auf dem Wasser */
    const LEG = [{ x: 11.5, y: -7.4, z: 5.4, L: [15.5, 18, 25], go: [0.28, 0.42] }, { x: 21, y: -8.9, z: 7.0, L: [15, 16, 9.4], go: [0.34, 0.46] }, { x: 30.5, y: -7.6, z: 6.8, L: [16.3, 19.4, 10.5], go: [0.40, 0.52] }];
    function legs(B, toes) {
      const t = B.t; return (s, ax) => LEG.map((l, n) => {
        const q = ax.at(l.x / 100), k = mix(0.8, 1, sm(0.16, 0.30, t)), hip = put(q, l.y * k, s * l.z * k), cox = put(q, l.y * k + 1.8, s * (l.z * k - 2.2), 1.2), w = sm(l.go[0], l.go[1], t), fr = (d, y, z) => norm(add(add(q.d.map(x => x * d), q.u, y), [0, 0, 1], z * s));
        const fold = [fr(0.97, 0.06, 0.02), fr(0.99, 0.08, -0.04), fr(0.99, 0.10, -0.05)], ln = mix(0.50, 1, sm(l.go[0] - 0.05, l.go[0] + 0.09, t)), sw = sin(t * TAU * 3.4 + n * 2.1 + (s > 0 ? 0 : 2.6)) * sm(0.46, 0.52, t) * (1 - sm(0.74, 0.82, t));
        const base = [B.p24[0], 0], tx = n === 0 ? base[0] - 46 + 5 * sw : n === 1 ? base[0] - 22 + 7 * sw : base[0] + 34 + 6 * sw, tz = s * (n === 0 ? 17 : n === 1 ? 34 : 35), toe = [tx, 0.15, tz], h = norm([toe[0] - hip[0], 0, toe[2] - hip[2]]), dt = norm([h[0], -0.16, h[2]]), an = add(toe, dt, -l.L[2]), [kn, ak] = knee(hip, an, l.L[0], l.L[1], [h[0] * 0.25, 1, h[2] * 0.35]);
        let st = [norm(sub(kn, hip)), norm(sub(ak, kn)), dt]; if (n === 0) { const hi = [norm([-14, 5.5, 3.8 * s]), norm([-17.5, 4, -0.8 * s]), norm([-25, 2.5, -1.4 * s])], g = sm(0.66, 0.84, t); st = st.map((d, i) => norm(vmix(d, hi[i], g))); }
        const D = fold.map((d, i) => norm(add(vmix(d, st[i], w), [-0.15, -0.9, 0.5 * s], 1.6 * w * (1 - w)))), a = add(hip, D[0], l.L[0] * ln), b = add(a, D[1], l.L[1] * ln), e = add(b, D[2], l.L[2] * ln); if (toes && w > 0.7 && e[1] < 2.2 && e[1] > -3) toes.push([e[0], e[2], 4.6, 4.6, 1.7 * sm(0.7, 1, w) * (1 - sm(0.4, 2.2, e[1]))]);
        return { hip: [hip[0], hip[1], hip[2] * s], cox: [cox[0], cox[1], cox[2] * s], knee: [a[0], a[1], a[2] * s], ank: [b[0], b[1], b[2] * s], toe: [e[0], e[1], e[2] * s], free: true, ...(n === 0 ? { wf: 2.1, rs: 0.80 } : {}) };
      });
    }
    function dun(t, toes) {
      const B = body(t), ex = sm(0.15, 0.30, t), fat = x => { if (B.rel === 1) return 1; const d = x - 40 - B.S, a = mix(1, mix(0.82, 0.58, sm(60, 98, x)), sm(-3, 9, d)) - 0.07 * gauss(d, 0, 5) * ex; return mix(mix(0.66, 1, ex), mix(a, 1, B.rel), sm(34, 44, x)); };
      const e = E(t), r = 1 - up(t), roll = 1 - sm(0.42, 0.62, t), big = clamp(e * 1.4, 0, 1), rk = sm(0.18, 0.34, t);
      return MADE.dun({ ax: B.ax, floor: () => {}, gnd: () => -9e3, fat, legs: legs(B, toes),
        tailPath: (s, q, L) => { const H = B.H, W = walk([B.ax[6], ...B.P.filter(p => { const a = sub(p, B.ax[6]), d = norm(sub(B.ax[6], B.ax[5])); return a[0] * d[0] + a[1] * d[1] + a[2] * d[2] > 3; }), ...(s ? [[109, -0.7, 3.6], [121, 0.5, 8.2], [133, 2.6, 14], [143, 4.6, 20]] : [[110, -0.1, 0], [123, 1.2, 0], [136, 3.4, 0], [147, 6.2, 0]]).map(p => M(H, p[0], p[1], s * p[2]))]), z = 10 * (s < 0 ? 1.12 : 1), fr = [[0, 0.8, 0.9], [0.18, 1.2, 0.16], [0.45, 3.6, 0.45], [0.75, 6.75, 0.78], [1, 9, 1]], k = sm(0.76, 0.93, t);
          return fr.map(([f, y, v]) => { const a = put(q, y, s ? s * (1.5 + z * (f ? v : 0)) : 0.02 * z * f, f * L), b = f ? W.at(f * L * mix(0.72, 1, sm(0.5, 0.75, t))) : put(q, 0.2, s * 1.0); return vmix(b, a, k); }); }, clasp: mix(0.2, 1, sm(0.68, 0.80, t)), tailR: mix(0.55, 0.86, sm(0.6, 0.85, t)), vr: mix(0.42, 1, sm(0.2, 0.8, e)),
        fore: ax => unfold(ax, { L: 99, na: 6, nb: 4, k0: mix(0.23, 0.29, ex), k1: mix(0.20, 0.27, ex), w1: 38, root: [27.5, mix(3.6, 6.9, rk)], ang: mix(1.18, 0.05, r), roll, E: e, pack: rk * mix(0.62, 1, big), out: (a, b, m, t) => 1.0 + 3.2 * sm(0, 0.12, 0.13 - a) + 7.5 * a * a + 1.6 * sin(clamp(a, 0, 1) * PI) + 1.5 * b + 0.30 * cos(m * 13 * TAU) * sm(0.12, 0.5, t) }),
        hind: ax => unfold(ax, { L: 41, na: 4, nb: 3, k0: mix(0.40, 0.46, ex), k1: 0.38, w1: 19, root: [32.5, mix(2.6, 5.2, rk)], ang: mix(0.88, 0.02, r), roll, E: e, pack: rk * mix(0.5, 1, big), out: (a, b, m, t) => 3.0 + 4.0 * a * a + 1.4 * sin(clamp(a, 0, 1) * PI) + 0.4 * cos(m * 8 * TAU) * t }) });
    }
    const N = 20, at = t => t * (N - 1), wT = x => 7.9 * pow(sm(8, 34, x), 0.22);
    /* bis wohin der Hinterleib noch in der Haut steckt, in ihren eigenen Maßen */
    const tip = t => { if (t < 0.14) return 118; const B = body(t), n = B.ax[6], x = ((n[0] - B.H.x) * B.H.c - (n[1] - B.H.y) * B.H.s) / Q; return t < 0.7 ? max(40, min(118, x + 3)) : mix(max(40, x + 3), -40, sm(0.70, 0.80, t)); };
    return { N, front: flow([[0, 36], [0.2, 40], [0.42, 62], [1, 64]]), tracks: { dun: { at }, water: { at }, skin: { at: t => 2 * flow([[0.10, 0], [0.16, 0.20], [0.27, 0.95], [0.4, 1], [0.7, 1], [0.9, 0.72], [1, 0.7]])(t)[0], lin: true, mat: t => { const H = shuck(t); return [H.x, H.y, H.z, -H.h, Q]; } } },
      make: { dun: k => { const t = k / (N - 1); return dun(t); }, water: k => { const t = k / (N - 1), toes = [], B = body(t); { const f = legs(B, toes), ax = InsectModel.KIT.axis(B.ax); f(1, ax); f(-1, ax); } return pool(0, toes); } },
      skin: () => { const o = { x0: 8, x1: 47, hy: 1.4, pad: 38, cut: ["thorax", "pronotum", "head"], gape: x => 1.22 * sm(6, 17, x) * (1 - sm(41, 49, x)), hinge: x => x < 17 ? 5.2 : wT(x) * 0.96 }, f = skin(MADE.burrower({ bare: true }).K, o); return [0, 0.5, 1].map(a => () => f(a)); },
      tune: { memb: t => [sm(0.27, 0.38, t), tip(t), 5, sm(0, 0.05, t) * (1 - sm(0.20, 0.42, t))], wing: t => [0.12, mix(0.40, 0.55, E(t)) + 0.55 * gauss(t, 0.76, 0.09), mix(0.34, 0.22, E(t))] },
      box: flow([[0, 8, -78, 168, 16], [0.10, 2, -58, 150, 26], [0.19, -6, -42, 112, 34], [0.33, -18, -40, 104, 48], [0.46, -44, -30, 74, 58], [0.60, -78, -26, 62, 84], [0.74, -92, -20, 62, 108], [0.86, -92, -20, 92, 112], [1, -88, -22, 112, 112]]), reach: 150, home: [-0.34, 0.13], lim: [0.02, 0.80], scene: "film" };
  }

  /* ---------- Anmeldung ---------- */
  const SET = { dun: mayfly }, done = new Map();
  const rest = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  /* rechnet alle Haltungen, in kleinen Stücken, damit die Seite bedienbar bleibt; tell(0–1) meldet den Fortschritt */
  function prepare(id, tell) {
    if (done.has(id)) return done.get(id); const job = (async () => {
      const D = SET[id](), out = { solids: [], batches: [] }, LOD = 0.72, names = Object.keys(D.make), all = names.length * D.N + 3; let z = 0; const run = async (f, q, full) => { let K; mode(LOD, q); try { K = f(); } finally { mode(1, false); } const p = pack(K.K || K, full); z++; if (tell) tell(z / all); await rest(); return p; }, join = c => { out.solids.push(...c.solids); out.batches.push(...c.batches); };
      const S = D.skin(), P = []; for (let k = 0; k < S.length; k++) P.push(await run(S[k], false, k === 0)); join(collect("skin", P));
      for (const n of names) { const P = []; for (let k = 0; k < D.N; k++) P.push(await run(() => D.make[n](k), k > 0, k === 0)); join(collect(n, P)); }
      for (const s of out.solids) { if (D.tune[s.mat]) s.tune = D.tune[s.mat]; if (s.mat === "cuti" && s.track !== "skin" || s.mat === "wing") s.rest = D.N - 1; }
      return { ...out, tracks: D.tracks, box: D.box(1), boxAt: D.box, frontAt: D.front && (t => D.front(t)[0]), reach: D.reach, home: D.home, lim: D.lim, scene: D.scene, flat: 0, deep: 40, strands: 0 };
    })(); done.set(id, job); job.catch(() => done.delete(id)); return job;
  }
  window.InsectHatch = { prepare, has: id => !!SET[id], build: async (id, tell) => { const m = await prepare(id, tell); return { id: "schlupf:" + id, slots: [], make: () => m }; } };
})();
