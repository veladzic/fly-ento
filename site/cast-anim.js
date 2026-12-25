"use strict";
/* Würfe animieren: gemeinsames Modul zum Rechnen, Zeichnen und Abspielen.
   Jede Seite liefert nur Daten (spey-data.js, overhead-data.js) und ruft CASTKIT.make(Daten) auf.
   Koordinaten: x quer zum Ziel (+ rechts), y zum Ziel, z Höhe; Einheit etwa eine Rutenlänge / 2,7.
   Keyframe = [Zeit in s, Rute Richtung in Grad (0 = zum Ziel, + = rechts), Rute Höhe in Grad, Schnur, Handversatz].
   Schnur: 15 Zahlen (5 Punkte je x, y, z), 5 Punkte [[x, y, z], …] oder eine Form {l: "W" | "S" | "F" | "B", …},
   die aus der Lage der Rutenspitze berechnet wird (siehe shape). Handversatz [dx, dy, dz] ist optional. */
const CASTKIT = (function () {
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const C = {ink: "var(--cds-text-primary)", quiet: "var(--cds-text-secondary)", grid: "var(--cds-chart-grid)", tint: "var(--cds-chart-reference-tint)",
    col: "var(--cds-chart-categorical-1)", tipc: "var(--cds-chart-categorical-2)", good: "var(--cds-chart-status-good)", bad: "var(--cds-chart-status-critical)", surf: "var(--cds-surface-1)"};
  const N = {du: T("Du", "You"), ziel: T("Ziel", "Target"), str: T("Strömung", "Current"), anker: T("Anker", "Anchor"), dl: T("D-Loop", "D-loop")};
  const VIEW = {hinten: T("Von hinten", "From behind"), seite: T("Von der Seite", "From the side"), oben: T("Von oben", "From above"), stromab: T("Blick stromab", "Looking downstream")};
  const f1 = v => v.toFixed(1);
  const Z0 = [0, 0, 0];

  /* ---------- Rechnen ---------- */
  const RAD = Math.PI / 180;
  /* Rutenwinkel (Richtung, Höhe in Grad) als Richtungsvektor; ti kippt das „Oben“ um ti Grad zur Seite der Rutenhand.
     Die Hand bewegt sich etwas mit */
  function dirOf(az, el, ti = 0) {
    const c = Math.cos(el * RAD), s = Math.sin(el * RAD), v = [Math.sin(az * RAD) * c + s * Math.sin(ti * RAD), Math.cos(az * RAD) * c, s * Math.cos(ti * RAD)], n = Math.hypot(...v);
    return v.map(x => x / n);
  }
  /* Feste Schnurpunkte für eine gekippte Rute: alles über Handhöhe kippt mit */
  const tiltPt = (p, ti) => p[2] <= 1.2 ? p : [p[0] + (p[2] - 1.2) * Math.sin(ti * RAD), p[1], 1.2 + (p[2] - 1.2) * Math.cos(ti * RAD)];
  const handOf = (d, o) => [0.22 + 0.28 * d[0] + o[0], 0.1 + 0.3 * d[1] + o[1], 1.2 + 0.3 * d[2] + o[2]];
  const lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  /* Schnurformen aus der Lage der Rutenspitze T:
     W = liegt auf dem Wasser bis zur Fliege (fx, fy); S = gestreckt (g = 1 nach vorne, -1 nach hinten, a = Steigung in Grad);
     F, B = Schlaufe rollt nach vorne oder hinten ab (u = Anteil abgerollt 0 bis 1, h = Schlaufenhöhe, low = Höhe der Fliege beim Abheben);
     der obere Schenkel ist der mit der Fliege, der untere hängt an der Rutenspitze (inv: umgekehrt, wie im Rückwurf des Ovalwurfs).
     tilt kippt die Wurfebene zur Seite (Grad, sonst wie die Rute), x zieht die Schnur seitlich auf diese Linie, L = Schnurlänge. */
  function shape(sp, T, G, t0 = 0) {
    const L = sp.L || G.L, ti = (sp.tilt ?? t0) * RAD, up = [Math.sin(ti), 0, Math.cos(ti)];
    if (sp.l === "W") {
      const fx = sp.fx ?? G.target[0], fy = sp.fy ?? G.target[1], y0 = T[1] + 1.6;
      return [[T[0] + (fx - T[0]) * 0.12, T[1] + 0.75, T[2] * 0.3]].concat([0, 1, 2, 3].map(i => [T[0] + (fx - T[0]) * (0.25 + 0.25 * i), y0 + (fy - y0) * i / 3, 0]));
    }
    if (sp.l === "S") {
      const a = (sp.a || 0) * RAD, d = [up[0] * Math.sin(a), (sp.g || 1) * Math.cos(a), up[2] * Math.sin(a)];
      return [1, 2, 3, 4, 5].map(i => { const p = T.map((v, j) => v + d[j] * L * i / 5); if (sp.x != null) p[0] = T[0] + (sp.x - T[0]) * i / 5; return p; });
    }
    const g = sp.l === "F" ? 1 : -1, h = sp.h, run = L - Math.PI * h / 2, A = sp.u * run, dr = sp.drop ?? 0.06;
    const N1 = [T[0] - up[0] * dr * A, T[1] + g * A, T[2] - up[2] * dr * A], iv = sp.inv ? -1 : 1, N2 = [N1[0] + iv * up[0] * h, N1[1], N1[2] + iv * up[2] * h];
    let fall = g > 0 ? (1 - sp.u) * 0.8 : Math.pow(1 - sp.u, 2.5) * (N2[2] - (sp.low ?? 0.25));
    /* Der Fliegenschenkel bleibt über der Rutenspitze, sonst kreuzt er den unteren Schenkel (Tailing Loop) */
    if (!sp.inv && A > 0) { const w = A / (run - A); fall = Math.max(0, Math.min(fall, up[2] * (w < 1 ? (0.6 * h - dr * A) / w : 0.6 * h - dr * (run - A)))); }
    const F = [N2[0], N2[1] - g * (run - A), Math.max(0, N2[2] - fall)];
    if (sp.x != null) N1[0] = N2[0] = F[0] = sp.x;
    return [lerp(T, N1, 0.5), N1, N2, lerp(N2, F, 0.5), F];
  }
  /* Keyframe in eine Zeile [Zeit, Richtung x, y, z, 15 Schnurzahlen, Handversatz?]; k[5] = Kippung nur für diesen Keyframe, sonst G.tilt */
  function expand(k, G, tip) {
    if (typeof k[3] !== "object") return [k[0]].concat(dirOf(k[1], k[2]), k.slice(3));
    const ti = k[5] ?? G.tilt ?? 0, ho = k[4] || Z0, d = dirOf(k[1], k[2], ti);
    const pts = Array.isArray(k[3]) ? k[3].map(p => ti ? tiltPt(p, ti) : p) : shape(k[3], tip, G, ti);
    return [k[0]].concat(d, ...pts, ho);
  }
  /* Schläge: Ein Keyframe mit .sk = [von, bis] markiert einen Schlag. Dann biegt sich die Rute, und die Spitze
     läuft gerade von ihrer Lage bei „von“ zu der bei „bis“ (statt im Bogen um die Hand). Die Schnurformen hängen an dieser Spitze. */
  function prep(ks, G, sk) {
    sk = sk || ks.filter(k => k.sk).map(k => k.sk);
    const tmp = ks.map(k => { const o = typeof k[3] === "object"; return [k[0]].concat(dirOf(k[1], k[2], o ? k[5] ?? G.tilt ?? 0 : 0), Array(15).fill(0), o && k[4] || Z0); });
    tmp.sk = sk;
    const K = ks.map(k => expand(k, G, rodAt(tmp, k[0]).tip));
    K.sk = sk;
    return K;
  }
  const cache = new WeakMap();
  /* Monotone kubische Interpolation (Hermite) der Spalte j zur Zeit t */
  function num(K, t, j) {
    let c = cache.get(K); if (!c) { c = {ts: K.map(k => k[0]), v: []}; cache.set(K, c); }
    const ts = c.ts, vs = c.v[j] || (c.v[j] = K.map(k => k[j])), n = ts.length;
    if (t >= ts[n - 1]) return vs[n - 1];
    if (t <= ts[0]) return vs[0];
    let i = 0; while (i < n - 2 && ts[i + 1] <= t) i++;
    const sl = q => (vs[q + 1] - vs[q]) / (ts[q + 1] - ts[q]);
    const mm = q => { if (q <= 0 || q >= n - 1) return 0; const a = sl(q - 1), b = sl(q); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * mm(i) + (3 * u2 - 2 * u3) * vs[i + 1] + (u3 - u2) * h * mm(i + 1);
  }
  function stiffAt(K, t) {
    const a = num(K, t, 1), b = num(K, t, 2), c = num(K, t, 3), n = Math.hypot(a, b, c) || 1, d = [a / n, b / n, c / n];
    const hand = handOf(d, K[0].length > 19 ? [num(K, t, 19), num(K, t, 20), num(K, t, 21)] : Z0);
    return {hand, d, tip: hand.map((v, i) => v + 2.7 * d[i])};
  }
  /* Rute zur Zeit t: hand, tip und c = Kontrollpunkt der gebogenen Rute (liegt auf der Rute, wenn sie gerade ist) */
  function rodAt(K, t) {
    const r = stiffAt(K, t), s = K.sk && K.sk.find(([a, b]) => t > a && t < b);
    if (s) {
      const A = stiffAt(K, s[0]).tip, v = stiffAt(K, s[1]).tip.map((x, i) => x - A[i]), n = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] || 1;
      const u = Math.max(0, Math.min(1, ((r.tip[0] - A[0]) * v[0] + (r.tip[1] - A[1]) * v[1] + (r.tip[2] - A[2]) * v[2]) / n));
      r.tip = A.map((x, i) => x + v[i] * u);
    }
    const L = Math.hypot(...r.tip.map((x, i) => x - r.hand[i]));
    r.c = r.hand.map((x, i) => x + r.d[i] * L * 0.55);
    return r;
  }
  /* deep: die Fliege darf unter die Wasseroberfläche */
  const lineAt = (K, t, deep) => [0, 1, 2, 3, 4].map(i => { const z = num(K, t, 6 + i * 3); return [num(K, t, 4 + i * 3), num(K, t, 5 + i * 3), deep ? z : Math.max(0, z)]; });

  /* Anderes Ufer: Zeile quer spiegeln; Handversatz so, dass die rechte Hand an der linken Schulter landet */
  const mirrorRow = r => {
    const m = r.slice(); m[1] = -m[1];
    for (let i = 4; i < 19; i += 3) m[i] = -m[i];
    if (m.length > 19) m[19] = -0.44 - m[19]; else m.push(-0.44, 0, 0);
    return m;
  };
  /* Texte fürs andere Ufer: links und rechts, Uhrzeigersinn tauschen */
  const LR = {"im Uhrzeigersinn": "gegen den Uhrzeigersinn", "clockwise": "counter-clockwise", rechts: "links", rechte: "linke", rechten: "linken", rechter: "linker", rechtes: "linkes", right: "left"};
  Object.entries(LR).forEach(([a, b]) => { LR[b] = a; [[a, b], [b, a]].forEach(([x, y]) => { LR[x[0].toUpperCase() + x.slice(1)] = y[0].toUpperCase() + y.slice(1); }); });
  const swapLR = x => x.replace(/\b(gegen den Uhrzeigersinn|im Uhrzeigersinn|counter-clockwise|clockwise|[Rr]echt(?:s|e[nrs]?)|[Ll]ink(?:s|e[nrs]?)|[Rr]ight|[Ll]eft)\b/g, w => LR[w] || w);

  /* ---------- Zeichnen ---------- */
  const smooth = q => q.slice(1).reduce((s, p, i) => {
    const a = q[Math.max(i - 1, 0)], b = q[i], n = q[Math.min(i + 2, q.length - 1)];
    return `${s}C${f1(b[0] + (p[0] - a[0]) / 6)} ${f1(b[1] + (p[1] - a[1]) / 6)} ${f1(p[0] - (n[0] - b[0]) / 6)} ${f1(p[1] - (n[1] - b[1]) / 6)} ${f1(p[0])} ${f1(p[1])}`;
  }, `M${f1(q[0][0])} ${f1(q[0][1])}`);
  const poly = q => q.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("");
  const path = (d, stroke, sw, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${more}/>`;
  const seg = (a, b, sw, c = C.ink) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
  const word = (x, y, s, anchor, fs, bold, fill = C.ink) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-size="${fs}" font-weight="${bold ? 600 : 400}" fill="${fill}">${esc(s)}</text>`;
  const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true"`}>${body}</svg>`;
  const frame = (w, h, r = 6) => `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${r}" fill="none" stroke="${C.grid}"/>`;
  const trail = (K, a, b, P, n = 44) => poly(Array.from({length: n}, (_, i) => P(rodAt(K, a + i / (n - 1) * (b - a)).tip)));
  /* Wellen, die mit der Strömung ziehen */
  function ripples(P, cx, s, w, weit, sw, wide) {
    const R = weit ? 30 : 15, n = weit ? wide[0] : wide[1];
    let o = "";
    for (let i = 0; i < n; i++) {
      const y = 0.9 + ((i * 0.618) % 1) * (weit ? 12.4 : 7.8), len = 0.5 + (i % 3) * 0.35;
      const x = cx - R / 2 + ((((i * 0.7548) % 1) * R + s * w * 2.2) % R + R) % R, a = P([x, y, 0]), b = P([x + len, y, 0]), m = 2 * Math.sin(w * 3 + i);
      o += path(`M${f1(a[0])} ${f1(a[1])}Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + m)} ${f1(b[0])} ${f1(b[1])}`, C.col, sw, ` stroke-opacity="0.38"`);
    }
    return o;
  }
  const wave = (x0, y0, n, dx, amp, k, w, sw) => path(poly(Array.from({length: n}, (_, i) => [x0 + i * dx, y0 + amp * Math.sin(i * k + w * 4)])), C.col, sw, ` stroke-opacity="0.5"`);
  /* Du, als Figur in drei Ansichten (lh = Schnurhand) */
  function person(v, x0, h, m = 1, lh = null) {
    if (v === "oben") return `<ellipse cx="${f1(x0)}" cy="252" rx="${13 * m}" ry="${6 * m}" fill="${C.quiet}"/>${lh ? seg([x0 - 7, 251], lh, 4) : ""}${seg([x0 + 10, 251], h, 4)}<path d="M${f1(x0 - 6)} 250C${f1(x0 - 6)} 239 ${f1(x0 + 6)} 239 ${f1(x0 + 6)} 250Z" fill="${C.ink}"/><circle cx="${f1(x0)}" cy="251" r="${5.5 * m}" fill="${C.surf}" stroke="${C.ink}" stroke-width="2.5"/>`;
    if (v === "seite") return `${path("M118 160L115 183M122 160L125 183", C.ink, 4.5)}<rect x="114" y="142" width="12" height="21" rx="5" fill="${C.quiet}"/>${lh ? seg([119, 147], lh, 4) : ""}${seg([121, 146], h, 4)}<circle cx="120" cy="136" r="6" fill="${C.ink}"/><path d="M120 130H131V134H120Z" fill="${C.ink}"/>`;
    return `${path(`M${f1(x0 - 3)} 160L${f1(x0 - 4)} 182M${f1(x0 + 3)} 160L${f1(x0 + 4)} 182`, C.ink, 4.5)}<rect x="${f1(x0 - 8)}" y="141" width="16" height="21" rx="5" fill="${C.quiet}"/>${path(`M${f1(x0 - 7)} 144L${lh ? `${f1(lh[0])} ${f1(lh[1])}` : `${f1(x0 - 11)} 157`}M${f1(x0 + 7)} 144L${f1(h[0])} ${f1(h[1])}`, C.ink, 4)}<circle cx="${f1(x0)}" cy="134" r="6.5" fill="${C.ink}"/>`;
  }
  /* Figur verschieben und skalieren: Punkt a landet auf b; unput rechnet Bildpunkte in die Figur zurück */
  const put = (body, a, b, s) => a[0] === b[0] && a[1] === b[1] && s === 1 ? body : `<g transform="translate(${f1(b[0])} ${f1(b[1])}) scale(${s.toFixed(3)}) translate(${f1(-a[0])} ${f1(-a[1])})">${body}</g>`;
  const unput = (p, a, b, s) => p && [(p[0] - b[0]) / s + a[0], (p[1] - b[1]) / s + a[1]];
  /* Schnur mit Fliege und Rute */
  /* Rute von der Hand h über den Kontrollpunkt c zur Spitze e, gebogen während eines Schlags */
  const rod = (h, c, e, sw) => path(`M${f1(h[0])} ${f1(h[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(e[0])} ${f1(e[1])}`, C.ink, sw);
  const rodLine = (Q, h, c, m, sw) => path(smooth(Q), C.col, sw[0] * m) + `<circle cx="${f1(Q[5][0])}" cy="${f1(Q[5][1])}" r="${sw[1] * m}" fill="${C.col}"/>` + rod(h, c, Q[0], sw[2] * m);

  /* ---------- Abspielen ---------- */
  const live = [];
  let raf = 0, last = 0, acc = 0;
  function loop(now) {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; acc += dt;
    const run = live.filter(W => W.vis && W.on);
    run.forEach(W => W.adv(dt));
    if (acc >= 1 / 30) { acc = 0; run.forEach(W => W.draw()); }
    if (run.length) raf = requestAnimationFrame(loop); else last = 0;
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
  const io = new IntersectionObserver(es => es.forEach(e => {
    const W = e.target._sp; W.vis = e.isIntersecting;
    if (W.vis) { if (!W.ready) { W.ready = true; W.init(); } kick(); }
  }), {rootMargin: "80px"});

  const badge = () => `<span class="spy-badge">${esc(T("Fortgeschritten", "Advanced"))}</span>`;
  const btn = (label, act, extra = "") => `<button type="button" class="spy-btn" data-act="${act}"${extra}>${esc(label)}</button>`;
  const playBtn = () => btn(T("Pause", "Pause"), "play", ` data-pri="1"`);
  const speedBtns = () => [[0.25, T("Superzeitlupe", "Super slow-mo")], [0.5, T("Zeitlupe", "Slow-mo")], [1, T("Normal", "Normal")]]
    .map(([v, l]) => btn(l, "sp", ` data-v="${v}" aria-pressed="false"`)).join("");
  const speeds = () => playBtn() + speedBtns();
  /* Grundgerüst: Zustand, Tempo, Pause/Abspielen, Sichtbarkeit */
  function base(el, html, o) {
    el.innerHTML = `<div class="spy-w">${html}</div>`;
    const W = Object.assign({root: el.firstChild, vis: false, ready: false, on: !RM.matches, sp: 0.5, t: 0, w: 0, dur: 1, act() {}, adv(dt) { this.t += dt * this.sp; if (this.t > this.dur) this.t = 0; this.w += dt * this.sp; }}, o);
    W.sync = function () {
      const p = W.root.querySelector('[data-act="play"]'); if (p) p.textContent = W.on ? T("Pause", "Pause") : T("Abspielen", "Play");
      W.root.querySelectorAll('[data-act="sp"]').forEach(b => b.setAttribute("aria-pressed", +b.dataset.v === W.sp));
      if (W.ready) W.draw();
    };
    W.root.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const a = b.dataset.act;
      if (a === "play") { W.on = !W.on; W.started = true; if (W.onplay) W.onplay(); if (W.on) kick(); }
      else if (a === "sp") W.sp = +b.dataset.v;
      else W.act(a, b);
      W.sync();
    });
    W.root._sp = W; live.push(W); io.observe(W.root);
    W.sync();
    return W;
  }

  /* ---------- Eine Seite: Daten D, Bildmaße D.geo ---------- */
  function make(D) {
    const G = D.geo;
    /* Spey: gemeinsamer Schluss jedes Wurfs aus ks, also D-Loop, Vorschwung, Landung, danach treibt die Schnur ab */
    const loopD = (t, fx, fy) => [t, 165, 62, 1.05, -2.2, 3.1, 1.35, -2.5, 1.9, 1.5, -1.5, 0.7, fx * 0.7 + 0.45, fy - 1.7, 0.03, fx, fy, 0];
    const fwd = (t, fx, fy) => [Object.assign([t + 0.4, 3, 60, 0.7, 0.5, 3.5, 1.1, -0.9, 2.8, 1.4, -1, 1.5, fx * 0.5 + 0.75, 0.3, 0.35, fx, fy, 0], {sk: [t, t + 0.4]}),
      [t + 0.7, 2, 58, 0.4, 3.2, 3.95, 0.5, 4.8, 4, 0.7, 5.2, 3.5, 0.9, 4, 3.1, 1.1, 2.6, 2.8],
      [t + 1.15, 2, 52, 0.3, 3.2, 3.4, 0.3, 4.6, 3.2, 0.3, 5.9, 3, 0.3, 7.1, 2.8, 0.3, 8.2, 2.6], [t + 1.9].concat(D.land), [t + 2.7].concat(D.land)];
    const built = {};
    /* mir = anderes Ufer: alles quer gespiegelt, die Rute bleibt in der rechten Hand (über die linke Schulter) */
    function cast(id, hold = 0, mir = false) {
      const key = id + ":" + hold + (mir ? ":m" : ""); if (built[key]) return built[key];
      const c = D.casts[id], s = c.s || 0, Gc = c.tilt != null ? Object.assign({}, G, {tilt: c.tilt}) : G;
      let K, f = c.f;
      if (c.k) K = prep(c.k, Gc);
      else { const t = c.d + hold; K = prep(c.ks.concat([loopD(c.d, c.fx, c.fy)], hold ? [loopD(t, c.fx, c.fy)] : [], fwd(t, c.fx, c.fy)), G); f = t + 0.4; }
      const e = K[K.length - 1][0];
      const o = {id, name: c.name, s, vs: c.vs, a: c.a, d: c.d, f, e: c.e ?? (s && !c.k ? e : Infinity), k: K, st: c.st, src: c,
        cx: c.cx ?? (s < 0 ? -1.9 : s > 0 ? 2.3 : 0.6), hl: c.hl, tr: c.tr, lab: c.lab, deep: c.deep, tree: c.tree, rock: c.rock, branch: c.branch, target: c.target || G.target, tv: c.tv};
      if (s && !c.k) {
        const rest = K[0].slice(1);
        o.k = K.concat(prep([[e + 1.1, s * 35, 8, s * 2.3, 3.6, 0.4, s * 3, 4.5, 0, s * 3.5, 5.5, 0, s * 3.8, 6.4, 0, s * 3.9, 7.3, 0],
          [e + 2.2, s * 60, 8, s * 3.5, 2.3, 0.4, s * 4.5, 2.9, 0, s * 5.4, 3.6, 0, s * 6.2, 4.2, 0, s * 6.9, 4.9, 0]], G), [[e + 3.4].concat(rest), [e + 3.9].concat(rest)]);
        o.k.sk = K.sk;
        o.st = c.st.concat([[e, D.drift]]);
      }
      o.dur = o.k[o.k.length - 1][0];
      if (mir) Object.assign(o, {mir, s: -s, cx: -o.cx, target: [-o.target[0], o.target[1]], k: Object.assign(o.k.map(mirrorRow), {sk: o.k.sk}), st: o.st.map(([t, x]) => [t, swapLR(x)])});
      return (built[key] = o);
    }
    /* Spickzettel: Spey nur Rutenwinkel bis zum D-Loop, danach Vorschwung; sonst der ganze Wurf bis f */
    function cheatCast(id) {
      const c = D.casts[id];
      if (c.k) { const b = cast(id); return {name: c.name, bank: c.bank, s: b.s, sb: false, cv: c.cv || "hinten", sweep: c.sweep || 0, pre: c.f, end: c.f, dur: c.f + 1.2, k: b.k}; }
      const ks = c.ks.map(k => k.slice(0, 3)).concat([[c.d, 165, 62], [c.d + 0.4, 3, 60], [c.d + 1.4, 3, 60]]);
      return {name: c.name, bank: c.bank, s: c.s, sb: !!c.sb, cv: "hinten", sweep: c.sweep, pre: c.d, end: c.d + 0.4, dur: c.d + 1.4, k: prep(ks, G, [[c.d, c.d + 0.4]])};
    }

    /* Blickwinkel: oben (Draufsicht), seite (Ziel rechts), hinten (Perspektive hinter dir), stromab (Perspektive flussab) */
    function proj(v, cx, mir, sy = G.side.gy, hy = G.back.hy) {
      const S = G.side, B = G.back, TP = G.top;
      return p => {
        const x = p[0], y = p[1], z = p[2];
        if (v === "oben") return [180 + (x - cx) * TP.k, TP.y - y * TP.k];
        if (v === "seite") return [S.x + y * S.k, sy - z * S.k];
        if (v === "stromab") { const k = 336 / ((mir ? -x : x) + 12); return [180 + (mir ? 1 : -1) * (y - 2.3) * k, hy + (5 - z) * k]; }
        const k = B.f / (y + B.d);
        return [B.cx + (x - cx) * k, hy + ((B.ch || 5) - z) * k];
      };
    }

    /* Standardbild für Player und Wurf-Animationen. o.small = Phasenbild, o.from = Start der Spur */
    function scene(c, t, view, w, o = {}) {
      const S = G.side, B = G.back, TP = G.top;
      const small = !!o.small, m = small ? 2.2 : 1, ob = view === "oben", se = view === "seite", sb = view === "stromab", hi = view === "hinten";
      const cx = c.cx, mi = !!c.mir, P = proj(view, cx, mi), r = rodAt(c.k, t), q = [r.tip].concat(lineAt(c.k, t, c.deep)), Q = q.map(P);
      const W = ob || sb ? 360 : S.w, H = ob ? 340 : sb ? 226 : S.h;
      const h = P(r.hand), fly = Q[5], zi = P([c.target[0], c.target[1], 0]), x0 = sb ? (mi ? 116 : 244) : P(Z0)[0];
      const back = sb ? (mi ? r.tip[0] > 0 : r.tip[0] < 0) : r.tip[1] < 0, a0 = o.from ?? c.tr ?? 0, b0 = Math.max(a0, Math.min(t, c.f));
      const an = t >= c.a && t <= c.f, dl = t > c.d - 0.15 && t < c.d + 0.3, d2 = Q[2], rute = rodLine(Q, h, P(r.c), m, [2.5, 4, 3]);
      let s = ob ? `<rect width="360" height="${TP.bank}" fill="${C.tint}"/><rect width="360" height="${TP.bank}" fill="${C.col}" fill-opacity="0.08"/><rect y="${TP.bank}" width="360" height="${340 - TP.bank}" fill="${C.grid}"/>`
        : se ? `<rect y="${S.gy}" width="${S.bank}" height="${H - S.gy}" fill="${C.grid}"/><rect x="${S.bank}" y="${S.gy}" width="${W - S.bank}" height="${H - S.gy}" fill="${C.col}" fill-opacity="0.14"/>`
        : sb ? `<g${mi ? ` transform="matrix(-1 0 0 1 360 0)"` : ""}><path d="M0 107H203L247 226H0Z" fill="${C.tint}"/><path d="M0 107H203L247 226H0Z" fill="${C.col}" fill-opacity="0.08"/><path d="M203 107H360V226H247Z" fill="${C.grid}"/></g>`
        : `<rect y="${B.bg[0]}" width="${W}" height="${B.bg[1] - B.bg[0]}" fill="${C.grid}"/><rect y="${B.bg[1]}" width="${W}" height="${B.bg[2] - B.bg[1]}" fill="${C.tint}"/><rect y="${B.bg[1]}" width="${W}" height="${B.bg[2] - B.bg[1]}" fill="${C.col}" fill-opacity="0.08"/><rect y="${B.bg[2]}" width="${W}" height="${H - B.bg[2]}" fill="${C.grid}"/>`;
      s += frame(W, H);
      if (!small) s += se ? wave(S.bank, S.gy + 1, 26, (W - S.bank + 10) / 26, 1.4, 0.8, w, 1.25) : ripples(P, cx, c.s, w, hi, 1.25, [46, 28]);
      /* Hindernisse: Baum hinter dir (tree = [y, Kronenbreite, Höhe]), Ast über dem Wasser (branch = [y von, y bis, Höhe]) */
      if (c.tree && (se || ob)) {
        const [ty, tw, th] = c.tree, p = P([0, ty, 0]), k = se ? S.k : TP.k, r = tw * k / 2, trunk = C.quiet;
        if (se) {
          const cy = p[1] - (th - tw / 2) * k;
          s += `<path d="M${f1(p[0] - 0.22 * k)} ${f1(p[1])}L${f1(p[0] - 0.12 * k)} ${f1(cy)}H${f1(p[0] + 0.12 * k)}L${f1(p[0] + 0.22 * k)} ${f1(p[1])}Z" fill="${trunk}" fill-opacity="0.7"/>` +
            `<g fill="${C.good}" opacity="0.35">${[[0, -0.3, 0.75], [-0.42, 0.12, 0.68], [0.42, 0.12, 0.68], [0, 0.3, 0.7]].map(([dx, dy, f]) => `<circle cx="${f1(p[0] + dx * r)}" cy="${f1(cy + dy * r)}" r="${f1(f * r)}"/>`).join("")}</g>`;
        } else s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${C.good}" opacity="0.35"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.22 * k)}" fill="${trunk}" fill-opacity="0.7"/>`;
      }
      /* Stein im Wasser (rock = [x, y, Radius]), in allen Ansichten */
      if (c.rock && !sb) {
        const [rx0, ry0, rr] = c.rock, p = P([rx0, ry0, 0]), rx = se ? rr * S.k : Math.abs(P([rx0 + rr, ry0, 0])[0] - p[0]), ry = ob ? rx : Math.abs(p[1] - P([rx0, ry0, 0.3])[1]);
        s += ob ? `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rx)}" ry="${f1(ry * 0.8)}" fill="${C.quiet}" fill-opacity="0.55"/>`
          : `<path d="M${f1(p[0] - rx)} ${f1(p[1])}A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(p[0] + rx)} ${f1(p[1])}Z" fill="${C.quiet}" fill-opacity="0.55"/>`;
      }
      if (c.branch && se) {
        const [y0, y1, z] = c.branch, a = P([0, y1 + 1.5, z + 2.6]), b = P([0, y0, z]);
        s += path(`M${f1(a[0])} ${f1(a[1])}Q${f1(a[0] - 12)} ${f1(b[1])} ${f1(b[0])} ${f1(b[1])}`, C.quiet, 5 * m, ` stroke-opacity="0.6"`);
      }
      s += `<ellipse cx="${f1(zi[0])}" cy="${f1(zi[1])}" rx="10" ry="${ob ? 10 : 4}" fill="none" stroke="${C.ink}" stroke-width="${1.5 * m}"/>`;
      s += path(trail(c.k, a0, b0, P), C.tipc, 2 * m, ` stroke-opacity="${t > c.e ? 0.15 : 0.8}"${small ? "" : ` stroke-dasharray="5 4"`}`);
      if (hi) s += path(smooth(q.map(p => P([p[0], p[1], 0]))), C.quiet, 2, ` stroke-opacity="0.2"`);
      if (an) s += path(poly(Q.slice(4)), C.good, 11, ` stroke-opacity="0.4"`);
      /* Schnurhand beim Doppelzug: hl = [[Zeit, 0 an der Rutenhand bis 1 an der Hüfte], …] */
      let lh = null;
      if (c.hl) {
        lh = P(lerp([r.hand[0] - 0.3, r.hand[1] + 0.1, r.hand[2] - 0.25], [0.05, 0.7, 0.55], num(c.hl, t, 1)));
        s += seg(P(lerp(r.hand, r.tip, 0.22)), lh, 1.5 * m, C.col);
      }
      if (!back) s += rute;
      let pa = [0, 0], pb = [0, 0], sc = 1;
      if (se) { pa = [120, 182]; pb = [S.x, S.gy]; sc = S.k / 27; }
      else if (ob) { pa = [x0, 252]; pb = [x0, TP.y + 2]; sc = TP.k / 28; }
      else if (hi) { pa = [x0, 182]; pb = [x0, B.hy + (B.ch || 5) * 28]; }
      s += put(person(sb ? "hinten" : view, x0, unput(h, pa, pb, sc), m, unput(lh, pa, pb, sc)), pa, pb, sc);
      if (back) s += rute;
      if (!small) {
        const fs = 12.5;
        s += ob ? word(x0 - 24 * sc, TP.y + 26 * sc, N.du, "middle", fs, 1) : word(se ? S.x : x0, se ? S.gy + 20 : sb ? 200 : B.hy + (B.ch || 5) * 28 + 18, N.du, "middle", fs, 1);
        s += ob ? word(zi[0] + 15, zi[1] + 4, N.ziel, "start", fs) : word(zi[0], se ? S.gy + 20 : zi[1] - 9, N.ziel, "middle", fs);
        if (c.s && ob) s += `<rect x="${c.s < 0 ? 280 : 8}" y="20" width="72" height="36" rx="5" fill="${C.surf}" fill-opacity="0.8"/>` + word(c.s < 0 ? 344 : 16, 49, N.str, c.s < 0 ? "end" : "start", fs);
        if (sb) s += mi ? path("M336 216V186l-5 6M336 186l5 6", C.quiet, 1.5) + word(324, 206, N.str, "end", fs) : path("M24 216V186l-5 6M24 186l5 6", C.quiet, 1.5) + word(36, 206, N.str, "start", fs);
        else if (c.s && !se) s += path(c.s < 0 ? `M${W - 16} 0H${W - 56}l6 -4M${W - 56} 0l6 4` : "M16 0H56l-6 -4M56 0l-6 4", C.quiet, 1.5, ` transform="translate(0 ${ob ? 30 : B.bg[2] - 13})"`);
        /* Anker-Beschriftung auf der Seite der Fliege, die vom Körper weg zeigt */
        const sl = sb ? !mi : fly[0] < x0;
        if (an) s += word(fly[0] + (se ? 0 : sl ? -10 : 10), se ? S.gy + 20 : fly[1] - 4, N.anker, se ? "middle" : sl ? "end" : "start", fs);
        if (dl) s += word(d2[0] + (se ? -8 : 10), d2[1] + 4, N.dl, se ? "end" : "start", fs);
        /* Beschriftungen aus den Daten: lab = [{t: [von, bis], i: Punkt (0 = Rutenspitze, 5 = Fliege), txt, v: nur in dieser Ansicht, dx, dy, a}] */
        (c.lab || []).forEach(L => {
          if (t < L.t[0] || t > L.t[1] || (L.v && L.v !== view)) return;
          const p = Q[L.i]; s += word(p[0] + (L.dx ?? 10), p[1] + (L.dy ?? -8), L.txt, L.a || "start", fs, 1);
        });
      }
      return svg(W, H, small ? "" : D.aria + " · " + VIEW[view], s);
    }

    /* Grundlagen Spey: von der Seite (D-Loop hinten, Anker vorne) */
    function basicsSide(K, t, w) {
      const P = p => [250 + p[1] * 46, 250 - p[2] * 46], r = rodAt(K, t), Q = [r.tip].concat(lineAt(K, t)).map(P), h = P(r.hand), tp = Q[0], fly = Q[5];
      const an = t >= 0.55 && t <= 2, back = t > 0.45 && t < 1.7, d2 = Q[2], fs = 13;
      let s = `<rect y="250" width="226" height="50" fill="${C.grid}"/><rect x="226" y="250" width="486" height="50" fill="${C.col}" fill-opacity="0.14"/>` + wave(226, 251, 50, 9.92, 1.8, 0.7, w, 1.5) + frame(712, 300, 8);
      s += `<ellipse cx="627" cy="250" rx="13" ry="5" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`;
      s += `<rect x="250" y="247" width="${f1(1.5 * 2.7 * 46)}" height="6" rx="3" fill="${C.good}" fill-opacity="0.35"/>`;
      s += path(trail(K, 0.6, Math.max(0.6, Math.min(t, 2)), P, 40), C.tipc, 2.5, ` stroke-dasharray="7 4"`);
      if (an) s += path(poly(Q.slice(4)), C.good, 13, ` stroke-opacity="0.4"`);
      s += path(smooth(Q), C.col, 3) + `<circle cx="${f1(fly[0])}" cy="${f1(fly[1])}" r="5" fill="${C.col}"/>`;
      s += path("M247 212L242 250M253 212L258 250", C.ink, 7) + `<rect x="240" y="180" width="20" height="36" rx="8" fill="${C.quiet}"/>` + rod(h, P(r.c), tp, 4) + seg([251, 188], h, 6) +
        `<circle cx="250" cy="170" r="10" fill="${C.ink}"/><path d="M250 160H268V166H250Z" fill="${C.ink}"/>`;
      s += word(250, 272, N.du, "middle", fs, 1) + word(627, 272, N.ziel, "middle", fs);
      if (an) s += word((Q[4][0] + fly[0]) / 2 + 14, 272, N.anker, "middle", fs, 1);
      if (back) s += word(d2[0] + 14, d2[1], N.dl, "start", fs, 1) + word(tp[0] - 8, tp[1] - 10, T("hinten: etwa 1 Uhr", "back: about 1 o'clock"), "end", fs);
      if (t > 1.9 && t < 2.7) s += word(tp[0] + 12, tp[1] - 34, T("Stopp: 10 bis 11 Uhr", "stop: 10 to 11 o'clock"), "start", fs);
      return svg(712, 300, T("Von der Seite: D-Loop hinten, Anker vorne", "From the side: D-loop behind, anchor in front"), s);
    }
    /* Grundlagen Spey: Anker von oben, richtig (grün) oder falsch (rot) */
    function basicsTop(b, ok, t, w) {
      const K = b.k, P = p => [163 + p[0] * 28, 250 - p[1] * 28], r = rodAt(K, t), Q = [r.tip].concat(lineAt(K, t)).map(P), h = P(r.hand), tp = Q[0], fly = Q[5];
      const an = t >= 0.55 && t <= 2, fs = 13;
      let s = `<rect width="360" height="236" fill="${C.tint}"/><rect width="360" height="236" fill="${C.col}" fill-opacity="0.08"/><rect y="236" width="360" height="94" fill="${C.grid}"/>`;
      for (let i = 0; i < 26; i++) { const x = ((i * 0.7548) % 1) * 370 - 10, y = 8 + ((i * 0.618) % 1) * 218; s += path(`M${f1(x)} ${f1(y)}q10 ${f1(2.6 * Math.sin(w * 3 + i))} 20 0`, C.col, 1.25, ` stroke-opacity="0.38"`); }
      s += frame(360, 330) + `<circle cx="171" cy="20" r="10" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`;
      /* Anker-Box: auf der Wurfseite, 0,5 bis 1,5 Rutenlängen neben der Linie zum Ziel, von deiner Querlinie bis 1,5 Rutenlängen nach vorne */
      { const RL = 2.7, [x1, y1] = P([0.5 * RL, 1.5 * RL]), [x2] = P([1.5 * RL, 0]), y2 = 236;
        s += `<rect x="${f1(x1)}" y="${f1(y1)}" width="${f1(x2 - x1)}" height="${f1(y2 - y1)}" rx="4" fill="${C.good}" fill-opacity="0.1" stroke="${C.good}" stroke-width="1.5" stroke-dasharray="6 4"/>` +
          word((x1 + x2) / 2, y1 + 16, T("Anker-Box", "Anchor box"), "middle", 12); }
      if (an) s += path(poly(Q.slice(b.ab)), ok ? C.good : C.bad, 11, ` stroke-opacity="0.35" stroke-linejoin="round"`);
      s += path(an ? poly(Q.slice(2)) : smooth(Q), C.col, 2.5, ` stroke-linejoin="round"`);
      if (an) s += path(smooth(Q.slice(0, 3)), C.col, 2.5);
      s += `<circle cx="${f1(fly[0])}" cy="${f1(fly[1])}" r="4.5" fill="${C.col}"/>`;
      s += `<ellipse cx="163" cy="252" rx="14" ry="6.5" fill="${C.quiet}"/>${seg([173, 251], h, 4.5)}<path d="M157 250C157 239 169 239 169 250Z" fill="${C.ink}"/><circle cx="163" cy="251" r="5.5" fill="${C.surf}" stroke="${C.ink}" stroke-width="2.5"/>` + rod(h, P(r.c), tp, 3.5);
      s += word(138, 278, N.du, "middle", fs, 1) + word(187, 25, N.ziel, "start", fs);
      if (an) s += word(fly[0] + 10, fly[1] + 5, N.anker, "start", fs);
      return svg(360, 330, T("Anker von oben", "Anchor from above"), s);
    }
    /* Spickzettel: Bahn der Rutenspitze, von hinten (cv = "hinten") oder von der Seite (cv = "seite") */
    function cheatTile(c, t, w) {
      const sv = c.cv === "seite", A = [120, 182], B = [150, 216], sc = 40 / 27;
      const P = sv ? p => [150 + p[1] * 40, 216 - p[2] * 40] : p => { const k = 560 / ((c.sb ? p[0] : p[1]) + 12); return [c.sb ? 190 - p[1] * k : 180 + p[0] * k, 78 + (3 - p[2]) * k]; };
      const r = rodAt(c.k, t), h = P(r.hand), tp = P(r.tip), back = c.sb ? false : r.tip[1] < 0, x0 = c.sb ? 190 : 180, st = P(rodAt(c.k, 0).tip), bis = Math.min(t, c.end);
      const spur = (a, b) => b <= a ? "M0 0" : trail(c.k, a, b, P, 80);
      const rute = rod(h, P(r.c), tp, 4) + `<circle cx="${f1(tp[0])}" cy="${f1(tp[1])}" r="5" fill="${C.tipc}"/>`;
      let s = sv ? `<rect y="216" width="186" height="34" fill="${C.grid}"/><rect x="186" y="216" width="174" height="34" fill="${C.col}" fill-opacity="0.13"/>` + wave(186, 217, 18, 10, 1.4, 0.8, w, 1.5)
        : c.sb ? `<path d="M0 158H176L214 250H0Z" fill="${C.col}" fill-opacity="0.13"/><path d="M176 158H360V250H214Z" fill="${C.grid}"/>`
        : `<path d="M0 158H360V212H0Z" fill="${C.col}" fill-opacity="0.13"/><path d="M0 212H360V250H0Z" fill="${C.grid}"/>`;
      if (!sv) for (let i = 0; i < 9; i++) {
        const y = 164 + i * 5.2, x = (((i * 131 + c.s * w * 46) % 400) + 400) % 400 - 30;
        s += c.sb ? path(`M${f1(20 + i * 16)} ${f1(240 - ((i * 37 + w * 24) % 76))}l3 -9`, C.col, 1.5, ` stroke-opacity="0.4"`)
          : path(`M${f1(x)} ${f1(y)}q13 ${f1(2.5 * Math.sin(w * 3 + i))} 26 0`, C.col, 1.5, ` stroke-opacity="0.4"`);
      }
      s += frame(360, 250) + path(spur(0, c.pre), C.quiet, 2, ` stroke-opacity="0.25" stroke-dasharray="4 5"`) + `<circle cx="${f1(st[0])}" cy="${f1(st[1])}" r="5" fill="${C.ink}"/>`;
      if (!back) s += rute;
      s += sv ? put(person("seite", 0, unput(h, A, B, sc)), A, B, sc)
        : path(`M${x0 - 5} 178L${x0 - 7} 216M${x0 + 5} 178L${x0 + 7} 216`, C.ink, 8) + `<rect x="${x0 - 14}" y="146" width="28" height="38" rx="8" fill="${C.quiet}"/>` +
          path(`M${x0 - 12} 151L${x0 - 20} 174M${x0 + 12} 151L${f1(h[0])} ${f1(h[1])}`, C.ink, 6.5) + `<circle cx="${x0}" cy="133" r="11" fill="${C.ink}"/>`;
      s += path(spur(0, Math.min(bis, c.sweep)), C.col, 3.5, ` stroke-dasharray="2 7"`) + path(spur(c.sweep, bis), C.tipc, 4);
      if (back) s += rute;
      return svg(360, 250, T("Bahn der Rutenspitze", "Path of the rod tip") + " · " + c.name, s);
    }

    /* Player und Wurf-Animationen: Wurf wählen, Ansicht, Phasen, Regler */
    function castWidget(el, ids, player) {
      const list = ids.map(id => cast(id)), many = list.length > 1, pv = G.pviews;
      /* adv = fortgeschrittener Wurf: eigene Reihe mit Badge */
      const cb = adv => list.map((c, j) => !!c.src.adv === adv ? btn(c.name, "cast", ` data-i="${j}" aria-pressed="false"`) : "").join("");
      /* Ab fünf Würfen immer ein Dropdown, bei wenigen nur am Handy (CSS blendet um); fortgeschrittene Würfe in eigener Gruppe */
      const hasAdv = list.some(c => c.src.adv), opts = adv => list.map((c, j) => !!c.src.adv === adv ? `<option value="${j}" data-id="${ids[j]}">${esc(c.name)}</option>` : "").join("");
      const big = list.length > 4, pick = `<label class="spy-pick${big ? " on" : ""}"><span class="spy-pick-l">${esc(T("Wurf", "Cast"))}</span><select data-pick>${hasAdv
        ? `<optgroup label="${esc(T("Grundwürfe", "Basic casts"))}">${opts(false)}</optgroup><optgroup label="${esc(T("Fortgeschritten", "Advanced"))}">${opts(true)}</optgroup>` : opts(false)}</select>${hasAdv ? badge() : ""}</label>`;
      const html = (many ? pick + (big ? "" : `<div class="spy-row spy-casts">${cb(false)}</div>`) + (hasAdv && !big ? `<div class="spy-row spy-casts spy-adv">${badge()}${cb(true)}</div>` : "") : "") +
        `<div class="spy-row spy-banks" hidden></div><div class="spy-step"><b></b> <span></span></div>
        <div class="spy-cols"><div class="spy-col"><div class="spy-row spy-views"></div><div class="spy-scene" data-s="a"></div></div>
        <div class="spy-col"><div class="spy-lbl">${esc(VIEW.oben)}</div><div class="spy-scene" data-s="b"></div></div></div>` +
        (player ? "" : `<div class="spy-thumbs"></div>`) +
        (player ? `<input type="range" class="spy-range" min="0" step="0.01" aria-label="${T("Zeitleiste", "Timeline")}">` : "") +
        `<div class="spy-row">${player ? playBtn() + btn(T("Schritt zurück", "Step back"), "prev") + btn(T("Schritt vor", "Step forward"), "next") + speedBtns() : speeds()}</div>` +
        (player ? "" : `<input type="range" class="spy-range" min="0" step="0.01" aria-label="${T("Zeitleiste", "Timeline")}">`);
      const views = c => player ? pv : c.vs, first = c => player ? (pv.includes(c.vs[0]) ? c.vs[0] : pv[0]) : c.vs[0];
      const n0 = player ? Math.max(0, ids.indexOf(G.pdefault)) : 0;
      const W = base(el, html, {n: n0, view: first(list[n0])});
      const R = W.root, $r = s => R.querySelector(s), rng = $r(".spy-range"), thumbs = $r(".spy-thumbs");
      /* Ufer-Schalter (flip): W.mir = anderes Ufer als in den Daten */
      const src = () => D.casts[ids[W.n]], cur = () => cast(ids[W.n], 0, W.mir && !!src().flip), stepI = () => { const st = cur().st; let i = 0; st.forEach((s, j) => { if (s[0] <= W.t + 0.001) i = j; }); return i; };
      function setup() {
        const c = cur(); W.dur = c.dur; rng.max = c.dur;
        if (player) el.dispatchEvent(new CustomEvent("spy-cast", {bubbles: true, detail: {id: ids[W.n]}}));
        R.querySelectorAll('[data-act="cast"]').forEach(b => b.setAttribute("aria-pressed", +b.dataset.i === W.n));
        const sel = $r("[data-pick]"), pb = $r(".spy-pick .spy-badge");
        if (sel) sel.value = W.n;
        if (pb) pb.hidden = !src().adv;
        const bk = $r(".spy-banks"), fl = !!src().flip, side = fl && (W.mir ? -src().s : src().s);
        bk.hidden = !fl;
        bk.innerHTML = fl ? [-1, 1].map(b => btn(b < 0 ? T("Linkes Ufer", "Left bank") : T("Rechtes Ufer", "Right bank"), "bank", ` data-b="${b}" aria-pressed="${b === side}"`)).join("") +
          `<span class="spy-hint">${esc(W.mir ? T("Rechte Hand, Rute über die linke Schulter", "Right hand, rod over your left shoulder") : T("Rechte Hand, Rute über die rechte Schulter", "Right hand, rod over your right shoulder"))}</span>` : "";
        $r(".spy-views").innerHTML = views(c).map(v => btn(VIEW[v], "view", ` data-v="${v}" aria-pressed="${v === W.view}"`)).join("");
        if (thumbs) {
          const tv = c.tv || (c.vs[0] === "seite" ? "seite" : "oben"), end = G.lastThumb === "dur" || c.s;
          thumbs.classList.toggle("wide", tv === "seite");
          thumbs.innerHTML = c.st.map((s, j) => `<button type="button" class="spy-th" data-act="th" data-j="${j}" aria-label="${esc((j + 1) + ". " + s[1])}"><span>${j + 1}</span>${scene(c, j < c.st.length - 1 ? c.st[j + 1][0] : end ? c.dur : s[0] + 0.35, tv, 0, {small: true, from: s[0]})}</button>`).join("");
        }
      }
      W.init = () => { setup(); W.draw(); };
      W.draw = () => {
        const c = cur(), i = stepI();
        $r(".spy-step b").textContent = `${i + 1}/${c.st.length}`; $r(".spy-step span").textContent = c.st[i][1];
        $r('[data-s="a"]').innerHTML = scene(c, W.t, W.view, W.w);
        $r('[data-s="b"]').innerHTML = scene(c, W.t, "oben", W.w);
        if (document.activeElement !== rng) rng.value = W.t;
        if (thumbs) thumbs.querySelectorAll(".spy-th").forEach((b, j) => b.classList.toggle("on", j === i));
      };
      W.act = (a, b) => {
        const c = cur();
        if (a === "cast") { W.n = +b.dataset.i; W.t = 0; W.mir = false; W.view = first(cur()); if (!RM.matches) W.on = true; setup(); kick(); }
        else if (a === "bank") { W.mir = +b.dataset.b !== src().s; setup(); }
        else if (a === "view") { W.view = b.dataset.v; R.querySelectorAll('[data-act="view"]').forEach(x => x.setAttribute("aria-pressed", x === b)); }
        else if (a === "prev" || a === "next") { W.on = false; const j = Math.max(0, Math.min(c.st.length - 1, stepI() + (a === "next" ? 1 : -1))); W.t = c.st[j][0]; }
        else if (a === "th") { W.t = c.st[+b.dataset.j][0]; if (!RM.matches) { W.on = true; kick(); } }
      };
      rng.addEventListener("input", () => { W.on = false; W.t = +rng.value; W.sync(); });
      const sel = $r("[data-pick]");
      if (sel) sel.addEventListener("change", () => { W.act("cast", {dataset: {i: sel.value}}); W.sync(); });
      return W;
    }

    /* Grundlagen Spey: D-Loop von der Seite, Anker von oben richtig und falsch */
    function basicsWidget(el) {
      const b = D.basics, Gd = {k: prep(b.good.k, G), ab: b.good.ab}, F = {k: prep(b.bad.k, G), ab: b.bad.ab};
      const html = `<div class="spy-title">${esc(b.title)}</div>
        <div class="spy-scene" data-s="side"></div>
        <div class="spy-cols"><div class="spy-col"><div class="spy-h">${esc(b.goodT)}</div><div class="spy-scene" data-s="g"></div></div>
        <div class="spy-col"><div class="spy-h">${esc(b.badT)}</div><div class="spy-scene" data-s="f"></div></div></div>
        <div class="spy-row">${speeds()}</div>`;
      const W = base(el, html, {t: RM.matches ? b.still : 0, dur: 4.4});
      const $r = s => W.root.querySelector(s);
      W.init = W.draw = () => {
        $r('[data-s="side"]').innerHTML = basicsSide(Gd.k, W.t, W.w);
        $r('[data-s="g"]').innerHTML = basicsTop(Gd, true, W.t, W.w);
        $r('[data-s="f"]').innerHTML = basicsTop(F, false, W.t, W.w);
      };
      return W;
    }
    /* Grundlagen Überkopfwurf: ganzer Wurf von der Seite, darunter enge und weite Schlaufe */
    function loopsWidget(el) {
      const b = D.basics, M = cast(b.main), Gd = cast(b.good), F = cast(b.bad);
      const html = `<div class="spy-title">${esc(b.title)}</div>
        <div class="spy-scene spy-main" data-s="m"></div>
        <div class="spy-cols"><div class="spy-col"><div class="spy-h">${esc(b.goodT)}</div><div class="spy-scene" data-s="g"></div></div>
        <div class="spy-col"><div class="spy-h">${esc(b.badT)}</div><div class="spy-scene" data-s="f"></div></div></div>
        <div class="spy-row">${speeds()}</div>`;
      const W = base(el, html, {t: RM.matches ? b.still : 0, dur: M.dur});
      const $r = s => W.root.querySelector(s);
      W.init = W.draw = () => {
        const tl = W.t % Gd.dur;
        $r('[data-s="m"]').innerHTML = scene(M, W.t, "seite", W.w);
        $r('[data-s="g"]').innerHTML = scene(Gd, tl, "seite", W.w);
        $r('[data-s="f"]').innerHTML = scene(F, tl, "seite", W.w);
      };
      return W;
    }

    function cheatWidget(el) {
      const list = D.cheat.map(cheatCast);
      const html = `<div class="spy-cols spy-tiles">${list.map((c, j) => `<div class="spy-col"><div class="spy-h">${esc(c.name)}</div><div class="spy-sub">${esc(c.bank)}</div><div class="spy-scene" data-j="${j}"></div></div>`).join("")}</div>
        <div class="spy-row">${speeds()}</div>`;
      const W = base(el, html, {adv(dt) { this.w += dt * this.sp; }});
      /* Ohne Bewegung: jede Bahn vollständig, bis jemand abspielt */
      W.init = W.draw = () => W.root.querySelectorAll("[data-j]").forEach(d => { const c = list[+d.dataset.j]; d.innerHTML = cheatTile(c, RM.matches && !W.started ? c.end : W.w % c.dur, W.w); });
      return W;
    }

    const WIDGETS = {basics: D.basics.main ? loopsWidget : basicsWidget, cheat: cheatWidget, player: el => castWidget(el, D.player, true)};
    Object.keys(D.widgets || {}).forEach(id => { WIDGETS[id] = el => castWidget(el, D.widgets[id]); });
    return {mount: (el, id) => WIDGETS[id] && WIDGETS[id](el)};
  }
  /* Auch für andere bewegte Bilder (Knoten): Spieler, Zeitleisten-Interpolation, Knöpfe */
  return {make, player: base, at: num, kick, btn, playBtn, speedBtns, RM};
})();
