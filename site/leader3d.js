"use strict";
/* Vorfach als räumliches Bild: Fliegenschnur mit Schlaufe, jedes Teil in seiner Stärke, echte festgezogene Knoten (leader-knots.js), Tippetring,
   Indikator und Fliegen aus dem Baukasten. Gezeichnet mit der Bühne der Fliegen (fly-render.js) und der Schnur der Knoten (knot3d.js).
   Eine Einheit im Raum ist ein halber Bildpunkt der Seite, dadurch sitzen die Schilder genau neben der Schnur. Knoten und Stärken sind stark vergrößert,
   die Längen der Teile stehen dabei. Lädt erst mit der Seite „Vorfach & Haken“. */
window.LEADER3D = (function () {
  const T3 = THREE, FM = FlyModel, FR = FlyRender, U = .5, RK = 3.9, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const add = (a, b, k) => a.map((v, i) => v + b[i] * (k == null ? 1 : k)), sub = (a, b) => add(a, b, -1), len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return a.map(v => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* Farbe je Teil: [Art der Oberfläche in knot3d.js, Farbe]; two = zweifarbiger Sighter */
  const SKIN = {line: [1, "#b9cf2e"], base: [0, "#c9d8e2"], mid: [0, "#7fb4ea"], tip: [0, "#f39a2b"], hv: [0, "#a9e03c"], sight: [0, "#ff5d7e"], sight2: [0, "#ffe04a"], ring: [2, "#c9cdd2"], indA: [1, "#ff5a26"], indB: [1, "#f2f1ea"]};
  const KN = {}, knot = k => KN[k] || (KN[k] = LEADER_KNOTS[k].map(s => s.split(",").map(p => p.split(" ").map(v => v / 10))));

  /* ---------- Netze sammeln, je Farbe eines ---------- */
  class Bag {
    constructor() { this.m = {}; }
    of(k) { return this.m[k] || (this.m[k] = {p: [], n: [], i: []}); }
    /* Strang durch pts mit Halbmesser r(Anteil, Index); Enden glatt geschlossen */
    tube(k, pts, r, sides) {
      const L = pts.filter((q, i) => !i || len(sub(q, pts[i - 1])) > 1e-3), n = L.length; if (n < 2) return; const G = this.of(k), b0 = G.p.length / 3, m = (sides = sides || 12) + 1, A = [0]; for (let i = 1; i < n; i++) A.push(A[i - 1] + len(sub(L[i], L[i - 1]))); let u = null;
      for (let q = -1; q <= n; q++) {
        const i = clamp(q, 0, n - 1), t = norm(sub(L[Math.min(n - 1, i + 1)], L[Math.max(0, i - 1)])), cap = q < 0 ? -1 : q === n ? 1 : 0; if (!u) u = Math.abs(t[2]) < .9 ? [0, 0, 1] : [0, 1, 0]; const c = norm(cross(t, u)); u = norm(cross(c, t)); const R = (typeof r === "function" ? r(A[i] / A[n - 1], A[i], A[n - 1]) : r) * (cap ? .55 : 1);
        for (let j = 0; j < m; j++) { const h = j / sides * TAU, a = Math.cos(h), b = Math.sin(h), d = [0, 1, 2].map(e => c[e] * a + u[e] * b); for (let e = 0; e < 3; e++) { G.p.push(L[i][e] + d[e] * R + t[e] * cap * R * .5); G.n.push(cap ? d[e] * .5 + t[e] * cap * .85 : d[e]); } }
      }
      for (let q = 0; q <= n; q++) for (let j = 0; j < sides; j++) { const a = b0 + q * m + j, b = a + m; G.i.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    /* Ring in der Ebene von a und b */
    ring(k, c, a, b, R, r) { const P = []; for (let i = 0; i <= 40; i++) { const h = i / 40 * TAU; P.push(add(add(c, a, Math.cos(h) * R), b, Math.sin(h) * R)); } this.tube(k, P, r, 12); }
    /* Kugelteil von Breite v0 bis v1 (0 oben, 1 unten) */
    ball(k, c, R, v0, v1) { const G = this.of(k), b0 = G.p.length / 3, A = 16, B = 32; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const a = mix(v0, v1, i / A) * Math.PI, h = j / B * TAU, d = [Math.sin(a) * Math.cos(h), Math.cos(a), Math.sin(a) * Math.sin(h)]; for (let e = 0; e < 3; e++) { G.p.push(c[e] + d[e] * R); G.n.push(d[e]); } } for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = b0 + i * (B + 1) + j, b = a + B + 1; G.i.push(a, a + 1, b, b, a + 1, b + 1); } }
  }

  /* ---------- Aufbau in Bildpunkten: x nach rechts, y nach oben, Nullpunkt links oben ----------
     sp.items = Liste aus {t: "sec", c, r, len, min, two, wave, ind} | {t: "knot", k: "blood" | "surgeon", tag} | {t: "ring", tag} ; sp.fly, sp.tagFly = Muster, sp.size = Größe der Fliege */
  function layout(sp, W, H, vert) {
    const n = sp.items.length, a = vert ? [0, -1, 0] : [1, 0, 0], b = vert ? [1, 0, 0] : [0, 1, 0], Z = [0, 0, 1], bz = cross(a, b)[2], O = vert ? [sp.x0, 0, 0] : [0, -sp.y0, 0], at = (s, o, z) => add(add(add(O, a, s), b, o || 0), Z, z || 0);
    const S = sp.items.filter(q => q.t === "sec"), K = sp.items.filter(q => q.t !== "sec"), avail = vert ? H - sp.top - sp.end : W - sp.top - sp.end; let kw = sp.kw, room = avail - K.length * kw; const need = S.reduce((q, s) => q + s.min, 0); if (room < need) { kw = Math.max(sp.kw * .72, (avail - need) / Math.max(1, K.length)); room = avail - K.length * kw; }
    /* Platz nach Länge verteilen, keins kleiner als sein Schild */
    const fix = new Set(), sum = S.reduce((q, s) => q + s.len, 0); let w = S.map(s => s.len / sum * room); if (room <= need) w = S.map(s => s.min / need * room); else for (let g = 0; g < 9; g++) { const L = S.reduce((q, s, i) => fix.has(i) ? q : q + s.len, 0), R = room - [...fix].reduce((q, i) => q + S[i].min, 0); w = S.map((s, i) => fix.has(i) ? s.min : s.len / L * R); const bad = w.findIndex((v, i) => !fix.has(i) && v < S[i].min); if (bad < 0) break; fix.add(bad); }
    let s = sp.top, i = 0; sp.items.forEach(q => { q.s0 = s; s += q.t === "sec" ? w[i++] : kw; q.s1 = s; }); return {a, b, bz, at, vert, kw, end: s};
  }
  /* Weg zwischen zwei Punkten mit Richtung am Anfang und Ende, dazu eine leichte Welle quer dazu */
  function path(p, dp, q, dq, wave, side) { const L = len(sub(q, p)), k = L * .42, n = Math.max(10, Math.round(L / 5)), o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, c1 = add(p, dp, k), c2 = add(q, dq, -k), v = [0, 1, 2].map(e => u * u * u * p[e] + 3 * u * u * t * c1[e] + 3 * u * t * t * c2[e] + t * t * t * q[e]), m = Math.sin(TAU * t) * Math.sin(Math.PI * t) * wave * 1.3; o.push(add(add(v, side, m), [0, 0, 1], m * .5)); } return o; }

  /* Fliege als fertige Netze, in den Raum gedreht: B = [Ursprung, Bild von x, y, z], s = Größe */
  const MODEL = {};
  function fly(bld, B, s, sc) {
    const m = MODEL[bld.id] || (MODEL[bld.id] = FM.make(bld)), rot = (v, i) => [0, 1, 2].map(e => B[1][e] * v[i] + B[2][e] * v[i + 1] + B[3][e] * v[i + 2]), pos = p => { const o = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { const q = rot(p, i); for (let e = 0; e < 3; e++) o[i + e] = B[0][e] + q[e] * s; } return o; }, dir = p => { const o = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) o.set(rot(p, i), i); return o; };
    for (const b of m.batches) { const g = new T3.BufferGeometry(), A = Float32Array.from(b.a); for (let i = 1; i < A.length; i += 4) A[i] *= s; [["position", pos(b.p), 3], ["aT", dir(b.t), 3], ["aA", A, 4], ["aO", Float32Array.from(b.b), 1], ["aC", Float32Array.from(b.c), 3]].forEach(q => g.setAttribute(q[0], new T3.BufferAttribute(q[1], q[2]))); g.setIndex(b.i); sc.add(FR.KIT.fib(g, b.name)); }
    const l = []; m.solids.forEach(o => FR.KIT.solid(Object.assign({}, o, {geo: Object.assign({}, o.geo, {p: Array.from(pos(o.geo.p)), n: o.geo.n ? Array.from(dir(o.geo.n)) : undefined})}), l)); l.forEach(x => sc.add(x));
  }

  /* ---------- Szene ---------- */
  function build(sp, W, H, vert) {
    const bag = new Bag(), sc = new T3.Scene(), F = layout(sp, W, H, vert), {a, b, at} = F, ks = F.kw / 92, Zv = [0, 0, F.bz], put = (p, s, off, k, flip) => add(add(add(at(s, off), a, p[0] * k * (flip ? -1 : 1)), b, p[1] * k), Zv, p[2] * k * (flip ? -1 : 1));
    const lab = [], flies = []; let from = null, dir = a, rk = 0;
    /* Schlaufe in Schlaufe: dicke Fliegenschnur, durch ihre Schlaufe läuft die des Vorfachs */
    { const s = sp.top - 34, R = 5.6, r = sp.items[0].r, P = [[-60, 0, 0], [-34, 0, 0], [-22, 1.5, -1], [-12, 7.5, -3], [2, 10, -2], [13, 8, 4], [17, 0, 6.5], [13, -8, 4], [2, -10, -2], [-12, -7.5, -3], [-22, -5, -1], [-30, -5.2, 0]], Q = [[30, 2.6, 0], [22, 3, -1], [12, 5, -4.6], [2, 6.2, 1], [-8, 11, 6.4], [-14, 9, 8], [-17, 0, 8.6], [-14, -9, 8], [-8, -11, 6.4], [2, -6.2, 1], [12, -5, -4.6], [22, -2, -1], [40, 0, 0]], cv = X => new T3.CatmullRomCurve3(X.map(q => new T3.Vector3(...put(q, s, 0, 1)))).getPoints(90).map(v => v.toArray()); bag.tube("line", cv(P), R, 18); bag.tube("line", [put([-sp.top - 30, 0, 0], s, 0, 1), put([-59, 0, 0], s, 0, 1)], R, 18); const q = cv(Q); bag.tube(sp.items[0].c, q, r, 12); bag.tube(sp.items[0].c, [put([20, 1, 0], s, 0, 1), put([31, .6, 0], s, 0, 1)], r * 1.75, 12); from = q[q.length - 1]; dir = a; rk = r; }
    /* zweifarbiger Sighter: das freie Stück in vier Bändern, die Knoten daneben einfarbig */
    const col = (it, P, r, l0, l1) => { if (!it.two) { bag.tube(it.c, P, r); return; } const A = [0]; for (let i = 1; i < P.length; i++) A.push(A[i - 1] + len(sub(P[i], P[i - 1]))); const cut = [0, 1, 2, 3, 4].map(k => k === 0 ? 0 : k === 4 ? P.length - 1 : A.findIndex(v => v >= mix(l0, l1, k / 4))); for (let k = 0; k < 4; k++) bag.tube(k % 2 ? "sight2" : "sight", P.slice(cut[k], cut[k + 1] + 1), (t, x) => r(0, A[cut[k]] + x)); };
    sp.items.forEach((it, i) => {
      if (it.t !== "sec") return; const nx = sp.items[i + 1], K = nx && nx.t === "knot" ? knot(nx.k) : null, last = !nx; let to, dt = a, tail = [], r1 = it.r;
      if (K) { const mid = (nx.s0 + nx.s1) / 2, cy = nx.k === "blood" ? -6 : 40, cx = nx.k === "blood" ? 0 : -11, A = K[0].map(p => put([p[0] + cx, p[1] + cy, p[2]], mid, 0, ks)), B0 = K[1].map(p => put([p[0] + cx, p[1] + cy, p[2]], mid, 0, ks)), B_ = nx.k === "blood" ? B0.reverse() : B0; to = A[0]; dt = norm(sub(A[2], A[0])); tail = A.slice(1); const nr = sp.items[i + 2] ? sp.items[i + 2].r : it.r, rm = RK * ks; r1 = clamp(it.r, rm * .92, rm * 1.12); nx.r2 = clamp(nr, rm * .8, rm); nx.out = B_; nx.r1 = r1; nx.mid = mid; }
      else if (nx) { const mid = (nx.s0 + nx.s1) / 2; to = at(mid - 19); nx.mid = mid; r1 = Math.min(it.r, 2.2); }
      else { const e = sp.eye(F, W, H); to = e.p; dt = e.d; r1 = e.r; }
      const P = path(from, dir, to, dt, Math.min(it.wave, len(sub(to, from)) * .045), b); const head = it.pre || [], full = head.concat(P, tail), tot = q => { let L = 0; for (let j = 1; j < q.length; j++) L += len(sub(q[j], q[j - 1])); return L; }, l0 = head.length ? tot(head) : 0, l1 = l0 + tot(P), r0 = rk;
      col(it, full, (t, x) => x < l0 ? r0 : x > l1 ? r1 : mix(mix(r0, it.r, ease((x - l0) / 26)), r1, ease((x - l1 + 26) / 26)), l0, l1);
      const mp = P[Math.floor(P.length / 2)]; lab.push({it, x: mp[0], y: -mp[1], s0: it.s0, s1: it.s1}); if (it.ind != null) { const q = P[clamp(Math.round(it.ind * (P.length - 1)), 2, P.length - 3)], R = sp.indR; bag.ball("indA", q, R, 0, .5); bag.ball("indB", q, R, .5, 1); bag.tube("ring", [add(q, [0, R + 1, 0]), add(q, [0, R - 1, 0])], 3, 12); lab.push({ind: it, x: q[0], y: -q[1], R}); }
      if (last) return; const g = sp.items[i + 2]; lab.push({knot: nx, x: at(nx.mid)[0], y: -at(nx.mid)[1]});
      if (nx.t === "ring") { const c = at(nx.mid), R = 6.4; bag.ring("ring", c, norm(add(a, [0, 0, 1], .55)), b, R, 1.5); const wrap = f => { const P1 = []; for (let j = 0; j <= 84; j++) { const h = j / 14 * TAU; P1.push(add(add(at(nx.mid + f * (18 - j / 84 * 9)), b, Math.cos(h) * 3), [0, 0, 1], Math.sin(h) * 3)); } return P1; }, lp = f => { const P1 = []; for (let j = 0; j <= 18; j++) { const h = j / 18 * TAU; P1.push(add(add(at(nx.mid + f * (R + .5)), a, Math.cos(h) * 3.2), [0, 0, 1], Math.sin(h) * 3.2)); } return P1; }; [[-1, it], [1, g]].forEach(([f, q]) => { const r = Math.min(q.r, 2) * .9; bag.tube(q.two ? "sight2" : q.c, wrap(f), r, 10); bag.tube(q.two ? "sight2" : q.c, lp(f), r, 10); bag.tube(q.two ? "sight2" : q.c, [at(nx.mid + f * 7), at(nx.mid + f * 20)], r, 10); }); from = at(nx.mid + 19); dir = a; rk = Math.min(g.r, 2.2); }
      else { g.pre = nx.out; from = nx.out[nx.out.length - 1]; dir = norm(sub(from, nx.out[nx.out.length - 3])); rk = nx.r2; }
      if (nx.tag) { /* Seitenarm: das stehen gelassene Ende (Knoten) oder ein Stück am Ring */
        const s0 = nx.t === "ring" ? add(at(nx.mid), b, vert ? -6 : -6) : tail[tail.length - 1], d0 = nx.t === "ring" ? (vert ? [-1, 0, 0] : [0, -1, 0]) : norm(add(a, b, vert ? -.4 : -.4)), ex = vert ? norm([-.8, -.72, 0]) : norm([.42, -1, 0]), ez = vert ? [0, 0, -1] : [0, 0, 1], ey = cross(ez, ex), E = add(add(s0, ex, vert ? 24 : 34), a, vert ? 4 : 8), T = path(s0, d0, E, ex, 0, b); bag.tube(nx.t === "ring" ? g.c : it.two ? "sight2" : it.c, T, nx.t === "ring" ? g.r : r1, 12); coil(bag, nx.t === "ring" ? g.c : it.c, E, ex, ey, ez, nx.t === "ring" ? g.r : r1); flies.push([sp.tagFly, [add(E, ex, 7), ex, ey, ez], sp.tagSize]); }
    });
    const e = sp.eye(F, W, H); coil(bag, sp.items[n1(sp)].c, e.p, e.d, cross(e.z || [0, 0, 1], e.d), e.z || [0, 0, 1], e.r); flies.push([sp.fly, [add(e.p, e.d, 7), e.d, cross(e.z || [0, 0, 1], e.d), e.z || [0, 0, 1]], sp.size]); lab.push({fly: 1, x: e.p[0], y: -e.p[1]});
    /* in Einheiten der Bühne, Mitte des Bilds = 0 */
    const M = p => { for (let i = 0; i < p.length; i += 3) { p[i] = (p[i] - W / 2) * U; p[i + 1] = (p[i + 1] + H / 2) * U; p[i + 2] *= U; } return p; };
    for (const k in bag.m) { const G = bag.m[k], g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(M(G.p), 3)); g.setAttribute("normal", new T3.Float32BufferAttribute(G.n, 3)); g.setIndex(G.i); const [kind, c] = SKIN[k], [mt, dp] = KNOT3D.skin(kind, c), me = new T3.Mesh(g, mt); me.frustumCulled = false; me.userData = {depth: dp, own: true}; sc.add(me); }
    flies.forEach(([bld, B, s]) => { const o = M(B[0].slice()); fly(bld, [o, B[1], B[2], B[3]], s * U, sc); });
    const bg = FR.backdrop(); sc.add(bg); const S = {scene: sc, meshes: [], vise: [], bg, calm: true, c: new T3.Vector3(), r: Math.hypot(W, H) / 2 * U}; S.free = () => sc.children.slice().forEach(m => { m.geometry.dispose(); if (m !== bg) m.material.dispose(); if (m.userData.own) m.userData.depth.dispose(); }); return [S, lab, F];
  }
  const n1 = sp => { let k = sp.items.length - 1; while (sp.items[k].t !== "sec") k--; return k; };
  /* Knoten am Öhr: Windungen um das Tippet und die Schlaufe durch das Öhr */
  function coil(bag, c, p, x, y, z, r) { const P = [], R = r * 1.9; for (let j = 0; j <= 98; j++) { const h = j / 14 * TAU, f = j / 98; P.push(add(add(add(p, x, -r * 2 * 6.2 * (1 - f) * .92 + 1), y, Math.cos(h) * R), z, Math.sin(h) * R)); } bag.tube(c, P, r * .92, 10); const Q = []; for (let j = 0; j <= 20; j++) { const h = j / 20 * TAU; Q.push(add(add(p, x, 4.5 - Math.cos(h) * 4.2), z, Math.sin(h) * 2.6)); } bag.tube(c, Q, r * .85, 10); }

  /* ---------- Ansicht: steht still, wird nach jeder Änderung in wenigen Bildern scharf ---------- */
  const N = 56;
  function view(host, o) {
    const cv = document.createElement("canvas"), x = cv.getContext("2d"); cv.className = "k3"; cv.setAttribute("role", "img"); host.prepend(cv); let sp = null, F = null, W = 0, H = 0, n = 0, raf = 0, seen = true, gone = false, bad = 0, ready = false;
    const kick = () => { if (!raf && !gone && sp) raf = requestAnimationFrame(tick); };
    function tick() {
      raf = 0; if (gone || !sp || !seen || document.hidden) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      try {
        if (!F || w !== W || h !== H) { if (F) F.free(); W = w; H = h; let l, g; [F, l, g] = build(sp, w, h, sp.vert); o.labels(l, g); n = 0; }
        const k = Math.min(Math.min(window.devicePixelRatio || 1, 3), 1900 / w), pw = Math.round(w * k), ph = Math.round(h * k), cam = new T3.PerspectiveCamera(12, w / h, 10, 9000), d = h * U / 2 / Math.tan(6 * Math.PI / 180); cam.near = Math.max(10, d - 300); cam.position.set(0, 0, d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const c = n < 4 ? 4 : 6, im = FR.stage(F, cam, pw, ph, n, c, false); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } x.drawImage(im, 0, 0); n += c; bad = 0; if (!ready) { ready = true; o.onready(); }
      } catch (e) { if (++bad > 2) { destroy(); o.onfail(e); return; } n = 0; if (F) F.free(); F = null; setTimeout(kick, 500 * bad); return; }
      if (n < N) kick();
    }
    const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; kick(); }, {rootMargin: "120px"}) : null; if (io) io.observe(host); const ro = "ResizeObserver" in window ? new ResizeObserver(kick) : null; if (ro) ro.observe(host);
    const vc = () => { if (n < N) kick(); }; document.addEventListener("visibilitychange", vc);
    function destroy() { if (gone) return; gone = true; cancelAnimationFrame(raf); if (io) io.disconnect(); if (ro) ro.disconnect(); document.removeEventListener("visibilitychange", vc); if (F) F.free(); F = null; cv.remove(); }
    return {destroy, cv, set(s, label) { sp = s; if (F) F.free(); F = null; if (label) cv.setAttribute("aria-label", label); kick(); }};
  }
  return {supported: () => FR.supported(), view};
})();
