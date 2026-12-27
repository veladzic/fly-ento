"use strict";
/* Weitere Nymphen und Larven für insect-model.js: Schwimmer, Kriecher und Grabende der Eintagsfliegen, Steinfliegen, Köcherfliegenlarven.
   Gleiche Achsen: x = Körper (Kopf links, Hinterleibsende bei 100), y nach oben, z zum Betrachter */
(function () {
  const { lin, sweep, PI, TAU, clamp, mix, sm, add, sub, cross, len, norm, gauss, curve, noise, sheet, tube, kit, stone, ground } = InsectModel.TOOL, { abs, cos, sin, pow, max, min, sqrt, floor, sign } = Math;
  const UP = [0, 1, 0], vmix = (a, b, t) => InsectModel.TOOL.vmix(a, b, clamp(t, 0, 1)); /* begrenzt: Summen mehrerer Flecken dürfen nicht über die Farbe hinausschießen */

  /* ---------- Werkzeug ---------- */
  /* Körperachse als Tabelle: Ort p, Richtung d, oben u, seitlich z; at(f) mit f = 0 bis 1 */
  function axis(P) {
    const C = curve(P, 24), S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + len(sub(C[i], C[i - 1])));
    const L = S[S.length - 1], N = 240, tab = []; let j = 0;
    for (let i = 0; i <= N; i++) { const s = i / N * L; while (j < C.length - 2 && S[j + 1] < s) j++; tab.push({ p: vmix(C[j], C[j + 1], (s - S[j]) / (S[j + 1] - S[j] || 1)) }); }
    tab.forEach((q, i) => { q.d = norm(sub(tab[min(N, i + 3)].p, tab[max(0, i - 3)].p)); q.z = norm(add([0, 0, 1], q.d, -q.d[2])); q.u = norm(cross(q.z, q.d)); });
    const at = f => { const x = clamp(f, 0, 1) * N, i = min(N - 1, floor(x)), t = x - i, a = tab[i], b = tab[i + 1], p = vmix(a.p, b.p, t), d = norm(vmix(a.d, b.d, t)), o = f < 0 ? f : f > 1 ? f - 1 : 0; return { p: o ? add(p, d, o * L) : p, d, u: norm(vmix(a.u, b.u, t)), z: norm(vmix(a.z, b.z, t)) }; };
    return { at, L };
  }
  const put = (q, y, z, x) => { const o = add(add(q.p, q.u, y), q.z, z); return x ? add(o, q.d, x) : o; };
  /* Querschnitt: h rundherum, oben 0 bis PI; T Höhe über, B unter der Achse */
  const cut = (W, T, B, h, k, pw) => { const c = cos(h), s = sin(h), e = pow(max(0, 1 - pow(abs(c), k || 2)), s > 0 ? pw || 0.5 : 0.5); return [W * c, (s > 0 ? T : -B) * e, c, s]; };
  const dome = (s, a) => s < a ? sqrt(max(0, 1 - pow(1 - s / a, 2))) : 1;
  /* Rumpf aus Ringen: o.b = Grenzen in f, W/T/B(f, k, s) Halbmaße, col(k, s, c, sn, f) Farbe */
  function trunk(K, ax, o) {
    const n = o.b.length - 1, per = o.per || 12, nu = n * per;
    K.solid(sheet(nu, o.nv || 72, (a, v) => {
      const e = min(nu - 1e-6, Math.round(a * nu)), k = min(n - 1, floor(e / per)), s = clamp((e - k * per) / (per - 1), 0, 1), f = mix(o.b[k], o.b[k + 1] + (o.over || 0), s), h = v * TAU, end = (o.c0 && k === 0 ? dome(s, o.c0) : 1) * (o.c1 && k === n - 1 ? dome(1 - s, o.c1) : 1), g = (o.prof ? o.prof(s, k) : 1) * end, q = cut(o.W(f, k, s) * g, o.T(f, k, s) * g, o.B(f, k, s) * g, h, o.k, o.pw), x = o.push ? o.push(k, s, q[2], q[3]) : 0;
      return [put(ax.at(f), q[1] + (o.dy ? o.dy(f, k, s, q[2], q[3]) : 0), q[0], x), o.col(k, s, q[2], q[3], f), o.gl == null ? 0.5 : o.gl];
    }, true), "cuti");
  }
  /* Platte oben auf dem Rumpf: v läuft quer über den Winkel ±span, der Rand taucht ein */
  function saddle(K, ax, o) {
    const nu = o.nu || 40, nv = o.nv || 60; K.solid(sheet(nu, nv, (u, v) => {
      const c0 = v * 2 - 1, h = PI / 2 - c0 * o.span, f = o.map ? o.map(u, c0) : mix(o.f0, o.f1, u), rim = min(sm(0, 0.07, u), sm(0, 0.07, 1 - u), sm(0, 0.06, 1 - abs(c0))), l = (o.lift || 0.7) * (rim * 1.5 - 0.5), q = cut(o.W(f, u) + l, o.T(f, u) + l, (o.B ? o.B(f, u) : o.T(f, u)) + l, h, o.k, o.pw);
      return [put(ax.at(f), q[1] + (o.dy ? o.dy(u, c0) * rim : 0), q[0]), o.col(u, c0, f), o.gl == null ? 0.55 : o.gl];
    }), "cuti");
  }
  /* Ellipsoid, um die Hochachse gedreht; col(oben −1 bis 1, vorn/hinten, quer) */
  function blob(K, c, r, col, gl, yaw, n) {
    const ca = cos(yaw || 0), sa = sin(yaw || 0), f = typeof col === "function" ? col : () => col; n = n || 16;
    K.solid(sheet(n, n + 6, (u, v) => { const t = u * PI, h = v * TAU, y = cos(t), x = sin(t) * cos(h), z = sin(t) * sin(h), X = x * r[0], Z = z * r[2]; return [[c[0] + ca * X - sa * Z, c[1] + y * r[1], c[2] + sa * X + ca * Z], f(y, x, z), gl == null ? 0.5 : gl]; }, true), "cuti");
  }
  /* flacher oder runder Stab zwischen Punkten: w(t) quer, t(t) dick, col(t, quer, oben) */
  function bar(K, P, o) {
    const C = P.length > 2 ? curve(P, o.m || 10) : [0, 0.25, 0.5, 0.75, 1].map(t => vmix(P[0], P[1], t)), n = C.length - 1, hint = o.up || UP, nu = o.nu || 40;
    const fr = i => { const d = norm(sub(C[min(n, i + 1)], C[max(0, i - 1)])), sd = norm(cross(d, hint)); return [d, sd, norm(cross(sd, d))]; };
    const F = C.map((_, i) => fr(i)), at = t => { const x = clamp(t, 0, 1) * n, i = min(n - 1, floor(x)), g = x - i; return { p: vmix(C[i], C[i + 1], g), d: norm(vmix(F[i][0], F[i + 1][0], g)), s: norm(vmix(F[i][1], F[i + 1][1], g)), u: norm(vmix(F[i][2], F[i + 1][2], g)) }; };
    K.solid(sheet(nu, o.nv || 22, (t, v) => { const q = at(t), h = v * TAU, c = cos(h), s = sin(h), e = min(dome(t, 0.05), dome(1 - t, 0.05)), W = o.w(t) * e, T = (o.t ? o.t(t) : o.w(t)) * e; return [add(add(q.p, q.s, c * W), q.u, s * T), o.col(t, c, s), o.gl == null ? 0.5 : o.gl]; }, true), "cuti");
    return at;
  }
  /* Härchen: at(i) gibt [Ort, Richtung, Länge], Biegung in Richtung bend */
  function hairs(K, n, at, col, w, bend, mat) { const b = K.B(mat || "hackle"), r = K.r; for (let i = 0; i < n; i++) { const [p, d, l] = at(r, i), e = add(add(p, d, l), bend || [0, 0, 0], l * 0.2); b.strand([p, add(p, d, l * 0.5), e], f => (w || 0.09) * (1 - 0.8 * f), typeof col === "function" ? col(r()) : col, 1, r()); } }
  /* Bein: Hüfte, Knie, Schienenende und Fußspitze; Füße stehen auf dem Boden (o.free: Bein frei in der Luft). o.s = Seite, o.n = Nummer */
  function leg(K, o) {
    const { r, own } = K, s = o.s, j = o.n * 2.3 + (s > 0 ? 0 : 1.7), G = o.floor || ground, w = k => s > 0 ? 0 : (o.wob == null ? 1.6 : o.wob) * sin(j + k * 2.1), at = (p, k) => [p[0] + w(k), p[1], s * (p[2] + w(k + 4) * 0.7)];
    const hip = [o.hip[0], o.hip[1], s * o.hip[2]], knee = at(o.knee, 1), ank = at(o.ank, 2), toe = at(o.toe, 3); if (!o.free) { toe[1] = G(toe[0], toe[2]) + o.rs * 0.9; ank[1] = max(G(ank[0], ank[2]) + o.rt, toe[1] + (o.heel || 0)); knee[1] = max(knee[1], G(knee[0], knee[2]) + o.wf * 0.7); }
    own("legs"); const c = o.col;
    /* Hüfte und Schenkelring */
    if (o.cox) bar(K, [[o.cox[0], o.cox[1], s * o.cox[2]], hip], { w: t => mix(o.wf * 0.72, o.wf * 0.5, t), t: t => mix(o.tf * 1.25, o.tf * 0.9, t), nu: 12, nv: 18, col: (t, a, b) => c.cox ? c.cox(t, a, b) : c.f(0.05, a, b) });
    const F = bar(K, [hip, knee], { w: t => o.wf * (o.pf ? o.pf(t) : pow(max(0, sin(PI * (0.10 + 0.80 * pow(t, 0.9)))), 0.55)), t: t => o.tf * pow(max(0, sin(PI * (0.14 + 0.72 * t))), 0.5), nu: 46, nv: 30, col: c.f, up: o.up });
    const mid = add(vmix(knee, ank, 0.5), [0, o.bow == null ? 0.8 : o.bow, 0]), d0 = norm(sub(knee, hip)), tib = [add(knee, d0, -0.4), add(vmix(knee, ank, 0.14), [0, 0.3, 0]), mid, ank], S = bar(K, tib, { w: t => o.rt * (o.pt ? o.pt(t) : 1.12 - 0.26 * t + 0.16 * gauss(t, 0, 0.07)), t: t => (o.tt || o.rt) * (1.1 - 0.26 * t), nu: 34, nv: 16, col: c.t, up: o.up });
    { const k = o.kn || 1; blob(K, knee, [o.rt * 1.18 * k, o.rt * 1.12 * k, o.rt * 1.18 * k], c.knee || c.t(0, 0, 1), 0.85, 0, 10); }
    const dir = norm(sub(toe, ank)), N = o.seg || 1, rs = o.rs; blob(K, ank, [rs * 1.12, rs * 1.08, rs * 1.12], c.s(0, 0, 1), 0.85, 0, 8);
    bar(K, [ank, add(vmix(ank, toe, 0.5), [0, o.heel ? 0.1 : 0.25, 0]), toe], { w: t => { const x = t < 0.36 ? t / 0.18 % 1 : (t - 0.36) / 0.64; return rs * (N > 1 ? 0.86 + 0.2 * pow(x, 2) : 1.05 - 0.16 * t); }, nu: 30, nv: 14, col: c.s });
    own("claw"); const cl = c.c || (f => vmix(lin("#6b3d14"), lin("#1a0f06"), f)), sd = norm(cross(dir, UP)), CL = o.cl || 2.8, CR = o.cr || rs * 0.62;
    for (const a of o.claws === 2 ? [-0.42, 0.42] : [0]) { const e = norm(add(dir, sd, a)), q = add(toe, sd, a * rs * 0.9); K.solid(tube(curve([add(q, e, -0.4), add(add(q, e, CL * 0.42), [0, 0.12 * CL, 0]), add(add(q, e, CL * 0.85), [0, -0.10 * CL, 0]), add(add(q, e, CL), [0, -0.42 * CL, 0])], 7), f => CR * (1 - 0.86 * f) + 0.04, 9, f => cl(f), 1.6), "cuti"); }
    own("legs");
    if (o.hair) { const h = o.hair, q = s > 0 ? 1 : 1, out = F(0.5).s, sg = out[0] > 0 ? 1 : -1;
      hairs(K, h.f || 0, z => { const t = 0.1 + 0.85 * z(), e = F(t), k = o.pf ? o.pf(t) : pow(sin(PI * (0.10 + 0.80 * t)), 0.55); return [add(e.p, e.s, sg * o.wf * k * 0.96 * q), norm(add(add(e.s.map(x => x * sg), e.d, 0.15 + 0.4 * z()), e.u, -0.1 + 0.35 * z())), (h.l || 2) * (0.5 + 0.6 * z())]; }, h.c, h.w);
      hairs(K, h.t || 0, z => { const t = 0.08 + 0.9 * z(), e = S(t), k = o.pt ? o.pt(t) : 1; return [add(e.p, e.s, sg * o.rt * k * 0.9), norm(add(add(e.s.map(x => x * sg), e.d, 0.3 + 0.4 * z()), e.u, 0.4 * (z() - 0.4))), (h.lt || h.l || 2) * (0.5 + 0.6 * z())]; }, h.c, h.w); }
    return { F, S, hip, knee, ank, toe };
  }
  /* geringelter Faden (Schwanz, Fühler): o.r Dicke am Ansatz, o.N Ringe, o.hair(t, Richtung, quer) gibt Härchen */
  function whip(K, P, o) {
    const L = curve(P, o.m || 40), n = L.length - 1; K.solid(tube(L, t => (o.r * pow(1 - t, o.e || 0.6) + 0.07) * (1 + 0.10 * cos(t * o.N * TAU) * (1 - t)), 9, o.col), "cuti");
    return t => { const i = clamp(Math.round(t * n), 0, n), a = L[max(0, i - 2)], b = L[min(n, i + 2)], d = norm(sub(b, a)); return { p: L[i], d, s: norm(cross(d, UP)) }; };
  }
  /* Facettenauge, nass und dunkel, mit hellem Saum */
  const eye = (K, c, r, yaw, dark, ring) => { K.own("eyes"); blob(K, c, r, (y, x, z) => vmix(dark || lin("#0c0907"), lin("#3a2614"), 0.35 * noise(x * 7 + 3, y * 7, z * 7) * sm(-1, 1, y)), 2.6, yaw, 26); if (ring) { const L = []; for (let i = 0; i <= 30; i++) { const h = i / 30 * TAU, a = [cos(h) * r[0] * 1.02, 0, sin(h) * r[2] * 1.02]; L.push([c[0] + cos(yaw) * a[0] - sin(yaw) * a[2], c[1] + ring.y, c[2] + sin(yaw) * a[0] + cos(yaw) * a[2]]); } K.solid(tube(L, () => ring.r, 7, () => ring.c), "cuti"); } };
  const pin = (x, z, r, n) => { /* Fleckenmuster */ return sm(0.5, 0.72, noise(x * r, z * r, n)); };
  /* Haltung ändern (insect-hatch.js): alles bisher Gebaute von der Achse a auf die Achse b umlegen. X = Körperlänge der Achsen, fat(x) = Dicke je Körperstelle. Gibt die Umrechnung für weitere Punkte zurück */
  function rebend(K, a, b, X, fat) {
    const at = p => { const x = p[0], f = fat ? fat(x) : 1; return put(b.at(x / X), (p[1] - a.at(x / X).p[1]) * f, p[2] * f); };
    for (const s of K.solids) { const p = s.geo.p; for (let i = 0; i < p.length; i += 3) { const q = at([p[i], p[i + 1], p[i + 2]]); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; } delete s.geo.n; }
    for (const s of K.done()) for (let i = 0; i < s.p.length; i += 3) { const q = b.at(s.p[i] / X), n = at([s.p[i], s.p[i + 1], s.p[i + 2]]), t = [s.t[i], s.t[i + 1], s.t[i + 2]]; for (let k = 0; k < 3; k++) { s.p[i + k] = n[k]; s.t[i + k] = q.d[k] * t[0] + q.u[k] * t[1] + q.z[k] * t[2]; } }
    return at;
  }
  /* Gliedmaße aus einzelnen Gliedern: P Gelenke, w(i) = [Anfang, Mitte, Ende] halbe Breite, col(i, t, quer, oben); flach = Dicke zu Breite; o.up = Richtung der Plattenfläche */
  function limb(K, P, w, col, o) {
    o = o || {}; const F = [];
    for (let i = 0; i < P.length - 1; i++) { const [a, b, c] = w[i], f = o.flat || 0.62; F.push(bar(K, o.arc ? [P[i], add(vmix(P[i], P[i + 1], 0.5), o.arc, len(sub(P[i + 1], P[i])) * 0.10), P[i + 1]] : [P[i], P[i + 1]], { w: t => t < 0.5 ? mix(a, b, sin(t * PI)) : mix(c, b, sin(t * PI)), t: t => (t < 0.5 ? mix(a, b, sin(t * PI)) : mix(c, b, sin(t * PI))) * f, nu: o.nu || 16, nv: o.nv || 12, up: o.up || [0, 0, 1], col: (t, x, y) => col(i, t, x, y), gl: o.gl })); if (i) { const q = min(a, w[i - 1][2]) * 0.96; blob(K, P[i], [q, q, q * (o.flat || 0.62) * 1.05], (y, x) => col(i, 0.5, x, y), o.gl == null ? 0.7 : o.gl, 0, 8); } }
    return F;
  }
  InsectModel.KIT = { UP, vmix, axis, put, cut, dome, trunk, saddle, blob, bar, hairs, leg, whip, eye, pin, rebend, limb }; /* auch für insect-adults.js */

  /* ========== Schwimmer (Baetidae, Gattung Baetis): schlanker Fisch mit gewölbter Brust, Kopf nach unten, sieben Paar einfache Kiemenblätter ========== */
  function swimmer() {
    const K = kit(11), { r, own, solid } = K, D = lin("#1c170d"), M = lin("#433820"), O = lin("#5e5030"), A = lin("#8c794a"), P = lin("#c6b78f"), rn = (a, b) => a + (b - a) * r(); stone(K);
    const ax = axis([[4, 7.4, 0], [18, 7.4, 0], [32, 7.0, 0], [48, 5.6, 0.2], [66, 4.6, 0.6], [84, 4.6, 0.2], [100, 5.6, -0.6]]), X = x => (x - 4) / 96;
    /* Hinterleib: zehn Ringe */
    const XA = 42, XE = 99.5, sg = k => XA + (XE - XA) * (k - 0.03 * k * (k - 10) / 10) / 10, wA = x => mix(9.0, 3.3, pow(sm(0, 1, (x - XA) / (XE - XA)), 0.95)) + 0.5 * gauss(x, 60, 12), tA = x => mix(6.8, 2.9, sm(42, 100, x)), bA = x => mix(5.4, 2.4, sm(42, 100, x));
    own("body");
    trunk(K, ax, { b: Array.from({ length: 11 }, (_, k) => X(sg(k))), over: 0.006, per: 13, nv: 88, k: 2.05, pw: 0.56, c1: 0.55, W: f => wA(4 + f * 96), T: f => tA(4 + f * 96), B: f => bA(4 + f * 96), prof: s => 0.945 + 0.06 * pow(s, 1.5), col: (k, s, c, sn) => {
      const v = abs(c); if (sn < -0.12) return vmix(P, A, 0.15 + 0.3 * noise(s * 3 + k, c * 5, 1)); const pale = k === 4 || k === 8 || k === 9 ? 0.45 : 0;
      let q = vmix(O, M, 0.55 + 0.4 * noise(k * 3 + s * 2.5, c * 4, 3)); q = vmix(q, A, pale); q = vmix(q, P, 0.55 * gauss(s, 0.45, 0.20) * gauss(v, 0.24, 0.10) + 0.4 * gauss(s, 0.7, 0.2) * gauss(v, 0.62, 0.12)); q = vmix(q, D, 0.75 * gauss(s, 0.30, 0.10) * gauss(v, 0.40, 0.09)); q = vmix(q, D, 0.45 * (1 - sm(0.02, 0.2, s)) * (1 - pale)); q = vmix(q, D, 0.5 * gauss(v, 0, 0.035));
      q = vmix(q, D, 0.55 * sm(0.80, 0.92, s) * (1 - sm(0.93, 0.965, s))); return vmix(q, P, 0.65 * sm(0.94, 0.985, s)); } });
    /* Brust: hoch gewölbt */
    own("thorax"); const wT = x => mix(11.0 * pow(sm(6, 30, x), 0.38), wA(x) * 0.985, sm(34, 47, x)), tT = x => mix(10.2 * pow(sm(6, 27, x), 0.55), tA(x) * 0.985, sm(29, 48, x)), bT = x => mix(mix(5.2, 6.4, sm(10, 28, x)), bA(x) * 0.985, sm(36, 48, x));
    const thc = (x, c, sn) => { if (sn < -0.05) return vmix(P, A, 0.35 + 0.3 * noise(x * 0.3, c * 4, 6)); let q = vmix(O, M, 0.35 + 0.6 * noise(x * 0.32, c * 5, 11)); q = vmix(q, A, 0.55 * pin(x, c * 9, 0.42, 7)); return vmix(q, P, 0.35 * gauss(abs(c), 0.02, 0.035)); };
    trunk(K, ax, { b: [X(12.5), X(48.5)], per: 60, nv: 76, k: 2.1, pw: 0.55, W: f => wT(4 + f * 96), T: f => tT(4 + f * 96), B: f => bT(4 + f * 96), col: (k, s, c, sn, f) => thc(4 + f * 96, c, sn) });
    /* Hüften */
    for (const s of [1, -1]) for (const x of [17.5, 27.5, 37]) blob(K, [x, 3.2, s * 7.4], [4.2, 3.0, 2.5], (y, a, b) => vmix(A, P, 0.4 + 0.5 * noise(a * 3 + x, b * 3, y)), 0.45, 0, 14);
    /* Halsschild: schmaler Sattel mit hellem Rand */
    own("pronotum"); saddle(K, ax, { f0: X(12.2), f1: X(21.6), span: 1.62, W: f => wT(4 + f * 96), T: f => tT(4 + f * 96), k: 2.1, pw: 0.55, lift: 0.65, nv: 80, col: (u, c) => { const v = abs(c); let q = vmix(O, M, 0.3 + 0.6 * noise(u * 5, c * 6, 2)); q = vmix(q, P, 0.55 * gauss(v, 0.30, 0.10) * gauss(u, 0.45, 0.3)); q = vmix(q, D, 0.6 * gauss(v, 0.16, 0.05)); return vmix(q, A, 0.7 * max(sm(0.88, 1, u), sm(0.9, 1, v))); } });
    /* Flügelscheiden: zwei Lappen, die sich über den ersten Ringen treffen */
    own("wings"); const topY = (x, z) => { const q = ax.at(X(x)), t = x < 48 ? tT(x) : tA(x), w = x < 48 ? wT(x) : wA(x); return q.p[1] + t * pow(max(0, 1 - pow(min(1, abs(z) / w), 2.1)), 0.55); };
    for (const s of [1, -1]) { const pt = (t, v) => { const l = mix(25, 57.5, t), ww = 9.6 * pow(max(0, 1 - pow(t, 3.4)), 0.5) * mix(0.72, 1, sm(0, 0.35, t)), z = mix(0.15, 1.6, sm(0.35, 1, t)) + v * ww, x = l - 4.2 * v * v * (1 - 0.5 * t); return [x, max(topY(x, z), ax.at(X(x)).p[1] + 0.5) + 0.85 + 0.5 * sin(t * PI) - 1.3 * (1 - sm(0, 0.14, t)) - 1.0 * pow(v, 5), s * z]; };
      solid(sheet(64, 40, (t, v) => { const vein = pow(0.5 + 0.5 * cos((v * 4.6 + 0.9 * t * v + 0.2 * noise(t * 4, v * 3, 8)) * TAU), 6) * sm(0.15, 0.5, t); let q = vmix(M, D, 0.25 + 0.55 * sm(0.2, 0.95, t) + 0.15 * noise(t * 9, v * 5, 5)); q = vmix(q, A, 0.42 * vein + 0.45 * pin(t * 30, v * 10 + s * 9, 0.4, 3) * (1 - sm(0.2, 0.7, t)) + 0.3 * sm(0.9, 1, v)); return [pt(t, v), q, 0.65]; }), "cuti");
      solid(tube(Array.from({ length: 34 }, (_, i) => pt(i / 33 * 0.985, 1)), f => 0.30 * sqrt(max(0, 1 - pow(f, 6))) + 0.03, 8, f => vmix(M, A, 0.45 * (1 - f))), "cuti"); }
    /* Kopf: zeigt nach unten, Augen seitlich */
    own("head"); const hc = [8.4, 6.6, 0];
    solid(sheet(56, 64, (u, v) => { const t = u * PI, h = v * TAU, y = cos(t), k = y < 0 ? 1 + 0.40 * y : 1, x = sin(t) * cos(h), z = sin(t) * sin(h), yy = y > 0 ? 6.9 * y : 10.0 * y, fr = x < 0 ? 6.6 : 6.0; const p = [hc[0] + x * fr * (y < 0 ? 1 + 0.12 * y : 1) - (y < 0 ? 1.6 * y * y : 0), hc[1] + yy, z * 9.0 * k];
      let q = vmix(O, M, 0.3 + 0.6 * noise(p[1] * 0.4, p[2] * 0.4, 4)); q = vmix(q, A, 0.55 * pin(p[1] * 1.2, p[2], 0.5, 2)); if (x < 0) { q = vmix(q, P, 0.60 * gauss(z, 0, 0.055) * sm(-0.35, 0.1, y) + 0.5 * gauss(y, -0.12, 0.12) * gauss(abs(z), 0.28, 0.16)); q = vmix(q, D, 0.4 * gauss(y, 0.30, 0.10) * gauss(abs(z), 0.40, 0.2)); } q = vmix(q, vmix(A, P, 0.5), sm(-0.45, -0.75, y)); return [p, q, 0.6]; }, true), "cuti");
    /* Oberlippe mit Kerbe, Kiefer, Taster */
    for (const s of [1, -1]) { blob(K, [4.5, -2.3, s * 1.35], [0.95, 1.9, 1.75], (y, x) => vmix(vmix(A, P, 0.35), M, 0.55 * sm(0.2, -0.9, y)), 1, s * 0.35, 14); blob(K, [7.3, -2.0, s * 3.1], [2.2, 2.5, 1.35], (y, x) => vmix(A, M, 0.2 + 0.6 * sm(0, -1, y)), 0.9, s * 0.2, 14); solid(tube(curve([[8.0, -1.4, s * 3.9], [7.6, -3.6, s * 4.8], [6.0, -4.9, s * 4.2]], 8), f => 0.50 - 0.20 * f, 8, () => vmix(P, A, 0.55)), "cuti"); }
    for (const s of [1, -1]) eye(K, [9.6, 8.6, s * 6.9], [3.2, 3.7, 2.55], -s * 0.35, lin("#0d0a07"));
    own("eyes"); for (const [y, z, R] of [[12.0, 3.0, 0.85], [12.0, -3.0, 0.85], [10.6, 0, 0.65]]) blob(K, [hc[0] - 6.6 * sqrt(max(0, 1 - pow((y - hc[1]) / 6.9, 2) - pow(z / 9, 2))) + 0.25, y, z], [0.5, R, R], (a, b) => vmix(lin("#15100a"), lin("#c9a35a"), 0.5 * sm(0.2, -0.6, a)), 2.2, 0, 10);
    /* Fühler: mehr als doppelt so lang wie der Kopf breit */
    own("antennae"); for (const s of [1, -1]) { const q0 = [2.6, 7.6, s * 3.3]; blob(K, q0, [1.25, 1.2, 1.2], vmix(M, A, 0.4), 0.9, 0, 10); whip(K, [q0, [-2.5, 8.6, s * 5.2], [-12, 11.6, s * 10.5], [-23, 12.6, s * 17], [-33, 10.4, s * (s > 0 ? 22 : 25)]], { r: 0.66, N: 44, col: f => vmix(vmix(A, P, 0.5), M, 0.55 * pow(0.5 + 0.5 * cos(f * 44 * TAU), 4)) }); }
    /* Beine: schlank, hell, mit dunklem Band am Schenkel */
    const col = { f: (t, c, u) => { let q = vmix(P, A, 0.25 + 0.4 * noise(t * 8, c * 3, 2)); q = vmix(q, M, 0.92 * gauss(t, 0.55, 0.13) * (0.5 + 0.5 * sm(-0.6, 0.6, u))); return vmix(q, M, 0.6 * sm(0.90, 0.98, t)); }, t: t => vmix(vmix(P, A, 0.3), M, 0.7 * (1 - sm(0.02, 0.10, t)) + 0.35 * gauss(t, 0.45, 0.12)), s: t => vmix(vmix(P, A, 0.3), M, 0.85 * max(sm(0.70, 0.86, t), 1 - sm(0.04, 0.12, t))) };
    const LG = [{ hip: [15, 1.0, 9], knee: [6.5, 4.6, 20], ank: [-3, -4, 26.5], toe: [-10, 0, 28] }, { hip: [27.5, 0.8, 9.6], knee: [26, 5.4, 24.5], ank: [18, -4, 34], toe: [11.5, 0, 37.5] }, { hip: [38.5, 0.8, 9.2], knee: [50, 5.6, 22], ank: [56, -4, 33.5], toe: [60, 0, 40.5] }];
    for (const s of [1, -1]) LG.forEach((q, n) => leg(K, { ...q, s, n, cox: [q.hip[0] - (n < 2 ? 0.5 : 0.8), 2.4, 6.6], wf: 2.3 + 0.2 * n, tf: 1.45, rt: 0.98, rs: 0.80, heel: 0.6, claws: 1, cl: 2.7, col, hair: { f: 34, t: 22, l: 1.7, lt: 1.2, c: k => vmix(A, P, k), w: 0.075 } }));
    /* Kiemen: an den Ringen 1 bis 7 je ein einfaches ovales Blatt */
    for (const s of [1, -1]) for (let k = 0; k < 7; k++) { own("gills"); const x0 = mix(sg(k), sg(k + 1), 0.80), q0 = put(ax.at(X(x0)), 0.6, s * wA(x0) * 0.93), S = [0.66, 0.90, 1, 1.04, 1.0, 0.90, 0.72][k], Lg = 10.6 * S, Wg = 3.5 * S, yaw = 0.52 + 0.07 * k + 0.05 * sin(k * 4 + s), f0 = norm([sin(yaw), 0.36 + 0.06 * sin(k * 3 + s), s * cos(yaw)]), sd = norm(cross(f0, UP)), u0 = norm(cross(sd, f0));
      const at = (t, v) => add(add(add(q0, f0, t * Lg), sd, v * Wg * pow(max(0, sin(PI * clamp(0.03 + 0.965 * pow(t, 0.80), 0, 1))), 0.6)), u0, 0.9 * sin(t * PI) - 1.3 * t * t - 0.3 * v * v + 0.10 * sin(t * 6 + v * 2 + k)), gG = lin("#a99b72"), gD = lin("#3a2f1b");
      solid(sheet(40, 18, (t, v0) => { const v = v0 * 2 - 1, a = abs(v), br = pow(0.5 + 0.5 * cos((t * 7.5 - a * 1.7 + (v > 0 ? 0.35 : 0)) * TAU), 10) * (1 - sm(0.55, 0.95, a)) * sm(0.05, 0.2, t) * (1 - sm(0.72, 0.92, t)), md = gauss(v + 0.10 * sin(t * 3), 0, 0.075) * (1 - sm(0.72, 0.95, t)), rim = sm(0.90, 1, a) + sm(0.95, 1, t); let q = vmix(gG, P, 0.35 * noise(t * 5 + k, v * 3, s)); q = vmix(q, gD, clamp(0.85 * md + 0.62 * br + 0.5 * rim, 0, 0.9)); return [at(t, v), q, clamp(0.34 + 0.5 * (md + br) + 0.4 * rim + 0.2 * (1 - sm(0, 0.2, t)), 0, 1)]; }), "memb");
      solid(tube(Array.from({ length: 16 }, (_, i) => add(at(i / 15 * 0.8, -0.10 * sin(i / 15 * 2.4)), u0, 0.04)), t => 0.20 * (1 - t) + 0.04, 6, () => vmix(gD, A, 0.2)), "cuti"); }
    /* Schwanzfäden: der mittlere kürzer; die äußeren innen, der mittlere beidseits mit dichtem Haarsaum, zusammen ein Paddel */
    own("tails"); const e = ax.at(0.985);
    for (const s of [0, 1, -1]) { const N = 64, len0 = s ? 1 : 0.72, L = s ? [put(e, 0.3, s * 1.6), put(e, 0.9, s * 3.4, 10), put(e, 2.0, s * 8.0, 26), put(e, 4.6, s * 14, 43), put(e, 8.6, s * (s > 0 ? 18.5 : 21), 58)] : [put(e, 0.7, 0), put(e, 1.4, 0.2, 10), put(e, 2.8, 0.6, 24), put(e, 4.6, 0.4, 38)], w = whip(K, L, { r: 0.98 * (s ? 1 : 0.92), N, col: t => { const g = 0.5 + 0.5 * cos(t * N * TAU); return vmix(vmix(A, P, 0.35 + 0.3 * t), M, 0.5 * pow(g, 5) * (1 - 0.5 * t)); } });
      for (const m of s ? [-s] : [1, -1]) hairs(K, s ? 360 : 240, (z, i) => { const n = s ? 360 : 240, t = 0.02 + 0.93 * (i + z()) / n, q = w(t), o = q.s[2] * m > 0 ? 1 : -1; return [q.p, norm(add(add(q.d, q.s, o * (1.05 + 0.4 * z())), UP, 0.16 * (z() - 0.5))), (s ? 8.6 : 7.4) * pow(1 - t, 0.30) * (0.8 + 0.3 * z()) * len0 * sm(-0.05, 0.12, t)]; }, k => vmix(lin("#7d6c45"), P, 0.2 + 0.6 * k), 0.075); }
    return { K };
  }
  InsectModel.enlist("swimmer", { make: swimmer, box: [-24, -14, 146, 30], home: [-0.62, 0.42], lim: [-0.02, 1.45], scene: "creek", deep: 50,
    marks: { head: [3, 3, 3, -1.0, 0.25, 3.2], antennae: [-14, 11.8, 12, -0.5, 0.55, 1.9], thorax: [30, 16, 3, -0.15, 0.20, 2.3], wings: [47, 13.5, 4, -0.1, 0.85, 2.9], gills: [69, 6.5, 13, 0.05, 0.75, 2.6], legs: [26, 5, 24, -0.35, 0.55, 2.0], tails: [132, 8.8, 3, 0.15, 0.75, 1.9] } });

  /* ========== Kriecher (Ephemerellidae, Serratella ignita): gedrungen, stachelige Rückenreihen, Kiemen auf dem Rücken erst ab Ring 3, geringelte Beine und Schwänze ========== */
  function crawler() {
    const K = kit(23), { r, own, solid } = K, D = lin("#17100a"), M = lin("#38261a"), O = lin("#523a26"), A = lin("#83643f"), P = lin("#b89f74"); stone(K);
    const ax = axis([[4, 1.6, 0], [18, 2.4, 0], [34, 2.2, 0], [50, 0.8, -0.3], [68, 0.0, -0.8], [86, 0.8, 0], [100, 3.0, 1.6]]), X = x => (x - 4) / 96;
    const XA = 50, XE = 99.5, sg = k => XA + (XE - XA) * (k - 0.02 * k * (k - 10) / 10) / 10, wA = x => mix(11.8, 4.2, pow(sm(0, 1, (x - XA + 4) / (XE - XA + 4)), 1.5)) + 1.0 * gauss(x, 66, 9), tA = x => mix(6.0, 3.0, sm(50, 100, x)), bA = x => mix(4.0, 2.2, sm(50, 100, x));
    own("body");
    trunk(K, ax, { b: Array.from({ length: 11 }, (_, k) => X(sg(k))), over: 0.004, per: 14, nv: 96, k: 2.0, pw: 0.72, c1: 0.55, W: f => wA(4 + f * 96), T: f => tA(4 + f * 96), B: f => bA(4 + f * 96), prof: s => 0.955 + 0.05 * pow(s, 1.5),
      push: (k, s, c) => k > 0 && k < 9 ? 2.4 * sm(0.86, 1, abs(c)) * pow(s, 5) : 0, col: (k, s, c, sn) => {
        const v = abs(c); if (sn < -0.12) return vmix(P, A, 0.35 + 0.35 * noise(s * 3 + k, c * 5, 1));
        let q = vmix(O, M, 0.5 + 0.5 * noise(k * 3 + s * 3, c * 5, 3)); q = vmix(q, D, 0.55 * gauss(v, 0.42, 0.16) * (0.4 + 0.6 * noise(k, s * 3, 9))); q = vmix(q, A, 0.65 * gauss(v, 0.10, 0.05) * sm(0.1, 0.5, s) + 0.55 * sm(0.72, 0.95, v) * noise(k * 2 + s * 4, v * 9, 5)); q = vmix(q, P, 0.40 * gauss(v, 0, 0.035)); if (k === 9 || k === 4) q = vmix(q, A, 0.35);
        q = vmix(q, D, 0.55 * sm(0.72, 0.90, s) * (1 - sm(0.93, 0.965, s))); return vmix(q, vmix(A, P, 0.4), 0.6 * sm(0.94, 0.985, s)); } });
    /* zwei Reihen spitzer Höcker auf dem Rücken */
    own("spines"); for (const s of [1, -1]) for (let k = 1; k < 9; k++) { const x = mix(sg(k), sg(k + 1), 0.72), q = ax.at(X(x)), z = s * wA(x) * 0.21, y = tA(x) * 0.96, l = 2.1 + 0.9 * sin(k / 9 * PI); solid(tube(curve([put(q, y - 0.7, z), put(q, y + l * 0.42, z, l * 0.45), put(q, y + l * 0.80, z * 1.04, l * 1.25)], 7), f => 0.95 * pow(1 - f, 0.7) + 0.05, 9, f => vmix(vmix(A, M, 0.3), D, 0.8 * sm(0.2, 0.8, f)), 1), "cuti"); }
    /* Brust */
    own("thorax"); const wT = x => mix(14.0 * pow(sm(0, 34, x), 0.32), wA(x) * 0.985, sm(42, 55, x)), tT = x => mix(8.2 * pow(sm(5, 30, x), 0.5), tA(x) * 0.985, sm(38, 56, x)), bT = x => 4.4;
    trunk(K, ax, { b: [X(13), X(56)], per: 64, nv: 80, k: 2.05, pw: 0.66, W: f => wT(4 + f * 96), T: f => tT(4 + f * 96), B: f => bT(4 + f * 96), col: (k, s, c, sn, f) => { const x = 4 + f * 96; if (sn < -0.05) return vmix(P, A, 0.5); let q = vmix(O, M, 0.35 + 0.6 * noise(x * 0.3, c * 5, 11)); q = vmix(q, A, 0.60 * pin(x, c * 11, 0.45, 7)); return vmix(q, P, 0.40 * gauss(abs(c), 0, 0.03)); } });
    for (const s of [1, -1]) for (const [x, z] of [[19, 9.6], [30, 10.8], [41, 10.4]]) blob(K, [x, -0.6, s * z], [4.4, 3.0, 2.9], (y, a, b) => vmix(O, A, 0.4 + 0.5 * noise(a * 3 + x, b * 3, y)), 0.45, 0, 14);
    own("pronotum"); saddle(K, ax, { f0: X(13.2), f1: X(24.4), span: 1.50, W: (f, u) => mix(11.4, 13.0, u), T: f => tT(4 + f * 96), k: 2.05, pw: 0.66, lift: 0.6, nv: 84, dy: (u, c) => 0.5 * sin(u * PI) * gauss(abs(c), 0.36, 0.14), col: (u, c) => { const v = abs(c); let q = vmix(O, M, 0.3 + 0.6 * noise(u * 5, c * 7, 2)); q = vmix(q, D, 0.55 * gauss(v, 0.34, 0.10) * gauss(u, 0.5, 0.25)); q = vmix(q, P, 0.45 * gauss(v, 0, 0.03) + 0.45 * gauss(v, 0.62, 0.10) * noise(u * 6, c * 4, 8)); return vmix(q, A, 0.6 * max(sm(0.9, 1, u), sm(0.88, 1, v))); } });
    own("wings"); const topY = (x, z) => { const q = ax.at(X(x)), t = x < 55 ? tT(x) : tA(x), w = x < 55 ? wT(x) : wA(x); return q.p[1] + t * pow(max(0, 1 - pow(min(1, abs(z) / w), 2.05)), 0.66); };
    for (const s of [1, -1]) { const pt = (t, v) => { const l = mix(29, 62, t), ww = 11.6 * pow(max(0, 1 - pow(t, 3.8)), 0.5) * mix(0.70, 1, sm(0, 0.35, t)), z = mix(0.15, 1.4, sm(0.4, 1, t)) + v * ww, x = l - 4.4 * v * v * (1 - 0.5 * t); return [x, max(topY(x, z), ax.at(X(x)).p[1] + 0.4) + 0.85 + 0.6 * sin(t * PI) - 1.3 * (1 - sm(0, 0.14, t)) - 0.9 * pow(v, 5), s * z]; };
      solid(sheet(64, 40, (t, v) => { const vein = pow(0.5 + 0.5 * cos((v * 5 + 0.9 * t * v + 0.25 * noise(t * 4, v * 3, 8)) * TAU), 6) * sm(0.15, 0.5, t); let q = vmix(M, D, 0.10 + 0.60 * sm(0.2, 0.95, t) + 0.25 * noise(t * 9, v * 5, 5)); q = vmix(q, A, 0.36 * vein + 0.60 * pin(t * 30, v * 10 + s * 9, 0.42, 3) * (1 - sm(0.3, 0.9, t)) + 0.35 * sm(0.9, 1, v)); return [pt(t, v), q, 0.6]; }), "cuti");
      solid(tube(Array.from({ length: 34 }, (_, i) => pt(i / 33 * 0.985, 1)), f => 0.32 * sqrt(max(0, 1 - pow(f, 6))) + 0.03, 8, f => vmix(M, A, 0.5 * (1 - f))), "cuti"); }
    /* Kopf */
    own("head"); const hc = [9.2, 2.2, 0];
    solid(sheet(56, 64, (u, v) => { const t = u * PI, h = v * TAU, y = cos(t), k = y < 0 ? 1 + 0.34 * y : 1, x = sin(t) * cos(h), z = sin(t) * sin(h), p = [hc[0] + x * (x < 0 ? 7.4 : 6.0) * (y < 0 ? 1 + 0.15 * y : 1) - (y < 0 ? 1.8 * y * y : 0), hc[1] + (y > 0 ? 6.6 : 6.8) * y, z * 10.0 * k];
      let q = vmix(O, M, 0.25 + 0.6 * noise(p[1] * 0.4, p[2] * 0.4, 4)); q = vmix(q, A, 0.6 * pin(p[1] * 1.2, p[2], 0.5, 2)); q = vmix(q, D, 0.45 * gauss(y, 0.62, 0.12) * gauss(abs(z), 0.25, 0.15)); if (x < 0) q = vmix(q, P, 0.40 * gauss(z, 0, 0.05) + 0.45 * gauss(y, 0.12, 0.10) * gauss(abs(z), 0.34, 0.14)); q = vmix(q, vmix(A, P, 0.45), sm(-0.45, -0.8, y)); return [p, q, 0.55]; }, true), "cuti");
    for (const s of [1, -1]) { blob(K, [3.4, -3.3, s * 1.5], [1.0, 1.7, 1.9], (y) => vmix(A, M, 0.2 + 0.5 * sm(0.2, -0.9, y)), 1, s * 0.35, 14); blob(K, [6.6, -3.2, s * 3.5], [2.4, 2.2, 1.6], (y) => vmix(A, M, 0.2 + 0.6 * sm(0, -1, y)), 0.9, s * 0.2, 14);
      eye(K, [11.4, 4.6, s * 7.9], [3.1, 3.5, 2.5], -s * 0.30, lin("#0d0906")); }
    own("eyes"); for (const [x, y, z, R] of [[4.6, 7.0, 3.1, 0.8], [4.6, 7.0, -3.1, 0.8], [2.9, 5.2, 0, 0.6]]) blob(K, [x, y, z], [0.7, R, R], a => vmix(lin("#15100a"), lin("#c9a35a"), 0.5 * sm(0.2, -0.6, a)), 2.2, 0, 10);
    own("antennae"); for (const s of [1, -1]) { const q0 = [3.0, 3.4, s * 4.4]; blob(K, q0, [1.25, 1.2, 1.2], vmix(M, A, 0.5), 0.9, 0, 10); whip(K, [q0, [-2, 4.4, s * 6.8], [-10, 6.4, s * 12], [-19, 5.6, s * 17.5], [-25, 3.4, s * 21]], { r: 0.62, N: 34, col: f => vmix(vmix(A, P, 0.65), M, 0.5 * pow(0.5 + 0.5 * cos(f * 34 * TAU), 4)) }); }
    /* Beine: kräftig, gelbbraun und dunkel geringelt */
    const pale = vmix(A, P, 0.55), dk = vmix(M, D, 0.4), col = { f: (t, c, u) => { let q = vmix(pale, O, 0.2 + 0.5 * noise(t * 8, c * 3, 2)); q = vmix(q, dk, 0.80 * max(gauss(t, 0.36, 0.09), gauss(t, 0.74, 0.09)) * (0.55 + 0.45 * sm(-0.6, 0.6, u))); return vmix(q, P, 0.5 * pin(t * 20, c * 4, 0.6, 12) * (1 - sm(0.8, 0.95, t))); }, t: t => vmix(vmix(pale, P, 0.2), dk, 0.88 * max(1 - sm(0.02, 0.12, t), sm(0.40, 0.48, t) * (1 - sm(0.62, 0.70, t)))), s: t => vmix(vmix(pale, P, 0.2), dk, 0.88 * max(sm(0.68, 0.84, t), 1 - sm(0.06, 0.16, t))) };
    const LG = [{ hip: [16.5, -1.8, 12], knee: [9, 2.4, 25.5], ank: [-4, -4, 29], toe: [-11.5, 0, 28.5] }, { hip: [29.5, -1.8, 13.6], knee: [27, 3.2, 31], ank: [17.5, -4, 41], toe: [11, 0, 44] }, { hip: [42, -1.8, 13], knee: [57, 3.4, 27.5], ank: [62, -4, 41.5], toe: [64.5, 0, 49.5] }];
    for (const s of [1, -1]) LG.forEach((q, n) => leg(K, { ...q, s, n, cox: [q.hip[0] - 0.6, -0.6, 9.4], wf: 3.5 + 0.35 * n, tf: 1.9, rt: 1.3, rs: 0.98, heel: 0.5, claws: 1, cl: 2.9, col, hair: { f: 46, t: 30, l: 1.5, lt: 1.3, c: k => vmix(A, P, k), w: 0.08 } }));
    /* Kiemen: Platten auf dem Rücken an den Ringen 3 bis 7, jede deckt die nächste halb zu, die letzte liegt fast versteckt */
    for (const s of [1, -1]) for (let k = 2; k < 7; k++) { own("gills"); const j = k - 2, x0 = mix(sg(k), sg(k + 1), 0.62), S = [1, 1.02, 0.98, 0.88, 0.56][j], q0 = put(ax.at(X(x0)), tA(x0) * 0.84, s * wA(x0) * 0.42), Lg = 8.2 * S, Wg = 4.3 * S, yaw = 0.95 + 0.05 * j, f0 = norm([sin(yaw), 0.10 - 0.02 * j, s * cos(yaw)]), sd0 = norm(cross(f0, UP)), sd = sd0.map(a => a * -s), u0 = norm([0, 1, s * 0.30]);
      const at = (t, v) => { const w = Wg * pow(max(0, sin(PI * clamp(0.05 + 0.93 * pow(t, 0.85), 0, 1))), 0.55); return add(add(add(q0, f0, t * Lg), sd, v * w), u0, 0.9 + 0.9 * sin(t * PI) - 1.6 * t * t - 0.5 * v * v + (6 - k) * 0.10); }, gG = lin("#7b6248"), gD = lin("#2a1b10");
      solid(sheet(36, 24, (t, v0) => { const v = v0 * 2 - 1, a = abs(v), br = pow(0.5 + 0.5 * cos((t * 4.2 - a * 1.5) * TAU), 6) * (1 - sm(0.6, 0.95, a)), rim = max(sm(0.86, 1, a), sm(0.93, 1, t)); let q = vmix(gG, gD, clamp(0.30 + 0.5 * noise(t * 5 + k, v * 3, s) + 0.35 * br - 0.35 * sm(0.5, 1, t), 0, 1)); q = vmix(q, P, 0.55 * rim); return [at(t, v), q, 0.8]; }), "cuti");
      /* Büschel aus kleinen Läppchen darunter */
      hairs(K, 22, z => { const t = 0.3 + 0.7 * z(), v = z() * 2 - 1; return [add(at(t, v * 0.9), u0, -0.6), norm(add(add(f0, sd, v * 0.8), u0, -0.1)), 1.6 + z() * 1.2]; }, k => vmix(lin("#8b7f74"), lin("#5d4a48"), k), 0.20, null, "mara"); }
    /* Schwanzfäden: drei gleich lange, dunkel geringelt, an jedem Glied ein Kranz Borsten */
    own("tails"); const e = ax.at(0.985);
    for (const s of [0, 1, -1]) { const N = 40, L = s ? [put(e, 0.3, s * 2.0), put(e, 0.8, s * 4.8, 9), put(e, 1.8, s * 11, 23), put(e, 4.0, s * 18.5, 37), put(e, 7.4, s * (s > 0 ? 25 : 28), 50)] : [put(e, 0.8, 0), put(e, 1.4, 0, 10), put(e, 2.8, 0.8, 25), put(e, 5.4, 0.6, 40), put(e, 9.6, -1.4, 54)], w = whip(K, L, { r: 1.12, N, col: t => { const g = 0.5 + 0.5 * cos(t * N * TAU), i = floor(t * N + 0.5) % 5; return vmix(vmix(A, P, 0.4 + 0.3 * t), dk, clamp(0.5 * pow(g, 5) + (i === 0 || i === 1 ? 0.72 : 0) * (1 - 0.3 * t), 0, 0.9)); } });
      hairs(K, 40 * 9, (z, i) => { const t = (floor(i / 9) + 0.5) / 40, q = w(t), a = (i % 9) / 9 * TAU + z(), o = norm(cross(q.d, [cos(a), sin(a), 0.3])); return [q.p, norm(add(o, q.d, 0.9)), (2.6 + z()) * (1 - 0.55 * t)]; }, k => vmix(A, P, k), 0.075); }
    return { K };
  }
  InsectModel.enlist("crawler", { make: crawler, box: [-20, -16, 146, 26], home: [-0.52, 0.62], lim: [0.02, 1.45], scene: "creek", deep: 54,
    marks: { head: [5, 3, 4, -0.95, 0.45, 3.0], pronotum: [22, 9.5, 5, -0.2, 0.85, 2.9], gills: [73, 7, 7, 0.05, 1.0, 3.0], spines: [64, 8, 2.4, 0.30, 0.42, 3.4], legs: [27, 3.5, 29, -0.2, 0.75, 2.0], claw: [64.5, -10, 49.5, 0.9, 0.5, 6], tails: [128, 6.5, 8, 0.1, 0.75, 1.8] } });

  /* Sandgrund für die Grabenden: flache Mulde mit Körnern und kleinen Kieseln */
  const sandY = (x, z) => -7.4 + 1.5 * (noise(x * 0.045 + 3, z * 0.05 + 9, 2) - 0.5) + 0.8 * (noise(x * 0.16, z * 0.16, 5) - 0.5) + 2.6 * sm(9, 19, abs(z - 1)) * (0.6 + 0.4 * noise(x * 0.06, 4, z > 0 ? 1 : 7)) * sm(-16, 4, x) * (1 - 0.6 * sm(90, 130, x)) - 34 * pow(sm(62, 190, Math.hypot((x - 50) * 0.92, z * 1.08)), 1.6);
  function sand(K, mud) { /* mud = dunkler Schlamm statt Sand */
    K.own("stone"); const R0 = 176, r = K.r;
    K.solid(sheet(170, 190, (u, v) => { const q = pow(u, 0.72), a = v * TAU, x = 50 + q * R0 * cos(a), z = q * R0 * 0.80 * sin(a), y = sandY(x, z), n = noise(x * 1.7, z * 1.7, 3), c = mud ? vmix(vmix(lin("#2e281b"), lin("#5a4d33"), 0.1 + 0.8 * noise(x * 0.06, z * 0.06, 8)), lin("#3f4a26"), 0.5 * sm(0.5, 0.75, noise(x * 0.035 + 7, z * 0.035, 3))) : vmix(lin("#6a5a41"), lin("#94815c"), 0.2 + 0.6 * noise(x * 0.07, z * 0.07, 8)); return [[x, y + 0.35 * (n - 0.5), z], c, 0.3]; }, true), "stone");
    pebbles(K, Array.from({ length: mud ? 46 : 170 }, (_, i) => { const a = r() * TAU, q = 0.08 + 0.72 * sqrt(r()), x = 50 + q * R0 * cos(a), z = q * R0 * 0.80 * sin(a), R = i < (mud ? 3 : 16) ? 3.5 + 5 * r() : 0.8 + 2.0 * r() * r(); return abs(z) < 13 + R && x > -16 && x < 124 ? null : { p: [x, sandY(x, z) + R * 0.22, z], r: R, n: UP }; }).filter(Boolean));
  }
  /* viele kleine Steine als eine Fläche: p Ort, r Größe, n Normale (flache Seite nach außen) */
  const STONES = ["#6f6656", "#8f8468", "#4b463c", "#a3967a", "#5d5145", "#7a6a4c", "#38342e", "#8a7f74", "#b7a98a", "#6a4f3a"].map(lin);
  function pebbles(K, L, o) {
    o = o || {}; const r = K.r, nu = o.nu || 9, nv = o.nv || 12, G = { p: [], u: [], c: [], i: [] };
    L.forEach((q, m) => { const n = norm(q.n), a = norm(cross(n, abs(n[1]) < 0.8 ? UP : [1, 0, 0])), b = norm(cross(n, a)), h = r() * TAU, e1 = add(a.map(x => x * cos(h)), b, sin(h)), e2 = add(a.map(x => x * -sin(h)), b, cos(h)), rx = q.r * (0.85 + 0.5 * r()), ry = q.r * (0.65 + 0.35 * r()), rz = q.r * (o.flat || 0.62) * (0.8 + 0.4 * r()), c0 = vmix(STONES[floor(r() * STONES.length)], STONES[floor(r() * STONES.length)], r() * 0.6), sd = m * 7.3;
      const g = sheet(nu, nv, (u, v) => { const t = u * PI, w = v * TAU, x = sin(t) * cos(w), y = sin(t) * sin(w), z = cos(t), k = 1 + 0.42 * (noise(x * 1.5 + sd, y * 1.5, z * 1.5 + sd) - 0.5) - 0.10 * max(abs(x), abs(y), abs(z)); return [add(add(add(q.p, e1, x * rx * k), e2, y * ry * k), n, z * rz * k), vmix(c0, vmix(c0, lin("#1c1a16"), 0.7), 0.35 * noise(x * 3 + sd, y * 3, z * 3) + (z < -0.2 ? 0.3 : 0)), 0.1]; });
      const base = G.p.length / 3; for (const x of g.p) G.p.push(x); for (const x of g.u) G.u.push(x); for (const x of g.c) G.c.push(x); for (const x of g.i) G.i.push(x + base); });
    K.solid(G, "stone");
  }

  /* ========== Grabende (Ephemeridae, Ephemera danica): runder Körper, Stoßzähne, Schaufelbeine, gefiederte Kiemen über dem Rücken ========== */
  function burrower(o) { /* o.bare = ohne Sandboden, für die Haut beim Schlupf */
    const K = kit(31), { r, own, solid } = K, D = lin("#24170d"), M = lin("#5a4128"), O = lin("#80663f"), A = lin("#a58c62"), P = lin("#cbbd98"), floorY = sandY; if (!o || !o.bare) sand(K);
    const ax = axis([[6, 0.6, 0], [22, 0.8, 0], [40, 0.4, 0.3], [58, -0.6, 0.2], [78, -1.6, -0.6], [100, -1.4, -0.2]]), X = x => (x - 6) / 94, x_ = f => 6 + f * 94;
    const XA = 48, XE = 99.6, SB = [0, 0.065, 0.145, 0.230, 0.315, 0.400, 0.485, 0.580, 0.715, 0.860, 1], sg = k => XA + (XE - XA) * SB[k], wA = x => mix(7.0, 3.2, pow(sm(66, 101, x), 1.2)) + 0.3 * gauss(x, 62, 10), tA = x => mix(5.9, 2.9, sm(60, 100, x)), bA = x => mix(5.2, 2.6, sm(60, 100, x));
    own("body");
    trunk(K, ax, { b: Array.from({ length: 11 }, (_, k) => X(sg(k))), over: 0.004, per: 13, nv: 84, k: 2, c1: 0.5, W: f => wA(x_(f)), T: f => tA(x_(f)), B: f => bA(x_(f)), prof: s => 0.95 + 0.055 * pow(s, 1.5), col: (k, s, c, sn) => {
      const v = abs(c); if (sn < -0.15) return vmix(P, A, 0.15 + 0.3 * noise(s * 3 + k, c * 5, 1)); let q = vmix(A, P, 0.35 + 0.4 * noise(k * 3 + s * 2.5, c * 4, 3));
      const w = 0.45 + 0.55 * sm(3, 7, k); q = vmix(q, M, 0.92 * w * gauss(v, 0.36 - 0.12 * s, 0.11) * sm(0.05, 0.2, s) * (1 - sm(0.82, 0.92, s))); q = vmix(q, D, 0.65 * w * gauss(v, 0.36 - 0.12 * s, 0.06) * gauss(s, 0.5, 0.25)); q = vmix(q, M, 0.70 * w * gauss(v, 0.74, 0.10) * gauss(s, 0.55, 0.25)); if (k === 9) q = vmix(q, O, 0.4);
      q = vmix(q, O, 0.6 * sm(0.80, 0.92, s) * (1 - sm(0.93, 0.965, s))); return vmix(q, P, 0.6 * sm(0.94, 0.985, s)); } });
    own("thorax"); const wT = x => mix(7.9 * pow(sm(8, 34, x), 0.22), wA(x) * 0.985, sm(42, 52, x)), tT = x => mix(6.9 * pow(sm(6, 32, x), 0.25), tA(x) * 0.985, sm(40, 53, x)), bT = x => 5.6;
    trunk(K, ax, { b: [X(17.4), X(53)], per: 56, nv: 74, k: 2.1, pw: 0.5, W: f => wT(x_(f)), T: f => tT(x_(f)), B: f => bT(x_(f)), col: (k, s, c, sn, f) => { const x = x_(f); if (sn < -0.05) return vmix(P, A, 0.25 + 0.3 * noise(x * 0.4, c * 4, 1)); let q = vmix(A, O, 0.2 + 0.7 * noise(x * 0.3, c * 5, 11)); q = vmix(q, M, 0.55 * gauss(abs(c), 0.42, 0.10) + 0.35 * pin(x, c * 9, 0.4, 7)); return vmix(q, P, 0.45 * gauss(abs(c), 0, 0.04)); } });
    for (const s of [1, -1]) for (const [x, z] of [[22, 5.0], [33, 5.6], [44, 5.6]]) blob(K, [x, -2.6, s * z], [4.4, 3.2, 2.9], (y, a, b) => vmix(A, P, 0.5 + 0.4 * noise(a * 3 + x, b * 3, y)), 0.45, 0, 14);
    own("pronotum"); saddle(K, ax, { f0: X(17.6), f1: X(29), span: 1.66, W: (f, u) => 7.5 + 0.2 * sin(u * PI), T: f => tT(x_(f)), k: 2.2, pw: 0.5, lift: 0.55, nv: 76, col: (u, c) => { const v = abs(c); let q = vmix(A, O, 0.15 + 0.6 * noise(u * 5, c * 6, 2)); q = vmix(q, M, 0.75 * gauss(v, 0.40, 0.09) * sm(0.05, 0.2, u) * (1 - sm(0.8, 0.95, u))); q = vmix(q, P, 0.4 * gauss(v, 0, 0.05)); return vmix(q, M, 0.45 * max(sm(0.93, 1, u), 1 - sm(0, 0.06, u))); } });
    own("wings"); const topY = (x, z) => { const q = ax.at(X(x)), t = x < 52 ? tT(x) : tA(x), w = x < 52 ? wT(x) : wA(x); return q.p[1] + t * pow(max(0, 1 - pow(min(1, abs(z) / w), 2.1)), 0.5); };
    for (const s of [1, -1]) { const pt = (t, v) => { const l = mix(33, 60, t), ww = 6.6 * pow(max(0, 1 - pow(t, 3.2)), 0.5) * mix(0.75, 1, sm(0, 0.35, t)), z = mix(0.3, 1.5, sm(0.3, 1, t)) + v * ww, x = l - 3.4 * v * v * (1 - 0.5 * t); return [x, max(topY(x, z), ax.at(X(x)).p[1] + 0.4) + 0.75 + 0.45 * sin(t * PI) - 1.2 * (1 - sm(0, 0.14, t)) - 0.7 * pow(v, 5), s * z]; };
      solid(sheet(60, 34, (t, v) => { const vein = pow(0.5 + 0.5 * cos((v * 4 + 0.9 * t * v + 0.2 * noise(t * 4, v * 3, 8)) * TAU), 6) * sm(0.15, 0.5, t); let q = vmix(O, M, 0.45 + 0.50 * sm(0.1, 0.6, t) + 0.2 * noise(t * 9, v * 5, 5)); q = vmix(q, D, 0.70 * sm(0.35, 1, t)); q = vmix(q, A, 0.4 * vein + 0.35 * sm(0.9, 1, v)); return [pt(t, v), q, 0.6]; }), "cuti");
      solid(tube(Array.from({ length: 30 }, (_, i) => pt(i / 29 * 0.985, 1)), f => 0.26 * sqrt(max(0, 1 - pow(f, 6))) + 0.03, 8, f => vmix(M, A, 0.5 * (1 - f))), "cuti"); }
    /* Kopf nach vorn gestreckt, vorn ein Fortsatz mit zwei Spitzen */
    own("head"); const hw = x => x < 8 ? mix(3.0, 5.6, sm(3.5, 8, x)) : 5.6 + 1.0 * gauss(x, 14, 4);
    solid(sheet(60, 60, (u, v) => { const x = mix(3.6, 18.4, u), sh = min(dome(u, 0.10), dome(1 - u, 0.12)), h = v * TAU, q = cut(hw(x) * sh, mix(3.2, 6.0, sm(3, 13, x)) * sh, mix(2.4, 4.6, sm(3, 10, x)) * sh, h, 2.2, 0.55), c = q[2]; let k = vmix(A, O, 0.2 + 0.6 * noise(x * 0.4, c * 4, 4)); if (q[3] > 0) { k = vmix(k, M, 0.70 * gauss(abs(c), 0.34, 0.12) * gauss(x, 12.5, 3) + 0.4 * gauss(x, 7, 1.2)); k = vmix(k, P, 0.4 * gauss(c, 0, 0.06)); } else k = vmix(P, A, 0.4); return [[x, 1.4 + q[1], q[0]], k, 0.55]; }, true), "cuti");
    for (const s of [1, -1]) solid(tube(curve([[5.6, 3.2, s * 1.7], [3.6, 3.7, s * 2.1], [1.8, 4.3, s * 2.3]], 6), f => 1.05 * (1 - 0.8 * f), 9, f => vmix(A, M, 0.7 * f)), "cuti");
    /* Stoßzähne: die Oberkiefer ragen vor den Kopf */
    own("tusks"); for (const s of [1, -1]) { blob(K, [7.4, -0.9, s * 2.7], [3.0, 1.9, 1.7], vmix(A, O, 0.5), 0.9, 0, 14); solid(tube(curve([[7.0, -1.0, s * 2.6], [2.8, -1.2, s * 3.3], [-1.8, -0.7, s * 3.9], [-6.2, 1.2, s * 4.7]], 14), f => 1.15 * pow(1 - f, 0.55) + 0.05, 12, f => vmix(vmix(O, lin("#7a3214"), sm(0.05, 0.4, f)), lin("#22080a"), sm(0.45, 0.95, f)), 1.9), "cuti"); hairs(K, 26, z => { const t = z(); return [[mix(6.4, -2.6, t), -0.8 + 0.4 * z(), s * mix(2.9, 4.3, t)], norm([-0.5 - z(), 0.2 * (z() - 0.5), s * (0.8 + z())]), 1.3 + 1.2 * z()]; }, k => vmix(A, P, k), 0.07); }
    for (const s of [1, -1]) eye(K, [13.4, 4.0, s * 5.3], [2.7, 2.6, 2.1], -s * 0.2, lin("#0b0908"));
    own("eyes"); for (const [x, y, z, R] of [[9.9, 6.9, 2.0, 0.75], [9.9, 6.9, -2.0, 0.75], [7.4, 5.6, 0, 0.6]]) blob(K, [x, y, z], [R, 0.6, R], a => vmix(lin("#15100a"), lin("#c9a35a"), 0.5 * sm(0.3, -0.4, a)), 2.2, 0, 10);
    own("antennae"); for (const s of [1, -1]) { const q0 = [7.2, 3.4, s * 3.7]; blob(K, q0, [1.35, 1.2, 1.2], vmix(A, O, 0.5), 0.9, 0, 10); const w = whip(K, [q0, [2.6, 4.8, s * 6.4], [-5.5, 7.6, s * 11], [-14, 8.2, s * 15.5], [-21, 6.4, s * 18.5]], { r: 0.72, N: 40, col: f => vmix(vmix(A, P, 0.5), M, 0.45 * pow(0.5 + 0.5 * cos(f * 40 * TAU), 4)) }); hairs(K, 130, z => { const t = pow(z(), 1.5) * 0.75, q = w(t), a = z() * TAU, o = norm(cross(q.d, [cos(a), sin(a), 0.3])); return [q.p, norm(add(o, q.d, 0.4)), (1.9 + z()) * (1 - 0.8 * t)]; }, k => vmix(A, P, k), 0.065); }
    /* Beine: vorn Schaufeln mit Zähnen, hinten breite Schenkel und eine Spitze am Schienenende */
    const pale = vmix(A, P, 0.55), RB = lin("#764019"), DG = lin("#3c1c0d"), fc = (t, c, u) => vmix(vmix(pale, A, 0.5 * noise(t * 7, c * 3, 2)), O, 0.55 * sm(0.86, 0.98, t) + 0.25 * gauss(t, 0.5, 0.15)), dig = { f: (t, c, u) => vmix(fc(t, c, u), O, 0.35 + 0.4 * t), t: (t, c) => vmix(vmix(O, RB, 0.35 + 0.65 * t), DG, 0.75 * sm(0.70, 1, abs(c)) + 0.4 * sm(0.8, 1, t)), s: t => vmix(O, RB, 0.3 + 0.7 * t) }, col = { f: fc, t: t => vmix(vmix(pale, A, 0.3), O, 0.5 * sm(0.7, 1, t)), s: t => vmix(vmix(pale, A, 0.4), RB, 0.6 * sm(0.5, 1, t)) };
    for (const s of [1, -1]) {
      const a = leg(K, { s, n: 0, floor: floorY, cox: [21, -2.8, 4.8], hip: [18.5, -4.2, 7.0], knee: [9.0, -1.4, 13.5], ank: [-2.4, -4.6, 14.2], toe: [-8.2, 0, 11.6], wf: 3.1, tf: 2.0, rt: 2.05, tt: 1.15, pt: t => 0.72 + 0.62 * pow(sin(PI * clamp(0.12 + 0.72 * t, 0, 1)), 0.8), rs: 0.95, heel: 1.4, claws: 1, cl: 2.7, bow: 1.0, wob: 0.8, col: dig, hair: { f: 46, t: 60, l: 2.6, lt: 2.4, c: k => vmix(A, P, k), w: 0.075 } });
      own("dig"); for (const [t, l] of [[0.52, 1.0], [0.66, 1.3], [0.80, 1.6], [0.93, 2.2]]) { const e = a.S(t), sg = -sign(e.s[0]) || 1, q = add(e.p, e.s, sg * 2.05 * 1.12); solid(tube([add(q, e.s, -sg * 0.6), add(add(q, e.s, sg * l * 0.5), e.d, l * 0.2), add(add(q, e.s, sg * l * 0.8), e.d, l * 0.8)], f => 0.72 * (1 - 0.88 * f), 9, f => vmix(DG, lin("#160806"), f), 1.5), "cuti"); }
      leg(K, { s, n: 1, floor: floorY, cox: [32.5, -2.8, 5.4], hip: [31, -4.0, 7.6], knee: [25.5, 0.2, 18.5], ank: [18, -4.6, 25], toe: [12.6, 0, 27], wf: 2.7, tf: 1.7, rt: 1.05, rs: 0.80, heel: 0.8, claws: 1, cl: 2.5, col, hair: { f: 44, t: 34, l: 2.3, lt: 1.8, c: k => vmix(A, P, k), w: 0.07 } });
      const h = leg(K, { s, n: 2, floor: floorY, cox: [43.5, -2.8, 5.4], hip: [44, -4.0, 7.8], knee: [55, 0.8, 19], ank: [62.5, -4.4, 26.5], toe: [68, 0, 30], wf: 4.3, tf: 2.1, rt: 1.35, rs: 0.86, heel: 0.8, claws: 1, cl: 2.5, col, hair: { f: 70, t: 46, l: 2.6, lt: 2.0, c: k => vmix(A, P, k), w: 0.07 } });
      { const e = h.S(0.97), sg = e.s[2] * s > 0 ? 1 : -1; solid(tube([add(e.p, e.d, -1.2), add(add(e.p, e.d, 0.8), e.s, sg * 0.9), add(add(e.p, e.d, 2.8), e.s, sg * 1.5)], f => 1.0 * (1 - 0.92 * f), 9, f => vmix(O, DG, f), 1.2), "cuti"); }
    }
    /* Kiemen: an den Ringen 2 bis 7 je zwei gefiederte Äste, nach hinten über den Rücken geschlagen */
    const gD = lin("#3d352c"), gM = lin("#6f6557"), gL = lin("#aba08b");
    for (const s of [1, -1]) for (let k = 1; k < 7; k++) { own("gills"); const x0 = mix(sg(k), sg(k + 1), 0.10), S = [0.92, 1.04, 1.08, 1.05, 0.96, 0.80][k - 1], q = ax.at(X(x0)), w = wA(x0), t0 = tA(x0);
      for (const m of [0, 1]) { const Lg = (m ? 10.2 : 11.8) * S, ph = 0.4 * sin(k * 2.1 + s), P0 = [put(q, t0 * 0.42, s * w * 0.90), put(q, t0 * (m ? 0.98 : 1.24) + 0.6, s * w * (m ? 1.02 : 0.82), Lg * 0.30), put(q, t0 * (m ? 1.02 : 1.34) + 1.0 + ph * 0.5, s * w * (m ? 0.72 : 0.40), Lg * 0.68), put(q, t0 * (m ? 1.06 : 1.22) + 0.8 + ph, s * w * (m ? 0.42 : 0.06), Lg)], C = curve(P0, 12), n = C.length - 1;
        solid(tube(C, f => 0.62 * (1 - 0.85 * f) + 0.05, 8, f => vmix(gD, gM, 0.3 + 0.5 * f)), "cuti");
        const b = K.B("mara"), N = 62; for (let i = 0; i < N; i++) for (const e of [1, -1]) { const t = 0.05 + 0.93 * (i + r()) / N, j = Math.round(t * n), a = C[j], d = norm(sub(C[min(n, j + 1)], C[max(0, j - 1)])), up = norm([0, 1, s * 0.4]), sd = norm(cross(d, up)), l = (3.0 * pow(sin(PI * clamp(0.10 + 0.86 * t, 0, 1)), 0.6) + 0.5) * S * (0.85 + 0.3 * r()), g = norm(add(add(d, sd, e * (1.25 - 0.5 * t)), up, -0.15 + 0.35 * r())); b.strand([a, add(a, g, l * 0.4), add(add(a, g, l * 0.75), d, 0.15 * l), add(add(a, g, l), d, 0.35 * l)], f => 0.21 * (1 - 0.6 * f), vmix(gM, r() < 0.4 ? gL : gD, r() * 0.8), f => 0.6 + 0.4 * f, r()); } } }
    /* Schwanzfäden: drei gleiche, beidseits gefiedert */
    own("tails"); const e = ax.at(0.985);
    for (const s of [0, 1, -1]) { const N = 46, L = s ? [put(e, 0.2, s * 1.5), put(e, 0.7, s * 3.6, 9), put(e, 1.9, s * 8.2, 21), put(e, 4.0, s * 14, 33), put(e, 6.0, s * 20, 43)] : [put(e, 0.6, 0), put(e, 1.3, 0, 10), put(e, 2.6, 0.4, 23), put(e, 4.8, 0.2, 36), put(e, 7.6, -0.8, 47)], w = whip(K, L, { r: 0.98, N, col: t => vmix(vmix(A, P, 0.3 + 0.4 * t), M, 0.6 * pow(0.5 + 0.5 * cos(t * N * TAU), 4) * (1 - 0.5 * t)) });
      for (const m of [1, -1]) hairs(K, 170, (z, i) => { const t = 0.05 + 0.92 * (i + z()) / 170, q = w(t); return [q.p, norm(add(add(q.d, q.s, m * (1.0 + 0.5 * z())), UP, 0.3 * (z() - 0.5))), 4.2 * pow(sin(PI * clamp(0.12 + 0.84 * t, 0, 1)), 0.5) * (0.8 + 0.4 * z())]; }, k => vmix(O, P, 0.3 + 0.6 * k), 0.075); }
    return { K };
  }
  InsectModel.enlist("burrower", { make: burrower, box: [-18, -14, 142, 24], home: [-0.62, 0.50], lim: [0.02, 1.45], scene: "creek", deep: 48,
    marks: { tusks: [-1.5, 0, 4, -0.75, 0.55, 4.2], head: [12, 5.5, 3, -0.5, 0.65, 3.6], dig: [2, -2, 14, -0.45, 0.65, 3.6], gills: [70, 6.5, 4, -0.05, 0.75, 3.0], legs: [54, 0, 19, 0.15, 0.6, 2.6], body: [86, 1.5, 2, 0.2, 0.75, 3.0], tails: [126, 2.5, 6, 0.1, 0.75, 2.2] } });

  /* ========== Steinfliegen: zwei Schwanzfäden, zwei Krallen je Fuß, drei Brustplatten mit Flügelscheiden ==========
     o = Maße und Farben, damit die große Perla und die schlanke Leuctra aus einem Bauplan kommen */
  function stonefly(o) {
    const K = kit(o.seed), { r, own, solid } = K, { D, M, A, P } = o.c, [H1, P1, N1, M1] = o.x, wb = o.wander || 0; if (!o.bare) stone(K);
    const ax = axis([[0, o.y, 0], [20, o.y + 0.3, 0], [44, o.y + 0.3, wb * 0.3], [66, o.y, wb], [84, o.y - 0.2, wb * 0.6], [100, o.y + 0.2, -wb * 0.4]]), X = x => x / 100, T0 = o.T, zc = x => ax.at(X(x)).p[2];
    const XA = M1 - 2, XE = 99.6, sg = k => XA + (XE - XA) * (k - 0.02 * k * (k - 10) / 10) / 10, wA = x => mix(o.aw[0], o.aw[1], pow(sm(M1 + 4, 101, x), 1.2)), tA = x => mix(o.aw[2], o.aw[3], sm(M1, 100, x));
    own("body");
    trunk(K, ax, { b: Array.from({ length: 11 }, (_, k) => X(sg(k))), over: 0.004, per: 14, nv: 90, k: o.k, pw: o.pw, c1: 0.5, gl: o.gl, W: f => wA(f * 100), T: f => tA(f * 100), B: f => tA(f * 100) * 0.78, prof: s => 0.95 + 0.055 * pow(s, 1.5), col: o.abd });
    /* helle Unterseite der Brust */
    own("thorax"); trunk(K, ax, { b: [X(H1 - 2), X(M1 + 2)], per: 40, nv: 50, k: 2.4, pw: 0.6, c0: 0.1, W: f => o.nw * 0.80, T: () => T0 * 0.8, B: () => T0 * 0.72, col: (k, s, c, sn, f) => vmix(P, A, 0.3 + 0.4 * noise(f * 40, c * 3, 1)) });
    /* Mittel- und Hinterbrust: Platte mit zwei Scheiden an den hinteren Ecken */
    const nota = (x0, x1, W0, W1, pad, up, col, name) => { own(name); const L = x1 - x0, back = v => L * (1 - 0.10 * (1 - sm(0, 0.35, v))) + pad * pow(sin(PI * clamp((v - o.pad.a) / (1.02 - o.pad.a) * 0.94 + 0.03, 0, 1)), o.pad.e || 0.75) * (v > o.pad.a ? 1 : 0);
      const pt = (u, c) => { const v = abs(c), b = back(v), x = x0 + u * b + 2.6 * pow(v, 5) * (1 - u), w = mix(W0, W1, pow(u, 0.8)) + o.pad.out * sm(0.55, 1, u) * sm(0.3, 1, v), y = o.y + 0.3 + up + T0 * pow(max(0, 1 - pow(v, 2.3)), 0.62) * (1 - 0.16 * u) - 0.35 * pow(u, 6) + 0.3 * sin(u * PI) * gauss(v, 0.45, 0.2); return [x, y, c * w + zc(x) * 0.6]; };
      solid(sheet(50, 110, (u, v) => { const c = (v * 2 - 1) * 0.985; return [pt(u, c), col(u, c), o.gl]; }), "cuti");
      const E = []; for (let i = 0; i <= 90; i++) E.push(pt(1, (i / 90 * 2 - 1) * 0.985)); for (const s of [1, -1]) { const S = []; for (let i = 0; i <= 24; i++) S.push(pt(i / 24, s * 0.985)); solid(tube(S, () => 0.32, 7, () => o.edge), "cuti"); } solid(tube(E, () => 0.32, 7, () => o.edge), "cuti"); return pt; };
    nota(N1 - 0.6, M1, o.nw * 0.90, o.nw, o.pad.l2, 0.25, o.met, "wings"); nota(P1 - 0.2, N1, o.nw * 0.86, o.nw * 1.0, o.pad.l1, 1.0, o.mes, "wings");
    /* Halsschild */
    own("pronotum"); { const L = P1 - H1, pt = (u, c) => { const v = abs(c), x = H1 + u * L + (u < 0.5 ? 1 : -1) * 1.9 * pow(v, 6) * abs(1 - 2 * u); return [x, o.y + 1.2 + T0 * pow(max(0, 1 - pow(v, 2.6)), 0.6) * (0.90 + 0.10 * sin(u * PI)) - 0.5 * (1 - sm(0, 0.12, u)), c * mix(o.pw0 * 0.94, o.pw0, sin(u * PI))]; };
      solid(sheet(44, 100, (u, v) => { const c = (v * 2 - 1) * 0.985; return [pt(u, c), o.pro(u, c), o.gl]; }), "cuti"); const R = []; for (let i = 0; i <= 120; i++) { const t = i / 120 * 4, k = min(3, floor(t)), g = t - k; R.push(k === 0 ? pt(0, 0.985 * (g * 2 - 1)) : k === 1 ? pt(g, 0.985) : k === 2 ? pt(1, 0.985 * (1 - g * 2)) : pt(1 - g, -0.985)); } solid(tube(R, () => 0.34, 7, () => o.edge), "cuti"); }
    /* Kopf: flach, Augen am hinteren Rand, drei Punktaugen */
    own("head"); const hx = H1 + 0.8, hW = x => o.hw * (x < hx * 0.70 ? pow(max(0, 1 - pow((hx * 0.70 - x) / (hx * 0.74), 2.2)), 1 / 2.4) : 1 - 0.20 * pow((x - hx * 0.70) / (hx * 0.30), 2)), hT = x => o.ht * pow(sm(-3, hx * 0.62, x), 0.6), hY = (x, c) => o.y + 0.5 + hT(x) * pow(max(0, 1 - pow(abs(c), 2.4)), 0.65);
    solid(sheet(70, 90, (u, v) => { const x = mix(-0.6, hx, 0.5 - 0.5 * cos(pow(u, 0.92) * PI)), sh = x > hx - 1.6 ? sqrt(max(0, 1 - pow((x - hx + 1.6) / 1.62, 2))) : 1, q = cut(hW(x) * (0.4 + 0.6 * sh), hT(x) * sh, o.ht * 0.62 * sh * sm(-2, 4, x), v * TAU, 2.4, 0.65); return [[x, o.y + 0.5 + q[1], q[0]], q[3] > -0.05 ? o.head(x / hx, q[2]) : vmix(P, A, 0.4), o.gl + 0.05]; }, true), "cuti");
    for (const s of [1, -1]) { eye(K, [hx * 0.74, o.y + 0.5 + o.ht * 0.34, s * o.hw * 0.95], o.eye, -s * 0.10, lin("#0b0907")); }
    own("eyes"); for (const [a, c, R] of [[0.66, 0.24, 1], [0.66, -0.24, 1], [0.46, 0, 0.8]]) { const x = a * hx; blob(K, [x, hY(x, c) - 0.1, c * o.hw], [o.oc * R, o.oc * R * 0.7, o.oc * R], y => vmix(lin("#15100a"), lin("#d2b06a"), 0.65 * sm(0.55, -0.2, y)), 2.2, 0, 10); }
    /* Mundwerkzeuge: Lippe und Kiefertaster schauen vorn heraus */
    own("head"); blob(K, [0.2, o.y - 0.2, 0], [1.6 * o.ms, 1.1 * o.ms, 3.6 * o.ms], () => vmix(A, M, 0.3), 0.6, 0, 14); for (const s of [1, -1]) { blob(K, [1.4, o.y - 0.9, s * 3.6 * o.ms], [2.4 * o.ms, 1.1 * o.ms, 1.7 * o.ms], y => vmix(A, M, 0.6), 0.7, s * 0.5, 12); whip(K, [[2.6, o.y - 1.2, s * 5.4 * o.ms], [0.2, o.y - 1.8, s * 7.4 * o.ms], [-2.6 * o.ms, o.y - 2.4, s * 7.8 * o.ms], [-5.2 * o.ms, o.y - 3.4, s * 6.6 * o.ms]], { r: 0.72 * o.ms, N: 4, m: 10, e: 0.35, col: () => vmix(A, P, 0.4) }); }
    /* Fühler: viele Glieder */
    own("antennae"); for (const s of [1, -1]) { const q0 = [hx * 0.36, o.y + 1.0, s * hW(hx * 0.36) * 0.80]; blob(K, q0, [o.an[1] * 1.7, o.an[1] * 1.5, o.an[1] * 1.6], vmix(M, A, 0.4), 0.6, 0, 10); const L = o.an[0], dz = s > 0 ? 1 : 1.12; whip(K, [q0, add(q0, [-L * 0.16, 1.2, s * L * 0.12 * dz]), add(q0, [-L * 0.42, 4.2, s * L * 0.34 * dz]), add(q0, [-L * 0.68, 4.8, s * L * 0.50 * dz]), add(q0, [-L * 0.92, 2.2, s * L * 0.58 * dz])], { r: o.an[1], N: 58, col: f => vmix(vmix(A, P, 0.4), M, 0.55 * pow(0.5 + 0.5 * cos(f * 58 * TAU), 4)) }); }
    /* Beine */
    for (const s of [1, -1]) o.legs.forEach((q, n) => leg(K, { ...q, s, n, ...o.leg, floor: o.floor, wf: o.leg.wf * (0.9 + 0.1 * n), seg: 3, claws: 2, col: o.lc, hair: { ...o.hair, c: k => vmix(A, P, k) } }));
    /* Kiemen: weiße Fadenbüschel an den Beinansätzen, nur an der Brust */
    if (o.gills) for (const s of [1, -1]) for (const x of o.gills) { own("gills"); const O0 = [x, o.y - 1.2, s * o.nw * 0.84]; for (let m = 0; m < 5; m++) { const a0 = (m - 2) * 0.42 + 0.35, st = norm([sin(a0), 0.40 + 0.18 * (m % 2), s * cos(a0)]), e = add(O0, st, 2.4); solid(tube([O0, add(O0, st, 1.2), e], f => 0.52 - 0.22 * f, 7, () => lin("#a89a82")), "cuti"); const b = K.B("mara"); for (let i = 0; i < 40; i++) { const g = norm(add(add(st, [r() - 0.5, r() - 0.35, r() - 0.5], 1.7), [0.35, 0, 0], 0.6)), l = (2.2 + 2.6 * r()) * (o.gl2 || 1), w = [(r() - 0.3) * 1.6, -0.5 - r(), (r() - 0.5) * 1.6], p = add(O0, st, 0.8 + 1.7 * r()); b.strand([p, add(p, g, l * 0.4), add(add(p, g, l * 0.75), w, 0.35), add(add(p, g, l), w, 1)], f => 0.19 * (1 - 0.5 * f), vmix(o.gc ? o.gc[0] : lin("#d8cdb8"), o.gc ? o.gc[1] : lin("#93836d"), r()), f => 0.6 + 0.4 * f, r()); } } }
    /* zwei Schwanzfäden mit Borstenkränzen und innen einem Haarsaum */
    own("tails"); const e = ax.at(0.985), N = o.ce[2], L = o.ce[0], sp = o.ce[3];
    for (const s of [1, -1]) { const g = s > 0 ? 1 : 1.16, w = whip(K, [put(e, 0.2, s * o.aw[1] * 0.50), put(e, 0.7, s * (o.aw[1] * 0.5 + sp * 0.12), L * 0.16), put(e, 1.6, s * (o.aw[1] * 0.5 + sp * 0.36 * g), L * 0.42), put(e, 3.8, s * (o.aw[1] * 0.5 + sp * 0.68 * g), L * 0.72), put(e, 7.6, s * (o.aw[1] * 0.5 + sp * g), L)], { r: o.ce[1], N, col: t => vmix(vmix(A, P, 0.15 + 0.35 * t), M, 0.75 * pow(0.5 + 0.5 * cos(t * N * TAU), 3) * (1 - 0.6 * t) + 0.25 * (1 - t)) });
      hairs(K, N * 8, (z, i) => { const t = (floor(i / 8) + 0.5) / N, q = w(t), a = (i % 8) / 8 * TAU + z(), k = norm(cross(q.d, [cos(a), sin(a), 0.3])); return [q.p, norm(add(k, q.d, 0.9)), (1.4 + z()) * o.ms * (1 - 0.4 * t)]; }, k => vmix(M, P, 0.3 + 0.6 * k), 0.07);
      if (o.fringe) hairs(K, 220, (z, i) => { const t = 0.02 + 0.8 * (i + z()) / 220, q = w(t), k = q.s[2] * -s > 0 ? 1 : -1; return [q.p, norm(add(add(q.d, q.s, k * (0.9 + 0.5 * z())), UP, 0.3 * (z() - 0.5))), 3.4 * pow(1 - t, 0.4) * (0.7 + 0.5 * z())]; }, k => vmix(A, P, k), 0.065); }
    return { K };
  }
  /* große Steinfliege (Perlidae, Gattung Perla): breit, flach, gelb und dunkelbraun gezeichnet, Kiemen an den Beinen */
  function perla(pose) {
    const D = lin("#140d08"), M = lin("#33221a"), A = lin("#7d6240"), P = lin("#bda67a"), Y = lin("#ab8a52"), L = (x, y, cx, cy, sx, sy) => gauss(x, cx, sx) * gauss(y, cy, sy);
    /* helle Felder auf dunklem Grund: hell 0 bis 1, die Ränder ausgefranst */
    const base = (a, b, n) => vmix(Y, A, 0.10 + 0.65 * noise(a, b, n)), patch = (light, a, b, n) => { const e = light + 0.42 * (noise(a * 11, b * 11, n) - 0.5) + 0.2 * (noise(a * 26, b * 26, n + 3) - 0.5), k = sm(0.36, 0.60, e); return vmix(vmix(M, D, 0.25 + 0.6 * noise(a * 5, b * 6, n + 1)), base(a * 6, b * 6, n), k); };
    return stonefly({ seed: 41, y: -1.2, T: 4.4, k: 2.2, pw: 0.72, gl: 0.5, x: [18.5, 31, 46, 60], hw: 12.6, ht: 4.6, eye: [2.8, 2.2, 1.7], oc: 0.80, ms: 1, pw0: 13.8, nw: 14.8, aw: [10.6, 6.0, 4.4, 3.0], c: { D, M, A, P }, edge: lin("#1c120b"), wander: 1.0,
      pad: { a: 0.26, l1: 5.4, l2: 6.0, out: 1.6 },
      /* Hinterleib: jeder Ring vorn hell, hinten dunkel */
      abd: (k, s, c, sn) => { const v = abs(c); if (sn < -0.12) return vmix(P, A, 0.3 + 0.3 * noise(s * 3 + k, c * 5, 1)); const w = 0.34 + 0.16 * gauss(v, 0.32, 0.12) + 0.12 * sm(0.6, 0.9, v), q = patch(1 - sm(w, w + 0.22, s) + 0.75 * gauss(v, 0.30, 0.07) * gauss(s, 0.66, 0.14) - 0.8 * gauss(v, 0, 0.05), s * 0.4 + k * 0.7, c, 3); return vmix(q, Y, 0.6 * sm(0.95, 0.99, s)); },
      /* Brustplatten: heller Fleck je Seite mit dunklem Schnörkel, dunkle Mitte und Ränder */
      mes: (u, c) => { const v = abs(c); return patch(1.05 * L(v, u, 0.36, 0.40, 0.17, 0.26) + 0.9 * L(v, u, 0.74, 0.52, 0.12, 0.26) + 0.8 * L(v, u, 0.55, 0.80, 0.22, 0.09) + 0.8 * gauss(v, 0, 0.03) * (1 - sm(0.5, 0.7, u)) - 0.85 * L(v, u, 0.42 + 0.10 * sin(u * 8), 0.45, 0.045, 0.20) - 0.8 * max(sm(0.90, 0.98, u), 1 - sm(0.03, 0.12, u), sm(0.92, 0.99, v)), u, c, 5); },
      met: (u, c) => { const v = abs(c); return patch(1.05 * L(v, u, 0.34, 0.45, 0.15, 0.26) + 0.9 * L(v, u, 0.72, 0.60, 0.13, 0.28) + 0.7 * gauss(v, 0, 0.03) - 0.8 * L(v, u, 0.38 + 0.08 * cos(u * 7), 0.5, 0.045, 0.18) - 0.8 * max(sm(0.90, 0.98, u), sm(0.92, 0.99, v)), u, c, 8); },
      pro: (u, c) => { const v = abs(c); return patch(1.1 * L(v, u, 0.27, 0.50, 0.13, 0.26) + 1.0 * L(v, u, 0.62, 0.48, 0.17, 0.27) - 0.9 * L(v, u, 0.27 + 0.05 * sin(u * 9), 0.5, 0.035, 0.18) - 0.9 * L(v, u, 0.60 + 0.09 * cos(u * 9), 0.5, 0.04, 0.17) - 0.8 * max(1 - sm(0.04, 0.13, u), sm(0.87, 0.96, u), sm(0.90, 0.98, v)), u, c, 2); },
      head: (a, c) => { const v = abs(c); return patch(1.0 * gauss(a, 0.42 - 0.08 * cos(v * 6), 0.055) * (1 - sm(0.75, 0.95, v)) + 1.0 * L(a, v, 0.18, 0.28, 0.05, 0.42) + 1.1 * L(a, v, 0.77, 0.42, 0.10, 0.20) + 0.9 * L(a, v, 0.66, 0.0, 0.07, 0.08) + 0.6 * L(a, v, 0.62, 0.80, 0.12, 0.10) - 0.7 * sm(0.90, 0.98, a), a * 1.3, c, 7); },
      legs: [{ cox: [25, -2.6, 9.5], hip: [22.5, -3.2, 13], knee: [11.5, 0.4, 27.5], ank: [-3.5, -4, 31], toe: [-12, 0, 30.5] }, { cox: [38, -2.6, 10.5], hip: [38, -3.2, 14.4], knee: [35, 0.8, 33.5], ank: [23.5, -4, 45.5], toe: [16, 0, 49.5] }, { cox: [51.5, -2.6, 10.2], hip: [53.5, -3.2, 14], knee: [70.5, 0.9, 30.5], ank: [75, -4, 46.5], toe: [77.5, 0, 55] }],
      leg: { wf: 4.7, tf: 1.9, rt: 1.5, rs: 1.0, heel: 0.3, cl: 2.6, cr: 0.52, bow: 0.8 }, hair: { f: 70, t: 130, l: 2.2, lt: 3.6, w: 0.075 },
      lc: { f: (t, c, u) => u < -0.3 ? vmix(P, A, 0.3) : patch(0.95 - 0.95 * L(t, c, 0.50, 0.0, 0.20, 0.62) - 0.95 * sm(0.88, 0.96, t), t * 1.2, c * 0.5, 9), t: t => vmix(vmix(Y, P, 0.35), M, 0.9 * gauss(t, 0.15, 0.06) + 0.45 * sm(0.88, 1, t)), s: t => vmix(vmix(Y, P, 0.25), M, 0.8 * sm(0.5, 0.95, t)) },
      gills: [24, 36.5, 50.5], an: [48, 1.0], ce: [62, 1.35, 52, 26], fringe: true, ...pose });
  }
  InsectModel.enlist("perla", { make: perla, box: [-34, -18, 150, 22], home: [-0.45, 0.74], lim: [0.02, 1.45], scene: "creek", deep: 64,
    marks: { head: [8, 3, 3, -0.45, 0.95, 2.7], pronotum: [25, 4, 5, -0.2, 1.05, 2.7], wings: [57, 3.2, 11, 0.1, 0.95, 2.6], gills: [30, -1.5, 15.5, -0.25, 0.55, 3.6], legs: [60, 1.5, 24, 0.05, 0.95, 2.0], claw: [77.5, -13, 55, 1.0, 0.45, 6], body: [80, 3, 2, 0.15, 0.9, 2.7], tails: [128, 2.5, 14, 0.1, 0.75, 1.7] } });
  /* Nadelfliege (Leuctridae, Gattung Leuctra): lang und dünn wie ein Stift, Flügelscheiden gerade, keine Kiemen */
  function leuctra() {
    const D = lin("#160e08"), M = lin("#35241a"), A = lin("#7c6140"), P = lin("#b8a27a"), O = lin("#57412a"), plate = (u, c, n) => { const v = abs(c); let q = vmix(O, A, 0.15 + 0.6 * noise(u * 5, c * 6, n)); q = vmix(q, M, 0.85 * max(gauss(v, 0, 0.05), gauss(v, 0.5, 0.10) * gauss(u, 0.5, 0.3), sm(0.86, 0.98, v), sm(0.92, 1, u), 1 - sm(0, 0.07, u))); return q; };
    return stonefly({ seed: 43, y: 0.6, T: 3.9, k: 2, pw: 0.56, gl: 0.6, x: [12.5, 22.5, 34, 46], hw: 6.1, ht: 4.1, eye: [1.7, 1.6, 1.1], oc: 0.5, ms: 0.5, pw0: 5.6, nw: 6.9, aw: [5.3, 4.4, 4.7, 3.6], c: { D, M, A, P }, edge: lin("#20140c"), wander: 2.2,
      pad: { a: 0.10, l1: 6.0, l2: 8.4, out: 0.15, e: 0.55 },
      abd: (k, s, c, sn) => { if (sn < -0.3) return vmix(P, A, 0.4); let q = vmix(O, A, 0.35 + 0.5 * noise(k * 2 + s * 3, c * 5, 3) - 0.10 * sm(5, 9, k)); q = vmix(q, M, 0.80 * sm(0.45, 0.90, s) * (1 - sm(0.94, 0.98, s)) + 0.30 * sm(5, 9, k)); return vmix(q, P, 0.65 * sm(0.94, 0.985, s) + 0.55 * (1 - sm(0.02, 0.22, s))); },
      mes: (u, c) => plate(u, c, 5), met: (u, c) => plate(u, c, 8), pro: (u, c) => plate(u, c, 2), head: (a, c) => { const v = abs(c); let q = vmix(O, M, 0.2 + 0.6 * noise(a * 6, c * 6, 7)); q = vmix(q, A, 0.5 * gauss(a, 0.25, 0.12)); return vmix(q, D, 0.55 * gauss(a, 0.58, 0.14) * gauss(v, 0.2, 0.25)); },
      legs: [{ cox: [17.5, -1.6, 3.6], hip: [16.8, -2.6, 5.6], knee: [9.5, 1.2, 15.5], ank: [-1, -4, 20.5], toe: [-7.5, 0, 21] }, { cox: [28.5, -1.6, 4.2], hip: [28.4, -2.6, 6.2], knee: [27, 1.8, 18.5], ank: [20, -4, 28.5], toe: [15, 0, 32] }, { cox: [40, -1.6, 4.2], hip: [41, -2.6, 6.2], knee: [54, 2.2, 17], ank: [59, -4, 28.5], toe: [61.5, 0, 35] }],
      leg: { wf: 2.5, tf: 1.6, rt: 0.95, rs: 0.66, heel: 0.4, cl: 1.7, cr: 0.34, bow: 0.5 }, hair: { f: 30, t: 40, l: 1.0, lt: 1.1, w: 0.06 },
      lc: { f: (t, c) => vmix(vmix(A, P, 0.5), O, 0.2 + 0.4 * noise(t * 8, c * 3, 9) + 0.4 * sm(0.9, 0.98, t)), t: t => vmix(vmix(A, P, 0.6), O, 0.6 * (1 - sm(0.02, 0.12, t))), s: t => vmix(vmix(A, P, 0.6), M, 0.6 * sm(0.6, 1, t)) },
      an: [46, 0.62], ce: [54, 0.85, 40, 17] });
  }
  InsectModel.enlist("leuctra", { make: leuctra, box: [-32, -14, 146, 22], home: [-0.48, 0.66], lim: [0.02, 1.45], scene: "creek", deep: 48,
    marks: { body: [72, 5, 2, 0.05, 0.85, 2.4], wings: [44, 5, 4, -0.05, 1.05, 3.6], head: [6, 4.5, 2, -0.55, 0.85, 4.2], legs: [55, 2, 17, 0.05, 0.75, 2.6], claw: [61.5, -9.5, 35, 0.9, 0.5, 8], tails: [126, 3, 9, 0.1, 0.75, 1.9] } });

  /* ========== Köcherfliegenlarven: raupenartig, drei Beinpaare vorn, hinten zwei Nachschieber mit Haken, keine Flügelscheiden und keine Schwanzfäden ========== */
  /* Larvenauge: kleiner schwarzer Punkt in hellem Hof */
  const dot = (K, q, y, z, x, R) => { K.own("eyes"); blob(K, put(q, y, z, x), [R, R, R * 0.6], () => lin("#0a0807"), 2.4, 0, 10); };
  /* Kopfkapsel entlang der Achse; col(a, c, sn) a = 0 vorn bis 1 hinten */
  function capsule(K, ax, f0, f1, W, T, B, col, gl) { K.own("head"); K.solid(sheet(50, 60, (u, v) => { const e = 0.5 - 0.5 * cos(u * PI), sh = min(dome(e, 0.42), dome(1 - e, 0.22)), q = cut(W * sh * (0.80 + 0.24 * sin(e * 2.4)), T * sh, B * sh, v * TAU, 2.05, 0.52); return [put(ax.at(mix(f0, f1, e)), q[1], q[0]), col(e, q[2], q[3]), gl || 0.8]; }, true), "cuti"); }
  /* Kiefer: zwei dunkle Zangen */
  function jaws(K, ax, f, y, z, l, w, c) { K.own("jaws"); const q = ax.at(f); for (const s of [1, -1]) K.solid(tube(curve([put(q, y, s * z, 1.6), put(q, y - 0.3, s * z * 1.05, -l * 0.35), put(q, y - 0.6, s * z * 0.62, -l * 0.85), put(q, y - 0.7, s * z * 0.14, -l)], 7), t => w * (1 - 0.75 * t), 10, t => vmix(c || lin("#2a130a"), lin("#0c0605"), t), 1.4), "cuti"); }

  /* freilebender Räuber (Rhyacophilidae, Gattung Rhyacophila): grün, tief eingeschnürte Ringe, nur der Halsschild ist hart */
  function rhyacophila() {
    const K = kit(53), { r, own, solid } = K, G = lin("#46602f"), H = lin("#6d8448"), T = lin("#213519"), Q = lin("#a3ab7c"), D = lin("#170d07"), M = lin("#3f2714"), A = lin("#644725"), P = lin("#97774a"); stone(K);
    const ax = axis([[2, 0.2, 3.4], [14, 2.2, 2.2], [30, 3.4, -0.6], [50, 3.2, -2.8], [70, 2.6, -1.8], [86, 1.8, 1.6], [98, -0.2, 5.0]]), rn = (a, b) => a + (b - a) * r();
    /* Ringe: Mittel- und Hinterbrust, neun am Hinterleib */
    const b = [0.185, 0.275, 0.365, 0.435, 0.51, 0.585, 0.66, 0.735, 0.805, 0.865, 0.92, 0.965], WW = [6.9, 8.1, 8.7, 9.2, 9.4, 9.3, 9.0, 8.4, 7.6, 6.4, 4.9], wk = f => { let k = 0; while (k < 10 && f > b[k + 1]) k++; const g = clamp((f - b[k]) / (b[k + 1] - b[k]), 0, 1); return mix(WW[k], WW[min(10, k + 1)], g * 0.6); };
    own("body");
    trunk(K, ax, { b, per: 18, nv: 84, k: 2, gl: 0.5, W: wk, T: f => wk(f) * 0.88, B: f => wk(f) * 0.78, prof: (s, k) => (k < 2 ? 0.86 : 0.76) + (k < 2 ? 0.14 : 0.24) * pow(sin(PI * clamp(0.04 + 0.92 * s, 0, 1)), 0.6) + 0.035 * sin(s * PI * 3) * (k < 2 ? 1 : 0.6), c1: 0.3,
      col: (k, s, c, sn) => { const v = abs(c), n = noise(k * 2.3 + s * 3.4, c * 6, sn > 0 ? 3 : 9); if (sn < -0.25) return vmix(H, Q, 0.4 + 0.5 * n); let q = vmix(G, H, 0.15 + 0.7 * n); q = vmix(q, T, 0.60 * gauss(v, 0, 0.07) + 0.45 * gauss(v, 0.40, 0.10) * gauss(s, 0.5, 0.25)); q = vmix(q, Q, 0.55 * sm(0.60, 0.72, noise(k * 5 + s * 8, c * 13, 6)) + 0.35 * gauss(v, 0.72, 0.08)); q = vmix(q, T, 0.55 * (1 - sm(0.02, 0.16, s)) + 0.55 * sm(0.86, 0.98, s)); return k < 2 ? vmix(q, M, 0.12) : q; } });
    /* Halsschild: rundum hart */
    const amb = (a, c, n) => { const v = abs(c); let q = vmix(A, P, 0.15 + 0.6 * noise(a * 5, c * 6, n)); q = vmix(q, M, 0.65 * sm(0.55, 0.72, noise(a * 9, c * 10, n + 4))); return q; };
    own("pronotum"); trunk(K, ax, { b: [0.105, 0.195], per: 34, nv: 66, k: 2, gl: 0.9, c0: 0.10, c1: 0.12, W: f => mix(5.6, 6.6, sm(0.10, 0.19, f)), T: f => mix(5.2, 6.0, sm(0.10, 0.19, f)), B: () => 4.6, col: (k, s, c, sn) => { if (sn < -0.35) return vmix(H, Q, 0.4); let q = amb(s, c, 2); q = vmix(q, D, 0.80 * sm(0.84, 0.97, s) + 0.55 * gauss(s, 0.10, 0.05) + 0.45 * gauss(abs(c), 0, 0.03)); return q; } });
    capsule(K, ax, 0.002, 0.118, 5.0, 4.5, 3.9, (a, c, sn) => { const v = abs(c); let q = amb(a, c, 7); if (sn < -0.2) return vmix(q, M, 0.4); q = vmix(q, D, 0.75 * gauss(a, 0.72, 0.12) * gauss(v, 0.30, 0.14) + 0.7 * sm(0.90, 1, a) + 0.45 * (1 - sm(0.02, 0.14, a))); return vmix(q, P, 0.6 * gauss(a, 0.36, 0.10) * gauss(v, 0.82, 0.14)); }, 0.95);
    for (const s of [1, -1]) dot(K, ax.at(0.045), 1.5, s * 4.45, 0, 0.72); jaws(K, ax, 0.006, -0.9, 1.9, 2.9, 1.15);
    own("head"); hairs(K, 40, z => { const h = z() * PI, q = ax.at(0.03 + 0.07 * z()); return [put(q, 4.1 * sin(h), 4.6 * cos(h)), norm([-0.5, sin(h), cos(h)]), 2 + 2 * z()]; }, k => vmix(P, D, k), 0.055);
    /* harte Platte auf dem neunten Ring */
    own("body"); saddle(K, ax, { f0: 0.925, f1: 0.957, span: 0.95, W: wk, T: f => wk(f) * 0.88, k: 2, pw: 0.5, lift: 0.5, nv: 40, nu: 18, col: (u, c) => amb(u, c, 9), gl: 0.9 });
    /* einzelne lange Borsten */
    hairs(K, 120, (z, i) => { const k = 1 + i % 10, f = mix(b[k], b[k + 1], 0.35 + 0.4 * z()), h = z() * PI, q = ax.at(f), w = wk(f); return [put(q, w * 0.86 * sin(h), w * 0.97 * cos(h)), norm(add(add(q.u.map(x => x * sin(h)), q.z, cos(h)), q.d, 0.3)), 2.4 + 3.4 * z()]; }, k => vmix(lin("#2a2412"), lin("#8a8a50"), k), 0.05);
    /* kurze Beine */
    const col = { f: (t, c) => vmix(vmix(A, P, 0.35 + 0.4 * noise(t * 7, c * 3, 2)), D, 0.75 * sm(0.90, 0.98, t) + 0.5 * (1 - sm(0.02, 0.10, t))), t: t => vmix(vmix(A, P, 0.5), D, 0.7 * (1 - sm(0.04, 0.14, t)) + 0.55 * sm(0.90, 1, t)), s: t => vmix(vmix(A, P, 0.4), M, 0.6 * t) };
    for (const s of [1, -1]) [[0.155, 0.95, -3], [0.235, 1.05, 1], [0.32, 1.08, 4]].forEach(([f, m, dx], n) => { const q = ax.at(f), z0 = q.p[2] * s, h = [q.p[0], q.p[1] - 3.2, z0 + 4.4], k = [q.p[0] + dx * 0.55 - 1, q.p[1] - 0.6, z0 + 11.4 * m], a = [q.p[0] + dx - 4.4, -4, z0 + 15.6 * m], t = [q.p[0] + dx - 8.0, 0, z0 + 16.4 * m]; leg(K, { s, n, wob: 0.8, cox: [h[0] + 0.4, h[1] + 1.6, h[2] - 2.4], hip: h, knee: k, ank: a, toe: t, wf: 2.0, tf: 1.6, rt: 1.05, rs: 0.80, heel: 0.4, claws: 1, cl: 2.6, cr: 0.5, bow: 0.4, col, hair: { f: 16, t: 14, l: 1.7, c: k => vmix(P, D, k), w: 0.055 } }); });
    /* Nachschieber: frei stehend, mit kräftigem Haken */
    own("prolegs"); for (const s of [1, -1]) { const q = ax.at(0.955), p0 = put(q, -1.2, s * 2.6), p1 = put(q, -1.6, s * 4.9, 4.6), p2 = put(q, -2.6, s * 6.2, 8.6), g = ground(p2[0], p2[2]) + 1.4; p2[1] = g; p1[1] = mix(p0[1], g, 0.42) + 0.5; bar(K, [p0, vmix(p0, p1, 0.5), p1], { w: t => 2.7 - 0.6 * t, nu: 20, nv: 20, col: (t, c, u) => vmix(G, H, 0.3 + 0.5 * noise(t * 5, c * 3, 3)) }); bar(K, [add(p1, sub(p2, p1), -0.15), vmix(p1, p2, 0.5), p2], { w: t => 2.1 - 0.5 * t, nu: 22, nv: 20, gl: 0.9, col: (t, c) => vmix(amb(t, c, 5), D, 0.6 * (1 - sm(0.05, 0.25, t))) }); const e = norm(sub(p2, p1)); own("hooks"); solid(tube(curve([add(p2, e, -0.8), add(add(p2, e, 1.8), [0, 0.7, 0]), add(add(p2, e, 3.8), [0, -0.2, 0]), add(add(p2, e, 4.1), [0, -2.3, 0])], 8), t => 1.05 * (1 - 0.82 * t), 12, t => vmix(lin("#5e2c0c"), lin("#150905"), sm(0.1, 0.9, t)), 1.6), "cuti"); own("prolegs"); hairs(K, 14, z => [vmix(p1, p2, z()), norm([0.4, 0.5 + z(), s * (0.4 + z())]), 2.5 + 3 * z()], k => vmix(P, D, k), 0.055); }
    return { K };
  }
  InsectModel.enlist("rhyacophila", { make: rhyacophila, box: [-10, -30, 110, 18], home: [-0.55, 0.50], lim: [0.02, 1.45], scene: "creek", deep: 34,
    marks: { head: [6, 3, 5, -0.75, 0.50, 3.8], pronotum: [15.5, 8, 3, -0.25, 0.85, 3.6], body: [56, 11, 0, 0.0, 0.70, 2.0], legs: [22, 1, 11, -0.2, 0.55, 3.0], prolegs: [102.5, -4, 13, 0.75, 0.55, 3.6] } });

  /* Netzbauer (Hydropsychidae, Gattung Hydropsyche): alle drei Brustringe mit Platte, Kiemenbüschel am Bauch, Haarfächer hinten */
  function hydropsyche() {
    const K = kit(59), { r, own, solid } = K, D = lin("#120b07"), M = lin("#33211a"), O = lin("#4f3722"), A = lin("#8a6a3e"), P = lin("#b9a272"), G = lin("#5c5a38"), H = lin("#86825a"), V = lin("#c5bc98"); stone(K);
    const ax = axis([[1, -0.6, 0], [9, 2.4, 0], [21, 6.2, 0.2], [36, 9.4, 0.4], [53, 10.6, 0], [69, 9.0, -0.6], [83, 4.8, -0.4], [94, -0.6, 0.4]]);
    const b = [0.37, 0.435, 0.505, 0.575, 0.645, 0.715, 0.785, 0.85, 0.91, 0.955], wA = f => mix(8.6, 5.0, pow(sm(0.50, 0.97, f), 1.3)) + 0.5 * gauss(f, 0.52, 0.1);
    own("body");
    trunk(K, ax, { b, per: 18, nv: 84, k: 2, gl: 0.42, c1: 0.3, W: wA, T: f => wA(f) * 0.92, B: f => wA(f) * 0.86, prof: s => 0.90 + 0.10 * pow(sin(PI * clamp(0.05 + 0.90 * s, 0, 1)), 0.7) - 0.03 * gauss(s, 0.42, 0.05), col: (k, s, c, sn) => { const v = abs(c), n = noise(k * 2.3 + s * 3.4, c * 6, 3); if (sn < -0.1) return vmix(V, H, 0.25 + 0.5 * n); let q = vmix(G, H, 0.1 + 0.6 * n); q = vmix(q, M, 0.50 * sm(0.52, 0.72, noise(k * 5 + s * 7, c * 12, 6)) + 0.25 * gauss(v, 0.3, 0.2)); q = vmix(q, V, 0.35 * gauss(v, 0, 0.05) + 0.40 * gauss(v, 0.80, 0.08)); return vmix(q, M, 0.40 * (1 - sm(0.02, 0.14, s)) + 0.35 * sm(0.88, 0.98, s)); } });
    /* dichter, kurzer Flaum auf dem Rücken */
    hairs(K, 1100, z => { const f = 0.37 + 0.56 * z(), h = PI * (0.08 + 0.84 * z()), q = ax.at(f), w = wA(f) * 0.955; return [put(q, w * 0.92 * sin(h), w * cos(h)), norm(add(add(q.u.map(x => x * sin(h)), q.z, cos(h)), q.d, 1.3)), 0.9 + 0.9 * z()]; }, k => vmix(D, lin("#6b5c3c"), k), 0.07);
    /* Brust: weiche Unterseite, darauf drei harte Platten */
    own("thorax"); const wT = f => mix(6.9, 8.5, sm(0.09, 0.36, f)); trunk(K, ax, { b: [0.095, 0.185, 0.28, 0.375], per: 22, nv: 70, k: 2, gl: 0.45, W: f => wT(f) * 0.95, T: f => wT(f) * 0.86, B: f => wT(f) * 0.86, prof: s => 0.93 + 0.07 * sin(PI * s), col: (k, s, c, sn) => vmix(V, A, 0.25 + 0.4 * noise(k * 2 + s * 3, c * 5, 2)) });
    const hard = (n, u, c) => { const v = abs(c); let q = vmix(O, M, 0.2 + 0.6 * noise(u * 5 + n, c * 6, 2)); q = vmix(q, A, 0.40 * sm(0.55, 0.72, noise(u * 8 + n, c * 9, 5))); q = vmix(q, D, 0.85 * max(sm(0.84, 0.95, u), 1 - sm(0.02, 0.10, u), sm(0.90, 0.98, v)) + 0.5 * gauss(v, 0, 0.025)); return q; };
    [["pronotum", 0.098, 0.186], ["nota", 0.194, 0.277], ["nota", 0.286, 0.370]].forEach(([n, f0, f1], i) => { own(n); saddle(K, ax, { f0, f1, span: 1.62, W: f => wT(f) * 0.99, T: f => wT(f) * 0.90, k: 2, pw: 0.5, lift: 0.75, nv: 84, nu: 34, col: (u, c) => hard(i * 7, u, c), gl: 0.85 }); });
    /* Kopf: dunkel mit hellen Flecken, oben abgeflacht */
    capsule(K, ax, -0.012, 0.108, 6.5, 5.2, 5.0, (a, c, sn) => { const v = abs(c); let q = vmix(O, M, 0.35 + 0.5 * noise(a * 5, c * 6, 7)); if (sn < -0.2) return vmix(q, A, 0.4); q = vmix(q, P, 0.70 * gauss(a, 0.52, 0.07) * gauss(v, 0.26, 0.08) + 0.65 * gauss(a, 0.74, 0.06) * gauss(v, 0, 0.10) + 0.5 * gauss(a, 0.28, 0.06) * gauss(v, 0, 0.12)); q = vmix(q, P, 0.75 * gauss(a, 0.40, 0.11) * gauss(v, 0.90, 0.16)); return vmix(q, D, 0.7 * sm(0.92, 1, a) + 0.5 * (1 - sm(0.02, 0.12, a))); }, 0.85);
    for (const s of [1, -1]) dot(K, ax.at(0.036), 1.5, s * 5.95, 0, 0.85); jaws(K, ax, -0.006, -1.5, 2.4, 2.8, 1.3);
    own("head"); hairs(K, 70, z => { const h = z() * PI, q = ax.at(0.01 + 0.09 * z()); return [put(q, 4.8 * sin(h), 6.0 * cos(h)), norm([-0.5, sin(h), cos(h)]), 1.4 + 1.8 * z()]; }, k => vmix(P, D, k), 0.055);
    /* Beine */
    const col = { f: (t, c) => vmix(vmix(A, O, 0.2 + 0.5 * noise(t * 7, c * 3, 2)), D, 0.75 * sm(0.88, 0.97, t) + 0.5 * (1 - sm(0.02, 0.10, t))), t: t => vmix(vmix(A, P, 0.35), D, 0.7 * (1 - sm(0.04, 0.14, t)) + 0.6 * sm(0.88, 1, t)), s: t => vmix(vmix(A, P, 0.3), M, 0.65 * t) };
    for (const s of [1, -1]) [[0.14, 0.92, 2.2], [0.235, 1.02, 2.35], [0.33, 1.06, 2.4]].forEach(([f, m, wf], n) => { const q = ax.at(f), h = put(q, -4.6, 5.0), k = [q.p[0] - 1.6 + n * 0.6, max(h[1] + 0.6, -0.2), 13.0 * m], a = [q.p[0] - 6 + n * 0.4, -4, 16.2 * m], t = [q.p[0] - 10 + n * 0.4, 0, 16.4 * m]; leg(K, { s, n, wob: 0.8, cox: put(q, -3.0, 3.4), hip: h, knee: k, ank: a, toe: t, wf, tf: 1.9, rt: 1.3, rs: 0.95, heel: 0.5, claws: 1, cl: 2.9, cr: 0.6, bow: 0.4, col, hair: { f: 44, t: 30, l: 2.2, lt: 1.8, c: k => vmix(P, D, k), w: 0.06 } }); });
    /* Kiemen: verzweigte weiße Büschel am Bauch, Brustringe 2 und 3 und Hinterleib 1 bis 7 */
    for (const s of [1, -1]) for (const [f, S] of [[0.25, 0.75], [0.345, 0.85], [0.405, 1], [0.472, 1.05], [0.542, 1.05], [0.612, 1.0], [0.682, 0.95], [0.752, 0.85], [0.82, 0.65]]) { own("gills"); const q = ax.at(f), w = f < 0.37 ? wT(f) : wA(f); for (const [h, m] of [[-0.42, 1], [-0.95, 0.9]]) { const O0 = put(q, w * 0.84 * sin(h), s * w * 0.97 * cos(h)), d0 = norm(add(add(q.u.map(x => x * (sin(h) - 0.25)), q.z, s * cos(h)), q.d, 0.25)), l0 = 2.6 * S; solid(tube(curve([add(O0, d0, -0.5), add(O0, d0, l0 * 0.5), add(add(O0, d0, l0), [0, -0.5, 0])], 6), t => 0.50 * (1 - 0.6 * t), 7, () => lin("#b3a88c")), "cuti");
      const b2 = K.B("mara"); for (let i = 0; i < 34; i++) { const g = norm(add(add(d0, [r() - 0.4, r() - 0.75, r() - 0.5], 1.7), q.d, 0.25)), l = (2.0 + 2.4 * r()) * S * m, p = add(O0, d0, l0 * (0.2 + 0.8 * r())), wv = [(r() - 0.4) * 1.2, -0.6 * r() - 0.2, (r() - 0.5) * 1.2]; b2.strand([p, add(p, g, l * 0.4), add(add(p, g, l * 0.75), wv, 0.4), add(add(p, g, l), wv, 1)], t => 0.21 * (1 - 0.5 * t), vmix(lin("#e4dcc8"), lin("#a39a80"), r()), t => 0.6 + 0.4 * t, r()); } } }
    /* Nachschieber mit Haken und Haarfächer */
    for (const s of [1, -1]) { own("prolegs"); const q = ax.at(0.94), p0 = put(q, -1.0, s * 2.7), p1 = add(p0, [4.6, -2.6, s * 2.4]), p2 = add(p1, [5.2, -2.4, s * 1.4]); p2[1] = ground(p2[0], p2[2]) + 1.4; p1[1] = mix(p0[1], p2[1], 0.45) + 0.6; bar(K, [p0, vmix(p0, p1, 0.5), p1], { w: t => 2.7 - 0.5 * t, nu: 20, nv: 20, col: (t, c) => vmix(H, V, 0.3 + 0.5 * noise(t * 5, c * 3, 3)) }); bar(K, [add(p1, sub(p2, p1), -0.15), vmix(p1, p2, 0.5), p2], { w: t => 2.2 - 0.6 * t, nu: 24, nv: 20, gl: 0.85, col: (t, c) => vmix(vmix(A, P, 0.4 * noise(t * 5, c * 4, 4)), M, 0.6 * (1 - sm(0.04, 0.2, t))) });
      const e = norm(sub(p2, p1)); own("hooks"); solid(tube(curve([add(p2, e, -0.8), add(add(p2, e, 1.4), [0, 0.5, 0]), add(add(p2, e, 3.0), [0, -0.3, 0]), add(add(p2, e, 3.2), [0, -2.0, 0])], 8), t => 0.98 * (1 - 0.82 * t), 12, t => vmix(lin("#5e2c0c"), lin("#150905"), sm(0.1, 0.9, t)), 1.6), "cuti");
      own("fan"); const F0 = add(vmix(p1, p2, 0.55), [0, 1.5, 0]); hairs(K, 130, z => { const a = (z() - 0.5) * 1.5, g = norm([0.95 * cos(a), 0.42 + 0.5 * z(), s * 0.25 + sin(a)]); return [add(F0, [(z() - 0.5) * 1.2, 0, (z() - 0.5) * 1.2]), g, 9 + 6 * z()]; }, k => vmix(lin("#6b5230"), lin("#c9b483"), k), 0.075, [0.25, -0.12, 0]); }
    return { K };
  }
  InsectModel.enlist("hydropsyche", { make: hydropsyche, box: [-12, -26, 116, 26], home: [-0.42, 0.26], lim: [-0.06, 1.40], scene: "creek", deep: 30,
    marks: { nota: [26, 15.5, 3, -0.15, 0.55, 2.8], body: [60, 18, 1, 0.05, 0.45, 1.9], head: [5, 3, 5, -0.75, 0.35, 3.6], gills: [52, 1.5, 9, -0.05, 0.10, 2.6], legs: [20, 0, 14, -0.3, 0.40, 2.8], fan: [111, 6, 4, 0.55, 0.45, 2.8] } });

  /* Köcherbauer (Limnephilidae): Kopf, Halsschild und Beine schauen aus einer Röhre aus Steinchen */
  function limnephilid() {
    const K = kit(61), { r, own, solid } = K, D = lin("#0f0906"), M = lin("#2f1c11"), O = lin("#4d2f1a"), A = lin("#7f5a30"), P = lin("#b8965e"), V = lin("#b7ac86"); stone(K);
    const ax = axis([[1, 1.6, 1.4], [12, 3.8, 0.8], [25, 5.0, 0], [48, 4.4, -0.8], [74, 3.0, 0.4], [101, 0.8, 3.0]]), F0 = 0.245, RC = f => mix(10.6, 7.2, sm(F0, 1, f)) - 0.6 * gauss(f, F0, 0.05);
    /* Rumpf im Köcher, vorn sichtbar */
    own("body"); trunk(K, ax, { b: [0.095, 0.18, 0.265, 0.40], per: 24, nv: 64, k: 2, gl: 0.45, W: f => mix(5.6, 8.4, sm(0.09, 0.30, f)), T: f => mix(5.0, 7.4, sm(0.09, 0.30, f)), B: f => mix(4.6, 7.2, sm(0.09, 0.30, f)), prof: s => 0.93 + 0.07 * sin(PI * s), col: (k, s, c, sn) => vmix(V, A, 0.2 + 0.4 * noise(k * 2 + s * 3, c * 5, 2)) });
    const hard = (n, u, c) => { const v = abs(c); let q = vmix(O, M, 0.3 + 0.6 * noise(u * 5 + n, c * 6, 2)); q = vmix(q, D, 0.75 * sm(0.58, 0.72, noise(u * 11 + n, c * 13, 5))); return vmix(q, D, 0.85 * max(sm(0.86, 0.97, u), sm(0.90, 0.98, v)) + 0.6 * gauss(v, 0, 0.025) + 0.5 * gauss(u, 0.34, 0.04) * (n < 1 ? 1 : 0)); }, wT = f => mix(5.6, 8.2, sm(0.09, 0.30, f));
    [["nota", 0.100, 0.182], ["nota", 0.190, 0.262]].forEach(([n, f0, f1], i) => { own(n); saddle(K, ax, { f0, f1, span: 1.60, W: wT, T: f => wT(f) * 0.90, k: 2, pw: 0.5, lift: 0.7, nv: 80, nu: 34, col: (u, c) => hard(i * 7, u, c), gl: 0.85 }); });
    capsule(K, ax, -0.004, 0.110, 5.4, 5.2, 4.6, (a, c, sn) => { const v = abs(c); let q = vmix(O, M, 0.3 + 0.5 * noise(a * 5, c * 6, 7)); q = vmix(q, D, 0.75 * sm(0.55, 0.70, noise(a * 12, c * 13, 9)) + 0.55 * gauss(v, 0.30, 0.08) * gauss(a, 0.5, 0.25)); q = vmix(q, P, 0.65 * gauss(a, 0.40, 0.10) * gauss(v, 0.88, 0.15) + 0.35 * gauss(a, 0.62, 0.07) * gauss(v, 0, 0.12)); return vmix(q, D, 0.6 * sm(0.92, 1, a)); }, 0.85);
    for (const s of [1, -1]) dot(K, ax.at(0.040), 1.4, s * 4.95, 0, 0.78); jaws(K, ax, 0.0, -1.7, 2.0, 2.4, 1.15);
    own("head"); hairs(K, 60, z => { const h = z() * PI, q = ax.at(0.01 + 0.22 * z()); return [put(q, 5.4 * sin(h), 5.8 * cos(h)), norm([-0.5, sin(h), cos(h)]), 2 + 2.6 * z()]; }, () => D, 0.055);
    /* Beine: das vorderste Paar kurz, die beiden anderen lang */
    const col = { f: (t, c) => vmix(vmix(M, O, 0.3 + 0.6 * noise(t * 7, c * 3, 2)), D, 0.8 * sm(0.80, 0.94, t) + 0.3 * (1 - sm(0.02, 0.12, t))), t: t => vmix(vmix(O, A, 0.35), D, 0.85 * (1 - sm(0.04, 0.20, t)) + 0.8 * sm(0.62, 0.95, t)), s: t => vmix(vmix(O, A, 0.3), D, 0.35 + 0.6 * t) };
    const LG = [[0.145, { knee: [6.5, 1.2, 12.5], ank: [0.0, -4, 13.8], toe: [-3.6, 0, 12.6] }, 2.3, 1.7], [0.215, { knee: [16, 4.6, 22], ank: [6.0, -4, 31], toe: [-0.5, 0, 33.5] }, 2.3, 1.3], [0.250, { knee: [27, 5.0, 24], ank: [24, -4, 36.5], toe: [18.5, 0, 41] }, 2.3, 1.3]];
    for (const s of [1, -1]) LG.forEach(([f, q, wf, tf], n) => { const h = put(ax.at(f), -3.6, 0); leg(K, { s, n, wob: 1.2, cox: [h[0] + 0.6, h[1] + 1.0, 3.6], hip: [h[0], h[1], 6.2], ...q, wf, tf, rt: 1.1, rs: 0.80, heel: 0.6, claws: 1, cl: 2.8, cr: 0.5, bow: 0.8, col, hair: { f: 26, t: 26, l: 2.2, lt: 1.5, c: k => vmix(D, A, 0.6 * k), w: 0.06 } }); });
    /* Köcher: Röhre aus Seide, außen mit Steinchen besetzt */
    own("case"); const silk = lin("#1d150d");
    solid(sheet(70, 60, (u, v) => { const f = mix(F0 + 0.004, 0.995, u), R = RC(f) - 1.0, h = v * TAU; return [put(ax.at(f), R * sin(h), R * cos(h)), vmix(silk, lin("#4a3b26"), noise(u * 20, v * 14, 2)), 0.3]; }, true), "cuti");
    solid(sheet(20, 60, (u, v) => { const f = mix(F0 + 0.004, F0 + 0.10, u), R = mix(RC(F0) - 1.0, 7.4, u), h = v * TAU; return [put(ax.at(f), R * sin(h), R * cos(h)), silk, 0.4]; }, true), "cuti");
    solid(tube(Array.from({ length: 41 }, (_, i) => { const h = i / 40 * TAU, R = RC(F0) - 0.6; return put(ax.at(F0), R * sin(h), R * cos(h)); }), () => 0.55, 8, () => lin("#2a1f13")), "cuti");
    { const L = [], rows = 21; for (let i = 0; i < rows; i++) { const f = mix(F0 + 0.012, 0.985, i / (rows - 1)), R = RC(f), n = Math.round(TAU * R / 3.9); for (let j = 0; j < n; j++) { const h = (j + (i % 2) * 0.5 + 0.35 * (r() - 0.5)) / n * TAU, g = f + 0.010 * (r() - 0.5), q = ax.at(g), k = add(q.u.map(x => x * sin(h)), q.z, cos(h)); L.push({ p: add(q.p, k, R - 0.35 + 0.5 * r()), r: 1.75 + 0.75 * r(), n: k }); } }
      for (let i = 0; i < 230; i++) { const f = mix(F0 + 0.005, 0.99, r()), h = r() * TAU, q = ax.at(f), k = add(q.u.map(x => x * sin(h)), q.z, cos(h)); L.push({ p: add(q.p, k, RC(f) - 0.2 + 0.3 * r()), r: 0.55 + 0.5 * r(), n: k }); }
      pebbles(K, L, { flat: 0.55, nu: 8, nv: 11 }); }
    /* hinteres Ende: enge Öffnung in einem Deckel aus Seide */
    own("rear"); { const q = ax.at(0.992), R = RC(1) - 0.7; solid(sheet(16, 40, (u, v) => { const h = v * TAU, k = mix(0.30, 1, u); return [put(q, k * R * sin(h), k * R * cos(h), 0.9 * (1 - u)), vmix(lin("#3a2c1b"), lin("#6a5638"), noise(u * 6, v * 12, 3)), 0.4]; }), "cuti"); solid(sheet(4, 24, (u, v) => { const h = v * TAU; return [put(q, u * 0.32 * R * sin(h), u * 0.32 * R * cos(h), 0.1), lin("#040302"), 0]; }), "cuti"); }
    return { K };
  }
  InsectModel.enlist("limnephilid", { make: limnephilid, box: [-12, -30, 106, 22], home: [-0.62, 0.42], lim: [0.0, 1.45], scene: "creek", deep: 42,
    marks: { case: [62, 12.5, 4, -0.1, 0.55, 2.0], head: [5, 5, 4, -0.85, 0.45, 4.0], nota: [18, 11, 3, -0.35, 0.85, 3.6], legs: [18, 3, 24, -0.35, 0.55, 2.5], rear: [102, 1.5, 3, 1.05, 0.25, 3.6] } });
  /* ========== Zuckmücke: rote Larve (Chironomus) ==========
     zwölf weiche Ringe, kleine harte Kopfkapsel, vorn und hinten je ein Paar Stummelfüße mit Häkchen, am vorletzten Ring vier Schläuche, dahinter ihre Röhre aus Seide und Schlamm */
  function bloodworm() {
    const K = kit(97), { r, own, solid } = K, R = lin("#700a0a"), H = lin("#a01a14"), T = lin("#380405"), Q = lin("#bf5638"), G = lin("#2c0d0b"), D = lin("#1c0d07"), A = lin("#6e3516"), P = lin("#a8683a"); sand(K, true);
    const gy = (x, z) => sandY(x, z), ax = axis([[1, 0.4, 7.5], [9, 1.0, 6.2], [20, -0.6, 2.4], [34, -1.8, -3.0], [50, -2.2, -5.2], [66, -2.0, -2.0], [80, -1.4, 3.4], [91, -0.4, 6.0], [98, 0.8, 6.4]]);
    /* drei Brustringe, neun am Hinterleib */
    const b = [0.062, 0.125, 0.185, 0.25, 0.335, 0.42, 0.505, 0.59, 0.675, 0.76, 0.845, 0.92, 0.972], w0 = f => mix(3.3, 4.3, sm(0.05, 0.22, f)) * mix(1, 0.80, sm(0.78, 0.98, f));
    own("body");
    trunk(K, ax, { b, per: 20, nv: 72, k: 2, gl: 1.25, W: w0, T: f => w0(f) * 0.98, B: f => w0(f) * 0.98, c0: 0.22, c1: 0.45, prof: (s, k) => (k < 3 ? 0.80 + 0.20 * pow(sin(PI * clamp(0.05 + 0.90 * s, 0, 1)), 0.7) : 0.84 + 0.16 * pow(sin(PI * clamp(0.05 + 0.90 * s, 0, 1)), 0.55)) + 0.02 * sin(s * TAU * 2),
      col: (k, s, c, sn) => { const v = abs(c), n = noise(k * 1.7 + s * 2.6, c * 4, sn > 0 ? 3 : 9); let q = vmix(R, H, 0.18 + 0.55 * n + 0.18 * gauss(s, 0.5, 0.3)); q = vmix(q, G, 0.55 * gauss(v, 0, 0.16) * (sn > 0 ? 1 : 0.4) * sm(2, 4, k)); q = vmix(q, T, 0.45 * gauss(v, 0.34, 0.09) * (sn > 0 ? 1 : 0)); return vmix(q, Q, (0.30 * (1 - sm(0.02, 0.10, s)) + 0.42 * sm(0.90, 0.985, s)) * (0.6 + 0.6 * n)); } });
    /* Kopfkapsel: klein, hart und braun, mit je zwei schwarzen Augenflecken */
    capsule(K, ax, -0.006, 0.076, 3.1, 2.75, 2.5, (a, c, sn) => { const v = abs(c); let q = vmix(A, P, 0.25 + 0.5 * noise(a * 5, c * 5, 7)); q = vmix(q, D, 0.75 * sm(0.90, 0.98, a) + 0.45 * (1 - sm(0.03, 0.16, a)) + 0.30 * gauss(v, 0, 0.10) * (sn > 0 ? 1 : 0)); return q; }, 1.1);
    for (const s of [1, -1]) { dot(K, ax.at(0.030), 1.15, s * 2.72, 0, 0.60); dot(K, ax.at(0.040), 0.30, s * 2.98, 0, 0.42); own("head"); solid(tube(curve([put(ax.at(0.004), 0.9, s * 1.5), put(ax.at(0.004), 1.2, s * 1.8, -1.1), put(ax.at(0.004), 1.3, s * 2.0, -2.2)], 6), t => 0.24 * (1 - 0.75 * t) + 0.03, 8, t => vmix(P, D, 0.5 * t), 1), "cuti"); }
    jaws(K, ax, 0.004, -1.1, 1.0, 1.5, 0.62);
    /* vorderes Paar Stummelfüße mit einem Kranz feiner Häkchen */
    const foot = (q, y, z, dir, L, W, n, c1) => { own("prolegs"); const p0 = put(q, y, z), e = norm(dir), p1 = add(p0, e, L); bar(K, [add(p0, e, -1.2), add(p0, e, L * 0.45), p1], { w: t => W * (1.08 - 0.30 * t), nu: 22, nv: 20, gl: 1.2, col: (t, c) => vmix(vmix(R, H, 0.45 + 0.4 * noise(t * 5, c * 3, n)), Q, 0.65 * sm(0.55, 0.95, t)) }); const sd = norm(cross(e, UP)), up = norm(cross(sd, e)); own("hooks"); for (let i = 0; i < c1; i++) { const h = i / c1 * TAU, o = add(sd.map(v => v * cos(h)), up, sin(h)), g = add(add(p1, o, W * 0.52), e, -0.15); solid(tube(curve([g, add(add(g, e, 0.75), o, 0.28), add(add(g, e, 0.95), o, 0.95)], 5), t => 0.20 * (1 - 0.8 * t) + 0.02, 6, t => vmix(lin("#7a4316"), D, t), 1.4), "cuti"); } return p1; };
    for (const s of [1, -1]) foot(ax.at(0.098), -2.4, s * 1.5, add(add(ax.at(0.098).u.map(v => -v), ax.at(0.098).d, -0.55), ax.at(0.098).z, s * 0.38), 2.7, 1.25, 3, 14);
    /* hinteres Paar */
    for (const s of [1, -1]) foot(ax.at(0.955), -1.5, s * 1.7, add(add(ax.at(0.955).d, ax.at(0.955).u, -0.75), ax.at(0.955).z, s * 0.35), 4.6, 1.35, 5, 13);
    /* Schläuche: vier am elften Ring unten, ein kurzes Paar am zehnten, vier kleine am Ende */
    const hose = (q, y, z, dir, L, W, sag) => { const p = put(q, y, z), e = norm(dir), m = add(add(p, e, L * 0.5), [0, 0, 0]), t2 = add(add(p, norm(add(e, ax.at(0.9).d, 0.55)), L), [0, sag, 0]); const g = gy(t2[0], t2[2]) + W; t2[1] = max(t2[1], g); m[1] = max(m[1], gy(m[0], m[2]) + W); solid(tube(curve([add(p, e, -1), add(p, e, L * 0.2), m, t2], 9), t => W * (1.02 - 0.30 * t) * sqrt(max(0.02, 1 - pow(t, 9))), 12, t => vmix(vmix(R, H, 0.7), Q, 0.10 + 0.35 * t), 1.2), "cuti"); };
    own("tubes"); { const q = ax.at(0.885), q2 = ax.at(0.905), q3 = ax.at(0.80), o = (q, d, u, z) => add(add(q.d.map(v => v * d), q.u, u), q.z, z); for (const s of [1, -1]) { hose(q, -2.0, s * 2.7, o(q, -0.45, -0.35, s * 1.0), 10.5, 0.78, -1.6); hose(q2, -1.8, s * 2.7, o(q2, 0.75, -0.30, s * 1.0), 9.2, 0.74, -1.2); hose(q3, -1.5, s * 3.6, o(q3, 0.25, -0.35, s), 2.6, 0.62, -0.4); } }
    own("anal"); { const q = ax.at(0.968); for (const s of [1, -1]) for (const y of [0.3, 1.7]) hose(q, y, s * 1.0, add(add(q.d.map(v => v), q.u, y > 1 ? 0.55 : 0.05), q.z, s * 0.45), 2.9, 0.62, 0); }
    /* Borstenpinsel am Rücken des letzten Rings */
    own("tuft"); { const q = ax.at(0.945); for (const s of [1, -1]) { const p = put(q, 3.1, s * 1.1); solid(tube([p, add(p, q.u, 1.0)], () => 0.42, 9, () => A, 1), "cuti"); hairs(K, 9, z => [add(p, q.u, 0.9), norm(add(add(q.u, q.d, 0.35 + 1.1 * z()), q.z, s * (z() - 0.35))), 5 + 2.5 * z()], k => vmix(D, A, k), 0.09); } }
    hairs(K, 60, (z, i) => { const k = 3 + i % 9, f = mix(b[k], b[k + 1], 0.3 + 0.5 * z()), h = PI * z(), q = ax.at(f), w = w0(f) * 0.97; return [put(q, w * sin(h), w * cos(h)), norm(add(q.u.map(v => v * sin(h)), q.z, cos(h))), 0.9 + 1.0 * z()]; }, k => vmix(Q, A, k), 0.045);
    /* Röhre aus Seide und Schlamm: offen, rau, halb im Grund */
    own("tube"); { const C = curve([[112, -5.6, -13], [96, -4.8, -21], [74, -4.6, -25.5], [48, -5.0, -26], [22, -9.5, -22], [8, -19, -18]], 20), n = C.length - 1, m0 = lin("#4a3f2c"), m1 = lin("#756647"), m2 = lin("#241c12");
      const at = t => { const x = clamp(t, 0, 1) * n, i = min(n - 1, floor(x)); return { p: vmix(C[i], C[i + 1], x - i), d: norm(sub(C[min(n, i + 2)], C[max(0, i - 1)])) }; };
      const wall = (R0, gl, inn) => sheet(150, 64, (u, v) => { const q = at(u), sd = norm(cross(q.d, UP)), up = norm(cross(sd, q.d)), h = v * TAU, g = noise(u * 26, cos(h) * 2.4, sin(h) * 2.4), g2 = noise(u * 70, cos(h) * 6, sin(h) * 6), W = R0 * (1 + (inn ? 0 : 0.30 * (g - 0.5) + 0.16 * (g2 - 0.5))) * (1 - 0.15 * u); let c = inn ? m2 : vmix(vmix(m0, m1, g * 1.2 - 0.1), m2, 0.55 * sm(0.55, 0.75, g2)); return [add(add(q.p, sd, W * cos(h)), up, W * sin(h)), c, 0.1]; }, true);
      solid(wall(6.4, 0.1, false), "stone"); { const g = wall(5.4, 0.1, true); for (let k = 0; k < g.i.length; k += 3) { const t = g.i[k]; g.i[k] = g.i[k + 1]; g.i[k + 1] = t; } solid(g, "stone"); }
      /* Rand der Öffnung */
      const q = at(0), sd = norm(cross(q.d, UP)), up = norm(cross(sd, q.d)), L = []; for (let i = 0; i <= 40; i++) { const h = i / 40 * TAU; L.push(add(add(q.p, sd, 5.9 * cos(h)), up, 5.9 * sin(h))); } solid(tube(L, f => 0.75 + 0.35 * (noise(f * 18, 2, 5) - 0.5), 9, f => vmix(m0, m1, noise(f * 14, 1, 1)), 0.1), "stone");
      pebbles(K, Array.from({ length: 90 }, () => { const u = 0.02 + 0.96 * r(), h = PI * (0.02 + 0.96 * r()), q = at(u), sd = norm(cross(q.d, UP)), up = norm(cross(sd, q.d)), n = add(sd.map(v => v * cos(h)), up, sin(h)); return { p: add(q.p, n, 6.3 * (1 - 0.15 * u)), r: 0.45 + 0.85 * r() * r(), n }; }), { nu: 6, nv: 8 }); }
    return { K };
  }
  InsectModel.enlist("bloodworm", { make: bloodworm, box: [-4, -15, 110, 15], home: [-0.40, 0.62], lim: [0.06, 1.45], scene: "creek", deep: 46,
    marks: { head: [3, 1, 7.6, -0.9, 0.45, 5.0], prolegs: [8, -3, 8.6, -0.55, 0.22, 5.0], body: [50, 2.4, -4.4, 0.0, 0.62, 2.0], tubes: [84, -3, 12, 0.10, 0.60, 3.8], rear: [100, -2, 9, 0.65, 0.40, 4.2], tube: [70, 1.2, -24, -0.10, 0.62, 2.0] } });

  InsectModel.MADE = Object.assign(InsectModel.MADE || {}, { burrower, perla });
})();
