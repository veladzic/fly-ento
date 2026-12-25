"use strict";
/* Knoten wie echte Schnur: macht aus den flachen Zeichnungen (knot-art.js: Verlauf und was oben liegt) räumliche Schnüre, die sich
   berühren statt sich zu durchdringen, und zeichnet sie mit der Bühne der Fliegen (fly-render.js): Licht, weiche Schatten, Bindetisch.
   Die Schnur wächst in jedem Schritt mit der Spitze voran, neue Stücke leuchten etwas heller, Windungen werden gezählt,
   beim Festziehen zieht sich die Lage zusammen und die Kamera geht näher heran. Ziehen dreht den Knoten.
   Maße in Bildpunkten der Zeichnung (Breite 400). Lädt erst mit dem ersten geöffneten Knoten */
window.KNOT3D = (function () {
  const T3 = THREE, FR = FlyRender, U = FR.GL.U, K = KNOTKIT, ART = KNOT_ART;
  /* Halbmesser und Farbe je Schnur: a, b = Monofil, f = Fliegenschnur, h = Haken, t = Röhrchen */
  const RAD = { a: 3.9, b: 3.9, d: 3.9, f: 5.7, h: 2.6, t: 6.4 };
  const SKIN = { a: [0, "#7fb4ea"], b: [0, "#f39a2b"], d: [0, "#7fb4ea"], f: [1, "#b9cf2e"], h: [2, "#3a3d44"], t: [3, "#dfe9ee"] };
  const FAR = 900, STEP = 3, RUN = 1e4, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const lin = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });

  /* ---------- Lage im Raum ----------
     Knoten der Rechnung alle STEP Punkte. Erst nur die Höhe: Wo sich zwei Stränge kreuzen, liegt der obere um eine Schnurdicke höher, dazwischen
     spannt sich die Schnur. Danach im Raum: Was sich noch durchdringt, schiebt sich auseinander, wie bei echten Windungen */
  const SOL = {};
  function solve(id, k) {
    const all = SOL[id] || (SOL[id] = []); if (all[k]) return all[k];
    const m = K.model(id, k), art = ART[id], my = art.y0 + art.h / 2, X = [], Y = [], Z = [], TZ = [], R = [], W = [], RK = [], C = [], S = [], TB = [], chains = [];
    const add = (x, y, z, tz, r, w, rk, c, s, tb) => { X.push(x - 200); Y.push(my - y); Z.push(z); TZ.push(tz); R.push(r); W.push(w); RK.push(rk); C.push(c); S.push(s); TB.push(tb); };
    /* Haken: feste Stücke. Das Öhr ist ein schräg stehender Ring, durch den die Schnur läuft */
    m.rope.filter(it => it.p.c === "h").forEach(it => {
      const pts = K.raw(it.p), n = Math.round(pts.len / STEP * 1.6), c = chains.length, a = X.length, eye = it.p.eye;
      for (let i = 0; i <= n; i++) {
        const q = pts[Math.round(i / n * (pts.length - 1))], s = i / n * pts.len; let z = 0;
        if (eye) z = (it.p.z > 9 ? 1 : -1) * Math.sqrt(Math.max(0, eye[3] ** 2 - (q[1] - eye[1]) ** 2)) * Math.sqrt(1 - (eye[2] / eye[3]) ** 2);
        else if (Math.abs(pts[0][1] - pts[Math.round(pts.length / 4)][1]) < 2) z = -7.1 * (1 - ease(s / 20));
        add(q[0], q[1], z, z, RAD.h * (eye ? .92 : 1), 0, it.p.z, c, s, 0);
      }
      chains.push({ c: "h", a, b: X.length - 1, seg: [[it, false, 0, n]], n, eye: !!eye, len: pts.len });
    });
    /* schon festgezogene Schnur aus knot-tight.js übernehmen */
    const use = (infoOf(id).use || {})[k] || {}; for (const c in use) if (frames(use[c][0])) pulled(use[c][0], use[c][1]).filter(o => o.c === c).forEach(o => { const q = chains.length, a = X.length; let L = 0; for (let i = 0; i < o.n; i++) { const j = i * 3; if (i) L += Math.hypot(o.p[j] - o.p[j - 3], o.p[j + 1] - o.p[j - 2], o.p[j + 2] - o.p[j - 1]); X.push(o.p[j]); Y.push(o.p[j + 1]); Z.push(o.p[j + 2]); TZ.push(o.p[j + 2]); R.push(RAD[c]); W.push(0); RK.push(10); C.push(q); S.push(L); TB.push(0); } chains.push({ c, a, b: X.length - 1, seg: [[{ j: -1, p: {} }, false, 0, o.n - 1]], n: o.n - 1, len: L }); }); else delete use[c];
    m.chains.filter(ch => !use[ch.c]).concat(m.rope.filter(it => it.p.c === "t").map(it => { const q = K.raw(it.p); return { c: "t", pts: q, seg: [[it, false, 0, q.length - 1]] }; })).forEach(ch => {
      const P = ch.pts; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      const n = Math.max(2, Math.round(L / STEP)), c = chains.length, a = X.length; let g = 0;
      for (let i = 0; i <= n; i++) {
        const u = i / n * (P.length - 1), i0 = Math.min(P.length - 2, Math.floor(u)), f = u - i0; while (g < ch.seg.length - 1 && u > ch.seg[g][3]) g++;
        const [it, rv, sa, sb] = ch.seg[g], v = clamp((u - sa) / (sb - sa || 1), 0, 1), tz = it.p.bow ? it.p.bow * Math.sin(Math.PI * v) : 0;
        add(mix(P[i0][0], P[i0 + 1][0], f), mix(P[i0][1], P[i0 + 1][1], f), tz * .5, tz, RAD[ch.c], ch.c === "t" ? 0 : 1, it.p.z + it.i * 1e-3, c, u / (P.length - 1) * L, ch.c === "t" ? 1 : it.p.inside ? 2 : 0);
      }
      chains.push({ c: ch.c, a, b: X.length - 1, seg: ch.seg, n: P.length - 1, ring: !!ch.ring, len: L });
    });
    /* Läuft eine Schnur durch einen schon festgezogenen Knoten, bleibt sie dort genau in seinen Windungen liegen: thru = { Schnur: [Rechnung, u, ab x, y der Zeichnung] } */
    const thru = (infoOf(id).thru || {})[k] || {}; for (const c in thru) { const [src, u, x0, y0] = thru[c]; if (!frames(src)) continue; const o = pulled(src, u).find(q => q.c === c), q = []; for (let i = 0; i < o.n; i++) q.push([o.p[i * 3], o.p[i * 3 + 1], o.p[i * 3 + 2]]); q.sort((a, b) => a[0] - b[0]);
      for (let i = 0; i < X.length; i++) { if (chains[C[i]].c !== c || X[i] < x0 - 200 || Math.abs(Y[i] - (my - y0)) > 1) continue; let j = 1; while (j < q.length - 1 && q[j][0] < X[i]) j++; const f = clamp((X[i] - q[j - 1][0]) / (q[j][0] - q[j - 1][0] || 1), 0, 1); Y[i] = mix(q[j - 1][1], q[j][1], f); Z[i] = TZ[i] = mix(q[j - 1][2], q[j][2], f); W[i] = 0; } }
    const N = X.length, OX = Float64Array.from(X), OY = Float64Array.from(Y), x = Float64Array.from(X), y = Float64Array.from(Y), z = Float64Array.from(Z);
    /* Nachbarn suchen */
    const grid = new Map(), cs = 15, I = [], J = [], D = [], SG = [];
    for (let i = 0; i < N; i++) { const kk = Math.floor(x[i] / cs) * 4096 + Math.floor(y[i] / cs); if (!grid.has(kk)) grid.set(kk, []); grid.get(kk).push(i); }
    for (let i = 0; i < N; i++) { const gx = Math.floor(x[i] / cs), gy = Math.floor(y[i] / cs); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of grid.get((gx + a) * 4096 + gy + b) || []) {
      if (j <= i || !(W[i] + W[j]) || (TB[i] | TB[j]) === 3) continue; let d = R[i] + R[j];
      if (C[i] === C[j]) { const ch = chains[C[i]], s = Math.abs(S[i] - S[j]), q = ch.ring ? Math.min(s, ch.len - s) : s; if (q < 7) continue; d = Math.min(d, d * Math.sin(Math.min(Math.PI / 2, q / d))); }
      if (Math.hypot(x[i] - x[j], y[i] - y[j]) > d + 4) continue; I.push(i); J.push(j); D.push(d); SG.push(RK[i] > RK[j] ? 1 : -1);
    } }
    const M = I.length, nb = (i, e) => { const ch = chains[C[i]], j = i + e; return j >= ch.a && j <= ch.b ? j : ch.ring ? (e > 0 ? ch.a + 1 : ch.b - 1) : -1; };
    const soft = (A, f, back, O) => { for (let i = 0; i < N; i++) { if (!W[i]) continue; const p = nb(i, -1), q = nb(i, 1); if (p >= 0 && q >= 0) A[i] += ((A[p] + A[q]) / 2 - A[i]) * f; A[i] += (O[i] - A[i]) * back; } };
    for (let t = 0; t < 170; t++) {
      soft(z, .5, .035, TZ);
      for (let q = 0; q < M; q++) { const i = I[q], j = J[q], dx = x[i] - x[j], dy = y[i] - y[j], h = dx * dx + dy * dy, d = D[q]; if (h > .66 * d * d) continue; const g = Math.sqrt(d * d - h) - SG[q] * (z[i] - z[j]); if (g > 0) { const w = g * SG[q] / (W[i] + W[j]) * .7; z[i] += w * W[i]; z[j] -= w * W[j]; } }
    }
    for (let t = 0; t < 90; t++) {
      const f = t < 60 ? 1 : .35; soft(z, .3 * f, .01, TZ); soft(x, .3 * f, .05 * f, OX); soft(y, .3 * f, .05 * f, OY);
      for (let q = 0; q < M; q++) {
        const i = I[q], j = J[q], d = D[q]; let dx = x[i] - x[j], dy = y[i] - y[j], dz = z[i] - z[j]; const h = dx * dx + dy * dy; if (h > d * d) continue;
        if (h < .3 * d * d && dz * SG[q] < 0) { dx = dy = 0; dz = SG[q] * .01; }
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; if (l >= d) continue; const g = (d - l) / l / (W[i] + W[j]) * .6; x[i] += dx * g * W[i]; y[i] += dy * g * W[i]; z[i] += dz * g * W[i]; x[j] -= dx * g * W[j]; y[j] -= dy * g * W[j]; z[j] -= dz * g * W[j];
      }
    }
    /* Lage je Stück merken: Beim nächsten Schritt rückt die liegende Schnur von hier aus */
    const res = { chains, x, y, z, R, S, m }, at = new Map(); chains.forEach(ch => ch.seg.forEach(sg => at.set(sg[0].p, [ch, sg]))); res.at = at;
    res.spot = (p, v) => { const e = at.get(p); if (!e) return null; const [ch, sg] = e, u = (sg[2] + (sg[1] ? 1 - v : v) * (sg[3] - sg[2])) / (ch.n || 1) * (ch.b - ch.a), i = Math.min(ch.b - 1, ch.a + Math.floor(u)), f = u - (i - ch.a); return [mix(x[i], x[i + 1], f), mix(y[i], y[i + 1], f), mix(z[i], z[i + 1], f)]; };
    return (all[k] = res);
  }

  /* ---------- Wo steht die Spitze? Jedes neue Stück bekommt eine Strecke, uT läuft mit der Zeit darüber ---------- */
  const lens = {};
  function runsOf(id, k) {
    const key = id + k; if (lens[key]) return lens[key];
    const S = K.timeline(id).steps[k], at = new Map(), st = ART[id].steps[k];
    S.runs.forEach((r, q) => { if (r.x != null) return; r.js.forEach((j, i) => at.set(j, [q * RUN + r.cum[i], q * RUN + r.cum[i + 1]])); r.co.forEach(([j, i]) => at.set(j, at.get(i))); });
    const now = t => { let v = -1; for (let q = 0; q < S.runs.length; q++) { const r = S.runs[q]; if (r.x != null) continue; const L = r.cum[r.cum.length - 1], a = r.K[0][0], b = r.K[r.K.length - 1][0]; if (t >= b) { v = q * RUN + L + 1000; continue; } if (t > a) v = q * RUN + r.s(t); break; } return v; };
    return (lens[key] = { S, at, st, now });
  }

  /* ---------- Netz ---------- */
  const SIDES = 14;
  function build(id, k, given) {
    const s = given || solve(id, k), prev = k && !given ? solve(id, k - 1) : null, run = runsOf(id, k), sets = {};
    for (const ch of s.chains) {
      const B = sets[ch.c] || (sets[ch.c] = { p: [], q: [], n: [], a: [], i: [] }), pt = [], rad = RAD[ch.c], n0 = ch.b - ch.a;
      /* Strecke am Stück und Untergrenze: liegende Stücke bleiben sichtbar, enden aber rund, wo das neue ansetzt */
      const mark = (sg, u) => { const [it, rv, a, b] = sg, r = run.at.get(it.j); if (!r) return null; let v = clamp((u - a) / (b - a || 1), 0, 1); if (rv) v = 1 - v; return r[0] + v * (r[1] - r[0]); };
      const heads = []; ch.seg.forEach(sg => { if (sg[0].j >= 0) heads.push([(sg[1] ? sg[3] : sg[2]) / ch.n * ch.len, run.at.get(sg[0].j)[0]]); });
      let g = 0;
      for (let i = 0; i <= n0 * 2; i++) {
        const j = ch.a + (i >> 1), P = q => (ch.ring ? ch.a + (((q - ch.a) % n0) + n0) % n0 : clamp(q, ch.a, ch.b)); let c;
        if (i & 1) c = [s.x, s.y, s.z].map(A => (-A[P(j - 1)] + 9 * A[j] + 9 * A[j + 1] - A[P(j + 2)]) / 16); else c = [s.x[j], s.y[j], s.z[j]];
        const u = i / (n0 * 2) * ch.n; while (g < ch.seg.length - 1 && u > ch.seg[g][3]) g++;
        const sg = ch.seg[g], it = sg[0]; let aS = -1e6, lo = -1e5, was = null, d = u / ch.n * ch.len;
        if (it.j >= 0) { aS = mark(sg, u); lo = -1e5; } else { let near = 14; for (const h of heads) { const e = Math.abs(h[0] - d); if (e < near) { near = e; aS = h[1] - e; lo = h[1]; } } if (prev) { let v = clamp((u - sg[2]) / (sg[3] - sg[2] || 1), 0, 1); was = prev.spot(it.p, sg[1] ? 1 - v : v); } }
        /* Hakenspitze */
        let r = rad * (ch.eye ? .92 : 1); if (ch.c === "h" && !ch.eye) r *= clamp((ch.len - d) / 20 + .06, .06, 1);
        pt.push({ c, w: was || c, r, s: aS, lo, f: it.j >= 0 ? 1 : 0 });
      }
      /* Enden: Hauptschnur läuft aus dem Bild, freie Enden sind glatt abgeschnitten */
      const art = ART[id], cap = e => {
        const a = e ? pt[pt.length - 1] : pt[0], b = e ? pt[pt.length - 5] || pt[0] : pt[4] || pt[pt.length - 1]; let t = a.c.map((v, i) => v - b.c[i]); const l = Math.hypot(...t) || 1; t = t.map(v => v / l); const add = [];
        const edge = Math.abs(a.c[0]) > 198.5 || a.c[1] < -art.h / 2 + 10.5 && ch.c !== "h" && Math.abs(t[1]) > .9; a.edge = edge;
        if (edge) { const q = given ? t : Math.abs(t[0]) > Math.abs(t[1]) ? [Math.sign(t[0]), 0, 0] : [0, Math.sign(t[1]), 0]; for (let i = 1; i <= 8; i++) { const m = i * i / 64 * FAR; add.push({ ...a, c: a.c.map((v, y) => v + q[y] * m), w: a.w.map((v, y) => v + q[y] * m), s: a.s - m * (a.f ? 0 : 1) }); } }
        else if (!ch.ring && ch.c !== "h") { const T = [t, e ? 1 : -1]; if (ch.c === "t") add.push({ ...a, r: a.r * .74, cut: [T, 1] }); else [[1, .34], [.93, .7], [.7, .92], [0, 1]].forEach(([q, nz]) => add.push({ ...a, c: a.c.map((v, y) => v + t[y] * a.r * .30 * Math.sqrt(1 - q * q)), w: a.w.map((v, y) => v + t[y] * a.r * .30 * Math.sqrt(1 - q * q)), r: a.r * q, cut: [T, nz] })); }
        return add;
      };
      const tail = cap(true), head = cap(false).reverse(), Q = head.concat(pt, tail), base = B.p.length / 3; ch.pt = pt; ch.edge = [pt[0].edge, pt[pt.length - 1].edge];
      let up = null;
      Q.forEach((o, i) => {
        const a = Q[Math.max(0, i - 1)].c, b = Q[Math.min(Q.length - 1, i + 1)].c; let t = b.map((v, y) => v - a[y]); let l = Math.hypot(...t); if (l < 1e-6) t = Q[Math.max(0, i - 1)].t || [1, 0, 0]; else t = t.map(v => v / l); o.t = t;
        if (!up) up = Math.abs(t[2]) < .9 ? [0, 0, 1] : [0, 1, 0]; const e = up[0] * t[0] + up[1] * t[1] + up[2] * t[2]; up = up.map((v, y) => v - t[y] * e); l = Math.hypot(...up) || 1; up = up.map(v => v / l); const sd = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]];
        for (let q = 0; q <= SIDES; q++) { const h = q / SIDES * TAU, cs = Math.cos(h), sn = Math.sin(h); let n = up.map((v, y) => v * cs + sd[y] * sn); const off = n.map(v => v * o.r); if (o.cut) { const nz = o.cut[1]; n = n.map((v, y) => v * Math.sqrt(1 - nz * nz) + o.cut[0][0][y] * nz); }
          B.p.push(...o.c); B.q.push(...o.w); B.n.push(...n, ...off); B.a.push(o.s, o.lo, o.f, 0); }
        if (i) for (let q = 0; q < SIDES; q++) { const v = base + (i - 1) * (SIDES + 1) + q, w = v + SIDES + 1; B.i.push(v, w, v + 1, w, w + 1, v + 1); }
      });
    }
    return { sets, s, run };
  }

  /* ---------- Festziehen ----------
     knot-tight.js liefert die gerechneten Zwischenbilder (Punkte in Zehnteln, Unterschiede). u = 0 locker bis 1 fest; cut = freie Enden kürzen */
  const PULL = {};
  function frames(id) {
    if (PULL[id] !== undefined) return PULL[id]; const D = typeof KNOT_TIGHT === "undefined" ? null : KNOT_TIGHT[id]; if (!D) return (PULL[id] = null);
    return (PULL[id] = D.map(ch => ({ c: ch.c, n: ch.n, f: ch.f.map(t => { const a = Float32Array.from(t.split(" "), Number); for (let i = 3; i < a.length; i++) a[i] += a[i - 3]; for (let i = 0; i < a.length; i++) a[i] /= 10; return a; }) })));
  }
  function pulled(id, u) {
    return frames(id).map(ch => { const q = clamp(u, 0, 1) * (ch.f.length - 1), i = Math.min(ch.f.length - 2, Math.floor(q)), f = q - i, a = ch.f[i], b = ch.f[i + 1], o = new Float32Array(a.length); for (let j = 0; j < o.length; j++) o[j] = a[j] + (b[j] - a[j]) * f; return { c: ch.c, n: ch.n, p: o }; });
  }

  /* wie solve(), aber mit der Schnur aus den Zwischenbildern. Mit cut werden freie Enden so weit vor dem Knoten abgeschnitten */
  function tight(id, k, u, cut) {
    const m = K.model(id, k), base = solve(id, k), X = [], Y = [], Z = [], R = [], S = [], chains = [], none = { j: -1, p: {} };
    const push = (c, eye, pts) => { const a = X.length; let L = 0; pts.forEach((q, i) => { if (i) L += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], q[2] - pts[i - 1][2]); X.push(q[0]); Y.push(q[1]); Z.push(q[2]); R.push(RAD[c]); S.push(L); }); chains.push({ c, eye, a, b: X.length - 1, n: pts.length - 1, len: L, seg: [[none, false, 0, pts.length - 1]] }); };
    base.chains.filter(ch => ch.c === "h").forEach(ch => { const p = []; for (let i = ch.a; i <= ch.b; i++) p.push([base.x[i], base.y[i], base.z[i]]); push("h", ch.eye, p); });
    let P = pulled(id, u).map(ch => { const p = []; for (let i = 0; i < ch.n; i++) p.push([ch.p[i * 3], ch.p[i * 3 + 1], ch.p[i * 3 + 2]]); return [ch.c, p]; });
    if (cut != null) P = P.map(([c, p], q) => {
      if (c === "f" && !cut.f) return [c, p]; const far = (e, i) => { const D = RAD[c]; let n = 0; for (let o = 0; o < P.length; o++) for (let j = 0; j < P[o][1].length; j++) { if (o === q && Math.abs(j - i) < 9) continue; const b = P[o][1][j]; if ((e[0] - b[0]) ** 2 + (e[1] - b[1]) ** 2 + (e[2] - b[2]) ** 2 < ((D + RAD[P[o][0]]) * 1.2) ** 2) { if (++n > 1) return false; j += 9; } } return true; };
      const trim = l => { const e = l[0]; if (Math.abs(e[0]) > 198.5 || e[1] < -ART[id].h / 2 + 10.5) return l; let i = 0; while (i < l.length - 12 && far(l[i], l === p ? i : l.length - 1 - i)) i++; let d = 0; while (i > 0 && d < cut.l) { d += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1], l[i][2] - l[i - 1][2]); i--; } return l.slice(i); };
      const a = trim(p), b = trim(a.slice().reverse()); return [c, b.reverse()];
    });
    /* Ecken der Rechnung glätten */
    P.forEach(([c, p]) => { for (let q = 0; q < 2; q++) p = p.map((v, i) => i && i < p.length - 1 ? v.map((e, y) => e * .5 + (p[i - 1][y] + p[i + 1][y]) * .25) : v); push(c, false, p); }); return { chains, fest: true, x: X, y: Y, z: Z, R, S, m, at: new Map(), spot: () => null };
  }
  const infoOf = id => (typeof KNOT_INFO === "undefined" ? {} : KNOT_INFO[id] || {}), pullOf = (id, k) => { const q = infoOf(id).pull; return q && q[k] && frames(id) ? q[k] : null; };

  /* ---------- Farben und Licht ---------- */
  const VS = `attribute vec3 aW,aN,aO;attribute vec4 aS;uniform float uT,uM;uniform vec3 uX0,uXs,uXt;varying vec3 vP,vN;varying vec2 vS;varying vec4 vA;
    void main(){vec3 c=mix(aW,position,uM);c=uX0+(c-uX0)*uXs+uXt;float hi=max(uT,aS.y),d=hi-aS.x,r=length(aO),k=1.;if(d<r)k=d<=0.?0.:sqrt(max(0.,1.-pow(1.-d/r,2.)));
      vP=c+aO*k;vN=aN;vS=vec2(hi-aS.x,aS.z);vA=vec4(1.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
  const SHADE = `
    uniform vec3 uCol;uniform int uKind;uniform float uHi;varying vec3 vP,vN;varying vec2 vS;
    void main(){if(vS.x<0.)discard;vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 L=uKeyDir;
      if(uKind==1)N=normalize(N+(vec3(vn3(vP*1.7),vn3(vP*1.7+7.),vn3(vP*1.7+15.))-.5)*.07);
      vec3 H=normalize(L+V),R=reflect(-V,N);float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.),nl=dot(N,L),nh=max(dot(N,H),0.);
      float sh=shad(uKeyTex,uKeyMat,vP+N*.35,.45,.22,.0014),as=shad(uAmbTex,uAmbMat,vP+N*.35,.45,.16,.0018),ao=as*max(dot(N,uAmbDir),0.)*2.,oc=mix(.35,1.,as);vec3 c,a=uCol;
      if(uKind==2){vec3 F=a+(1.-a)*fr,e=env(R,.12)*mix(.35,1.2,smoothstep(-.55,.45,R.y));e+=vec3(.42,.42,.44)*smoothstep(-.05,.95,R.y)+vec3(.05);c=F*e*oc+F*uKeyCol*sh*pow(nh,240.)*2.6+a*uKeyCol*max(nl,0.)*sh*.35+a*irr(N)*ao;}
      else if(uKind==1){a=mix(a,a*1.25+.05,uHi*vS.y);c=a*(uKeyCol*sh*(max(nl,0.)*.62+max(nl*.5+.5,0.)*.14)+irr(N)*ao*1.25)+env(R,.30)*(.025+.35*fr)*oc+uKeyCol*sh*pow(nh,34.)*.16+a*sqrt(a)*uKeyCol*pow(clamp(dot(-V,L)*.5+.5,0.,1.),2.)*.12;c+=a*vec3(.5,.68,.95)*pow(max(0.,dot(N,RIM)),1.5)*.5;}
      else if(uKind==3){float ed=pow(1.-nv,2.2);c=env(R,.05)*(.035+.75*fr)+uCol*(.012+.16*ed)+uKeyCol*sh*(pow(nh,420.)*2.4+pow(nh,40.)*.05);gl_FragColor=vec4(c,1.);return;}
      else{a=mix(a,a*1.45+.10,uHi*vS.y);vec3 K=a/max(a.r,max(a.g,a.b)),T=normalize(refract(-V,N,.66));float bk=pow(max(dot(-N,L)*.5+.5,0.),3.),rim=mix(.30,1.,smoothstep(.02,.62,nv)),fc=pow(max(0.,1.-abs(dot(N,normalize(cross(cross(V,L),V)))+.42)*1.9),2.);
        vec3 th=env(normalize(T+vec3(0.,.30,0.)),.30)*.75+env(normalize(vec3(-N.x,-N.y*.6+.5,-N.z)),.5)*.35;
        c=(K*mix(vec3(1.),K,.55)*(th*oc+uKeyCol*sh*(bk*.42+fc*.34+.05)+irr(N)*ao*.40)+a*(uKeyCol*sh*max(nl*.5+.5,0.)*.20+irr(N)*ao*.55))*rim;
        c+=env(R,.05)*(.05+.80*fr)*oc+uKeyCol*sh*(pow(nh,700.)*6.+pow(nh,60.)*.09);c+=(a*.7+.12)*vec3(.5,.68,.95)*pow(max(0.,dot(N,RIM)),1.8)*.45*oc;}
      gl_FragColor=vec4(c,1.);}`;
  const DFS = FR.GL.HEAD + `varying vec2 vS;void main(){if(vS.x<0.)discard;gl_FragColor=vec4(1.);}`;
  const DROPVS = `varying vec3 vP,vN;varying vec2 vS;void main(){vP=position;vN=normal;vS=vec2(1.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;

  const halves = v => { const n = [], o = []; for (let i = 0; i < v.length; i += 6) { n.push(v[i], v[i + 1], v[i + 2]); o.push(v[i + 3], v[i + 4], v[i + 5]); } return [n, o]; };
  /* ---------- Szene eines Schritts ---------- */
  function scene(id, k) {
    const pl = pullOf(id, k), b = build(id, k, pl && tight(id, k, pl[1], pl[2])), sc = new T3.Scene(), meshes = [], own = { uT: { value: 0 }, uM: { value: 1 }, uHi: { value: 0 }, uX0: { value: new T3.Vector3() }, uXs: { value: new T3.Vector3(1, 1, 1) }, uXt: { value: new T3.Vector3() } };
    for (const c in b.sets) {
      const B = b.sets[c], g = new T3.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new T3.Float32BufferAttribute(a, s)); f("position", B.p, 3); f("aW", B.q, 3); f("aS", B.a, 4);
      const [n, o] = halves(B.n); f("aN", n, 3); f("aO", o, 3); g.setIndex(B.i); g.userData = { c };
      const [kind, col] = SKIN[c], u = Object.assign({}, U, own, { uCol: { value: new T3.Vector3(...lin(col)) }, uKind: { value: kind } }), glass = kind === 3;
      const me = new T3.Mesh(g, new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: FR.GL.COMMON + SHADE, uniforms: u, side: T3.DoubleSide, transparent: glass, blending: glass ? T3.AdditiveBlending : T3.NoBlending, depthWrite: !glass })); me.frustumCulled = false; if (glass) me.renderOrder = 5;
      else me.userData = { depth: new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: DFS, uniforms: own, side: T3.DoubleSide, colorWrite: false }), own: true };
      meshes.push(me); sc.add(me);
    }
    const bg = FR.backdrop(); sc.add(bg);
    const F = { scene: sc, meshes, vise: [], bg, c: new T3.Vector3(), r: 210, own, b, k, pl, u: pl ? pl[1] : 1 };
    /* Zuziehen: Netz mit der Lage u neu füllen (gleich viele Punkte, nur andere Stellen) */
    F.fill = u => { if (!pl || Math.abs(u - F.u) < 1e-4) return; F.u = u; F.b = build(id, k, tight(id, k, u, pl[2])); meshes.forEach(me => { const B = F.b.sets[me.geometry.userData.c], A = me.geometry.attributes, [n, o] = halves(B.n); [["position", B.p], ["aW", B.q], ["aS", B.a], ["aN", n], ["aO", o]].forEach(([q, v]) => { if (A[q].array.length === v.length) A[q].array.set(v); else me.geometry.setAttribute(q, new T3.Float32BufferAttribute(v, A[q].itemSize)); A[q].needsUpdate = true; }); }); };
    F.reg = region(id, k, b.s); F.wet = ART[id].steps[k].drop ? drops(b.s, F.reg, sc) : null;
    F.free = () => { sc.children.slice().forEach(m => { m.geometry.dispose(); if (m !== bg) m.material.dispose(); if (m.userData.own) m.userData.depth.dispose(); }); };
    return F;
  }
  /* Ausdehnung des Knotens: ohne die geraden Schnüre, die aus dem Bild laufen */
  function region(id, k, s) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, eye = null; const put = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    /* fest: die Hauptschnur zählt erst ab der Stelle, an der sie einen anderen Strang berührt */
    const alone = (i, ch) => { for (const o of s.chains) for (let j = o.a; j <= o.b; j++) if ((o !== ch || Math.abs(j - i) > 9) && (s.x[i] - s.x[j]) ** 2 + (s.y[i] - s.y[j]) ** 2 + (s.z[i] - s.z[j]) ** 2 < (1.3 * (s.R[i] + s.R[j])) ** 2) return false; return true; };
    for (const ch of s.chains) {
      let a = ch.a, b = ch.b; const out = i => Math.abs(s.x[i]) > 198.5 || s.y[i] < -ART[id].h / 2 + 10.5, go = s.fest ? e => { let i = e > 0 ? a : b; if (!out(i)) return; while (i > ch.a - 1 && i < ch.b + 1 && alone(i, ch)) i += e; if (e > 0) a = Math.min(i, ch.b); else b = Math.max(i, ch.a); } : e => { let i = e > 0 ? a : b; if (Math.abs(s.x[i]) < 198.5 && ch.c !== "t") return; const y = s.y[i]; while (i >= ch.a && i <= ch.b && Math.abs(s.y[i] - y) < 4) i += e; if (e > 0) a = Math.min(i, ch.b); else b = Math.max(i, ch.a); };
      if (ch.eye) { const q = s.m.rope.find(it => it.p.eye).p.eye, art = ART[id]; eye = [q[0] - 200, art.y0 + art.h / 2 - q[1]]; }
      if (ch.c !== "h" && ch.c !== "t") { go(1); go(-1); if (!s.fest && ch.c === "a" && id === "perfection") while (b > a && s.y[a] < -ART[id].h / 2 + 60) a++; }
      if (b - a > 2) for (let i = a; i <= b; i++) put(s.x[i], s.y[i]);
    }
    if (x0 > x1) { x0 = -60; x1 = 60; y0 = -20; y1 = 20; }
    return { x0, x1, y0, y1, eye };
  }
  /* Wassertropfen auf der angefeuchteten Schnur */
  function drops(s, reg, sc) {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ids = []; for (const ch of s.chains) if (ch.c === "a" || ch.c === "b") for (let i = ch.a; i <= ch.b; i++) if (s.x[i] > reg.x0 - 14 && s.x[i] < reg.x1 + 14) ids.push(i);
    const P = [], NN = [], I = [], put = (c, r) => { const base = P.length / 3, a = 8, b = 12; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const t = i / a * Math.PI, h = j / b * TAU, n = [Math.sin(t) * Math.cos(h), Math.cos(t), Math.sin(t) * Math.sin(h)]; P.push(c[0] + n[0] * r, c[1] + n[1] * r * 1.08, c[2] + n[2] * r); NN.push(...n); if (i < a && j < b) { const q = base + i * (b + 1) + j, w = q + b + 1; I.push(q, w, q + 1, w, w + 1, q + 1); } } };
    for (let q = 0; q < 26 && ids.length; q++) { const i = ids[Math.floor(rnd() * ids.length)], h = rnd() < .45 ? -Math.PI / 2 + (rnd() - .5) * .9 : (rnd() - .5) * 2.6, r = 1.0 + rnd() * rnd() * 2.6, e = s.R[i] + r * .15; put([s.x[i], s.y[i] + Math.sin(h) * e, s.z[i] + Math.cos(h) * e], r); }
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T3.Float32BufferAttribute(NN, 3)); g.setIndex(I);
    const m = new T3.Mesh(g, new T3.ShaderMaterial({ vertexShader: DROPVS, fragmentShader: FR.GL.COMMON + SHADE, uniforms: Object.assign({}, U, { uCol: { value: new T3.Vector3(.75, .9, 1) }, uKind: { value: 3 }, uHi: { value: 0 } }), transparent: true, blending: T3.AdditiveBlending, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 6; sc.add(m); return m;
  }

  /* ---------- Bildausschnitt ---------- */
  const aspect = id => Math.max(.5, ART[id].h / 400 * 1.06);
  const FRAMES = {};
  function boxOf(id, k) { const p = pullOf(id, k); return region(id, k, p ? tight(id, k, p[1], p[2]) : solve(id, k)); }
  function frameOf(id, F) {
    const key = id + F.k; if (FRAMES[key]) return FRAMES[key]; const h = ART[id].h, asp = aspect(id), st = ART[id].steps, last = F.k === st.length - 1, isT = k => !!pullOf(id, k);
    /* lockere Schritte teilen sich einen Ausschnitt, so springt das Bild nicht; der feste Knoten wird nah gezeigt */
    let g = boxOf(id, F.k); if (!isT(F.k)) { let k = 0; for (; k < st.length; k++) { if (isT(k)) continue; const q = boxOf(id, k); g = { x0: Math.min(g.x0, q.x0), x1: Math.max(g.x1, q.x1), y0: Math.min(g.y0, q.y0), y1: Math.max(g.y1, q.y1), eye: g.eye || q.eye }; } }
    let { x0, x1, y0, y1 } = g; if (g.eye) { x0 = Math.min(x0, g.eye[0] - 14); x1 = Math.max(x1, g.eye[0] + 14); y0 = Math.min(y0, g.eye[1] - 14); y1 = Math.max(y1, g.eye[1] + 14); }
    if (!isT(F.k)) { const w = Math.max(x1 - x0 + 70, (y1 - y0 + 44) / asp, 240); return (FRAMES[key] = w >= 392 ? { x: 0, y: 0, w: Math.max(400, h * 1.02 / asp), full: true } : { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w, full: true }); }
    const w = clamp(Math.max((x1 - x0) * (last ? 1.6 : 1.9), (y1 - y0) * 1.45 / asp, last ? 120 : 160), 0, 400); return (FRAMES[key] = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w, full: false });
  }
  const YAW = -.12, PIT = .16;
  function camera(fr, asp, yaw, pit, zoom) {
    const cam = new T3.PerspectiveCamera(16, 1 / asp, 40, 6000), w = fr.w / zoom, dist = w * asp / 2 / Math.tan(8 * Math.PI / 180); cam.near = Math.max(10, dist - 420);
    cam.position.set(fr.x + Math.sin(yaw) * Math.cos(pit) * dist, fr.y + Math.sin(pit) * dist, Math.cos(yaw) * Math.cos(pit) * dist); cam.lookAt(fr.x, fr.y, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return cam;
  }

  /* ---------- Beschriftung, in das fertige Bild gezeichnet ---------- */
  const txt = v => (typeof v === "string" ? v : T(v[0], v[1])), INFO = typeof KNOT_INFO === "undefined" ? {} : KNOT_INFO, FREE = ["freies Ende", "tag end"];
  const HOT = "#ff6a45";
  function overlay(x, V, F, S, t, fr, cam, w, h, px) {
    const id = V.id, k = F.k, st = ART[id].steps[k], info = INFO[id] || {}, art = ART[id], s = F.b.s, v3 = new T3.Vector3();
    const P = (a, b, c) => { v3.set(a, b, c).project(cam); return [(v3.x * .5 + .5) * w, (.5 - v3.y * .5) * h]; }, W2 = (X, Y) => fr.full || V.turned ? P(X - 200, art.y0 + art.h / 2 - Y, 12) : [X / 400 * w, h / 2 + (Y - art.y0 - art.h / 2) / 400 * w];
    const small = w / px < 420, fs = (small ? 10.5 : 12.5) * px, font = (b, z = 1) => `${b} ${fs * z}px "Inter Tight",system-ui,sans-serif`;
    x.save(); x.lineCap = x.lineJoin = "round"; x.textBaseline = "middle";
    /* belegte Stellen, damit Schilder nicht auf der Schnur liegen */
    if (!V.dots || V.dotK !== k) { V.dotK = k; V.dots = []; s.chains.forEach(ch => { for (let i = ch.a; i <= ch.b; i += 2) V.dots.push(i); }); }
    const busy = V.dots.map(i => P(s.x[i], s.y[i], s.z[i])), rp = 4.4 / fr.w * w * V.zoom, taken = [];
    const cost = (a, b, cw, ch) => { let c = 0; for (const q of busy) { const dx = Math.max(0, Math.abs(q[0] - a) - cw / 2), dy = Math.max(0, Math.abs(q[1] - b) - ch / 2); if (dx * dx + dy * dy < rp * rp) c += 1; } for (const q of taken) if (Math.abs(q[0] - a) < (q[2] + cw) / 2 && Math.abs(q[1] - b) < (q[3] + ch) / 2) c += 40; c += 60 * (Math.max(0, cw / 2 + 4 * px - a) + Math.max(0, a + cw / 2 + 4 * px - w) + Math.max(0, ch / 2 + 3 * px - b) + Math.max(0, b + ch / 2 + 3 * px - h)) / w * 8; return c; };
    /* Pfeile */
    let q = -1; S.runs.forEach(r => {
      if (r.x == null) return; const p = st.add[r.x], o = t === Infinity ? 1 : clamp((t - r.a) / (r.b - r.a), 0, 1); if (!o) return; q++;
      const L = K.raw(p).map(e => W2(e[0], e[1])), m = L.length - 1, e = L[m], bk = L[Math.max(0, m - 5)], an = Math.atan2(e[1] - bk[1], e[0] - bk[0]), z = (small ? 6.5 : 8.5) * px, body = L.slice(0, Math.max(2, m - 2));
      x.globalAlpha = o; const line = () => { x.beginPath(); body.forEach((c, i) => (i ? x.lineTo(...c) : x.moveTo(...c))); x.stroke(); }, tip = () => { x.beginPath(); x.moveTo(e[0] + Math.cos(an) * z * .9, e[1] + Math.sin(an) * z * .9); x.lineTo(e[0] + Math.cos(an + 2.45) * z, e[1] + Math.sin(an + 2.45) * z); x.lineTo(e[0] + Math.cos(an - 2.45) * z, e[1] + Math.sin(an - 2.45) * z); x.closePath(); };
      x.strokeStyle = "rgba(8,8,10,.6)"; x.lineWidth = 6 * px; line(); tip(); x.stroke(); x.strokeStyle = x.fillStyle = HOT; x.lineWidth = 2.6 * px; line(); tip(); x.fill(); x.globalAlpha = 1;
      const b = L.reduce((a, c) => [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[0]), Math.max(a[3], c[1])], [1e9, 1e9, -1e9, -1e9]); taken.push([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[2] - b[0] + 10 * px, b[3] - b[1] + 10 * px]);
    });
    const label = (text, a, b, o, strong) => {
      x.font = font(600); const cw = x.measureText(text).width + 12 * px, ch = fs * 1.75; let best = null; const key = text + (strong ? "!" : ""), was = V.spot[key];
      for (const r of [1, 1.7, 2.6]) for (let i = 0; i < 12; i++) { const an = i / 12 * TAU, ox = Math.cos(an) * (cw / 2 + 9 * px * r), oy = Math.sin(an) * (ch / 2 + 11 * px * r), c = cost(a + ox, b + oy, cw, ch) + r * .8 + (was && was[0] === i && was[1] === r ? -3 : 0) + Math.abs(Math.cos(an)) * .5; if (!best || c < best[0]) best = [c, i, r, a + ox, b + oy]; }
      /* Schild wandert weich zur neuen Stelle, statt zu springen */
      let cx = best[3] - a, cy = best[4] - b; if (was && t !== Infinity && V.live) { cx = mix(was[2], cx, .16); cy = mix(was[3], cy, .16); } V.spot[key] = [best[1], best[2], cx, cy]; cx = clamp(cx + a, cw / 2 + 4 * px, w - cw / 2 - 4 * px); cy = clamp(cy + b, ch / 2 + 3 * px, h - ch / 2 - 3 * px);
      x.globalAlpha = o; x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 1.2 * px; x.beginPath(); x.moveTo(a, b); x.lineTo(cx, cy); x.stroke();
      if (strong) { x.fillStyle = "#fff"; x.beginPath(); x.arc(a, b, 2.4 * px, 0, TAU); x.fill(); }
      x.fillStyle = strong ? "rgba(255,255,255,.94)" : "rgba(16,15,17,.78)"; x.beginPath(); const R = 5 * px, X = cx - cw / 2, Y = cy - ch / 2; x.moveTo(X + R, Y); x.arcTo(X + cw, Y, X + cw, Y + ch, R); x.arcTo(X + cw, Y + ch, X, Y + ch, R); x.arcTo(X, Y + ch, X, Y, R); x.arcTo(X, Y, X + cw, Y, R); x.fill();
      x.fillStyle = strong ? "#1b1c1e" : "#f1efe9"; x.textAlign = "center"; x.fillText(text, cx, cy + fs * .05); x.globalAlpha = 1; taken.push([cx, cy, cw, ch]);
    };
    /* Namen der Schnüre dort, wo sie aus dem Bild laufen */
    const seen = new Set();
    s.chains.forEach(ch => { const nm = info.names && info.names[ch.c]; if (!nm || ch.c === "h") return;
      if (ch.c === "t") { if (F.now >= F.b.run.at.get(ch.seg[0][0].j)?.[1] || ch.seg[0][0].j < 0) { const a = P(s.x[ch.a] + 22, s.y[ch.a], s.z[ch.a]); label(txt(nm), a[0], a[1], 1); } return; }
      [0, 1].forEach(e => { if (!ch.edge[e]) return; let i = e ? ch.pt.length - 1 : 0; const d = e ? -1 : 1; let a = null; for (let g = 0; g < 80 && ch.pt[i]; g++, i += d) { a = P(...ch.pt[i].c); if (a[0] > 5 * px && a[0] < w - 5 * px && a[1] > 5 * px && a[1] < h - 5 * px) break; }
        const o = ch.pt[i]; if (!a || !o || (o.f && o.s > F.now)) return; const kk = ch.c + txt(nm); if (seen.has(kk)) return; seen.add(kk);
        x.font = font(600); const tw = x.measureText(txt(nm)).width, vert = Math.abs(o.t ? o.t[1] : 0) > .8, lx = vert ? a[0] + rp + 8 * px : clamp(a[0] + (e ? -1 : 1) * (tw / 2 + 4 * px), tw / 2 + 8 * px, w - tw / 2 - 8 * px); let ly = vert ? h - fs : a[1] - rp - fs * .95; if (!vert && cost(lx, ly, tw, fs) > 6 && cost(lx, a[1] + rp + fs * .95, tw, fs) < 3) ly = a[1] + rp + fs * .95;
        x.textAlign = vert ? "left" : "center"; x.lineWidth = 3 * px; x.strokeStyle = "rgba(14,13,14,.7)"; x.strokeText(txt(nm), lx, ly); x.fillStyle = { a: "#bcdcfb", b: "#ffcf8c", f: "#e2ee8b" }[ch.c]; x.fillText(txt(nm), lx, ly); taken.push([lx + (vert ? tw / 2 : 0), ly, tw + 6 * px, fs * 1.4]); }); });
    /* Windungen zählen */
    F.b.run.st.add.forEach((p, j) => { if (!p.turn) return; const r = F.b.run.at.get(j); if (!r || F.now < r[1] - 1) return; const [n, X, Yo, Yu] = p.turn, a = P(X - 200, art.y0 + art.h / 2 - Yo + 9, 0), b = P(X - 200, art.y0 + art.h / 2 - Yu - 9, 0), R = (small ? 7 : 9) * px, c = info.count === "below" ? b : info.count === "above" ? a : cost(a[0], a[1], R, R) > cost(b[0], b[1], R, R) + 1 ? b : a;
      x.fillStyle = HOT; x.beginPath(); x.arc(c[0], c[1], R, 0, TAU); x.fill(); x.fillStyle = "#1b0f0a"; x.textAlign = "center"; x.font = font(700, .95); x.fillText(String(n), c[0], c[1] + fs * .06); taken.push([c[0], c[1], R * 2, R * 2]); });
    /* Spitze der wachsenden Schnur, sonst die freien Enden */
    let tip = info.tips && k in info.tips ? info.tips[k] : FREE;
    const go = S.runs.filter(r => r.js);
    if (go.length) { let r = go[0]; for (const e of go) if (t === Infinity || t >= e.K[0][0]) r = e; const c = r.cum[r.cum.length - 1], d = t === Infinity ? c : r.s(clamp(t, r.K[0][0], r.K[r.K.length - 1][0])); let i = 0; while (i < r.js.length - 1 && d > r.cum[i + 1]) i++;
      if (Array.isArray(tip) && Array.isArray(tip[0])) tip = tip[Math.min(tip.length - 1, S.runs.filter(e => e.js).indexOf(r))]; const pc = st.add[r.js[i]], a = tip && s.spot(pc, clamp((d - r.cum[i]) / (r.cum[i + 1] - r.cum[i]), 0, 1));
      if (a && t > r.K[0][0] + .12) label(txt(tip), ...P(...a), 1, true); }
    else if (tip && k < ART[id].steps.length - 1) { let n = 0; s.chains.forEach(ch => { if (!"ab".includes(ch.c) || ch.ring) return; [0, 1].forEach(e => { if (ch.edge[e] || n > 1) return; const o = ch.pt[e ? ch.pt.length - 1 : 0].c, a = P(...o); if (a[0] < 0 || a[0] > w || a[1] < 0 || a[1] > h) return; n++; label(txt(tip) + (n > 1 ? " " : ""), ...a, 1, true); }); }); }
    if (st.drop) { const o = t === Infinity ? 1 : clamp((t - S.tg) / .35 + .6, 0, 1); x.globalAlpha = o; x.font = font(600); const tt = T("anfeuchten", "moisten"), cw = x.measureText(tt).width, X = w - cw - 12 * px, Y = h - 14 * px, z = 5 * px; x.fillStyle = "#a9d8ea"; x.beginPath(); x.moveTo(X - z * 2.2, Y - z * 1.7); x.bezierCurveTo(X - z * 2.2, Y - z * 1.7, X - z * 3.3, Y - z * .3, X - z * 3.3, Y + z * .3); x.arc(X - z * 2.2, Y + z * .3, z * 1.1, Math.PI, 0, true); x.bezierCurveTo(X - z * 1.1, Y - z * .3, X - z * 2.2, Y - z * 1.7, X - z * 2.2, Y - z * 1.7); x.fill(); x.textAlign = "left"; x.fillText(tt, X, Y); x.globalAlpha = 1; }
    x.restore();
  }

  /* ---------- Ansicht ---------- */
  /* Zusammenziehen zwischen zwei Lagen: Ausdehnung vom Öhr (oder der Mitte) aus auf die neue umrechnen */
  function squeeze(A, B) {
    const a = A.reg, b = B.reg, e = b.eye || a.eye, ca = e || [(a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2], cb = e || [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2], ext = (r, c, i) => i ? Math.max(12, r.y1 - c[1], c[1] - r.y0) : Math.max(12, r.x1 - c[0], c[0] - r.x0);
    return { ca, cb, s: [0, 1].map(i => clamp(ext(b, cb, i) / ext(a, ca, i), .3, 3)) };
  }
  const setX = (F, c, s, d) => { F.own.uX0.value.set(c[0], c[1], 0); F.own.uXs.value.set(s[0], s[1], 1); F.own.uXt.value.set(d[0], d[1], 0); };
  function pose(id, F, t) {
    const S = F.b.run.S; F.now = t === Infinity ? 9e8 : F.b.run.now(t); F.own.uT.value = F.now; const grow = S.runs.some(r => r.js);
    F.own.uM.value = t === Infinity ? 1 : grow ? ease((t - S.t0 - S.fade) / Math.max(.3, S.tg - S.t0 - S.fade)) : 1; F.own.uHi.value = t === Infinity ? 0 : clamp((S.t1 - t) / .35, 0, 1);
    if (F.pl) { const a = F.pl[0], z = F.pl[1]; F.fill(t === Infinity || !S.pull ? z : mix(a, z, ease((t - S.pull[0]) / (S.pull[1] - S.pull[0])))); }
    if (F.wet) { const u = t === Infinity ? 1 : clamp((t - S.tg) / .4 + .3, 0, 1); F.wet.visible = u > 0; }
    setX(F, [0, 0], [1, 1], [0, 0]);
  }
  /* Bild zur Zeit t in den Zeichenrahmen x (w × h) legen; n = schon gemittelte Teilbilder */
  function draw(V, x, w, h, t, n, count, lo, px) {
    const TL = K.timeline(V.id), S = TL.steps; let k = t === Infinity ? V.fix : S.findIndex(s => t < s.t1); if (k < 0) k = S.length - 1;
    const F = V.scene(k), sg = S[k], soft = F.pl && k && sameEnd(V.id, k), u = sg.fade && !soft && t !== Infinity ? clamp((t - sg.t0) / sg.fade, 0, 1) : 1, asp = h / w; pose(V.id, F, t);
    const f1 = frameOf(V.id, F), f0 = k ? frameOf(V.id, V.scene(k - 1)) : f1, e = t === Infinity ? 1 : ease((t - sg.t0) / (sg.pull && sg.pull[1] > sg.pull[0] ? sg.pull[1] - sg.t0 : Math.max(.8, sg.fade))), fr = V.box ? V.box(F, asp) : { x: mix(f0.x, f1.x, e), y: mix(f0.y, f1.y, e), w: mix(f0.w, f1.w, e), full: f1.full }, cam = camera(fr, asp, V.yaw, V.pit, V.zoom);
    if (u < 1) {
      const A = V.scene(k - 1), q = A.pl && F.pl ? { ca: [0, 0], cb: [0, 0], s: [1, 1] } : squeeze(A, F), z = ease(u); pose(V.id, A, S[k - 1].t1 - 1e-4); const m = (a, b) => [0, 1].map(i => mix(a[i], b[i], z));
      setX(A, q.ca, m([1, 1], q.s), m([0, 0], [q.cb[0] - q.ca[0], q.cb[1] - q.ca[1]])); focus(A, fr); x.globalAlpha = 1; x.drawImage(FR.stage(A, cam, w, h, 0, count, true), 0, 0);
      setX(F, q.cb, m([1 / q.s[0], 1 / q.s[1]], [1, 1]), m([q.ca[0] - q.cb[0], q.ca[1] - q.cb[1]], [0, 0])); focus(F, fr); x.globalAlpha = ease((u - .25) / .6); x.drawImage(FR.stage(F, cam, w, h, 0, count, true), 0, 0); x.globalAlpha = 1;
    } else { focus(F, fr); x.drawImage(FR.stage(F, cam, w, h, n, count, lo), 0, 0); if (!V.bare) overlay(x, V, F, sg, t, fr, cam, w, h, px); }
    return { k, mixed: u < 1 };
  }
  /* Schließt das Zuziehen genau an das vorige Bild an? Dann ohne Überblenden */
  const sameEnd = (id, k) => { const a = pullOf(id, k), b = pullOf(id, k - 1); return !!a && !a[2] && (b ? !b[2] && b[1] === a[0] : a[0] === 0); };
  const focus = (F, fr) => { F.c.set(fr.x, fr.y, 0); F.r = fr.w * .62; };
  /* host = Kasten, id = Knoten; frame(t) stellt die Zeit und gibt den Schritt zurück */
  const LIVE = 170, FULL = 72;
  function view(host, id, o) {
    o = o || {}; const cv = document.createElement("canvas"), x = cv.getContext("2d"), pool = new Map(), TL = K.timeline(id);
    const V = { id, yaw: YAW, pit: PIT, zoom: 1, spot: {}, turned: false, live: true, scene(k) { let F = pool.get(k); if (F) return F; F = scene(id, k); pool.set(k, F); if (pool.size > 4) { let far = k; for (const q of pool.keys()) if (Math.abs(q - k) > Math.abs(far - k)) far = q; pool.get(far).free(); pool.delete(far); } return F; } };
    let t = 0, n = 0, raf = 0, last = -1e9, mv = 2, slow = 0, fast = 0, gone = false, bad = 0;
    cv.className = "k3"; cv.setAttribute("role", "img"); if (o.label) cv.setAttribute("aria-label", o.label); cv.tabIndex = 0; host.appendChild(cv); host.style.aspectRatio = `1 / ${aspect(id).toFixed(3)}`;
    const kick = () => { if (!raf && !gone) raf = requestAnimationFrame(tick); };
    function tick() {
      raf = 0; if (!cv.isConnected) { destroy(); return; } const cw = host.clientWidth, ch = host.clientHeight; if (!cw || !ch) return;
      const now = performance.now(), live = now - last < LIVE, px = Math.min(window.devicePixelRatio || 1, live ? 2 : 3), k = Math.min(1, 1500 / (cw * px)), w = Math.round(cw * px * k), h = Math.round(ch * px * k); V.live = live;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; n = 0; }
      try {
        const t0 = performance.now(); let r;
        if (live) { r = draw(V, x, w, h, t, 0, mv, true, w / cw); n = 0; const ms = performance.now() - t0; if (ms > 19) { fast = 0; if (++slow > 1 && mv > 1) { mv--; slow = 0; } } else { slow = 0; if (ms < 9 && ++fast > 8 && mv < 6) { mv++; fast = 0; } } }
        else { const c = n < 8 ? 8 : 4; r = draw(V, x, w, h, t, n, c, false, w / cw); n = r.mixed ? FULL : n + c; }
        if (o.onready) { o.onready(); o.onready = null; } bad = 0;
      } catch (e) { if (++bad > 2) { destroy(); if (o.onfail) o.onfail(e); return; } n = 0; setTimeout(kick, 500 * bad); return; }
      if (live || n < FULL) kick();
    }
    const touch = () => { last = performance.now(); n = 0; kick(); }, turn = () => { V.turned = Math.abs(V.yaw - YAW) + Math.abs(V.pit - PIT) + Math.abs(V.zoom - 1) > .02; if (o.onturn) o.onturn(V.turned); touch(); };
    const lim = () => { V.yaw = clamp(V.yaw, -1.25, 1.25); V.pit = clamp(V.pit, -1.1, 1.2); V.zoom = clamp(V.zoom, .8, 4); turn(); }, pts = new Map(); let pd = 0;
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
    cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) return; const w = Math.max(320, cv.clientWidth); if (pts.size === 1) { V.yaw -= (e.clientX - p[0]) / w * 3.4; V.pit += (e.clientY - p[1]) / w * 2.6; } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) V.zoom *= d / pd; pd = d; } lim(); });
    const up = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { if (document.activeElement !== cv && !e.ctrlKey) return; e.preventDefault(); V.zoom *= Math.exp(-e.deltaY * .0012); lim(); }, { passive: false });
    cv.addEventListener("keydown", e => { const q = { ArrowLeft: [.12, 0, 1], ArrowRight: [-.12, 0, 1], ArrowUp: [0, .1, 1], ArrowDown: [0, -.1, 1], "+": [0, 0, 1.15], "-": [0, 0, 1 / 1.15] }[e.key]; if (!q) return; e.preventDefault(); V.yaw += q[0]; V.pit += q[1]; V.zoom *= q[2]; lim(); });
    const ro = "ResizeObserver" in window ? new ResizeObserver(() => { n = 0; kick(); }) : null; if (ro) ro.observe(host);
    function destroy() { if (gone) return; gone = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); pool.forEach(F => F.free()); pool.clear(); cv.remove(); }
    return { TL, cv, destroy, frame(v) { let k = TL.steps.findIndex(s => v < s.t1); if (k < 0) k = TL.steps.length - 1;
      /* Steht das Bild (Pause am Ende eines Schritts), läuft die Zeit weiter, das Bild darf aber schon fein werden */
      const S = TL.steps[k], still = q => q > S.tg + .15 && q < S.t1 - .36; if (still(v) && still(t)) { t = v; kick(); } else if (v !== t || n === 0) { t = v; touch(); } return k; }, reset() { V.yaw = YAW; V.pit = PIT; V.zoom = 1; turn(); }, by(a, b, z) { V.yaw += a; V.pit += b; V.zoom *= z || 1; lim(); } };
  }
  /* Einzelbild von Schritt k (t = Infinity: fertig) für die Vorschaubilder und zum Prüfen */
  function shot(id, k, w, h, N, o) {
    o = o || {}; const V = { id, yaw: o.yaw == null ? YAW : o.yaw, pit: o.pit == null ? PIT : o.pit, zoom: o.zoom || 1, spot: {}, turned: !!o.turned, fix: k, bare: o.bare, box: o.card && ((F, asp) => { const b = boxOf(id, k), g = b.eye ? { x0: Math.min(b.x0, b.eye[0] - 12), x1: Math.max(b.x1, b.eye[0] + 12), y0: Math.min(b.y0, b.eye[1] - 12), y1: Math.max(b.y1, b.eye[1] + 12) } : b; return { x: (g.x0 + g.x1) / 2, y: (g.y0 + g.y1) / 2, w: Math.max((g.x1 - g.x0) * 1.5, (g.y1 - g.y0) * 1.34 / asp, 150) }; }), live: false, pool: {}, scene(q) { return this.pool[q] || (this.pool[q] = scene(id, q)); } };
    if (o.neu) for (const q in FRAMES) delete FRAMES[q]; const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(V, cv.getContext("2d"), w, h, o.t == null ? Infinity : o.t, 0, N, !!o.lo, o.px || w / 500); Object.values(V.pool).forEach(F => F.free()); return cv;
  }
  /* Oberfläche der Schnur für andere Motive (leader3d.js): Netz mit position und normal */
  const skin = (kind, hex) => [new T3.ShaderMaterial({ vertexShader: DROPVS, fragmentShader: FR.GL.COMMON + SHADE, uniforms: Object.assign({}, U, { uCol: { value: new T3.Vector3(...lin(hex)) }, uKind: { value: kind }, uHi: { value: 0 } }), side: T3.DoubleSide }), new T3.ShaderMaterial({ vertexShader: DROPVS, fragmentShader: DFS, side: T3.DoubleSide, colorWrite: false })];
  return { supported: () => FR.supported(), view, shot, aspect, solve, tight, skin };
})();
