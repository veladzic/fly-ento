/* Werkzeug für gerechnete, freigestellte Bilder (Tiere: build/tiere_bilder.html, Ausrüstung: build/gear_bilder.html).
   Ein Motiv ist eine Funktion m(K): K.s(Netz, Material, Farbe) setzt feste Teile, K.f(Material) Fasern. Gezeichnet wird mit der Bühne der Fliegen
   vor Schwarz und vor Weiß; daraus Farbe und Deckkraft. Gespeichert wird über build/fliegen_speichern.js nach site/fliegen. */
window.B3 = (function () {
  const T3 = THREE, FM = FlyModel, FR = FlyRender, PI = Math.PI, TAU = PI * 2, lin = FM.lin;
  const {turn, cat, mix, clamp, add, norm, cross} = TIE3D.KIT.G3, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const sub = (a, b) => add(a, b, -1), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => Math.hypot(...a), rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const hex = (c, k, j) => { const l = lin(c); return l.map((v, i) => clamp(v * (k == null ? 1 : k) * (j ? 1 + j[i] : 1), 0, 1)); };
  /* Drehachse x, Querschnitt Ellipse: st(t) = {x, y, z, w (halbe Breite), h (halbe Höhe oben), b (unten), e (Exponent: 2 rund, größer = kantig)} */
  function loft(st, seg, sides) {
    const P = [], U = [], I = []; seg = seg || 40; sides = sides || 36;
    for (let k = 0; k <= seg; k++) { const t = k / seg, q = st(t), a = st(Math.max(0, t - .01)), d = st(Math.min(1, t + .01)), g = norm([d.x - a.x, (d.y || 0) - (a.y || 0), (d.z || 0) - (a.z || 0)]), s = norm(cross(g, Math.abs(g[1]) > .95 ? X : Y)), u = norm(cross(s, g)), e = 2 / (q.e || 2);
      for (let j = 0; j <= sides; j++) { const h = j / sides * TAU, c = Math.cos(h), n = Math.sin(h), A = Math.sign(c) * Math.pow(Math.abs(c), e) * (c > 0 ? q.h : q.b == null ? q.h : q.b), B = Math.sign(n) * Math.pow(Math.abs(n), e) * q.w; P.push(q.x + u[0] * A + s[0] * B, (q.y || 0) + u[1] * A + s[1] * B, (q.z || 0) + u[2] * A + s[2] * B); U.push(t, j / sides); } }
    for (let k = 0; k < seg; k++) for (let j = 0; j < sides; j++) { const a = k * (sides + 1) + j, b = a + sides + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    return {p: P, u: U, i: I, w: sides + 1};
  }
  const egg = t => Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 2)));
  /* Netz verschieben, drehen, strecken: f = [Ursprung, Achse x, y, z] */
  const put = (G, f) => { const p = [], n = G.n ? [] : null; for (let k = 0; k < G.p.length; k += 3) { const q = [0, 1, 2].map(a => f[0][a] + G.p[k] * f[1][a] + G.p[k + 1] * f[2][a] + G.p[k + 2] * f[3][a]); p.push(...q); if (n) { const m = norm([0, 1, 2].map(a => G.n[k] * f[1][a] + G.n[k + 1] * f[2][a] + G.n[k + 2] * f[3][a])); n.push(...m); } } return Object.assign({}, G, {p, n: n || undefined}); };
  const ell = (c, a, b, d) => { const G = FM.ball([0, 0, 0], 1), p = [], n = []; for (let k = 0; k < G.p.length; k += 3) { p.push(c[0] + G.p[k] * a, c[1] + G.p[k + 1] * b, c[2] + G.p[k + 2] * d); n.push(...norm([G.n[k] / a, G.n[k + 1] / b, G.n[k + 2] / d])); } return {p, n, u: G.u, i: G.i}; };
  /* Fläche aus einem Vieleck in der Ebene, mit gerundeter Dicke: Umriss P [[a, b]…], f = [Ursprung, Achse a, Achse b, Normale], d Dicke, r Rundung */
  function slab(P, f, d, r) {
    const c = P.length, area = P.reduce((s, q, k) => { const n = P[(k + 1) % c]; return s + q[0] * n[1] - n[0] * q[1]; }, 0); if (area < 0) P = P.slice().reverse(); r = Math.min(r == null ? d * .3 : r, d / 2);
    const nor = P.map((q, k) => { const a = P[(k + c - 1) % c], b = P[(k + 1) % c], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), L = [], p = [], u = [], ix = [];
    for (let k = 0; k <= 5; k++) { const a = k / 5 * PI / 2; L.push([-r * (1 - Math.sin(a)), d / 2 - r * (1 - Math.cos(a))]); } const R = L.map(q => [q[0], q[1]]).concat(L.slice().reverse().map(q => [q[0], -q[1]]));
    R.forEach(([o, h], k) => P.forEach((q, j) => { p.push(...[0, 1, 2].map(a => f[0][a] + (q[0] + nor[j][0] * o) * f[1][a] + (q[1] + nor[j][1] * o) * f[2][a] + h * f[3][a])); u.push(k / R.length, j / c); }));
    for (let k = 0; k < R.length - 1; k++) for (let j = 0; j < c; j++) { const a = k * c + j, b = k * c + (j + 1) % c; ix.push(a, b, a + c, b, b + c, a + c); }
    const tri = T3.ShapeUtils.triangulateShape(P.map((q, j) => new T3.Vector2(q[0] - nor[j][0] * r, q[1] - nor[j][1] * r)), []), cap = [];
    [[0, 1], [R.length - 1, -1]].forEach(([k, s]) => { const b = p.length / 3, o = R[k]; P.forEach((q, j) => { p.push(...[0, 1, 2].map(a => f[0][a] + (q[0] + nor[j][0] * o[0]) * f[1][a] + (q[1] + nor[j][1] * o[0]) * f[2][a] + o[1] * f[3][a])); u.push((q[0] % 100) / 100, (q[1] % 100) / 100); }); tri.forEach(t => cap.push(...(s > 0 ? [b + t[0], b + t[1], b + t[2]] : [b + t[0], b + t[2], b + t[1]]))); });
    return {p, u, i: ix.concat(cap)};
  }
  /* Band entlang eines Wegs mit fester Querachse B: Breite w längs B, Dicke d; Querschnitt kantig (e) */
  function ribbon(P, B, w, d, e, sides) {
    const p = [], u = [], ix = [], n = P.length; sides = sides || 20; e = 2 / (e || 6);
    P.forEach((q, k) => { const t = k / (n - 1), b = typeof B === "function" ? norm(B(t)) : B, a = P[Math.max(0, k - 1)], c = P[Math.min(n - 1, k + 1)], g = norm(k === 0 && len(sub(P[0], P[n - 1])) < 1e-3 ? sub(P[1], P[n - 2]) : k === n - 1 && len(sub(P[0], P[n - 1])) < 1e-3 ? sub(P[1], P[n - 2]) : sub(c, a)), m = norm(cross(b, g)), W = (typeof w === "function" ? w(t) : w) / 2, D = (typeof d === "function" ? d(t) : d) / 2;
      for (let j = 0; j <= sides; j++) { const h = j / sides * TAU, x = Math.cos(h), y = Math.sin(h), A = Math.sign(x) * Math.pow(Math.abs(x), e) * D, C = Math.sign(y) * Math.pow(Math.abs(y), e) * W; for (let i = 0; i < 3; i++) p.push(q[i] + m[i] * A + b[i] * C); u.push(t, j / sides); } });
    for (let k = 0; k < n - 1; k++) for (let j = 0; j < sides; j++) { const a = k * (sides + 1) + j, b = a + sides + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    for (const [k, s] of [[0, 1], [n - 1, -1]]) { const b = p.length / 3; p.push(...P[k]); u.push(0, 0); for (let j = 0; j <= sides; j++) { const o = (k * (sides + 1) + j) * 3; p.push(p[o], p[o + 1], p[o + 2]); u.push(0, 0); } for (let j = 0; j < sides; j++) s > 0 ? ix.push(b, b + 1 + j, b + 2 + j) : ix.push(b, b + 2 + j, b + 1 + j); }
    return {p, u, i: ix};
  }
  /* Stoff: Netz aus loft mit Falten f(t, Winkel) entlang der Richtung von der Achse weg */
  const cloth = (st, seg, sides, f) => { const G = loft(st, seg, sides); seg = seg || 40; sides = sides || 36; for (let k = 0; k <= seg; k++) { const q = st(k / seg), c = [q.x, q.y || 0, q.z || 0]; for (let j = 0; j <= sides; j++) { const o = (k * (sides + 1) + j) * 3, d = [0, 1, 2].map(i => G.p[o + i] - c[i]), l = len(d) || 1, h = f(k / seg, j / sides * TAU); for (let i = 0; i < 3; i++) G.p[o + i] += d[i] / l * h; } } return G; };
  /* Watschuh: Ferse −x, Zehen +x, Sohle bei y = 0; put = Lage */
  function boot(K, f, o) {
    o = o || {}; const sn = Math.sin, S = (G, m, c, k) => K.s(f ? put(G, f) : G, m, hex(c, k)), g = o.k || 1;
    S(loft(t => { const x = -10.5 + 29.5 * t, e = Math.pow(egg(clamp(.05 + t * .92, 0, 1)), .35); return {x, y: 1.2, w: (4.7 + 1.1 * sn(t * PI * 1.05 - .2)) * e, h: 1.5, b: 1.3, e: 4}; }, 30, 40), "rubber", o.sole || "#1d1c1b", g);
    for (let k = 0; k < 9; k++) for (const z of [-3, 0, 3]) S(put(loft(t => ({x: t * 1.6 - .8, w: 1.1, h: .7, e: 4}), 3, 12), [[-8.4 + k * 3, .1, z], X, Y, Z]), "rubber", "#161615", g);
    const top = t => t < .36 ? mix(15.5, 14.2, t / .36) : mix(14.2, 5.2, ss(.36, .88, t)) * (t > .88 ? 1 - .45 * Math.pow((t - .88) / .12, 2) : 1);
    S(loft(t => { const x = -10 + 28 * t, e = Math.pow(egg(clamp(.04 + t * .93, 0, 1)), .42); return {x, y: 2.4, w: (4.4 + .9 * sn(t * PI * 1.1 - .3)) * e * (t < .4 ? .94 : 1), h: Math.max(.6, (top(t) - 2.4) * Math.pow(e, .5)), b: .8, e: 2.7}; }, 46, 44), "skin", o.col || "#6b5138", g);
    S(loft(t => { const x = 9.6 + 8.6 * t, e = Math.pow(egg(clamp(.30 + t * .67, 0, 1)), .5); return {x, y: 2.3, w: 5.35 * e, h: 4.0 * e, b: .9, e: 2.5}; }, 16, 40), "rubber", "#2b2622", g); S(loft(t => { const x = -10.6 + 6.6 * t, e = Math.pow(egg(clamp(.04 + t * .62, 0, 1)), .45); return {x, y: 2.3, w: 4.75 * e, h: 5.2 * e, b: .9, e: 2.6}; }, 14, 40), "rubber", "#2b2622", g);
    for (let k = 0; k < 5; k++) { const t = .42 + k * .075, x = -10 + 28 * t, y = top(t) + .5; S(FM.sweep(cat([[x - .6, y - 1.6, 3.3], [x, y + .25, 1.4], [x + .6, y + .4, 0], [x, y + .25, -1.4]], 6), .3, 8), "thread", "#cfc3a0", g * 1.2); for (const z of [3.2, -3.2]) S(ell([x - .4, y - 1.6, z], .5, .5, .3), "metal", "#9aa0a4"); }
    if (o.shaft) { /* Schaft mit Polsterrand und Öffnung */ S(loft(t => { const y = 11 + 8 * t; return {x: -3.6, y, w: 5.2 + .5 * sn(t * PI), h: 6.4 + .3 * sn(t * PI), b: 6.2}; }, 16, 44), "skin", o.shaftCol || "#4b4637", g); const R = Array.from({length: 49}, (_, k) => { const a = k / 48 * TAU; return [-3.5 + 6.2 * Math.cos(a), 19.2 + .5 * Math.cos(a), 5.1 * sn(a)]; }); S(FM.sweep(R, 1.15, 14), "fur", "#26251f", g); S(ell([-3.5, 18.6, 0], 5.4, .5, 4.4), "fur", "#0f0e0c", g); S(FM.sweep(cat([[-9.6, 16, 0], [-11.6, 20, 0], [-10.6, 23.4, 0], [-9, 19.6, 0]], 6), .55, 10), "thread", "#cf7a2c", g); }
  }
  const rrect = (w, h, r, n) => { const o = []; n = n || 8; [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]].forEach(([x, y, q]) => { for (let k = 0; k <= n; k++) { const a = (q + k / n) * PI / 2; o.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } }); return o; };
  const oval = (a, b, n) => Array.from({length: n || 40}, (_, k) => [a * Math.cos(k / (n || 40) * TAU), b * Math.sin(k / (n || 40) * TAU)]);

  function build(m) {
    const sc = new T3.Scene(), bg = FR.backdrop(), fib = {}, list = []; sc.add(bg);
    const K = {s(geo, mat, color, o) { FR.KIT.solid(Object.assign({geo, mat, color: color || "#888"}, o || {}), list, o && o.big); return K; },
      f(name) { if (fib[name]) return fib[name]; const b = fib[name] = {p: [], t: [], a: [], o: [], c: [], i: [], add(pts, w, c, o, rnd) { const n = pts.length, v = b.p.length / 3; if (typeof c === "string") c = lin(c); pts.forEach((q, k) => { const f = k / (n - 1), g = norm(sub(pts[Math.min(n - 1, k + 1)], pts[Math.max(0, k - 1)])), cc = typeof c === "function" ? c(f) : c, wd = typeof w === "function" ? w(f) : w, oo = o == null ? 1 : typeof o === "function" ? o(f) : o; for (const s of [-1, 1]) { b.p.push(...q); b.t.push(...g); b.a.push(s, wd, f, rnd == null ? .5 : rnd); b.o.push(oo); b.c.push(...cc); } if (k < n - 1) { const j = v + k * 2; b.i.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }); }}; return b; }};
    m(K); list.forEach(x => sc.add(x));
    for (const n in fib) { const b = fib[n], g = new T3.BufferGeometry(); [["position", "p", 3], ["aT", "t", 3], ["aA", "a", 4], ["aO", "o", 1], ["aC", "c", 3]].forEach(([k, q, z]) => g.setAttribute(k, new T3.Float32BufferAttribute(b[q], z))); g.setIndex(b.i); sc.add(FR.KIT.fib(g, n)); }
    return {scene: sc, meshes: [], vise: [], bg, c: new T3.Vector3(), r: 100};
  }
  const flat = v => new T3.ShaderMaterial({vertexShader: `void main(){gl_Position=vec4(position.xy,.9999,1.);}`, fragmentShader: `void main(){gl_FragColor=vec4(vec3(${v.toFixed(4)}),1.);}`, depthWrite: false, depthTest: false});
  /* o = {cam: [x, y, Breite], yaw, pit, r} */
  function camera(o, asp) { const c = new T3.PerspectiveCamera(16, asp, 40, 9000), w = o.cam[2], d = w / asp / 2 / Math.tan(8 * PI / 180), y = o.yaw || 0, p = o.pit || 0; c.near = Math.max(10, d - w * 1.5); c.far = d + w * 2; c.position.set(o.cam[0] + Math.sin(y) * Math.cos(p) * d, o.cam[1] + Math.sin(p) * d, Math.cos(y) * Math.cos(p) * d); c.lookAt(o.cam[0], o.cam[1], 0); c.updateMatrixWorld(); c.updateProjectionMatrix(); return c; }
  function draw(F, o, W, H, N) { const c = camera(o, W / H); let n = 0, im; F.c.set(o.cam[0], o.cam[1], 0); F.r = o.r || o.cam[2] * .62; while (n < N) { im = FR.stage(F, c, W, H, n, Math.min(8, N - n), false); n += 8; } const k = document.createElement("canvas"); k.width = W; k.height = H; const x = k.getContext("2d", {willReadFrequently: true}); x.drawImage(im, 0, 0); return k; }
  /* freigestellt: Bild mit Deckkraft, auf den Inhalt beschnitten (o.box = Rahmen behalten) */
  function cut(m, o, W, H, N) {
    const F = build(m); F.raw = true; F.flat0 = flat(0); const A = draw(F, o, W, H, N).getContext("2d").getImageData(0, 0, W, H).data; F.flat0 = flat(2); const B = draw(F, o, W, H, N).getContext("2d").getImageData(0, 0, W, H).data;
    const k = document.createElement("canvas"); k.width = W; k.height = H; const x = k.getContext("2d"), D = x.createImageData(W, H), d = D.data, L = v => { v /= 255; return v * v / .4; }, ac = c => Math.min(1, c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14)), so = c => c < .8 ? c : .8 + .2 * (1 - Math.exp(-(c - .8) / .2)), sr = c => c <= .0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - .055, g = o.gain || 1; let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let i = 0; i < d.length; i += 4) { let t = 0; for (let j = 0; j < 3; j++) t += L(B[i + j]) - L(A[i + j]); let a = 1 - t / 3 / 2; a = clamp((a - .012) / .97, 0, 1); if (a > 0) { for (let j = 0; j < 3; j++) { const c = L(A[i + j]) / Math.max(a, .02) * 1.18 * g; d[i + j] = Math.round(255 * sr(.38 * ac(c * 1.12) + .62 * so(c * 1.2))); } if (a > .06) { const X = i / 4 % W, Y = (i / 4 / W) | 0; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } } d[i + 3] = Math.round(a * 255); }
    x.putImageData(D, 0, 0); F.scene.children.forEach(q => q.geometry.dispose()); if (o.box) { x0 = 0; y0 = 0; x1 = W; y1 = H; } else { x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(W, x1 + 4); y1 = Math.min(H, y1 + 4); }
    return {k, x0, y0, w: x1 - x0, h: y1 - y0};
  }
  const fit = (r, w, h, pad) => { const s = Math.min(w / r.w, h ? h / r.h : 9) * (1 - (pad || 0)), c = document.createElement("canvas"); c.width = h && pad != null ? w : Math.round(r.w * s); c.height = h && pad != null ? h : Math.round(r.h * s); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; const a = Math.round(r.w * s), b = Math.round(r.h * s); x.drawImage(r.k, r.x0, r.y0, r.w, r.h, (c.width - a) / 2, (c.height - b) / 2, a, b); return c; };
  async function save(c, name, q) { const b = await new Promise(r => c.toBlob(r, "image/webp", q || .82)); await fetch("http://127.0.0.1:8791/" + name + ".webp", {method: "POST", body: new Blob([await b.arrayBuffer()])}); return name + " " + c.width + "x" + c.height + " " + (b.size / 1024).toFixed(1) + " KB"; }
  return {T3, FM, turn, cat, mix, clamp, add, sub, mul, len, norm, cross, X, Y, Z, PI, TAU, rng, ss, hex, lin, loft, egg, put, ell, slab, ribbon, cloth, boot, rrect, oval, tube: (p, r, n) => FM.sweep(p, r, n || 10), build, cut, fit, save};
})();
