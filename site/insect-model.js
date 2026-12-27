"use strict";
/* Insekten für fly-render.js: jedes Tier wird aus Flächen mit Farbe je Punkt und einzelnen Haaren gerechnet, eigene Modelle nach Bestimmungsmerkmalen.
   x = Körperachse (Kopf links bei 0, Hinterleibsende bei 100), y nach oben, z zum Betrachter. Der Stein liegt unter dem Tier, ground(x, z) ist seine Höhe */
const InsectModel = (function () {
  const FM = FlyModel, PI = Math.PI, TAU = PI * 2, { lin, Rng, sweep, Batch } = FM;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const add = (a, b, s) => { s = s == null ? 1 : s; return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const vmix = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], gauss = (x, m, s) => Math.exp(-((x - m) / s) * ((x - m) / s));
  /* glatte Kurve durch die Punkte */
  const curve = (P, n) => { const o = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, g = j => P[clamp(j, 0, P.length - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push([0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } o.push(P[P.length - 1]); return o; };
  /* Rauschen, 0 bis 1 */
  const TB = new Float32Array(4096); { const q = Rng(77); for (let i = 0; i < 4096; i++) TB[i] = q(); }
  const { floor, imul } = Math, X1 = 73856093, Y1 = 19349663, Z1 = 83492791;
  /* Für die Bewegung (insect-hatch.js) wird ein Tier in vielen Haltungen gerechnet: lod = feiner oder gröber rundherum, quick = ohne Rauschen, die Farben stehen dann schon fest */
  let lod = 1, quick = false; const mode = (l, q) => { lod = l || 1; quick = !!q; }, few = n => lod === 1 ? n : Math.max(5, Math.round(n * lod));
  const noise = (x, y, z) => { if (quick) return 0.5; z = z || 0; const a = x * 0.8 + y * 0.6, b = -x * 0.6 + y * 0.8; return noise1(a, b, z) * 0.64 + noise1(b * 2.1 + 3.7, a * 2.1 - 1.3, z * 1.7 + 5) * 0.36; };
  function noise1(x, y, z) {
    const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), n = imul(i, X1) + imul(j, Y1) + imul(k, Z1) | 0;
    const a = TB[n >>> 7 & 4095], b = TB[n + Y1 >>> 7 & 4095], c = a + (TB[n + X1 >>> 7 & 4095] - a) * u, d = b + (TB[n + X1 + Y1 >>> 7 & 4095] - b) * u, m = c + (d - c) * v; if (w === 0) return m;
    const e = n + Z1 | 0, p = TB[e >>> 7 & 4095], q = TB[e + Y1 >>> 7 & 4095], r = p + (TB[e + X1 >>> 7 & 4095] - p) * u, s = q + (TB[e + X1 + Y1 >>> 7 & 4095] - q) * u; return m + (r + (s - r) * v - m) * w;
  }
  /* Fläche aus nu mal nv Punkten: f(u, v) gibt [Ort, Farbe, Glanz oder Deckkraft]; ring = v ist geschlossen */
  function sheet(nu, nv, f, ring) {
    nv = few(nv); const p = [], u = [], c = [], i = [], w = nv + 1;
    for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) { const q = f(a / nu, b / nv); p.push(q[0][0], q[0][1], q[0][2]); u.push(a / nu, b / nv); c.push(q[1][0], q[1][1], q[1][2], q[2] == null ? 1 : q[2]); }
    for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const m = a * w + b, n = m + w; i.push(m, n, m + 1, n, n + 1, m + 1); }
    const g = { p, u, c, i }; if (ring) g.w = w; return g;
  }
  /* Rohr entlang einer Linie mit Farbe je Stelle: col(t, Winkel 0–1) */
  function tube(pts, rad, sides, col, gl) { const g = sweep(pts, rad, few(sides)), c = []; for (let k = 0; k < g.u.length; k += 2) { const q = col(g.u[k], g.u[k + 1]); c.push(q[0], q[1], q[2], gl == null ? 0.8 : gl); } g.c = c; return g; }

  /* Sammelstelle eines Tiers */
  function kit(seed) {
    const G = {}, solids = [], r = Rng(seed); let part = "body";
    const B = n => { const b = G[n] || (G[n] = new Batch(n)); b.o = part; return b; };
    return { r, B, own: p => { part = p; }, solid: (geo, mat, color, stripe) => solids.push({ geo, mat, part, color: color || [0.5, 0.5, 0.5], stripe }), solids, done: () => Object.values(G).filter(b => b.n) };
  }

  /* ---------- Stein ---------- */
  const STONE = { c: [46, -46.3, 4], r: [128, 40, 84] };
  const lump = (x, z) => (noise(x * 0.035 + 9, z * 0.035 + 3, 1) - 0.5) * 3.4 + (noise(x * 0.11 + 4, z * 0.11 + 8, 2) - 0.5) * 1.1;
  const ground = (x, z) => { const a = (x - STONE.c[0]) / STONE.r[0], b = (z - STONE.c[2]) / STONE.r[2], q = 1 - a * a - b * b; return q > 0 ? STONE.c[1] + STONE.r[1] * Math.pow(q, 0.42) + lump(x, z) * Math.min(1, q * 3) : -99; };
  function stone(K, dry) {
    K.own("stone");
    K.solid(sheet(96, 150, (u, v) => { const e = Math.pow(u, 0.86), h = v * TAU, k = Math.sin(Math.min(e, 1) * PI * 0.62), a = Math.min(1, k / Math.sin(PI * 0.5)), rr = e < 0.806 ? a : 1 - (e - 0.806) * 0.25, x = STONE.c[0] + STONE.r[0] * rr * Math.cos(h), z = STONE.c[2] + STONE.r[2] * rr * Math.sin(h), q = Math.max(0, 1 - rr * rr);
      const y = e < 0.806 ? STONE.c[1] + STONE.r[1] * Math.pow(q, 0.42) + lump(x, z) * Math.min(1, q * 3) : STONE.c[1] - (e - 0.806) * 170; return [[x, y, z], [0.3, 0.3, 0.3], dry ? 2 : 1]; }, true), "stone");
  }

  /* ========== Eintagsfliege: Nymphe der Klammerer (Heptageniidae, Gattung Ecdyonurus) ==========
     flacher Körper, Kopf wie eine Schaufel mit den Augen obenauf, Halsschild an den Seiten nach hinten gezogen, flache gefleckte Schenkel, 7 Paar Kiemen aus Blatt und Büschel,
     eine Kralle je Fuß, drei lange geringelte Schwanzfäden */
  function clinger() {
    const K = kit(5), { r, B, own, solid } = K, rn = (a, b) => a + (b - a) * r();
    const D = lin("#1d160c"), M = lin("#43351d"), O = lin("#5e5030"), A = lin("#8c7140"), P = lin("#c2ae80"), HOT = lin("#6e3f1c"), cx = [0, 0, 0];
    stone(K);
    const Y = -8 + 0; /* Steinoberkante unter der Körpermitte */
    /* Querschnitt: v 0–1 rundherum, oben 0–0,5; k = Rundung der Kante */
    const cut = (W, T, L, v, k, pw) => { const h = v * TAU, c = Math.cos(h), s = Math.sin(h); return [W * c, (s > 0 ? T : L) * Math.sign(s) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(c), k || 2.3)), s > 0 ? pw || 0.72 : 0.6), c, s]; };
    const speck = (x, z, k) => sm(0.52, 0.74, noise(x * k, z * k, 7));

    /* Hinterleib: 10 Ringe, jeder schiebt sich hinten über den nächsten */
    own("body");
    const XA = 41, XE = 99, seg = k => XA + (XE - XA) * (k - 0.035 * k * (k - 10) / 10) / 10, wA = x => mix(10.4, 4.3, Math.pow(sm(0, 1, (x - XA) / (XE - XA)), 1.05)) + 1.1 * gauss(x, 60, 14), cA = x => -1.6 + 1.0 * sm(60, 100, x) + 1.4 * Math.pow(sm(70, 100, x), 2);
    const abdCol = (s, k, c, top) => {
      const v = Math.abs(c); let q = vmix(M, D, 0.55 + 0.35 * noise(k * 3 + s * 2, c * 4, 3));
      if (!top) return vmix(P, A, 0.25 + 0.25 * noise(s * 3 + k, c * 5, 1));
      q = vmix(q, A, 0.75 * gauss(s, 0.42, 0.24) * gauss(v, 0.36, 0.11)); q = vmix(q, P, 0.62 * gauss(s, 0.36, 0.22) * gauss(v, 0.70, 0.12));
      q = vmix(q, D, 0.75 * gauss(v, 0, 0.10) * (0.5 + 0.5 * s)); q = vmix(q, A, 0.5 * gauss(v, 0.10, 0.06) * gauss(s, 0.2, 0.2));
      if (k === 7 || k === 8) q = vmix(q, A, 0.42 * (1 - gauss(v, 0, 0.3))); if (k === 9) q = vmix(q, D, 0.6);
      q = vmix(q, D, 0.70 * noise(s * 4 + k * 5, c * 12, 9) * sm(0.35, 0.7, noise(s * 3 + k, c * 9, 4))); q = vmix(q, D, 0.55 * sm(0.66, 0.90, s) * (1 - sm(0.93, 0.965, s))); return vmix(q, vmix(A, P, 0.5), 0.75 * sm(0.93, 0.98, s));
    };
    { const per = 15, n = 10 * per; solid(sheet(n, 96, (u, v) => { const e = Math.min(n - 1e-6, Math.round(u * n)), k = Math.min(9, Math.floor(e / per)), s = (e - k * per) / (per - 1), x0 = seg(k), x = mix(x0, seg(k + 1) + 0.5, s), W = wA(x) * (0.945 + 0.06 * Math.pow(s, 1.6)), T = (4.7 - 1.7 * sm(45, 100, x)) * (0.95 + 0.065 * s), L = 3.4 - 1.2 * sm(50, 100, x), q = cut(W, T, L, v, 2.1, 0.84), sp = sm(0.80, 1, Math.abs(q[2])) * Math.pow(s, 5) * 2.1;
      const end = k === 9 ? Math.sqrt(Math.max(0, 1 - Math.pow(sm(0.55, 1.02, s), 3))) : 1; return [[x + sp, cA(x) + q[1] * end, q[0] * end], abdCol(s, k, q[2], q[3] > -0.12), 0.8]; }, true), "cuti"); }

    /* Brust: Mittel- und Hinterbrust als ein gewölbter Körper */
    own("thorax");
    const thCol = (x, c, top) => { if (!top) return vmix(P, A, 0.35); const v = Math.abs(c); let q = vmix(M, D, 0.3 + 0.5 * noise(x * 0.35, c * 5, 11)); q = vmix(q, A, 0.60 * speck(x, c * 11, 0.42)); q = vmix(q, P, 0.42 * gauss(v, 0.52, 0.16) * gauss(x, 33, 4)); return vmix(q, D, 0.75 * gauss(v, 0, 0.05)); };
    solid(sheet(80, 90, (u, v) => { const x = mix(25, 45, u), W = 12.9 * Math.pow(sm(-0.10, 0.24, u), 0.5) * mix(1, 0.80, sm(0.4, 1, u)), T = 7.1 * Math.pow(sm(-0.10, 0.36, u), 0.7) * mix(1, 0.70, sm(0.5, 1, u)) + 0.3 * Math.sin(u * PI * 3), q = cut(W, T, 4.2, v, 2.0, 1.02); return [[x, -1.4 + q[1] + 0.5 * gauss(q[2], 0, 0.12) * (q[3] > 0 ? 1 : 0), q[0]], thCol(x, q[2], q[3] > -0.1), 0.85]; }, true), "cuti");
    /* seitliche Hüftplatten, darunter sitzen die Beine */
    for (const s of [1, -1]) for (const [x, z] of [[24.5, 11.2], [32, 11.6], [40.5, 10.4]]) solid(sheet(14, 18, (u, v) => { const a = u * PI, h = v * TAU, d = [Math.cos(a), Math.sin(a) * Math.cos(h), Math.sin(a) * Math.sin(h)]; return [[x + d[0] * 3.6, -3.1 + d[1] * 2.6, s * (z + d[2] * 3.2)], vmix(O, A, 0.35 + 0.4 * noise(x + u * 4, v * 6, s)), 0.8]; }, true), "cuti");

    /* Flügelscheiden: zwei Lappen vom Rücken der Mittelbrust nach hinten, vor dem Schlupf am dunkelsten */
    own("wings");
    for (const s of [1, -1]) solid(sheet(80, 60, (u, v) => { const t = u, l = mix(30, 61, t), w0 = mix(0.25, 1.5, sm(0.25, 1, t)), ww = 10.2 * Math.pow(1 - Math.pow(t, 3.6), 0.5) * mix(0.42, 1, sm(-0.05, 0.42, t)), z = w0 + v * ww, x = l - 4.6 * v * v * (1 - 0.35 * t) + 0.7 * Math.sin(v * PI), k = z / 12, y = 5.2 - 4.6 * k * k * 1.6 - 1.5 * sm(0.25, 1, t) + 0.75 * Math.sin(Math.min(1, v * 1.02) * PI) - 1.0 * Math.pow(v, 6) - 4.6 * Math.pow(1 - sm(0, 0.24, t), 1.6);
      const vein = Math.pow(0.5 + 0.5 * Math.cos((v * 5.2 + 1.1 * t * v + 0.25 * noise(t * 4, v * 3, 8)) * TAU), 5) * sm(0.10, 0.5, t) * (0.4 + 0.6 * noise(t * 7, v * 6, 2)); let q = vmix(M, D, 0.40 + 0.55 * sm(0.15, 0.85, t) + 0.12 * noise(l * 0.5, z * 0.8, 5)); q = vmix(q, A, 0.30 * vein + 0.55 * speck(l, z * s + 40, 0.34) * (1 - sm(0.3, 0.9, t)) + 0.35 * sm(0.92, 1, v) * (1 - t * 0.6)); q = vmix(q, HOT, 0.10); return [[x, y, s * z], q, 1]; }), "cuti");
    /* Kante der Scheiden, damit sie Dicke haben */
    for (const s of [1, -1]) { const L = []; for (let i = 0; i <= 40; i++) { const f = i / 40, t = f < 0.7 ? f / 0.7 : 1, v = f < 0.7 ? 1 : 1 - (f - 0.7) / 0.3, l = mix(30, 61, t), w0 = mix(0.25, 1.5, sm(0.25, 1, t)), ww = 10.2 * Math.pow(Math.max(0, 1 - Math.pow(t, 3.6)), 0.5) * mix(0.42, 1, sm(-0.05, 0.42, t)), z = w0 + v * ww, k = z / 12; L.push([l - 4.6 * v * v * (1 - 0.35 * t) + 0.7 * Math.sin(v * PI), 5.05 - 4.6 * k * k * 1.6 - 1.5 * sm(0.25, 1, t) + 0.75 * Math.sin(Math.min(1, v * 1.02) * PI) - 1.0 * Math.pow(v, 6) - 4.6 * Math.pow(1 - sm(0, 0.24, t), 1.6), s * z]); } solid(tube(L.slice(0, 29), f => 0.26 * Math.sqrt(Math.max(0, 1 - Math.pow(f, 6))) + 0.02, 8, f => vmix(D, A, 0.35 * (1 - f))), "cuti"); }

    /* Halsschild: breite Platte, an den Seiten durchscheinend und nach hinten gezogen (Kennzeichen von Ecdyonurus) */
    own("pronotum");
    const prCol = (x, c, top) => { if (!top) return vmix(P, A, 0.4); const v = Math.abs(c); let q = vmix(M, D, 0.35 + 0.45 * noise(x * 0.4 + 5, c * 6, 2)); q = vmix(q, A, 0.75 * gauss(v, 0.42, 0.13) * gauss(x, 23.5, 3)); q = vmix(q, P, 0.40 * gauss(v, 0.72, 0.10)); return vmix(q, D, 0.8 * gauss(v, 0, 0.04)); };
    /* Schild und Rand sind eine Fläche: c = quer (−1 bis 1), außen dünn und an den Hinterecken nach hinten gezogen */
    const shield = (u, c) => { const v = Math.abs(c), W = mix(15.4, 17.6, sm(0, 0.7, u)) - 1.6 * Math.pow(1 - u, 4), x = mix(17.2, 28.6, u) - 1.0 * (1 - c * c) * u + 7.4 * sm(0.74, 1, v) * Math.pow(u, 2.2) + 1.6 * sm(0.80, 1, v) * (1 - u), z = c * W * (1 - 0.10 * sm(0.8, 1, v) * Math.pow(u, 4));
      return [x, -2.5 + 5.7 * Math.pow(1 - Math.pow(v, 1.75), 1.15) * Math.pow(sm(-0.22, 0.40, u), 0.7) * (1 - 0.34 * Math.pow(u, 7)) + 0.28 * Math.sin(u * PI) * gauss(v, 0.45, 0.2), z]; };
    solid(sheet(70, 120, (u, v) => { const c = (v * 2 - 1) * 0.80, p = shield(u, c); let q = prCol(p[0], c, true); q = vmix(q, D, 0.55 * (sm(0.90, 0.97, u) + 1 - sm(0.02, 0.08, u))); return [p, q, 0.85]; }), "cuti");
    for (const s of [1, -1]) solid(sheet(60, 26, (u, v) => { const p = shield(u, s * mix(0.795, 1, v)), n = noise(p[0] * 0.5, p[2] * 0.6, 3); return [p, vmix(vmix(M, A, 0.45 + 0.5 * n), P, 0.55 * sm(0.2, 0.9, v)), clamp(mix(1.05, 0.55, sm(0.05, 0.6, v)) + 0.25 * n + 0.35 * sm(0.92, 1, v), 0, 1)]; }), "memb");
    solid(sheet(30, 50, (u, v) => { const x = mix(17, 30, u), q = cut(11.8, 2.6, 3.4, v, 2.2); return [[x, -2.6 + q[1], q[0]], vmix(P, A, 0.4), 0.8]; }, true), "cuti");

    /* Kopf: Schaufel mit dünnem Rand, von oben fast ein Halbkreis */
    own("head");
    const hW = x => x < 12.5 ? 18.6 * Math.pow(Math.max(0, 1 - Math.pow((12.5 - x) / 14.6, 2.35)), 1 / 2.35) : 18.6 - 4.6 * Math.pow((x - 12.5) / 7.5, 2), hT = x => 7.6 * Math.pow(sm(-3.6, 13.5, x), 0.62) * (1 - 0.18 * sm(15, 20, x));
    const hY = (x, c) => -4.0 + hT(x) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(c), 2.5)), 0.72);
    solid(sheet(96, 110, (u, v) => { const e = 0.5 - 0.5 * Math.cos(Math.pow(u, 0.9) * PI), x = mix(-2.05, 20.2, e), shut = x > 18.4 ? Math.sqrt(Math.max(0, 1 - Math.pow((x - 18.4) / 1.82, 2))) : 1, q = cut(hW(x) * (0.35 + 0.65 * shut), hT(x), 2.0, v, 2.5), top = q[3] > -0.05, c = Math.abs(q[2]), rim = Math.max(sm(0.90, 1, c), sm(3.2, -2, x));
      let k = vmix(M, D, 0.55 + 0.4 * noise(x * 0.3, q[0] * 0.25, 4)); k = vmix(k, A, 0.55 * speck(x + 30, q[0], 0.36) * (1 - rim)); k = vmix(k, P, 0.62 * gauss(x, 6.6, 1.5) * (gauss(q[0], 3.6, 1.6) + gauss(q[0], -3.6, 1.6)) + 0.5 * gauss(x, 17.4, 1.3) * gauss(c, 0.32, 0.14)); k = vmix(k, HOT, 0.12); k = vmix(k, vmix(A, P, 0.3), 0.75 * rim); if (!top) k = vmix(P, A, 0.5);
      return [[x, -4.0 + q[1] * (shut * 0.6 + 0.4), q[0]], k, 0.95]; }, true), "cuti");
    /* Härchen am Kopfrand */
    { const b = B("hackle"); for (let i = 0; i < 230; i++) { const a = rn(-1.42, 1.42), x = 12.5 - 14.4 * Math.cos(a), z = hW(Math.max(-1.95, x)) * Math.sign(a) * 0.995, w = Math.abs(a) < 0.5 ? mix(-1, 1, r()) * 9 : z, q = [Math.abs(a) < 0.5 ? 12.5 - 14.5 * Math.pow(1 - Math.pow(Math.abs(w) / 18.6, 2.35), 1 / 2.35) : x, -4.1, w], d = norm([-Math.cos(a) * 1.1 - 0.1, -0.35 + rn(-0.2, 0.3), Math.sin(a) + rn(-0.3, 0.3)]), l = rn(0.6, 1.7); b.strand([q, add(q, d, l * 0.5), add(add(q, d, l), [0.15, -0.2, 0])], f => 0.10 * (1 - f * 0.8), vmix(A, P, r()), 1, r()); } }
    /* Augen obenauf, dahinter kaum Rand; dazu drei Punktaugen */
    own("eyes");
    const eye = (c, a, b2, h, tilt) => { solid(sheet(26, 34, (u, v) => { const t = u * PI * 0.62, h0 = v * TAU, ca = Math.cos(tilt), sa = Math.sin(tilt), x = Math.sin(t) * Math.cos(h0) * a, z = Math.sin(t) * Math.sin(h0) * b2, y = Math.cos(t) * h; return [[c[0] + ca * x - sa * z, c[1] + y, c[2] + sa * x + ca * z], [0, 0, 0], 1]; }, true), "eyeball"); };
    for (const s of [1, -1]) {
      const c = [12.8, hY(12.8, 0.58) - 1.0, s * 10.6];
      solid(sheet(26, 36, (u, v) => { const t = u * PI * 0.60, h = v * TAU, x = Math.sin(t) * Math.cos(h) * 4.0, z = Math.sin(t) * Math.sin(h) * 3.35, a = s * 0.42, n = noise(x * 2.6 + 9, z * 2.6, 3); return [[c[0] + Math.cos(a) * x - Math.sin(a) * z, c[1] + 2.9 * Math.cos(t) + 0.1 * n - (Math.abs(z) / 3.35) * 0.2, c[2] + Math.sin(a) * x + Math.cos(a) * z], vmix(lin("#0d0a07"), lin("#33210f"), 0.25 * n + 0.6 * sm(0.75, 1, u)), 2.4]; }, true), "cuti");
      /* heller Ring um das Auge */
      const L = []; for (let i = 0; i <= 44; i++) { const h = i / 44 * TAU, x = 4.15 * Math.cos(h), z = 3.5 * Math.sin(h), a = s * 0.42, X = c[0] + Math.cos(a) * x - Math.sin(a) * z, Z = c[2] + Math.sin(a) * x + Math.cos(a) * z; L.push([X, hY(X, clamp(Z / hW(X), -1, 1)) + 0.02, Z]); } solid(tube(L, () => 0.27, 8, () => vmix(M, A, 0.55)), "cuti");
    }
    for (const [x, z, R] of [[9.0, 4.6, 1.0], [9.0, -4.6, 1.0], [5.2, 0, 0.8]]) { const c = [x, hY(x, z / hW(x)) - 0.12, z]; solid(sheet(12, 18, (u, v) => { const t = u * PI * 0.55, h = v * TAU; return [[c[0] + Math.sin(t) * Math.cos(h) * R, c[1] + Math.cos(t) * R * 0.75, c[2] + Math.sin(t) * Math.sin(h) * R], vmix(lin("#15100a"), lin("#c9a35a"), 0.75 * sm(0.75, 1, u)), 2.2]; }, true), "cuti"); }

    /* Fühler: kurz und dünn, vorn am Kopf */
    own("antennae");
    for (const s of [1, -1]) { const q0 = [3.4, hY(3.4, 0.62) + 0.1, s * 8.6], L = curve([q0, [-1.5, 1.2, s * 11.8], [-8, 2.6, s * 15.4], [-15.5, 1.2, s * 17.6]], 26); solid(tube(L, f => 0.42 * (1 - 0.84 * Math.pow(f, 0.55)) + 0.04, 8, f => vmix(A, vmix(P, D, 0.55 * Math.pow(0.5 + 0.5 * Math.cos(f * 46 * TAU), 3)), 0.6)), "cuti"); solid(tube([add(q0, [0.9, -0.5, -s * 0.6]), add(q0, [-0.6, 0.35, s * 0.5]), add(q0, [-1.5, 0.75, s * 1.2])], f => 0.72 - 0.20 * f, 10, () => vmix(M, A, 0.5)), "cuti"); }

    /* Beine: Schenkel flach wie ein Blatt, dunkel mit hellen Flecken; Schiene und Fuß geringelt; eine Kralle */
    const LEG = [
      { hip: [24, -2.6, 13], knee: [15.5, 1.2, 33], ank: [-4.5, 0, 41.5], toe: [-14, 0, 44], w: 5.0 },
      { hip: [32, -2.6, 13.4], knee: [35.5, 1.7, 37.5], ank: [20, 0, 53], toe: [11.5, 0, 57.5], w: 5.4 },
      { hip: [41.5, -2.6, 12], knee: [62, 1.4, 34], ank: [59, 0, 53.5], toe: [55.5, 0, 62.5], w: 5.6 }];
    const spots = [[0.16, 0.30, 0.09, 0.30], [0.30, -0.36, 0.08, 0.26], [0.47, 0.34, 0.085, 0.27], [0.60, -0.28, 0.075, 0.26], [0.73, 0.30, 0.07, 0.26], [0.86, -0.12, 0.05, 0.34], [0.42, -0.62, 0.05, 0.16], [0.66, 0.70, 0.05, 0.14]];
    for (const s of [1, -1]) LEG.forEach((q, n) => {
      own("legs"); const j = (n * 7 + (s > 0 ? 0 : 3)) * 1.7, wob = k => 1.4 * Math.sin(j + k * 2.1), at = (p, k) => [p[0] + (s > 0 ? 0 : wob(k)), p[1], s * p[2] + (s > 0 ? 0 : wob(k + 1))];
      const hip = at(q.hip, 9), knee = at(q.knee, 1), ank = at(q.ank, 2), toe = at(q.toe, 3); hip[0] = q.hip[0]; hip[2] = s * q.hip[2]; ank[1] = ground(ank[0], ank[2]) + 1.5; toe[1] = ground(toe[0], toe[2]) + 0.75; knee[1] = Math.max(knee[1], ground(knee[0], knee[2]) + 6.4);
      const d = norm(sub(knee, hip)), L = len(sub(knee, hip)), side = norm(cross(d, [0, 1, 0])), up = norm(cross(side, d)), back = side[0] > 0 ? 1 : -1;
      const wF = t => q.w * Math.pow(Math.max(0, Math.sin(PI * clamp(0.055 + 0.89 * Math.pow(t, 0.92), 0, 1))), 0.58);
      solid(sheet(90, 60, (u, v) => { const h = v * TAU, c = Math.cos(h), w = Math.sin(h), W = wF(u), o = add(add(hip, d, u * L), side, c * W + 0.9 * Math.sin(u * PI) * back), T = (0.55 + 1.0 * Math.sin(PI * clamp(0.1 + u * 0.8, 0, 1))) * Math.sign(w) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(c), 2.2)), 0.7) * (w > 0 ? 1 : 0.7);
        let k = vmix(M, D, 0.50 + 0.40 * noise(u * 9 + j, c * 3, n)); let m = 0; const wu = u + 0.07 * (noise(u * 9 + j, c * 3, 21) - 0.5), wc = c + 0.55 * (noise(u * 9 + j, c * 3, 33) - 0.5); for (const e of spots) m = Math.max(m, gauss(wu, e[0] + 0.02 * Math.sin(j + e[1] * 9), e[2] * 1.05) * gauss(wc, e[1] * back, e[3] * 1.05)); const st = noise(u * 34 + j, c * 11, 8); m = sm(0.30, 0.80, m + 0.62 * (st - 0.5)); k = vmix(k, vmix(A, P, 0.45 + 0.3 * st), 0.80 * m); k = vmix(k, O, 0.6 * sm(0.86, 1, Math.abs(c))); k = vmix(k, HOT, 0.55 * sm(0.94, 1, u)); if (w < -0.05) k = vmix(P, A, 0.35); return [add(o, up, T), k, 0.9]; }, true), "cuti");
      /* Haarsaum an der Hinterkante */
      const b = B("hackle"); for (let i = 0; i < 74; i++) { const t = rn(0.08, 0.97), e = add(add(hip, d, t * L), side, back * (wF(t) + 0.9 * Math.sin(t * PI))), l = rn(1.2, 2.9) * (0.6 + 0.4 * Math.sin(t * PI)), f = norm(add(add(side.map(x => x * back), d, rn(0.0, 0.5)), up, rn(-0.12, 0.22))); b.strand([e, add(e, f, l * 0.5), add(add(e, f, l), d, l * 0.12)], g => 0.10 * (1 - 0.8 * g), vmix(A, P, 0.4 + 0.5 * r()), 1, r()); }
      /* Schiene */
      const bend = add(vmix(knee, ank, 0.5), [0, 1.5, 0]), T = curve([add(knee, d, -0.6), add(vmix(knee, ank, 0.12), [0, 0.5, 0]), bend, ank], 12), dark = lin("#2a1e10"), pale = vmix(vmix(A, P, 0.32), M, 0.12);
      solid(tube(T, f => 1.45 * (1 - 0.34 * f) * (1 + 0.20 * gauss(f, 0, 0.08) + 0.10 * gauss(f, 1, 0.06)), 14, (f, a) => { let k = vmix(pale, A, 0.35 * noise(f * 14 + j, a * 6, 2)); k = vmix(k, dark, 0.90 * Math.max(sm(0.24, 0.32, f) * (1 - sm(0.52, 0.60, f)), sm(0.88, 0.95, f), 1 - sm(0.03, 0.09, f))); return k; }), "cuti");
      for (let i = 0; i < 46; i++) { const f = rn(0.06, 0.98), g = T[Math.round(f * (T.length - 1))], a = r() * TAU, o = norm([Math.cos(a), Math.abs(Math.sin(a)) * 0.7, Math.sin(a) * 0.8]); b.strand([g, add(g, o, 1.0), add(add(g, o, rn(1.7, 2.7)), norm(sub(ank, knee)), 0.7)], h => 0.085 * (1 - 0.8 * h), vmix(dark, P, 0.35 + 0.4 * r()), 1, r()); }
      /* Fuß und Kralle */
      const F = curve([ank, add(vmix(ank, toe, 0.5), [0, 0.35, 0]), toe], 12), dir = norm(sub(toe, ank));
      solid(tube(F, f => 1.0 * (1 - 0.18 * f), 12, f => vmix(pale, dark, 0.9 * Math.max(1 - sm(0.10, 0.18, f), sm(0.62, 0.74, f)))), "cuti");
      /* Gelenk zwischen Schiene und Fuß: schließt den Knick */
      const sd1 = norm(sub(ank, bend)); solid(tube(curve([add(ank, sd1, -1.15), add(ank, sd1, -0.45), add(ank, dir, 0.45), add(ank, dir, 1.15)], 8), f => 1.14 * Math.pow(Math.max(0.04, 1 - Math.pow(2 * f - 1, 2)), 0.32), 12, () => dark), "cuti");
      own("claw"); solid(tube(curve([add(toe, dir, -0.4), add(add(toe, dir, 1.1), [0, 0.25, 0]), add(add(toe, dir, 2.3), [0, -0.35, 0]), add(add(toe, dir, 2.75), [0, -1.35, 0])], 8), f => 0.72 * (1 - 0.86 * f) + 0.05, 10, f => vmix(lin("#6b3d14"), lin("#1a0f06"), f), 1.6), "cuti");
    });

    /* Kiemen: an den Ringen 1 bis 7 je ein Blatt, darunter ein Büschel feiner Fäden */
    for (const s of [1, -1]) for (let k = 0; k < 7; k++) {
      own("gills"); const x0 = mix(seg(k), seg(k + 1), 0.62), q0 = [x0, cA(x0) - 0.6, s * (wA(x0) * 0.95)], S = [0.74, 0.95, 1.04, 1.06, 1.02, 0.93, 0.70][k], L = 13.6 * S, W = (k === 6 ? 2.1 : 3.0) * S, yaw = [0.62, 0.72, 0.80, 0.87, 0.94, 1.02, 1.16][k] + 0.05 * Math.sin(k * 5 + s), lift = 0.20 + 0.05 * Math.sin(k * 3.1 + s * 2);
      const f0 = norm([Math.sin(yaw), lift, s * Math.cos(yaw)]), sd = norm(cross(f0, [0, 1, 0])), u0 = norm(cross(sd, f0));
      const at = (t, v) => { const w = W * 1.08 * Math.sqrt(Math.max(0, Math.sin(PI * clamp(0.02 + 0.98 * Math.pow(t, 0.92), 0, 1)))) * (v < 0 ? 1.12 : 0.92); return add(add(add(q0, f0, t * L), sd, v * w * 1.0 - 0.8 * Math.sin(t * PI)), u0, 0.9 * Math.sin(t * PI) - 1.5 * t * t - 0.55 * v * v * w * 0.3 + 0.12 * Math.sin(t * 7 + v * 2 + k)); };
      const gG = lin("#7d7766"), gD = lin("#2c261d"), gY = lin("#b9a668");
      solid(sheet(36, 16, (t, v0) => { const v = v0 * 2 - 1, a = Math.abs(v), br = Math.pow(0.5 + 0.5 * Math.cos((t * 9.5 - a * 2.1 + (v > 0 ? 0.4 : 0)) * TAU), 9) * (1 - sm(0.45, 0.95, a)) * sm(0.02, 0.15, t) * (1 - sm(0.72, 0.95, t)), mid = gauss(v, 0, 0.09) * (1 - sm(0.7, 0.95, t)); let q = vmix(gG, gY, 0.30 + 0.55 * sm(0.70, 1, t)); q = vmix(q, gD, clamp(0.85 * mid + 0.62 * br + 0.30 * (1 - sm(0, 0.35, t)) + 0.25 * noise(t * 6 + k, v * 3, s), 0, 0.92)); q = vmix(q, P, 0.35 * sm(0.88, 1, a)); return [at(t, v), q, clamp(0.46 + 0.45 * (mid + br) + 0.22 * sm(0.90, 1, a) + 0.25 * (1 - sm(0, 0.3, t)), 0, 1)]; }), "memb");
      solid(tube(Array.from({ length: 22 }, (_, i) => add(at(i / 21 * 0.78, 0), u0, 0.05)), t => 0.30 * (1 - t) + 0.05, 7, () => vmix(gD, A, 0.2)), "cuti");
      if (k < 6) { const b = B("mara"); for (let i = 0; i < 46; i++) { const o = add(add(q0, f0, rn(-0.4, 1.8)), u0, -0.5), a = rn(-1.15, 0.75), l = rn(3.6, 7.0) * S, g = norm(add(add(f0.map(x => x * Math.cos(a)), sd, Math.sin(a)), u0, rn(-0.55, 0.05))); b.strand([o, add(o, g, l * 0.34), add(add(o, g, l * 0.7), [0.3, -0.35, 0]), add(add(o, g, l), [0.9, -0.9, 0])], h => 0.17 * (1 - 0.65 * h), vmix(lin("#9a8f86"), lin("#5d4a48"), r()), h => 0.55 + 0.45 * h, r()); } }
    }

    /* Schwanzfäden: drei, länger als der Körper, aus vielen Ringen mit Borsten */
    own("tails");
    for (const s of [0, 1, -1]) {
      const y0 = cA(98) + 0.5, L = curve(s ? [[96.5, y0, s * 2.0], [108, y0 + 0.4, s * 5.2], [132, y0 + 0.5, s * 15.5], [164, y0 + 2.4, s * 33], [198, y0 + 7, s * (s > 0 ? 47 : 55)]] : [[96.5, y0 + 0.4, 0], [110, y0 + 1.0, 0.4], [136, y0 + 1.6, 2.6], [168, y0 + 4.6, 3.0], [200, y0 + 9.5, -3.5]], 74), N = 88;
      solid(tube(L, t => (0.94 * Math.pow(1 - t, 0.62) + 0.10) * (1 + 0.09 * Math.cos(t * N * TAU) * (1 - t)), 9, t => { const w = 0.5 + 0.5 * Math.cos(t * N * TAU); let q = vmix(A, P, 0.05 + 0.30 * t); q = vmix(q, HOT, 0.22); return vmix(q, D, 0.62 * Math.pow(w, 5) * (1 - 0.4 * t) + 0.35 * (Math.floor(t * N) % 4 === 0 ? 1 : 0) * (1 - t)); }), "cuti");
      const b = B("hackle"); for (let i = 1; i < N; i++) { const t = i / N, g = L[Math.round(t * (L.length - 1))], g1 = L[Math.min(L.length - 1, Math.round(t * (L.length - 1)) + 3)], dir = norm(sub(g1, g)); for (let m = 0; m < 6; m++) { const a = r() * TAU, o = norm(cross(dir, [Math.cos(a), Math.sin(a), 0.3])), l = rn(0.8, 1.7) * (0.55 + 0.45 * (1 - t)); b.strand([g, add(add(g, o, l * 0.7), dir, l * 0.5), add(add(g, o, l), dir, l * 1.1)], h => 0.075 * (1 - 0.8 * h), vmix(A, P, r()), 1, r()); } }
    }
    return { K, marks: null };
  }

  /* Tier = Teile, Ausschnitt [x0, y0, x1, y1], Blickwinkel, Hintergrund und die Stellen für die Merkmale (Ort, Blickwinkel, Vergrößerung) */
  const SET = {
    clinger: { make: clinger, box: [-20, -22, 150, 30], home: [-0.42, 0.72], lim: [0.10, 1.45], scene: "creek", deep: 62,
      marks: { head: [3, -1, 3, -0.5, 1.15, 2.4], eyes: [12.8, 3.0, 10.8, -0.35, 0.80, 3.2], pronotum: [32.5, -2.4, 16, -0.3, 1.0, 2.8], wings: [52, 3.2, 4, 0.1, 0.95, 2.8], gills: [68, -0.5, 15.5, 0.15, 0.95, 2.6], legs: [52, 1.5, 24, -0.1, 0.95, 2.2], claw: [55, -15, 63.8, 1.1, 0.42, 7], tails: [122, 1.6, 1.4, 0.1, 0.70, 1.35] } }
  };
  function make(id) {
    const S = SET[id], K = S.make().K, batches = K.done();
    return { batches, solids: K.solids.filter(s => s.mat !== "eyeball"), box: S.box, deep: S.deep, flat: 0, strands: batches.reduce((a, b) => a + b.n, 0), scene: S.scene, home: S.home, lim: S.lim };
  }
  /* Vorlage für FlyRender.view */
  const build = id => ({ id: "insekt:" + id, slots: [], make: () => make(id) });
  /* weitere Tiere stehen in insect-nymphs.js und insect-adults.js: Werkzeug und Anmeldung */
  const TOOL = { mode, lin, sweep, PI, TAU, clamp, mix, sm, add, sub, cross, len, norm, vmix, gauss, curve, noise, sheet, tube, kit, stone, ground };
  return { build, make, marks: id => SET[id].marks, home: id => SET[id].home, has: id => !!SET[id], enlist: (id, def) => { SET[id] = def; }, TOOL, ground };
})();
