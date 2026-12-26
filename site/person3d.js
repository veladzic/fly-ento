"use strict";
/* Person für den Ruten-Konfigurator (rod3d.js) und die Wurf-Szene (cast3d.js): 1,80 m groß, gerechnet statt geladen.
   Jedes Kleidungsstück ist ein eigener Körper (Distanzfunktion, als Netz mit Surface Nets), darum sind die Kanten scharf;
   Gurte, Kappenschirm, Brille und Schnürung sind einzelne Flächen. Einheit Meter, x = Blickrichtung, y nach oben, + z = rechte Seite der Person.
   PERSON.ready(pose) → Promise, rechnet im Hintergrund (Worker) · PERSON.geo(pose) → BufferGeometry mit position, normal, color (Farbe samt Verschattung) und gloss (Rauheit)
   · PERSON.has(pose) · pose: none (ohne Arme, gröberes Netz für die Wurf-Szene), stand, one, two · PERSON.grips = Griffpunkte der Hände je Haltung (Rute 60° geneigt)
   Ansehen: build/person.html */
window.PERSON = (function () {
  /* Das Modell selbst: braucht weder three.js noch die Seite und läuft darum auch im Worker */
  function model() {
  "use strict"; let Q = 1;                       // Q = Vergröberung des Netzes
  const PI = Math.PI, TAU = PI * 2, {min, max, abs, hypot, sin, cos, sqrt, exp, imul, floor} = Math;
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, win = (x, c, w) => exp(-(((x - c) / w) ** 2));
  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lerp = (a, b, t) => add(a, sub(b, a), t);
  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const ihash = (i, j, k) => { let h = imul(i, 374761393) + imul(j, 668265263) + imul(k, 1440662683) | 0; h = imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  /* Rauschen von -1 bis 1, für Falten und feine Farbunterschiede */
  const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const e = (b, c) => mix(ihash(i, j + b, k + c), ihash(i + 1, j + b, k + c), u); return mix(mix(e(0, 0), e(1, 0), v), mix(e(0, 1), e(1, 1), v), w) * 2 - 1; };

  const COL = {wader: hex("#868b76"), wader2: hex("#6d7261"), boot: hex("#6b5f4c"), sole: hex("#2e2d2a"), lace: hex("#c9c2ae"), shirt: hex("#4f7c86"), skin: hex("#b98f72"), hair: hex("#4a3524"), cap: hex("#5d6350"), brim: hex("#535946"), belt: hex("#33332f"), glass: hex("#1d2024"), metal: hex("#8f9496")};

  /* ---------- Grundkörper: Abstand f, Übergang k (weich verschmolzen), Hüllquader lo–hi ---------- */
  const box = (ps, r) => { const lo = [9, 9, 9], hi = [-9, -9, -9]; ps.forEach((p, n) => { for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p[i] - r[n]); hi[i] = max(hi[i], p[i] + r[n]); } }); return {lo, hi}; };
  /* Kapsel mit zwei Radien; sz streckt sie quer (z) */
  const cap = (a, b, ra, rb, k, sz = 1) => { const d = sub(b, a), q = dot(d, d) || 1e-9, s = 1 / sz;
    return {k, ...box([a, b], [ra * max(1, sz), rb * max(1, sz)]), f: (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = cl((px * d[0] + py * d[1] + pz * d[2] * 1) / q, 0, 1); return hypot(px - d[0] * t, py - d[1] * t, (pz - d[2] * t) * s) - (ra + (rb - ra) * t); }}; };
  /* Ellipsoid; w dreht es um die z-Achse */
  const ell = (o, r, k, w = 0) => { const c = cos(w), s = sin(w), m = max(...r);
    return {k, ...box([o], [m]), f: (x, y, z) => { const p = x - o[0], q = y - o[1], a = (p * c + q * s) / r[0], b = (q * c - p * s) / r[1], d = (z - o[2]) / r[2], k0 = hypot(a, b, d), k1 = hypot(a / r[0], b / r[1], d / r[2]); return k1 ? k0 * (k0 - 1) / k1 : -min(...r); }}; };
  /* gerundeter Quader mit eigenen Achsen u, v, w; h = halbe Maße, r = Rundung */
  const slab = (o, u, v, w, h, r, k) => ({k, ...box([o], [hypot(...h) + r]), f: (x, y, z) => { const p = [x - o[0], y - o[1], z - o[2]], a = abs(dot(p, u)) - h[0], b = abs(dot(p, v)) - h[1], c = abs(dot(p, w)) - h[2]; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; }});
  /* Rumpf: waagrechte Querschnitte [y, Mitte x, vorn, hinten, halbe Breite], n = Form (2 = Ellipse, mehr = kantiger) */
  const stack = (R, k, n = 2.3) => { const w = max(...R.map(r => max(r[2], r[3], r[4]))) + 0.03, y0 = R[0][0], y1 = R[R.length - 1][0];
    return {k, lo: [-w, y0, -w], hi: [w, y1, w], f: (x, y, z) => { let i = 0; while (i < R.length - 2 && y > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], t = cl((y - a[0]) / (b[0] - a[0]), 0, 1), e = t * t * (3 - 2 * t) * 0.6 + t * 0.4, g = j => a[j] + (b[j] - a[j]) * e, px = x - g(1), rx = px > 0 ? g(2) : g(3), q = (abs(px / rx) ** n + abs(z / g(4)) ** n) ** (1 / n), l = hypot(px, z), d = q > 1e-4 ? l * (1 - 1 / q) : -min(rx, g(4));
      return max(max(d, -min(rx, g(4))), y0 - y, y - y1); }}; };
  const uni = P => (x, y, z) => { let d = 1e3; for (let i = 0; i < P.length; i++) { const b = P[i].f(x, y, z), k = P[i].k, h = max(k - abs(d - b), 0) / k; d = min(d, b) - h * h * k * 0.25; } return d; };
  const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };

  /* ---------- Netz: P = Grundkörper, H = Maschenweite, o.mod = Falten und Schnitte, o.col = Farbe (fest oder je Punkt), o.gl = Rauheit ---------- */
  function net(P, H, o) {
    H *= Q;
    const pad = 3 * H + 0.012, lo = [0, 1, 2].map(i => min(...P.map(p => p.lo[i])) - pad), hi = [0, 1, 2].map(i => max(...P.map(p => p.hi[i])) + pad); (o.clip || []).forEach(([i, a, b]) => { lo[i] = max(lo[i], a); hi[i] = min(hi[i], b); });
    const B = 4, [nx, ny, nz] = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / H) + 1), D = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), mod = o.mod || (d => d), bx = Math.ceil(nx / B), by = Math.ceil(ny / B), near = [], R = B * H * 1.7 + 0.02;
    /* blockweise: weit von der Oberfläche entfernte Blöcke nicht einzeln rechnen, sonst nur mit den Körpern, die dort nah genug sind */
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const cx = lo[0] + (i + B / 2) * H, cy = lo[1] + (j + B / 2) * H, cz = lo[2] + (k + B / 2) * H, ds = P.map(p => p.f(cx, cy, cz)); let m = mod(uni(P)(cx, cy, cz), cx, cy, cz); const raw = min(...ds), far = m > R || m < -R, u = far ? null : uni(P.filter((p, q) => ds[q] < raw + 2 * R + 0.06));
      const f = far ? null : (x, y, z) => mod(u(x, y, z), x, y, z); near[i / B + bx * (j / B + by * (k / B))] = f;
      for (let c = k; c < min(nz, k + B); c++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) D[at(a, b, c)] = far ? m : f(lo[0] + a * H, lo[1] + b * H, lo[2] + c * H);
    }
    const id = new Int32Array(D.length).fill(-1), G = {p: [], n: [], i: [], col: o.col, gl: o.gl == null ? 0.85 : o.gl, ao: o.ao}, v = new Float64Array(8), e = o.e || 0.004, all = (x, y, z) => mod(uni(P)(x, y, z), x, y, z);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let ins = 0; for (let q = 0; q < 8; q++) { v[q] = D[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) ins++; } if (!ins || ins === 8) continue;
      let x = 0, y = 0, z = 0, m = 0;
      for (let ax = 0; ax < 3; ax++) for (let q = 0; q < 8; q++) { const bit = 1 << ax; if (q & bit) continue; const a = v[q], b = v[q | bit]; if (a < 0 === b < 0) continue; const t = a / (a - b); x += (q & 1) + (ax === 0 ? t : 0); y += (q >> 1 & 1) + (ax === 1 ? t : 0); z += (q >> 2) + (ax === 2 ? t : 0); m++; }
      x = lo[0] + (i + x / m) * H; y = lo[1] + (j + y / m) * H; z = lo[2] + (k + z / m) * H; id[at(i, j, k)] = G.p.length / 3;
      const f = near[(i / B | 0) + bx * ((j / B | 0) + by * (k / B | 0))] || all; let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const l = hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      /* Punkt genau auf die Fläche setzen: glättet die Stufen des Rasters */
      const d = cl(f(x, y, z), -H * 0.6, H * 0.6) * 0.9; G.p.push(x - gx * d, y - gy * d, z - gz * d); G.n.push(gx, gy, gz);
    }
    /* Viereck an der Diagonale teilen, deren Enden ähnlicher ausgerichtet sind, sonst bekommen schräge Falten ein Punktmuster */
    const nn = (a, b) => G.n[a * 3] * G.n[b * 3] + G.n[a * 3 + 1] * G.n[b * 3 + 1] + G.n[a * 3 + 2] * G.n[b * 3 + 2];
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) { const t = b; b = d; d = t; } if (nn(a, c) >= nn(b, d)) G.i.push(a, b, c, a, c, d); else G.i.push(b, c, d, b, d, a); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s = D[at(i, j, k)] < 0;
      if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
      if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
      if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s); }
    G.f = all; return G;
  }
  /* Fläche aus einem Raster von Punkten; close = Ring in Richtung u */
  function sheet(P, col, gl, close, ao) { const nu = P.length, nv = P[0].length, G = {p: [], n: [], i: [], col, gl, ao}; P.forEach(r => r.forEach(p => G.p.push(...p)));
    const g = (i, j) => P[close ? (i + nu) % nu : cl(i, 0, nu - 1)][cl(j, 0, nv - 1)]; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) G.n.push(...nrm(crs(sub(g(i + 1, j), g(i - 1, j)), sub(g(i, j + 1), g(i, j - 1)))));
    for (let i = 0; i < (close ? nu : nu - 1); i++) for (let j = 0; j < nv - 1; j++) { const a = i * nv + j, b = ((i + 1) % nu) * nv + j; G.i.push(a, b, b + 1, a, b + 1, a + 1); } return G; }
  function tube(P, r, col, gl, seg = 6) { const R = [], n = P.length; let u = [0, 1, 0]; for (let i = 0; i < n; i++) { const t = nrm(sub(P[min(n - 1, i + 1)], P[max(0, i - 1)])); if (abs(dot(t, u)) > 0.95) u = [1, 0, 0.2]; const a = nrm(crs(t, u)), b = crs(t, a), q = typeof r === "function" ? r(i / (n - 1)) : r, row = []; for (let j = 0; j <= seg; j++) { const h = -j / seg * TAU; row.push(add(add(P[i], a, cos(h) * q), b, sin(h) * q)); } R.push(row); } return sheet(R, col, gl); }
  /* Band auf einer Fläche: Punkte P (Mitte) mit Breitenrichtung S, von außen an die Distanzfunktion f gelegt */
  function band(f, P, S, w, h, col, gl, close) { const on = (p, o) => { for (let i = 0; i < 7; i++) { const e = 0.003, d = f(...p), g = nrm([f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]); p = add(p, g, (o - d) * 0.9); } return p; };
    return sheet(P.map((p, i) => [[-0.5, -0.003], [-0.47, h], [0, h * 1.05], [0.47, h], [0.5, -0.003]].map(([q, o]) => on(add(p, S(i), q * w), o))), col, gl, close); }
  const place = (G, f, flip) => { const Q = {...G, p: [], n: [], i: G.i.slice()}; for (let i = 0; i < G.p.length; i += 3) { Q.p.push(...f([G.p[i], G.p[i + 1], G.p[i + 2]], 1)); Q.n.push(...f([G.n[i], G.n[i + 1], G.n[i + 2]], 0)); } if (flip) for (let i = 0; i < Q.i.length; i += 3) { const t = Q.i[i + 1]; Q.i[i + 1] = Q.i[i + 2]; Q.i[i + 2] = t; } return Q; };

  /* ---------- Haltung ---------- */
  const SH = s => [-0.01, 1.42, s * 0.195], A60 = [0.5, sqrt(3) / 2, 0], T60 = [-sqrt(3) / 2, 0.5, 0];      // Schulter; Achse und Oberseite der Rute bei 60°
  const FOOT = s => [s > 0 ? -0.05 : 0.055, 0, s * 0.105];
  const ik = (a, b, la, lb, pole) => { const v = sub(b, a), l = min(len(v), la + lb - 0.003), d = nrm(v), x = (la * la - lb * lb + l * l) / (2 * l), h = sqrt(max(0, la * la - x * x)), n = nrm(add(pole, d, -dot(pole, d))); return [add(add(a, d, x), n, h), add(a, d, l)]; };
  const UP = 0.285, FO = 0.262;
  const grips = {one: [[0.33, 1.09, 0.2]], two: [[0.345, 1.268, 0.02], [0.17, 0.965, 0.02]]};
  /* Hand am Griff: Handwurzel so, dass sie in der Verlängerung des Unterarms liegt */
  function armAt(s, G, N, pole) { let W = add(add(G, N, 0.02), [-0.07, 0.02, 0]), E; for (let i = 0; i < 4; i++) { [E] = ik(SH(s), W, UP, FO, pole); W = add(add(G, N, 0.02), nrm(sub(E, G)), 0.078); } [E, W] = ik(SH(s), W, UP, FO, pole); return [E, W]; }

  /* ---------- Hände ---------- */
  const SK = 0.006;
  function fist(G, N, W, s) { /* Faust um den Griff: Daumen oben, Finger von unten herum */
    const P = [], at = (ph, r, a) => add(add(add(G, N, cos(ph) * r), T60, -sin(ph) * r), A60, a), c = 0.0155, up = nrm(sub(W, G));
    [[0.029, 1], [0.0095, 1.03], [-0.010, 0.98], [-0.0285, 0.86]].forEach(([a, m], i) => { const J = [[0.05, 0.0335], [0.95, 0.0272], [2.05, 0.0245], [3.0, 0.0242]].map(([h, r]) => at(h, c + (r - 0.0155) * m, a - h * 0.0015)); [0.0102, 0.0095, 0.0088].forEach((r, j) => P.push(cap(J[j], J[j + 1], r * m, [0.0095, 0.0088, 0.0076][j] * m, SK))); });
    const pc = at(-0.42, 0.0335, 0.0); P.push(slab(pc, A60, nrm(sub(at(-0.1, 0.03, 0), at(-0.8, 0.03, 0))), nrm(sub(pc, G)), [0.027, 0.014, 0.004], 0.0105, 0.016));
    P.push(cap(add(pc, A60, -0.004), W, 0.024, 0.0255, 0.026), cap(add(pc, A60, 0.014), W, 0.018, 0.022, 0.026));
    const t = [at(-0.95, 0.034, -0.012), at(-1.35, 0.0305, 0.022), at(-1.5, 0.026, 0.05), at(-1.55, 0.0245, 0.066)]; P.push(cap(t[0], t[1], 0.0135, 0.0112, 0.012), cap(t[1], t[2], 0.0108, 0.0098, SK), cap(t[2], t[3], 0.0098, 0.0082, SK));
    P.push(cap(W, add(W, up, 0.02), 0.0262, 0.028, 0.02)); return P; }
  function open(W, F, N, s, curl) { /* freie Hand: F = Richtung der Finger, N = Handfläche, curl = Beugung je Glied */
    const L = nrm(crs(F, N)).map(v => v * s), P = [], m = add(W, F, 0.05); P.push(slab(m, F, L, N, [0.03, 0.026, 0.004], 0.0115, 0.012), cap(add(W, F, -0.02), add(W, F, 0.02), 0.0275, 0.0265, 0.024));
    [0.066, 0.075, 0.07, 0.054].forEach((l, i) => { let p = add(add(add(W, F, 0.088 - abs(i - 1.2) * 0.004), L, 0.0285 - i * 0.019), N, 0.001), h = curl[0] + i * 0.08; [0.46, 0.3, 0.24].forEach((q, j) => { const d = nrm(add(add(F, F, cos(h) - 1), N, sin(h))), e = add(p, d, l * q); P.push(cap(p, e, [0.0098, 0.0088, 0.008][j], [0.0088, 0.008, 0.0068][j], SK)); p = e; h += curl[1]; }); });
    const t0 = add(add(W, F, 0.022), L, 0.022), d1 = nrm(add(add(F, L, 0.75), N, 0.45)), d2 = nrm(add(add(F, L, 0.28), N, 0.75)), t1 = add(t0, d1, 0.042), t2 = add(t1, d2, 0.032); P.push(cap(t0, t1, 0.0145, 0.0112, 0.014), cap(t1, t2, 0.0108, 0.0084, SK)); return P; }

  /* ---------- Einzelteile ---------- */
  const memo = {}, once = (k, f) => memo[k + Q] || (memo[k + Q] = f());
  /* weiche Kurve durch Punkte, n Schritte */
  const spline = (P, n) => Array.from({length: n + 1}, (_, q) => { const u = q / n * (P.length - 1), i = min(P.length - 2, floor(u)), t = u - i, g = k => P[cl(k, 0, P.length - 1)]; return [0, 1, 2].map(c => { const a = g(i - 1)[c], b = g(i)[c], d = g(i + 1)[c], e = g(i + 2)[c]; return b + 0.5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a))); }); });
  const legP = s => { const f = FOOT(s), a = [f[0], 0.1, f[2]], k = [f[0] * 0.5 + 0.022, 0.5, s * 0.1], h = [-0.004, 0.9, s * 0.082]; return [cap(a, [f[0] - 0.004, 0.27, s * 0.105], 0.068, 0.074, 0.05), cap([f[0] - 0.004, 0.27, s * 0.105], k, 0.074, 0.071, 0.05), cap(k, h, 0.071, 0.096, 0.05)]; };
  const PELV = [[0.8, -0.006, 0.09, 0.1, 0.15], [0.88, -0.006, 0.105, 0.122, 0.168], [0.97, -0.004, 0.106, 0.112, 0.166], [1.05, 0, 0.1, 0.094, 0.15], [1.14, 0.002, 0.112, 0.102, 0.161], [1.24, 0, 0.122, 0.114, 0.171], [1.34, 0, 0.122, 0.12, 0.174]];
  const bib = x => mix(1.2, 1.305, sst(-0.09, 0.075, x));
  const waderP = () => once("wp", () => [...legP(1), ...legP(-1), stack(PELV, 0.05, 2.35)]);
  /* Falten der Wathose: am Knöchel gestaucht, am Knie, im Schritt und über dem Gürtel */
  const waderMod = (d, x, y, z) => { const s = z > 0 ? 1 : -1, f = FOOT(s), a = Math.atan2(z - f[2], x - f[0]), n = noise(x * 13 + 3, y * 9, z * 13);
    let q = 0.0042 * n + 0.0055 * win(y, 0.235, 0.075) * sin(y * 118 + 1.5 * sin(a * 2 + s) + 1.4 * n) + 0.0048 * win(y, 0.49, 0.085) * sin(y * 92 - x * 46 + s * 1.3 + 1.6 * n) + 0.004 * win(y, 0.83, 0.075) * sin((y - abs(z) * 0.9) * 105 + x * 18 + n * 1.8) + 0.0032 * win(y, 1.1, 0.05) * sin(a * 9 + z * 30 + n * 2) + 0.0026 * win(y, 1.0, 0.035) * sin(z * 95 + n * 2.4);
    /* Bügelnaht außen, Verstärkung am Knie */
    q -= 0.0022 * exp(-(((x - f[0] * (1 - y)) / 0.004) ** 2)) * (abs(z) > 0.1 ? 1 : 0) * sst(0.2, 0.3, y) * (1 - sst(0.9, 1, y));
    d += q; d = smax(d, y - bib(x) - 0.003 * sin(z * 34), 0.012); return smax(d, 0.142 + 0.006 * sin(a * 3) - y, 0.014); };
  const pocketP = () => { const n = nrm([1, 0.06, 0]), v = nrm([-0.06, 1, 0]); return [slab([0.113, 1.185, 0], n, v, [0, 0, 1], [0.004, 0.042, 0.064], 0.011, 0.004)]; };
  function waders() { return once("wad", () => net(waderP(), 0.0112, {mod: waderMod, gl: 0.88, clip: [[1, 0.1, 1.36]],
    col: (x, y, z) => { const s = z > 0 ? 1 : -1, f = FOOT(s), low = 1 - sst(0.5, 0.56, y + 0.02 * sin(z * 20)), knee = sst(0.4, 0.42, y) * (1 - sst(0.62, 0.64, y)) * sst(-0.01, 0.01, x - f[0] * 0.5); return COL.wader.map((c, i) => mix(c, COL.wader2[i], max(knee * 0.42, low * 0.14, (1 - sst(0.165, 0.17, y)) * 0.8)) * (1 + 0.035 * noise(x * 40, y * 40, z * 40))); }})); }
  const torsoP = () => once("tp", () => [stack([[1.08, 0, 0.09, 0.086, 0.142], [1.2, 0, 0.106, 0.1, 0.156], [1.3, 0.002, 0.112, 0.106, 0.163], [1.38, -0.002, 0.102, 0.108, 0.168], [1.44, -0.012, 0.076, 0.09, 0.138], [1.5, -0.016, 0.058, 0.062, 0.066]], 0.05, 2.2), cap([-0.024, 1.492, 0.03], [-0.01, 1.418, 0.178], 0.044, 0.051, 0.05), cap([-0.024, 1.492, -0.03], [-0.01, 1.418, -0.178], 0.044, 0.051, 0.05)]);
  const armFold = (E, W, S) => { const u = nrm(sub(E, S)), w = nrm(sub(W, E)); return (d, x, y, z) => { const p = [x, y, z], r = len(sub(p, E)), a = dot(sub(p, E), r ? (dot(sub(p, E), w) > 0 ? w : u) : u), n = noise(x * 17, y * 17, z * 17), l = dot(sub(p, E), w); return d + 0.0046 * exp(-((r / 0.075) ** 2)) * sin(a * 150 + n * 2.2) + 0.0034 * win(l, 0.2, 0.05) * (l > 0 ? 1 : 0) * sin(l * 165 + n * 2) + 0.0032 * n; }; };
  const shirtMod = (d, x, y, z) => { const n = noise(x * 14, y * 12, z * 14); return d + 0.0036 * n + 0.0036 * win(abs(z), 0.15, 0.035) * win(y, 1.36, 0.06) * sin((y + abs(z) * 1.1) * 115 + n * 2) + 0.0026 * win(y, 1.3, 0.05) * sin(z * 70 + y * 40 + n * 2); };
  function boots() { return once("boots", () => {
    const up = [ell([0.128, 0.05, 0], [0.07, 0.038, 0.047], 0.03), cap([0.1, 0.052, 0], [0.008, 0.1, 0], 0.04, 0.05, 0.035), cap([-0.03, 0.05, 0], [-0.026, 0.12, 0], 0.043, 0.046, 0.03), cap([-0.012, 0.1, 0], [-0.006, 0.19, 0], 0.054, 0.056, 0.03)];
    const upper = net(up, 0.0074, {col: (x, y, z) => { const toe = sst(0.142, 0.147, x + 0.12 * (y - 0.05)), heel = 1 - sst(-0.044, -0.039, x), rand = 1 - sst(0.046, 0.05, y); return COL.boot.map((c, i) => mix(c, COL.sole[i] * 1.35, max(toe, heel, rand) * 0.8) * (1 + 0.05 * noise(x * 60, y * 60, z * 60))); }, gl: 0.8, clip: [[1, 0.012, 0.2]], mod: (d, x, y, z) => { d += 0.0022 * win(x, 0.075, 0.03) * sin(x * 210 + y * 60); d -= 0.0016 * sst(0.142, 0.147, x + 0.12 * (y - 0.05)); return d - 0.0018 * win(y, 0.158, 0.01); }});
    const so = [[0.122, 0.002, 0.052], [0.085, 0.004, 0.053], [0.03, 0, 0.044], [-0.036, 0, 0.044]], out = (x, z) => { let d = 1; so.forEach(([a, b, r], i) => { const c = so[i + 1]; if (!c) return; const u = c[0] - a, w = c[1] - b, t = cl(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); d = min(d, hypot(x - a - u * t, z - b - w * t) - mix(r, c[2], t)); }); return d; };
    const sole = net([{k: 0.01, lo: [-0.09, -0.002, -0.066], hi: [0.186, 0.034, 0.066], f: (x, y, z) => smax(smax(out(x, z), y - 0.031, 0.008), -y, 0.004)}], 0.0055, {col: COL.sole, gl: 0.92, mod: (d, x, y) => d + (y < 0.017 ? 0.004 * max(0, sin(x * 230)) ** 2 : 0) + (x > 0.005 && x < 0.036 && y < 0.014 ? 0.006 : 0)});
    const f = upper.f, on = p => { for (let i = 0; i < 8; i++) { const e = 0.003, d = f(...p); p = add(p, nrm([f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]), 0.0015 - d); } return p; };
    const rows = [0, 1, 2, 3, 4].map(i => [0.122 - i * 0.0185, 0.1 + i * 0.013]), P = [upper, sole];
    rows.forEach(([x, y], i) => { [1, -1].forEach(s => { const q = rows[min(4, i + 1)], L = []; for (let j = 0; j <= 7; j++) { const t = j / 7; L.push(on([mix(x, i === 4 ? x : q[0], t), y + 0.03, s * mix(-0.02, 0.02, t)])); } P.push(tube(L, 0.0026, COL.lace, 0.9, 5)); }); });
    return [1, -1].flatMap(s => { const o = FOOT(s), w = s * 0.17, c = cos(w), n = sin(w); return P.map(g => place(g, (p, t) => [p[0] * c - p[2] * s * n + o[0] * t, p[1], (p[0] * n * 1 + p[2] * s * c) + o[2] * t], s < 0)); });
  }); }
  const headP = () => once("hp", () => [ell([-0.012, 1.7, 0], [0.097, 0.09, 0.076], 0.03), ell([0.032, 1.672, 0], [0.062, 0.08, 0.06], 0.03), ell([0.026, 1.615, 0], [0.06, 0.042, 0.053], 0.03), ell([0.076, 1.59, 0], [0.021, 0.019, 0.024], 0.022), ell([0.056, 1.648, 0.036], [0.028, 0.024, 0.022], 0.018), ell([0.056, 1.648, -0.036], [0.028, 0.024, 0.022], 0.018), cap([0.082, 1.704, -0.03], [0.082, 1.704, 0.03], 0.0125, 0.0125, 0.02),
    cap([0.094, 1.69, 0], [0.114, 1.655, 0], 0.0075, 0.0108, 0.011), ell([0.104, 1.6515, 0.0095], [0.0095, 0.0075, 0.0068], 0.006), ell([0.104, 1.6515, -0.0095], [0.0095, 0.0075, 0.0068], 0.006), cap([0.087, 1.6275, -0.013], [0.087, 1.6275, 0.013], 0.0068, 0.0068, 0.01), cap([0.086, 1.6165, -0.011], [0.086, 1.6165, 0.011], 0.0074, 0.0074, 0.01),
    ...[1, -1].flatMap(s => [ell([-0.008, 1.667, s * 0.079], [0.0165, 0.031, 0.0085], 0.008, -0.22), ell([-0.006, 1.642, s * 0.076], [0.009, 0.011, 0.0065], 0.006)]), cap([-0.022, 1.46, 0], [-0.008, 1.61, 0], 0.058, 0.054, 0.03)]);
  function head() { return once("head", () => {
    const skin = net(headP(), 0.0056, {e: 0.0022, gl: 0.62, clip: [[1, 1.462, 1.76]], mod: (d, x, y, z) => { d += 0.0032 * win(y, 1.6212 + 4.5 * z * z, 0.0022) * win(x, 0.09, 0.02) * sst(0.024, 0.014, abs(z)) * (x > 0.06 ? 1 : 0); const u = (x + 0.004) / 0.0095, v = (y - 1.669) / 0.019; return d + (abs(z) > 0.076 ? 0.005 * exp(-((u * u + v * v) ** 2)) : 0); },
      col: (x, y, z) => { const S = COL.skin, lip = win(y, 1.622, 0.0085) * sst(0.076, 0.086, x) * sst(0.026, 0.017, abs(z)), ch = win(y, 1.652, 0.018) * win(abs(z), 0.042, 0.018) * sst(0.03, 0.06, x), no = win(y, 1.655, 0.016) * sst(0.1, 0.113, x), ear = sst(0.074, 0.08, abs(z)) * 0.7;
        const jaw = sst(1.655, 1.63, y) * sst(1.552, 1.58, y) * sst(-0.03, 0.0, x) * (1 - lip), mus = win(y, 1.6405, 0.005) * sst(0.075, 0.09, x) * sst(0.034, 0.026, abs(z)), b = max(jaw * 0.36, mus * 0.36) * (0.85 + 0.15 * noise(x * 260, y * 260, z * 260)), r = max(lip * 0.5, ch * 0.3, no * 0.28, ear * 0.3);
        return S.map((c, i) => mix(mix(c * (1.06 + 0.02 * noise(x * 70, y * 70, z * 70)), [0.70, 0.40, 0.33][i], r), COL.hair[i] * 1.15, b)); }});
    const hair = net([ell([-0.013, 1.7, 0], [0.101, 0.094, 0.0795], 0.02), ell([-0.046, 1.634, 0], [0.054, 0.046, 0.058], 0.03)], 0.0055, {col: (x, y, z) => { const v = 0.82 + 0.32 * noise(x * 60, y * 26, z * 150) + 0.12 * noise(x * 190, y * 60, z * 300); return COL.hair.map(c => c * v); }, gl: 0.6, clip: [[1, 1.55, 1.75]], mod: (d, x, y, z) => { d += 0.002 * noise(x * 70, y * 30, z * 170); d = smax(d, x - mix(-0.018, 0.02, sst(1.665, 1.69, y)) - 0.012 * win(y, 1.665, 0.012), 0.006); const e = hypot((x + 0.004) / 0.021, (y - 1.665) / 0.036); if (abs(z) > 0.05) d = smax(d, (1 - e) * 0.02, 0.006); return smax(d, 1.606 - y - 0.1 * x + 0.0035 * noise(z * 120, 3, 1), 0.02); }});
    /* Kappe: sechs Bahnen mit Naht, Band und Knopf; Schirm als gewölbte Fläche */
    const cy = x => 1.716 - 0.07 * x, crown = net([ell([-0.008, 1.708, 0], [0.108, 0.093, 0.0885], 0.01)], 0.0055, {col: (x, y, z) => { const b = 1 - sst(0.02, 0.023, y - cy(x)); return COL.cap.map((c, i) => mix(c, COL.brim[i], b) * (1 + 0.04 * noise(x * 90, y * 90, z * 90))); }, gl: 0.92, clip: [[1, 1.68, 1.81]], mod: (d, x, y, z) => { const a = Math.atan2(z, x + 0.008), q = abs(((a / TAU * 6 + 6.5) % 1) - 0.5) / 6 * TAU * hypot(x, z); d += 0.0016 * exp(-((q / 0.0035) ** 2)) * sst(1.72, 1.735, y) + 0.0012 * noise(x * 25, y * 25, z * 25) + 0.0012 * win(y - cy(x), 0.0215, 0.002); return smax(d, cy(x) - y, 0.004); }});
    const knob = net([ell([-0.008, 1.8, 0], [0.0075, 0.0045, 0.0075], 0.001)], 0.0032, {col: COL.brim, gl: 0.9}), R = [], nu = 28;
    const edge = (u, v) => { const a = u * 1.22, w = 0.076 * max(0, 1 - abs(u) ** 2.8) ** 0.62, x = -0.008 + 0.1055 * cos(a) + w * v * (0.55 + 0.45 * cos(a)), z = 0.0865 * sin(a) * (1 - 0.05 * v) + w * v * 0.22 * sin(a); return [x, cy(-0.008 + 0.1055 * cos(a)) + 0.005 - (3.4 * z * z * v + 0.012 * v * v) * w / 0.076, z]; };
    for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, r = []; for (let j = 0; j <= 7; j++) { const p = edge(u, j / 7); r.push([p[0], p[1] + 0.0022, p[2]]); } r.push(add(edge(u, 1), [0.0022, 0, 0])); for (let j = 7; j >= 0; j--) { const p = edge(u, j / 7); r.push([p[0], p[1] - 0.0022, p[2]]); } R.push(r); }
    const brim = sheet(R, COL.brim, 0.92);
    /* Brille: zwei gewölbte Gläser, Steg, Bügel bis zum Ohr */
    const on = (a, y) => [-0.004 + 0.1105 * cos(a), y, 0.0865 * sin(a)], P = [];
    [1, -1].forEach(s => { const L = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1, r = []; for (let j = 0; j <= 8; j++) { const v = j / 8 * 2 - 1, k = (1 - abs(u) ** 3.4) ** (1 / 2.6); const a = (0.42 + u * 0.335), p = on(a, 1.6885 + v * k * (v < 0 ? 0.0205 : 0.0145) + 0.002 * u); r.push([p[0] + 0.0015, p[1], p[2] * s]); } L.push(r); } if (s > 0) L.reverse(); P.push(sheet(L, COL.glass, 0.08));
      const rim = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1, k = (1 - abs(u) ** 3.4) ** (1 / 2.6), p = on(0.42 + u * 0.34, 1.6885 + k * 0.0152 + 0.002 * u); rim.push([p[0] + 0.001, p[1], p[2] * s]); } P.push(tube(rim, 0.0019, COL.belt, 0.35, 6));
      const hg = on(0.76, 1.692), arm = [[hg[0] + 0.001, hg[1], hg[2] * s], [0.05, 1.692, s * 0.0815], [0.02, 1.691, s * 0.082], [-0.006, 1.69, s * 0.0815], [-0.02, 1.682, s * 0.0795]]; P.push(tube(arm, 0.0022, COL.belt, 0.35, 6)); });
    P.push(tube([[0.1075, 1.694, 0.011], [0.1125, 1.696, 0], [0.1075, 1.694, -0.011]], 0.0022, COL.belt, 0.35, 6));
    return [skin, hair, crown, knob, brim, ...P];
  }); }
  /* Hemdkragen, Träger, Gürtel mit Schnalle, Brusttasche */
  function trim(f) { return once("trim", () => {
    const wf = (x, y, z) => { const d = uni(waderP())(x, y, z); return d + 0.0042 * noise(x * 13 + 3, y * 9, z * 13); }, P = [], N = 60, ring = []; for (let i = 0; i < N; i++) { const a = -i / N * TAU; ring.push([0.12 * cos(a), 1.045, 0.17 * sin(a)]); } P.push(band(wf, ring, () => [0, 1, 0], 0.044, 0.0052, COL.belt, 0.7, true));
    P.push(net([slab([0.1055, 1.045, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.003, 0.018, 0.024], 0.006, 0.001)], 0.005, {col: hex("#24241f"), gl: 0.4, mod: (d, x, y, z) => d + 0.002 * win(abs(z), 0.012, 0.0022)}));
    P.push(net(pocketP(), 0.0065, {col: (x, y, z) => COL.wader2.map(c => c * (y > 1.214 ? 0.9 : 1.03) * (1 + 0.03 * noise(x * 40, y * 40, z * 40))), gl: 0.88, mod: (d, x, y, z) => d + 0.003 * noise(x * 20, y * 20, z * 20) + 0.0024 * win(y, 1.213, 0.0026)}), tube([-1, -0.5, 0, 0.5, 1].map(t => [0.129 - 0.001 * t * t, 1.2135, t * 0.063]), 0.0018, COL.belt, 0.5, 6));
    /* Träger: vorn vom Latz über die Schulter, hinten zur Mitte */
    [1, -1].forEach(s => { const L = [[0.13, 1.262, 0.096], [0.122, 1.33, 0.097], [0.1, 1.4, 0.1], [0.055, 1.455, 0.104], [0.0, 1.5, 0.104], [-0.06, 1.485, 0.098], [-0.11, 1.41, 0.078], [-0.13, 1.31, 0.052], [-0.135, 1.19, 0.03]], c = spline(L.map(p => [p[0], p[1], p[2] * s]), 34); const g = (x, y, z) => min(f(x, y, z), uni(waderP())(x, y, z) + max(0, y - bib(x)) * 3);
      P.push(band(g, c, () => [0, 0, 1], 0.034, 0.0045, COL.belt, 0.85)); const b = c[5]; P.push(net([slab([0.116, 1.318, s * 0.0945], nrm([1, 0.25, 0]), nrm([-0.25, 1, 0]), [0, 0, 1], [0.002, 0.014, 0.015], 0.0045, 0.001)], 0.005, {col: hex("#24241f"), gl: 0.45})); });
    /* Kragen: schräge Schale um den Hals, vorn offen */
    P.push(net([{k: 0.01, lo: [-0.1, 1.45, -0.09], hi: [0.075, 1.56, 0.09], f: (x, y, z) => { const t = (y - 1.47) / 0.06, r = hypot((x + 0.012 - 0.004 * t) / 1.02, z); return smax(smax(abs(r - 0.0675 - 0.002 * t) - 0.005, y - (1.54 - 0.16 * max(0, x + 0.03)), 0.004), 1.45 - y, 0.004); }}], 0.0045, {col: COL.shirt.map(c => c * 0.94), gl: 0.86, mod: (d, x, y, z) => smax(d, x > 0 ? (0.006 + 0.42 * max(0, y - 1.47)) - abs(z) : -1, 0.003)}));
    return P; }); }

  /* ---------- Zusammenbau ---------- */
  function build(pose) {
    Q = pose === "none" ? 1.5 : 1;
    const S = torsoP().slice(), arms = [], hands = []; let folds = [];
    const arm = (s, E, W, H) => { const a = SH(s), w = nrm(sub(W, E)); S.push(cap(a, E, 0.0525, 0.0465, 0.035), cap(E, add(W, w, -0.012), 0.0465, 0.0365, 0.03), cap(add(W, w, -0.022), add(W, w, -0.004), 0.0385, 0.0385, 0.006)); folds.push([lerp(a, W, 0.5), armFold(E, W, a)]); arms.push([a, E, W]); hands.push(H); };
    if (pose === "one") {
      const G = grips.one[0], N = [0, 0, 1], [E, W] = armAt(1, G, N, [-0.5, -1, 0.12]); arm(1, E, W, fist(G, N, W, 1));
      const W2 = [0.232, 1.075, -0.128], [E2, w2] = ik(SH(-1), W2, UP, FO, [-0.5, -1, -0.2]); arm(-1, E2, w2, open(w2, nrm([0.62, 0.12, 0.62]), nrm([0.45, -0.75, -0.35]), -1, [0.75, 0.62]));
    } else if (pose === "two") {
      const [G, G2] = grips.two, [E, W] = armAt(1, G, [0, 0, 1], [-0.2, -1, 0.7]), [E2, W2] = armAt(-1, G2, [0, 0, -1], [-0.8, -0.6, -0.7]); arm(1, E, W, fist(G, [0, 0, 1], W, 1)); arm(-1, E2, W2, fist(G2, [0, 0, -1], W2, -1));
    } else if (pose === "stand") [1, -1].forEach(s => { const [E, W] = ik(SH(s), [0.045, 0.893, s * 0.258], UP, FO, [-1, 0, s * 0.35]); arm(s, E, W, open(W, nrm([0.16, -1, -s * 0.03]), nrm([-0.12, 0, -s]), s, [0.22, 0.3])); });
    const mod = (d, x, y, z) => { d = shirtMod(d, x, y, z); if (folds.length) { const q = folds[z > 0 ? 0 : 1]; if (q && (abs(z) > 0.15 || x > 0.12)) d = q[1](d, x, y, z); } return d; };
    const shirt = net(S, 0.0098, {mod, gl: 0.86, clip: [[1, y0(S), 1.53]], col: (x, y, z) => COL.shirt.map(c => c * (1 + 0.04 * noise(x * 45, y * 45, z * 45)))}), tf = uni(torsoP());
    const parts = [waders(), ...boots(), shirt, ...head(), ...trim(tf), ...hands.map(h => net(h, 0.0048, {col: (x, y, z) => COL.skin.map((c, i) => c * [1.02, 0.96, 0.94][i] * (1 + 0.03 * noise(x * 90, y * 90, z * 90))), gl: 0.62, e: 0.002}))];
    /* Verschattung: wie viel freier Raum liegt vor der Fläche? Für den ganzen Körper gerechnet, damit Arme und Kappe mitzählen */
    const O = [...waderP(), ...S, ...headP(), ...hands.flat(), ell([0.1, 1.71, 0], [0.085, 0.008, 0.07], 0.01)], near = (x, y, z, r) => { let d = r; for (let i = 0; i < O.length; i++) { const o = O[i]; if (x < o.lo[0] - r || x > o.hi[0] + r || y < o.lo[1] - r || y > o.hi[1] + r || z < o.lo[2] - r || z > o.hi[2] + r) continue; const b = o.f(x, y, z); if (b < d) d = b; } return min(d, y + 0.004); };
    const ao = (x, y, z, a, b, c) => { let q = 0; [[0.02, 0.35], [0.05, 0.35], [0.11, 0.3]].forEach(([h, w]) => { q += w * cl(1 - near(x + a * h, y + b * h, z + c * h, h) / h, 0, 1); }); return 1 - 0.62 * q; };
    const pos = [], nor = [], col = [], gl = [], idx = []; parts.forEach(G => { const o = pos.length / 3; for (let i = 0; i < G.p.length; i += 3) { const x = G.p[i], y = G.p[i + 1], z = G.p[i + 2], c = typeof G.col === "function" ? G.col(x, y, z) : G.col, q = ao(x, y, z, G.n[i], G.n[i + 1], G.n[i + 2]); pos.push(x, y, z); col.push(cl(c[0] * q, 0, 1), cl(c[1] * q, 0, 1), cl(c[2] * q, 0, 1)); gl.push(G.gl); } for (const v of G.n) nor.push(v); for (const v of G.i) idx.push(v + o); });
    return {pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), gl: new Float32Array(gl), idx: new Uint32Array(idx)};
  }
  const y0 = S => min(1.1, ...S.map(p => p.lo[1] - 0.02));
  /* einzelne freie Hand mit Unterarm für die Unterwasser-Bühne (Zurücksetzen): Finger nach +x, Handfläche nach +y, Daumen nach s · z */
  const hand = (s, curl) => [net(open([0, 0, 0], [1, 0, 0], [0, 1, 0], s, curl).concat(cap([0, 0, 0], [-0.06, 0, 0], 0.0265, 0.028, 0.02)), 0.0042, {}), net([cap([-0.055, 0, 0], [-0.42, 0, 0], 0.037, 0.052, 0.01)], 0.009, {})];
  return {build, grips, hand};
  }

  /* ---------- Schnittstelle: rechnet im Worker, ohne Worker direkt ---------- */
  const X = window.THREE, M = model(), geos = {}, jobs = {}; let W = null, dead = false;
  const wrap = (pose, r) => { const g = new X.BufferGeometry(), a = (k, v, n) => g.setAttribute(k, new X.BufferAttribute(v, n)); a("position", r.pos, 3); a("normal", r.nor, 3); a("color", r.col, 3); a("gloss", r.gl, 1); g.setIndex(new X.BufferAttribute(r.idx, 1)); return (geos[pose] = g); };
  const geo = pose => geos[pose] || wrap(pose, M.build(pose));
  function worker() {
    if (W || dead) return W;
    try { const u = URL.createObjectURL(new Blob(["const M=(" + model + ")();onmessage=e=>{const r=M.build(e.data);postMessage([e.data,r],[r.pos.buffer,r.nor.buffer,r.col.buffer,r.gl.buffer,r.idx.buffer])}"], {type: "text/javascript"}));
      W = new Worker(u); W.onmessage = e => { const [p, r] = e.data; if (!geos[p]) wrap(p, r); jobs[p].done(); };
      W.onerror = () => { W = null; dead = true; Object.keys(jobs).forEach(p => { if (!geos[p]) { geo(p); jobs[p].done(); } }); }; } catch (e) { dead = true; }
    return W;
  }
  function ready(pose) {
    if (geos[pose]) return Promise.resolve(); if (jobs[pose]) return jobs[pose].p;
    const j = jobs[pose] = {}; j.p = new Promise(ok => { j.done = ok; }); const w = worker(); if (w) w.postMessage(pose); else setTimeout(() => { geo(pose); j.done(); }, 0); return j.p;
  }
  const raw = r => { const g = new X.BufferGeometry(); g.setAttribute("position", new X.Float32BufferAttribute(r.p, 3)); g.setAttribute("normal", new X.Float32BufferAttribute(r.n, 3)); g.setIndex(r.i); return g; };
  return {geo, ready, has: pose => !!geos[pose], grips: M.grips, hand: (s, curl) => M.hand(s, curl).map(raw)};
})();
