"use strict";
/* Schlupf der Insekten in 3D: dasselbe Tier in vielen Haltungen, fly-render.js blendet dazwischen weich über (tracks). Körper aus insect-nymphs.js und insect-adults.js.
   Gleiche Achsen: x = Körper, y nach oben, z zum Betrachter. Bei Eintags- und Köcherfliege ist y = 0 der Wasserspiegel, die Steinfliege sitzt auf trockenem Fels. t läuft von 0 (Schlupfbereit) bis 1 (fertig) */
(function () {
  const { mode, lin, PI, TAU, clamp, mix, sm, add, sub, cross, len, norm, gauss, curve, noise, sheet, tube, kit } = InsectModel.TOOL, { UP, vmix, axis, put, trunk, blob, hairs, leg, whip } = InsectModel.KIT, MADE = InsectModel.MADE, { abs, cos, sin, pow, max, min, sqrt, floor, sign, hypot } = Math;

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
    const [d0, d1] = o.dense || [0.34, 0.50], S = K.solids.filter(s => s.part !== "threads");
    for (const s of S) { s.mat = "memb"; s.color = [0, 200, 5]; s.stripe = 0; const c = s.geo.c, e = s.part === "eyes" ? 0.34 : 0; for (let i = 0; i < c.length; i += 4) c[i + 3] = e || d0 + d1 * (1 - sm(0.02, 0.30, lum(c[i], c[i + 1], c[i + 2]))); s.geo = slit(s, o); }
    const base = S.map(s => s.geo.p), fix = S.map(s => !!o.fix && o.fix.includes(s.part)), pads = S.map(s => o.pad != null && s.part === "wings");
    return a => { S.forEach((s, k) => { if (fix[k]) return; const p = base[k], q = new Array(p.length), sd = s.geo.side; for (let i = 0, j = 0; i < p.length; i += 3, j++) { const x = p[i], y = p[i + 1], z = p[i + 2], e = sd && sd[j] || sign(z) || 1, f = a * o.gape(pads[k] ? o.pad : x), hz = o.hinge(pads[k] ? min(x, o.pad + 6) : x) * e, hy = o.hy, w = f > 0 && y > hy ? (pads[k] ? 1 : sm(0, 2.2, y - hy)) : 0, h = f * w, c = cos(h), n = sin(h) * e, vz = z - hz, vy = y - hy; q[i] = x; if (w) { q[i + 1] = hy - vz * n + vy * c; q[i + 2] = hz + vz * c + vy * n; } else { q[i + 1] = y; q[i + 2] = z; } } s.geo = { ...s.geo, p: q }; }); return K; };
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
     o: L Länge, na/nb Zahl der Falten längs und quer, k0/k1 gefaltete Länge und Breite, w1 größte Breite, ra/rb = wie stark die Falten längs und quer ausfallen, soft = runde Falten, root [Körperstelle, Höhe], ang Winkel zum Rücken, roll 1 = flach auf dem Rücken, 0 = aufgestellt, E = wie weit entfaltet, out(a, b, m) fertige Wölbung */
  const wob = (x, y) => (sin(x * 5.1 + y * 3.3) + 0.6 * sin(x * 11.7 - y * 6.1 + 1.3) + 0.4 * sin(y * 13.1 + 2.1)) / 2, zig = x => { const f = x - floor(x), t = f < 0.5 ? f * 4 - 1 : 3 - f * 4; return t * (1.5 - 0.5 * t * t); };
  function pleat(o) {
    const ra = o.ra == null ? 1 : o.ra, rb = o.rb || 1, zg = o.soft ? x => sin(x * TAU) : zig, M = 80, len0 = [0], ga = a => sm(0, 1, clamp(o.E * 1.75 - 0.75 * a, 0, 1)), gb = a => sm(0, 1, clamp(o.E * 1.5 - 0.5 * a, 0, 1)), ka = a => mix(o.k0, 1, ga(a)), kb = a => mix(o.k1, 1, gb(a)); for (let i = 1; i <= M; i++) len0.push(len0[i - 1] + ka((i - 0.5) / M) / M);
    const along = a => { if (a <= 0) return a * ka(0); const x = min(a, 1) * M, i = min(M - 1, floor(x)); return mix(len0[i], len0[i + 1], x - i) + max(0, a - 1); }, at = s => (a, b, m) => { const A = ka(a), B = kb(a); return { x: o.L * along(a), y: o.L * b * B, B, g: gb(a), fold: 0.5 * o.pack * (ra * o.L / (2 * o.na) * sqrt(max(0, 1 - A * A)) * zg(a * o.na + 0.42 * wob(a * 2 + s, b * 6)) * (0.75 + 0.35 * wob(b * 9 + 2, a * 5)) * sm(0, 0.06, a) + rb * o.w1 / (2 * o.nb) * sqrt(max(0, 1 - B * B)) * zg(m * o.nb + 0.38 * wob(a * 5, m * 2 + s)) * (0.75 + 0.35 * wob(a * 8, m * 4 + 1))) }; }; return at;
  }
  function unfold(ax, o) {
    const q = ax.at(o.root[0] / 100), P = pleat(o), ca = cos(o.ang), sa = sin(o.ang), r = o.roll, v = norm([mix(-sa, 0, r), mix(ca, -0.42, r), mix(0, 0.90, r)]), n = norm([0, mix(0, 0.90, r), mix(1, 0.42, r)]);
    return s => (a, b, t, m) => { const { x: X, y: Y, g, fold } = P(s)(a, b, m), up = o.out(a, b, m, t) * mix(0.10 + 0.25 * min(1, o.pack * 2), 1, g), w = r * o.w1 * o.k1 - Y, z = up + fold + r * 1.2, y = o.root[1];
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

  /* ========== Große Steinfliege (Perla): schlüpft außerhalb des Wassers, festgekrallt am Fels ==========
     Gerechnet wird auf ebenem Fels, danach kippt alles um TILT, damit das Tier bergauf sitzt */
  const ROCK = { x: -10, z: 8, a: 262, b: 172 }, TILT = 0.26;
  const rockY = (x, z) => { const a = (x - ROCK.x) / ROCK.a, b = (z - ROCK.z) / ROCK.b, q = 1 - a * a - b * b; return q > 0 ? -46.3 + 40 * pow(q, 0.42) + (1.2 * sin(x * 0.045 + 1) * cos(z * 0.05 + 0.5) + 0.8 * sin(x * 0.11 + z * 0.07) + 0.45 * sin(x * 0.23 - z * 0.19 + 2)) * min(1, q * 3) : -99; };
  function rock() {
    const K = kit(3); K.own("stone"); K.solid(sheet(120, 260, (u, v) => { const e = pow(u, 0.86), h = v * TAU, r = e < 0.806 ? sin(e * PI * 0.62) : 1 - (e - 0.806) * 0.25, x = ROCK.x + ROCK.a * r * cos(h), z = ROCK.z + ROCK.b * r * sin(h); return [[x, e < 0.806 ? max(-46.3, rockY(x, z)) : -46.3 - (e - 0.806) * 320, z], [0.3, 0.3, 0.3], 2]; }, true), "stone"); return K;
  }
  function stonefly() {
    /* Mitte der Brust (Körperstelle 38): Ort, Neigung (Kopf hoch), Drehung zum Betrachter, Beugung des Kopfs. Vor 0,1 steckt alles in der Haut */
    const T = flow([[0.10, 38, -1.4, 0, 0, 0, 0], [0.17, 38.5, 1.8, 0, 0.12, 0, 0.42], [0.24, 39.5, 8.4, 0, 0.36, 0, 0.95], [0.31, 38, 16, 0, 0.66, 0, 0.90], [0.38, 35.5, 21, 0, 0.84, 0, 0.60], [0.45, 30, 23, 0, 0.80, 0, 0.32], [0.51, 21, 21.5, 0, 0.60, 0, 0.20], [0.57, 8, 18, 1, 0.36, 0.04, 0.12], [0.63, -12, 14, 3, 0.12, 0.12, 0.05], [0.69, -38, 9.5, 8, -0.04, 0.22, 0], [0.75, -62, 4.6, 14, -0.04, 0.28, 0], [0.80, -76, 2.8, 17, 0, 0.30, 0], [1, -78, 2.6, 17, 0, 0.30, 0]]);
    const dir = (p, w, l) => [cos(p) * cos(w) * l, -sin(p) * l, cos(p) * sin(w) * l], SK = [[56, 3.6], [64, 0.2], [74, -1.2], [86, -1.4], [100, -1.2]];
    function body(t) {
      const w = T(max(0.10, t)), ph = w[3], yw = w[4], hd = w[5], ex = sm(0.10, 0.17, t), A = [w[0], w[1] + (rockY(w[0], w[2]) + 6.3) * sm(0.60, 0.75, t), w[2]], kap = 0.16 * ex * (1 - sm(0.62, 0.72, t));
      const p26 = add(A, dir(ph, yw, -12)), p15 = add(p26, dir(ph - hd * 0.35, yw, -11)), p0 = add(p15, dir(ph - hd, yw, -15)), p52 = add(A, dir(ph + kap, yw, 14)), tail = add(p52, dir(ph + kap, yw, 6)), P = [p52];
      if (p52[0] < 48) P.push(vmix(tail, [54, 4.6, 0], 0.35)); for (const [x, y] of SK) if (x > p52[0] + 5) P.push([x, y, 0]); const W = walk(P), rel = sm(0.62, 0.70, t), f = 0.05 * sm(0.62, 0.68, t) * (1 - sm(0.70, 0.80, t));
      const q68 = add(p52, dir(ph - f, yw, 16)), q84 = add(q68, dir(ph - f * 1.4, yw * 0.96, 16)), q100 = add(q84, dir(ph - f, yw * 0.9, 16));
      return { t, A, ph, yw, rel, W, S: p52[0] < 48 ? walk([p52, vmix(tail, [54, 4.6, 0], 0.35), [56, 3.6, 0]]).L : 0, ax: [p0, p15, p26, A, p52, vmix(W.at(16), q68, rel), vmix(W.at(32), q84, rel), vmix(W.at(48), q100, rel)] };
    }
    /* Laufen: Schritte zählen zwischen 0,44 und 0,80, ein Fuß bleibt stehen, bis er an der Reihe ist */
    const G = 3, gait = flow([[0.44, 0], [0.76, G], [0.83, G + 1]]), when = flow([[0, 0.46], [G, 0.77], [G + 1, 0.82]]);
    const LEG = [{ x: 20.5, y: -2.6, z: 9.6, L: [19.5, 19.8, 8.6], to: [-50, 35], go: [0.37, 0.48] }, { x: 35, y: -2.6, z: 10.8, L: [21.4, 21, 9.6], to: [-21, 54], go: [0.41, 0.52] }, { x: 48.5, y: -2.6, z: 10.8, L: [26.4, 25, 9.9], to: [42, 57], go: [0.45, 0.58] }];
    const home = (t, n, s) => { const w = T(clamp(t, 0.46, 1)), [x, z] = LEG[n].to, c = cos(w[4]), q = sin(w[4]), X = w[0] + x * c - s * z * q, Z = w[2] + x * q + s * z * c; return [X, rockY(X, Z) + 0.85, Z]; };
    function legs(B) {
      const t = B.t; return (s, ax) => LEG.map((l, n) => {
        const q = ax.at(l.x / 100), k = mix(0.72, 1, sm(0.16, 0.32, t)), hip = put(q, l.y * k, s * l.z * k), cox = put(q, l.y * k + 0.5, s * (l.z * k - 3), 1.4), w = sm(l.go[0], l.go[1], t), fr = (d, y, z) => norm(add(add(q.d.map(x => x * d), q.u, y), q.z, z * s));
        const fold = n === 2 ? [fr(0.97, 0.02, -0.10), fr(0.98, 0.03, -0.14), fr(0.99, 0.02, -0.10)] : [fr(0.96, -0.10, 0.10), fr(0.98, -0.05, -0.10), fr(0.99, 0.02, -0.06)], ln = mix(0.46, 1, sm(l.go[0] - 0.12, l.go[0] + 0.05, t)), ps = (n + (s > 0 ? 0 : 1)) % 2 * 0.5, u = gait(t)[0] + ps, i = floor(u), f = u - i, sw = sm(0.45, 1, f), a0 = home(when(clamp(i - ps + 0.5, 0, G + 1))[0], n, s), a1 = home(when(clamp(i + 1.5 - ps, 0, G + 1))[0], n, s), toe = vmix(a0, a1, sw); toe[1] += min(7, len(sub(a1, a0)) * 0.3) * sin(PI * sw);
        const h = norm([toe[0] - hip[0], 0, toe[2] - hip[2]]), dt = norm([h[0], -0.12, h[2]]), an = add(toe, dt, -l.L[2]), [kn, ak] = knee(hip, an, l.L[0], l.L[1], [h[0] * 0.2, 1, h[2] * 0.2]), st = [norm(sub(kn, hip)), norm(sub(ak, kn)), w > 0.98 ? norm(sub(toe, ak)) : dt];
        const D = fold.map((d, i) => norm(add(vmix(d, st[i], w), [-0.2, -0.5, 0.8 * s], 1.3 * w * (1 - w)))), a = add(hip, D[0], l.L[0] * ln), b = add(a, D[1], l.L[1] * ln), e = add(b, D[2], l.L[2] * ln), m = p => [p[0], p[1], p[2] * s]; return { hip: m(hip), cox: m(cox), knee: m(a), ank: m(b), toe: m(e), free: true, wob: 0, bow: 0.6 * w };
      });
    }
    const E = t => sm(0.66, 0.93, t);
    function adult(t) {
      const B = body(t), ex = sm(0.13, 0.28, t), e = E(t), big = clamp(e * 1.4, 0, 1), rk = sm(0.16, 0.32, t), back = 1 - sm(0.30, 0.45, t);
      return MADE.stoneAdult({ ax: B.ax, legs: legs(B), vr: mix(0.45, 1, sm(0.1, 0.8, e)), fat: x => mix(mix(x < 24 ? 0.66 : 0.74, 1, ex), mix(mix(0.86, 1, B.rel), 0.70, (1 - B.rel) * sm(-2, 9, x - 52 - B.S)), sm(50, 58, x)),
        ant: (s, ax) => [[9, 0.6, 5, 2.2], [27, 1.2, s > 0 ? 13 : 16, 5.4], [46, 1.4, s > 0 ? 18 : 25, 4.4], [62, 0, s > 0 ? 19 : 31, 0.6]].map(([l, y, z, yf], i) => { const h = ax.at(0.046), a = put(ax.at((4.6 + l * 0.62) / 100), -2.2 - y * 0.6, s * [7.6, 8.6, 9.4, 9.0][i] * mix(0.8, 1, ex)), b = put(h, 0.6 + yf, s * (6.9 + z), -l), k = 1 - back; return add(vmix(a, b, k), h.z, s * 22 * k * (1 - k) * l / 62); }),
        wr: mix(0.30, 1, sm(0.18, 0.32, t)), tr: mix(0.62, 1, sm(0.62, 0.76, t)), tailPath: (s, q, g) => { const P = [B.ax[7]], gs = s > 0 ? 1 : 1.16; for (const p of [[100, -0.9, s * 3.1], [108.4, -0.4, s * 6.1], [124.5, 0.5, s * (3 + 9.4 * gs)], [143.1, 2.7, s * (3 + 17.7 * gs)], [160.5, 6.5, s * (3 + 26 * gs)]]) if ((p[0] - P[0][0]) > 4) P.push(p); const W = walk(P), k = sm(0.68, 0.79, t); return [[0, -0.6, 3.2], [12, -0.9, 5], [34, -0.4, 9.5 * g], [56, 1.4, 15 * g], [78, 4.4, 21 * g]].map(([l, y, z]) => { const a = put(q, y, s * z, l), b = l ? W.at(l * mix(0.74, 1, sm(0.4, 0.62, t))) : put(q, -0.4, s * 2.4); return vmix(b, a, k); }); },
        lay: ax => { const q = ax.at(0.42), P = pleat({ L: 112, na: 5, nb: 3, soft: true, ra: 0.30, rb: 1.7, k0: mix(0.20, 0.25, ex), k1: mix(0.36, 0.42, ex), w1: 30, E: e, pack: rk * mix(0.26, 0.42, big) }); return (s, dy) => { const f = P(s); return (a, b, u, m) => { const { x, y, g, fold } = f(a, b, m), z = mix(7.4, 8.8, g) + a - y, h = z / 18.5; return put(q, mix(mix(3.6, 5.6, rk), mix(8, 6.3, sm(0, 0.35, a)) - 0.8 * sm(0.6, 1, a) - 0.6, g) + dy * mix(0.4, 1, g) - 5.2 * pow(abs(h), 2.6) + fold + 0.16 * cos(m * 9 * TAU) * u * g, s * z, x - 11); }; }; } });
    }
    const KN = [0, 0.07, 0.12, 0.155, 0.19, 0.225, 0.26, 0.295, 0.33, 0.365, 0.40, 0.435, 0.46, 0.485, 0.51, 0.535, 0.56, 0.585, 0.61, 0.635, 0.66, 0.685, 0.71, 0.735, 0.76, 0.785, 0.82, 0.87, 0.93, 1], N = KN.length, at = flow(KN.map((t, i) => [t, i])), mat = () => [0, 0, 0, -TILT, 1];
    const tip = t => { if (t < 0.12) return 118; const x = body(t).ax[7][0]; return t < 0.62 ? min(118, x + 3) : mix(max(40, x + 3), -40, sm(0.62, 0.70, t)); };
    return { N, count: { rock: 1 }, tracks: { adult: { at: t => at(t)[0], mat }, rock: { at: () => 0, mat }, skin: { at: t => 2 * flow([[0.07, 0], [0.12, 0.20], [0.17, 0.62], [0.24, 0.98], [0.4, 1], [0.66, 1], [0.85, 0.80], [1, 0.78]])(t)[0], lin: true, mat } },
      make: { adult: k => adult(KN[k]), rock },
      skin: () => { const K = MADE.perla({ bare: true, floor: rockY, wander: 0, gl2: 0.7, gc: [lin("#8a7c66"), lin("#564b3b")] }).K; K.own("threads"); /* weiße Auskleidung der Atemröhren, sie bleibt in der Haut hängen */
        const o = { x0: 1.5, x1: 60, hy: 0.4, cut: ["thorax", "wings", "pronotum", "head", "eyes"], fix: ["legs", "claw"], dense: [0.70, 0.27], gape: x => 1.12 * sm(1, 12, x) * (1 - sm(50, 61, x)), hinge: x => mix(9.5, 12.2, sm(4, 20, x)) }, S = K.solids.length; for (const s of [1, -1]) for (const [x, l, z] of [[27, 9, 2.0], [34, 13, 0.4], [41, 11, 2.6], [47, 14, 1.0], [53, 8, 1.8]]) K.solid(InsectModel.TOOL.tube(curve([[x + s, -1.6, s * 8.4], [x + 1 + s, 2.6, s * 6.4], [x + l * 0.4, 5.6, s * z], [x + l * 0.8, 4.4, s * (z - 2.4)], [x + l, 2.0, s * (z - 3.4)]], 8), f => 0.27 * (1 - 0.7 * f) + 0.05, 6, () => lin("#d2ccba"), 0.5), "cuti");
        const T0 = K.solids.slice(S).map(s => ({ s, p: s.geo.p.slice() })), f = skin(K, o); return [0, 0.5, 1].map(a => () => { f(a); T0.forEach(({ s, p }) => { s.geo = { ...s.geo, n: null, p: p.map((v, i) => i % 3 === 1 ? mix(-1.6, v, a) : v) }; }); return K; }); },
      tune: { memb: t => [sm(0.28, 0.40, t), tip(t), 5, -0.72], cuti: () => [1, 0, 0], wing: t => [0.22, mix(0.35, 1.0, E(t)) + 0.35 * gauss(t, 0.80, 0.08), mix(0.30, 0.34, E(t))] },
      tint: { cuti: t => [0.48, 0.305, 0.048, 0.96 * (1 - 0.985 * sm(0.72, 1.0, t))], wing: t => [mix(0.46, 0.56, E(t)), mix(0.31, 0.47, E(t)), mix(0.075, 0.24, E(t)), 0.95 * (1 - 0.60 * sm(0.70, 0.86, t)) * (1 - 0.95 * sm(0.84, 1.0, t))] },
      box: flow([[0, -32, -52, 150, 22], [0.12, -26, -44, 126, 24], [0.30, -20, -34, 100, 44], [0.48, -56, -30, 88, 50], [0.62, -96, -26, 72, 44], [0.76, -134, -22, 60, 40], [1, -140, -22, 72, 40]]), reach: 175, home: [-0.52, 0.52], lim: [0.02, 1.35], scene: "bank" };
  }

  /* ========== Köcherfliege: die reife Puppe schwimmt nach oben und schlüpft an der Oberfläche ==========
     Puppe: starke Kiefer (mit ihnen hat sie den Köcher aufgeschnitten), Flügelscheiden bis zur Mitte des Hinterleibs, Fühler nach hinten gelegt, Mittelbeine als Ruder mit Haarsaum. Körperstellen wie bei der fertigen Fliege.
     oar = Stellung der Ruderbeine (0 vorn, 1 hinten) */
  const PUP = [[-3, -0.4], [10, 1.0], [24, 0.8], [38, 0.2], [54, -0.9], [70, -1.7], [84, -1.2], [97, 0.8]], ANT = [[0.4, 5.6, 2.6], [6, 9.2, 5.4], [16, 10.4, 7.8], [34, 9.2, 9.2], [54, 6.4, 8.8], [74, 3.2, 7.8], [92, 2.0, 6.0]];
  function pupa(oar) {
    const K = kit(83), { r, own, solid } = K, D = lin("#22150b"), A = lin("#9a6a30"), G = lin("#75863c"), P = lin("#d6cb9f"), W = lin("#4b3826"), ax = axis(PUP.map(p => [p[0], p[1], 0])), X = x => (x + 3) / 100.6, S = 1.0;
    own("body"); const sg = k => 34 + 62.5 * k / 9, wA = x => mix(8.6, 5.0, sm(40, 97, x));
    trunk(K, ax, { b: Array.from({ length: 10 }, (_, k) => X(sg(k))), over: 0.004, per: 12, nv: 60, k: 2.05, pw: 0.52, c1: 0.5, gl: 0.55, W: f => wA(f * 100.6 - 3), T: f => wA(f * 100.6 - 3) * 0.95, B: f => wA(f * 100.6 - 3) * 1.02, prof: s => 0.93 + 0.075 * pow(sin(PI * clamp(s, 0, 1)), 0.6), col: (k, s, c, sn) => vmix(vmix(vmix(G, P, 0.30 + 0.25 * noise(k + s * 3, c * 4, 2)), A, sn > 0 ? 0.25 : 0), P, 0.6 * (sm(0.90, 0.99, s) + 1 - sm(0.01, 0.10, s))) });
    /* Häkchenplatten auf dem Rücken und Haarsaum an den Seiten */
    for (const k of [2, 3, 4, 5]) for (const s of [1, -1]) blob(K, put(ax.at(X(sg(k) + 1.6)), wA(sg(k)) * 0.93, s * 1.9), [0.9, 0.35, 0.8], D, 0.6, 0, 8);
    own("thorax"); const wT = x => 10.0 * pow(sm(2, 17, x), 0.5) * mix(1, 0.86, sm(26, 39, x)), tT = x => 9.7 * pow(sm(2, 16, x), 0.5) * mix(1, 0.84, sm(26, 39, x)), xf = f => f * 100.6 - 3;
    trunk(K, ax, { b: [X(5), X(38)], per: 60, nv: 72, k: 2.05, pw: 0.52, gl: 0.6, W: f => wT(xf(f)), T: f => tT(xf(f)), B: f => tT(xf(f)) * 0.98, col: (k, s, c, sn, f) => vmix(vmix(A, W, 0.25 + 0.5 * noise(f * 30, c * 3 + sn * 3, 5)), P, 0.5 * gauss(abs(c), 0, 0.05) * (sn > 0 ? 1 : 0)) });
    own("head"); const hc = put(ax.at(X(2.4)), 0, 0); blob(K, hc, [6.2, 6.1, 6.6], (y, x, z) => vmix(vmix(A, W, 0.2 + 0.4 * noise(y * 3, z * 3, 4)), P, 0.4 * sm(0.2, -0.6, x) * sm(0.4, -0.4, y)), 0.6, 0, 34); own("eyes"); for (const s of [1, -1]) blob(K, [hc[0] - 0.6, hc[1] + 0.9, s * 4.9], [3.3, 3.6, 2.4], lin("#0d0907"), 1.4, s * 0.22, 20);
    /* Oberlippe, gekreuzte Kiefer und Taster */
    own("jaws"); blob(K, [hc[0] - 5.4, hc[1] - 1.6, 0], [1.7, 1.5, 2.4], () => vmix(A, W, 0.4), 0.5, 0, 14);
    for (const s of [1, -1]) { const J = curve([[hc[0] - 3.6, hc[1] - 3.2, s * 3.6], [hc[0] - 7.0, hc[1] - 3.8 + s * 0.35, s * 3.9], [hc[0] - 10.0, hc[1] - 3.6 + s * 0.5, s * 1.9], [hc[0] - 11.6, hc[1] - 3.2 + s * 0.6, -s * 1.4]], 10), c = f => vmix(lin("#4c1f0a"), lin("#170803"), f); solid(tube(J, f => 1.25 * (1 - 0.82 * f) + 0.08, 12, c, 1.4), "cuti"); for (const i of [0.52, 0.66, 0.80]) { const q = J[Math.round(i * (J.length - 1))]; solid(tube([q, add(q, [0.7, 0, -s * 0.9])], f => 0.42 * (1 - 0.85 * f) + 0.03, 7, () => c(0.8), 1.4), "cuti"); }
      solid(tube(curve([[hc[0] - 2.6, hc[1] - 4.2, s * 2.2], [hc[0] - 4.4, hc[1] - 6.8, s * 3.0], [hc[0] - 2.2, hc[1] - 9.6, s * 3.4], [hc[0] + 2.4, hc[1] - 11.2, s * 3.2]], 9), f => 1.15 - 0.4 * f, 10, () => vmix(A, P, 0.35), 0.5), "cuti"); }
    /* Fühlerscheiden: vom Kopf über den Rücken nach hinten */
    own("antennae"); for (const s of [1, -1]) whip(K, [[-2.4, 3.0, s * 2.0], [-2.2, 5.0, s * 2.2], ...ANT.map(p => [p[0], p[1], s * p[2]])], { r: 1.35, N: 60, m: 46, e: 0.35, col: f => vmix(vmix(A, P, 0.3), W, 0.5 * pow(0.5 + 0.5 * cos(f * 60 * TAU), 4)) });
    /* Flügelscheiden: zwei Paar an den Seiten, dunkel kurz vor dem Schlupf */
    own("wings"); for (const s of [1, -1]) for (const [x0, l, m0, m1, w, R] of [[23, 33, 1.62, 1.95, 0.50, 11.0], [15, 40, 1.30, 1.72, 0.72, 11.5]]) {
      const pt = (u, c) => { const th = mix(m0, m1, u) + c * w * pow(max(0, 1 - pow(u, 2.6)), 0.55) * sm(-0.35, 0.25, u), x = x0 + l * u, q = ax.at(X(x)), k = mix(R, wA(x) + 1.7, sm(0.35, 1, u)) - 0.9 * pow(abs(c), 4); return put(q, cos(th) * k, s * sin(th) * k); };
      solid(sheet(44, 34, (u, c0) => { const c = c0 * 2 - 1, vn = pow(0.5 + 0.5 * cos(c * 4.5 * TAU + u * 2), 10) * sm(0.05, 0.3, u); return [pt(u, c), vmix(vmix(W, A, 0.25 + 0.35 * noise(u * 8, c * 4, 3)), D, 0.6 * vn + 0.5 * sm(0.9, 1, abs(c)) + 0.4 * sm(0.92, 1, u)), 0.6]; }), "cuti"); }
    /* Beine: vorn und hinten angelegt, die Mittelbeine lang, flach und mit Schwimmhaaren besetzt */
    const c = { f: (t, a) => vmix(vmix(A, P, 0.35), W, 0.2 + 0.2 * noise(t * 8, a * 3, 1)), t: () => vmix(A, P, 0.35), s: t => vmix(vmix(A, P, 0.4), W, 0.45 * pow(0.5 + 0.5 * cos(t * 5 * TAU), 3)) }, L0 = { free: true, wob: 0, bow: 0.2, claws: 2, cl: 1.5, col: c };
    const dr = (a, y, l) => { const d = norm([sin(a), y, cos(a)]); return d.map(v => v * l); }, a = oar, h2 = [21, -6.4, 7.0], k2 = add(h2, dr(mix(-0.50, 0.42, a), -0.28, 16)), n2 = add(k2, dr(mix(-1.02, 1.02, a), -0.10, 20)), t2 = add(n2, dr(mix(-0.86, 1.42, a), -0.02, 16));
    for (const s of [1, -1]) { leg(K, { ...L0, s, n: 0, seg: 5, wf: 2.2, tf: 1.8, rt: 1.35, rs: 1.05, cox: [13, -5.6, 5], hip: [12, -7.6, 6.0], knee: [4.5, -11.4, 8.4], ank: [13, -14.2, 7.4], toe: [25, -13.2, 6.4] }); leg(K, { ...L0, s, n: 2, seg: 5, wf: 2.2, tf: 1.8, rt: 1.25, rs: 1.05, cox: [30, -5.4, 6], hip: [31, -7.4, 6.8], knee: [46, -10.6, 8.4], ank: [66, -9.6, 7.4], toe: [82, -7.8, 6.2] });
      const tw = (a, u, k) => norm(add(a.map(v => v * k * 0.80), u, k * 0.60)), l = leg(K, { ...L0, s, n: 1, seg: 5, wf: 2.4, tf: 1.7, rt: 1.7, tt: 1.0, rs: 1.35, cox: [21, -4.8, 6], hip: h2, knee: k2, ank: n2, toe: t2 }), A2 = [n2[0], n2[1], s * n2[2]], T2 = [t2[0], t2[1], s * t2[2]], dt = norm(sub(T2, A2)), sd = norm(cross(dt, UP)); own("swim"); /* Haarsaum */
      for (const k of [1, -1]) { hairs(K, 70, z => { const t = 0.30 + 0.70 * z(), e = l.S(t); return [add(e.p, e.s, k * 1.3), norm(add(tw(e.s, e.u, k), e.d, 0.9)), 7.4 * (0.7 + 0.5 * z())]; }, () => vmix(P, A, 0.25), 0.17); hairs(K, 96, z => { const t = z(); return [add(vmix(A2, T2, t), sd, k * 1.0), norm(add(tw(sd, norm(cross(sd, dt)), k), dt, 0.9)), 9.4 * (0.7 + 0.5 * z()) * (1 - 0.35 * t)]; }, () => vmix(P, A, 0.25), 0.17); } }
    own("tails"); const e = ax.at(X(96)); for (const s of [1, -1]) solid(tube(curve([put(e, 0.4, s * 2.0, -1), put(e, 1.4, s * 2.6, 4), put(e, 3.0, s * 3.0, 9)], 8), f => 1.05 * (1 - 0.7 * f), 9, () => vmix(A, W, 0.4), 0.6), "cuti");
    hairs(K, 130, z => { const x = 66 + 28 * z(), s = z() < 0.5 ? 1 : -1, q = ax.at(X(x)); return [put(q, -0.6 - z(), s * wA(x) * 0.97), norm([0.8, -0.5 + 0.7 * z(), s * 0.9]), 3.0 + 2.0 * z()]; }, () => vmix(W, A, 0.4), 0.09);
    return K;
  }
  function caddis() {
    const piv = [21, 9.4], sx = flow([[0, 66], [0.76, 66], [1, 98]]), sy = flow([[0, -40], [0.05, -27], [0.11, -7], [0.16, -0.8], [0.3, -0.4], [0.7, 0.2], [1, 0.4]]), tilt = flow([[0, 0.70], [0.10, 0.52], [0.18, 0.40], [0.36, 0.34], [0.60, 0.20], [0.80, 0.09], [1, 0.07]]);
    const shuck = t => { const h = tilt(t)[0], c = cos(h), s = sin(h); return { c, s, h, x: sx(t)[0] - (piv[0] * c + piv[1] * s), y: sy(t)[0] - (-piv[0] * s + piv[1] * c), z: -17 * sm(0.74, 1, t) }; }, M = (H, x, y, z) => [H.x + x * H.c + y * H.s, H.y - x * H.s + y * H.c, H.z + (z || 0)];
    /* Brust: Ort der Körperstelle 24, Neigung (Kopf hoch), Beugung des Kopfs. Vor 0,16 steckt alles in der Haut */
    const T = flow([[0.16, 66, -8, 0.42, 0.02], [0.22, 66, 0, 0.50, 0.42], [0.29, 63, 9, 0.70, 0.80], [0.36, 57, 16.4, 0.84, 0.66], [0.43, 48, 20, 0.78, 0.38], [0.50, 36, 21, 0.60, 0.22], [0.57, 20, 20.4, 0.42, 0.12], [0.64, 2, 19, 0.28, 0.06], [0.71, -14, 17.6, 0.15, 0.03], [0.78, -23, 16.4, 0.06, 0], [0.86, -26, 15.8, 0.01, 0], [1, -27, 15.6, 0, 0]]), dir = (a, l) => [cos(a) * l, sin(a) * l, 0], SK = PUP.slice(4);
    function body(t) {
      const H = shuck(t), inn = 1 - sm(0.15, 0.21, t), w = T(max(0.16, t)), p24 = vmix([w[0], w[1], 0], M(H, 24, 0.8), inn), ph = mix(w[2], H.h, inn), hd = w[3] * (1 - inn), kap = mix(0.17, 0.04, inn), p10 = add(p24, dir(-ph, -14)), p0 = add(p10, dir(-ph + hd + 0.11, -10)), p40 = add(p24, dir(-ph - kap, 16.2));
      const x0 = (p40[0] - H.x) * H.c - (p40[1] - H.y) * H.s, tail = add(p40, dir(-ph - kap, 5)), P = [p40]; if (x0 < 36) P.push(vmix(tail, M(H, 42, 3.0), 0.35)); for (const [x, y] of [[44, 0.2], ...SK]) if (x > x0 + 6) P.push(M(H, x, y)); const W = walk(P), S = x0 < 36 ? walk(P.slice(0, 3)).L : 0;
      const q = [p40]; for (const l of [11, 11, 13, 13]) q.push(add(q[q.length - 1], dir(-ph - 0.10 + 0.02 * q.length, l))); const rel = sm(0.66, 0.76, t);
      return { H, ph, S, P, x0, rel, t, p24, ax: [p0, p10, p24, p40, ...[11, 22, 35, 48].map((l, i) => vmix(W.at(l), q[i + 1], rel))] };
    }
    const E = t => sm(0.50, 0.88, t), LEG = [{ x: 12, y: -8.6, z: 6.2, L: [13.1, 18.4, 13.3], go: [0.30, 0.42] }, { x: 21.5, y: -9.3, z: 7.6, L: [19.5, 20.4, 12], go: [0.36, 0.48] }, { x: 31, y: -8.1, z: 7.4, L: [24.3, 30.5, 23.5], go: [0.42, 0.56] }];
    function legs(B, toes) {
      const t = B.t; return (s, ax) => LEG.map((l, n) => {
        const q = ax.at(l.x / 88), k = mix(0.74, 1, sm(0.18, 0.32, t)), hip = put(q, l.y * k, s * l.z * k), cox = put(q, l.y * k + 5, s * (l.z * k - 1)), w = sm(l.go[0], l.go[1], t), fr = (d, y, z) => norm(add(add(q.d.map(x => x * d), q.u, y), [0, 0, 1], z * s));
        const fold = [fr(0.98, 0.05, 0.0), fr(0.99, 0.09, -0.04), fr(0.99, 0.09, -0.05)], ln = mix(n === 2 ? 0.42 : 0.5, 1, sm(l.go[0] - 0.06, l.go[0] + 0.09, t)), sw = sin(t * TAU * 3.4 + n * 2.1 + (s > 0 ? 0 : 2.6)) * sm(0.48, 0.54, t) * (1 - sm(0.76, 0.84, t));
        const toe = [B.p24[0] + [-46, 5, 60][n] + [5, 7, 6][n] * sw, 0.15, s * [23, 47, 40][n]], h = norm([toe[0] - hip[0], 0, toe[2] - hip[2]]), dt = norm([h[0], -0.16, h[2]]), an = add(toe, dt, -l.L[2]), [kn, ak] = knee(hip, an, l.L[0], l.L[1], [h[0] * 0.25, 1, h[2] * 0.35]), st = [norm(sub(kn, hip)), norm(sub(ak, kn)), dt];
        const D = fold.map((d, i) => norm(add(vmix(d, st[i], w), n === 2 ? [-0.1, -0.1, 1.0 * s] : [-0.15, -0.9, 0.5 * s], 1.6 * w * (1 - w)))), a = add(hip, D[0], l.L[0] * ln), b = add(a, D[1], l.L[1] * ln), e = add(b, D[2], l.L[2] * ln), m = p => [p[0], p[1], p[2] * s]; if (toes && w > 0.7 && e[1] < 2.2 && e[1] > -3) toes.push([e[0], e[2], 4.6, 4.6, 1.7 * sm(0.7, 1, w) * (1 - sm(0.4, 2.2, e[1]))]);
        return { hip: m(hip), cox: m(cox), knee: m(a), ank: m(b), toe: m(e), free: true, wob: 0, bow: 0.4 * w };
      });
    }
    function adult(t) {
      const B = body(t), ex = sm(0.17, 0.32, t), e = E(t), big = clamp(e * 1.4, 0, 1), rk = sm(0.22, 0.38, t), H = B.H, fat = x => { if (B.rel === 1) return 1; const d = x - 40 - B.S, a = mix(1, 0.86, sm(-3, 9, d)) - 0.07 * gauss(d, 0, 5) * ex; return mix(mix(0.80, 1, ex), mix(a, 1, B.rel), sm(34, 44, x)); };
      return MADE.sedge({ ax: B.ax, fat, legs: legs(B, null), hl: mix(0.2, 1, sm(0.2, 0.75, t)), hn: 0.30, vr: mix(0.45, 1, sm(0.1, 0.8, e)), wr: mix(0.45, 1, rk), ar: mix(0.62, 1, sm(0.40, 0.60, t)),
        ant: (s, ax, q0) => { const g = s > 0 ? 1 : 1.2, h = ax.at(0.05), n = sm(0.30, 0.50, t), W = walk([q0, M(H, -1.6, 5.0, s * 2.2), ...ANT.filter(p => M(H, p[0], p[1])[0] > q0[0] - 2).map(p => M(H, p[0], p[1], s * p[2]))], 10);
          return [[1.9, 0.8, 0.5], [3.8, 1.5, 1.1], [17.8, 5.3, 6.1 * g], [45.8, 8.1, 17 * g], [79.8, 6.0, 26 * g], [107.8, -1, 31 * g]].map(([l, y, z]) => { const a = W.at(l * mix(0.80, 1, sm(0.3, 0.5, t))), b = put(h, (q0[1] - h.p[1]) * 0 + 2.8 + y, s * (1.7 + z), -5 - l), k = sm(0, 1, clamp(n * 1.5 - 0.5 * l / 108, 0, 1)); return add(add(vmix(a, b, k), [0, 1, 0], 26 * k * (1 - k) * l / 108), [0, 0, s], 14 * k * (1 - k) * l / 108); }); },
        lay: (ax, bR, L) => { const q = ax.at(14.5 / 88), P = pleat({ L, na: 6, nb: 5, soft: true, ra: 0.22, rb: 1.0, k0: mix(0.27, 0.32, ex), k1: mix(0.30, 0.34, ex), w1: 44, E: e, pack: rk * mix(0.45, 0.9, big) }), th = 1.12, R = mix(8.9, 10.2, ex);
          return (s, lift) => { const f = P(s); return (a, b, u, m) => { const { x, g, fold, B: kb } = f(a, b, m), v = max(0, bR(a) - b) * L * kb, bg = 1.9 * sin(clamp(v / 40, 0, 1) * PI), fi = 0.66 + v / R; /* Dach und angelegt an der Seite */
            const y1 = 7.0 + 12.5 * sm(0, 0.8, a) - v * sin(th) + bg * cos(th) + 0.72 * Math.exp(-v / 2.2) - 0.9 * Math.exp(-v / 1.6) + lift, z1 = 0.5 + (s > 0 ? 0.3 : 0) + v * cos(th) + bg * sin(th) * 1.25, w = sm(0, 1, g), ny = mix(cos(fi), cos(th), w), nz = mix(sin(fi), sin(th), w), o = fold + 0.4 * lift * (1 - w);
            const p = put(q, mix(R * cos(fi) - 0.6, y1, w) + o * ny, s * max(0.3, mix(R * sin(fi), z1, w) + o * nz), x); if (t > 0.62 && p[1] < 2.4) p[1] = mix(p[1], 0.3 + 2.1 * Math.exp((p[1] - 2.4) / 2.1), sm(0.62, 0.74, t)); /* der Unterrand liegt auf dem Wasser auf */ return p; }; }; } });
    }
    const N = 24, at = t => t * (N - 1), tip = t => { if (t < 0.16) return 118; const B = body(t), n = B.ax[B.ax.length - 1], x = (n[0] - B.H.x) * B.H.c - (n[1] - B.H.y) * B.H.s; return t < 0.7 ? max(36, min(118, x + 3)) : mix(max(36, x + 3), -40, sm(0.70, 0.80, t)); };
    const o = { x0: -4, x1: 37, hy: 1.4, cut: ["thorax", "head"], fix: ["legs", "claw", "jaws", "body"], dense: [0.30, 0.34], gape: x => 1.18 * sm(-5, 9, x) * (1 - sm(28, 38, x)), hinge: x => x < 12 ? mix(5.4, 9.2, sm(4, 12, x)) : wTh(x) }, wTh = x => 9.4 * mix(1, 0.88, sm(26, 39, x));
    const oar = t => { const u = t / 0.17; return u >= 1 ? 2 : 1 - cos(u * TAU * 2.5); };
    return { N, front: flow([[0, 40], [0.2, 48], [0.42, 70], [1, 72]]), tracks: { adult: { at }, water: { at }, skin: { at: t => t < 0.17 ? oar(t) : 2 + 2 * flow([[0.17, 0], [0.20, 0.20], [0.29, 0.95], [0.4, 1], [0.7, 1], [0.9, 0.70], [1, 0.66]])(t)[0], lin: true, mat: t => { const H = shuck(t); return [H.x, H.y, H.z, -H.h, 1]; } } },
      make: { adult: k => adult(k / (N - 1)), water: k => { const toes = [], B = body(k / (N - 1)), f = legs(B, toes), ax = InsectModel.KIT.axis(B.ax); f(1, ax); f(-1, ax); return pool(0, toes); } },
      skin: () => { let f; return [0, 0.5].map(a => () => skin(pupa(a), o)(0)).concat([0, 0.5, 1].map(a => () => (f = f || skin(pupa(1), o))(a))); },
      tune: { memb: t => [sm(0.18, 0.30, t), tip(t), 5, sm(0, 0.05, t) * (1 - sm(0.20, 0.42, t))], wing: t => [0.12, mix(0.26, 0.16, E(t)) + 0.10 * gauss(t, 0.74, 0.08), mix(0.36, 0.42, E(t))] },
      tint: { cuti: t => [0.37, 0.29, 0.115, 0.62 * (1 - 0.97 * sm(0.70, 1.0, t))], wing: t => [mix(0.44, 0.50, E(t)), mix(0.34, 0.42, E(t)), mix(0.16, 0.25, E(t)), 0.80 * (1 - 0.6 * sm(0.62, 0.82, t)) * (1 - 0.95 * sm(0.84, 1.0, t))] },
      box: flow([[0, 14, -84, 170, 14], [0.10, 8, -66, 156, 26], [0.19, 2, -46, 122, 34], [0.33, -10, -42, 112, 48], [0.46, -46, -32, 92, 58], [0.60, -84, -26, 84, 56], [0.74, -104, -20, 92, 52], [1, -116, -20, 112, 52]]), reach: 170, home: [-0.36, 0.16], lim: [0.02, 0.80], scene: "film" };
  }

  /* ========== Zuckmücke (Chironomus): die Puppe schlängelt sich hoch, hängt gekrümmt im Oberflächenfilm und schlüpft dort ==========
     Puppe: dicker Vorderteil mit Flügel- und Beinscheiden, oben zwei weiße Büschel aus Atemfäden, acht Ringe, hinten ein Schwimmfächer. Körperstellen wie bei der fertigen Mücke.
     COMMA(c) = Körperachse, c = wie stark sie sich zum Bauch krümmt (0 gestreckt) */
  const COMMA = c => { const P = [[-1, -1.2], [10, 0.4], [22, 0.6], [32, 0]]; let a = -0.04, [x, y] = P[3]; for (let i = 0; i < 8; i++) { a += (0.012 - c * 2.7 / 8 * (0.55 + 0.9 * i / 7)); x += cos(a) * 8.6; y += sin(a) * 8.6; P.push([x, y]); } return P; };
  function buzzer() {
    const K = kit(107), { r, own, solid } = K, D = lin("#120c07"), M = lin("#2c1d10"), A = lin("#674a26"), O = lin("#7f6c3c"), P = lin("#d2c390"), W = lin("#f3f1e8"), ax = axis(COMMA(0).map(p => [p[0], p[1], 0])), X = x => (x + 1) / 102, xf = f => f * 102 - 1;
    own("body"); const sg = k => 31 + 63 * k / 8, wA = x => mix(7.6, 4.6, pow(sm(32, 96, x), 0.9));
    trunk(K, ax, { b: Array.from({ length: 9 }, (_, k) => X(sg(k))), over: 0.005, per: 14, nv: 56, k: 2.15, pw: 0.55, gl: 0.55, c1: 0.3, W: f => wA(xf(f)), T: f => wA(xf(f)) * 0.76, B: f => wA(xf(f)) * 0.74, prof: s => 0.88 + 0.12 * pow(sin(PI * clamp(0.08 + 0.86 * s, 0, 1)), 0.7),
      col: (k, s, a, sn) => { const v = abs(a), n = noise(k * 2 + s * 3, a * 4, 2); let q = vmix(A, O, 0.2 + 0.6 * n); q = vmix(q, M, (sn > 0 ? 0.80 : 0.35) * sm(0.08, 0.22, s) * (1 - sm(0.72, 0.88, s)) * (1 - 0.7 * gauss(v, 0.86, 0.16))); return vmix(q, P, 0.70 * sm(0.90, 0.98, s) + 0.35 * (1 - sm(0.01, 0.08, s))); } });
    /* dicker Vorderteil: Kopf und Brust in einem */
    own("thorax"); const wT = x => 10.6 * pow(sm(-2, 13, x), 0.5) * mix(1, 0.70, sm(21, 34, x)), tT = x => 12.0 * pow(sm(-2, 14, x), 0.55) * mix(1, 0.50, sm(18, 34, x)), bT = x => 11.0 * pow(sm(-2.5, 10, x), 0.5) * mix(1, 0.56, sm(22, 34, x));
    trunk(K, ax, { b: [X(0), X(33.5)], per: 70, nv: 80, k: 2.05, pw: 0.52, gl: 0.40, c0: 0.10, W: f => wT(xf(f)), T: f => tT(xf(f)), B: f => bT(xf(f)), col: (k, s, a, sn, f) => { const x = xf(f), v = abs(a), n = noise(x * 0.25, a * 3 + sn * 2, 5); let q = vmix(A, M, 0.20 + 0.6 * n); if (sn > 0) q = vmix(q, D, 0.55 * (1 - sm(0.12, 0.22, v)) * sm(5, 9, x) + 0.55 * (1 - sm(0.8, 1.05, hypot((x - 19) / 9, (v - 0.62) / 0.26)))); q = vmix(q, vmix(A, O, 0.5), 0.75 * sm(27, 33, x)); return vmix(q, P, 0.35 * gauss(v, 0, 0.018) * (sn > 0 ? 1 : 0)); } });
    own("head"); const h = put(ax.at(X(4.8)), -4.9, 0); blob(K, h, [5.2, 6.6, 7.7], (y, x) => vmix(vmix(A, M, 0.30), D, 0.45 * sm(0.2, -0.8, y)), 0.45, 0, 26); own("eyes"); for (const s of [1, -1]) blob(K, put(ax.at(X(4.6)), -4.3, s * 6.5), [2.3, 3.4, 1.7], lin("#0f0a07"), 0.9, s * 0.25, 18);
    /* Scheiden: Fühler, ein Paar Flügel, darunter die Beine in Schlingen */
    own("antennae"); for (const s of [1, -1]) solid(tube(curve([[1.0, 1.0, 3.4], [4.6, 3.4, 6.2], [10, 3.2, 8.8], [17, 0.2, 10.2], [25, -4.6, 9.3]].map(([x, y, z]) => put(ax.at(X(x)), y, s * z)), 10), t => 1.25 * (1 - 0.35 * t) * (1 - 0.7 * sm(0.8, 1, t)), 10, t => vmix(vmix(A, M, 0.35), D, 0.5 * pow(0.5 + 0.5 * cos(t * 13 * TAU), 5)), 0.7), "cuti");
    own("legs"); for (const s of [1, -1]) for (let i = 0; i < 3; i++) solid(tube(curve([[3 + 2 * i, -6.4 - 0.3 * i, 1.6 + 1.7 * i], [9 + 2 * i, -10.4 - 0.1 * i, 1.9 + 2.0 * i], [18, -12.2 + 1.2 * i, 1.7 + 2.4 * i], [30, -10.6 + 1.3 * i, 1.6 + 2.3 * i], [40, -8.2 + 1.2 * i, 1.8 + 2.1 * i], [44.5 - i, -5.6 + 0.8 * i, 3.6 + 1.7 * i], [40 - i, -3.8 + 0.4 * i, 6.2 + 0.8 * i]].map(([x, y, z]) => put(ax.at(X(x)), y, s * z)), 10), t => 1.55 * (1 - 0.30 * t), 10, t => vmix(vmix(A, O, 0.3), M, 0.30 + 0.6 * pow(0.5 + 0.5 * cos(t * 7 * TAU + i), 6)), 0.7), "cuti");
    own("wings"); for (const s of [1, -1]) solid(sheet(44, 34, (u, c0) => { const v = c0 * 2 - 1, x = 11 + 29 * u, th = mix(1.72, 2.16, u) + v * 0.56 * pow(max(0, 1 - pow(u, 2.8)), 0.55) * sm(-0.35, 0.25, u), R = mix(11.6, 9.0, sm(0.15, 1, u)) - 1.0 * pow(abs(v), 4), q = ax.at(X(x)), vn = pow(0.5 + 0.5 * cos(v * 3.4 * TAU + u * 2), 10) * sm(0.05, 0.3, u); return [put(q, cos(th) * R, s * sin(th) * R), vmix(vmix(M, A, 0.25 + 0.4 * noise(u * 7, v * 4, 3)), D, 0.55 * vn + 0.45 * sm(0.9, 1, abs(v)) + 0.35 * sm(0.92, 1, u)), 0.75]; }), "cuti");
    /* weiße Atembüschel */
    own("horns"); for (const s of [1, -1]) { const p = put(ax.at(X(6.2)), 6.8, s * 5.6), b = K.B("mara"), q = ax.at(X(6.2)); blob(K, p, [1.5, 1.3, 1.5], () => vmix(W, P, 0.4), 0.5, 0, 12);
      for (let i = 0; i < 150; i++) { const e = r() * TAU, k = 0.95 * sqrt(r()), g = norm(add(add(add([0, 0, 0], q.d, -0.90 + 0.45 * k * cos(e)), q.u, 0.34 + 0.75 * k * cos(e)), q.z, s * (0.62 + 0.9 * k * sin(e)))), l = 9.5 + 6.5 * r(), n = [(r() - 0.5) * 2.4, (r() - 0.5) * 2.4 - 0.5, (r() - 0.5) * 2.4], a = add(p, g, 0.8); b.strand([a, add(a, g, l * 0.4), add(add(a, g, l * 0.72), n, 0.45), add(add(a, g, l), n, 1)], t => 0.24 * (1 - 0.55 * t), vmix(W, P, 0.25 * r()), t => 0.7 + 0.3 * t, r()); } }
    /* Schwimmfächer: zwei flache Lappen mit einem Saum langer Haare, davor ein dunkler Kamm am achten Ring */
    own("fan"); for (const s of [1, -1]) { const e = ax.at(X(93)), at = (u, v) => { const w = 4.6 * pow(max(0, sin(PI * clamp(0.16 + 0.80 * u, 0, 1))), 0.6); return put(e, 0.5 * sin(u * 2) + 0.3 * v, s * (0.35 + w * v), 11 * u - 1.2 * v * v * (1 - u)); };
      solid(sheet(24, 16, (u, v) => [at(u, v), vmix(vmix(A, P, 0.45), M, 0.4 * (1 - v) * (1 - u)), 0.6]), "cuti");
      hairs(K, 90, () => { const f = r(), u = 0.18 + 0.82 * min(1, f * 1.25), v = f < 0.8 ? 1 : 1 - (f - 0.8) / 0.2, p = at(u, v); return [p, norm(add(add(e.d, e.z, s * mix(0.95, 0.05, sm(0.2, 1, u)) * (0.4 + 0.6 * v)), e.u, 0.10 * (r() - 0.5))), 6.5 + 2.5 * r()]; }, k => vmix(P, W, 0.5 * k), 0.10);
      const g = put(ax.at(X(92.5)), 0, s * 4.5); for (let i = 0; i < 5; i++) solid(tube([add(g, e.d, -1 + i * 0.5), add(add(g, e.d, 0.8 + i * 0.6), e.z, s * (1.1 - i * 0.12))], t => 0.34 * (1 - 0.8 * t) + 0.03, 6, () => D, 1), "cuti"); }
    hairs(K, 70, () => { const x = 60 + 32 * r(), s = r() < 0.5 ? 1 : -1, q = ax.at(X(x)); return [put(q, 0, s * wA(x) * 0.97), norm(add(add(q.z.map(v => v * s), q.d, 0.8), q.u, 0.3 * (r() - 0.5))), 2.4 + 1.5 * r()]; }, () => P, 0.07);
    return K;
  }
  /* gestreckte Puppe krümmen, Flächen und Haare bleiben dieselben */
  function curlUp(K, c) {
    const a = axis(COMMA(0).map(p => [p[0], p[1], 0])), b = axis(COMMA(c).map(p => [p[0], p[1], 0])), go = (p, t) => { const o = new Array(p.length), v = t && new Array(p.length); for (let i = 0; i < p.length; i += 3) { const f = (p[i] + 1) / 102, q0 = a.at(f), q = b.at(f), n = put(q, p[i + 1] - q0.p[1], p[i + 2]); for (let k = 0; k < 3; k++) { o[i + k] = n[k]; if (t) v[i + k] = q.d[k] * t[i] + q.u[k] * t[i + 1] + q.z[k] * t[i + 2]; } } return [o, v]; };
    return { solids: K.solids.map(s => ({ ...s, geo: { ...s.geo, n: null, p: go(s.geo.p)[0] } })), done: () => K.done().map(s => { const [p, t] = go(s.p, s.t); return { name: s.name, n: s.n, p, t, a: s.a, b: s.b, c: s.c, i: s.i }; }) };
  }
  function chironomid() {
    const T0 = 0.285, CM = 1.1, SK = COMMA(0), wig = t => TAU * t / 0.15 * 3.5, curl = t => { const w = 1 - sm(0.12, 0.165, t), rest = 0.52 + 0.05 * sin(t * 90); return mix(mix(rest, 0.56 + 0.52 * cos(wig(t)), w), 0, sm(0.235, 0.270, t)); };
    /* die Haut dreht sich um die Mitte des Vorderteils */
    const piv = [15, 0], sx = flow([[0, 58], [0.08, 50], [0.15, 42], [0.24, 40], [0.76, 40], [1, 76]]), sy = flow([[0, -84], [0.06, -64], [0.12, -38], [0.16, -28.5], [0.235, -27.5], [0.285, -11], [0.36, -9.2], [0.6, -8.8], [0.8, -8.2], [1, -8]]), tilt = flow([[0, 0.90], [0.10, 1.05], [0.16, 1.22], [0.235, 1.16], [0.285, 0.36], [0.40, 0.24], [0.60, 0.16], [0.80, 0.06], [1, 0.04]]);
    const shuck = t => { const h = tilt(t)[0] - 0.20 * sin(wig(t) + 0.6) * (1 - sm(0.12, 0.165, t)), c = cos(h), s = sin(h); return { c, s, h, x: sx(t)[0] - (piv[0] * c + piv[1] * s), y: sy(t)[0] - (-piv[0] * s + piv[1] * c), z: -36 * sm(0.74, 1, t) }; }, M = (H, x, y, z) => [H.x + x * H.c + y * H.s, H.y - x * H.s + y * H.c, H.z + (z || 0)];
    /* Brust: Ort der Körperstelle 20, Neigung (Kopf hoch), Beugung des Kopfs. Vor T0 steckt alles in der Haut */
    const T = flow([[T0, 45, -10, 0.36, 0], [0.325, 44, -2, 0.52, 0.35], [0.37, 42.5, 8, 0.82, 0.62], [0.42, 40, 18, 1.06, 0.52], [0.47, 36.5, 25, 1.16, 0.36], [0.52, 31, 27.6, 1.06, 0.26], [0.57, 21, 27, 0.82, 0.18], [0.62, 7, 24.6, 0.56, 0.12], [0.67, -6, 21.6, 0.34, 0.06], [0.73, -18, 19, 0.16, 0.03], [0.79, -25, 17.8, 0.05, 0], [0.86, -27, 17.3, 0.01, 0], [1, -27, 17.2, 0, 0]]), dir = (a, l) => [cos(a) * l, sin(a) * l, 0];
    function body(t) {
      const H = shuck(t), inn = 1 - sm(T0, 0.33, t), w = T(max(T0, t)), p20 = vmix([w[0], w[1], 0], M(H, 21.6, -0.4), inn), ph = mix(w[2], H.h, inn), hd = w[3] * (1 - inn), kap = mix(0.16, 0, inn), p9 = add(p20, dir(-ph + 0.145, -11.1)), p0 = add(p9, dir(-ph + 0.32 + hd, -9.5)), p34 = add(p20, dir(-ph - 0.10 - kap, 14.1));
      const x0 = (p34[0] - H.x) * H.c - (p34[1] - H.y) * H.s, tail = add(p34, dir(-ph - kap, 5)), P = [p34]; if (x0 < 32) P.push(vmix(tail, M(H, 36, 2.4), 0.35)); for (const [x, y] of [[40, 0.2], ...SK.slice(5, -1)]) if (x > x0 + 6) P.push(M(H, x, y)); const W = walk(P), S = x0 < 32 ? walk(P.slice(0, 3)).L : 0;
      const q = [p34, null, null, null]; q[1] = add(p34, dir(-ph - 0.08, 18.05)); q[2] = add(q[1], dir(-ph * 0.9 - 0.05, 24)); q[3] = add(q[2], dir(-ph * 0.8 + 0.025, 24)); const rel = sm(0.66, 0.75, t);
      return { H, ph, S, P, x0, rel, t, p20, ax: [p0, p9, p20, p34, ...[18, 42, 66].map((l, i) => vmix(W.at(l), q[i + 1], rel))] };
    }
    const E = t => sm(0.43, 0.68, t), LEG = [{ x: 10, y: -10.2, z: 3.2, c: -5.6, L: [24, 21.2, 49], go: [0.38, 0.50] }, { x: 19.5, y: -12.0, z: 3.6, c: -7.1, L: [24.6, 25.4, 24.2], go: [0.42, 0.54] }, { x: 28, y: -10.6, z: 3.2, c: -6.6, L: [29.8, 32, 32], go: [0.50, 0.64] }];
    function legs(B, toes) {
      const t = B.t; return (s, ax) => LEG.map((l, n) => {
        const q = ax.at(l.x / 100), k = mix(0.72, 1, sm(0.32, 0.44, t)), hip = put(q, l.y * k, s * l.z * k), cox = put(q, l.c * k, s * l.z * k), w = sm(l.go[0], l.go[1], t), ln = mix([0.62, 0.72, 0.52][n], 1, sm(l.go[0] - 0.06, l.go[0] + 0.08, t));
        /* in der Haut liegen sie dicht am Hinterleib und biegen sich mit ihm durch den Riss */
        const lie = d => { const x = l.x + d * ln; return put(ax.at(x / 100), mix(l.y * k, -1.9 - 0.4 * n, sm(0, 22, d)), s * mix(l.z * k, 1.1 + 1.0 * n, sm(0, 26, d))); }, F = [hip, lie(l.L[0]), lie(l.L[0] + l.L[1]), lie(l.L[0] + l.L[1] + l.L[2])], bow = sub(lie(l.L[0] + l.L[1] + l.L[2] * 0.5), vmix(F[2], F[3], 0.5)), fold = [0, 1, 2].map(i => norm(sub(F[i + 1], F[i]))), sw = sin(t * TAU * 3.4 + n * 2.1 + (s > 0 ? 0 : 2.6)) * sm(0.54, 0.60, t) * (1 - sm(0.78, 0.85, t));
        const toe = [B.p20[0] + [-58, -26, 72][n] + [6, 7, 6][n] * sw, 0.15, s * [27, 54, 48][n]], h = norm([toe[0] - hip[0], 0, toe[2] - hip[2]]), dt = norm([h[0], n ? -0.17 : -0.10, h[2]]), an = add(toe, dt, -l.L[2]), [kn, ak] = knee(hip, an, l.L[0], l.L[1], [h[0] * 0.25, 1, h[2] * 0.35]);
        let st = [norm(sub(kn, hip)), norm(sub(ak, kn)), dt], up = 0; if (!n) { up = sm(0.76, 0.90, t); const hi = [norm([-14, 18.1, 7.3 * s]), norm([-18, -10, 5 * s]), norm([-48, 7.5, 7.5 * s])]; st = st.map((d, i) => norm(vmix(d, hi[i], up))); }
        const D = fold.map((d, i) => norm(add(vmix(d, st[i], w), n === 2 ? [-0.1, 0.5, 1.0 * s] : [0, 1.0, 0.8 * s], 1.8 * w * (1 - w)))), dry = p => [p[0], mix(p[1], max(p[1], 0.15), sm(0.10, 0.30, w)), p[2]], a = add(hip, D[0], l.L[0] * ln), b = dry(add(a, D[1], l.L[1] * ln)), e = dry(add(b, D[2], l.L[2] * ln)), m = p => [p[0], p[1], p[2] * s], md = dry(add(vmix(b, e, 0.5), [0, 1, 0], w * mix(-1.2, 3.2, up)).map((v, i) => v + bow[i] * (1 - w))); if (toes && w > 0.7 && e[1] < 2.2 && e[1] > -3) toes.push([e[0], e[2], 5, 5, 1.5 * sm(0.7, 1, w) * (1 - sm(0.4, 2.2, e[1]))]);
        return { hip: m(hip), cox: m(cox), knee: m(a), ank: m(b), mid: m(md), toe: m(e) };
      });
    }
    function adult(t0) {
      const t = max(T0, t0), B = body(t), ex = sm(0.30, 0.42, t), e = E(t), big = clamp(e * 1.4, 0, 1), op = sm(0.42, 0.62, t), H = B.H, fat = x => { if (B.rel === 1) return 1; const d = x - 34 - B.S; return mix(mix(0.80, 1, ex), mix(mix(1, 0.94, sm(-3, 9, d)) - 0.05 * gauss(d, 0, 5) * ex, 1, B.rel), sm(28, 40, x)); };
      const K = MADE.midge({ ax: B.ax, fat, legs: legs(B, null), vr: mix(0.5, 1, sm(0.1, 0.8, e)), wr: mix(0.5, 1, ex), hz: mix(4.4, 7, ex), bush: sm(0.56, 0.80, t),
        ant: (s, ax, e0) => { const h = ax.at(0.03), n = sm(0.40, 0.54, t), W = walk([e0, ...[[4.6, 2.6, 4.0], [10, 2.4, 4.6], [17, 0, 4.8], [24, -3, 4.4], [30, -4, 3.6]].map(p => M(H, p[0], p[1], s * p[2])).filter(p => len(sub(p, e0)) > 2)], 10);
          return [[7.9, 2.6, 2.6], [16.4, 4.2, 5.0], [25.6, 4.4, 7.0], [33.8, 3.0, 8.4]].map(([l, y, z]) => { const a = W.at(l * mix(0.72, 1, n)), b = add(add(add(e0, h.d, -l * 0.95), h.u, y), h.z, s * z), k = sm(0, 1, clamp(n * 1.4 - 0.4 * l / 34, 0, 1)); return add(add(vmix(a, b, k), [0, 1, 0], 9 * k * (1 - k) * l / 34), [0, 0, s], 6 * k * (1 - k) * l / 34); }); },
        lay: (ax, L) => { const q = ax.at(0.185), P = pleat({ L, na: 4, nb: 2, soft: true, ra: 0.26, rb: 0.8, k0: mix(0.40, 0.46, ex), k1: mix(0.52, 0.60, ex), w1: 15, E: e, pack: sm(0.32, 0.44, t) * mix(0.35, 0.7, big) }), yw = mix(0.02, 0.17, op), dp = mix(0.42, 0.085, op), th = mix(1.35, 0.42, op), d = [cos(yw) * cos(dp), -sin(dp), sin(yw)], iv = norm(sub([0, sin(th), -cos(th)], d.map(v => v * (-sin(dp) * sin(th) - sin(yw) * cos(th))))), nv = norm(cross(iv, d)).map((v, _, a) => a[1] + a[2] < 0 ? -v : v);
          return s => { const f = P(s); return (a, b, u, m) => { const { x, y, g, fold } = f(a, b, m), o = fold + (1.1 * sin(clamp(a, 0, 1) * PI) + 0.16 * cos(m * 5 * TAU) * sm(0.1, 0.5, u)) * mix(0.3, 1, g), v = i => d[i] * x + iv[i] * y + nv[i] * o; return put(q, mix(2.4, 4.6, op) + v(1), s * max(0.25, mix(6.6, 5.6, op) * mix(0.82, 1, ex) + v(2)), v(0)); }; }; } });
      if (t0 < T0) { /* noch ganz in der Haut: klein in der Mitte des Vorderteils, von außen nicht zu sehen */ const C = M(H, 15, 0), G = shuck(t0), N = M(G, 15, 0), f = 0.16, mv = p => { for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) p[i + k] = N[k] + (p[i + k] - C[k]) * f; }; for (const s of K.K.solids) mv(s.geo.p); for (const b of K.K.done()) mv(b.p); }
      return K;
    }
    const KN = [0, 0.08, 0.16, 0.22, 0.272, T0, 0.31, 0.335, 0.36, 0.385, 0.41, 0.435, 0.46, 0.485, 0.51, 0.535, 0.56, 0.585, 0.61, 0.635, 0.66, 0.685, 0.71, 0.74, 0.78, 0.82, 0.87, 0.93, 1], N = KN.length, at = flow(KN.map((t, i) => [t, i])), tip = t => { if (t < T0) return 118; const B = body(t), n = B.ax[6], x = (n[0] - B.H.x) * B.H.c - (n[1] - B.H.y) * B.H.s; return t < 0.68 ? max(34, min(118, x + 3)) : mix(max(34, x + 3), -40, sm(0.68, 0.78, t)); };
    const o = { x0: -1, x1: 32, hy: 1.6, cut: ["thorax"], fix: ["legs", "body", "head", "eyes", "fan"], dense: [0.26, 0.30], gape: x => 1.10 * sm(-1, 9, x) * (1 - sm(25, 33, x)), hinge: x => 10.2 * pow(sm(-3, 12, x), 0.5) * mix(1, 0.74, sm(21, 33, x)) };
    return { N, front: flow([[0, 40], [0.3, 48], [0.52, 70], [1, 76]]), tracks: { adult: { at: t => at(t)[0] }, water: { at: t => at(t)[0] }, skin: { at: t => t < 0.28 ? 3 * (1 - curl(t) / CM) : 3 + 2 * flow([[0.28, 0], [0.31, 0.18], [0.37, 0.85], [0.44, 1], [0.7, 1], [0.9, 0.72], [1, 0.70]])(t)[0], lin: true, mat: t => { const H = shuck(t); return [H.x, H.y, H.z, -H.h, 1]; } } },
      make: { adult: k => adult(KN[k]), water: k => { const toes = [], B = body(max(T0, KN[k])), f = legs(B, toes), ax = InsectModel.KIT.axis(B.ax); f(1, ax); f(-1, ax); return pool(0, toes); } },
      skin: () => { let f; const g = a => (f = f || skin(buzzer(), o))(a); return [1, 2 / 3, 1 / 3].map(a => () => curlUp(g(0), CM * a)).concat([0, 0.5, 1].map(a => () => g(a))); },
      tune: { memb: t => [sm(0.30, 0.40, t), tip(t), 5, sm(0, 0.04, t) * (1 - sm(0.33, 0.50, t))], wing: t => [mix(0.12, 0.55, E(t)), mix(0.35, 1.0, E(t)), mix(0.38, 0.24, E(t))] },
      tint: { cuti: t => [0.36, 0.33, 0.13, 0.50 * (1 - 0.985 * sm(0.72, 1.0, t))], wing: t => [0.62, 0.62, 0.46, 0.45 * (1 - 0.97 * sm(0.60, 0.86, t))] },
      box: flow([[0, 2, -158, 116, -28], [0.08, -8, -138, 108, -6], [0.16, -18, -114, 92, 10], [0.235, -14, -112, 92, 12], [0.30, 8, -48, 132, 26], [0.40, 0, -40, 128, 48], [0.50, -16, -38, 122, 58], [0.60, -56, -34, 104, 56], [0.72, -92, -26, 92, 44], [0.84, -100, -22, 82, 38], [1, -98, -22, 86, 38]]), reach: 170, home: [-0.36, 0.14], lim: [0.02, 0.80], scene: "film" };
  }

  /* ---------- Anmeldung ---------- */
  const SET = { dun: mayfly, perlaimago: stonefly, sedge: caddis, chironomus: chironomid }, done = new Map();
  const rest = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  /* rechnet alle Haltungen, in kleinen Stücken, damit die Seite bedienbar bleibt; tell(0–1) meldet den Fortschritt */
  function prepare(id, tell) {
    if (done.has(id)) return done.get(id); const job = (async () => {
      const D = SET[id](), out = { solids: [], batches: [] }, LOD = 0.72, names = Object.keys(D.make), cnt = n => D.count && D.count[n] || D.N, S = D.skin ? D.skin() : [], all = names.reduce((a, n) => a + cnt(n), S.length); let z = 0; const run = async (f, q, full) => { let K; mode(LOD, q); try { K = f(); } finally { mode(1, false); } const p = pack(K.K || K, full); z++; if (tell) tell(z / all); await rest(); return p; }, join = c => { out.solids.push(...c.solids); out.batches.push(...c.batches); };
      if (S.length) { const P = []; for (let k = 0; k < S.length; k++) P.push(await run(S[k], false, k === 0)); join(collect("skin", P)); }
      for (const n of names) { const P = []; for (let k = 0; k < cnt(n); k++) P.push(await run(() => D.make[n](k), k > 0, k === 0)); join(collect(n, P)); }
      for (const s of out.solids) { const own = s.track !== "skin"; if (D.tune && D.tune[s.mat] && (own || s.mat !== "cuti")) s.tune = D.tune[s.mat]; if (own && (s.mat === "cuti" || s.mat === "wing")) { s.rest = s.keys.length - 1; s.tint = D.tint && D.tint[s.mat]; } }
      return { ...out, tracks: D.tracks, box: D.box(1), boxAt: D.box, frontAt: D.front && (t => D.front(t)[0]), homeAt: D.homeAt, clearAt: D.clearAt, reach: D.reach, home: D.home, lim: D.lim, scene: D.scene, flat: 0, deep: 40, strands: 0 };
    })(); done.set(id, job); job.catch(() => done.delete(id)); return job;
  }
  window.InsectHatch = { TOOL: { flow, walk, knee, pool, pleat, unfold }, enlist: (id, f) => { SET[id] = f; }, prepare, has: id => !!SET[id], build: async (id, tell) => { const m = await prepare(id, tell); return { id: "schlupf:" + id, slots: [], make: () => m }; } };
})();
