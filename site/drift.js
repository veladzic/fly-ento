"use strict";
/* Seite „Drift“ (#tab-drift): Fliege führen mit Trockenfliege, Indikator, Euronymphe und Streamer.
   Oben der Angler am Fluss (cast3d.js), darunter dieselbe Szene im Schnitt durch den Fluss (uw.js), beide nach einer Uhr (kit in fuehren.js).
   Texte: drift-data.js. Schwimmschnur: drift-sim.js, dort liegt die Schnur auf Wasser mit schneller und langsamer Strömung und wird wirklich gezogen.
   Die Euro-Techniken stehen hier (EU), die sechs Streamer-Führungen kommen aus fuehren.js (FZ.strip). Stromab ist in beiden Bildern rechts.
   Jede Technik liefert dasselbe: {P, T, cast(f), opts(f), frame(v, t, dt, tau, f), seg(f), phase(t, f), at(f)}, f = Vergleich mit dem Fehler */
(function driftPage() {
  const host = $("#tab-drift"); if (!host || !window.FZ || !FZ.strip || !window.DRIFT_SIM || !window.DRIFT_DATA) return;
  const E = esc, {stage, hunt, cut, clamp, mix, ease, mix3, ramp, bump, RM, mir, pose, kit, frames, beat, steps, phaser, jump, dl, ul, flies, mouth} = FZ, {GROUPS, D, CMP, RULES, SRC} = DRIFT_DATA, SIM = DRIFT_SIM, PI = Math.PI, RAD = PI / 180;
  const memo = {}, once = (id, fn) => memo[id] || (memo[id] = fn()), wrap = (v, a, b) => { const w = b - a; return ((v - a) % w + w) % w + a; };

  /* ---------- Schaum, Blasen neben der Fliege, Furche, Nymphe unter dem Indikator (für cast3d.js) ----------
     q: {u(y), F(t), t0, drag(t), y: [von, bis], N(t) → Nymphe oder null, end} */
  const props = q => ({
    build(X) {
      const g = new X.Group(), disc = new X.CircleGeometry(1, 9), white = o => new X.MeshBasicMaterial({color: 0xf4f9f6, transparent: true, opacity: o, depthWrite: false}); disc.rotateX(-PI / 2);
      let s = 4711; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.fl = Array.from({length: 130}, () => [r() * 26, mix(q.y[0], q.y[1], r()), .022 + .05 * r() ** 2, r()]);
      g.foam = new X.InstancedMesh(disc, white(.62), g.fl.length); g.mate = new X.InstancedMesh(disc, white(.96), 5); [g.foam, g.mate].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 2 + i; g.add(m); });
      /* Furche: schmales V hinter der Fliege, Spitze bei 0, 0 */
      const v = new X.BufferGeometry(), p = []; [-1, 1].forEach(k => p.push(0, 0, 0, -1, 0, k * .36, -.90, 0, k * .22, 0, 0, 0, -.62, 0, k * .13, -.55, 0, k * .06)); v.setAttribute("position", new X.Float32BufferAttribute(p, 3)); g.wake = new X.Mesh(v, new X.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .8, depthWrite: false, side: X.DoubleSide})); g.wake.renderOrder = 4; g.wake.frustumCulled = false; g.add(g.wake);
      /* Pfeile: lang = schnell, kurz = langsam */
      (q.ar || []).forEach(([x, y, l]) => { const s = new X.Shape(), h = Math.min(.5, l * .55), w = Math.max(.07, y * .013); s.moveTo(0, -w); s.lineTo(l - h, -w); s.lineTo(l - h, -w * 3.2); s.lineTo(l, 0); s.lineTo(l - h, w * 3.2); s.lineTo(l - h, w); s.lineTo(0, w); const a = new X.Mesh(new X.ShapeGeometry(s), new X.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .92, depthWrite: false})); a.rotation.x = -PI / 2; a.position.set(x, .035, -y); a.renderOrder = 3; g.add(a); });
      if (q.N) { const m = (c, o) => new X.MeshBasicMaterial({color: c, transparent: true, opacity: o, depthTest: false}); g.nym = new X.Mesh(new X.SphereGeometry(1, 12, 8), m(0xffd24a, 1)); g.lin = new X.Mesh(new X.CylinderGeometry(1, 1, 1, 6), m(0xfff6c0, .8)); g.nym.renderOrder = 13; g.lin.renderOrder = 11; g.add(g.lin, g.nym); }
      return g;
    },
    draw(g, t, L) {
      const X = L.X, m4 = new X.Matrix4(), un = L.un; g.fl.forEach(([x, y, z, k], i) => { const s = Math.max(z, un * 1.1) * (.75 + .5 * k); m4.makeScale(s * (1 + .5 * k), 1, s).setPosition(wrap(x + q.u(y) * L.w, -12, 14), .022, -y); g.foam.setMatrixAt(i, m4); }); g.foam.instanceMatrix.needsUpdate = true;
      const F0 = q.F(q.t0), on = ease((t - q.t0 + .1) / .3) * (1 - ease((t - q.end) / .5)), u = q.u(F0[1]); [[-.10, .12], [.13, .07], [.02, -.13], [-.22, -.04], [.24, -.06]].forEach(([dx, dy], i) => { const s = Math.max(.034, un * 2.2) * on * [1, .7, .85, .6, .75][i]; m4.makeScale(s, 1, s).setPosition(F0[0] + u * (t - q.t0) + dx, .026, -(F0[1] + dy)); g.mate.setMatrixAt(i, m4); }); g.mate.instanceMatrix.needsUpdate = true;
      const d = clamp((q.drag(t) - .13) / .35, 0, 1); g.wake.visible = d > .02; if (d > .02) { const a = q.F(t), b = q.F(t - .12), vx = (a[0] - b[0]) / .12 - q.u(a[1]), vy = (a[1] - b[1]) / .12, k = Math.max(.75, un * 34) * mix(.55, 1.1, d); g.wake.position.set(a[0], .03, -a[1]); g.wake.rotation.y = Math.atan2(vy, vx); g.wake.scale.set(k, 1, k); g.wake.material.opacity = .3 + .5 * d; }
      if (g.nym) { const n = q.N(t), a = q.F(t); g.nym.visible = g.lin.visible = !!n && n[2] < -.03; if (g.nym.visible) { const A = L.P([a[0], a[1], 0]), B = L.P(n); g.nym.position.copy(B); g.nym.scale.setScalar(Math.max(.03, un * 2.6)); g.lin.position.copy(A).add(B).multiplyScalar(.5); g.lin.scale.set(Math.max(.004, un * .5), A.distanceTo(B), Math.max(.004, un * .5)); g.lin.quaternion.setFromUnitVectors(new X.Vector3(0, 1, 0), B.sub(A).normalize()); } }
    }
  });
  /* Ausschnitt: Angler und was sich bewegt */
  const fits = (S, pts) => { S.fit = {nah: [[0, .3, 0], [-.35, -.2, 0], [.35, -.2, 0], [0, 0, 1.55]].concat(pts), oben: [[-.5, -.5, 0], [.5, -.5, 0]].concat(pts)}; };
  /* Pose: hier ist + in beiden Rechnungen stromab, der Fluss läuft von links nach rechts */
  const arm = (r, u, o) => pose(-r.az, r.el, u, Object.assign({len: r.len, hand: r.hand}, o, o && o.pull ? {pull: mir(o.pull)} : {}));

  /* ========== Trockenfliege und Indikator: gerechnete Schwimmschnur ==========
     cam = Blick (Winkel, Höhe), flip = Öhr zeigt nach rechts, side = wohin die Schnur im unteren Bild läuft (1 rechts, -1 links, 0 nach oben zur Rute), out = Zeit vom Biss bis zum Anhieb, hu = Schnurhand */
  const cyc = (t, a, p) => { const u = ((t - a) / p) % 1; return t < a ? 0 : u < .5 ? ease(u / .5) : 1 - ease((u - .5) / .5); };
  const SI = {
    up: {cam: [-16, 26], inn: "tl", ar: [[-4.6, 2.3, 1.9]], flip: true, side: 1, out: .30, hu: (t, f) => f || t > 6.1 ? 0 : cyc(t, 1, 1.05), lead: 2.6, step: [0, .8, 2.4], lab: [[[-3.7, 1.45], T("Strömung kommt auf dich zu", "Current comes toward you")]]},
    mend: {cam: [-14, 30], flip: true, side: 1, out: .35, hu: () => .1, lead: 2.6, step: [0, .9, 2, 3.3], ar: [[-4.4, 5.6, 2], [-4.4, 8.9, .8]], lab: [[[-3.4, 4.95], T("schnell", "fast")], [[-4.0, 8.2], T("langsam", "slow")]]},
    feed: {cam: [-27, 27], shore: -2, ar: [[.6, 5.2, 1.9]], lab: [[[1.5, 6.0], T("Strömung", "Current")]], flip: false, side: -1, lx: 1, out: .75, hu: (t, f) => f ? 0 : .35 + .3 * Math.sin(t * 5.2), lead: 2.6, step: [0, .8, 1.5]},
    high: {cam: [-18, 20], flip: true, side: 0, out: .18, hu: () => 0, lead: 2.4, step: [0, .8, 1.6], rock: [-2.55, 5.75, .50], ar: [[-4.3, 3.95, 1.9]], lab: [[[-3.3, 3.3], T("schnell", "fast")], [[-2.6, 7.9], T("ruhige Tasche", "calm pocket")]]},
    skate: {cam: [22, 22], inn: "tl", ar: [[1.1, 1.1, 1.9]], lab: [[[2.0, .45], T("Strömung", "Current")]], flip: false, side: 0, lx: 1, out: .45, hu: () => 0, lead: 2.4, step: [0, .8, 1.5]},
    ind: {cam: [-14, 28], flip: true, side: 1, out: .25, hu: () => .1, lead: 1.5, step: [0, 1, 2.05, 4], t0: 2.05, ar: [[-4.5, 4.3, 1.9], [-4.5, 7.5, .9]], lab: [[[-3.5, 3.65], T("schnell", "fast")], [[-4.05, 6.85], T("langsam", "slow")]]},
    roll: {cam: [-16, 28], flip: true, side: -1, out: .30, hu: (t, f) => f ? 0 : .2, lead: 1.5, step: [0, 1.4, 2.4, 3.1]},
    rise: {cam: [-10, 26], ar: [[-2.5, 3.7, 1.5]], lab: [[[-1.8, 3.1], T("Strömung", "Current")]], flip: false, side: -1, out: .35, hu: () => 0, lead: 1.5, step: [0, 1.6, 3.4, 5.9]}
  };
  const JIG = ["ind", "roll", "rise"], K1 = 29;
  function simT(x) {
    const k = x.k, q = SI[k], nym = JIG.includes(k), good = () => SIM.get(k, 0), sim = f => SIM.get(k, f ? 1 : 0), G0 = SIM.S[k](false), P = G0.P, TB = G0.T, bite = f => !f || k === "up";
    /* Nymphe unter dem Indikator: Am Grund fließt es langsamer; je schneller der Indikator gezogen wird, desto weiter hängt sie zurück und desto höher steigt sie */
    const nymph = f => once(k + "n" + f, () => { const S = sim(f), out = []; let o = k === "ind" && !f ? .1 : -.05; const len = 1.05, dep = .88; for (let i = 0; i < S.n; i++) { const t = i / 30, a = S.fly(t), b = S.fly(Math.max(0, t - .2)), v = t > .95 ? clamp((a[0] - b[0]) / .2, -.5, 1.6) : S.u(a[1]), ub = .62 * S.u(a[1]), hop = k === "ind" && !f && t > 1.5 && t < 2.1; const want = clamp(-(v - ub) * (k === "rise" ? 3 : f ? 2.6 : 1.1), -.92, .92); if (hop) o = mix(o, .55, .12); else o += (want - o) / 30 / (t < 3.2 ? 1.9 : 1.1); const sink = ease((t - .75) / 2.1); out.push([a[0] + o, a[1], -Math.min(dep, Math.sqrt(len * len - Math.min(.96, o * o))) * sink * (k === "rise" ? 1 - .45 * ramp(t, 3.6, 7) : 1)]); } return t => { const p = clamp(t * 30, 0, S.n - 1.001), i = Math.floor(p); return mix3(out[i], out[i + 1], p - i); }; });
    const hold = f => once(k + "h" + f, () => { const a = sim(f).fly(TB); return nym ? nymph(f)(TB) : a; });
    /* Fisch hängt: kleine Bewegungen am Platz */
    const F = (t, f) => { const S = sim(f); if (!bite(f) || t <= TB || f) return S.fly(Math.min(t, P)); const a = hold(f), g = t - TB, w = Math.exp(-g * .5); return [a[0] + .14 * Math.sin(g * 6.5) * w, a[1] - .10 * Math.sin(g * 4.3) * w, (nym ? a[2] * .8 : -.12) * ease(g / .4)]; };
    const rod = (t, f) => { const S = sim(f), r = Object.assign({}, S.rod(Math.min(t, f ? P : TB))), st = ramp(t, TB + q.out, TB + q.out + .45) * (1 - ramp(t, P - .9, P - .1)); let b = 0;
      if (bite(f)) { if (k === "feed") { r.az = mix(r.az, 40 * RAD, st); r.el = mix(r.el, 12 * RAD, st); } else if (nym && k !== "rise") { r.az = mix(r.az, r.az - .55, st); r.el = mix(r.el, 34 * RAD, st); } else r.el = mix(r.el, (k === "skate" || k === "rise" ? 46 : 56) * RAD, st); b = f ? 0 : st * .62; }
      return arm(r, clamp(q.hu(t, f), 0, 1), {bend: b, pull: F(t, f), slack: k === "up" && !f ? .3 + ramp(t, 1, TB) * 1.6 : k === "feed" || k === "roll" ? 1.8 - (f ? 0 : ramp(t, 1, TB) * 1.3) : .5}); };
    const line = (t, f) => { const S = sim(f), land = 1 - ease(t / .75); let p;
      if (f && k !== "up" || t <= TB) p = S.line(t); else { const tip = rod(t, f).tip, B = S.line(TB - .04), a = B[0], e = f ? 0 : ramp(t, TB + q.out * .6, TB + q.out + .3), Fx = F(t, f); p = B.map((c, i) => { const v = i / K1, w = (1 - v) ** 2; let z = [c[0] + (tip[0] - a[0]) * w, c[1] + (tip[1] - a[1]) * w, Math.max(0, c[2] + (tip[2] - a[2]) * w * w)]; return mix3(z, mix3(tip, Fx, v), e); }); }
      return p.slice(1).map((c, i) => { const v = (i + 1) / K1; return land > 0 ? [c[0], c[1], c[2] + land * 1.5 * Math.sqrt(v) * (1.25 - .35 * v)] : c; }); };
    const cast = f => once(k + "c" + f, () => {
      const S = sim(f), c = {id: "df-" + k + (f ? "x" : ""), s: 1, dur: P, e: 1, a: 1e9, f: 0, tr: 1e9, deep: false, target: good().fly(TB).slice(0, 2), rod: t => rod(t, f), line: t => line(t, f), cam: {nah: q.cam, oben: [0, 84]}, inn: q.inn || "br", lead: t => { const L = line(t, f); let n = 0; const r = rod(t, f).tip; for (let i = 0; i < L.length; i++) { const a = i ? L[i - 1] : r; n += Math.hypot(L[i][0] - a[0], L[i][1] - a[1], L[i][2] - a[2]); } return clamp(q.lead / Math.max(n, .5), .1, .8); }};
      const pts = []; for (const g of [good(), S]) for (let t = .8; t < TB; t += .4) { const l = g.line(t); [0, 10, 18, 29].forEach(i => pts.push(l[i])); } if (f && k !== "up") { const l = S.fly(Math.min(P - 1, TB + .8)); pts.push(l); } pts.push([c.target[0] + (k === "feed" ? .8 : .4), c.target[1] + (k === "mend" || k === "ind" ? 1.4 : .5), 0]); fits(c, pts);
      const ys = pts.map(p => p[1]), dash = []; for (let t = 1; t < TB - .2; t += .55) { const a = good().fly(t), b = good().fly(Math.min(TB, t + .55)); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > .12) dash.push([a[0], a[1], b[0], b[1], "#ffb24a"]); }
      const o = zug[k]; c.src = {shore: q.shore || -1.5, str: q.ar ? false : undefined, zug: o, dash: k === "ind" ? null : dash, fk: nym ? 2 : 1.25, rise: bite(f) && !nym ? [TB, ...c.target] : null}; if (q.rock) c.rock = q.rock;
      /* Beschriftung: schnelles und langsames Wasser, dazu ob die Fliege frei treibt oder gezogen wird */
      c.lab = (q.lab || []).map(([p, txt]) => ({t: [0, P], p: p.concat(.02), txt, c: "c3-t", o: [0, 0]})); const win = (ok, txt, cls) => { let a = null; for (let t = .9; t <= (f ? P - .4 : TB - .1); t += .1) { const y = ok(t); if (y && a == null) a = t; if (a != null && (!y || t + .1 > (f ? P - .4 : TB - .1))) { if (t - a > .5) c.lab.push({t: [a, t], i: 5, txt, c: cls, o: [-24, 20]}); a = null; } } };
      if (k === "skate") c.lab.push({t: [1.5, TB - .1], i: 5, txt: T("gleitet", "skating"), c: "c3-y", o: [44, 2]}); else if (k === "rise") c.lab.push({t: [3.6, TB], i: 5, txt: T("Nymphe steigt", "nymph rises"), c: "c3-y", o: [6, 24]}); else { if (f) win(t => S.dragAt(t) > .16, T("Zug!", "Drag!"), "c3-r"); else c.lab.push({t: [k === "ind" ? 2.4 : 1.6, TB - .1], i: 5, txt: T("treibt frei", "drifts free"), c: "c3-g", o: q.lx ? [22, 22] : [-50, 2]}); }
      if (f && k === "up") c.lab.push({t: [3.2, P - .6], i: 2.2, txt: T("lose Schnur", "slack line"), c: "c3-r", o: [0, 20]});
      c.prop = props({ar: q.ar, u: S.u, F: t => F(Math.max(0, t), f), t0: q.t0 && !f ? q.t0 : .85, drag: t => f && t < P - .3 || k === "skate" && t < TB ? S.dragAt(t) : 0, y: [1.2, Math.max(...ys) + 2.4], N: nym ? t => t > TB && !f ? null : nymph(f)(t) : null, end: f ? P : TB + .2}); return c;
    });
    /* ---------- Schnitt durch den Fluss ---------- */
    const DE = nym ? .95 : .74, AIR = k === "high" || k === "skate" ? .50 : .34, sp = nym ? null : UWK.at(x.fly);
    const opts = f => { const u = $("#dfU"), asp = u.clientWidth / Math.max(1, u.clientHeight) || 1.5, big = asp < 1.4 ? .92 : 1, H = AIR + DE * 1.10 + .03, fw = (nym ? .20 : k === "bwo" ? .15 : .17) * H * big;
      return {D: DE, air: AIR, fresh: 1, flow: .3, rough: k === "high" ? .030 : .012, murk: .20, weed: k === "high" ? 0 : 16, seed: 31 + x.k.length, stones: k === "high" ? [[-.92, -.42, .30], [.42, -1.1, .22], [.92, -.8, .16], [-.1, -1.7, .24]] : [[-.86, -.95, .15], [-.02, -1.3, .20], [.93, -.7, .13], [-.40, -1.9, .22]],
        sprites: [{id: x.fly, src: cut(x.fly), w: fw, on: false}].concat([0, 1, 2, 3, 4, 5, 6, 7].map(i => ({id: "b" + i, src: FOAM, w: [.17, .12, .14, .10, .15, .09, .13, .11][i], order: 7, on: false})), nym ? [{id: "ind", src: IND, w: .075 * H * big, order: 8, on: false}] : []), fish: [{sp: "trout", L: .42 * H * big, x: 9, y: -.6, z: -.4}]}; };
    function frame(v, t, dt, tau, f) {
      const S = sim(f), G = good(), W = v.W / 2, De = v.D, A = v.o.air, w = v.wave, s = v.spr[x.fly], fi = v.fish[0]; if (!s || !fi) return; for (const i in v.spr) v.spr[i].on = false;
      /* Fluss → Bild: vom Aufsetzen bis zum Biss */
      const g0 = q.t0 ? q.t0 : .75, xa = Math.min(G.fly(.75)[0], G.fly(g0)[0]), fT = G.fly(TB), xb = fT[0], xl = k === "rise" ? -.62 : -.80, xr = k === "rise" ? -.30 : .16, kk = W * (xr - xl) / Math.max(.5, xb - xa), X = r => W * xl + (r - xa) * kk, xm = W * xr + (nym ? (nymph(0)(TB)[0] - xb) * .92 : 0), F0 = G.fly(g0), V = S.u(F0[1]) * kk; v.o.flow = clamp(V, .06, .9);
      const al = ease(tau / .25) * (1 - ease((tau - P + .6) / .45)), fall = ease(tau / .75), take = bite(f), got = take && tau > TB, spit = f && k === "up" ? ease((tau - TB - .9) / .15) : 0, p = S.fly(Math.min(tau, take && !f ? TB : P)), d = f || k === "skate" ? S.dragAt(tau) : 0;
      /* Schaum: fünf Blasen starten neben der Fliege, drei treiben irgendwo */
      const S0 = X(S.fly(q.t0 && !f ? q.t0 : .85)[0]); for (let i = 0; i < 8; i++) { const b = v.spr["b" + i], t0 = q.t0 && !f ? q.t0 : .85; b.on = true; b.x = i < 5 ? S0 + V * (tau - t0) + [-.17, .17, -.32, .33, .03][i] : wrap(i * 1.37 + v.o.flow * t, -W * 1.2, W * 1.2); b.y = w(b.x) + .30 * b.w * .5 - .004; b.z = i < 5 ? [-.05, -.03, -.06, -.04, -.08][i] : -.20; b.a = i < 5 ? al * ease((tau - .7) / .3) * .95 : .55; }
      s.on = true; s.flip = q.flip; const H = [xm + fi.L * (nym ? .62 : .46), nym ? -De + .09 + fi.L * .1 : -De * .66, -.34]; let e;
      if (!nym) {
        const wl = (sp[2] - .5) * s.w * s.ar; s.x = X(p[0]); s.y = (tau < .75 ? mix(A * .85, w(s.x), fall) : w(s.x)) + wl; s.z = -.16; const hopY = k === "skate" && tau > 1.4 && tau < TB ? Math.max(0, Math.sin((tau - 1.4) * 2 * PI / 1.15)) ** 3 : 0; s.y += hopY * .035; s.rot = .04 * Math.sin(t * 2.1) + (d > .15 ? .07 * (q.flip ? -1 : 1) : 0); s.a = al * (got ? 1 - ease((tau - TB) / .07) + spit : 1);
        if (spit) s.x = X(G.fly(TB)[0]) + .10 + .05 * (tau - TB);
        if (d > .15 && s.a > .5 && tau > (fi.wt || 0) + .30) { v.ring(s.x - .03, .007 + .008 * clamp(d, 0, .8)); fi.wt = tau; } if (tau < (fi.wt || 0)) fi.wt = 0;
        hunt(fi, H, take ? [X(xb), -.02, -.16] : [X(xb) - .02, -De * .36, -.2], tau, TB, dt, {lead: k === "skate" ? .7 : 1.35, back: spit ? 1.4 : take ? 5 : 1.1}); if (got && !(fi.l0 > TB)) v.ring(X(xb), k === "skate" ? .030 : .016); fi.l0 = tau;
        if (got && !f) { const g = tau - TB, kick = Math.exp(-g * .55); fi.x += Math.sin(g * 11) * .016 * kick; fi.yaw += Math.sin(g * 9) * .28 * kick * ease(g / .3); fi.hz = 3; fi.amp = 1.2 * kick + .5; }
        e = got && !spit ? mouth(fi) : anchor(s, sp); const tight = got && !f ? ramp(tau, TB + q.out, TB + q.out + .3) : f && k === "feed" ? ramp(tau, 1.6, 2.4) : 0;
        if (q.side) surface(v, e, q.side, tight, al, tau < .75 ? 1 - fall : 0, f && k !== "up" ? 1 : 0, got ? ramp(tau, TB + q.out + .1, TB + q.out + .6) : 0, w); else { /* Vorfach geht hinauf zur Rutenspitze */
          const dn = f && k === "high", dir = k === "skate" ? -1 : 1, R = dn ? [e[0] + .75, .05, -.05] : [clamp(e[0] + dir * (k === "skate" ? .50 : .30), -W * .92, W * .92), A * (.70 + .22 * hopY + .16 * tight), -.05];
          if (dn) surface(v, e, 1, 0, al, tau < .75 ? 1 - fall : 0, 1, 0, w); else { v.line(0, [e, [mix(e[0], R[0], .30), Math.max(e[1], w(e[0])) + (tight ? .3 : .10) * (R[1] - e[1]) * (1 - tight) + tight * .3 * (R[1] - e[1]), -.1], [mix(e[0], R[0], .68), mix(e[1], R[1], .62), -.08], R], 1.6, "#eef3df", al); v.line(1, null); v.line(2, [[R[0] + dir * .50, A * 1.15, -.05], [R[0] + dir * .24, mix(R[1], A * 1.12, .55), -.05], R], 3.4, "#23211f", al); }
          if (dn) v.line(2, null); }
      } else {
        const N = nymph(f)(Math.min(tau, f ? P : TB)), I = v.spr.ind, dip = got ? .05 * Math.exp(-(((tau - TB - .12) / .16) ** 2)) + .02 : 0, up = got ? ramp(tau, TB + q.out + .05, TB + q.out + .5) : 0, ix = X(p[0]); s.z = -.16; s.x = ix + (N[0] - p[0]) * .92; s.y = tau < .75 ? mix(A * .8, -.03, fall) : N[2] / .88 * (De - .075); s.rot = .06 * Math.sin(t * 2.3) + .14 * (1 - ease((tau - 2) / 1.5)); s.flip = s.x < ix; s.a = al * (got ? 1 - ease((tau - TB) / .07) : 1);
        I.on = true; I.a = al; I.x = ix + up * .10 * q.side; I.y = (tau < .75 ? mix(A * .9, w(ix), fall) : w(I.x) + p[2] * 1.3) + .012 - dip + up * .16; I.z = -.14; I.rot = -.25 * (dip * 14);
        const meet = [xm, Math.max(-De + .075, nymph(0)(TB)[2] / .88 * (De - .075)), -.16]; hunt(fi, k === "rise" ? [xm + fi.L * .55, -De * .82, -.34] : H, meet, f ? 0 : tau, f ? 99 : TB, dt, {lead: k === "rise" ? 1.2 : .9, back: 5}); if (got) { const g = tau - TB, kick = Math.exp(-g * .55); fi.x += Math.sin(g * 11) * .016 * kick; fi.yaw += Math.sin(g * 9) * .28 * kick * ease(g / .3); fi.hz = 3; fi.amp = 1.2 * kick + .5; } fi.l0 = tau;
        e = got ? mouth(fi) : anchor(s, UWK.at(x.fly)); const J = [I.x, I.y - .01, -.13], slack = k === "rise" ? .02 : tau < 3 ? .05 : .02; v.line(0, [e, [mix(e[0], J[0], .5) + slack * (s.flip ? 1 : -1) * (1 - up), mix(e[1], J[1], .5) - slack * (1 - up), -.14], J], 1.5, "#eef3df", al);
        /* Schnur vom Indikator zum Rand: Mend und Rollwurf laufen als Bogen über das Wasser */
        const m = f ? null : S.mends.find(m => tau > m.a && tau < m.b + .1), qv = m ? (tau - m.a) / (m.b + .1 - m.a) : 0, X1 = q.side * (W + .08), L = []; for (let i = 0; i <= 30; i++) { const v0 = i / 30, bx = mix(J[0], X1, v0), arc = m ? (m.roll ? .17 * Math.exp(-((((1 - v0) - qv * 1.05) / .13) ** 2)) * (1 - qv * .3) : .30 * Math.sin(PI * qv) * Math.sin(PI * clamp(v0 * .9 + .12, 0, 1))) : 0, tl = k === "rise" ? ramp(tau, 2.8, 3.8) : f ? ramp(tau, 2, 3.4) : 0, wig = (1 - tl) * (1 - up) * .010 * Math.sin(v0 * 17 + 1); L.push([bx - (m && m.roll ? q.side * arc * .75 : 0), mix((tau < .75 ? mix(A * .9, .006 + w(bx), fall) : .006 + w(bx)) + arc + wig * (m ? .3 : 1), mix(J[1], A * .9, v0), up), -.08]); } v.line(1, L, 2.5, "#d7e04a", al); v.line(2, null);
      }
    }
    const seg = f => { const l = [[0, .8, "c", T("Wurf", "Cast")]], B = (a, b, c, t) => l.push([a, b, c, t]);
      if (f) { B(.85, 1.7, "p", k === "up" ? T("Schnur kommt", "Line comes") : ""); if (k !== "up") B(1.75, P - .1, "b", T("Fliege wird gezogen", "The fly is dragged")); else { B(1.75, TB - .02, "p", T("Bogen wächst", "Loop grows")); B(TB, TB + .16, "b", T("Biss", "Take")); B(TB + .3, P - .1, "p", T("ins Leere", "into slack")); } return l; }
      const W1 = {up: T("Einholen und Rute heben", "Strip in, raise the rod"), feed: T("Schnur nachschütteln", "Shake out line"), high: T("Folgen, Schnur in der Luft", "Follow, line in the air"), skate: T("Zupfen und gleiten", "Twitch and skate")}[k];
      if (W1) B(.9, TB - .02, "d", W1); else if (k === "rise") { B(.85, 1.6, "d", ""); B(1.65, 3.35, "m", T("Stopp", "Stop")); B(3.4, TB - .02, "z", T("Steigen", "Rise")); } else { let a = .85; good().mends.forEach((m, i) => { if (m.a > a + .1) B(a, m.a - .03, "d", i === 1 ? T("Drift", "Drift") : ""); B(m.a, m.b, "m", i ? "" : m.roll ? T("Rollwurf", "Roll") : T("Mend", "Mend")); a = m.b + .03; }); B(a, TB - .02, "d", ""); }
      B(TB, TB + .16, "b", T("Biss", "Take")); B(TB + q.out, TB + q.out + .8, "s", T("Anhieb", "Set")); return l; };
    const at = f => f ? [0, .85, k === "up" ? 2.6 : 2.4, k === "up" ? TB - .1 : 4.4, k === "up" ? TB + .3 : 6.2] : k === "mend" || k === "ind" ? [0, q.step[1], q.step[2], q.step[3], TB - .1] : [0, q.step[1], q.step[2], k === "roll" ? 3.0 : k === "rise" ? 5.9 : TB - .4, k === "roll" ? TB - .1 : TB + q.out - .05];
    return {x, P, T: TB, cast, opts, frame, seg, at};
  }
  const zug = {up: [4, 3.2, .42, .42], mend: [5.6, 1.35, .40, .85], feed: [2.4, 2.6, .55, .16], high: [3.95, .72, .30, 1.15], skate: [5, 3, .42, .26], ind: [4.3, 1.25, .46, .62], roll: [4.6, 3.4, .72, .10], rise: [4.6, 3, .50, .16]};
  /* Bilder für die Bühne: Indikator und Schaumblasen */
  const cv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c.toDataURL(); };
  const IND = cv(128, 128, g => { const a = g.createRadialGradient(46, 40, 6, 64, 64, 62); a.addColorStop(0, "#ffd9a8"); a.addColorStop(.35, "#ff7a1f"); a.addColorStop(1, "#b8410a"); g.fillStyle = a; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.save(); g.clip(); const b = g.createLinearGradient(0, 70, 0, 128); b.addColorStop(0, "#fbfbf6"); b.addColorStop(1, "#b9beb6"); g.fillStyle = b; g.fillRect(0, 74, 128, 54); g.restore(); });
  const FOAM = cv(160, 48, g => { /* Blasen liegen halb auf dem Wasser */ [[40, 17], [72, 26], [104, 20], [128, 12], [20, 10], [88, 13]].forEach(([x, r]) => { const y = 47, a = g.createRadialGradient(x - r * .35, y - r * .65, 1, x, y, r); a.addColorStop(0, "rgba(255,255,255,1)"); a.addColorStop(.55, "rgba(236,247,246,.78)"); a.addColorStop(.9, "rgba(176,208,212,.92)"); a.addColorStop(1, "rgba(120,160,168,.9)"); g.fillStyle = a; g.beginPath(); g.arc(x, y, r, PI, 0); g.fill(); }); });
  /* Öhr der Fliege im Bild */
  const anchor = (s, a) => { const dx = (a[0] - .5) * s.w * (s.flip ? -1 : 1), dy = (.5 - a[1]) * s.w * s.ar, c = Math.cos(s.rot), n = Math.sin(s.rot) * (s.flip ? 1 : 1); return [s.x + dx * c - dy * n, s.y + dx * n + dy * c, s.z]; };
  /* Vorfach und Schnur liegen auf dem Wasser und laufen zum Rand; air = noch im Fallen, pull = gerade gezogen, up = Rute hebt sie ab */
  function surface(v, e, d, tight, al, air, pull, up, w) {
    const W = v.W / 2, A = v.o.air, X = d * (W + .08), Y = (x, u) => mix(.004 + w(x), A * .85, air * (.5 + .5 * u)), lift = Math.max(tight * .0, up), j = clamp(e[0] + d * .42, -W * .96, W * .96), a = (1 - tight) * (pull ? .15 : 1);
    const p = u => { const x = mix(e[0], X, u); return [x, mix(Y(x, u) + a * .006 * Math.sin(u * 23), mix(Math.max(e[1], 0), A * .9, u), lift), -.09]; }, k = Math.abs((j - e[0]) / (X - e[0])) || .3;
    v.line(0, [e, p(k * .35), p(k * .7), p(k)], 1.5, "#eef3df", al); v.line(1, [k, mix(k, 1, .25), mix(k, 1, .5), mix(k, 1, .75), 1].map(p), 2.6, "#d7e04a", al); v.line(2, null);
  }

  /* ========== Euronymphe: straffes Vorfach, Wege vorgegeben ==========
     s(t) = Weg der Nymphe in der Bahn (m, + stromab), pos(s) = Ort auf dem Fluss, off(t) = Rutenspitze vor (+) oder hinter (-) der Nymphe, el(t) = Höhe der Rute in Grad,
     bow(t) = so weit eilt das Vorfach an der Oberfläche der Nymphe voraus, flat(t) = Sighter liegt auf dem Wasser, z(t) = Tiefe */
  const Y0 = 3.3, REACH = 3.42, seam = s => [s, Y0], run = (l, t) => { let p = l[0]; for (const q of l) { if (t < q[0]) { const u = (t - p[0]) / (q[0] - p[0]); return mix(p[1], q[1], clamp(u, 0, 1)); } p = q; } return p[1]; }, sm = (l, t) => (run(l, t - .22) + run(l, t - .11) + run(l, t) + run(l, t + .11) + run(l, t + .22)) / 5;
  const sink = (t, d) => -d * ease((t - .75) / 1.5);
  const EU = {
    lead: f => ({P: 10, T: 6.8, pos: s => [s, Y0 + (f ? 1.1 - 1.3 * ease((s + 3) / 3.2) : 0)], s: t => sm([[.75, -4.1], [6.8, f ? .2 : -.55]], t), off: t => sm([[.75, 1.9], [5.6, f ? 1.35 : .95]], t), el: t => sm([[.7, 12], [1.6, 22], [6, 15]], t), bow: () => 0, flat: () => 0, z: t => sink(t, .66) + (f ? .34 * ramp(t, 2.8, 6) : 0), step: [0, .85, 2.3], fs: [0, .9, 2.4, 4.2, 6]}),
    turn: f => ({P: f ? 11.6 : 13, T: 9.3, pos: s => [s, Y0 - (f ? .75 * ramp(s, .1, 2.6) : 0)], s: t => sm(f ? [[.75, -3.1], [3.3, -1.3], [9.3, 3.3], [12, 4.4]] : [[.75, -3.1], [3.3, -1.3], [4.9, -.35], [9.3, 2.35]], t), off: t => sm(f ? [[.75, 1.6], [3.3, .85], [6, .75], [9.3, .25]] : [[.75, 1.6], [3.3, .85], [4.1, .10], [4.9, -.55], [6, -.95], [9.3, -1.15]], t), el: t => sm(f ? [[.7, 13], [1.6, 20], [6, 18], [11, 14]] : [[.7, 13], [1.6, 20], [3.3, 19], [4.4, 25], [5.2, 23], [9.3, 5]], t), bow: t => f ? 0 : .42 * ramp(t, 3.7, 5.1), flat: () => 0, z: t => sink(t, .66) + (f ? .44 * ramp(t, 4.6, 8.4) : 0), step: [0, 3.2, 3.9, 5.1], fs: [0, 3.2, 4.4, 6, 8]}),
    arc: () => ({P: 11.8, T: 8.6, r: 3.75, pos: s => { const a = s / 3.75; return [3.75 * Math.sin(a), 3.75 * Math.cos(a)]; }, s: t => sm([[.75, -3.35], [8.6, 2.95]], t), off: t => sm([[.75, 1.35], [4.9, .1], [8.6, -.85]], t), el: t => sm([[.7, 13], [1.6, 21], [4.9, 22], [8.6, 12]], t), bow: t => .30 * ramp(t, 4.9, 7), flat: () => 0, z: t => sink(t, .66) + .16 * ramp(t, 6.4, 8.6), step: [0, .85, 4.3, 5.5]}),
    float: () => ({P: 10.4, T: 7.2, pos: seam, s: t => sm([[.75, -4.6], [7.2, -.4]], t), off: t => sm([[.75, 2.35], [3.4, 2.0], [4.4, 1.0], [7.2, .85]], t), el: t => sm([[.7, 6], [3.2, 5], [4.3, 19], [7.2, 15]], t), bow: t => .12 * (1 - ramp(t, 3.4, 4.2)), flat: t => 1 - ramp(t, 3.35, 4.25), z: t => sink(t, mix(.50, .66, ramp(t, 4, 5))), step: [0, .85, 3.4, 4.4]})
  };
  function euT(x) {
    const k = x.k, cfg = f => once(k + "e" + f, () => EU[k](!!f)), cam = {lead: [-20, 13], turn: [-8, 13], arc: [-10, 22], float: [-20, 14]}[k], arc = k === "arc", HAND = [.24, .50, 1.26], LEN = 3.05;
    /* Tangente der Bahn: im Halbkreis dreht sie mit */
    const tan = s => arc ? [Math.cos(s / 3.75), -Math.sin(s / 3.75)] : [1, 0], bite = f => !f;
    const nym = (t, f) => { const c = cfg(f), s = c.s(Math.min(t, bite(f) ? c.T : c.P)), p = c.pos(s), g = t - c.T, h = bite(f) && g > 0 ? Math.exp(-g * .5) * ease(g / .2) : 0; return [p[0] + .10 * Math.sin(g * 6.3) * h, p[1] - .07 * Math.sin(g * 4.1) * h, c.z(Math.min(t, bite(f) ? c.T : c.P)) + (h ? .12 * ease(g / .8) : 0)]; };
    const rodAt = (t, f) => { const c = cfg(f), u = Math.min(t, bite(f) ? c.T : c.P), s = c.s(u), o = c.off(u), az = arc ? (s + o) / 3.75 : Math.asin(clamp((s + o) / REACH, -.93, .93)), st = bite(f) ? ramp(t, c.T + .14, c.T + .5) * (1 - ramp(t, c.P - .9, c.P - .1)) : 0; return {az: az + st * (k === "lead" || k === "float" ? .22 : -.08), el: mix(c.el(u), 50, st) * RAD, len: LEN, hand: HAND, st}; };
    const rod = (t, f) => { const r = rodAt(t, f), c = cfg(f), st = k === "lead" || k === "float" ? cyc(t, 1.2, 1.3) * (t < c.T - 1 ? .55 : 0) : 0; return arm(r, st, {bend: r.st * .55, pull: nym(t, f), slack: .4 + ramp(t, 1, 5) * .7}); };
    /* Vorfach: Spitze, zwei Punkte, Eintritt ins Wasser, Bogen darunter, Nymphe */
    const pts = (t, f) => { const c = cfg(f), R = rod(t, f).tip, N = nym(t, f), s = c.s(Math.min(t, c.T)), tn = tan(s), got = bite(f) ? ramp(t, c.T + .12, c.T + .4) : 0, v = clamp(-N[2] / Math.max(.2, R[2] - N[2]), .02, .9), L = mix3(N, R, v), bw = c.bow(t) * (1 - got), fl = c.flat(t) * (1 - got), E0 = [L[0] + tn[0] * bw, L[1] + tn[1] * bw, 0], En = mix3(E0, [N[0] + .16, N[1] - .03, .012], fl), A = [N[0] + 1.35, N[1] - .22, .014], M = mix3(En, N, .5); M[0] += tn[0] * bw * .35; M[1] += tn[1] * bw * .35;
      const p1 = mix3(mix3(R, En, .34), mix3(R, A, .55), fl), p2 = mix3(mix3(R, En, .72), A, fl); p1[2] -= fl * .22 + .02; const land = 1 - ease(t / .75); return {R, N, E: En, l: [p1, p2, En, M, N].map((q, i) => land > 0 ? [q[0], q[1], q[2] + land * [.5, 1, 1.5, 1.8, 2][i]] : q), fl}; };
    const rig = [58, 90, 122], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const cast = f => once(k + "ec" + f, () => { const c = cfg(f), S = {id: "df-" + k + (f ? "x" : ""), s: 1, dur: c.P, e: 1, a: 1e9, f: 0, tr: 1e9, deep: true, target: nym(cfg(0).T, 0).slice(0, 2), rod: t => rod(t, f), cam: {nah: cam, oben: [0, 84]}, inn: "tl"};
      /* Lage des Sighters: endet knapp über dem Wasser, liegt er auf, reicht er bis zum Eintritt */
      S.line = t => { const q = pts(t, f), l = [q.R].concat(q.l), d = [0]; for (let i = 1; i < 6; i++) d.push(d[i - 1] + len(l[i], l[i - 1])); const b = d[3] - mix(.14, .02, q.fl), a = Math.max(.25, b - mix(.72, 1.05, q.fl)); rig[0] = Math.round(122 * a / d[5]); rig[1] = Math.max(rig[0] + 4, Math.round(122 * b / d[5])); return q.l; };
      const P0 = []; for (let t = .8; t < c.T; t += .4) { const q = pts(t, f); P0.push(q.R, q.N.slice(0, 2).concat(-.2)); } P0.push([S.target[0] + .3, S.target[1] + .3, 0]); fits(S, P0);
      const dash = [], g = cfg(0); for (let t = 1; t < g.T - .2; t += .5) { const a = nym(t, 0), b = nym(Math.min(g.T, t + .5), 0); dash.push([a[0], a[1], b[0], b[1], "#ffb24a"]); }
      S.src = {shore: -1.5, zug: ZE, rig, dash, fk: 1.1}; S.lab = [{t: [0, c.P], p: [arc ? 1.9 : k === "turn" ? 3.4 : -3.6, arc ? 4.15 : Y0 + .42, .02], txt: arc ? T("Bahn der Nymphe", "Path of the nymph") : T("Naht", "Seam"), c: "c3-t", o: [0, 0]}];
      const lab = (a, b, txt, cl) => S.lab.push({t: [a, b], txt, c: cl || "c3-y", o: [0, -20]}); if (k === "turn" && !f) { lab(1.2, 3.3, T("führen", "lead")); lab(3.35, 5, T("Stopp", "stop"), "c3-r"); lab(5.1, c.T, T("folgen, Rute senken", "follow, lower the rod"), "c3-g"); } else if (k === "turn") lab(3.6, c.P - .4, T("zieht weiter", "keeps pulling"), "c3-r"); else if (k === "lead") lab(f ? 2.4 : 1.8, c.T, f ? T("andere Naht", "different seam") : T("Spitze führt", "tip leads"), f ? "c3-r" : "c3-y"); else if (k === "float") { lab(1, 3.4, T("tief folgen", "follow low")); lab(3.5, c.T, T("abheben und führen", "lift and lead")); }
      const u = y => .30 + .42 * Math.exp(-(((y - Y0 - .4) / 1.9) ** 2)); S.prop = props({u, F: t => { const q = pts(Math.max(.8, t), f); return [q.E[0], q.E[1] + .28, 0]; }, t0: .85, drag: () => 0, y: [1.2, 6.4], end: 1.2}); return S; });
    const ZE = [Y0 + .4, 1.9, .30, .42];
    /* Schnitt: Winkel von Rute und Sighter wie oben, der Weg der Nymphe ist gestaucht */
    const DE = .74, AIR = .84, KA = .36, KW = .62;
    const opts = () => { const u = $("#dfU"), asp = u.clientWidth / Math.max(1, u.clientHeight) || 1.5, big = asp < 1.4 ? .92 : 1, H = AIR + DE * 1.10 + .03; return {D: DE, air: AIR, fresh: 1, flow: .30, rough: .014, murk: .20, weed: 10, seed: 47, stones: [[-.80, -.9, .16], [-.30, -1.4, .20], [.42, -1.1, .17], [.92, -.7, .13]], sprites: [{id: x.fly, src: cut(x.fly), w: .155 * H * big, on: false}].concat([5, 6, 7].map(i => ({id: "b" + i, src: FOAM, w: [.16, .12, .14][i - 5], order: 7, on: false}))), fish: [{sp: "trout", L: .31 * H * big, x: 9, y: -.6, z: -.4}]}; };
    function frame(v, t, dt, tau, f) {
      const c = cfg(f), g = cfg(0), W = v.W / 2, De = v.D, A = v.o.air, w = v.wave, s = v.spr[x.fly], fi = v.fish[0]; if (!s || !fi) return; for (const i in v.spr) v.spr[i].on = false;
      const s0 = g.s(.75), s1 = g.s(g.T), X = q => W * mix(-.74, k === "lead" || k === "float" ? .12 : .34, (q - s0) / (s1 - s0)), al = ease(tau / .25) * (1 - ease((tau - c.P + .6) / .45)), fall = ease(tau / .75), got = bite(f) && tau > c.T, u = Math.min(tau, bite(f) ? c.T : c.P), q = pts(tau, f), S = c.s(u), tn = tan(S), al2 = p => (p[0] - q.N[0]) * tn[0] + (p[1] - q.N[1]) * tn[1];
      const xn = X(S), yb = n => n / .66 * (De - .085); v.o.flow = .30; [5, 6, 7].forEach((i, j) => { const b = v.spr["b" + i]; b.on = true; b.x = wrap(j * .93 + v.o.flow * t, -W * 1.2, W * 1.2); b.y = w(b.x) + .15 * b.w - .004; b.z = -.08; b.a = .75; });
      s.on = true; s.flip = true; s.z = -.16; s.x = xn; s.y = tau < .75 ? mix(A * .75, -.03, fall) : yb(c.z(u)); const E1 = [clamp(xn + al2(q.E) * KW, -W * .97, W * .97), tau < .75 ? mix(A * .8, .0, fall) : w(xn), -.13], tilt = Math.atan2(E1[1] - s.y, E1[0] - s.x + .001); s.rot = -clamp((PI / 2 - Math.abs(tilt - PI / 2) > 0 ? .10 : 0), -.3, .3) + .05 * Math.sin(t * 2.4); s.a = al * (got ? 1 - ease((tau - c.T) / .07) : 1);
      const meet = [X(s1), yb(g.z(g.T)), -.16], home = [meet[0] + fi.L * .62, -De + .085 + fi.L * .1, -.34]; hunt(fi, home, meet, f ? 0 : tau, f ? 99 : c.T, dt, {lead: .9, back: 5, pit: -.05}); if (got) { const h = tau - c.T, kick = Math.exp(-h * .55); fi.x += Math.sin(h * 11) * .014 * kick; fi.yaw += Math.sin(h * 9) * .28 * kick * ease(h / .3); fi.hz = 3; fi.amp = 1.2 * kick + .5; }
      const e = got ? mouth(fi) : anchor(s, UWK.at(x.fly)), set = got ? ramp(tau, c.T + .12, c.T + .45) : 0, fl = q.fl, R = [clamp(xn + al2(q.R) * KA, -W * .95, W * .95), clamp(q.R[2] * KA, .10, A * .93) + set * .06, -.05], Aa = [clamp(xn + 1.35 * KW * .8, -W * .97, W * .97), .006 + w(xn + .4), -.12];
      if (got) { E1[0] = mix(E1[0], mix(e[0], R[0], -e[1] / (R[1] - e[1])), set); } const m1 = mix3(mix3(R, E1, .34), mix3(R, Aa, .5), fl), m2 = mix3(mix3(R, E1, .72), Aa, fl); m1[1] -= fl * .10;
      const pl = [R, m1, m2, E1], L = [0]; for (let i = 1; i < 4; i++) L.push(L[i - 1] + len(pl[i], pl[i - 1])); const at = d => { let i = 1; while (i < 3 && L[i] < d) i++; return mix3(pl[i - 1], pl[i], clamp((d - L[i - 1]) / Math.max(1e-4, L[i] - L[i - 1]), 0, 1)); }, zb = L[3] - mix(.05, .0, fl), za = Math.max(.10, zb - mix(.30, L[3] - L[2], fl)), zm = (za + zb) / 2;
      const ln = (i, a, b, n, wd, col) => v.line(i, Array.from({length: n}, (_, j) => at(mix(a, b, j / (n - 1)))), wd, col, al); if (tau < .72) { v.line(0, [R, mix3(R, e, .5), e], 1.5, "#eef3df", al); [1, 2, 3].forEach(i => v.line(i, null)); } else { ln(0, 0, za, 4, 1.6, "#e9efe2"); ln(1, za, zm, 3, 3.4, "#ff4f9a"); ln(2, zm, zb, 3, 3.4, "#d8f03a"); const M = mix3(E1, e, .5); M[0] += c.bow(u) * KW * .30 * (1 - set); v.line(3, [at(zb), E1, M, e], 1.5, "#eef3df", al); }
      v.line(4, [[R[0] + .16, A * 1.24, -.05], [R[0] + .10, mix(R[1], A * 1.22, .5), -.05], R], 3.6, "#23211f", 1);
    }
    const seg = f => { const c = cfg(f), l = [[0, .8, "c", T("Wurf", "Cast")]], B = (a, b, m, t) => l.push([a, b, m, t]), TB = c.T; if (f) { B(.85, 2.3, "p", T("Sinken", "Sink")); B(2.35, c.P - .1, "b", k === "turn" ? T("Spitze zieht voraus", "Tip pulls ahead") : T("quer gezogen", "pulled across")); return l; }
      if (k === "lead") { B(.85, 2.2, "p", T("Sinken", "Sink")); B(2.25, TB - .02, "d", T("Führen", "Lead")); } else if (k === "turn") { B(.85, 3.25, "d", T("Führen", "Lead")); B(3.3, 4.95, "m", T("Stopp", "Stop")); B(5, TB - .02, "z", T("Folgen", "Follow")); } else if (k === "arc") { B(.85, 4.4, "d", T("Sighter führt", "Sighter leads")); B(4.45, 5.3, "m", ""); B(5.35, TB - .02, "z", T("Sighter folgt", "Sighter follows")); } else { B(.85, 3.3, "p", T("Sighter liegt auf", "Sighter floats")); B(3.35, 4.3, "m", T("Heben", "Lift")); B(4.35, TB - .02, "d", T("Führen", "Lead")); }
      B(TB, TB + .16, "b", T("Biss", "Take")); B(TB + .2, TB + 1, "s", T("Anhieb", "Set")); return l; };
    const at = f => { const c = cfg(f); return f ? c.fs : c.step.concat(k === "lead" ? [c.T - .3, c.T + .1] : [c.T - .1]); };
    return {x, get P() { return cfg(0).P; }, PF: f => cfg(f).P, T: EU[k](false).T, cast, opts, frame, seg, at, dbg: {pts, cfg, rod}};
  }

  /* ========== Seite ========== */
  const PR = {}, ST = FZ.strip.map(s => { PR[s.x.k] = Object.assign({}, s, {at: () => s.at}); return Object.assign({g: "streamer"}, s.x); }); D.forEach(x => { PR[x.k] = SI[x.k] ? simT(x) : euT(x); });
  const ALL = D.concat(ST), len = f => { const p = PR[k]; return p.PF ? p.PF(f) : p.P; };
  window.FUEHREN = Object.assign(window.FUEHREN || {}, {drift: Object.assign(D, {G: GROUPS})});
  let k = "up", tab = "how", bad = false, K = null; const cur = () => ALL.find(x => x.k === k), mode = () => bad && cur().bad ? 1 : 0, was = {};
  /* kleine Zeichnungen: die Schnur von oben (Trockenfliege, Indikator) oder der Sighter von der Seite */
  const dot = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" class="f"/>`, ar = (x, y) => `<path class="a" d="M${x} ${y}h11m-4-3.500l4 3.500-4 3.500"/>`, SVG = b => `<svg viewBox="0 0 72 38" aria-hidden="true">${b}</svg>`;
  const ICON = {
    up: `${ar(4, 32)}<path d="M50 35L14 8"/>${dot(13, 8)}<path class="s" d="M40 34l-9-7"/>`, mend: `${ar(52, 21)}<path d="M36 36C8 27 10 14 36 6"/>${dot(37, 5)}`, feed: `${ar(4, 32)}<path d="M4 16c6-9 9-9 14 0s9 9 14 0 9-9 14 0 7 6 11 1"/>${dot(60, 16)}`, high: `<path class="w" d="M2 30h68"/><path class="r" d="M6 16L44 5"/><path d="M44 5c5 8 8 16 10 23"/>${dot(54, 28)}`, skate: `<path class="w" d="M2 30h68"/><path d="M8 5C20 12 30 20 40 25"/><path class="s" d="M40 26q5-8 9 0q4-7 8 0q3-5 6 0"/>${dot(40, 26)}`,
    ind: `<path class="w" d="M2 13h68"/>${dot(24, 12, 5)}<path d="M25 16L38 33"/><path class="s" d="M66 10C54-3 40 0 31 7"/><circle cx="39" cy="33" r="3"/>`, roll: `<path class="w" d="M2 24h68"/><path d="M4 22q6-17 12 0q6-14 12 0q6-10 11 0h10"/>${dot(55, 22, 5)}`, rise: `<path class="w" d="M2 10h68"/><path d="M4 9h22"/>${dot(29, 9, 5)}<path d="M33 12L55 19"/><path class="s" d="M34 34c10 0 18-5 21-12"/><circle cx="56" cy="19" r="3"/>`,
    lead: `<path class="w" d="M2 20h68"/><path class="p" d="M48 4L36 16"/><path d="M36 16L20 33"/>${dot(19, 33, 3.500)}${ar(48, 32)}`, turn: `<path class="w" d="M2 20h68"/><path class="p o" d="M27 4L15 16"/><path class="p" d="M43 4L56 17"/><path d="M56 17Q60 24 47 33"/>${dot(46, 33, 3.500)}<path class="s" d="M28 9q6 3 12 0"/>`, arc: `<path class="s" d="M8 30A28 28 0 0 1 64 30"/><path class="p" d="M36 34L36 14"/>${dot(36, 4, 3.500)}<path class="p o" d="M33 34L17 21M39 34L55 21"/>`, float: `<path class="w" d="M2 13h68"/><path class="p" d="M50 12H28"/><path d="M50 12L68 3M28 12L22 32"/>${dot(21, 33, 3.500)}`
  };
  const pick = x => x.g === "streamer" ? `<img loading="lazy" src="${cut(x.fly)}" alt="">` : SVG(ICON[x.k]);
  const TABS = [["how", T("So geht’s", "How to")], ["when", T("Wann", "When")], ["err", T("Fehler", "Mistakes")]], HD = [T("Wurf", "Cast"), T("Rute", "Rod"), T("Schnur", "Line"), T("Biss", "Take"), T("Anhieb", "Hook set")], HS = [T("Wurf", "Cast"), T("Rutenspitze", "Rod tip"), T("Schnurhand", "Line hand"), T("Biss", "Take"), T("Anhieb", "Hook set")];
  host.innerHTML = `<div><div class="page-head"><h2>Drift</h2><p>${T("So führst du die Fliege: oben Rute und Schnur, darunter die Fliege im selben Moment.", "How to work the fly: rod and line on top, the fly at the same moment below.")}</p></div>
    <div class="seg df-g" role="tablist" aria-label="${T("Fliege", "Fly")}">${GROUPS.map(g => `<button type="button" role="tab" data-dg="${g.k}">${E(g.t)}</button>`).join("")}</div><p class="hint df-l" id="dfLead"></p>
    <div class="tpick fz-p df-p" id="dfPick" role="tablist" aria-label="${T("Technik", "Technique")}"></div>
    <div class="uw-g"><div>${frames("df", T("Angler führt die Fliege", "Angler working the fly"))}
      <div class="seg df-x" id="dfBad" role="group" aria-label="${T("Vergleich", "Compare")}"></div><ol class="tst" id="dfSteps"></ol></div><div id="dfCard" aria-live="polite"></div></div>
    <div id="dfInfo"></div></div>`;
  const uB = $("#dfU"), ph = phaser(uB.querySelector(".uw-cap"), $("#dfSteps")), bB = $("#dfB");
  const hu = () => `<h3 class="sub">${T("Alle sechs im Vergleich", "All six compared")}</h3>${cmpTbl([T("Führung", "Retrieve"), T("Wurf", "Cast"), T("Schnurhand", "Line hand"), T("Biss", "Take"), T("Anhieb", "Hook set"), T("Stark bei", "Good for")], [
      [ST[0].t, T("quer oder 45° stromab", "across or 45° down"), T("Züge um 15 cm, gleichmäßig", "pulls around 15 cm (6 in), steady"), T("zwischen den Zügen", "between pulls"), T("Schnurhand", "line hand"), T("aktive Fische, Frühjahr und Herbst", "active fish, spring and fall")],
      [ST[1].t, T("quer oder 45° stromab", "across or 45° down"), T("2–3 Züge, dann warten", "2–3 pulls, then wait"), T("in der Pause", "during the pause"), T("Schnurhand", "line hand"), T("kaltes Wasser, Koppenmuster", "cold water, sculpin patterns")],
      [ST[2].t, T("quer oder schräg stromab, menden", "across or down and across, mend"), T("ziehen und zurückgeben", "pull and give back"), T("im Zurücktreiben", "while it drifts back"), T("Schnurhand", "line hand"), T("schnelle Strömung, Kanten, Taschen", "fast current, edges, pockets")],
      [ST[3].t, T("quer, dann stromauf menden", "across, then mend upstream"), T("nur halten", "just hold"), T("im Bogen oder am Ende", "during the swing or at its end"), T("Rute tief zur Seite", "rod low to the side"), T("lange Züge, viel Wasser absuchen", "long runs, covering water")],
      [ST[4].t, T("kurz stromauf", "short, upstream"), T("lose Schnur einholen", "take in slack"), T("im Fallen", "on the drop"), T("sofort anheben", "lift at once"), T("tiefe Taschen und Gumpen", "deep pockets and plunge pools")],
      [ST[5].t, T("schräg stromauf, menden", "up and across, mend"), T("lose Schnur einholen", "take in slack"), T("Stopp oder Ticken", "a stop or a tick"), T("bei jedem Stopp anheben", "lift at every stop"), T("träge Fische, langsame Pools", "sluggish fish, slow pools")]])}
    <h3 class="sub">${T("Das gilt immer", "This always applies")}</h3>${ul([T("Führung wechseln, bis eine fängt. Was gestern ging, kann heute falsch sein.", "Change the retrieve until one works. What worked yesterday can be wrong today."), T("In einem Wurf mischen: im Tiefen mit Seesaw langsam bleiben, im Flachen strippen.", "Mix them in one cast: stay slow with the seesaw in deep water, strip in the shallows."), T("Folgt ein Fisch, nimmt aber nicht: langsamer werden und länger pausieren.", "If a fish follows but won’t take: slow down and pause longer."), T("Tiefer kommst du mit beschwerter Fliege, Sinkspitze oder Sinkschnur. Mit Sinkschnur reicht ein kurzes Vorfach.", "A weighted fly, a sink tip or a sinking line gets you deeper. With a sinking line a short leader is enough."), T("Schwere Streamer langsamer werfen, mit weiter Schlaufe und kürzerem, stärkerem Vorfach.", "Cast heavy streamers more slowly, with a wide loop and a shorter, stronger leader."), T("Vor dem nächsten Wurf noch ein Stück weiterführen: Fische folgen oft quer über den Fluss.", "Keep working the fly a little longer before the next cast: fish often follow across the river.")])}
    <h3 class="sub">${T("Auf Huchen", "For huchen")}</h3>${ul([T("Streamer von 15 bis 25 cm, langsam und dicht am Grund, mit Pausen. Oft kommt der Biss genau dann, manchmal schon beim ersten Wurf.", "Streamers of 15 to 25 cm (6 to 10 in), slow and close to the bottom, with pauses. The take often comes right then, sometimes on the very first cast."), T("Sinkschnur oder Schusskopf mit wechselbarer Sinkspitze, dazu ein starkes Vorfach.", "A sinking line or a shooting head with changeable sink tips, plus a strong leader."), T("Hart mit der Schnurhand anschlagen, der Haken muss scharf und stabil sein.", "Set hard with the line hand; the hook has to be sharp and strong."), T("Gut sind Morgen und Abend, trübe Tage und die Zeit nach einem kleinen Anstieg. Gesucht wird an Kanten, Pool-Ausläufen, unterspülten Ufern und hinter Blöcken.", "Mornings and evenings, overcast days and the time after a small rise are good. Look along drop-offs, pool outlets, undercut banks and behind boulders.")])}
    ${flies(["huchennase", "huchenaesche", "huchenforelle", "huchenkanin", "huchenschwarzgelb", "circuspeanut"])}`;
  let gr0 = "";
  function card() {
    const x = cur(), g = x.g; host.querySelectorAll("[data-dg]").forEach(b => { const on = b.dataset.dg === g; b.setAttribute("aria-selected", on); b.classList.toggle("on", on); });
    if (gr0 !== g) { gr0 = g; const l = ALL.filter(y => y.g === g), p = $("#dfPick"); p.innerHTML = l.map(y => `<button type="button" role="tab" data-df="${y.k}">${pick(y)}<b>${E(y.t)}</b></button>`).join(""); p.className = "tpick fz-p df-p n" + l.length; $("#dfLead").textContent = GROUPS.find(y => y.k === g).lead;
      const I = $("#dfInfo"); I.innerHTML = g === "streamer" ? hu() : `<h3 class="sub">${T("Im Vergleich", "Compared")}</h3>${cmpTbl(...CMP[g])}<h3 class="sub">${T("Das gilt immer", "This always applies")}</h3>${ul(RULES[g])}`; foldSections(I, []); }
    host.querySelectorAll("[data-df]").forEach(b => b.setAttribute("aria-selected", b.dataset.df === k));
    $("#dfCard").innerHTML = `<article class="lc"><div class="lc-t"><h3>${E(x.t)}</h3><span>${E(x.s)}</span></div>
      <div class="seg lc-s" role="tablist">${TABS.map(([a, l]) => `<button type="button" role="tab" data-ft="${a}" aria-selected="${a === tab}" class="${a === tab ? "on" : ""}">${l}</button>`).join("")}</div>
      ${tab === "how" ? dl((g === "streamer" ? HS : HD).map((h, i) => [h, x.d[i]])) : tab === "when" ? `<p>${E(x.w)}</p>` : ul(x.x, " x")}
      ${x.vid ? `<p class="spy-vid"><span aria-hidden="true">▶</span> <a href="https://www.youtube.com/watch?v=${x.vid}" target="_blank" rel="noopener">${T("Video: So sieht Seesaw am Wasser aus (englisch)", "Video: the seesaw on the water")}</a></p>` : ""}
      <h4>${T("Passende Muster", "Matching patterns")}</h4>${flies(x.f)}</article>`;
    const B = $("#dfBad"); B.hidden = !x.bad; B.innerHTML = x.bad ? [[0, T("Richtig", "Right")], [1, x.bad.b]].map(([m, l]) => `<button type="button" data-bx="${m}" aria-pressed="${mode() === m}" class="${mode() === m ? "on" : ""}${m ? " no" : ""}">${E(l)}</button>`).join("") : "";
  }
  const texts = () => mode() ? cur().bad.ph : cur().ph;
  const phaseAt = t => { const p = PR[k]; if (p.phase) return p.phase(t); const a = p.at(mode()); let n = 0; a.forEach((s, i) => { if (t >= s) n = i; }); return n; };
  const tick = t => { ph(phaseAt(t), texts()); const b = bB.lastElementChild; if (b) b.style.left = (t / len(mode()) * 100).toFixed(2) + "%"; };
  const opts = () => PR[k].opts(mode()), frame = (v, t, dt, tau) => { for (let i = 0; i < 12; i++) if (v.lines[i] && k !== was.k) v.line(i, null); was.k = k; PR[k].frame(v, t, dt, tau, mode()); };
  function draw(fresh) {
    card(); if (!fresh) return; const m = mode(), p = PR[k]; steps($("#dfSteps"), texts()); beat(bB, p.seg(m), len(m));
    if (!K) { K = kit({host, a: $("#dfA"), P: () => len(mode()), cast: () => PR[k].cast(mode()), frame, tick}); K.S = stage(uB, Object.assign(opts(), {frame: (v, t, dt) => K.frame(v, t, dt), label: T("Schnitt durch den Fluss: Fliege, Schnur und Fisch", "Section through the river: fly, line and fish")})); uB._s = K.S; } else K.S.set(opts());
    K.start(RM.matches ? (m ? 4.6 : p.T - .4) : 0);
  }
  const set = (to, f) => { k = to; bad = !!f; was[cur().g] = to; draw(true); };
  jump($("#dfSteps"), () => PR[k].at(mode()), () => K);
  host.addEventListener("click", e => {
    let b = e.target.closest("[data-dg]"); if (b) { set(was[b.dataset.dg] || ALL.find(x => x.g === b.dataset.dg).k); return; }
    b = e.target.closest("[data-df]"); if (b) { set(b.dataset.df); return; }
    b = e.target.closest("[data-bx]"); if (b) { const m = +b.dataset.bx; if (m !== mode()) { set(k, m); host.querySelector(`[data-bx="${m}"]`).focus({preventScroll: true}); } return; }
    b = e.target.closest("[data-ft]"); if (b) { tab = b.dataset.ft; card(); host.querySelector(`[data-ft="${tab}"]`).focus({preventScroll: true}); }
  });
  /* Einstieg von anderen Seiten: Technik oder Gruppe, alte Adresse #strip = Streamer */
  window.openDrift = to => { const g = to === "streamer" ? "strip" : GROUPS.some(x => x.k === to) ? D.find(x => x.g === to).k : to; if (ALL.some(x => x.k === g)) set(g); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-drift]"); if (b) { openDrift(b.dataset.drift); showTab("drift"); } });
  addSrc("drift", SRC);
  (window.SX_LISTS = window.SX_LISTS || []).push({tab: "drift", skip: "#tab-drift .uw-g", items: () => ALL.map(x => ({t: x.t, sub: "Drift · " + GROUPS.find(g => g.k === x.g).t, text: [x.s, ...x.d, x.w, ...x.x].join(" "), show: () => { set(x.k); return $("#dfPick"); }})).concat({t: T("Streamer führen", "Working a streamer"), sub: "Drift", text: ST.map(x => x.t).join(", "), show: () => { openDrift("streamer"); return $("#dfPick"); }})});
  if (window.DRIFT_TO) { k = window.DRIFT_TO === "streamer" ? "strip" : window.DRIFT_TO; }
  host._df = {PR, SI, SIM}; draw(true);
})();
