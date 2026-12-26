"use strict";
/* Bindetechniken Schritt für Schritt am Bindestock, gezeichnet mit der Bühne der Fliegen (fly-render.js: Fasern, Metall, Licht, weiche Schatten).
   Jede Technik ist eine Funktion von p: ganze Zahl = Schritt, Nachkommastellen = Fortschritt im Schritt. Alles wird je Bild neu gerechnet, dadurch
   lässt sich frei vor- und zurückspulen. Maße wie in fly-model.js: Schenkel 0 (Öhr) bis 100 auf der x-Achse, y nach oben, z zum Betrachter.
   Rechnet mit dem Öhr links und spiegelt beim Zeichnen: Rechtshänder sehen das Öhr rechts, der Faden läuft oben herum vom Körper weg. */
window.TIE3D = (function () {
  const T3 = THREE, FM = FlyModel, FR = FlyRender, PI = Math.PI, TAU = PI * 2, lin = FM.lin;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const add = (a, b, s) => { s = s == null ? 1 : s; return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }, sub = (a, b) => add(a, b, -1), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), norm = a => mul(a, 1 / (len(a) || 1)), vmix = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], TH = 1.35, C = {th: lin("#ea6f26"), th2: lin("#3f9bd8"), gsp: lin("#f1ece0"), olive: lin("#7f8440"), tan: lin("#b98d55"), brown: lin("#6f4526"), cream: lin("#eadfc2"), grey: lin("#8d8f8e"), white: lin("#f3f1ea"), black: lin("#26262a")};
  const shade = (c, r, k) => mul(c, 1 + (r - .5) * (k == null ? .5 : k));

  /* ---------- Sammler: Fasern je Material, feste Teile je Oberfläche; jedes Bild von vorn gefüllt ---------- */
  const grow = (a, n, T) => { if (a.length >= n) return a; const b = new T(n); b.set(a); return b; };
  class Fib {
    constructor(name, sc) { this.P = new Float32Array(0); this.T = new Float32Array(0); this.A = new Float32Array(0); this.O = new Float32Array(0); this.C = new Float32Array(0); this.I = new Uint32Array(0); this.g = new T3.BufferGeometry(); this.m = FR.KIT.fib(this.g, name); this.sc = sc; this.cap = [-1, -1]; this.zero(); sc.add(this.m); }
    zero() { this.v = this.i = 0; }
    /* Faser durch pts; w Breite, c Farbe, o Verdeckung (Zahl oder Funktion von 0 bis 1) */
    add(pts, w, c, o, rnd) {
      const n = pts.length, b = this.v; if (n < 2) return; const N = b + n * 2; if (this.O.length < N) { const z = Math.ceil(N * 1.6) + 128; this.P = grow(this.P, z * 3, Float32Array); this.T = grow(this.T, z * 3, Float32Array); this.A = grow(this.A, z * 4, Float32Array); this.O = grow(this.O, z, Float32Array); this.C = grow(this.C, z * 3, Float32Array); } if (this.I.length < this.i + (n - 1) * 6) this.I = grow(this.I, Math.ceil((this.i + n * 6) * 1.6) + 384, Uint32Array);
      const {P, T, A, O, C: K, I} = this; if (rnd == null) rnd = .5;
      for (let k = 0; k < n; k++) {
        const f = k / (n - 1), q = pts[k], a = pts[k ? k - 1 : 0], d = pts[k < n - 1 ? k + 1 : k]; let tx = d[0] - a[0], ty = d[1] - a[1], tz = d[2] - a[2]; const l = Math.hypot(tx, ty, tz) || 1, wd = typeof w === "function" ? w(f) : w, oo = o == null ? 1 : typeof o === "function" ? o(f) : o, cc = typeof c === "function" ? c(f) : c; tx /= l; ty /= l; tz /= l;
        for (let s = 0; s < 2; s++) { const j = b + k * 2 + s, j3 = j * 3, j4 = j * 4; P[j3] = q[0]; P[j3 + 1] = q[1]; P[j3 + 2] = q[2]; T[j3] = tx; T[j3 + 1] = ty; T[j3 + 2] = tz; A[j4] = s * 2 - 1; A[j4 + 1] = wd; A[j4 + 2] = f; A[j4 + 3] = rnd; O[j] = oo; K[j3] = cc[0]; K[j3 + 1] = cc[1]; K[j3 + 2] = cc[2]; }
        if (k < n - 1) { const j = b + k * 2; I[this.i++] = j; I[this.i++] = j + 1; I[this.i++] = j + 2; I[this.i++] = j + 1; I[this.i++] = j + 3; I[this.i++] = j + 2; }
      }
      this.v = N;
    }
    flush() { put(this, [["position", "P", 3], ["aT", "T", 3], ["aA", "A", 4], ["aO", "O", 1], ["aC", "C", 3]]); }
  }
  function put(S, L) {
    const g = S.g; if (S.cap[0] !== S.P.length || S.cap[1] !== S.I.length) { g.dispose(); L.forEach(([n, k, z]) => { const a = new T3.BufferAttribute(S[k], z); a.setUsage(T3.DynamicDrawUsage); g.setAttribute(n, a); }); const ix = new T3.BufferAttribute(S.I, 1); ix.setUsage(T3.DynamicDrawUsage); g.setIndex(ix); S.cap = [S.P.length, S.I.length]; }
    else { L.forEach(([n]) => { g.attributes[n].needsUpdate = true; }); g.index.needsUpdate = true; } g.setDrawRange(0, S.i); S.m.visible = S.i > 0;
  }
  class Sol {
    constructor(o, sc) { this.P = new Float32Array(0); this.N = new Float32Array(0); this.U = new Float32Array(0); this.I = new Uint32Array(0); const l = []; FR.KIT.solid({geo: {p: [0, 0, 0], n: [0, 1, 0], u: [0, 0], i: [0, 0, 0]}, mat: o.mat, color: lin(o.color), stripe: o.stripe}, l, o.big); this.m = l[0]; this.g = this.m.geometry; this.cap = [-1, -1]; this.zero(); sc.add(this.m); }
    zero() { this.v = this.i = 0; }
    /* Netz einsetzen; f = [Ursprung, Achse x, y, z, Größe] oder nichts */
    add(G, f) {
      const n = G.p.length / 3, b = this.v, N = b + n; if (this.P.length < N * 3) { const z = Math.ceil(N * 1.6) + 128; this.P = grow(this.P, z * 3, Float32Array); this.N = grow(this.N, z * 3, Float32Array); this.U = grow(this.U, z * 2, Float32Array); } if (this.I.length < this.i + G.i.length) this.I = grow(this.I, Math.ceil((this.i + G.i.length) * 1.6) + 384, Uint32Array); const {P, N: M, U, I} = this;
      for (let k = 0; k < n; k++) { const j = (b + k) * 3, q = k * 3; if (f) { const s = f[4] || 1; for (let a = 0; a < 3; a++) { P[j + a] = f[0][a] + s * (G.p[q] * f[1][a] + G.p[q + 1] * f[2][a] + G.p[q + 2] * f[3][a]); M[j + a] = G.n[q] * f[1][a] + G.n[q + 1] * f[2][a] + G.n[q + 2] * f[3][a]; } } else for (let a = 0; a < 3; a++) { P[j + a] = G.p[q + a]; M[j + a] = G.n[q + a]; } U[(b + k) * 2] = G.u[k * 2]; U[(b + k) * 2 + 1] = G.u[k * 2 + 1]; }
      for (let k = 0; k < G.i.length; k++) I[this.i++] = b + G.i[k]; this.v = N;
    }
    /* runder Strang durch pts; das Muster läuft mit der Länge, damit es beim Wickeln stehen bleibt */
    tube(pts, r, sides) {
      const L = [pts[0]]; for (let k = 1; k < pts.length; k++) { const a = L[L.length - 1], b = pts[k]; if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 1e-3) L.push(b); } const n = L.length, m = (sides = sides || 8) + 1; if (n < 2) return;
      const b0 = this.v, N = b0 + (n + 2) * m, ni = this.i + (n + 1) * sides * 6; if (this.P.length < N * 3) { const z = Math.ceil(N * 1.6) + 128; this.P = grow(this.P, z * 3, Float32Array); this.N = grow(this.N, z * 3, Float32Array); this.U = grow(this.U, z * 2, Float32Array); } if (this.I.length < ni) this.I = grow(this.I, Math.ceil(ni * 1.6) + 384, Uint32Array);
      const {P, N: M, U, I} = this; let u = null, s = 0, v = b0;
      for (let k = -1; k <= n; k++) {
        const i = clamp(k, 0, n - 1), q = L[i], t = norm(sub(L[Math.min(n - 1, i + 1)], L[Math.max(0, i - 1)])), cap = k < 0 ? -1 : k === n ? 1 : 0; if (k > 0 && k < n) s += len(sub(q, L[k - 1])); if (!u) u = Math.abs(t[1]) < .9 ? Y : X; let c = cross(t, u); if (len(c) < 1e-3) c = cross(t, Math.abs(t[1]) < .9 ? Y : X); c = norm(c); u = norm(cross(c, t));
        for (let j = 0; j < m; j++) { const h = j / sides * TAU, a = Math.cos(h), b = Math.sin(h), v3 = v * 3; for (let e = 0; e < 3; e++) { const d = c[e] * a + u[e] * b; P[v3 + e] = q[e] + (cap ? 0 : d * r); M[v3 + e] = cap ? t[e] * cap : d; } U[v * 2] = s / 210; U[v * 2 + 1] = j / sides + s * .22; v++; }
      }
      for (let k = 0; k <= n; k++) for (let j = 0; j < sides; j++) { const a = b0 + k * m + j, b = a + m; I[this.i++] = a; I[this.i++] = a + 1; I[this.i++] = b; I[this.i++] = b; I[this.i++] = a + 1; I[this.i++] = b + 1; } this.v = N;
    }
    flush() { put(this, [["position", "P", 3], ["normal", "N", 3], ["aU", "U", 2]]); }
  }
  /* Drehkörper um x: r(t); a0..a1 = Ausschnitt */
  function turn(x0, x1, r, seg, sides, a0, a1) {
    const p = [], n = [], u = [], ix = []; seg = seg || 24; sides = sides || 28; a0 = a0 || 0; a1 = a1 == null ? TAU : a1; const h = 1e-3;
    for (let k = 0; k <= seg; k++) { const t = k / seg, x = mix(x0, x1, t), q = r(t), d = (r(Math.min(1, t + h)) - r(Math.max(0, t - h))) / ((Math.min(1, t + h) - Math.max(0, t - h)) * (x1 - x0)), l = Math.hypot(1, d); for (let j = 0; j <= sides; j++) { const f = mix(a0, a1, j / sides), c = Math.cos(f), s = Math.sin(f); p.push(x, q * c, q * s); n.push(-d / l, c / l, s / l); u.push(t, j / sides); } }
    for (let k = 0; k < seg; k++) for (let j = 0; j < sides; j++) { const a = k * (sides + 1) + j, b = a + sides + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } return {p, n, u, i: ix};
  }
  const cat = (P, k) => { const o = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, g = q => P[clamp(q, 0, P.length - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push([0, 1, 2].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); } o.push(P[P.length - 1]); return o; };
  const frameOf = (d, up) => { const a = norm(d); let b = cross(up || X, a); b = len(b) < .05 ? norm(cross(Z, a)) : norm(b); return [a, norm(cross(a, b)), b]; };

  /* ---------- Werkzeug: Netze einmal rechnen, Achse x zeigt vom Haken weg ---------- */
  const TOOL = {};
  const tool = (k, f) => TOOL[k] || (TOOL[k] = f());
  const bobbin = () => tool("bob", () => ({tube: turn(0, 36, t => t < .04 ? 1.5 + 6 * (.04 - t) : 1.55, 18, 16), wire: [1, -1].map(s => FM.sweep(cat([[34, 0, 0], [40, s * 3, 0], [48, s * 10.5, 0], [70, s * 11, 0], [73, s * 9, 0]], 7), 1, 8)), spool: turn(-9, 9, t => 8.4, 2, 26), rim: [turn(-10, -8.6, t => 10, 1, 26), turn(8.6, 10, t => 10, 1, 26)]}));
  function drawBob(G, o, d, c) {
    const B = bobbin(), [a, b, n] = frameOf(d), f = [o, a, b, n]; G.s("steel").add(B.tube, f); B.wire.forEach(w => G.s("steel").add(w, f));
    const s = [add(o, a, 62), b, a, n]; G.s("spool" + (c === C.gsp ? "w" : c === C.th2 ? "b" : "")).add(B.spool, s); B.rim.forEach(w => G.s("dark").add(w, s));
  }
  const drawPliers = (G, o, d, up) => { const g = tool("pli", () => [1, -1].map(s => FM.sweep(cat([[-3, s * .55, 0], [8, s * .8, 0], [16, s * 4.6, 0], [24, s * 6, 0], [31, s * 4.4, 0], [34, 0, 0]], 7), 1.05, 8)).concat([1, -1].map(s => turn(-4, 3.4, t => 1.25, 2, 10)))); const [a, b, n] = frameOf(d, up); g.forEach((w, i) => G.s("steel").add(w, [i > 1 ? add(o, b, i === 2 ? .7 : -.7) : o, a, b, n])); };
  const drawTwist = (G, o, d) => { const g = tool("twi", () => [FM.sweep(cat([[0, 2.2, 0], [-2.6, 1.2, 0], [-2.2, -1.6, 0], [1, -2, 0], [4, 0, 0], [26, 0, 0]], 7), .8, 8), turn(12, 22, t => 5.6 - 2 * Math.abs(t - .5), 8, 24), turn(26, 58, t => 2.7 + .8 * Math.sin(t * PI), 10, 20)]), [a, b, n] = frameOf(d), f = [o, a, b, n]; G.s("steel").add(g[0], f); G.s("brass").add(g[1], f); G.s("wood").add(g[2], f); };
  const drawHook = (G, o, d, side) => { const g = tool("whk", () => [FM.sweep(cat([[1.6, 3, 0], [-1.2, 1.6, 0], [-1.6, -1, 0], [1, -2.4, 0], [6, -1, 0], [34, 0, 0]], 7), 1.0, 8), turn(30, 64, t => 3.4 + .5 * Math.sin(t * PI), 8, 20)]), [a, b, n] = frameOf(d, side), f = [o, a, b, n]; G.s("steel").add(g[0], f); G.s("brass").add(g[1], f); };

  /* ---------- Windungen ----------
     Ruhelage: Windungszahl ganz, der Faden kommt oben herüber und hängt hinten herunter. ax = [Ursprung, Achse, oben, vorn] */
  const HOOKAX = [[0, 0, 0], X, Y, Z], PH = n => -PI / 2 - TAU * n;
  const ring = (ax, x, r, f) => { const c = r * Math.cos(f), s = r * Math.sin(f); return [0, 1, 2].map(i => ax[0][i] + ax[1][i] * x + ax[2][i] * c + ax[3][i] * s); };
  /* Gespannter Faden nimmt den kürzesten Weg um alles, was in der Windung liegt: konvexe Hülle der Querschnitte S = [[y, z, Halbachse y, Halbachse z], …],
     um t nach außen versetzt. SH = blanker Schenkel, BS = Schenkel mit Fadengrund */
  const SH = [0, 0, 1.25, 1.25], BS = [0, 0, 2.4, 2.4], HT = TH / 2 - .1, DIRS = Array.from({length: 72}, (_, i) => [Math.cos(i * TAU / 72), Math.sin(i * TAU / 72)]);
  function hull(S, t, f) { const cf = Math.cos(f), sf = Math.sin(f); let m = 1e9; for (const [a, b] of DIRS) { const k = a * cf + b * sf; if (k < .08) continue; let h = 0; for (const s of S) { const v = s[0] * a + s[1] * b + Math.sqrt(s[2] * s[2] * a * a + s[3] * s[3] * b * b); if (v > h) h = v; } h = (h + t) / k; if (h < m) m = h; } return m; }
  const over = (S, t) => (x, n, f) => hull(typeof S === "function" ? S(x, n) : S, t == null ? HT : t, f), onTop = (h, k) => [h * k, 0, TH / 2 * k, TH / 2 * k];
  /* W = [[x0, x1, Windungen, Halbmesser oder f(x, Windung, Winkel)]], N = gemachte Windungen, o.ph = Winkel am Anfang gegen die Ruhelage */
  function wind(W, N, o) {
    o = o || {}; const ax = o.ax || HOOKAX, per = o.per || 24, pts = [], dir = o.dir || 1, ph = o.ph || 0; let n0 = 0, end = null, at = null, m = 0;
    for (const [x0, x1, n, r] of W) { const k = Math.min(n, N - n0); if (k <= 0 && n0) break; const n1 = n0, st = Math.max(1, Math.ceil(Math.max(0, k) * per)); at = m => { const f = PH((n1 + m) * dir) + ph, x = mix(x0, x1, n ? m / n : 0); return {x, f, r: typeof r === "function" ? r(x, n1 + m, f) : r}; }; m = Math.max(0, k); for (let i = pts.length ? 1 : 0; i <= st; i++) { end = at(m * i / st); pts.push(ring(ax, end.x, end.r, end.f)); } end.n = n0 + m; n0 += n; if (N <= n0) break; }
    const c = Math.cos(end.f), s = Math.sin(end.f), a = at(m - .01), b = at(m + .01), t = sub(ring(ax, 0, b.r, b.f), ring(ax, 0, a.r, a.f)); end.p = pts[pts.length - 1]; end.d = norm(t); end.u = [0, 1, 2].map(i => ax[2][i] * c + ax[3][i] * s); end.ax = ax; return {pts, end};
  }
  const wound = (W, n, o) => wind(W, n, o).pts.reduce((s, q, i, a) => i ? s + len(sub(q, a[i - 1])) : 0, 0);
  const cord = (G, pts, w, c, o) => !c || c === C.th || c === C.gsp || c === C.th2 ? G.s(c === C.gsp ? "cordw" : c === C.th2 ? "cordb" : "cord").tube(pts, (w || TH) / 2, 8) : G.f("thread").add(pts, w || TH, c, o == null ? 1 : o, .5);
  /* Fadenende beim Anwinden: kommt hinten aus der ersten Windung, liegt in Höhe h oben längs und tritt bei xk unter der letzten Windung aus */
  function tagEnd(G, x0, xk, h, y, up, L, c) { const o = [[0, y, 0], X, Y, Z], b = [Math.max(xk, x0 + .6), y + h, 0], q = add(add(b, X, .5), up, 1); cord(G, cat([ring(o, x0, h, -PI / 2), ring(o, x0 - .15, h, -PI / 4), [x0 + .35, y + h, 0], b, q, add(q, up, L * .5), add(add(q, up, L), Y, -L * .06)], 5), 0, c); return add(q, up, L); }
  /* Federkiel, der eingebunden wird: m = 0 gehalten (gerade in Verlängerung der Feder), 1 = liegt an den Punkten Q am Schenkel */
  function stem(G, org, d, m, Q, L) { let s = 0, a = Q[0]; const P = Q.map((q, i) => { s += i ? len(sub(q, a)) : 1.6; a = q; return vmix(add(org, d, -s), q, m); }); if (L) P.push(add(org, d, -L)); G.f("quill").add(cat([org].concat(P), 4), 1, C.cream, 1); }
  /* gespannte Schnur: glättet die Punktfolge und schiebt sie dabei aus den Hindernissen heraus */
  function taut(P, push, it) { for (let k = 0; k < it; k++) for (let i = 1; i < P.length - 1; i++) P[i] = push(vmix(P[i], vmix(P[i - 1], P[i + 1], .5), .95)); return P; }
  /* Fadenweg der Hantelaugen, einmal gerechnet: 5 + 5 Kreuzwindungen, waagerechte Windungen, Windungen vor den Augen */
  const eyePath = (xe, yb) => tool("eyp", () => {
    const out = (p, ts, tb, te) => { for (let k = 0; k < 3; k++) { let r = Math.hypot(p[1], p[2]); if (r < 2.4 + ts) p = [p[0], p[1] * (2.4 + ts) / (r || 1), p[2] * (2.4 + ts) / (r || 1)]; const dx = p[0] - xe, dy = p[1] - yb, R = 1.7 + .5 * Math.min(1, Math.abs(p[2]) / 7) + tb; r = Math.hypot(dx, dy); if (Math.abs(p[2]) < 8 && r < R) p = [xe + dx * R / (r || 1), yb + dy * R / (r || 1), p[2]]; for (const s of [1, -1]) { const c = [xe, yb, s * 9.5], v = sub(p, c), l = len(v); if (l < 6 + te) p = add(c, v, (6 + te) / (l || 1)); } } return p; };
    const K = 14, R = 2.975, P = [], d = k => 2.8 + 1.25 * k, X0 = j => { const v = j / 2, f = j % 2, k = Math.floor(v); return j === 0 ? xe + 4 : v <= 5 ? f ? xe + d(k) : xe - d(k - 1) : f ? xe - d(k - 5) : xe + d(k - 6); };
    for (let j = 0; j < 20; j++) { const a = X0(j), b = X0(j + 1), B = j >= 10, k = Math.floor(j / 2) % 5, S = []; for (let i = 0; i <= K; i++) { const u = i / K, h = u * PI; S.push(j % 2 ? [mix(a, b, u), 10 * Math.sin(h), R * Math.cos(h)] : [mix(a, b, u), -(R + (B ? 1.1 : 0) * Math.sin(h) + .12 * k * Math.sin(h)) * Math.sin(h), -(R + (B ? 1.1 : 0) * Math.sin(h)) * Math.cos(h)]); } if (j % 2) taut(S, p => out(p, HT, HT + (B ? .95 : 0) + .22 * k, HT), 160); P.push(...(j ? S.slice(1) : S)); }
    const n1 = P.length - 1, H = [P[n1]], M = 30, T = 4.5; for (let i = 0; i <= M * T; i++) { const f = i / M * TAU, c = Math.cos(f); H.push([xe + 7.5 * c, 6.5 * c * c - .5, 4.4 * Math.sin(f)]); } H.push([xe - 7.6, 0, -R]); const lay = i => .16 * Math.floor(i / M); { for (let k = 0; k < 320; k++) for (let i = 1; i < H.length - 1; i++) H[i] = out(vmix(H[i], vmix(H[i - 1], H[i + 1], .5), .95), HT + 1.15 + lay(i), HT + 1.0 + lay(i), HT); } P.push(...H.slice(1));
    const n2 = P.length - 1; P.push(...wind([[xe - 7.6, xe - 13.6, 4, R]], 4).pts.slice(1)); return {P, n1, n2, n3: P.length - 1};
  });
  /* Faden mit Bobbin: L = freie Länge */
  function thread(G, W, N, L, o) { o = o || {}; const w = wind(W, N, o), e = w.end; cord(G, w.pts, o.w, o.c); if (L) { const d = o.d ? norm(o.d) : e.d, q = add(e.p, d, L); cord(G, [e.p, vmix(e.p, q, .5), q], o.w, o.c); if (!o.nob) drawBob(G, add(q, d, -1.5), d, o.c); } return e; }
  const total = W => W.reduce((a, w) => a + w[2], 0);

  /* ---------- Feder ----------
     o = {W, N, L Länge, bl(s 0..1) Faserlänge, c(s, Seite, Zufall) Farbe, dir Ruhelage, orb 0..1 (0 = Ruhelage, 1 = gewickelt), sweep, open, dens, mat, ax} */
  function feather(G, o) {
    const W = o.W, N = Math.max(0, o.N), w = wind(W, N, {ax: o.ax, dir: o.dir1, per: 26, ph: o.ph}), e = w.end, ax = e.ax, q = [], F = G.f(o.mat || "hackle"), B = G.f("quill"), r = FM.Rng(o.seed || 5), open = o.open == null ? 1 : o.open, sw = o.sweep || 0, D = o.dir ? norm(vmix(norm(o.dir), e.d, ease(o.orb))) : e.d;
    let sWound = 0; const A = [0]; for (let i = 1; i < w.pts.length; i++) { sWound += len(sub(w.pts[i], w.pts[i - 1])); A.push(sWound); }
    const free = Math.max(4, o.L - sWound), up0 = o.face2 || norm(add(mul(ax[1], .62), e.u, .78)), up = o.face ? norm(vmix(o.face, up0, ease(o.orb))) : up0, side0 = norm(cross(cross(D, up), D)), bend = o.bend || 0, at = s => { if (s <= sWound && N > 0) { let i = 1; while (i < A.length - 1 && A[i] < s) i++; const u = clamp((s - A[i - 1]) / ((A[i] - A[i - 1]) || 1), 0, 1), p = vmix(w.pts[i - 1], w.pts[i], u), t = norm(sub(w.pts[i], w.pts[i - 1])), rel = sub(p, ax[0]), h = rel[0] * ax[1][0] + rel[1] * ax[1][1] + rel[2] * ax[1][2]; return {p, t, u: norm(sub(rel, mul(ax[1], h))), k: 0}; } const v = s - sWound; return {p: add(add(e.p, D, v), e.u, bend * Math.sin(clamp(v / free, 0, 1) * PI)), t: D, u: e.u, k: N > 0 ? ease(v / 7) : 1}; };
    const pts = []; for (let i = 0; i <= 40; i++) pts.push(at(mix(sWound, o.L, i / 40)).p); B.add(w.pts.concat(pts), f => .95 - .55 * f, o.qc || C.cream, 1);
    const n = Math.round(o.L * (o.dens || 1.5));
    for (let i = 0; i < n; i++) for (const sd of [1, -1]) {
      const s = (i + .2 + .6 * r()) / n * o.L, z = s / o.L, r1 = r(), r2 = r(), r3 = r(), bl = o.bl(z) * (.92 + .14 * r1); if (bl < .6) continue; const a = at(s), wound = 1 - a.k;
      const splay = (.05 + .24 * r2) * sd, dw = norm(add(add(add(mul(a.u, 1), ax[1], splay + sw), a.t, .10 * (r3 - .5)), a.u, 0)), df = norm(add(mul(side0, sd * open), a.t, mix(2.2, .42, open) + .1 * r3)), d = wound > .99 ? dw : a.k > .99 ? df : norm(vmix(dw, df, a.k));
      const c = o.c(z, sd, r1), droop = wound > .5 ? mul(ax[1], sw * .35) : mul(a.t, .22), P = [a.p, add(a.p, d, bl * .35), add(add(a.p, d, bl * .7), droop, bl * .10), add(add(a.p, d, bl), droop, bl * .26)];
      F.add(P, f => (o.bw || .62) * (1 - .72 * f), typeof c === "function" ? c : c, f => .45 + .55 * Math.min(1, f * 3), r3);
    }
    const tip = at(o.L); if (o.pli !== 0) drawPliers(G, add(tip.p, D, -2), D, side0); return {e, D, tip};
  }
  const grizzly = (a, b, k) => (z, sd, r) => f => { const v = Math.sin((f * .9 + z * 6) * (k || 9)) > 0; return shade(v ? a : b, r, .3); };

  /* ---------- Dubbing: Körper aus Wirrfasern, dazu ein Kern, der ihn dicht macht ---------- */
  function dubBody(G, o) {
    const {x0, x1, n, R, c} = o, N = clamp(o.N, 0, n), dir = Math.sign(x1 - x0), xe = mix(x0, x1, N / n); if (N < .05) return; const F = G.f(o.mat || "fur"), r = FM.Rng(o.seed || 3), S = G.s(o.core || "furO");
    const a = Math.min(x0, xe), b = Math.max(x0, xe); S.add(turn(a, b, t => { const x = mix(a, b, t), e = Math.min(1, Math.min(Math.abs(x - x0) + .6, Math.abs(x - xe) * .8 + .5) / 2.4); return Math.max(1.3, R(x) * .86 * Math.sqrt(e)); }, 30, 22));
    const m = Math.round(Math.abs(x1 - x0) * (o.dens || 15) * 1.9); for (let i = 0; i < m; i++) { const u = r(), f0 = r(), g1 = r(), g2 = r(), g3 = r(), x = mix(x0, x1, u); if (u * n + f0 > N + .15 || u * n > N) continue; const h = PH(f0), q = R(x) * .84, L = (o.fl || 5) * (.5 + 1.1 * g1), st = (o.stick == null ? .35 : o.stick) * (.1 + 1.7 * g2 * g2), P = []; for (let k = 0; k < 4; k++) { const v = k / 3; P.push(ring(HOOKAX, x + (g3 - .5) * L * v - dir * 0 + (o.lean || .3) * L * v, q + L * st * v * v + .3, h - L * v / (q + 1.5) * (1 - st * .6))); } F.add(P, .24 + .12 * g1, shade(c, g2, .8), v => .5 + .5 * v, g3); }
  }
  /* Dubbing am freien Faden: tw = 0 loses Büschel, 1 fest gezwirbelt */
  function noodle(G, p, d, L, o) {
    if (L < 1) return; const F = G.f(o.mat || "fur"), r = FM.Rng(o.seed || 9), [a, b, n] = frameOf(d), m = Math.round(o.n * 1.7 * Math.min(1, L / o.L)); for (let i = 0; i < m; i++) { const u = r(), h = r() * TAU, g = r(), k = r(), s = u * L, taper = Math.sin(clamp(u * 1.05 + .05, 0, 1) * PI) ** .55, w = mix(7.5, 2.1, o.tw) * taper * (o.wide || 1), P = [], ln = mix(9, 7, o.tw) * (.6 + .8 * g); for (let j = 0; j < 4; j++) { const v = j / 3 - .5, f = h + (o.spin || 0) + v * ln / Math.max(2, w) * o.tw * 1.1, q = w * mix(k, .55 + .45 * k, o.tw) + (j === 3 ? 1.8 * g * g : 0) + Math.sin(j * 2 + k * 20) * .5 * (1 - o.tw); P.push(add(add(add(p, a, s + v * ln * mix(.9, .55, o.tw)), b, Math.cos(f) * q), n, Math.sin(f) * q)); } F.add(P, .28, shade(o.c, k, .8), .55 + .45 * k, g); }
    if (o.tw > .3) G.s(o.core || "furO").add(turn(0, L, t => Math.max(.4, 1.9 * o.tw * Math.sin(clamp(t * 1.05 + .05, 0, 1) * PI) ** .55), 16, 12), [p, a, b, n]);
  }
  /* Haarbüschel, bei x abgebunden: Lt/Lb = Länge Spitzen (zum Bogen) und Schnittenden (zum Öhr), fl = Aufspreizen, sp = Verteilung um den Haken 0..1, wst = Taille 0..1, zt/zb = Länge der umwickelten Strecke zu Spitzen und Schnittenden */
  function hair(G, o) {
    const F = G.f(o.mat || "elk"), r = FM.Rng(o.seed || 7); for (let i = 0; i < o.n; i++) {
      const a = Math.sqrt(r()), h0 = r() * TAU, g1 = r(), g2 = r(), g3 = r(), ca = a * Math.cos(h0), sa = a * Math.sin(h0), th = mix((g1 - .5) * 1.5, (g1 - .5) * TAU, o.sp || 0) + (o.rot || 0) * (o.sp || 0), rad = [0, Math.cos(th), Math.sin(th)], R0 = o.r0 == null ? 1.5 : o.r0;
      const base = o.sp ? vmix([0, R0 + o.rb * (1 + ca) * (1 - .75 * o.wst), sa * o.rb * (1 - .55 * o.wst)], mul(rad, R0 + .2 + .9 * a), o.sp) : [0, R0 + o.rb * (1 + ca) * (1 - .62 * o.wst), sa * o.rb * (1 - .5 * o.wst)], c0 = add(o.at || [o.x, 0, 0], base), out = o.sp ? norm(vmix([0, ca * .5 + .5, sa * .5], rad, o.sp)) : [0, ca, sa], cc = o.c(g2);
      for (const sd of [1, -1]) { let L = (sd > 0 ? o.Lt * (o.even == null ? 1 : mix(.72 + .5 * g3, 1 + .03 * g3, o.even)) : o.Lb * (.96 + .08 * g3)); const fl = o.fl * (.55 + .9 * g3) * (sd > 0 ? 1 : o.fb == null ? 1 : o.fb), el = (o.lift || 0) * (sd > 0 ? 1 : 0), d = norm(add(add(mul(X, sd * Math.cos(Math.min(1.45, fl))), out, Math.sin(Math.min(1.45, fl)) + (o.sp ? 0 : .07 * o.wst)), Y, el));
        if (o.cap) { let lo = 0; for (let k = 0; k < 8; k++) { const m = (lo + L) / 2 * 1; const q = add(c0, d, L); if (Math.hypot(q[1], q[2]) > o.cap(q[0])) L *= .86; } }
        const w = o.w || .62, z = (sd > 0 ? o.zt : o.zb) || 0, q = add(c0, X, sd * (z || 1.4)), P = z ? [c0, q, add(q, d, L * .14), add(q, d, L * .55), add(q, d, L)] : [c0, add(q, d, L * .12), add(q, d, L * .55), add(add(c0, X, sd * 1.2), d, L)]; F.add(P, sd > 0 && !o.cut ? f => w * (f > .7 ? 1 - (f - .7) / .3 * .8 : 1) : w, sd > 0 && !o.cut ? f => typeof cc === "function" ? cc(f) : cc : typeof cc === "function" ? cc(0) : cc, f => .4 + .6 * Math.min(1, f * 2), g2); }
    }
  }
  /* aufrechter Flügel oder Post: Fasern stehen senkrecht und öffnen sich nach oben */
  function tuft(G, o) { const F = G.f(o.mat || "post"), r = FM.Rng(o.seed || 14); for (let i = 0; i < o.n; i++) { const a = Math.sqrt(r()), h = r() * TAU, g = r(), k = r(), cx = a * Math.cos(h), cz = a * Math.sin(h), H = o.h * (.9 + .16 * g), P = []; for (let j = 0; j <= 7; j++) { const v = j / 7, w = o.r0 + (o.r1 - o.r0) * Math.pow(v, .8); P.push([o.x + cx * w + Math.sin(v * 5 + k * 9) * .35, R0 - .6 + H * v, cz * w * .8]); } F.add(P, v => (o.w || .5) * (1 - .5 * v), shade(o.c, k, .3), v => .5 + .5 * v, g); } }
  const DEER = r => f => f > .86 ? mul(C.black, 1.2) : f > .74 ? mul(C.tan, 1.25) : shade(mul(lin("#8c7a5c"), 1), r, .5), PALE = r => f => f > .8 ? shade(lin("#7a5a32"), r) : shade(lin("#c9a873"), r, .4), SNOW = r => shade(C.white, r, .22);
  const bead = (G, x, R, k) => { const h = 1.9 * R / 8.4, a = Math.sqrt(R * R - h * h); G.s(k || "gold").add(turn(x - a, x + a, t => { const q = mix(-a, a, t); return Math.sqrt(Math.max(h * h, R * R - q * q)); }, 30, 40)); G.s("dark").add(turn(x - a + .5, x + a - .5, () => h - .15, 1, 18)); };
  const drop = (G, p, r, s) => G.s("lack").add(tool("drp", () => FM.ball([0, 0, 0], 1)), [p, mul(X, r * (s || 1)), mul(Y, r), mul(Z, r)]);
  /* Fadengrund: fertig liegende Windungen */
  const base = (x0, x1, st) => [x0, x1, Math.round(Math.abs(x1 - x0) / (st || 1.5)), 1.25 + TH / 2 - .1];
  const P_ = (p, a, b) => ease((p - a) / (b - a)), L_ = (p, a, b) => clamp((p - a) / (b - a), 0, 1);

  /* ---------- Die Techniken ----------
     hook, dur = Sekunden je Schritt, cam(p) = [x, y, Breite], draw(G, p) */
  const R0 = 1.25 + TH / 2 - .1, cam = L => p => { let k = 0; while (k < L.length - 1 && p >= L[k + 1][0]) k++; const a = L[k], b = L[Math.min(L.length - 1, k + 1)], u = ease((p - (b[0] - .35)) / .35); return [mix(a[1], b[1], u), mix(a[2], b[2], u), mix(a[3], b[3], u)]; };
  const T = {
    start: {hook: "nymph", dur: [2.2, 4.2, 5.5], cam: cam([[0, 26, 4, 92], [2.15, 58, -14, 158]]), draw(G, p) {
      const W = [[15, 22, 5, over(x => [SH, onTop(R0, clamp((24.6 - x) / 1.2, 0, 1))])], [22, 84, 34, over(x => [SH, onTop(R0, clamp((24.6 - x) / 1.2, 0, 1))])]], N = 5 * L_(p, 1.05, 1.85) + 34 * L_(p, 2.35, 2.98), y = 24 * (1 - P_(p, 0, .7)), cutu = P_(p, 2.04, 2.22), up = norm(vmix([.80, .60, .05], [1, 0, 0], L_(N, 5, 5.7)));
      thread(G, W, N, mix(24, 30, P_(p, 2.9, 3)), {ax: [[0, y, 0], X, Y, Z]}); const q = tagEnd(G, 15, Math.min(22, 15 + 1.4 * N) + .9, R0, y, up, 1.5), L = 40;
      if (p < 2.22) { const o = add(q, up, cutu * 90); cord(G, cat([o, add(add(o, up, L * .5), Y, -1.5), add(add(o, up, L), Y, -5)], 6)); }
    }},
    tiein: {hook: "nymph", dur: [2.4, 4, 5], cam: cam([[0, 66, 4, 120], [1, 70, 0, 100], [2, 70, -2, 110]]), draw(G, p) {
      const sn = P_(p, 1.62, 1.95), lo = 1 - sn, m = P_(p, 0, .8), y = 26 * (1 - m), cu = P_(p, 2.58, 2.7), xc = 62.4, q = x => 2.1 * (1 - .42 * sn * ease((x - 56) / 5) * ease((82 - x) / 8)), yc = x => 2.3 + q(x);
      const S = (x, n) => { const k = cu > 0 ? clamp((x - xc + 1.2) / 1.4, 0, 1) : 1, l = n < n0 + 2 ? lo : 0, s = [BS, [yc(x) * k, 0, (q(x) + .15) * k, (q(x) + .15) * k]]; if (l > .01) s.push([-1.7 * l, .3 * l, 2.3, 2.3]); return s; }, W0 = base(12, 74), n0 = W0[2], W = [W0, [74, 71.2, 2, over(S)], [71.2, 64.4, 5, over(S)], [64.4, 60, 3, over(S)]], N = n0 + 2 * L_(p, 1.05, 1.6) + 5 * L_(p, 2.05, 2.5) + 3 * L_(p, 2.74, 2.95);
      thread(G, W, N, 25); const r = FM.Rng(4); /* Garn aus vielen gedrehten Fasern */
      const M = G.f("mara"), pt = (x, f, z) => { const un = clamp((x - 76) / 60, 0, 1); return [x, y + yc(x) + un * un * 15 * m + Math.cos(f) * q(x) * z, Math.sin(f) * q(x) * z + un * 4]; };
      for (let i = 0; i < 64; i++) { const h = r() * TAU, z = Math.sqrt(r()), g = r(), c = shade(lin("#93b13c"), g, .5), P = [], x0 = cu > 0 ? xc + g * .5 : 46 + g * 1.5; for (let k = 0; k <= 30; k++) { const x = x0 + (158 - x0) * Math.pow(k / 30, 1.5); P.push(pt(x, h + x * .16, z)); } M.add(P, .62, c, .75, g); if (cu > 0 && cu < 1) { const O = []; for (let k = 0; k < 6; k++) { const x = 46 + g * 1.5 + k * 3; O.push(add(pt(x, h + x * .16, z), [-cu * 24, cu * 70, 0])); } M.add(O, .62, c, .8, g); } }
    }},
    pinch: {hook: "nymph", dur: [2.4, 3.2, 4.4], cam: cam([[0, 44, 10, 120], [1, 34, 8, 84], [2.6, 40, 4, 112]]), draw(G, p) {
      const m = P_(p, 0, .8), y = 30 * (1 - m), pull = P_(p, 2.05, 2.4), rb = 3.4, wst = .15 + .85 * pull, ry = rb * (1 - .62 * wst), H = [2.3 + ry, 0, ry + .15, rb * (1 - .5 * wst) + .1], hh = 15 * (1 - pull), W0 = base(12, 34.8), n0 = W0[2];
      /* erste Windung steht als lockere Schlaufe über dem Büschel und wird dann senkrecht zugezogen */
      const S = (x, n) => n < n0 + 1 && hh > .05 ? [BS, H, [2.3 + 2 * ry + hh, 0, .5, .5]] : [BS, H], W = [W0, [34.8, 33.4, 1, over(S)], [33.4, 27.9, 4, over(S)]];
      thread(G, W, n0 + L_(p, 1.05, 1.8) + 4 * L_(p, 2.45, 2.98), mix(24, 27, pull));
      hair(G, {n: 190, at: [33.2, y, 0], rb, r0: 2.3, wst, zt: 2.2, zb: 5.8, Lt: 58, Lb: 13, fl: .05 + .07 * pull, fb: 2.6, lift: .10 * pull, c: PALE, seed: 11, w: .7});
    }},
    dub: {hook: "nymph", dur: [2.6, 3, 6.5], cam: cam([[0, 78, -18, 112], [2.1, 58, -14, 146]]), draw(G, p) {
      const W0 = base(12, 84), n = 17, N = n * L_(p, 2.08, 2.97), R = x => mix(6.6, 3.4, clamp((x - 26) / 58, 0, 1)) * Math.min(1, .5 + (x - 20) / 7), W1 = [[84, 23, n, x => R(x) + .6]], tw = P_(p, 1.05, 1.9), put_ = P_(p, .1, .85), LN = 44 * (1 - N / n);
      const e = N > 0 ? wind(W1, N).end : wind([W0], W0[2]).end; cord(G, wind([W0], W0[2]).pts); dubBody(G, {x0: 86, x1: 23, n, N, R, c: C.olive, dens: 17, stick: .42}); const s0 = 3, fr = LN + 10, q = add(e.p, e.d, fr); cord(G, [e.p, q]); drawBob(G, q, e.d);
      if (N < n - .1) noodle(G, add(add(e.p, e.d, N > 0 ? 0 : s0), [16 * (1 - put_), 0, 26 * (1 - put_)]), e.d, Math.max(0, LN), {L: 44, n: 520, tw, spin: tw * 22, c: C.olive});
    }},
    loop: {hook: "nymph", dur: [3, 2.8, 8.5], cam: cam([[0, 70, -34, 150], [2.4, 58, -14, 156]]), draw(G, p) {
      /* zweite Lage Faden nach vorn, dort wartet er; am Schluss bindet er den Rest der Schlaufe ab */
      const W0 = [base(12, 80), [80, 32, 22, 2.975], [32, 26.6, 4, over(x => [BS, [0, -3, .9, .9]])]], n0 = W0[0][2]; thread(G, W0, n0 + 22 * L_(p, .55, .98) + 4 * L_(p, 2.87, 2.96), 25);
      const Lp = 56 * P_(p, .05, .5), tw = P_(p, 2.03, 2.32), n = 13, N = n * L_(p, 2.36, 2.85), R = x => mix(5, 4, clamp((x - 28) / 50, 0, 1)), W = [[80, 34, n, x => R(x) + .4]], e = N > 0 ? wind(W, N).end : {p: [80, -1.9, 0], d: [0, -1, 0]}, L = Lp * (1 - .86 * N / n), ins = P_(p, 1.05, 1.85), gap = 2.6 * (1 - tw), F = G.f("fur"), [a, b, c] = frameOf(e.d), q = add(e.p, e.d, L);
      if (L > 1 && p < 2.965) { for (const s of [1, -1]) { const P = []; for (let i = 0; i <= 60; i++) { const u = i / 60, w = s * (gap * Math.sin(Math.min(1, u * 1.6 + .06) * PI / 2) + .5) * Math.min(1, (1 - u) * 8 + .25), f = tw * u * 46; P.push(add(add(add(e.p, a, u * L), b, Math.cos(f) * w), c, Math.sin(f) * w)); } cord(G, P, 1); } drawTwist(G, add(q, a, 1), e.d); }
      /* Fasern liegen quer in der Schlaufe und stehen nach dem Zudrehen ringsum ab */
      const r = FM.Rng(21); if (ins > 0) for (let i = 0; i < 620; i++) { const u = .05 + .86 * r(), g = r(), h = r(), k = r(), l = 8.5 * (.55 + .7 * g), t = u * n / .93, wound = t < N, f = tw * u * 46 + (h - .5) * .7, off = mix((h - .5) * 40, 0, ins); if (g > ins * 1.4) continue;
        if (wound) { const x = mix(80, 34, t / n), ph = PH(t) + (h - .5) * .5, q0 = ring(HOOKAX, x, R(x) * .7, ph), d = norm(add(add([0, Math.cos(ph), Math.sin(ph)], X, .55 + (k - .5) * .9), Z, (h - .5) * .6)); F.add([q0, add(q0, d, l * .5), add(add(q0, d, l), X, l * .18)], f => .5 * (1 - .6 * f), shade(k > .8 ? C.cream : C.brown, g, .7), f => .5 + .5 * f, k); }
        else { const uu = clamp((u - .93 * N / n) / (1 - .93 * N / n), 0, 1), o = add(e.p, a, uu * L); for (const s of [1, -1]) { const d = norm(add(add(mul(b, s * Math.cos(f)), c, s * Math.sin(f)), a, (k - .5) * .5)), st = add(o, d, .3); F.add([add(st, c, off), add(add(st, d, l * .5), c, off), add(add(add(st, d, l), a, (k - .5) * 2), c, off)], f => .5 * (1 - .6 * f), shade(k > .8 ? C.cream : C.brown, g, .7), .9, k); } } }
      if (N > 0) G.s("furB").add(turn(wind(W, N).end.x, 81.6, t => 3.4 * Math.sqrt(Math.min(1, (1 - t) * 8 + .05, t * 14 + .2)) + .6, 24, 18));
    }},
    collar: {hook: "nymph", dur: [2.6, 2.4, 4.6, 6, 3.8], cam: cam([[0, 40, 36, 262], [2, 42, 14, 150], [3.1, 44, -2, 200]]), draw(G, p) {
      const Rb = x => mix(4.6, 3.3, clamp((x - 46) / 38, 0, 1)); cord(G, wind([base(9, 84)], 99).pts); dubBody(G, {x0: 86, x1: 44, n: 10, N: 10, R: Rb, c: C.tan, dens: 13, core: "furS"}); hair(G, {n: 26, at: [85, 0, 0], rb: 1, r0: R0 - 1, wst: 1, Lt: 74, Lb: 4, fl: .07, lift: .08, c: r => shade(C.brown, r), seed: 3, w: .8, mat: "hackle"});
      tuft(G, {x: 29.5, h: 62, r0: 1.7, r1: 7.5, n: 230, c: C.white, w: .6});
      /* Kiel liegt vorn oben längs am Schenkel, vier Windungen klemmen ihn fest; dann läuft der Faden hinter und vor dem Flügel nach vorn */
      const f0 = 1, c0 = Math.cos(f0), s0 = Math.sin(f0), KS = x => { const k = clamp((x - 31.4) / 1, 0, 1); return [2.9 * c0 * k, 2.9 * s0 * k, .5, .5]; }, S = x => [BS, KS(x)], cone = x => 2.975 + 1.3 * clamp((x - 13.6) / 2.6, 0, 1);
      const W0 = [[38.4, 33, 4, over(S)], [33, 27.4, .6, over(S)], [27.4, 16.6, 5.4, 2.975], [16.6, 12.4, 3, cone], [12.4, 9.4, 2, 2.975], [9.4, 15.4, 4, x => cone(x) + .95]], NT = 4 * L_(p, 2.42, 2.7) + 6 * L_(p, 2.72, 2.97) + 5 * L_(p, 4.02, 4.5) + 4 * L_(p, 4.55, 4.95); thread(G, W0, NT, 26);
      const rF = over(S, 1.65), W = [[37.6, 34.4, 1.25, rF], [34.4, 26.4, .75, rF], [26.4, 18.2, 3.41, rF]], ph = f0 + PI / 2, st = wind(W, 0, {ph}).end.p, tieIn = P_(p, 2.05, 2.4), NH = 5.41 * L_(p, 3.05, 3.9), fl = 1 - P_(p, 1.1, 1.85), d = norm(vmix([.97, .22, 0], [.62, .78, .1], tieIn)), off = mul(sub([-22, 66, 30], st), 1 - tieIn), org = add(st, off), Q = [[36.4, 2.9 * c0, 2.9 * s0], [32, 2.9 * c0, 2.9 * s0]];
      const o = {W, N: NH, L: 132, ph, ax: [off, X, Y, Z], bl: z => { const b = 62 * Math.min(1, (1.03 - z) * 5) * (z < .06 ? .6 + 6 * z : 1); return z > .97 ? b * .5 : b; }, c: (z, sd, r) => shade(lin("#8a4c22"), r, .4), dens: 1.55, bw: .8, seed: 8, dir: d, orb: L_(p, 2.75, 3.04), face: norm([-d[1], d[0], .25])}; if (p > 4.5) { o.L = wound(W, 5.41, {ph}) + 1; o.pli = 0; o.bl = () => 62; } feather(G, o); stem(G, org, d, tieIn, Q.map(q => add(q, off)), p < 2 ? 17 : 0);
      if (fl > 0 && p < 2) { const r = FM.Rng(6), F = G.f("mara"), nn = norm([-d[1], d[0], .1]); for (let i = 0; i < 150; i++) { const s = -16 + 15 * r(), g = r(), h = r(), sd = i % 2 ? 1 : -1, of = (1 - fl) * (30 + 40 * g), q = add(add(add(org, d, s), nn, sd * of * .2), Y, -of), P = [q]; for (let k = 1; k < 5; k++) P.push(add(add(add(q, nn, sd * k * 4.4), d, k * (1.6 + h)), Z, Math.sin(k * 1.7 + g * 9) * 1.8)); F.add(P, .4, shade(C.grey, g, .4), .8, h); } }
    }},
    palmer: {hook: "streamer", dur: [2.6, 7.5, 7], cam: cam([[0, 66, 12, 190], [1, 76, 2, 128], [1.62, 58, -6, 180], [2, 54, -2, 178]]), draw(G, p) {
      /* Federspitze hinten einbinden, Körper nach vorn, dann die Hechel in offener Spirale darüber */
      const Rb = x => 5.3 + 1.2 * ease((x - 74) / 6), f0 = 1, c0 = Math.cos(f0), s0 = Math.sin(f0), KS = x => { const k = clamp((x - 77.6) / 1, 0, 1); return [2.9 * c0 * k, 2.9 * s0 * k, .5, .5]; }, TL = x => { const k = clamp((x - 82) / 1.2, 0, 1); return [3 * k, 0, .85 * k, 1.1 * k]; }, S = x => [BS, KS(x), TL(x)], nb = 16, B = nb * L_(p, 1.6, 1.97);
      cord(G, wind([base(9, 90)], 99).pts); cord(G, wind([[89.4, 84.4, 4, over(x => [BS, TL(x)])]], 4).pts); hair(G, {n: 120, at: [86, 0, 0], rb: 2, r0: 2.25, wst: 1, zt: 3.6, zb: 3, Lt: 72, Lb: 1, fl: .16, c: r => shade(mul(C.olive, .8), r), seed: 13, w: .5, mat: "mara"});
      const W1 = [[84.4, 79, 4, over(S)], [79, 88.6, 4, over(S, HT + 1.1)]], W2 = [[89, 17, nb, x => Rb(x) + .5]], W3 = [[16.8, 11.4, 4, x => 2.975 + 1.7 * clamp((x - 14) / 3, 0, 1)]];
      if (p < 1.6) thread(G, W1, 4 * L_(p, 1.3, 1.44) + 4 * L_(p, 1.46, 1.57), 27); else { cord(G, wind(W1, 8).pts); dubBody(G, {x0: 90.6, x1: 17, n: nb, N: B, R: Rb, c: C.olive, dens: 24, fl: 5.4, stick: .7, seed: 12}); if (B < nb - .05) { const e = wind(W2, B).end, q = add(e.p, e.d, 30), z = L_(p, 1.6, 1.64); cord(G, [e.p, q]); drawBob(G, q, e.d); noodle(G, e.p, e.d, 25 * z * (1 - B / nb), {L: 25, n: 380, tw: 1, spin: 0, c: C.olive}); } else thread(G, W3, 4 * L_(p, 2.82, 2.95), 27); }
      const open = P_(p, .2, .9), tie = P_(p, 1.04, 1.28), rs = mix(1.0, 0, B > .6 ? 1 : B / .6), rW = (x, n, f) => rs > 0 ? mix(Rb(x) + .5, over(S, 1.65)(x, n, f), rs) : Rb(x) + .5, n = 6.41, W = [[84.6, 18.4, n, rW]], ph = f0 + PI / 2, tot = wound(W, n, {ph}), st = wind(W, 0, {ph}).end.p, N = n * L_(p, 2.08, 2.8), d = norm(vmix([.86, .5, .1], [.62, .78, .1], tie)), off = mul(sub([20, 34, 30], st), 1 - tie), L = p > 2.95 ? tot + 1 : mix(108, tot + 30, L_(p, 2.02, 2.4));
      feather(G, {W, N, L, ph, ax: [off, X, Y, Z], dir: d, orb: L_(p, 2.06, 2.2), face: norm([-d[1], d[0], .25]), bl: z => mix(13, 30, Math.min(1, z * L / 160)) * mix(.75, 1, open), c: grizzly(lin("#d9d3c4"), lin("#4a4642"), 8), dens: 1.15, bw: .8, seed: 15, open: mix(.12, 1, open), sweep: .45 * L_(p, 2.06, 2.2), pli: p > 2.95 ? 0 : 1}); if (p < 1.66) stem(G, add(st, off), d, tie, [[83.4, 2.9 * c0, 2.9 * s0], [78.2, 2.9 * c0, 2.9 * s0]].map(q => add(q, off)), 0);
    }},
    para: {hook: "nymph", dur: [5, 7, 6.4], cam: cam([[0, 40, 16, 110], [1, 34, 12, 100], [1.62, 46, 14, 130], [2, 42, 12, 176]]), draw(G, p) {
      const lay = P_(p, 0, .28), up = P_(p, .56, .74), xp = 26.5, ang = up * PI / 2, r = FM.Rng(31), d = [Math.cos(ang), Math.sin(ang), 0], nn = [-d[1], d[0], 0], hgt = 40, wb = P_(p, 1.04, 1.24), on = P_(p, 1.2, 1.36), dub = L_(p, 1.74, 1.97) * 13, yf = 2.95, dy = 30 * (1 - lay), Rb = x => mix(5, 3.3, clamp((x - 34) / 50, 0, 1)), DC = lin("#8a8a5c");
      /* Büschel Poly-Garn: der Fuß liegt längs unter den Windungen, dahinter wird es aufgerichtet */
      for (let i = 0; i < 190; i++) { const a = Math.sqrt(r()), h = r() * TAU, g = r(), k = r(), w = mix(2.4, mix(1.55, 1.25, wb), up), ca = a * Math.cos(h), sa = a * Math.sin(h), P = [[20.6 + g * .8, yf + dy + ca * .62, sa * 1.3], [xp - 2.2, yf + dy + ca * .62, sa * 1.3], [xp - ca * w * up - (1 - up), mix(yf + ca * .62, 2.2, up) + dy, sa * mix(1.3, w, up)]]; for (let j = 0; j <= 9; j++) { const s = .6 + j / 9 * (hgt + g * 2), fl = .15 * Math.max(0, s - 11) * mix(.4, .9, up), wj = mix(Math.min(w, .7 + s * .3), w, up), q = add(add(add([xp, yf + dy, 0], d, s), nn, ca * (wj + fl)), Z, sa * (wj + fl)); q[2] += Math.sin(s * .9 + k * 9) * .2; P.push(q); } G.f("post").add(P, .5, shade(lin("#f08a3c"), k, .3), j => .55 + .45 * j, g); }
      const FT = x => { const k = clamp((x - 19.8) / 1, 0, 1) * clamp((28 - x) / 1, 0, 1); return [BS, [yf * k, 0, .7 * k, 1.4 * k]]; }, W = [[21.2, 25.6, 4, over(FT)], [25.6, 29.1, .6, over(FT)], [29.1, 31, 1.4, over(FT)], [31, 24, .6, over(FT, HT + .3)], [24, 20.6, 2.4, over(FT, HT + .8)]], N = 4 * L_(p, .28, .55) + 5 * L_(p, .74, .97);
      cord(G, wind([base(11, 36)], 99).pts); const AX = [[xp, 0, 0], Y, X, Z], f0 = 1.25, c0 = Math.cos(f0), s0 = Math.sin(f0), PS = y => { const k = clamp((y - 6.2) / 1, 0, 1); return [[0, 0, 2.42, 2.42], [2.92 * c0 * k, 2.92 * s0 * k, .5, .5]]; }, Wp = [[4.1, 13.2, 7, 1.85], [13.2, 5, 6, over(PS)]], W4 = [[31, 84, 20, x => R0 + 1.15 * clamp((37 - x) / 1.4, 0, 1)]], W5 = [[17, 11.6, 4, x => 2.975 + 1.2 * clamp((x - 14.4) / 2.6, 0, 1)]];
      if (p < 1.03) thread(G, W, N, 25); else { cord(G, wind(W, 9).pts); if (p < 1.56) thread(G, Wp, 7 * wb + 6 * L_(p, 1.38, 1.55), 24, {ax: AX}); else { cord(G, wind(Wp, 13, {ax: AX}).pts); if (p < 1.74) thread(G, W4, 20 * L_(p, 1.57, 1.72), 26); else { cord(G, wind(W4, 20).pts); const RB = x => x < 36 ? mix(5.9 * Math.min(1, .52 + (x - 15.5) / 9), Rb(x), ease((x - 31) / 5)) : Rb(x); dubBody(G, {x0: 86, x1: 16, n: 13, N: dub, R: RB, c: DC, dens: 15, core: "furT"}); if (dub < 12.95) { const e = wind([[84, 16, 13, x => RB(x) + .5]], dub).end, q = add(e.p, e.d, 26); cord(G, [e.p, q]); drawBob(G, q, e.d); noodle(G, e.p, e.d, 22 * L_(p, 1.74, 1.78) * (1 - dub / 13), {L: 22, n: 300, tw: 1, spin: 0, c: DC, core: "furT", wide: .8}); } else thread(G, W5, 4 * L_(p, 2.86, 2.96), 26); } } }
      /* Hechel: Kiel vorn am Post unter den Windungen, dann waagerecht von oben nach unten */
      if (p > 1.18) { const n = 3.9, NH = n * L_(p, 2.08, 2.8), ph = f0 + PI / 2, WH = [[12.8, 7.6, n, over(PS, 1.65)]], ax = [[xp, 0, 46 * (1 - on)], Y, X, Z], o = {ax, W: WH, N: NH, ph, L: 92, bl: z => 55 * Math.min(1, (1.05 - z) * 4), c: grizzly(lin("#d8d5cc"), lin("#3c3c40"), 7), dens: 2.3, bw: .72, seed: 18, dir: [.25, 1, .1], orb: L_(p, 2.0, 2.12), face: norm([1, -.25, .3]), face2: norm([.2, 1, 0]), sweep: .06}, st = wind(WH, 0, {ax, ph}).end.p;
        if (p > 2.82) { const e = wind(WH, n, {ax, ph}).end; o.L = wound(WH, n, {ax, ph}) + .5; o.bl = () => 55; o.pli = 0; G.f("quill").add(cat([e.p, vmix(e.p, [17.5, 3.6, 2.6], .5), [17.5, 3.4, 2.2], [13, 2.4, 1.7]], 4), .7, C.cream, 1); } feather(G, o); if (p < 2.1) stem(G, st, norm(o.dir), 1, [[xp + 2.92 * c0, 11.6, 2.92 * s0 + ax[0][2]], [xp + 2.92 * c0, 6.6, 2.92 * s0 + ax[0][2]]], 0); }
    }},
    soft: {hook: "nymph", dur: [4.2, 4.2, 4.2], cam: cam([[0, 36, 8, 112], [1, 40, 0, 150]]), draw(G, p) {
      G.s("floss").add(turn(34, 86, t => mix(3.8, 2.7, t) * Math.sqrt(Math.min(1, (1 - t) * 16, 1)), 30, 24)); dubBody(G, {x0: 37, x1: 21, n: 5, N: 5, R: x => 5.2 * Math.sqrt(Math.max(.1, 1 - Math.pow((x - 29) / 10, 2) * .7)), c: lin("#6b5a3c"), dens: 26, stick: .6}); cord(G, wind([base(8, 23)], 99).pts);
      const f0 = 1, c0 = Math.cos(f0), s0 = Math.sin(f0), S = x => { const k = clamp((x - 12.6) / 1, 0, 1); return [BS, [2.9 * c0 * k, 2.9 * s0 * k, .5, .5]]; }, cone = x => 2.975 + 1.5 * clamp((x - 12) / 3, 0, 1), WT = [[19.4, 14.6, 4, over(S)], [14.6, 10.2, 3, cone], [10.2, 14.8, 3, x => cone(x) + .95]], tie = P_(p, 0, .5), NH = 1.41 * L_(p, 1.05, 1.8), fold = P_(p, 2.05, 2.6); thread(G, WT, 4 * L_(p, .55, .92) + 3 * L_(p, 1.83, 1.97) + 3 * L_(p, 2.62, 2.94), 26);
      const W = [[18.8, 15.8, 1.41, over(S, 1.65)]], ph = f0 + PI / 2, st = wind(W, 0, {ph}).end.p, d = norm([.7, .7, .12]), off = mul(sub([0, 26, 30], st), 1 - tie), c = (z, sd, r) => f => { const v = Math.sin(f * 26 + r * 2) > .1; return shade(v ? lin("#6e5236") : lin("#cbb48e"), r, .3); }, cutt = p > 1.96;
      feather(G, {W, L: cutt ? wound(W, 1.41, {ph}) + .8 : 58, N: NH, ph, ax: [off, X, Y, Z], bl: z => cutt ? 40 : 40 * Math.min(1, (1.08 - z) * 2.2), c, dens: cutt ? 5.4 : 3.4, bw: .8, seed: 23, sweep: mix(.35, 1.5, fold), mat: "hackle", dir: d, orb: L_(p, 1.0, 1.15), face: norm([-d[1], d[0], .25]), pli: cutt ? 0 : 1}); if (p < 1.9) stem(G, add(st, off), d, tie, [[17.8, 2.9 * c0, 2.9 * s0], [13.2, 2.9 * c0, 2.9 * s0]].map(q => add(q, off)), 0);
    }},
    rib: {hook: "nymph", dur: [5, 6.5], cam: cam([[0, 54, -6, 140]]), draw(G, p) {
      const R = x => mix(5.2, 4.3, clamp((x - 24) / 62, 0, 1)), nb = 26, N = nb * L_(p, .15, .9), xe = mix(86, 22, N / nb), M = 6 * L_(p, 1.12, 1.86), WS = [0, -2.75, .55, .55]; cord(G, wind([base(10, 88)], 99).pts); cord(G, wind([[87.6, 83.4, 3, over([BS, WS])]], 3).pts);
      if (N > 0) G.s("floss").add(turn(xe, 87.2, t => R(mix(xe, 87.2, t)) * Math.sqrt(Math.min(1, t * (87.2 - xe) / 2 + .3, (1 - t) * 14 + .3)), 40, 28)); const ef = wind([[86, 22, nb, x => R(x) + .3]], N).end; if (p < .92) { const q = add(ef.p, ef.d, 52); for (let i = -2; i < 3; i++) cord(G, [add(ef.p, X, i * .55), add(q, X, i * .55)], .7, lin("#e3a32c")); drawPliers(G, q, ef.d, X); }
      /* Draht: hinten mit eingebunden, gleiche Strecke, andere Drehrichtung; vorn läuft er auf den Fadengrund herunter */
      const w = wind([[87, 24.6, 5.5, x => R(x) + .5], [24.6, 20.4, .5, x => mix(3.9, R(x) + .5, clamp((x - 20.4) / 4, 0, 1))]], M, {dir: -1}), hang = norm([.80, -.56, .2]), d = norm(vmix(hang, w.end.d, L_(p, 1.02, 1.12))), q = add(w.end.p, d, 58 - 20 * M / 6), cu = p > 1.955, st = M > 0 ? [] : [[83, 0, -2.75]];
      G.s("silver").tube(st.concat(w.pts, cu ? [] : [vmix(w.end.p, q, .5), q], cu || M >= 6 ? [] : []), .62, 8); if (M >= 6) G.s("silver").tube([w.end.p, [18.4, 0, -2.95], [14.6, 0, -2.95]], .6, 8); if (!cu && p > 1) drawPliers(G, q, d, X);
      thread(G, [[22.8, 20.2, 2, x => 2.975 + 1.1 * clamp((x - 20) / 2.4, 0, 1)], [20.2, 13.4, 5, over(x => [BS, [0, -3 - .95 * clamp((x - 18.4) / 2, 0, 1), .65, .65]])]], 2 * L_(p, .91, .985) + 5 * L_(p, 1.875, 1.95), 26);
    }},
    stack: {hook: "", dur: [3, 4.4, 4.2], cam: cam([[0, 0, 0, 150], [.95, 0, 22, 205], [1.45, 0, 2, 165], [2.1, 4, 4, 190]]), draw(G, p) {
      /* Büschel hängt mit den Spitzen nach unten; erst Flaum weg, dann in den Stacker, aufklopfen, Rohr abziehen */
      const clean = P_(p, .15, .8), into = P_(p, 1.02, 1.3), taps = clamp((p - 1.4) / .5, 0, 1) * 5, tap = p > 1.4 && p < 1.9 ? Math.abs(Math.sin((taps % 1) * PI)) * 9 : 0, even = p < 1.4 ? 0 : mix(clamp(Math.floor(taps) / 5, 0, 1), clamp((Math.floor(taps) + 1) / 5, 0, 1), ease(((taps % 1) - .85) / .15)), tip = P_(p, 2.05, 2.4), off = P_(p, 2.5, 2.95), a = -PI / 2 * (1 - tip), dn = [Math.cos(a) * 1, Math.sin(a), 0], sd = [-dn[1], dn[0], 0];
      const base_ = p < 2 ? [0, -34 + tap, 0] : vmix([0, -34, 0], [44, 0, 0], tip), fr = [base_, mul(dn, -1), sd, Z], F = G.f("elk"), r = FM.Rng(41);
      const slide = 1 - P_(p, .88, 1.02), up_ = P_(p, 2.5, 2.95), hs = up_ * 62 - 13 * P_(p, 2.72, 2.97); if (slide < 1) { const g = tool("stk", () => ({cup: turn(-3, 20, t => 13.5, 1, 40, PI * .30, PI * 1.70), cupi: turn(-1, 20, t => 11.8, 1, 40, PI * .30, PI * 1.70), bot: turn(-3, -2.9, t => 13.5 * (1 - t), 1, 40), bot2: turn(-1, -1.05, t => 12 * t, 1, 40), tube: turn(1, 58, t => 11 + (t > .94 ? (t - .94) * 40 : 0), 20, 40, PI * .28, PI * 1.72), tubi: turn(1, 58, t => 10, 1, 40, PI * .28, PI * 1.72)})), O_ = add(fr[0], X, slide * 130), f1 = [O_, fr[1], Z, fr[2]], f2 = [add(O_, dn, -off * 62), fr[1], Z, fr[2]]; ["cup", "cupi", "bot", "bot2"].forEach(k => G.s("brass").add(g[k], f1)); ["tube", "tubi"].forEach(k => G.s("alu").add(g[k], p > 2.4 ? f2 : f1)); }
      const n = 240; for (let i = 0; i < n; i++) { const q = Math.sqrt(r()), h = r() * TAU, g1 = r(), g2 = r(), g3 = r(), rad = mix(5.4, 7.4, p > 1.3 ? 1 : into) * q, un = mix(g1 * 17, g1 * 1.2, even), L = 52, short = g3 > .86 ? 1 : 0; if (short && clean > g2) continue; const tipP = p < 1 ? [0, mix(-28, 29, P_(p, .84, 1)) + g1 * 17 + short * 22, 0] : add(vmix([0, 29, 0], fr[0], into), fr[1], un + hs); const ux = p < 1 ? Y : fr[1], us = p < 1 ? X : fr[2], bow = Math.cos(h) * rad, boz = Math.sin(h) * rad, P = []; for (let k = 0; k < 5; k++) { const s = k / 4 * (L - short * 24), w = 1 - .12 * k / 4 + (p < 1 ? .25 * (1 - k / 4) : 0); P.push(add(add(add(tipP, ux, s), us, bow * w), Z, boz * w)); } F.add(P.reverse(), f => .85 * (f > .75 ? 1 - (f - .75) * 3 : 1), DEER(g2), .65 + .35 * q, g2); }
      if (clean < 1) { const M = G.f("mara"); for (let i = 0; i < 170; i++) { const h = r() * TAU, g = r(), k = r(), s = r(), o = [Math.cos(h) * 7 * k, 20 - 24 * s - clean * (30 + 60 * g), Math.sin(h) * 7 * k + clean * 26 * (g - .4)], P = [o]; for (let j = 1; j < 5; j++) P.push(add(o, [Math.cos(h + j) * 1.6 * j, j * 1.5, Math.sin(h + j) * 1.6 * j])); M.add(P, .36, shade(C.grey, g, .5), .7, k); } }
    }},
    spin: {hook: "streamer", dur: [2.6, 5, 6, 5], cam: cam([[0, 58, 6, 130], [1, 60, -2, 130], [2, 52, -4, 146]]), draw(G, p) {
      const c = r => f => shade(lin("#a5814f"), r, .5), down = P_(p, 0, .8), n1 = 2 * L_(p, 1.04, 1.4), n2 = 4 * L_(p, 1.45, 1.9), fl = P_(p, 1.42, 1.85), W0 = [90, 73, 12, R0], cut = P_(p, 3.1, 3.8), xs = [70, 56, 43, 31], shp = x => { const t = clamp((x - 20) / 62, 0, 1); return mix(7, 17, Math.sin(Math.min(1, t * 1.25) * PI / 2)) * (t > .85 ? 1 - (t - .85) * .9 : 1); }, H0 = {n: 210, rb: 3.6, r0: 1.35, Lt: 23, Lb: 23, c, w: .85, mat: "deer", cut: 1, zt: 1.6, zb: 1.6};
      /* der Faden umschließt Haken und Büschel; beim Festziehen schnürt er die Taille ein */
      const tie = (w, f) => { const y = 3.6 * (1 - .62 * w), h = over([SH, [1.35 + y, 0, y + .15, 3.6 * (1 - .5 * w) + .1]]); return (x, n, a) => mix(h(x, n, a), 3, f); }, bunch = (x, k, s) => { const o = Object.assign({}, H0, {at: [x, 24 * (1 - (s ? 1 : down)), 0], wst: s ? 1 : .15 + .85 * P_(p, 1.4, 1.6), fl: s ? 1.22 : mix(.03, 1.15, fl), sp: s ? 1 : fl, rot: s ? 0 : fl * 3, seed: 50 + k}); if (cut > 0) o.cap = q => mix(26, shp(q), clamp(cut * 1.7 - (82 - q) / 90, 0, 1)); hair(G, o); };
      if (p < 2.02) { cord(G, wind([W0], 12).pts, 0, C.gsp); const w = .15 + .85 * P_(p, 1.4, 1.6), l = 1 - P_(p, 1.4, 1.6), y = 3.6 * (1 - .62 * w), S = [SH, [1.35 + y, 0, y + .15, 3.6 * (1 - .5 * w) + .1], [-1.6 * l, .3 * l, 1.25, 1.25]], h = over(S); thread(G, [[73, 71, 1, R0], [71, 69.2, 2, (x, n, a) => mix(h(x, n, a), 3, fl)], [69.2, 67.6, 4, (x, n, a) => mix(h(x, n, a), 3, fl)]], p < 1.02 ? 0 : 1 + n1 + n2, 27, {c: C.gsp}); bunch(70, 0, 0); }
      else { const q = P_(p, 2.05, 2.3), done = p < 3 ? 1 + 3 * L_(p, 2.32, 2.97) : 4, nf = Math.floor(done + 1e-6); for (let k = 0; k < Math.min(4, nf); k++) bunch(xs[k] + (k === 0 ? mix(0, 3, q) : 2), k, 1); const u = done - nf; if (nf < 4) { const w = ease((u - .3) / .25), f = ease((u - .5) / .4), xt = xs[nf]; if (u > 0) hair(G, Object.assign({}, H0, {at: [xt, 22 * (1 - ease(u / .3)), 0], wst: w, fl: mix(.03, 1.2, f), sp: f, rot: 2, seed: 50 + nf})); thread(G, [[xt + 1.2, xt - 1, 3, tie(w, f)]], 3 * L_(u, .32, .85), 27, {c: C.gsp}); } else thread(G, [[21, 15, 4, R0]], 4, 27, {c: C.gsp});
        if (cut > 0 && cut < 1) { const F = G.f("deer"), r = FM.Rng(77); for (let i = 0; i < 90; i++) { const x = 22 + 60 * r(), h = r() * TAU, g = r(), t0 = (82 - x) / 90, v = clamp((cut * 1.7 - t0) * 1.5, 0, 1); if (v <= 0 || v >= 1) continue; const a = ring(HOOKAX, x, 21 + 10 * v, h); a[1] -= 70 * v * v; const d = [g - .5, Math.cos(h + v * 5), Math.sin(h + v * 5)]; F.add([a, add(a, d, 6)], .85, shade(lin("#a5814f"), g, .5), 1, g); } } }
    }},
    bead: {hook: "nymph", dur: [4.4, 5, 7], cam: cam([[0, 66, -14, 178], [1, 46, -2, 122], [2, 44, -6, 124]]), draw(G, p) {
      const L = hookPts("nymph"), u = P_(p, .08, .72), q = L.at(1 - u * L.stop), R = 8.6, push_ = P_(p, 2.78, 2.95) * 1.6, vis = 1 - P_(p, .72, .95); G.vise(vis * 120); const f = frameOf(q.d); if (u < 1) { const h = 1.9, a = Math.sqrt(R * R - h * h), g = tool("bdg", () => turn(-a, a, t => { const z = mix(-a, a, t); return Math.sqrt(Math.max(h * h, R * R - z * z)); }, 30, 40)); G.s("gold").add(g, [q.p, f[0], f[1], f[2]]); G.s("dark").add(tool("bdh", () => turn(-a + .5, a - .5, () => h - .1, 1, 16)), [q.p, f[0], f[1], f[2]]); } else bead(G, L.bx, R);
      const n = 15, N = n * L_(p, 1.08, 1.7), sq = P_(p, 1.72, 1.95), x0 = mix(25, 22.5, sq) - push_ - 1.2, st = mix(2.75, 2.25, sq), W = [[x0 + st * n, x0, n, 2.4]]; if (N > 0) { const w = wind(W, N, {per: 20}), e = w.end, P = w.pts.concat(p < 1.71 ? [add(e.p, e.d, 14), add(add(e.p, e.d, 40), X, 2)] : []); G.s("lead").tube(P, 1.08, 10); }
      /* Fadenwulst hinten als Rampe auf den Draht, offene Spirale nach vorn, vorn herunter auf den Schenkel und zurück */
      if (p > 2) { const xa = x0 + st * n - .5, ramp = x => mix(3.8, R0, clamp((x - xa) / 6, 0, 1)), W2 = [[xa + 6.6, xa, 5, ramp], [xa, x0 + .4, 7, 3.85], [x0 + .4, x0 - 1.5, 1.4, x => mix(2.7, 3.85, clamp((x - x0 + 1.5) / 1.9, 0, 1))], [x0 - 1.5, x0 + .4, 1.6, x => mix(3.4, 4.2, clamp((x - x0 + 1.5) / 1.9, 0, 1))], [x0 + .4, xa, 8, 4.15], [xa, xa + 6.6, 5, x => ramp(x) + 1.05]]; thread(G, W2, total(W2) * L_(p, 2.05, 2.75), 26); }
    }},
    eyes: {hook: "streamer", dur: [3, 6.5, 7], yaw: -.55, pit: .42, cam: cam([[0, 44, 2, 124], [1, 36, 2, 84], [2, 36, 0, 92]]), draw(G, p) {
      const xe = 34, m = P_(p, .5, .92), y = 28 * (1 - m), yb = 4.1, W0 = [[14, 56, 28, R0], [56, xe + 4, 12, 2.975]], n0 = 40 * L_(p, 0, .48), E = G.s("steel"), K = eyePath(xe, yb); E.add(turn(-7, 7, t => 1.7 + .5 * Math.abs(t * 2 - 1), 8, 18), [[xe, y + yb, 0], Z, Y, X]); for (const s of [1, -1]) { E.add(tool("eb", () => FM.ball([0, 0, 0], 6)), [[xe, y + yb, s * 9.5], X, Y, Z]); G.s("pupil").add(turn(5.35, 6.1, t => 2.6 * (1 - t * .55), 4, 22), [[xe, y + yb, s * 9.5], mul(Z, s), Y, X]); }
      if (p < 1.03) { thread(G, W0, Math.max(.01, n0), 26); return; } cord(G, wind(W0, 40).pts);
      /* Kreuzwindungen schräg über den Steg, waagerechte Windungen zwischen Steg und Schenkel, dann vor den Augen um den Schenkel */
      const i = K.n1 * L_(p, 1.05, 1.95) + (K.n2 - K.n1) * L_(p, 2.05, 2.55) + (K.n3 - K.n2) * L_(p, 2.57, 2.68), k = Math.min(K.P.length - 2, Math.floor(i)), a = vmix(K.P[k], K.P[k + 1], i - k), t = norm(sub(K.P[Math.min(K.P.length - 1, k + 2)], K.P[Math.max(0, k - 1)])), rest = i === K.n1 || i === K.n3 || i === 0, d = rest ? [0, -1, 0] : t, q = add(a, d, 26), glue = P_(p, 2.74, 2.85), sp = P_(p, 2.85, 2.97);
      cord(G, K.P.slice(0, k + 1).concat([a, vmix(a, q, .5), q])); drawBob(G, q, d); if (glue > 0) drop(G, [xe, mix(34, yb + 3.5, glue), 0], mix(2.2, 2.6, sp), mix(1, 1.9, sp));
    }},
    hitch: {hook: "nymph", dur: [3.4, 4.6], yaw: -.42, pit: .22, cam: cam([[0, 8, -2, 104], [1.7, 14, -4, 92]]), draw(G, p) {
      dubBody(G, {x0: 60, x1: 22, n: 10, N: 10, R: x => mix(5.4, 3.6, (x - 22) / 38), c: C.olive, dens: 15}); const Rh = x => R0 + 1.1 * Math.sin(clamp((x - 8) / 17, 0, 1) * PI), w = wind([[24, 8, 12, Rh]], 12), e = w.end; cord(G, w.pts); const form = P_(p, .1, .85), over_ = P_(p, 1.06, 1.42), pull = P_(p, 1.5, 1.92), xl = mix(-30, 10.4, over_), Rl = mix(15, 13.5, over_), rr = x => mix(Rl, Rh(x) + 1.15, pull);
      if (form < .02) { const q = add(e.p, e.d, 26); cord(G, [e.p, q]); drawBob(G, q, e.d); return; }
      /* Schlaufe: der Faden kreuzt über sich selbst; das Ende läuft unter dem Kreuz hindurch */
      const a = e.p, P = w.pts.slice(-3), f0 = -PI * .62, x0 = xl + mix(2.2, 1.6, pull), x1 = xl - mix(1.4, 1.2, pull), lead = ring(HOOKAX, x0, rr(x0) + .9 * pull, f0); P.push(add(vmix(a, lead, .5), [0, -3 * (1 - pull), -2 * (1 - pull)])); for (let i = 0; i <= 44 * form; i++) { const v = i / 44, x = mix(x0, x1, v); P.push(ring(HOOKAX, x, rr(x) + .9 * pull * Math.max(0, 1 - v * 8), f0 - v * TAU)); } const z = P[P.length - 1], out = norm(vmix([.55, -1, .15], [0, -1, -.05], pull)), q0 = add(z, norm([1.4, -.6, .4]), 3 * (1 - pull) + .3), q = add(q0, out, mix(26, 30, pull)); P.push(q0, vmix(q0, q, .5), q); cord(G, cat(P, 2)); drawBob(G, q, out);
    }},
    whip: {hook: "nymph", dur: [2.4, 6.5, 4.6], yaw: -.3, pit: .2, cam: cam([[0, 22, -12, 130], [1, 14, 0, 104], [2.2, 18, -4, 90]]), draw(G, p) {
      dubBody(G, {x0: 74, x1: 24, n: 12, N: 12, R: x => mix(6, 3.4, (x - 24) / 50), c: C.olive, dens: 14}); const Rh = x => R0 + .7 * Math.sin(clamp((x - 7) / 18, 0, 1) * PI), w = wind([[25, 7, 13, Rh], [7, 22.6, 11, x => Rh(x) + 1.1]], 24), e = w.end; cord(G, w.pts);
      if (p < 1.03) { const L = mix(24, 62, P_(p, .15, .85)), q = add(e.p, e.d, L); cord(G, [e.p, q]); drawBob(G, q, e.d); return; }
      /* Dreieck: Faden zur Spitze des Werkzeugs, zurück an den Kopf und unter den neuen Windungen nach vorn zum Bobbin */
      const N = 5 * L_(p, 1.22, 1.92), form = P_(p, 1.02, 1.2), pull = P_(p, 2.1, 2.7), hy = x => Rh(x) + 2.3, W2 = [[22.2, 14.8, 5, over(x => { const o = Rh(x) + 1.68; return [[0, 0, o, o], [hy(x), 0, TH / 2, TH / 2]]; })]], v = wind(W2, N), f = v.end; cord(G, v.pts); const La = mix(1.5, 30, form) * (1 - pull), A = add(add(f.p, f.d, La), f.u, 2 * (1 - pull)), bk = [23.4, hy(22.6) - .2, -.5]; if (pull < .985) { const dA = norm(sub(A, [14, 0, 0])); cord(G, cat([f.p, vmix(f.p, A, .5), A, add(vmix(A, bk, .5), X, 3 * (1 - pull)), bk], 5)); if (pull < .7) drawHook(G, add(A, dA, .4), dA, X); }
      const cutE = P_(p, 2.78, 2.92), fr = [bk, [21, hy(21), 0], [17.4, hy(17.4), 0], [14, hy(14), 0], [8, hy(8) + .2, .3], [1, 4.6, 1.4]], dq = norm([-.62, -.75, .2]), q = add([-12, 1, 5], dq, 14 + 14 * pull); if (cutE < 1) { cord(G, cat(cutE > 0 ? fr.slice(0, 4) : fr.concat([[-12, 1, 5], q]), 5)); if (cutE > 0) cord(G, cat([fr[4], fr[5], [-12, 1, 5], q].map(v => add(v, Y, -cutE * 90)), 5)); if (cutE < .9) drawBob(G, add(q, Y, -cutE * 90), dq); } else cord(G, cat(fr.slice(0, 4), 5));
    }},
    broken: {hook: "nymph", dur: [3.4, 5, 3], cam: cam([[0, 52, -14, 130], [1, 48, -6, 104]]), draw(G, p) {
      dubBody(G, {x0: 86, x1: 52, n: 9, N: 9, R: x => mix(5, 3.4, (x - 52) / 34), c: C.olive, dens: 15}); const W = [base(12, 51)], e = wind(W, 99).end; cord(G, wind(W, 99).pts); const br = P_(p, .15, .5), on = P_(p, .5, .9), Lf = mix(26, 20, br), q = add(e.p, e.d, Lf), wob = br * (1 - on) * Math.sin(p * 40) * 2.5, q1 = add(q, [wob, 0, br * (1 - on) * 3]); cord(G, cat([e.p, vmix(e.p, q1, .5), q1], 5)); if (br < 1) { const b = add(q, Y, -br * 90); if (br > 0) cord(G, [add(b, Y, 5), b]); drawBob(G, b, e.d); } if (p > .5) drawPliers(G, vmix(add(q, [30, -8, 30]), add(q, Y, 1), on), e.d, X);
      if (p > 1) { /* neuer Faden: das Ende liegt oben auf den alten Windungen, die neuen gehen darüber */ const h = 3, T1 = x => onTop(h, clamp((50.6 - x) / 1.2, 0, 1)), W2 = [[40, 48.6, 6, over(x => [BS, T1(x)])], [48.6, 30, 13, over(x => { const k = clamp((x - 38.6) / 1.2, 0, 1); return [[0, 0, 2.4 + 1.2 * k, 2.4 + 1.2 * k], onTop(h + 1.2, k * clamp((50.6 - x) / 1.2, 0, 1))]; })]], N = 6 * L_(p, 1.1, 1.6) + 13 * L_(p, 1.68, 1.95), up = norm([.72, .66, .1]); thread(G, W2, N, 27, {c: C.th2}); const t = tagEnd(G, 40, Math.min(48.6, 40 + 8.6 / 6 * N) + .9, h, 0, p < 1.66 ? up : norm(vmix(up, X, L_(N, 6, 6.3))), p < 1.66 ? 34 : .2, C.th2); }
      const g = P_(p, 2.2, 2.5), s = P_(p, 2.5, 2.85); if (p > 2.05) drop(G, [44, mix(30, 5.4, g), 0], mix(2.3, 2.7, s), mix(1, 2.9, s));
    }}
  };
  /* Hakenlinie vom Öhr (0) bis zur Spitze (1), stop = Stelle, an der die Perle am Öhr sitzt */
  const HP = {};
  function hookPts(id) { if (HP[id]) return HP[id]; const l = FM.hookLine(id).wire, A = [0]; for (let i = 1; i < l.length; i++) A.push(A[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const S = A[A.length - 1], at = u => { const s = u * S; if (s > S - 1e-6) { const a = l[l.length - 2], b = l[l.length - 1], d = norm([b[0] - a[0], b[1] - a[1], 0]); return {p: [b[0] + d[0] * (s - S), b[1] + d[1] * (s - S), 0], d}; } let i = 1; while (i < A.length - 1 && A[i] < s) i++; const f = (s - A[i - 1]) / (A[i] - A[i - 1]); return {p: [mix(l[i - 1][0], l[i][0], f), mix(l[i - 1][1], l[i][1], f), 0], d: norm([l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1], 0])}; }; const bx = 9.2; return HP[id] = {at: u => at(u > .999 ? 1 + (u - .999) : u), stop: 1 - (bx + 1.2) / S, bx, S}; }

  /* ---------- Szene je Technik ---------- */
  const SURF = {steel: {mat: "metal", color: "#e9ecef", big: 1}, dark: {mat: "metal", color: "#4a4d53"}, brass: {mat: "metal", color: "#b08a4a", big: 1}, alu: {mat: "metal", color: "#8f969c", big: 1}, gold: {mat: "bead", color: "#efc56e"}, silver: {mat: "metal", color: "#d9dde0"}, lead: {mat: "metal", color: "#c9ccd1", big: 1}, wood: {mat: "quill", color: "#8a5a30"}, cord: {mat: "thread", color: "#ea6f26"}, cordw: {mat: "thread", color: "#f1ece0"}, cordb: {mat: "thread", color: "#3f9bd8"}, spool: {mat: "thread", color: "#ea6f26", stripe: 16}, spoolw: {mat: "thread", color: "#e8e2d4", stripe: 16}, spoolb: {mat: "thread", color: "#3f9bd8", stripe: 16}, furO: {mat: "fur", color: "#545830"}, furB: {mat: "fur", color: "#4a3020"}, furT: {mat: "fur", color: "#5c5c3c"}, furS: {mat: "fur", color: "#7a5d38"}, floss: {mat: "floss", color: "#e3a32c", stripe: 34}, lack: {mat: "gloss", color: "#c98a2a"}, pupil: {mat: "gloss", color: "#101012"}};
  function scene(id) {
    const t = T[id], sc = new T3.Scene(), fib = {}, sol = {}, own = [], list = [], vis = [], free = []; const bg = FR.backdrop(); sc.add(bg);
    if (t.hook) { const m = FM.make({id: "tie", slots: [{type: "hook", material: t.hook, size: 12}]}); m.solids.forEach(s => FR.KIT.solid(t.col ? Object.assign({}, s, {color: t.col}) : s, list)); FR.KIT.vise(m.vise.p, vis); list.concat(vis).forEach(x => sc.add(x)); }
    const vb = vis.map(m => m.geometry.attributes.position.array.slice()); let vo = 0, key = "";
    const G = {f: n => fib[n] || (fib[n] = new Fib(n === "thread" ? "post" : n === "quill" ? "hackle" : n, sc)), s: n => sol[n] || (sol[n] = new Sol(SURF[n], sc)), vise(o) { if (Math.abs(o - vo) < .01) return; vo = o; vis.forEach((m, i) => { const a = m.geometry.attributes.position; for (let k = 0; k < a.array.length; k += 3) { a.array[k] = vb[i][k] + o * .62; a.array[k + 1] = vb[i][k + 1] - o * .785; } a.needsUpdate = true; }); }};
    const F = {scene: sc, meshes: [], vise: [], bg, c: new T3.Vector3(46, -8, 0), r: 110};
    /* Bild zum Zeitpunkt p rechnen, nur wenn es sich geändert hat */
    F.at = p => { if (key === p) return false; key = p; for (const k in fib) fib[k].zero(); for (const k in sol) sol[k].zero(); t.draw(G, p); for (const k in fib) fib[k].flush(); for (const k in sol) sol[k].flush(); const c = t.cam(p); F.c.set(c[0], c[1], 0); F.r = c[2] * .62 + 26; return true; };
    F.free = () => { sc.children.slice().forEach(m => { m.geometry.dispose(); if (m !== bg) m.material.dispose(); if (m.userData.own) m.userData.depth.dispose(); }); };
    return F;
  }
  const YAW = -.2, PIT = .15;
  function camera(c, asp, yaw, pit, zoom) { const cm = new T3.PerspectiveCamera(16, asp, 40, 5000), w = Math.max(c[2], c[2] * .75 * asp) / zoom, dist = w / asp / 2 / Math.tan(8 * PI / 180); cm.near = Math.max(10, dist - 360); cm.position.set(c[0] + Math.sin(yaw) * Math.cos(pit) * dist, c[1] + Math.sin(pit) * dist, Math.cos(yaw) * Math.cos(pit) * dist); cm.lookAt(c[0], c[1], 0); cm.updateMatrixWorld(); cm.updateProjectionMatrix(); return cm; }
  function draw(x, F, id, p, w, h, n, count, lo, V) { F.at(p); const t = T[id], c = camera(V.cam || t.cam(p), w / h, (t.yaw == null ? YAW : t.yaw) + V.yaw, (t.pit == null ? PIT : t.pit) + V.pit, V.zoom), im = FR.stage(F, c, w, h, n, count, lo); x.save(); if (!V.left) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(im, 0, 0); x.restore(); }

  /* ---------- Ansicht auf der Seite: host, o = {label, onstep(k, u), onturn, onfail, onready, onplay} ---------- */
  const HOLD = 1.1, FULL = 64, RM = matchMedia("(prefers-reduced-motion: reduce)");
  function view(host, o) {
    const cv = document.createElement("canvas"), x = cv.getContext("2d"), V = {yaw: 0, pit: 0, zoom: 1, left: !!o.left}; let id = "", F = null, D = [], tm = 0, play = false, until = null, last = 0, n = 0, mv = 1, scl = 1, slow = 0, raf = 0, seen = true, gone = false, bad = 0, moved = -1e9, step = -1, sp = 1;
    cv.className = "k3 t3"; cv.tabIndex = 0; cv.setAttribute("role", "img"); host.appendChild(cv);
    const dur = () => D.reduce((a, d) => a + d + HOLD, 0), at = t => { let k = 0; while (k < D.length - 1 && t >= D[k] + HOLD) { t -= D[k] + HOLD; k++; } return [k, clamp(t / D[k], 0, 1)]; }, t0 = k => D.slice(0, k).reduce((a, d) => a + d + HOLD, 0);
    const kick = () => { if (!raf && !gone && F) raf = requestAnimationFrame(tick); };
    function tick(now) {
      raf = 0; if (gone || !F) return; if (!cv.isConnected) { destroy(); return; } const cw = host.clientWidth, ch = host.clientHeight; if (!cw || !ch || !seen || document.hidden) { last = 0; return; }
      const dt = last ? Math.min(.06, (now - last) / 1000) : 0; last = now;
      if (play) { tm += dt * sp; if (until != null && tm >= until) { tm = until; until = null; play = false; o.onplay(false); } if (tm >= dur()) tm = 0; }
      const [k, u] = at(tm), p = Math.min(k + u, D.length - 1e-6 + (u >= 1 && k === D.length - 1 ? 1e-6 : 0)), q = u >= 1 ? k + .9999 : p, ch_ = F.p !== q, live = ch_ || now - moved < 160; F.p = q; if (k !== step || o.ontime) { if (k !== step) { step = k; o.onstep(k); } if (o.ontime) o.ontime(tm / dur()); }
      const px = Math.min(window.devicePixelRatio || 1, live ? 2 : 3), s = Math.min(1, 1500 / (cw * px)) * (live ? scl : 1), w = Math.max(2, Math.round(cw * px * s)), h = Math.max(2, Math.round(ch * px * s));
      try {
        const a = performance.now(); if (live) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } draw(x, F, id, q, w, h, 0, mv, true, V); n = 0; const ms = performance.now() - a; if (ms > 24) { if (++slow > 2) { slow = 0; if (mv > 1) mv--; else if (scl > .5) scl *= .85; } } else { slow = Math.max(0, slow - .5); if (ms < 10 && mv < 4) mv++; } }
        else if (n < FULL) { if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; n = 0; } const c = n < 8 ? 8 : 4; draw(x, F, id, q, w, h, n, c, false, V); n += c; }
        if (o.onready) { const f = o.onready; o.onready = null; f(); } bad = 0;
      } catch (e) { if (++bad > 2) { destroy(); o.onfail(e); return; } n = 0; setTimeout(kick, 500 * bad); return; }
      if (live || play || n < FULL) kick(); else last = 0;
    }
    const lim = () => { V.yaw = clamp(V.yaw, -1.3, 1.5); V.pit = clamp(V.pit, -.9, 1.15); V.zoom = clamp(V.zoom, .8, 4); moved = performance.now(); if (o.onturn) o.onturn(Math.abs(V.yaw) + Math.abs(V.pit) + Math.abs(V.zoom - 1) > .02); kick(); }, pts = new Map(); let pd = 0; const sg = () => V.left ? 1 : -1;
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
    cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; const w = Math.max(320, cv.clientWidth); if (pts.size === 1) { V.yaw -= sg() * (e.clientX - p[0]) / w * 3.4; V.pit += (e.clientY - p[1]) / w * 2.6; } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) V.zoom *= d / pd; pd = d; } lim(); });
    const up = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { if (document.activeElement !== cv && !e.ctrlKey) return; e.preventDefault(); V.zoom *= Math.exp(-e.deltaY * .0012); lim(); }, {passive: false});
    cv.addEventListener("keydown", e => { const q = {ArrowLeft: [.12, 0, 1], ArrowRight: [-.12, 0, 1], ArrowUp: [0, .1, 1], ArrowDown: [0, -.1, 1], "+": [0, 0, 1.15], "-": [0, 0, 1 / 1.15]}[e.key]; if (!q) return; e.preventDefault(); V.yaw += sg() * -q[0]; V.pit += q[1]; V.zoom *= q[2]; lim(); });
    const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { last = 0; kick(); } }, {rootMargin: "80px"}) : null; if (io) io.observe(host); const ro = "ResizeObserver" in window ? new ResizeObserver(() => { n = 0; kick(); }) : null; if (ro) ro.observe(host);
    const vc = () => { last = 0; kick(); }; document.addEventListener("visibilitychange", vc);
    function destroy() { if (gone) return; gone = true; cancelAnimationFrame(raf); if (io) io.disconnect(); if (ro) ro.disconnect(); document.removeEventListener("visibilitychange", vc); if (F) F.free(); F = null; cv.remove(); }
    /* „Bewegung reduzieren“ verhindert nur den Start von selbst (auto), nicht den Tipp auf Abspielen */
    const setPlay = (v, auto) => { play = v && !(auto && RM.matches); last = 0; o.onplay(play); kick(); };
    return {destroy, reset() { V.yaw = V.pit = 0; V.zoom = 1; lim(); }, left(v) { V.left = v; n = 0; moved = performance.now(); kick(); }, speed(v) { sp = v; },
      show(k, label) { if (F) F.free(); id = k; D = T[k].dur; F = scene(k); tm = 0; n = 0; step = -1; until = null; V.yaw = V.pit = 0; V.zoom = 1; if (label) cv.setAttribute("aria-label", label); if (o.onturn) o.onturn(false); if (RM.matches) tm = t0(0) + D[0] + .5; setPlay(true, true); },
      play(v) { until = null; setPlay(v); }, seek(u) { tm = clamp(u, 0, .9999) * dur(); until = null; setPlay(false); },
      go(k) { k = clamp(k, 0, D.length - 1); if (RM.matches) { tm = t0(k) + D[k] + .5; setPlay(false); } else { tm = t0(k) + .001; until = t0(k) + D[k] + .4; setPlay(true); } }, get step() { return Math.max(0, step); }, get playing() { return play; }};
  }
  /* Einzelbild zum Zeitpunkt p, für Vorschaubilder und zum Prüfen */
  function shot(id, p, w, h, N, o) { const F = scene(id), cv = document.createElement("canvas"); cv.width = w; cv.height = h; const V = Object.assign({yaw: 0, pit: 0, zoom: 1}, o || {}), x = cv.getContext("2d"); let n = 0; while (n < N) { draw(x, F, id, p, w, h, n, Math.min(8, N - n), !!V.lo, V); n += 8; } F.free(); return cv; }
  /* Baukasten für weitere Motive (Werkzeugbilder: build/bind_bilder.html) */
  const KIT = {G3: {turn, cat, mix, clamp, add, norm, cross}, C, R0, X, Y, Z, TAU, wind, cord, thread, feather, dubBody, hair, tuft, drawBob, drawPliers, drawTwist, wire: (p, r, n) => FM.sweep(p, r, n || 8), ball: FM.ball, shade, lin, hookPts};
  return {supported: () => FR.supported(), view, shot, KIT, add: (id, t) => { T[id] = t; }, IDS: Object.keys(T), steps: id => T[id].dur.length, marks: id => { const d = T[id].dur, s = d.reduce((a, v) => a + v + HOLD, 0); let t = 0; return d.map(v => { const u = t / s; t += v + HOLD; return u; }); }};
})();
