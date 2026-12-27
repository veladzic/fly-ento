"use strict";
/* Bindeanleitung am Bindestock: Hier wächst die echte Fliege des Musters (fly-model.js) Handgriff für Handgriff.
   Alles, was schon gebunden ist, steht fest. Was mit dem Handgriff dazukommt, entsteht so wie beim Binden: Gewickeltes wächst Windung für Windung von hinten nach vorn,
   Büschel kommen von oben, werden mit Fadenwindungen gefasst und stellen sich auf, Umgelegtes klappt über den Rücken. Was eingebunden ist, aber noch wartet (Rippung, Hechel, Flügelscheide), hängt sichtbar am Haken.
   Gezeichnet wird mit der Bühne der Bindetechniken (tie3d.js): stage() liefert eine Szene für TIE3D.view().show(). Maße: gerader Schenkel wie in fly-model.js, L.P rechnet auf den gebogenen Haken um. */
window.BENCH3D = (function () {
  const T3 = THREE, FM = FlyModel, FR = FlyRender, K = TIE3D.KIT, {X, Y, Z, TAU, C, wind, noodle, fuzzy, frameOf, feather, drawBob, drawPliers, drawTwist, drawHook, over, P_, L_, ease, drop, shade, lin, hair, cord} = K, {turn, cat, mix, clamp, add, norm, cross} = K.G3, PI = Math.PI;
  const sub = (a, b) => add(a, b, -1), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => Math.hypot(a[0], a[1], a[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], vmix = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)], bare = t => t.replace(/^r\.|\.up$/g, "");

  /* ---------- Fliege als Liste einzelner Fasern und Teile ----------
     e = {b Bündel, k Nummer, i0..i1 Dreiecke, v0..v1 Punkte} oder {s festes Teil}, dazu o Bauteil ("r." = hinterer Haken), u Unterteil (Rückenschild), g Erkennungszahl */
  const MC = new Map();
  function model(build, only) {
    if (only && [...only].some(t => !/^r\./.test(t) && t !== "rear")) only = new Set(only).add("hook");
    const key = JSON.stringify([build.id || "", build.slots, only ? [...only].sort() : 0]); let m = MC.get(key); if (m) { MC.delete(key); MC.set(key, m); return m; }
    m = FM.make(build, only, {raw: 1}); const E = m.E = [], h = v => Math.round(v * 200);
    for (const b of m.batches) { const n = b.s.length, p = b.p; for (let k = 0; k < n; k++) { const i0 = b.s[k], i1 = k + 1 < n ? b.s[k + 1] : b.i.length, v0 = b.i[i0], v1 = k + 1 < n ? b.i[b.s[k + 1]] : p.length / 3, a = v0 * 3, z = v1 * 3 - 3; E.push({b, k, i0, i1, v0, v1, o: (b.rear ? "r." : "") + b.q[k], u: b.u[k], g: ((((h(p[a]) * 31 + h(p[a + 1])) * 31 + h(p[a + 2])) * 31 + h(p[z])) * 31 + h(p[z + 1])) * 31 + h(p[z + 2])}); } }
    for (const s of m.solids) { const p = s.geo.p, z = p.length - 3; E.push({s, o: (s.rear ? "r." : "") + s.part, u: s.sub, g: [s.mat, z, h(p[0]), h(p[1]), h(p[2]), h(p[z]), h(p[z + 1]), h(p[z + 2])].join()}); if (!s.r) s.r = p; }
    m.bag = {}; for (const e of E) { const k = (e.b ? e.b.name : "=") + e.o; (m.bag[k] || (m.bag[k] = new Set())).add(e.g); }
    MC.set(key, m); while (MC.size > 5) MC.delete(MC.keys().next().value); return m;
  }
  const inBag = (m, e) => { const s = m.bag[(e.b ? e.b.name : "=") + e.o]; return !!s && s.has(e.g); };
  /* Bereich eines Bauteils auf dem Schenkel: a vorn, b hinten, m Mitte der Wurzeln */
  function range(m, o, shell, all) {
    const R = m.R || (m.R = {}), k = o + (shell ? ":" : "") + (all ? "+" : ""); if (R[k]) return R[k]; const l = [], q = [];
    for (const e of m.E) { if (e.o !== o || !!e.u !== !!shell) continue; if (e.b) l.push(e.b.r[e.v0 * 3]); else if (all || e.s.mat !== "thread") { const r = e.s.r; let a = 1e9, b = -1e9; for (let i = 0; i < r.length; i += 3) { if (r[i] < a) a = r[i]; if (r[i] > b) b = r[i]; } q.push(a, b); } }
    const s = l.length ? l : q; s.sort((a, b) => a - b); return R[k] = s.length ? {a: s[Math.floor(s.length * .03)], b: s[Math.min(s.length - 1, Math.floor(s.length * .97))], m: s[s.length >> 1], n: l.length} : null;
  }

  /* ---------- Netze ---------- */
  const attrs = b => b.at || (b.at = [["position", b.p, 3], ["aT", b.t, 3], ["aA", b.a, 4], ["aO", b.b, 1], ["aC", b.c, 3]].map(a => [a[0], new T3.Float32BufferAttribute(a[1], a[2])]));
  const geoOf = (b, ix) => { const g = new T3.BufferGeometry(); attrs(b).forEach(a => g.setAttribute(a[0], a[1])); g.setIndex(new T3.BufferAttribute(ix, 1)); return g; };
  const byBatch = es => { const m = new Map(); for (const e of es) if (e.b) (m.get(e.b) || m.set(e.b, []).get(e.b)).push(e); return m; };
  const fill = (b, es, ix, z) => { const I = b.i; for (const e of es) for (let y = e.i0; y < e.i1; y++) ix[z++] = I[y]; return z; }, total = es => es.reduce((a, e) => a + e.i1 - e.i0, 0);
  /* fertiger Teil der Fliege: Fasern in zufälliger Reihenfolge, in Bewegung reicht der Anfang der Liste */
  function still(sc, es) {
    for (const [b, l] of byBatch(es)) {
      const r = FM.Rng(9), n = l.length; for (let k = n - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)), t = l[k]; l[k] = l[j]; l[j] = t; }
      const share = n > 2600 ? Math.max(.4, 2600 / n) : 1, ix = new Uint32Array(total(l)), cut = fill(b, l.slice(0, Math.max(1, Math.floor(n * share))), ix, 0); fill(b, l.slice(Math.max(1, Math.floor(n * share))), ix, cut);
      const g = geoOf(b, ix); g.userData = {full: ix.length, cut, wide: Math.min(1.9, Math.pow(share, -.5))}; sc.add(FR.KIT.fib(g, b.name));
    }
    const L = []; for (const e of es) if (e.s) FR.KIT.solid(e.s, L); L.forEach(m => sc.add(m));
  }
  const upper = (a, v) => { let lo = 0, hi = a.length; while (lo < hi) { const m = lo + hi >> 1; if (a[m] <= v) lo = m + 1; else hi = m; } return lo; };
  /* Gruppe, die sich bewegt (M) oder wächst: birth(x, y, z, u) sagt, wann ein Stück entsteht; N = wie weit es ist */
  class Grp {
    constructor(c, es, birth) {
      this.l = []; this.N = Infinity; this.M = new T3.Matrix4(); this.on = true; c.grps.push(this);
      for (const [b, l] of byBatch(es)) {
        const t = birth ? l.map(e => birth(b.r[e.v0 * 3], b.r[e.v0 * 3 + 1], b.r[e.v0 * 3 + 2])) : l.map(() => 0), o = l.map((e, i) => i).sort((x, y) => t[x] - t[y]), r = FM.Rng(5), share = l.length > 2400 ? Math.max(.38, 2400 / l.length) : 1, S = [];
        for (const lite of share < 1 ? [0, 1] : [0]) { const q = lite ? o.filter(() => r() < share) : o, off = new Uint32Array(q.length + 1), es2 = q.map(i => l[i]); es2.forEach((e, i) => { off[i + 1] = off[i] + e.i1 - e.i0; }); S.push({t: Float32Array.from(q, i => t[i]), off, es: es2, at: 0}); }
        const n0 = total(S[0].es), ix = new Uint32Array(n0 + (S[1] ? total(S[1].es) : 0)); fill(b, S[0].es, ix, 0); if (S[1]) { S[1].at = n0; fill(b, S[1].es, ix, n0); } S.forEach(s => { s.es = null; });
        this.put(c, FR.KIT.fib(geoOf(b, ix), b.name), {S, wide: Math.min(1.8, Math.pow(share, -.5))});
      }
      for (const e of es) if (e.s) {
        const L = []; FR.KIT.solid(e.s, L); const m = L[0], I = e.s.geo.i, r = e.s.r, u = e.s.geo.u, n = I.length / 3; if (!birth) { this.put(c, m, null); continue; }
        /* Rohre und Bänder wachsen der Länge nach, Drehkörper mit den Windungen */
        const w = e.s.geo.m, z = r.length - 3, run = w && Math.abs(r[0] - r[z]) > 2.5, rev = run && birth(r[0], r[1], r[2]) > birth(r[z], r[z + 1], r[z + 2]), t = new Float32Array(n);
        for (let k = 0; k < n; k++) { const a = I[k * 3], b = I[k * 3 + 1], d = I[k * 3 + 2]; if (w) { const v = (u[a * 2] + u[b * 2] + u[d * 2]) / 3; t[k] = birth(null, 0, 0, rev ? 1 - v : v); } else t[k] = birth((r[a * 3] + r[b * 3] + r[d * 3]) / 3, (r[a * 3 + 1] + r[b * 3 + 1] + r[d * 3 + 1]) / 3, (r[a * 3 + 2] + r[b * 3 + 2] + r[d * 3 + 2]) / 3); }
        const o = Array.from(t.keys()).sort((x, y) => t[x] - t[y]), ix = new Uint32Array(n * 3), off = new Uint32Array(n + 1); o.forEach((k, i) => { ix[i * 3] = I[k * 3]; ix[i * 3 + 1] = I[k * 3 + 1]; ix[i * 3 + 2] = I[k * 3 + 2]; off[i + 1] = i * 3 + 3; }); m.geometry.setIndex(new T3.BufferAttribute(ix, 1)); this.put(c, m, {S: [{t: Float32Array.from(o, k => t[k]), off, at: 0}]});
      }
    }
    put(c, m, g) { m.matrixAutoUpdate = false; m.matrix = this.M; c.sc.add(m); this.l.push([m, g]); }
    pre(lo) { for (const [m, g] of this.l) { m.matrixWorldNeedsUpdate = true; if (!this.on) { m.geometry.setDrawRange(0, 0); continue; } if (!g) { m.geometry.setDrawRange(0, Infinity); continue; } const s = lo && g.S[1] || g.S[0], k = this.N === Infinity ? s.t.length : upper(s.t, this.N); m.geometry.setDrawRange(s.at, s.off[k]); if (m.userData.own) m.material.uniforms.uWid.value = lo && g.S[1] ? g.wide : 1; } }
  }
  /* Lage: um A drehen (w um z), längs D und quer dazu stauchen, verschieben */
  const m4 = new T3.Matrix4(), v3 = a => new T3.Vector3(a[0], a[1], a[2]);
  function pose(M, A, o) {
    M.identity(); if (o.off) M.multiply(m4.makeTranslation(o.off[0], o.off[1], o.off[2])); M.multiply(m4.makeTranslation(A[0], A[1], A[2])); if (o.w) M.multiply(m4.makeRotationZ(o.w));
    if (o.D) { const [a, b, n] = o.F || frameOf(o.D), B = new T3.Matrix4().makeBasis(v3(a), v3(b), v3(n)), I = B.clone().transpose(); M.multiply(B); if (o.rx) M.multiply(m4.makeRotationX(o.rx)); M.multiply(m4.makeScale(o.s[0], o.s[1], o.s[2])); M.multiply(I); }
    M.multiply(m4.makeTranslation(-A[0], -A[1], -A[2])); return M;
  }

  /* ---------- Windungen ---------- */
  /* In welcher Windung des Plans W = [[x von, x bis, Zahl, Halbmesser] …] liegt ein Punkt? */
  function turnOf(W, dir) {
    const T = W.reduce((a, w) => a + w[2], 0); return (x, y, z, u) => {
      if (x == null) return clamp(u * T, .02, T - .03); let n = 0, hit = false; for (const [a, b, k] of W) { const v = a === b ? 0 : (x - a) / (b - a); if (v < 0) { hit = true; break; } if (v <= 1) { n += k * v; hit = true; break; } n += k; } if (!hit) n = T;
      let d = -(Math.atan2(z, y) + PI / 2) / TAU * (dir || 1) - n; d -= Math.round(d); return clamp(n + d, .02, T - .03); };
  }
  const go = (a, b, R) => Math.abs(a - b) < 1.2 ? [] : [[a, b, Math.max(1, Math.round(Math.abs(a - b) / 8)), R]], cnt = W => W.reduce((a, w) => a + w[2], 0);

  /* ---------- Handgriffe erkennen ---------- */
  /* Büschel nacheinander (moves.js: lag): lay2 zwei Büschel, lay3 Farblagen, altern abwechselnd unten und oben, hollow rückwärts eingebunden mit Fadenwall, fwd Spitzen nach vorn */
  const LAY = /^(lay|lay2|lay3|altern|hollow|fwd)$/;
  function kindOf(m) {
    if (m.lag) return m.lag; const s = m.segs && m.segs[0] ? m.segs[0][0] : 0, t = bare(m.t || "");
    switch (m.tech) { case "bead": return s ? "lead" : "bead"; case "tiein": case "pinch": return m.add.length ? "lay" : "hang"; case "rib": return s ? "rib" : "wind"; case "palmer": return s === 2 ? "palmer" : "hang"; case "para": return s === 2 ? "para" : s === 1 ? "hang" : "post"; case "loop": return m.add.length || t === "head" ? "loop" : "twist"; case null: break; default: return m.tech; }
    if (m.fold) return "fold"; if (m.back) return "back"; if (m.resin || t === "coat") return "coat"; if (t === "eyes") return "stick"; if (t === "rear") return "rear"; if (/\.up$/.test(m.t)) return "up"; if (t === "hackle" && m.add.length) return "over"; if (t === "body" || t === "rib") return "wind"; return "lay";
  }
  /* welche Teile vor und nach dem Handgriff da sind: der Kopf entsteht, wo er wirklich geformt wird */
  function sets(list) {
    const has = new Set(), rs = list.findIndex(m => m.resin); return list.map((m, i) => { const old = new Set(has); let a = m.add.slice(); if (m.t === "head" && !a.length) a = ["head"]; if (rs > i) a = a.filter(t => t !== "head"); if (m.t === "r.thread" && m.tech === "whip") a.push("r.head"); if (/^r\.hook$/.test(m.t)) a.push("r.hook"); a.forEach(t => has.add(t)); return {old, only: new Set(has)}; });
  }

  /* ---------- Szene für einen Handgriff ---------- */
  function stage(q) {
    const {build, list, i} = q, m = list[i], kind = kindOf(m); if (kind === "stack") return null;
    const S = q.sets || (q.sets = sets(list)), M0 = model(build, S[i].old), M1 = model(build, S[i].only), MF = model(build, null), side = t => /^r\./.test(t || ""), rear = side(m.t), L = rear ? M1.rlay || M1.lay : M1.lay || M1.rlay, pre = rear ? "r." : "", key = t => pre + bare(t), slot = t => build.slots.find(s => s.type === bare(t));
    const c = {m, i, list, kind, L, P: L.P, M1, MF, build, grps: [], sc: null, rear, t: key(m.t || "tail"), slot, hex: q.hex, bar: q.bar, tw: .66 * L.fs, o: {}};
    /* Rückenschild und Haarbuckel gehören zum Körper, werden aber erst später umgelegt */
    const fs = list.findIndex(x => x.fold === "shell"), shell = e => fs >= 0 && e.u === "shell", dumb = c.dumb = (() => { const w = slot("weight"); return !!w && w.enabled !== false && w.material === "dumbbell"; })();
    const fix = [], neu = []; for (const e of M1.E) { if (shell(e) && i <= fs) { if (i === fs) neu.push(e); continue; } if (M0 !== M1 && !inBag(M0, e) && !(kind === "start" && bare(e.o) === "hook")) neu.push(e); else fix.push(e); }
    /* Haar mit den Spitzen nach vorn (fwd) bleibt so, bis der Kopf umgeklappt wird: Flügel und Kopfhaar sind dann ein Büschel */
    const wf = list.findIndex(x => x.lag === "fwd" && side(x.t) === rear), bk = list.findIndex((x, n) => n > wf && x.back && bare(x.t) === "head"); c.fwd = null;
    if (wf >= 0 && bk > wf && i >= wf && i <= bk) { const wk = key("wing"), hk = key("head"), hair = e => !!e.b && (e.o === wk || e.o === hk); c.fwd = MF.E.filter(hair); for (const l of [fix, neu]) for (let k = l.length - 1; k >= 0; k--) if (hair(l[k])) l.splice(k, 1); }
    c.neu = neu; c.gone = M0 === M1 || rear !== side((list[i - 1] || m).t) ? [] : M0.E.filter(e => !shell(e) && !inBag(M1, e));
    /* Halbmesser der Fliege an der Stelle x mit den Teilen in s */
    const RA = s => x => { let r = L.w * .72 + .15; const h = t => s.has(pre + t); if (h("weight") && L.wt && x > L.xF + 5 && x < 83) r = 3.2; if (h("body") && x >= L.xF - .5 && x <= L.xR + .5 && !/^(worm|ball|foam|ext)$/.test(L.shp)) r = Math.max(r, Math.min(12, L.rAt(clamp(x, L.xF, L.xR)))); if (h("thorax")) r = Math.max(r, L.rT(x)); return r; };
    c.R = x => RA(S[i].old)(x) + c.tw / 2; c.R1 = x => RA(S[i].only)(x) + c.tw / 2;
    const rng = c.rng = (t, sh) => range(MF, t, sh);
    /* Stelle, an der ein Bauteil eingebunden wird, und wie dick das Büschel dort ist */
    c.arch = r => L.wst === "loop" && L.xT ? L.xT[1] - 1 : r.b - 1;
    const zone = c.zone = x => { const t = bare(x.t || "tail"), k = key(x.t || "tail"), r = rng(k); if (x.hang === "shell") return L.xR - 3; if (/^(tail|shuck)$/.test(t)) return L.xR - 3; if (t === "body" && /^(worm|ext)$/.test(L.shp)) return L.xF + 6; if (t === "wing" && kindOf(x) === "hang" && r) return c.arch(r); if (t === "legs" && r && (slot("legs") || {}).style === "knot") return r.a; if (kindOf(x) === "hang") { if (t === "hackle" && x.tech === "para") return L.xP; if (/^(body|rib|hackle)$/.test(t)) return L.xR - 4; if (t === "thorax" && L.xT) return L.xT[1] - 2; if (t === "case") return L.xC[1] + 1; } if (t === "flash" && r && r.m > 90) return L.xR - 4; if (t === "wing" && L.xW != null && !/^(loop|bubble)$/.test(L.wst || "")) return L.xW + 1; return r ? r.m : 50; };
    const thick = c.thick = x => { const s = slot(x.t || "tail"), mt = s ? s.material : "", t = bare(x.t || ""); return t === "rib" ? .4 : /^(hacklefib|cdl|microfib|biot|krystal|flashabou|wire|tinsel|pearl|floss|quill|tippet|pheasant)$/.test(mt) ? .7 : t === "wing" ? 1.7 : /^(chenille|crystal|peacock|ostrich)$/.test(mt) ? .8 : 1.2; };
    /* Wo der Faden nach dem Handgriff j hängt */
    const rest = c.rest = j => { for (; j >= 0; j--) { const x = list[j], k = kindOf(x), r = rng(key(x.t || "tail")) || range(MF, key(x.t || "tail"), false, true); if (side(x.t) !== rear) return 95; if (k === "start") return 95; if (/^(bead|stack|coat|stick)$/.test(k)) continue; if (LAY.test(k) || /^(hang|post|lead|eyes|back|twist)$/.test(k)) return k === "lead" ? 92 : k === "post" ? L.xW - 5 : k === "hang" && bare(x.t) === "hackle" && x.tech === "para" ? L.xW - 5 : Math.max(L.xHead[0] + 1, zone(x) - 5); if (k === "fold") return Math.max(L.xHead[0] + 1, c.front(x) - 2); if (r) return Math.max(L.xHead[0] + 1, (k === "para" ? L.xP - 5 : r.a) - 1.6); } return 95; };
    c.front = x => x.fold === "shell" ? L.xF - 1 : bare(x.t) === "case" ? L.xC[0] : L.xC[0] - .5;
    c.x0 = rest(i - 1);
    /* Fadenwindungen früherer Handgriffe, solange nichts darüberliegt, und Material, das noch wartet */
    c.marks = []; c.pend = []; const now = c.R;
    for (let j = 0; j < i; j++) { const x = list[j], k = kindOf(x); if (side(x.t) !== rear || !/^(lay|lay2|lay3|hang|post)$/.test(k)) continue; const z = zone(x), r0 = RA(S[j].old)(z) + c.tw / 2, a = bare(x.t || "tail"); if (x.tech !== "para" && now(z) < r0 + .8) c.marks.push(wrapsAt(c, z, r0, thick(x)));
      if (k !== "hang") continue; let e = list.findIndex((y, n) => n > j && (x.hang === "shell" ? y.fold === "shell" : key(y.t || "") === key(x.t) && (y.fold || y.add.includes(key(x.t)) || y.add.includes(x.t) || a === "body" && kindOf(y) === "wind"))); if (e < 0) e = list.length; if (e > i) c.pend.push(hung(c, x)); }
    c.th = q.hex((slot("thread") || {}).color) || "#222222"; const l = lin(c.th); c.o.th = l[0] + l[1] + l[2] < .09 ? "#5a5b63" : c.th;
    /* Ausschnitt: ganze Fliege bis hierher, während der Arbeit näher heran */
    const boxOf = es => { const xs = [], ys = []; for (const e of es) { if (e.b) { const p = e.b.p; for (const v of [e.v0, e.v0 + e.v1 >> 1, e.v1 - 1]) { xs.push(p[v * 3]); ys.push(p[v * 3 + 1]); } } else { const p = e.s.geo.p; for (let v = 0; v < p.length; v += 90) { xs.push(p[v]); ys.push(p[v + 1]); } } } if (!xs.length) return null; const f = a => { a.sort((x, y) => x - y); return [a[Math.floor(a.length * .008)], a[Math.min(a.length - 1, Math.floor(a.length * .992))]]; }, a = f(xs), b = f(ys); return [a[0], b[0], a[1], b[1]]; };
    const uni = (a, b) => a && b ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : a || b, view = (b, w0) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max(w0 || 118, (b[2] - b[0]) * 1.17, (b[3] - b[1]) * 1.12 / .7)], hk = L.wire, hkB = [Math.min(...hk.map(p => p[0])) - 6, -46, Math.max(...hk.map(p => p[0])) + 4, 26];
    const state = E => { const b = boxOf(E.filter(e => bare(e.o) !== "hook")); return view(uni(hkB, b && [b[0], Math.max(b[1], -70), b[2], b[3]])); }; c.near = (a, b, y0, y1) => { const p = L.P([a, 0, 0]), r = L.P([b, 0, 0]); return [Math.min(p[0], r[0]), Math.min(p[1], r[1]) + (y0 == null ? -44 : y0), Math.max(p[0], r[0]), Math.max(p[1], r[1]) + (y1 == null ? 26 : y1)]; }; c.boxOf = boxOf; c.uni = uni; c.wire = m => { const x = hk.map(p => p[0]), y = hk.map(p => p[1]); return [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) + m, Math.max(...y) + m]; };
    const cam0 = state(M0 === M1 ? fix : M0.E.filter(e => !shell(e))), fb = c.fwd ? (() => { const b = boxOf(c.fwd), e = L.P([L.xHead[0] + 1, 0, 0])[0]; return [2 * e - b[2], b[1] * .5, e, b[3] * .5]; })() : null, wide = v => fb ? view(uni([v[0] - v[2] * .42, v[1] - 20, v[0] + v[2] * .42, v[1] + 20], fb)) : v, cam1 = i === list.length - 1 ? view(uni(boxOf(M1.E), [-10, -30, 90, 20]), 100) : c.fwd && i === bk ? state(fix.concat(neu, c.fwd)) : wide(state(fix.concat(neu)));
    if (c.fwd && i > wf) { const v = wide(cam0); cam0.splice(0, 3, ...v); }
    let d = null; const scn = {
      hook: "", yaw: -.2, pit: .15, o: c.o, kind,
      init(sc) { c.sc = sc; still(sc, fix); const v = []; FR.KIT.vise(M1.vise.p, v); c.vise = v; v.forEach(x => { x.matrixAutoUpdate = false; sc.add(x); }); c.pend.forEach(x => x.init && x.init(c)); if (c.fwd) forward(c, i > wf); d = KIND[kind](c); scn.dur = d.dur; scn.work = d.box ? view(d.box, d.w) : cam1; },
      cam(p) { const n = d.dur.length, T = d.dur.reduce((a, b) => a + b, 0), k = Math.min(n - 1, Math.floor(p)), t = d.dur.slice(0, k).reduce((a, b) => a + b, 0) + (p - k) * d.dur[k], a = ease(t / 1.1), b = ease((t - T + 1) / .9), w = vmix(cam0, scn.work, a); return vmix(w, cam1, b); },
      draw(G, p) { const g = wrap(G, L); c.marks.forEach(W => cord(G, wind(W, cnt(W)).pts.map(L.P), c.tw)); c.pend.forEach(x => x.draw(G, g, 1, 0)); const k = Math.min(d.dur.length - 1, Math.floor(p)); d.draw(G, g, p, k, p - k); },
      pre(lo) { c.grps.forEach(x => x.pre(lo)); }
    }; scn.dur = DUR[kind]; return scn;
  }
  /* Zeichnen auf dem geraden Schenkel, abgelegt auf dem gebogenen */
  function wrap(G, L) {
    const P = L.P, D = (d, x) => { const a = L.ang(x), c = Math.cos(a), s = Math.sin(a); return [c * d[0] - s * d[1], s * d[0] + c * d[1], d[2]]; }, fr = f => [P(f[0]), D(f[1], f[0][0]), D(f[2], f[0][0]), D(f[3], f[0][0]), f[4]], S = s => ({tube: (p, r, k) => s.tube(p.map(P), r, k), add: (g, f) => s.add(g, fr(f))});
    return {o: G.o, D, f: n => { const F = G.f(n); return {add: (p, ...a) => F.add(p.map(P), ...a)}; }, s: n => S(G.s(n)), sol: (n, sp) => S(G.sol(n, sp))};
  }
  const over1 = (r, h, t) => over([[0, 0, r, r], [r + h * .8, 0, h, h * 1.15]], t), wrapsAt = (c, x, r, h) => [[x + 2.4, x - 2.6, 5, over1(r - c.tw / 2, h, c.tw / 2)]];
  /* Faden: Windungen W bis N, danach frei hängend mit Bobbin */
  function thr(c, G, W, N, o) {
    o = o || {}; if (!W.length) W = [[c.x0, c.x0 - .01, 1, c.R]]; const w = wind(W, N, {ax: o.ax, per: 18}), e = w.end; cord(G, w.pts.map(c.P), c.tw); if (o.cut) return e; let a = c.P(e.p); if (o.up) a = add(a, Y, o.up); const d = o.d ? norm(o.d) : e.d, q = add(a, d, o.L || 25); cord(G, [a, vmix(a, q, .5), q], .85); drawBob(G, add(q, d, -1.5), d); return e;
  }

  /* ---------- Material, das eingebunden ist und noch wartet ---------- */
  const HANG = {rib: [.72, -.62, .34], body: [.80, -.26, .54], hackle: [.62, .70, .36], thorax: [.74, .52, .42]}, GEO = {case: 1, wing: 1};
  function look(c, t, shell) {
    const s = c.slot(t) || {}, l = MOVES.look(shell ? "foam" : s.material), h = shell ? s.shell || s.color : s.color, hx = h ? c.hex(h) : (c.list.map(x => bare(x.t || "") === bare(t) && x.o && (x.o.k || x.o.w || x.o.b)).find(Boolean)) || "#8d949b"; return {look: l.look, fm: l.fm, fl: l.fl, mat: l.ts ? l.ts.mat : l.look === "wire" ? "metal" : "fur", hex: hx, bar: !!h && c.bar(h), key: t + s.material, m: s.material, s2: /^hackle/.test(bare(t)) && s.color2 && s.color2 !== s.color ? {hex: c.hex(s.color2) || hx, bar: c.bar(s.color2), m: s.material} : null};
  }
  /* Fasern der Feder am Pfosten: fast waagerecht, außen etwas höher */
  const flat = e => norm(add(e.u, Y, .38));
  const PARA = norm([.74, .58, .34]);
  /* Strang entlang der Punkte P (Welt) */
  function strand(G, P, s) {
    const k = lin(s.hex), r = FM.Rng(4); if (s.m === "thread") { cord(G, P, .7, k); return; }
    if (s.look === "flat") { const F = G.f(s.fm || "flash"), n = s.fm ? 7 : 4; for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * .5; F.add(P.map((v, j) => { const w = .6 + 1.6 * j / P.length; return add(v, [0, Math.sin(i * 2.4) * .3 * w, z * w]); }), s.fm ? .8 : 1, shade(k, r(), .4), .9, r()); } return; }
    const w = {wire: .46, tube: .62, big: 2.6, fz: .5, yarn: .85}[s.look] || .8, big = s.look === "big"; if (big && s.mat === "foam") { for (const z of [-2.6, -.9, .9, 2.6]) G.sol(s.key, {mat: "foam", color: s.hex}).tube(P.map(v => add(v, Z, z)), 1.35, 8); return; } G.sol(s.key, {mat: s.mat, color: s.hex}).tube(P, w, 8);
    if (s.look === "fz" || s.fm) { const A = [0]; for (let i = 1; i < P.length; i++) A.push(A[i - 1] + len(sub(P[i], P[i - 1]))); const T = A[A.length - 1]; fuzzy(G, u => { const v = u * T; let i = 1; while (i < A.length - 1 && A[i] < v) i++; const a = norm(sub(P[i], P[i - 1])), b = norm(cross(Z, a)); return {p: vmix(P[i - 1], P[i], (v - A[i - 1]) / ((A[i] - A[i - 1]) || 1)), a, b: len(b) < .5 ? Y : b, n: norm(cross(a, b))}; }, Math.round(T * 7), (s.fl || 4) * .62, k, s.fm); }
  }
  /* freies Ende: ab Punkt a in Richtung d, hängt etwas durch */
  const free = (a, d, l, sag) => { const P = []; for (let j = 0; j <= 10; j++) { const u = j / 10; P.push(add(add(a, d, l * u), Y, -(sag == null ? .16 : sag) * l * u * u)); } return P; };
  const plume = s => { const k = mul(lin(s.hex), .8); return s.bar ? K.grizzly(vmix(k, C.white, .55), mul(k, .32), 7) : (z, sd, r) => shade(k, r, .4); };
  /* lose Feder, am Punkt x in Winkel f am Haken; o = {L Länge, bl Faserlänge, dir, orb, off, pli} */
  function plumeAt(c, g, s, x, r, f, o) {
    /* zwei Farben = zwei Federn, die miteinander gewickelt werden */
    if (s.s2) plumeAt(c, g, s.s2, x, r + .25, f + .2, Object.assign({}, o, {pli: 0, half: 1, dir: o.dir ? norm(add(o.dir, [.03, -.05, .2])) : null}));
    const b = o.bl; return feather(g, {W: [[x, x - .01, 1, r]], N: 0, ph: f + PI / 2, ax: o.ax || [o.off || [0, 0, 0], X, Y, Z], L: o.L, bl: z => b * Math.min(1, (1.04 - z) * 3.4) * (z < .05 ? .5 + 10 * z : 1), c: plume(s), dens: (/^(cdc|marabou)$/.test(s.m) ? 3.4 : 1.5) * (s.s2 || o.half ? .7 : 1), bw: /^(cdc|marabou)$/.test(s.m) ? .36 : .72, mat: /^(cdc|marabou)$/.test(s.m) ? "mara" : "hackle", seed: o.half ? 23 : 8, dir: o.dir, orb: o.orb == null ? 1 : o.orb, face: o.dir ? norm([-o.dir[1], o.dir[0], .25]) : null, face2: o.face2, open: o.open == null ? 1 : o.open, sweep: o.sweep || 0, pli: o.pli == null ? 1 : o.pli}); }
  const barbLen = (c, t) => { const l = []; for (const e of c.MF.E) if (e.b && e.o === t && (l.length < 400)) { const p = e.b.p, a = e.v0 * 3, z = e.v1 * 3 - 3; l.push(Math.hypot(p[a] - p[z], p[a + 1] - p[z + 1], p[a + 2] - p[z + 2])); } l.sort((a, b) => a - b); return l.length ? clamp(l[Math.floor(l.length * .7)], 8, 62) : 28; };
  /* Umlegen: Gruppe hinten verankert, q = 0 liegt nach hinten, 1 = fertig nach vorn gelegt */
  function folder(c, x) {
    const t = c.t0 || (c.rear ? "r." : "") + bare(x.t), sh = x.hang === "shell" || x.fold === "shell", es = c.MF.E.filter(e => e.o === (sh ? (c.rear ? "r." : "") + "body" : t) && (sh ? e.u === "shell" : true) && !(e.s && e.s.mat === "thread")), L = c.L, r = c.rng(t), a = sh ? L.shp === "foam" ? 106 : L.xR : bare(x.t) === "case" ? L.xC[1] + 2 : bare(x.t) === "wing" && r ? c.arch(r) : r ? r.m : 40, b = c.front({fold: sh ? "shell" : 1, t: x.t}), A = c.P([a, 1.8, 0]), B = c.P([b, 1.8, 0]), D = norm(sub(B, A)), F = [D, norm(cross(Z, D)).map(v => -v), Z]; if (F[1][1] < 0) F[1] = mul(F[1], -1); F[2] = cross(F[0], F[1]); const g = new Grp(c, es);
    /* CDC-Blase und Schaumstoff reichen hinter den Bindepunkt: das kurze Ende liegt so lange nach vorn oben auf dem Körper */
    const long = bare(x.t) === "wing" || sh && L.shp === "foam", lift = long ? sh ? 0 : Math.max(0, c.R1(a) - 1) : 0;
    return {g, a, set(q, up) { pose(g.M, A, {w: -(1 - q) * (long ? 3.02 : 2.86), D, F, s: [long && !sh ? mix(.62, 1, q) : 1, mix(.3, 1, ease(q * 1.5 - .5)), mix(.6, 1, q)], off: up || lift ? [4 * (up || 0), 44 * (up || 0) + lift * (1 - q), 26 * (up || 0)] : null}); }};
  }
  function hung(c, x) {
    const t = bare(x.t), z = c.zone(x), geo = x.hang === "shell" || GEO[t]; if (geo) return {init(c) { this.f = folder(c, x); }, draw(G, g, on) { this.f.set(0, 1 - on); }};
    const s = look(c, t), th = c.thick(x), r = c.R(z);
    if (t === "hackle") { const bl = barbLen(c, (c.rear ? "r." : "") + "hackle"), post = x.tech === "para"; return {draw(G, g, on, cut) { const d = post ? PARA : norm([.60, .74, .30]), up = 1 - on, off = [8 * up, 46 * up, 30 * up]; if (post) plumeAt(c, g, s, 11.5, 2.6, 1.1, {ax: [add([c.L.xP, 0, 0], off), Y, X, Z], L: 74, bl: bl * .9, dir: d, orb: 0, pli: 0}); else plumeAt(c, g, s, z, r + .4, 1, {off, L: 104, bl, dir: d, orb: 0, open: .8, pli: 0}); }}; }
    return {draw(G, g, on) { const up = 1 - on, e = norm(vmix(HANG[t] || HANG.body, [.86, .46, .2], up)), y = r + th * .8, side_ = t === "rib" ? 1.1 : .5, P = [[z - 4.6, y * Math.cos(side_), y * Math.sin(side_)], [z, y * Math.cos(side_), y * Math.sin(side_)], [z + 3, y * Math.cos(side_), y * Math.sin(side_)]].map(v => add(c.P(v), [4 * up, 42 * up, 26 * up])); strand(G, cat(P.concat(free(add(P[2], e, 2), e, s.look === "big" ? 44 : 66, .16 * on).filter((v, j) => j % 2 === 0)), 3), s); }};
  }

  /* ---------- Die Handgriffe ----------
     Jeder liefert {dur Sekunden je Textschritt, box Ausschnitt bei der Arbeit, draw(G, g, p, k, f)}: G zeichnet in der Welt, g auf dem geraden Schenkel, p = Schritt mit Fortschritt */
  const DUR = {start: [2, 3, 4.6], bead: [5.5], lead: [5, 5], lay: [2.4, 3, 4], lay2: [4.4, 4.6], lay3: [3.6, 3.4, 4], altern: [2.8, 2.6, 11], hollow: [3.4, 3.4, 12], fwd: [4.4, 4.6], hang: [2.4, 3, 3.6], post: [8], wind: [8], dub: [2.4, 2.6, 7.5], loop: [2.6, 2.6, 8.5], twist: [2.6, 2.6, 3], rib: [7], palmer: [8], collar: [2.4, 2.4, 3.4, 7, 3.8], soft: [3.6, 5, 4], para: [8], spin: [2.8, 4.6, 6, 5.4], eyes: [2.8, 6, 4], whip: [3, 6.5, 5], fold: [5.6], back: [5], coat: [6], stick: [4.6], rear: [6], up: [7], over: [5.6]};
  const KIND = {};
  /* Aufteilung in Büschel: linke und rechte Seite, hintereinanderliegende Lagen */
  function bunches(es, sided) {
    const it = es.map(e => { const r = e.b ? e.b.r : e.s.r, v = e.b ? e.v0 * 3 : 0; return {e, x: r[v], z: r[v + 2]}; }), out = [], cut = l => { l.sort((a, b) => a.x - b.x); let s = 0; const g = []; for (let k = 1; k <= l.length; k++) if (k === l.length || l[k].x - l[k - 1].x > 7) { g.push(l.slice(s, k)); s = k; } if (g.length === 1 && l.length > 40 && l[l.length - 1].x - l[0].x > 34) { const a = l[0].x, w = (l[l.length - 1].x - a) / 4; return [0, 1, 2, 3].map(j => l.filter(q => Math.min(3, Math.floor((q.x - a) / w)) === j)).filter(q => q.length); } while (g.length > 5) g.splice(0, 2, g[0].concat(g[1])); return g; };
    if (sided) for (const s of [1, -1]) out.push(...cut(it.filter(q => s > 0 ? q.z >= 0 : q.z < 0))); else out.push(...cut(it)); return out.filter(l => l.length).map(l => l.map(q => q.e)).reverse();
  }
  /* Mitte der Wurzeln und mittlere Richtung (Welt) */
  function axis(es) { let C0 = [0, 0, 0], D = [0, 0, 0], n = 0, x = 0; for (const e of es) { const p = e.b ? e.b.p : e.s.geo.p, r = e.b ? e.b.r : e.s.r, a = e.b ? e.v0 * 3 : 0, z = e.b ? e.v1 * 3 - 3 : p.length - 3, A = [p[a], p[a + 1], p[a + 2]], d = sub([p[z], p[z + 1], p[z + 2]], A), l = len(d), w = e.b ? 1 : 40; if (e.b && l < 6 && es.length > 60) continue; C0 = add(C0, A, w); D = add(D, d, w / (l || 1)); x += r[a] * w; n += w; } n = n || 1; return {C: mul(C0, 1 / n), D: norm(D), k: len(D) / n, x: x / n}; }

  /* Fasern eines Büschels schirmartig umlegen: gedreht wird um den Bindepunkt A, quer zur Richtung U; q = 0 Spitzen nach vorn, 1 = fertig nach hinten, k = wie eng das Bündel vorn ist */
  const m4b = new T3.Matrix4();
  function flip(M, A, D, U, q, k, off, fan, dx) {
    const V = cross(D, U), th = PI * (1 - q); M.identity(); if (off) M.multiply(m4.makeTranslation(off[0], off[1], off[2])); m4b.makeBasis(v3(D), v3(U), v3(V)); M.multiply(m4.makeTranslation(A[0], A[1], A[2])).multiply(m4b).multiply(m4.makeRotationZ(th)).multiply(m4.makeScale(1, mix(-k, 1, q), mix(k, 1, q) + (fan || 0) * Math.sin(PI * q))); if (dx) M.multiply(m4.makeTranslation(-dx * (1 - q), 0, 0)); M.multiply(m4b.transpose()).multiply(m4.makeTranslation(-A[0], -A[1], -A[2])); return M;
  }
  /* Achse des Schenkels an der Stelle x: Punkt, Richtung nach hinten, oben, seitlich */
  function shaft(c, x) { const A = c.P([x, 0, 0]), D = norm(sub(c.P([x + 6, 0, 0]), c.P([x - 6, 0, 0]))), N = norm(add(Y, D, -dot(Y, D))); return {A, D, N, S: cross(D, N)}; }
  const rootAt = e => { const r = e.b.r, a = e.v0 * 3; return [r[a], r[a + 1], r[a + 2]]; };
  /* Thunder Creek: oben und unten je ein Büschel, das bis zum Umklappen über das Öhr nach vorn zeigt */
  function forward(c, on) {
    const x = c.L.xHead[0] + 1, a = shaft(c, x), mid = e => { const p = e.b.p, v = ((e.v0 + e.v1) >> 1) * 3; return dot(sub([p[v], p[v + 1], p[v + 2]], a.A), a.N); }; const hk = (c.rear ? "r." : "") + "head", hd = c.fwd.filter(e => e.o === hk), wg = c.fwd.filter(e => e.o !== hk), far = hd.map(e => e.b.r[e.v1 * 3 - 3]).sort((p, q) => p - q), near = wg.map(e => rootAt(e)[0]).sort((p, q) => p - q), gap = hd.length && wg.length ? Math.max(0, near[near.length >> 1] - far[Math.floor(far.length * .6)] + 3) : 0;
    c.fw = [1, -1].map(s => ({s, U: mul(a.N, s), g: [hd, wg].map(l => new Grp(c, l.filter(e => (mid(e) >= 0) === (s > 0))))})); c.fa = a; c.fx = x;
    c.lean = (b, q, k, off) => b.g.forEach((g, j) => flip(g.M, a.A, a.D, b.U, q, k, off, .4, j ? gap : 0)); c.fw.forEach(b => { b.g.forEach(g => { g.on = on; }); c.lean(b, 0, .5); });
  }
  KIND.fwd = c => {
    const x = c.fx + 2.6, w = c.tw / 2, r = c.R(x) - w, W = []; let at = c.x0; const n0 = [], n1 = []; [1, -1].forEach((s, j) => { W.push(...go(at, x + 2.4, c.R)); n0.push(cnt(W)); W.push([x + 2.4, x - 2.2, 5, y => r + w + (j ? 1.7 : .9)]); n1.push(cnt(W)); at = x - 2.2; });
    const b = c.boxOf(c.fwd), e = c.fa.A[0]; return {dur: DUR.fwd, box: [2 * e - b[2], -44, e + 60, 40], draw(G, g, p) { let n = 0; c.fw.forEach((f, j) => { const u = clamp(p - j, 0, 1), on = P_(u, .02, .42), up = 1 - on; f.g.forEach(g => { g.on = u > 0; }); if (u > 0) { c.lean(f, 0, mix(.2, .5, P_(u, .7, .95)), [-10 * up, 46 * f.s * up, 26 * up]); n = (j ? n1[0] : 0) + (n0[j] - (j ? n1[0] : 0)) * L_(u, .36, .46) + 5 * L_(u, .46, .86); } }); thr(c, G, W, n); }};
  };
  /* rückwärts eingebundene Lagen: Spitzen nach vorn, umlegen, Fadenwall davor; dann weiter vorn die nächste */
  KIND.hollow = c => {
    const th = c.neu.filter(e => e.s && e.s.mat === "thread"), es = c.neu.filter(e => e.b), rest = c.neu.filter(e => e.s && !th.includes(e)), K = 8, w = c.tw / 2, lays = bunches(es).map(l => { const x = l.reduce((a, e) => a + rootAt(e)[0], 0) / l.length, a = shaft(c, x), G_ = Array.from({length: K}, () => []); l.forEach(e => { const q = rootAt(e); G_[Math.floor(((Math.atan2(q[2], q[1]) / TAU + 1 + .5 / K) % 1) * K) % K].push(e); }); return {x, a, es: l, sec: G_.map((s, i) => { const f = i / K * TAU; return {g: s.length ? new Grp(c, s) : null, U: norm(add(mul(a.N, Math.cos(f)), a.S, Math.sin(f)))}; })}; }), N = lays.length, W = []; let at = c.x0;
    const dam = th.map(e => { const r = e.s.r; let x = 0, n = 0; for (let k = 0; k < r.length; k += 30) { x += r[k]; n++; } return {x: x / (n || 1), g: new Grp(c, [e], (x, y, z, u) => x == null ? u : .5)}; }), g3 = rest.length ? new Grp(c, rest) : null;
    lays.forEach(l => { const r = c.R(l.x) - w; W.push(...go(at, l.x + 2.2, y => c.R(y) + .2)); l.n0 = cnt(W); W.push([l.x + 2.2, l.x - 1.6, 5, y => r + w + 1.1]); l.n1 = cnt(W); W.push([l.x - 1.6, l.x - 4.2, 2, y => r + w + .9], [l.x - 4.2, l.x - .4, 4, y => r + w + 1.3], [l.x - .4, l.x - 4, 4, y => r + w + 1.7]); l.n2 = cnt(W); at = l.x - 4; });
    /* so weit nach vorn reichen die Spitzen */
    const ext = Math.min(0, ...lays.map(l => { const b = c.boxOf(l.es); return b ? 2 * l.a.A[0] - b[2] : 0; })), B = c.boxOf(es) || [-10, -30, 120, 30];
    return {dur: DUR.hollow, box: c.uni([Math.min(ext * .35, B[0]), Math.min(B[1], -40), B[2], Math.max(B[3], 34)], c.near(-10, 100)), draw(G, g, p) {
      let n = 0; if (g3) g3.on = p > 2.9; lays.forEach((l, j) => {
        /* t = 0…3: auflegen, festbinden, umlegen mit Wall */
        const t = j === 0 ? p * 1.5 : clamp((p - 2) * (N - 1) - (j - 1), 0, 1) * 3, on = P_(t, .02, .7), up = 1 - on, q = P_(t, 1.55, 2.25), sp = mix(.12, .5, P_(t, 1.05, 1.5)); l.sec.forEach(s => { if (!s.g) return; s.g.on = t > 0; if (t > 0) flip(s.g.M, l.a.A, l.a.D, s.U, q, sp, up > 0 ? [-14 * up, 50 * up, 28 * up] : null, 3.2); });
        if (t > 0) { const p0 = j ? lays[j - 1].n2 : 0; n = p0 + (l.n0 - p0) * L_(t, .5, .8) + (l.n1 - l.n0) * L_(t, .8, 1.5) + (l.n2 - l.n1) * L_(t, 2.15, 2.95); }
        dam.forEach(d => { if (lays.reduce((a, b) => Math.abs(b.x - d.x) < Math.abs(a.x - d.x) ? b : a) === l) { d.g.N = L_(t, 2.5, 2.98); d.g.on = d.g.N > 0; } });
      }); thr(c, G, W, n);
    }};
  };
  /* Büschel, die nacheinander eingebunden werden: hinten beginnen, unten vor oben; Farblagen von unten nach oben */
  function rows2(es, kind) {
    const it = es.map(e => ({e, r: e.b ? rootAt(e) : [e.s.r[0], e.s.r[1], 0], t: e.b ? e.b.r[e.v1 * 3 - 2] : e.s.r[1]})), ys = it.map(q => q.r[1]).sort((a, b) => a - b), xs = it.map(q => q.r[0]).sort((a, b) => a - b), y0 = ys[Math.floor(ys.length * .01)], y1 = ys[Math.floor(ys.length * .99)], x0 = xs[Math.floor(xs.length * .02)], x1 = xs[Math.floor(xs.length * .98)], out = [];
    if (kind === "lay3") for (let k = 0; k < 3; k++) out.push(it.filter(q => clamp(Math.floor((q.r[1] - y0) / ((y1 - y0) || 1) * 3), 0, 2) === k)); else if (kind === "altern") for (let k = 3; k >= 0; k--) for (const s of [-1, 1]) out.push(it.filter(q => clamp(Math.floor((q.r[0] - x0) / ((x1 - x0) || 1) * 4), 0, 3) === k && (q.t >= 0) === (s > 0)));
    return out.filter(l => l.length).map(l => l.map(q => q.e));
  }

  KIND.lay = (c, one) => {
    const t = bare(c.m.t || ""), th = c.neu.filter(e => e.s && e.s.mat === "thread"), es = c.neu.filter(e => !(e.s && e.s.mat === "thread")), own = es.filter(e => e.o === c.t), rest = own.length ? es.filter(e => e.o !== c.t) : [], seq = /^(lay2|lay3|altern)$/.test(c.kind), solo = t === "wing" && !seq && c.L.xW != null && !/^(loop|bubble|hollow|profile)$/.test(c.L.wst || ""), fluffy = solo && /^(cdc|marabou|hackletip)$/.test((c.slot("wing") || {}).material), ball = t === "body" && c.L.shp === "ball", knot = t === "legs" && (c.slot("legs") || {}).style === "knot", B = (solo || ball || knot ? [own.length ? own : es] : /^(lay3|altern)$/.test(c.kind) ? rows2(own.length ? own : es, c.kind) : bunches(own.length ? own : es, c.kind === "lay2" || t === "legs" && !/^(knot)$/.test((c.slot("legs") || {}).style || ""))).map(l => { const a = axis(l), up = a.D[1] > .72 && a.k > .6, g = new Grp(c, l); /* ein Büschel am Bindepunkt: die Äste einer Feder sitzen am Kiel verteilt, gebunden wird nur unten */ if (solo) a.x = c.L.xW + 1; if (knot) { a.x = c.zone(c.m); a.C = c.P([a.x, c.R(a.x), 0]); l = l.filter(e => !e.b || Math.abs(rootAt(e)[0] - a.x) < 4); } if (fluffy) a.C = c.P([c.L.xW, c.R(c.L.xW), 0]); if (ball) { a.C = c.P([a.x, 0, 0]); a.D = norm(sub(c.P([a.x + 5, 0, 0]), c.P([a.x - 5, 0, 0]))); } return Object.assign(a, {g, up: up && !ball, hair: l.filter(e => e.b), F: frameOf(a.D)}); });
    const extra = rest.length ? new Grp(c, rest, (x, y, z, u) => x == null ? u : (x % 7) / 7) : null, tg = th.length ? new Grp(c, th, (x, y, z, u) => x == null ? u : .5) : null, hb = c.thick(c.m), w = c.tw / 2, W = []; let at = c.x0;
    B.forEach(b => { b.s = c.kind === "altern" && b.C[1] + b.D[1] * 20 < c.P([b.x, 0, 0])[1] ? -1 : 1; });
    B.forEach(b => { const z = clamp(t === "tail" || t === "shuck" ? c.zone(c.m) : b.x, c.L.xHead[0] + 3, 97), r = c.R(z) - w; b.z = z; b.n0 = cnt(W); W.push(...go(at, z + 2.4, c.R)); b.n1 = cnt(W); W.push([z + 2.4, z - 2.6, 5, b.s < 0 || ball ? x => r + w + (ball ? 5.6 : hb * .8) : over1(r, hb, w)]); b.n2 = cnt(W); at = z - 2.6; });
    /* wo im Ablauf das Büschel j steht: 0…3 = auflegen, festbinden, aufstellen und abschneiden */
    const N0 = B.length, N = seq ? 1 : N0, own3 = (p, j) => clamp((p <= 2 || N0 < 4 ? p * (c.kind === "lay2" ? N0 / 2 : c.kind === "lay3" ? N0 / 3 : 1) : 2 + (p - 2) * (N0 - 2)) - j, 0, 1) * 3, cs = B.map(b => { if (fluffy) return b.hair.slice(0, 40).map((e, k) => { const q = e.b.c, a = e.v0 * 3; return {p: add(b.C, [(k % 5) * .3 - .6, (k % 4) * .5, ((k * 7) % 9) * .4 - 1.6]), c: [q[a], q[a + 1], q[a + 2]], n: e.b.name}; }); const l = b.hair.length > 90 ? b.hair.filter((e, k) => k % Math.ceil(b.hair.length / 90) === 0) : b.hair; return /^(tail|wing|legs|shuck|hackle|hackle2|gills)$/.test(t) && l.length > 6 ? l.map(e => { const p = e.b.p, q = e.b.c, a = e.v0 * 3; return {p: [p[a], p[a + 1], p[a + 2]], c: [q[a], q[a + 1], q[a + 2]], n: e.b.name}; }) : []; }), wide = t === "tail" || t === "shuck";
    const nb = c.boxOf(es), box = c.uni(nb, c.near(c.zone(c.m) - 26, c.zone(c.m) + 20)), post = one && (c.slot("wing") || {}).style === "post";
    return {dur: one ? DUR.post : DUR[c.kind] || DUR.lay, box, draw(G, g, p0) {
      let p = one ? p0 * 3 : p0; const M = [];
      /* mehrere Büschel nacheinander: jedes hat seinen Abschnitt, die Windungen laufen durch */
      let n = 0; B.forEach((b, j) => {
        if (seq) p = own3(p0, j); const u = N === 1 ? p : p < 1 ? clamp(p * N - j, 0, 1) : clamp((p - 1) / 1.8 * N - j, 0, 1) * 1.8 + 1, m1 = N === 1 ? P_(p, 0, .85) : Math.max(P_(p, j / N * .9, (j + 1) / N * .9)), tie = N === 1 ? L_(p, .92, 1.08) * (b.n1 - b.n0) + L_(p, 1.12, 1.85) + 4 * L_(p, 2.05, 2.5) : L_(u, 1, 1.3) * (b.n1 - b.n0) + 5 * L_(u, 1.3, 2.4), fl = N === 1 ? P_(p, 2.05, 2.5) : P_(u, 1.6, 2.5), st = b.up ? N === 1 ? P_(p, 2.5, 2.8) : P_(u, 2.2, 2.8) : 1;
        n = seq ? p > .92 ? (j ? B[j - 1].n2 : 0) + (b.n0 - (j ? B[j - 1].n2 : 0)) * L_(p, .92, 1) + (tie - 0) : n : b.n0 + tie > n && (j === 0 || u > 1) ? b.n0 + tie : n; const up = 1 - m1, sq = b.k > .5 ? mix(fluffy ? .78 : .42, 1, b.up ? Math.max(fl * .3, st) : fl) : 1, lie = b.up ? (1 - st) * Math.max(0, b.C[1] - c.P([b.z, c.R(b.z) + .6, 0])[1]) : 0, off = [mix(6, 0, m1), 48 * up * b.s - lie, 30 * up]; b.g.on = seq ? p > 0 : m1 > 0 || j === 0; pose(b.g.M, b.C, {off, w: b.up ? (1 - st) * 1.36 : 0, D: b.D, F: b.F, s: ball ? /* Garn liegt als Bündel am Haken, erst nach dem Schneiden wird es zur Kugel */ [mix(1.3, 1, P_(p, 2.5, 2.92)), ...[1, 1].map(() => mix(.2, 1, P_(p, 2.5, 2.92)))] : [1, sq, sq]}); M.push(off);
        /* überstehende Enden vorn, bis sie abgeschnitten werden */
        const cu = N === 1 ? P_(p, 2.72, 2.96) : P_(u, 2.4, 2.8), l0 = wide ? 13 : 10; if (cu < 1 && b.g.on) cs[j].forEach((q, k) => { const r1 = (k * 7 % 11) / 11, r2 = (k * 5 % 13) / 13, o = add(add(b.C, sub(q.p, b.C), .7), off), d = norm([(b.up ? 1 : -1), (.10 + .5 * r1 * fl + .1) * b.s, (r2 - .5) * (.3 + .8 * fl)]), L = Math.min(l0 * (.8 + .4 * r1), Math.max(3, b.z - c.L.xHead[0] + 2) + (b.up ? 6 : 0)), f = add([cu * -10 * r2, -90 * cu * cu, 12 * cu * r1], [0, 0, 0]); G.f(q.n).add([add(o, f), add(add(o, d, L * .5), f), add(add(o, d, L), f)], .8, mul(q.c, .9), .8, r1); });
      });
      const last = B[N0 - 1]; if (N === 1 ? p > 2.5 : p > 2.8) n = last ? last.n2 : 0; if (tg) tg.N = post ? P_(p, 2.72, 2.96) : clamp((N === 1 ? L_(p, 2.05, 2.5) : L_(p, 1.2, 2.8)), 0, 1); if (tg) tg.on = tg.N > 0; if (extra) { extra.N = L_(p, 2.5, 2.9); extra.on = extra.N > 0; }
      if (post && p > 2.72) { /* Sockel: der Faden läuft waagerecht um den Pfosten */ cord(G, wind(W, n).pts.map(c.P), c.tw); const V = [[4, c.L.yP + .2, 6, 2.9]], q = 6 * L_(p, 2.72, 2.94); if (q < 6) { thr(c, G, V, q, {ax: [[c.L.xW, 0, 0], Y, X, Z]}); return; } }
      thr(c, G, W, n);
    }};
  };
  KIND.post = c => KIND.lay(c, true); KIND.lay2 = KIND.lay3 = KIND.altern = c => KIND.lay(c);

  KIND.hang = c => {
    const h = hung(c, c.m), z = c.zone(c.m), post = c.m.tech === "para", two = c.m.tech === "palmer"; if (h.init) h.init(c); const w = c.tw / 2, r = c.R(z) - w, W = post ? [] : go(c.x0, z + 2.4, c.R).concat([[z + 2.4, z - 2.6, 5, over1(r, c.thick(c.m), w)]]), n0 = cnt(W) - 5, V = post ? [[4, 11, 5, 2.9], [11, 4.6, 4, 3.4]] : null, dur = post ? [6] : two ? [2.6, 5] : DUR.hang;
    return {dur, box: post ? c.near(z - 34, z + 34, -40, 62) : c.near(z - 40, Math.min(z + 58, 150), -44, 46), draw(G, g, p) {
      if (post) { const q = 5 * L_(p, .05, .35) + 4 * L_(p, .62, .92); h.draw(G, g, P_(p, .30, .58)); if (p < .95) thr(c, G, V, q, {ax: [[z, 0, 0], Y, X, Z]}); else { cord(G, wind(V, 9, {ax: [[z, 0, 0], Y, X, Z]}).pts.map(c.P), c.tw); thr(c, G, go(c.x0, z - 5, c.R), 0); } return; }
      if (two) p = p < 1 ? p * .9 : 1 + (p - 1) * 2; h.draw(G, g, P_(p, 0, .85)); const n = n0 * L_(p, .9, 1.06) + 2 * L_(p, 1.12, 1.8) + 3 * L_(p, 2.05, 2.6); thr(c, G, W, n);
    }};
  };

  KIND.start = c => {
    const L = c.L, xa = L.xHead[0] + 2, R = () => L.w * .72 + c.tw / 2, W = [[xa, xa + 5, 5, R], [xa + 5, 97, 24, R]], T = turnOf(W), g0 = new Grp(c, c.neu.filter(e => bare(e.o) !== "hook"), (x, y, z, u) => x == null ? T(xa + (97 - xa) * u, 0, -1) : T(x, y, z)); still(c.sc, c.neu.filter(e => bare(e.o) === "hook"));
    return {dur: DUR.start, box: c.near(-8, 100), draw(G, g, p) {
      const N = 5 * L_(p, 1.05, 1.92) + 24 * L_(p, 2.28, 2.98), up = 30 * (1 - P_(p, 0, .8)); g0.N = N; const e = thr(c, G, W, N, {up, L: 26}), k = P_(p, 2.05, 2.25), r = R(), xk = Math.min(xa + 5.8, xa + 1 + N); if (k < 1) { const d = [.72, .68, .12], q = add(add(c.P([xk, r + .4, 0]), Y, up), d, k * 70); cord(G, cat([add(c.P([xa, r * .2, -r]), Y, up), add(c.P([xa + .6, r + .4, 0]), Y, up), add(c.P([xk, r + .4, 0]), Y, up)], 4), c.tw); cord(G, cat([q, add(add(q, d, 18), Y, -1), add(add(q, d, 36), Y, -5)], 5), .85); }
    }};
  };

  /* Weg über den Haken: von der Spitze um den Bogen zum Öhr */
  function track(c, end) { const l = c.L.wire.slice().reverse(), A = [0]; let near = 0, nd = 1e9; l.forEach((q, i) => { if (i) A.push(A[i - 1] + len(sub(q, l[i - 1]))); const d = len(sub(q, end)); if (d < nd) { nd = d; near = i; } }); const S = A[near]; return u => { const s = u * S; if (u < 0) { const d = norm(sub(l[1], l[0])); return {p: add(l[0], d, s), d}; } let i = 1; while (i < near && A[i] < s) i++; const f = (s - A[i - 1]) / ((A[i] - A[i - 1]) || 1); return {p: vmix(l[i - 1], l[i], f), d: norm(sub(l[i], l[i - 1]))}; }; }
  KIND.bead = c => {
    const l = c.neu.filter(e => e.s), mid = e => { const p = e.s.geo.p; let a = 1e9, b = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 3) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } return [(a + b) / 2, (y0 + y1) / 2, 0]; }, B = l.map(e => { const C0 = mid(e), T = track(c, C0); return {g: new Grp(c, [e]), C: C0, T, d1: T(1).d}; }).sort((a, b) => a.C[0] - b.C[0]);
    return {dur: [5 + B.length], box: c.wire(16), draw(G, g, f) {
      /* erst aufschieben, dann einspannen */
      const v = 1 - P_(f, .80, .96); c.vise.forEach(m => { m.matrix.makeTranslation(v * 74, -v * 94, 0); m.matrixWorldNeedsUpdate = true; });
      B.forEach((b, j) => { const u = P_(f, .04 + j * .22, .56 + j * .22) * 1.12 - .12, q = b.T(Math.min(1, u)), a1 = Math.atan2(b.d1[1], b.d1[0]), a = Math.atan2(q.d[1], q.d[0]), k = ease((u - .9) / .1); let w = a - a1; w -= Math.round(w / TAU) * TAU; b.g.M.identity().multiply(m4.makeTranslation(mix(q.p[0], b.C[0], k), mix(q.p[1], b.C[1], k), 0)).multiply(m4.makeRotationZ(w * (1 - k))).multiply(m4.makeTranslation(-b.C[0], -b.C[1], 0)); });
    }};
  };

  /* Mittellinie eines Rohrs oder Bands auf dem geraden Schenkel, von hinten nach vorn */
  function rows(s, keep) { const m = s.geo.m, r = s.r, n = r.length / 3 / m, P = []; for (let k = 0; k < n; k++) { let q = [0, 0, 0]; const w = m > 4 ? m - 1 : m; for (let j = 0; j < w; j++) { const v = (k * m + j) * 3; q = add(q, [r[v], r[v + 1], r[v + 2]], 1 / w); } P.push(q); } if (!keep && P[0][0] < P[n - 1][0]) P.reverse(); return P; }
  const alongP = (P, u) => { const s = clamp(u, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), a = Math.max(0, i - 1), b = Math.min(P.length - 1, i + 2); return {p: vmix(P[i], P[i + 1], s - i), d: norm(sub(P[b], P[a]))}; };

  KIND.lead = c => {
    const e = c.neu.find(x => x.s && x.s.geo.m), P = e ? rows(e.s) : null, g0 = new Grp(c, c.neu, (x, y, z, u) => x == null ? u : (90 - x) / 60), L = c.L, a = L.xF + 5, r = 3.1 + c.tw / 2, ramp = x => mix(L.w * .72, 3.1, clamp(Math.min(x - a + 1.5, 84 - x) / 2.5, 0, 1)) + c.tw / 2, W = go(c.x0, 85, c.R).concat([[85, a, 9, ramp], [a, 85, 9, ramp], [85, 92, 4, c.R]]), n = cnt(W);
    return {dur: DUR.lead, box: c.near(-8, 100), draw(G, g, p) { const f = L_(p, .06, .9); g0.N = f; if (P && p < 1) { const q = alongP(P, f), o = c.P(q.p), d = f >= 1 ? norm(sub([.1, .9, .3], [0, 0, 0])) : g.D(q.d, q.p[0]), cu = L_(p, .9, .99); if (cu < 1) G.sol("lead", {mat: "metal", color: "#8d9095"}).tube(free(add(o, [0, -80 * cu, 0]), d, 40, .12), 1, 10); } thr(c, G, W, p < 1 ? 0 : n * L_(p, 1.05, 1.92)); }};
  };

  /* Gewickeltes: das Material läuft von hinten nach vorn, der Faden wartet vorn und bindet ab */
  const PITCH = {chenille: 5.4, crystal: 5.4, vinyl: 3.4, wire: 2.6, copperw: 2.6, silverw: 2.6, tinsel: 3.4, pearl: 3.4, floss: 3.6, thread: 4, quill: 3.4, biot: 4, rabbit: 6, cdc: 6, foam: 7};
  function span(c, es) { const l = []; for (const e of es) if (e.b) l.push(e.b.r[e.v0 * 3]); else { const r = e.s.r; for (let k = 0; k < r.length; k += 30) l.push(r[k]); } l.sort((a, b) => a - b); const n = l.length; return n ? [l[Math.floor(n * .985)], l[Math.floor(n * .015)]] : [90, 30]; }
  /* Halbmesser des neuen Teils entlang des Schenkels */
  function radius(es, d) { const b = new Float32Array(140); for (const e of es) if (e.s && !e.s.geo.m && e.s.geo.w && e.s.mat !== "varnish") { const w = e.s.geo.w, r = e.s.r; let x0 = null, r0 = 0; for (let k = 0; k * w * 3 < r.length; k++) { let q = 0; for (let j = 0; j < w; j++) { const v = (k * w + j) * 3; q = Math.max(q, Math.hypot(r[v + 1], r[v + 2])); } const x = r[k * w * 3]; if (x0 != null) for (let i = Math.ceil(Math.min(x, x0)); i <= Math.max(x, x0); i++) if (i >= 0 && i < 140) b[i] = Math.max(b[i], mix(r0, q, (i - x0) / ((x - x0) || 1))); x0 = x; r0 = q; } } return x => { const i = clamp(Math.floor(x), 0, 138), v = mix(b[i], b[i + 1], clamp(x - i, 0, 1)); return Math.max(d(x), Math.min(v, 13)); }; }
  const off3 = (c, x0) => [[x0 - 1.4, x0 - 3.4, 3, x => c.R(x) + .7]];

  KIND.wind = c => {
    const t = bare(c.m.t), s = look(c, t), es = c.neu, [a, b] = span(c, es), R = radius(es, c.R), th = s.m === "thread", n = clamp(Math.round((a - b) / (PITCH[s.m] || 5)), 2, 15), fr = Math.max(c.L.xHead[0] + 1.5, b - 1.4), W = [[a, b, n, x => R(x) + .4]], T = turnOf(W), g0 = new Grp(c, es, T), gone = c.gone.length ? new Grp(c, c.gone) : null, w0 = th ? go(c.x0, a, c.R) : go(c.x0, fr, c.R), w1 = th ? w0.concat([[a, b, n, x => R(x) + c.tw / 2]]) : w0.concat(fr - 3 > 1 ? [[fr, fr - 2.4, 4, x => c.R(x) + .6]] : [[fr, fr - .8, 4, x => c.R(x) + .6]]), k0 = cnt(w0), kn = cnt(w1), hang = norm(HANG[t] || HANG.body);
    if (!th) c.o.b = s.hex;
    return {dur: [clamp(3.6 + n * .42, 5, 9.5)], box: c.near(b - 26, a + 24), draw(G, g, f) {
      const N = n * L_(f, .16, .84); g0.N = N; if (gone) gone.on = f < .9; if (th) { thr(c, G, w1, k0 * L_(f, 0, .13) + n * L_(f, .16, .84)); return; }
      thr(c, G, w1, k0 * L_(f, .01, .13) + 4 * L_(f, .85, .93)); const cu = P_(f, .93, .985); if (cu >= 1) return; const e = wind(W, N, {per: 20}).end, d = norm(vmix(hang, g.D(e.d, e.x), ease(N / .6))), o = add(c.P(e.p), Y, -90 * cu), l = mix(62, 40, N / n), P = free(o, d, l, mix(.16, .02, ease(N / .6))); strand(G, P, s); if (N > .2) drawPliers(G, P[10], norm(sub(P[10], P[9])), X);
    }};
  };

  KIND.rib = c => {
    const e = c.neu.find(x => x.s && x.s.geo.m && Math.abs(x.s.r[0] - x.s.r[x.s.r.length - 3]) > 6); if (!e) return KIND.wind(c); const s = look(c, "rib"), P = rows(e.s), x1 = P[0][0], x0 = P[P.length - 1][0], g0 = new Grp(c, c.neu, (x, y, z, u) => x == null ? u : (x1 - x) / (x1 - x0)), fr = Math.max(c.L.xHead[0] + 1.5, x0 - 1.6), W = go(c.x0, fr, c.R1).concat([[fr, fr - 1.6, 4, x => c.R(x) + .5]]), k0 = cnt(W) - 4, h = norm(HANG.rib);
    return {dur: DUR.rib, box: c.near(x0 - 26, x1 + 26), draw(G, g, f) { const u = L_(f, .10, .82); g0.N = u; thr(c, G, W, k0 * L_(f, .01, .09) + 4 * L_(f, .84, .92)); const cu = P_(f, .93, .985); if (cu >= 1) return; const q = alongP(P, u), d = norm(vmix(h, g.D(q.d, q.p[0]), ease(u * 14))), o = add(c.P(q.p), Y, -90 * cu), Q = free(o, d, mix(60, 38, u), mix(.14, .02, ease(u * 14))); if (s.look === "flat") { const r = FM.Rng(3); for (let i = -1; i < 2; i++) G.f("flash").add(Q.map(v => add(v, X, i * .45)), .9, shade(lin(s.hex), r(), .3), .9, .5); } else strand(G, Q, s); if (u > .01) drawPliers(G, Q[10], norm(sub(Q[10], Q[9])), X); }};
  };

  KIND.dub = c => {
    const t = bare(c.m.t), s = look(c, t), es = c.neu.filter(e => e.o === c.t || e.o === "thread"), ex = c.neu.filter(e => !es.includes(e)), use = es.length ? es : c.neu, [a, b] = span(c, use), R = radius(use, c.R), n = clamp(Math.round((a - b) / 4.6), 3, 15), W = go(c.x0, a, c.R), n0 = cnt(W), W1 = W.concat([[a, b, n, x => R(x) + .5]]), T = turnOf([[a, b, n]]), g0 = new Grp(c, use, T), g1 = es.length && ex.length ? new Grp(c, ex, (x, y, z, u) => x == null ? u : (x % 5) / 5) : null, gone = c.gone.length ? new Grp(c, c.gone) : null, k = lin(s.hex), fm = s.m === "icedub" ? "ice" : "fur", LN = clamp(16 + (a - b) * .55, 18, 46); c.o.b = s.hex; const tail = [[b, Math.max(c.L.xHead[0] + 1, b - 1.6), 1, x => c.R(x)]];
    return {dur: DUR.dub, box: c.near(b - 22, a + 20, -58, 30), draw(G, g, p) {
      const N = n * L_(p, 2.04, 2.9), tr = n0 * L_(p, .02, .3), put = P_(p, .3, .9), tw = P_(p, 1.06, 1.9), end = p > 2.9; g0.N = N; if (gone) gone.on = p < 2.9; if (g1) { g1.N = L_(p, 2.86, 2.98); g1.on = g1.N > 0; }
      const e = end ? thr(c, G, W1.concat(tail), n0 + n + L_(p, 2.9, 2.97)) : thr(c, G, W1, N > 0 ? n0 + N : tr, {L: Math.max(25, LN * (1 - N / n) + 12)}); if (p < .3 || N >= n - .05) return; const o = c.P(e.p); noodle(G, add(add(o, e.d, N > 0 ? 0 : 3 * (1 - L_(p, 1.9, 2.04))), [14 * (1 - put), 0, 28 * (1 - put)]), e.d, LN * (1 - N / n), {L: LN, n: Math.round(LN * 11), mat: fm, tw, spin: tw * 22, c: k, wide: .85});
    }};
  };

  KIND.loop = (c, twist) => {
    const t = bare(c.m.t), s = look(c, t), es = c.neu, [a, b] = twist ? [c.L.xP + 6, c.L.xP - 4] : span(c, es), R = radius(es, c.R), n = twist ? 1 : clamp(Math.round((a - b) / 4.4), 3, 12), W = [[a, b, n, x => R(x) + .4]], g0 = twist ? null : new Grp(c, es, turnOf(W)), fr = Math.max(c.L.xHead[0] + 1.5, b - 1.6), w0 = go(c.x0, a, c.R), w1 = go(a, fr, c.R), W1 = w0.concat(w1, [[fr, fr - 1.6, 4, x => c.R(x) + .6]]), k0 = cnt(w0), k1 = cnt(w1), k = lin(s.hex), hi = vmix(k, C.white, .3), cdc = /^(cdc|marabou|fur|rabbit)$/.test(s.m), fl = cdc ? 13 : 8.5, r9 = 520; c.o.k = s.hex;
    return {dur: twist ? DUR.twist : DUR.loop, box: c.near(b - 24, a + 20, -70, 30), draw(G, g, p) {
      const N = twist ? 0 : n * L_(p, 2.36, 2.88), tr = L_(p, .02, .16), Lp = 54 * P_(p, .16, .55), tw = P_(p, 2.03, 2.32), ins = P_(p, 1.05, 1.85); if (g0) g0.N = N; thr(c, G, W1, k0 * tr + k1 * L_(p, .55, .95) + (twist ? 0 : 4 * L_(p, 2.9, 2.97))); if (Lp < 1 || p > 2.975 && !twist) return;
      const e = N > 0 ? wind(W, N).end : {p: [a, -c.R(a), 0], d: [0, -1, 0]}, o = c.P(e.p), L = Lp * (1 - .84 * N / n), [A, B, D] = frameOf(e.d), gap = 2.6 * (1 - tw), r = FM.Rng(21), F = G.f(s.m === "brush" || s.m === "icedub" ? "ice" : cdc ? "mara" : "fur");
      for (const q of [1, -1]) { const P = []; for (let j = 0; j <= 50; j++) { const u = j / 50, w = q * (gap * Math.sin(Math.min(1, u * 1.6 + .06) * PI / 2) + .45) * Math.min(1, (1 - u) * 8 + .25), f = tw * u * 46; P.push(add(add(add(o, A, u * L), B, Math.cos(f) * w), D, Math.sin(f) * w)); } cord(G, P, .75); } drawTwist(G, add(add(o, e.d, L), A, 1), e.d);
      if (ins > 0) for (let j = 0; j < r9; j++) { const u = .05 + .86 * r(), q = r(), h = r(), v = r(), l = fl * (.55 + .7 * q); if (q > ins * 1.4 || u < .93 * N / n) continue; const uu = clamp((u - .93 * N / n) / (1 - .93 * N / n), 0, 1), z = add(o, A, uu * L), f = tw * u * 46 + (h - .5) * .7, off = mix((h - .5) * 40, 0, ins); for (const y of [1, -1]) { const d = norm(add(add(mul(B, y * Math.cos(f)), D, y * Math.sin(f)), A, (v - .5) * .5)), st = add(add(z, d, .3), D, off); F.add([st, add(st, d, l * .5), add(add(st, d, l), A, (v - .5) * 2)], f1 => .46 * (1 - .6 * f1), shade(v > .8 ? hi : k, q, .6), .9, v); } }
    }};
  };
  KIND.twist = c => KIND.loop(c, true);

  KIND.palmer = c => {
    const s = look(c, "hackle"), q = c.neu.find(e => e.s && e.s.geo.m), P = q ? rows(q.s) : null, [a, b] = span(c, c.neu), n = c.L.str ? 9 : 9.5, bl = barbLen(c, c.t), g0 = new Grp(c, c.neu, turnOf([[a, b, n]])), fr = Math.max(c.L.xHead[0] + 1.5, b - 2), W = go(c.x0, fr, c.R1).concat([[fr, fr - 1.6, 4, x => c.R(x) + .6]]), k0 = cnt(W) - 4;
    return {dur: DUR.palmer, box: c.near(b - 30, a + 34, -46, 42), draw(G, g, f) { const u = L_(f, .10, .84); g0.N = u * n; thr(c, G, W, k0 * L_(f, .01, .08) + 4 * L_(f, .86, .94)); if (f > .95 || !P) return; const e = alongP(P, u), an = Math.atan2(e.p[2], e.p[1]), rr = Math.hypot(e.p[1], e.p[2]), o = ease(u * 12); plumeAt(c, g, s, e.p[0], rr + .2, an, {L: mix(104, 34, u), bl: bl * mix(.9, 1, u), dir: o < 1 ? norm([.60, .74, .30]) : null, orb: o, open: mix(.8, .95, u), sweep: .4}); }};
  };

  KIND.collar = c => {
    const soft = c.kind === "soft", s = look(c, c.t), [a, b] = span(c, c.neu), n = soft ? 2 : clamp(Math.round((a - b) / 1.9), 4, 7), bl = barbLen(c, c.t), W = [[a, b, n, x => c.R(x) + .5]], q = turnOf(W), ph = .9, g0 = new Grp(c, c.neu, q), z = Math.min(a, 96), tz = z - 1, w = c.tw / 2, W1 = go(c.x0, tz + 2.4, c.R).concat([[tz + 2.4, tz - 2.6, 4, over1(c.R(tz) - w, .6, w)]], go(tz - 2.6, Math.max(c.L.xHead[0] + 1.5, b - 1.4), c.R)), k0 = cnt(go(c.x0, tz + 2.4, c.R)), k1 = k0 + 4, kn = cnt(W1), fx = Math.max(c.L.xHead[0] + 1.5, b - 1.4), W2 = W1.concat([[fx, fx - 1.6, 4, x => c.R(x) + .6]]), C0 = c.P([(a + b) / 2, 0, 0]), D = norm(sub(c.P([a + 5, 0, 0]), c.P([b - 5, 0, 0]))), F = frameOf(D), d0 = norm([.42, .86, .28]), Lf = soft ? 62 : 108;
    return {dur: soft ? DUR.soft : DUR.collar, box: c.uni(c.boxOf(c.neu), c.near(b - 40, a + 40, -46, soft ? 62 : Math.max(62, bl * 1.35))), draw(G, g, p) {
      /* t0 = Einbinden, t1 = Wickeln, t2 = Abbinden */
      const [t0, t1, t2] = soft ? [0, 1, 2] : [2, 3, 4], on = P_(p, t0, t0 + .5), N = n * L_(p, t1 + .05, t1 + .9), ab = L_(p, t2 + .1, t2 + .55); g0.N = N; thr(c, G, W2, k0 * L_(p, t0, t0 + .2) + 4 * L_(p, t0 + .52, t0 + .8) + (kn - k1) * L_(p, t0 + .82, t0 + .98) + 4 * ab);
      const fold = soft ? P_(p, 2.05, 2.6) : 1; pose(g0.M, C0, {D, F, s: [mix(.45, 1, fold), 1, 1]});
      const cu = P_(p, t2 + .56, t2 + .7); if (cu >= 1) return; const e = wind(W, N, {ph}).end, o = ease(N / .5), up = 1 - on, off = [up * (soft ? 0 : -12), up * 40 - 90 * cu, up * 34], strip = soft ? 1 : P_(p, 1.1, 1.85);
      plumeAt(c, g, s, e.x, c.R(e.x) + .5, e.f, {off, L: mix(Lf, 26, N / n), bl, dir: o < 1 ? d0 : null, orb: o, sweep: .12});
      /* Flaum am unteren Kiel, wird abgestreift */
      if (strip < 1) { const r = FM.Rng(6), M = G.f("mara"), oo = add(c.P(e.p), off), nn = norm([-d0[1], d0[0], .1]); for (let j = 0; j < 130; j++) { const v = -15 + 14 * r(), k = r(), h = r(), sd = j % 2 ? 1 : -1, of = strip * (30 + 40 * k), q0 = add(add(add(oo, d0, v), nn, sd * of * .2), Y, -of), Q = [q0]; for (let l = 1; l < 5; l++) Q.push(add(add(add(q0, nn, sd * l * 3.6), d0, l * (1.4 + h)), Z, Math.sin(l * 1.7 + k * 9) * 1.6)); M.add(Q, .36, shade(C.grey, k, .4), .8, h); } G.f("quill").add([add(oo, d0, -16), oo], .9, C.cream, 1); }
    }};
  };
  KIND.soft = KIND.collar;

  KIND.para = c => {
    const s = look(c, "hackle"), L = c.L, n = 4, ax = [[L.xP, 0, 0], Y, X, Z], T = turnOf([[L.yP + .4, L.yP - 4.2, n]]), g0 = new Grp(c, c.neu, (x, y, z, u) => x == null ? 0 : T(y, x - L.xP, z)), bl = barbLen(c, c.t), cdc = s.m === "cdc" || s.m === "marabou", fr = L.xP - 5, W = go(c.x0, fr, c.R1).concat([[fr, fr - 2, 4, x => c.R1(x) + .5]]), k0 = cnt(W) - 4, WH = [[L.yP + .4, L.yP - 4.2, n, 2.9]], ph = 1.1 + PI / 2, d0 = PARA;
    return {dur: DUR.para, box: c.uni(c.boxOf(c.neu), c.near(L.xP - 40, L.xP + 40, -40, 40)), draw(G, g, f) {
      const N = n * L_(f, .10, .80); g0.N = N; thr(c, G, W, k0 * L_(f, .01, .08) + 4 * L_(f, .84, .93)); const cu = P_(f, .94, .99); if (cu >= 1) return; const e = wind(WH, N, {ax, ph}).end, o = ease(N / .4), off = [0, -90 * cu, 0];
      if (cdc) { const a = add(c.P(e.p), off), d = norm(vmix([.2, -.95, .2], g.D(e.d, L.xP), o)), P = free(a, d, mix(48, 16, N / n), .02); strand(G, P, {look: "fz", fm: "mara", fl: 14, mat: "thread", hex: s.hex, key: "cl", m: "cdc"}); drawTwist(G, P[10], d); } else plumeAt(c, g, s, e.x, 2.9, e.f, {ax: [add(ax[0], off), Y, X, Z], L: mix(76, 22, N / n), bl: bl * .92, dir: o < 1 ? d0 : null, orb: o, face2: flat(e), sweep: .06});
    }};
  };

  KIND.spin = c => {
    const s = look(c, c.t), core = c.neu.filter(e => e.s && e.s.mat !== "thread"), hr = c.neu.filter(e => e.b), th = c.neu.filter(e => e.s && e.s.mat === "thread"), [a, b] = span(c, hr.length ? hr : core), nb = a - b > 34 ? 4 : 3, wd = (a - b) / nb, B = [], k = lin(s.hex), dc = r => f => shade(mul(k, .9), r, .5);
    for (let j = 0; j < nb; j++) { const x1 = a - j * wd, x0 = x1 - wd, xm = (x0 + x1) / 2, A = c.P([xm, 0, 0]), D = norm(sub(c.P([xm + 4, 0, 0]), c.P([xm - 4, 0, 0]))); B.push({x: xm, A, D, F: frameOf(D), g: new Grp(c, hr.filter(e => { const x = e.b.r[e.v0 * 3]; return (x > x0 || j === nb - 1) && (x <= x1 || j === 0); }))}); }
    const g1 = new Grp(c, core, (x, y, z, u) => x == null ? u * nb : (a - x) / wd), gt = new Grp(c, th, (x, y, z, u) => x == null ? u : .5), R = radius(core, c.R), w = c.tw / 2, xt = Math.max(c.L.xHead[0] + 1.5, b - 1.5);
    return {dur: DUR.spin, box: c.near(b - 26, a + 26, -44, 34), draw(G, g, p) {
      const cut = P_(p, 3.05, 3.8), done = p < 2 ? L_(p, 1.02, 1.95) : 1 + (nb - 1) * L_(p, 2.04, 2.95), W = go(c.x0, a, c.R); let n = 0;
      B.forEach((q, j) => { const z = q.x; W.push(...go(j ? B[j - 1].x : a, z + 1, c.R)); const k0 = cnt(W); W.push([z + 1, z - 1, 3, c.R]); const u = clamp(done - j, 0, 1); if (u > 0) n = mix(k0 - 1, k0, L_(u, 0, .2)) + 3 * L_(u, .2, .8); const fl = P_(u, .45, .85), r = clamp(cut * 1.6 - j * .16, 0, 1); q.g.on = u > .45; pose(q.g.M, q.A, {D: q.D, F: q.F, rx: (1 - fl) * 5, s: [mix(1.25, 1, r), mix(.5, mix(1.85, 1, ease(r)), fl), mix(.5, mix(1.85, 1, ease(r)), fl)]});
        /* Büschel, das gerade festgezogen wird */
        const m1 = p < 1 && j === 0 ? P_(p, .1, .85) : 1, vis = j === 0 ? p < 1 || u < .7 : u > 0 && u < .7; if (vis) { const y = j === 0 ? 40 * (1 - m1) : 34 * (1 - P_(u, 0, .22)); hair(g, {n: 150, at: [z, y, 0], rb: 3.2, r0: c.R(z), wst: .15 + .85 * P_(u, .3, .6), Lt: 17, Lb: 17, fl: mix(.04, 1.1, P_(u, .35, .7)), sp: P_(u, .4, .7), rot: 2.4, c: dc, w: .8, mat: "deer", cut: 1, zt: 1.2, zb: 1.2, seed: 50 + j}); } });
      g1.N = done >= nb - .02 ? Infinity : done - .1; g1.on = done > .5; gt.on = p > 3.8; W.push(...go(B[nb - 1].x - 1, xt, c.R)); if (p > 2.95) n = cnt(W); thr(c, G, W, n || cnt(go(c.x0, a, c.R)) * L_(p, .6, 1));
      if (cut > 0 && cut < 1) { const F = G.f("deer"), r = FM.Rng(77); for (let j = 0; j < 80; j++) { const x = mix(b, a, r()), h = r() * TAU, q = r(), v = clamp((cut * 1.6 - (a - x) / (a - b) * .5) * 1.4, 0, 1); if (v <= 0 || v >= 1) continue; const rr = R(x) * 1.7 + 8 * v, z = c.P([x, rr * Math.cos(h), rr * Math.sin(h)]), d = norm([q - .5, Math.cos(h + v * 5), Math.sin(h + v * 5)]); z[1] -= 60 * v * v; F.add([z, add(z, d, 5)], .85, shade(k, q, .5), 1, q); } }
    }};
  };

  KIND.eyes = c => {
    const th = c.neu.filter(e => e.s && e.s.mat === "thread"), ob = c.neu.filter(e => !th.includes(e)), P = th.length ? rows(th[0].s, true) : null, g0 = new Grp(c, ob), g1 = new Grp(c, th, (x, y, z, u) => x == null ? u : .5), r = c.rng(c.t), xe = r ? r.m : 14, W = go(c.x0, xe + 4, c.R), n = cnt(W), a = P ? P[0] : [xe, 0, 0];
    return {dur: DUR.eyes, box: c.near(xe - 34, xe + 46), draw(G, g, p) {
      const m1 = P_(p, .35, .92), u = .72 * L_(p, 1.05, 1.95) + .28 * L_(p, 2.05, 2.6), gl = P_(p, 2.66, 2.8), q = P_(p, 2.8, 2.96); g0.on = m1 > 0; g0.M.makeTranslation(0, 44 * (1 - m1), 26 * (1 - m1)); g1.N = u; g1.on = u > 0; if (u <= 0 || !P) { thr(c, G, W, n * L_(p, 0, .3)); return; } cord(G, wind(W, n).pts.map(c.P), c.tw);
      const e = alongP(P, u), o = c.P(e.p), d = u >= 1 || p < 2.05 && u >= .72 ? [0, -1, 0] : g.D(e.d, e.p[0]), z = add(o, d, 26); cord(G, [o, vmix(o, z, .5), z], .85); drawBob(G, add(z, d, -1.5), d); if (gl > 0) drop(G, add(c.P([xe, 0, 0]), Y, mix(30, 5, gl)), mix(1.8, 2.2, q), mix(1, 1.8, q));
    }};
  };

  KIND.whip = c => {
    const L = c.L, th = c.neu, vr = th.filter(e => e.s && e.s.mat === "varnish"), hd = th.filter(e => !vr.includes(e)), h = L.xHead, a = clamp(h[1] - .4, h[0] + 2, h[0] + 9), b = h[0] + .6, R = radius(hd, c.R), W = go(c.x0, a, c.R).concat([[a, b, 7, x => mix(c.R(x), R(x), .5)], [b, a, 6, x => R(x) + .15]]), n0 = cnt(W) - 13, n = cnt(W), T = turnOf([[a, b, 13]]), g0 = new Grp(c, hd, T), g1 = new Grp(c, vr), hy = x => R(x) + .4, fin = c.i === c.list.length - 1, bd = !c.rear && (c.slot("bead") || {enabled: false}).enabled !== false;
    return {dur: fin ? [3, 6.5, 7] : DUR.whip, box: c.near(-26, 52, -46, 26), w: 92, draw(G, g, p) {
      const N = n0 * L_(p, .02, .16) + 13 * L_(p, .2, .8); g0.N = 13 * L_(p, .2, .8) + (p > .8 ? 1 : 0); const lk = P_(p, 2.74, 2.86); g1.on = p > 2.86; if (p < 1.02) { thr(c, G, W, N, {L: mix(25, 46, P_(p, .82, .99))}); return; }
      const e0 = wind(W, n).end; cord(G, wind(W, n).pts.map(c.P), c.tw);
      /* Whip Finisher: Dreieck aus Faden, fünf Windungen über das Ende, dann zuziehen und abschneiden */
      const u = 5 * L_(p, 1.22, 1.92), form = P_(p, 1.02, 1.2), pull = P_(p, 2.06, 2.45), cut = P_(p, 2.52, 2.7), W2 = [[a - .3, b + .4, 5, x => hy(x) + .35]], v = wind(W2, u), f = v.end, w = c.P(f.p); cord(G, v.pts.map(c.P), c.tw); const l = mix(1.5, 26, form) * (1 - pull), A = add(add(w, g.D(f.d, f.x), l), g.D(f.u, f.x), 2 * (1 - pull)), bk = c.P([a - .2, hy(a) * .9, -.4]);
      if (pull < .985) { const dA = norm(sub(A, c.P([b, 0, 0]))); cord(G, cat([w, vmix(w, A, .5), A, add(vmix(A, bk, .5), X, 2.6 * (1 - pull)), bk], 5), .75); if (pull < .7) drawHook(G, add(A, dA, .4), dA, X); }
      if (cut < 1) { const y = -100 * cut * cut, d = bd ? norm([.1, -.98, .16]) : norm([-.62, -.75, .2]), s0 = c.P([b, bd ? .5 : hy(b), bd ? hy(b) : 0]), s1 = bd ? c.P([b - .2, -hy(b), 2]) : c.P([-4, 2.5, 2]), q = add(s1, d, 20 + 12 * pull); cord(G, cat([bk, s0].map(z => add(z, Y, y)).concat([add(s1, Y, y), add(q, Y, y)]), 5), .8); drawBob(G, add(q, Y, y), d); } if (lk > 0 && lk < 1) drop(G, add(c.P([(a + b) / 2, hy(a), 0]), Y, mix(24, 0, lk)), 1.7, 1);
    }};
  };

  KIND.fold = c => {
    const sh = c.m.fold === "shell", x = c.m, main = folder(c, x), t = c.t, keep = c.neu.filter(e => !(sh ? e.u === "shell" : e.o === t && !(e.s && e.s.mat === "thread"))), th = keep.filter(e => e.s && e.s.mat === "thread"), ot = keep.filter(e => !th.includes(e)), g1 = th.length ? new Grp(c, th, (x, y, z, u) => x == null ? u : .5) : null, up = ot.length ? axis(ot.filter(e => e.b).length ? ot.filter(e => e.b) : ot) : null, g2 = ot.length ? new Grp(c, ot) : null, fr = Math.max(c.L.xHead[0] + 2, c.front(x)), W = go(c.x0, fr + 1.4, c.R1).concat([[fr + 1.4, fr - 1.6, 5, y => Math.max(2.6, c.R1(fr) * .7) + c.tw / 2]]), n = cnt(W), F = up && frameOf(up.D), was = c.pend.length, bx = c.boxOf(c.neu);
    /* Material, das hier erst aufliegt, war schon hinten eingebunden; liegt es noch nicht dort, kommt es von oben */
    const tied = c.list.some((y, j) => j < c.i && (sh ? y.hang === "shell" : kindOf(y) === "hang" && bare(y.t || "") === bare(x.t)));
    return {dur: DUR.fold, box: c.uni(bx, c.near(fr - 24, Math.min(main.a + 30, 120), -42, 34)), draw(G, g, f) { const q = P_(f, .12, .52), k = L_(f, .55, .85); main.set(q, tied ? 0 : 1 - P_(f, 0, .12)); if (g1) { g1.N = k; g1.on = k > 0; } if (g2) { const s = P_(f, .6, .86); g2.on = f > .5; pose(g2.M, up.C, {w: up.D[1] > .6 ? (1 - s) * 1.3 : 0, D: up.D, F, s: [mix(.4, 1, s), mix(.35, 1, s), mix(.35, 1, s)]}); } thr(c, G, W, (n - 5) * L_(f, .02, .1) + 5 * k); }};
  };

  KIND.back = c => {
    const th = c.neu.filter(e => e.s && e.s.mat === "thread"), es = c.neu.filter(e => !th.includes(e)), a = axis(es.filter(e => e.b).length ? es.filter(e => e.b) : es), hd = bare(c.m.t) === "head", hr = es.filter(e => e.b), so = es.filter(e => e.s), A = hd ? c.P([c.L.xHead[0] + 1, 0, 0]) : a.C, g0 = new Grp(c, hd ? hr : es), g2 = hd ? new Grp(c, so, (x, y, z, u) => x == null ? u : clamp(x / 40, 0, 1)) : null, g1 = new Grp(c, th, (x, y, z, u) => x == null ? u : .5), r = c.rng(c.t), z = hd ? (r ? r.b : 26) - 2 : c.zone(c.m), W = go(c.x0, z + 1.5, c.R1).concat([[z + 1.5, z - 1.5, 5, x => c.R1(x) + (hd ? 3 : 1)]]), n = cnt(W), D = norm(sub(c.P([30, 0, 0]), c.P([0, 0, 0]))), F = frameOf(D);
    return {dur: DUR.back, box: c.fw ? c.near(-70, 90, -60, 66) : c.uni(c.boxOf(c.neu), c.near(-30, 60)), draw(G, g, f) { const q = P_(f, .1, .55), k = L_(f, .58, .88); if (c.fw) c.fw.forEach(b => c.lean(b, q, .5)); /* wie ein Schirm, der umklappt: Spitzen zeigen erst nach vorn, dann nach hinten */ if (hd) pose(g0.M, A, {D, F, s: [mix(-1.05, 1, q), 1 + 1.5 * Math.sin(q * PI), 1 + 1.5 * Math.sin(q * PI)]}); else pose(g0.M, A, {w: (1 - q) * 2.6, D: a.D, F: frameOf(a.D), s: [1, mix(.5, 1, q), mix(.5, 1, q)]}); if (g2) { g2.N = L_(f, .7, .95); g2.on = f > .7; } g1.N = k; g1.on = k > 0; thr(c, G, W, (n - 5) * L_(f, .02, .1) + 5 * k); }};
  };

  /* Harz oder Lack: ein Tropfen läuft an der Nadel entlang über das Teil */
  KIND.coat = c => {
    const [a, b] = span(c, c.neu), R = radius(c.neu, c.R1), g0 = new Grp(c, c.neu, (x, y, z, u) => x == null ? u : (a - x) / (a - b)), last = c.i === c.list.length - 1; return {dur: DUR.coat, box: c.near(b - 30, a + 26), draw(G, g, f) { const u = L_(f, .16, .82), x = mix(a, b, u); g0.N = u * 1.02; g0.on = u > 0; if (!last && !c.list.slice(0, c.i).some(y => y.tech === "whip" && !/^r\./.test(y.t))) thr(c, G, [], 0); const up = 40 * (1 - P_(f, 0, .14)) + 50 * P_(f, .86, .97); if (f > .95) return; const o = add(c.P([x, R(x) + .8, .6]), Y, up), d = norm([.35, .9, .25]); G.s("steel").tube([o, add(o, d, 20), add(o, d, 46)], .55, 10); G.s("wood").tube([add(o, d, 46), add(o, d, 84)], 2.4, 14); G.sol("resin", {mat: "glass", color: "#d9e6ea"}).add(FM.ball([0, 0, 0], 1), [o, mul(X, 2.6), mul(Y, 1.7), mul(Z, 2.2)]); }};
  };

  KIND.stick = c => { const S = [1, -1].map(s => { const es = c.neu.filter(e => { const r = e.b ? e.b.p : e.s.geo.p, v = e.b ? e.v0 * 3 + 2 : 2; return s > 0 ? r[v] >= 0 : r[v] < 0; }); return {s, g: new Grp(c, es)}; }), r = c.rng(c.t), x = r ? r.m : 12, cut = c.list.slice(0, c.i).some(y => y.tech === "whip" && !/^r\./.test(y.t)); return {dur: DUR.stick, box: c.near(x - 40, x + 50, -40, 30), draw(G, g, f) { S.forEach((q, j) => { const u = P_(f, .08 + .34 * j, .42 + .34 * j); q.g.on = u > 0; q.g.M.makeTranslation(0, 22 * (1 - u), q.s * 46 * (1 - u)); }); if (!cut) thr(c, G, [], 0); }}; };

  KIND.rear = c => { const g0 = new Grp(c, c.neu.filter(e => !(e.s && e.s.mat === "thread" && !e.s.rear))), W = go(c.x0, 97, c.R).concat([[97, 86, 9, x => c.R(x) + 1.1], [86, 96, 8, x => c.R(x) + 1.6]]), n = cnt(W) - 17; return {dur: DUR.rear, box: c.uni(c.boxOf(c.neu), c.near(60, 100)), draw(G, g, f) { const u = P_(f, .04, .42); g0.M.makeTranslation(110 * (1 - u), -16 * Math.sin(u * PI) * (1 - u), 0); thr(c, G, W, n * L_(f, .3, .44) + 17 * L_(f, .48, .92)); }}; };

  /* Hechel an der Fadenschlaufe hinauf und wieder herunter */
  KIND.up = c => {
    const L = c.L, e = L.xC[1] - .8, so = c.neu.filter(x => x.s), fb = c.neu.filter(x => x.b); let y1 = 10; for (const x of fb) y1 = Math.max(y1, x.b.r[x.v0 * 3 + 1]); const lp = so.filter(x => { const r = x.s.r; let m = 0; for (let i = 1; i < r.length; i += 3) m = Math.max(m, r[i]); return m > y1 + 8; }), g0 = new Grp(c, lp), n = 9, bi = (x, y, z, u) => x == null ? u * n : clamp((y - 1.6) / (y1 - 1.6), 0, 1) * n, g1 = new Grp(c, fb.concat(so.filter(x => !lp.includes(x))), bi), s = look(c, "hackle"), bl = barbLen(c, c.t), W = go(c.x0, e, c.R), k = cnt(W);
    return {dur: DUR.up, box: c.uni(c.boxOf(c.neu), c.near(e - 40, e + 40)), draw(G, g, f) { const a = P_(f, .02, .22), N = n * L_(f, .34, .86), u = N / n, A = c.P([e, 0, 0]); pose(g0.M, A, {D: Y, F: [Y, X, Z], s: [Math.max(.01, a), 1, 1]}); g0.on = a > 0; g1.N = N; thr(c, G, W, k * L_(f, 0, .06)); if (f > .2 && f < .9) { const on = P_(f, .2, .32), y = mix(1.8, y1, u), q = wind([[1.8, y1, n, 1.4]], N, {ax: [[e, 0, 0], Y, X, Z]}).end; plumeAt(c, g, s, y, 1.4, q.f, {ax: [[e, 0, 0].map((v, i) => v + [0, 34, 26][i] * (1 - on)), Y, X, Z], L: mix(92, 26, u), bl: bl * .9, orb: 1, face2: flat(q)}); } }};
  };
  /* … und mit der Schlaufe nach vorn über den Brustkorb gezogen */
  KIND.over = c => {
    if (!c.gone.length) return c.neu.some(e => e.s && e.s.geo.m) ? KIND.palmer(c) : KIND.collar(c); const L = c.L, e = L.xC[1] - .8, A = c.P([e, 1.6, 0]), r = FM.Rng(8), g0 = new Grp(c, c.gone), g1 = new Grp(c, c.neu, (x, y, z, u) => x == null ? .5 : r()), fr = L.xC[0], W = go(c.x0, fr + 1.4, c.R1).concat([[fr + 1.4, fr - 1.4, 5, x => c.R1(fr) * .7 + c.tw]]), n = cnt(W); return {dur: DUR.over, box: c.uni(c.boxOf(c.neu.concat(c.gone)), c.near(0, e + 40)), draw(G, g, f) { const q = P_(f, .12, .52); pose(g0.M, A, {w: q * 1.5, D: Y, F: [Y, X, Z], s: [mix(1, .9, q), 1, 1]}); g0.on = f < .56; g1.N = L_(f, .42, .56); g1.on = f > .42; thr(c, G, W, (n - 5) * L_(f, .02, .1) + 5 * L_(f, .58, .86)); }};
  };

  return {stage, kindOf, sets, steps: m => { const k = kindOf(m); return k === "stack" ? 3 : (m.tech === "para" && k === "hang" ? 1 : m.tech === "palmer" && k === "hang" ? 2 : DUR[k].length); }, model};
})();
