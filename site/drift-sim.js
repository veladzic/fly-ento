"use strict";
/* Schwimmschnur auf fließendem Wasser für die Seite „Drift“ (drift.js): einmal je Technik gerechnet, dann nur noch abgespielt.
   Maße in Metern, Angler bei 0, 0: x stromab, y quer über den Fluss, z Höhe über dem Wasser.
   Die Schnur ist eine Kette aus Punkten. Was auf dem Wasser liegt, treibt mit u(y); die Kette dehnt sich nicht, deshalb zieht ein Bogen in schneller
   Strömung irgendwann an der Fliege. Menden, Schnur geben und Einholen verändern die Kette am Rutenende.
   DRIFT_SIM.get(Technik, Fehler) → {n, iT, at(Bild) → Punkte von der Spitze zur Fliege, drag[], rod(t), u(y), …}, 30 Bilder je Sekunde */
window.DRIFT_SIM = (function () {
  const PI = Math.PI, RAD = PI / 180, FPS = 30, SUB = 3, HS = .18, K = 30;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const ramp = (t, a, b) => ease((t - a) / (b - a)), bump = (t, a, b) => t <= a || t >= b ? 0 : Math.sin(PI * (t - a) / (b - a)) ** 2;
  /* Spitze der Rute; gleiche Rechnung wie pose() in fuehren.js (az = Richtung, + stromab, el = Höhe) */
  function tipAt(r) {
    const f = r.face == null ? clamp(r.az * .72, -1.25, 1.1) : r.face, c = Math.cos(f), s = Math.sin(f), up = Math.max(0, Math.sin(r.el)), w = .38, H = r.hand || [.20, .36, 1.12 + .22 * up], L = r.len || 2.7, ce = Math.cos(r.el);
    return [H[0] * c + H[1] * s + L * Math.sin(r.az) * ce, H[1] * c - H[0] * s + L * Math.cos(r.az) * ce, H[2] - w + L * Math.sin(r.el)];
  }
  const lane = (base, y0, w, add) => y => (base + add * Math.exp(-(((y - y0) / w) ** 2))) * clamp((y + 1.3) / 1.6, .12, 1);

  /* ---------- Ablauf je Technik ----------
     u = Strömung, F = Fliege beim Aufsetzen, sl = lockere Schnur beim Aufsetzen, rod(t, fly) = Rute, pay(t, S) = Schnur geben (+) oder einholen (-) in m/s,
     mends = [{a, b, h: bis so weit vor der Fliege (m), A: Bogen stromauf (m), end: Versatz am Ende (m)}], T = Biss, P = Länge */
  const S = {
    /* schräg stromauf: die Schnur kommt auf dich zu, die Schnurhand holt sie ein */
    up: bad => { const T = 6.1, P = 9.6; return {P, T, u: lane(.42, 4.0, 3.2, .42), F: [-6.4, 4.2], sl: .25, end: bad ? P : T,
      rod: (t, f) => { const a = Math.atan2(f[0], f[1]) * .96, k = ramp(t, 1, T); return {az: bad ? -52 * RAD : a, el: mix(5, bad ? 6 : 27, k) * RAD}; },
      pay: (t, s) => bad || t < .8 ? 0 : clamp((s.dist + .60 - s.L) * 4, -1.6, 0)}; },
    /* schnelle Zunge zwischen dir und der Fliege */
    mend: bad => { const T = 7.6, P = 11, M = bad ? [] : [{a: 1.0, b: 1.95, h: 1.5, A: 1.75}, {a: 3.35, b: 4.2, h: 1.1, A: 1.6}, {a: 5.35, b: 6.15, h: .9, A: 1.4}]; return {P, T, u: lane(.40, 5.6, 1.35, .85), F: [-1.9, 9.2], sl: .3, mends: M, end: bad ? P : T,
      rod: (t, f) => { let l = 0; M.forEach(m => { l += bump(t, m.a - .1, m.b + .1); }); return {az: Math.atan2(f[0], f[1]) * .85 - l * .32, el: mix(7, 36, l) * RAD}; },
      pay: () => 0}; },
    /* stromab: die Spitze schüttelt Schnur nach, sie folgt der Fliege in S-Kurven */
    feed: bad => { const T = 7.4, P = 10.8; return {P, T, u: lane(.55, 2.4, 2.6, .16), F: [4.4, 2.5], sl: .55, end: bad ? P : T,
      rod: (t, f) => { const k = ramp(t, .9, 1.3) * (1 - ramp(t, T - .4, T)) * (bad ? 0 : 1); return {az: (74 + 12 * k * Math.sin(t * 5.2)) * RAD, el: (2 + 4 * k * Math.abs(Math.sin(t * 5.2))) * RAD}; },
      pay: (t, s) => bad || t < .9 ? 0 : clamp((s.dist + 1.15 - s.L) * 4, 0, 1.7)}; },
    /* Tasche hinter dem Stein: Schnur bleibt in der Luft */
    high: bad => { const T = 5.6, P = 9; return {P, T, u: lane(.30, 3.95, .72, 1.15), F: [-1.5, 5.7], sl: bad ? .35 : .10, end: bad ? P : T, air: !bad,
      rod: (t, f) => { const a = Math.atan2(f[0], f[1]); return bad ? {az: a * .8, el: 3 * RAD} : {az: a * 1.0, el: 27 * RAD, hand: [.18, .56, 1.50], len: 2.75}; },
      pay: (t, s) => bad ? 0 : clamp((s.dist + .30 - s.L) * 5, -.8, .8)}; },
    /* Fliege am straffen Vorfach über das Wasser zupfen */
    skate: () => { const T = 7.2, P = 10.4; return {P, T, u: lane(.42, 5, 3, .26), F: [2.6, 6.9], sl: .10, end: T, tight: 1,
      rod: (t, f) => { const k = ramp(t, .9, 6.8), tw = t > 1.4 && t < T ? Math.max(0, Math.sin((t - 1.4) * 2 * PI / 1.15)) ** 3 : 0; return {az: mix(16, 58, k) * RAD - tw * .05, el: (mix(20, 40, ramp(t, .8, 1.5)) + tw * 7) * RAD}; },
      pay: (t, s) => clamp((s.dist + .02 - s.L) * 5, -.25, .1)}; },
    /* Indikator: der erste Mend setzt ihn stromauf der Nymphe */
    ind: bad => { const T = 7.8, P = 11.2, M = bad ? [] : [{a: 1.05, b: 2.0, h: 0, A: 1.35, end: [-.75, 0]}, {a: 4.1, b: 4.95, h: 1.3, A: 1.4}]; return {P, T, u: lane(.46, 4.3, 1.25, .62), F: [-2.2, 7.4], sl: .3, mends: M, end: bad ? P : T,
      rod: (t, f) => { let l = 0; M.forEach(m => { l += bump(t, m.a - .1, m.b + .1); }); return {az: Math.atan2(f[0], f[1]) * .85 - l * .34, el: mix(8, 44, l) * RAD}; },
      pay: () => 0}; },
    /* lange Drift: kleine Rollwürfe legen Schnur stromauf des Indikators ab */
    roll: bad => { const T = 9.6, P = 13, M = bad ? [] : [1.5, 3.1, 4.7, 6.3, 7.9].map((a, i) => ({a, b: a + .85, h: 1.1, A: .55, roll: 1, add: 1.05})); return {P, T, u: lane(.72, 4.6, 3.4, .10), F: [-2.0, 5.2], sl: .45, mends: M, end: bad ? P : T,
      rod: (t, f) => { let l = 0; M.forEach(m => { l += bump(t, m.a - .15, m.b - .25); }); return {az: clamp(Math.atan2(f[0], f[1]) * .92, -1, 1.13), el: mix(7, 40, l) * RAD}; },
      pay: () => 0}; },
    /* Ende der Drift: Schnur spannt sich, die Nymphe steigt und hängt */
    rise: () => { const T = 7.6, P = 11.2; return {P, T, u: lane(.50, 4.6, 3, .16), F: [1.2, 5.2], sl: .05, end: T,
      rod: (t, f) => ({az: mix(14, 30, ramp(t, .8, 2.8)) * RAD, el: mix(14, 5, ramp(t, 1.6, 2.8)) * RAD}),
      pay: () => 0}; }
  };

  /* Form der Schnur nach dem Menden, v = 0 an der Angel des Bogens bis 1 an der Spitze: Bogen stromauf oder Schlaufen gleich hinter dem Indikator */
  const shape = (m, A, H, E, v) => { const b = m.roll ? Math.exp(-(((v - .24) / .19) ** 2)) : Math.sin(PI * Math.min(1, v * 1.04)) ** .9; return [mix(H[0], E[0], v) - A * b * (m.roll ? .62 : 1), mix(H[1], E[1], v) + (m.roll ? .13 * A * Math.sin(v * 21) * b : 0), E[2] * clamp((v - .74) / .26, 0, 1) ** 1.7]; };
  function run(o) {
    const n = Math.round(o.P * FPS), dt = 1 / FPS / SUB, frames = new Float32Array(n * K * 3), drag = new Float32Array(n), fly = [];
    let p, L; const st = {}, rod = t => o.rod(t, p ? p[0] : o.F.concat(0)), tip0 = tipAt(o.rod(0, o.F.concat(0)));
    /* neue Teilung mit gleichem Abstand, von der Fliege aus; der Rest liegt an der Spitze */
    const resample = (q, len) => { let c = [0]; for (let i = 1; i < q.length; i++) c.push(c[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1], q[i][2] - q[i - 1][2])); const tot = c[c.length - 1], m = Math.max(4, Math.round((len || tot) / HS)), out = []; let j = 0; for (let i = 0; i <= m; i++) { const s = tot * i / m; while (j < c.length - 2 && c[j + 1] < s) j++; const u = (s - c[j]) / Math.max(1e-6, c[j + 1] - c[j]); out.push([0, 1, 2].map(k => mix(q[j][k], q[j + 1][k], clamp(u, 0, 1)))); } return out; };
    /* Schnur liegt mit kleinen Kurven auf dem Wasser */
    { const q = []; for (let i = 0; i <= 60; i++) { const u = i / 60, w = Math.sin(u * PI * 5) * .5 * Math.sqrt(Math.max(0, o.sl)) * Math.sin(PI * u) * .6, dx = tip0[0] - o.F[0], dy = tip0[1] - o.F[1], l = Math.hypot(dx, dy); q.push([o.F[0] + dx * u - dy / l * w, o.F[1] + dy * u + dx / l * w, tip0[2] * clamp((u - .78) / .22, 0, 1) ** 1.6]); } p = resample(q); L = (p.length - 1) * HS; let r = 0; for (let i = 1; i < p.length; i++) r += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]); st.h = r / (p.length - 1); L = r; }
    let M = null, extra = 0; const h0 = st.h;
    for (let f = 0; f < n; f++) {
      const was = p[0].slice();
      for (let s = 0; s < SUB; s++) {
        const t = (f + s / SUB) / FPS, r = rod(t), tip = tipAt(r), N = p.length - 1;
        if (t < .75 || t > o.end) { p[N] = tip; if (t < .75) continue; break; }
        const m = (o.mends || []).find(m => t >= m.a && t < m.b);
        /* Fliege und Schnur treiben, was in der Luft hängt, sinkt */
        const j0 = M ? M.j + 1 : N; for (let i = 0; i < j0; i++) { const q = p[i]; if (q[2] < .02) { q[0] += o.u(q[1]) * dt; q[2] = 0; } else q[2] = Math.max(0, q[2] - 1.9 * dt); }
        if (m && !M) { /* Mend beginnt: Form jetzt merken; das Stück von der Angel bis zur Fliege (h) wandert in einem Bogen stromauf */
          let j = Math.round(m.h / st.h); j = clamp(j, 0, N - 6); M = {m, j, A: m.A, from: p.map(q => q.slice())};
          /* Rollwurf: so viel Schnur dazu, wie die Hand nachgibt (add); danach richtet sich, wie weit die Schlaufe ausladend liegt */
          if (m.add) { let old = 0; for (let i = j + 1; i <= N; i++) old += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]); const E = tipAt(o.rod(m.b, p[0])), H = [p[j][0] + o.u(p[j][1]) * (m.b - m.a), p[j][1]]; let lo = .1, hi = 2.6; for (let k = 0; k < 14; k++) { M.A = (lo + hi) / 2; let l = 0, w = null; for (let i = 0; i <= 60; i++) { const g = shape(m, M.A, H, E, i / 60); if (w) l += Math.hypot(g[0] - w[0], g[1] - w[1], g[2] - w[2]); w = g; } if (l < old + m.add) lo = M.A; else hi = M.A; } } }
        if (o.air) { /* Schnur in der Luft: leichter Durchhang, die letzten Handbreit liegen auf */ for (let i = 0; i <= N; i++) { const v = i / N; p[i] = i ? [mix(p[0][0], tip[0], v) + .10 * Math.sin(PI * v), mix(p[0][1], tip[1], v), Math.max(0, tip[2] * clamp((v - .10) / .90, 0, 1) ** 1.18 - .12 * Math.sin(PI * v))] : p[0]; } continue; }
        if (M) {
          const m = M.m, j = M.j, u = (t - m.a) / (m.b - m.a), end = tipAt(o.rod(m.b, p[0])), k = N - j;
          const goal = v => shape(m, M.A, [M.hx, M.hy], end, v);
          if (m.end && j === 0) { const e = ease((u - .55) / .35); const w0 = M.w || 0; p[0][0] += m.end[0] * (e - w0); p[0][1] += m.end[1] * (e - w0); p[0][2] = .10 * Math.sin(PI * clamp((u - .5) / .45, 0, 1)); M.w = e; }
          M.hx = p[j][0]; M.hy = p[j][1];
          for (let i = 1; i <= k; i++) { const v = i / k, a = clamp(u * 1.55 - (1 - v) * .55, 0, 1), e = ease(a), A = M.from[j + i], drift = o.u(A[1]) * (t - m.a) * (A[2] < .02 ? 1 - e : 0), G = goal(v), z = (m.roll ? .62 : 1.05) * Math.sin(PI * a) * (m.roll ? .4 + .6 * Math.sin(PI * v) : .25 + .75 * Math.sqrt(v)); p[j + i] = [mix(A[0] + drift, G[0], e) - (m.roll ? 0 : .5 * Math.sin(PI * a) * Math.sin(PI * v)), mix(A[1], G[1], e), mix(A[2], G[2], e) + z]; }
          const w = ease(u * 3); p[N] = tip; if (k > 3) [1, 2, 3].forEach(i => { const v = i / 4; p[N - i] = p[N - i].map((c, d) => mix(c, mix(tip[d], p[N - 4][d], v), .6)); });
          for (let i = 0; i < j; i++) if (p[i][2] < .02) p[i][2] = 0;
          if (t + dt >= m.b) { p = resample(p.map((q, i) => i > N - 7 ? q : [q[0], q[1], Math.min(q[2], .01)])); st.h = 0; let r = 0; for (let i = 1; i < p.length; i++) r += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]); st.h = r / (p.length - 1); L = r; M = null; }
          else { /* der ruhende Teil bis zur Angel des Bogens bleibt eine Kette */ for (let it = 0; it < 14; it++) for (let i = j; i > 0; i--) { const a = p[i], b = p[i - 1], d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || 1e-6; if (d > st.h) { const g = (d - st.h) / d; for (let c = 0; c < 3; c++) b[c] += (a[c] - b[c]) * g * (i === j ? 1 : .5); } } }
          continue;
        }
        /* Schnur geben oder einholen */
        st.L = L; st.dist = Math.hypot(tip[0] - p[0][0], tip[1] - p[0][1], tip[2] - p[0][2]); const pay = o.pay(t, st) * dt; if (pay) { L += pay; extra += pay; while (extra > st.h) { const a = p[N], b = p[N - 1]; p.splice(p.length - 1, 0, a.map((v, i) => mix(b[i], v, .6))); extra -= st.h; } while (extra < -st.h && p.length > 8) { p.splice(p.length - 2, 1); extra += st.h; } }
        const Q = p.length - 1, last = Math.max(.02, st.h + extra); p[Q] = tip;
        for (let it = 0; it < 26; it++) for (let i = Q; i > 0; i--) { const a = p[i], b = p[i - 1], R = i === Q ? last : st.h, dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], d = Math.hypot(dx, dy, dz) || 1e-6; let g = (d - R) / d; if (g < 0) g *= .06; const wa = i === Q ? 0 : 1, wb = i === 1 ? .75 : 1, s = g / (wa + wb); if (wa) { a[0] -= dx * s; a[1] -= dy * s; a[2] -= dz * s; } b[0] += dx * s * wb; b[1] += dy * s * wb; b[2] += dz * s * wb; }
        /* Steifigkeit: keine Knicke; nichts taucht unter */
        for (let i = 1; i < Q; i++) for (let c = 0; c < 3; c++) p[i][c] += ((p[i - 1][c] + p[i + 1][c]) / 2 - p[i][c]) * .05; for (const q of p) if (q[2] < 0) q[2] = 0; p[0][2] = 0;
      }
      const t = f / FPS, a = p[0], vx = (a[0] - was[0]) * FPS, vy = (a[1] - was[1]) * FPS; drag[f] = t < .8 || t > o.end || M ? 0 : Math.hypot(vx - o.u(a[1]), vy); fly.push(a.slice());
      const q = resample(p); for (let i = 0; i < K; i++) { const v = (1 - i / (K - 1)) * (q.length - 1), j = Math.min(q.length - 2, Math.floor(v)), e = v - j; for (let c = 0; c < 3; c++) frames[(f * K + i) * 3 + c] = mix(q[j][c], q[j + 1][c], e); }
    }
    /* Zug glätten */
    const sm = drag.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++) { s += drag[j]; k++; } return s / k; });
    const get = f => { f = clamp(f, 0, n - 1.001); const a = Math.floor(f), e = f - a, out = []; for (let i = 0; i < K; i++) { const k = (a * K + i) * 3, l = k + K * 3; out.push([mix(frames[k], frames[l], e), mix(frames[k + 1], frames[l + 1], e), mix(frames[k + 2], frames[l + 2], e)]); } return out; };
    return {n, P: o.P, T: o.T, iT: Math.round(o.T * FPS), u: o.u, drag: sm, at: get, line: t => get(t * FPS), dragAt: t => sm[clamp(Math.round(t * FPS), 0, n - 1)], fly: t => { const p = clamp(t * FPS, 0, n - 1.001), a = Math.floor(p); return fly[a].map((v, i) => mix(v, fly[a + 1][i], p - a)); }, rod: t => o.rod(t, fly[clamp(Math.round(t * FPS), 0, n - 1)]), mends: o.mends || [], end: o.end};
  }
  const cache = {};
  return {S, tipAt, get: (k, bad) => { if (bad && S[k].length === 0) return null; const id = k + (bad ? "!" : ""); return cache[id] || (cache[id] = run(S[k](!!bad))); }};
})();
