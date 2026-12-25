"use strict";
/* 3D-Ansicht des Fliegen-Baukastens (three.js wird erst bei Bedarf geladen).
   Nutzt dieselbe Geometrie wie die 2D-Ansicht (FBDraw.layout / FBDraw.hookGeom): Einheiten sind Pixel, x nach rechts, y nach oben, z zum Betrachter. */
const FB3D = (function () {
  const T = window.THREE, PI = Math.PI;
  const D = { layout: b => FBDraw.layout(b), hookGeom: h => FBDraw.hookGeom(h), colorOf: i => FBDraw.colorOf(i), shade: (h, f) => FBDraw.shade(h, f) };
  const V = (x, y, z) => new T.Vector3(x, y, z || 0);
  const hexOf = id => (D.colorOf(id) || {}).hex || "#888888";
  const shd = (h, f) => D.shade(h, f);
  const C = h => new T.Color(h);
  const seed = n => { let a = n >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  let ctx = null, sig = "";

  /* ---------- Texturen (zwischengespeichert) ---------- */
  const texCache = {};
  function ctex(key, w, h, draw, rx, ry) {
    if (!texCache[key]) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; texCache[key] = t; }
    const t = texCache[key]; if (rx) t.repeat.set(rx, ry || 1); return t;
  }
  const noiseTex = (hex, spread, n) => ctex("n" + hex + spread + n, 128, 128, (g, w, h) => { const r = seed(hex.length * 977 + n); g.fillStyle = hex; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { g.strokeStyle = shd(hex, (r() - 0.5) * spread); g.globalAlpha = 0.35 + r() * 0.5; g.lineWidth = 0.8 + r() * 1.6; const x = r() * w, y = r() * h, a = r() * 6.28, l = 3 + r() * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  const wrapTex = (hex, rep) => ctex("w" + hex, 16, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, shd(hex, -0.45)); gr.addColorStop(0.18, shd(hex, 0.05)); gr.addColorStop(0.55, shd(hex, 0.38)); gr.addColorStop(1, shd(hex, -0.3)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, rep, 1);
  const peacockTex = hex => ctex("p" + hex, 128, 128, (g, w, h) => { const r = seed(31); g.fillStyle = shd(hex, -0.25); g.fillRect(0, 0, w, h); const cs = ["#2f9a6a", "#6a3fa0", "#b08a3a", "#1d6f55", "#3c6bb5"]; for (let i = 0; i < 700; i++) { g.strokeStyle = cs[i % 5]; g.globalAlpha = 0.4 + r() * 0.5; g.lineWidth = 0.8 + r() * 1.4; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 12, y + (r() - 0.5) * 12); g.stroke(); } });
  const bandTex = (hex, rep) => ctex("b" + hex, 64, 16, (g, w, h) => { g.fillStyle = shd(hex, 0.12); g.fillRect(0, 0, w, h); g.fillStyle = shd(hex, -0.62); g.fillRect(0, 0, w * 0.34, h); g.fillStyle = shd(hex, -0.3); g.fillRect(w * 0.34, 0, w * 0.1, h); }, rep, 1);
  const featherTex = hex => ctex("f" + hex, 64, 128, (g, w, h) => { const r = seed(5); g.fillStyle = shd(hex, -0.05); g.globalAlpha = 0.6; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    for (let y = h; y > 0; y -= 1.6) for (const sd of [-1, 1]) { g.strokeStyle = shd(hex, (r() - 0.5) * 0.5 + (y < h * 0.25 ? 0.1 : 0)); g.globalAlpha = 0.85; g.lineWidth = 1.1; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + sd * w * 0.52, y - 17 - r() * 5); g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = shd(hex, -0.5); g.lineWidth = 1.6; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke(); });

  /* ---------- Faserbündel (alle Fasern eines Typs in einem Mesh) ---------- */
  function Acc() { this.p = []; this.c = []; this.i = []; }
  Acc.prototype.strand = function (pts, w0, w1, c0, c1, rnd) {
    const n = pts.length, base = this.p.length / 3, ref = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], tg = b.clone().sub(a).normalize();
      let wd = tg.clone().cross(ref); if (wd.lengthSq() < 1e-6) wd = V(0, 0, 1); wd.normalize();
      const fr = k / (n - 1), w = 1.5 * (w0 + (w1 - w0) * fr) / 2, q = pts[k], cc = c0.clone().lerp(c1, fr);
      this.p.push(q.x - wd.x * w, q.y - wd.y * w, q.z - wd.z * w, q.x + wd.x * w, q.y + wd.y * w, q.z + wd.z * w); this.c.push(cc.r, cc.g, cc.b, cc.r, cc.g, cc.b);
      if (k < n - 1) { const i0 = base + k * 2; this.i.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2); }
    }
  };
  Acc.prototype.mesh = function (opt) {
    if (!this.p.length) return null; opt = opt || {};
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals();
    return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: opt.rough == null ? 0.82 : opt.rough, metalness: opt.metal || 0, transparent: opt.op != null && opt.op < 1, opacity: opt.op == null ? 1 : opt.op }));
  };
  // Faser: Start, Richtung (Einheitsvektor), Länge, Krümmung (Vektor, wirkt quadratisch)
  const fibPts = (b, d, len, bend, n) => { const a = []; n = n || 3; for (let k = 0; k <= n; k++) { const f = k / n; a.push(b.clone().add(d.clone().multiplyScalar(len * f)).add(bend ? bend.clone().multiplyScalar(len * f * f) : V())); } return a; };

  function envMap(renderer) {
    const pm = new T.PMREMGenerator(renderer), sc = new T.Scene();
    const sky = new T.Mesh(new T.SphereGeometry(50, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })), pa = sky.geometry.attributes.position, cols = [];
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) / 50, c = C("#4d5862").lerp(C("#c9c3b8"), Math.max(0, y) * 0.9 + 0.1); if (y < -0.2) c.lerp(C("#2a2724"), 0.7); cols.push(c.r, c.g, c.b); }
    sky.geometry.setAttribute("color", new T.Float32BufferAttribute(cols, 3)); sc.add(sky);
    [[10, 24, 16, 14, 8], [-22, 8, 12, 8, 14], [0, 6, -26, 20, 6]].forEach(q => { const m = new T.Mesh(new T.BoxGeometry(q[3], q[4], 1), new T.MeshBasicMaterial({ color: 0xffffff })); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); sc.add(m); });
    const rt = pm.fromScene(sc, 0.03); pm.dispose(); return rt.texture;
  }

  /* ---------- Aufbau ---------- */
  function buildFly(build) {
    const L = D.layout(build), { hk, H, at } = L, grp = new T.Group(), rnd = seed(11);
    const frame = u => { const p = at(u), a = p.a; return { o: V(p.x, -p.y, 0), t: V(Math.cos(a), -Math.sin(a), 0), up: V(Math.sin(a), Math.cos(a), 0), z: V(0, 0, 1) }; };
    const P = (u, r, ph) => { const f = frame(u); return f.o.clone().add(f.up.clone().multiplyScalar(r * Math.cos(ph))).add(f.z.clone().multiplyScalar(r * Math.sin(ph))); };
    const add = m => { if (m) grp.add(m); return m; };
    const mat = (hex, o) => { o = o || {}; return new T.MeshStandardMaterial(Object.assign({ color: C(hex), roughness: 0.7, metalness: 0.05 }, o)); };
    const fin = { blacknickel: ["#2b2f34", 0.88, 0.3], bronze: ["#a8772f", 0.85, 0.32], nickel: ["#c9ced3", 1, 0.18] }[L.hookS.style || (/^(scud|jig)$/.test(L.hookS.material) ? "blacknickel" : "bronze")] || ["#2b2f34", 0.88, 0.3];
    const hookMat = mat(fin[0], { metalness: fin[1], roughness: fin[2] });
    const lathe = (uA, uB, radFn, o) => { o = o || {}; const N = o.n || 56, M = o.m || 32, ph0 = o.ph0 == null ? 0 : o.ph0, ph1 = o.ph1 == null ? PI * 2 : o.ph1, pos = [], uv = [], idx = [], rn = seed(3);
      for (let i = 0; i <= N; i++) { const t = i / N, f = frame(uA + (uB - uA) * t), r = Math.max(0.3, radFn(t) * (o.scale || 1) + (o.add || 0));
        for (let j = 0; j <= M; j++) { const a = ph0 + (ph1 - ph0) * j / M, nz = o.noise ? 1 + (rn() - 0.5) * o.noise : 1, q = f.o.clone().add(f.up.clone().multiplyScalar(r * nz * Math.cos(a))).add(f.z.clone().multiplyScalar(r * nz * Math.sin(a))); pos.push(q.x, q.y, q.z); uv.push(t, j / M); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const tube = (pts, r, material, seg) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg || Math.max(12, pts.length * 3), r, 8, false), material);
    const sphere = (p, r, material, sc) => { const m = new T.Mesh(new T.SphereGeometry(r, 28, 20), material); m.position.copy(p); if (sc) m.scale.set(sc[0], sc[1], sc[2]); return m; };

    /* Haken */
    { const g = D.hookGeom(hk), w = g.w, wp = g.wire.map(q => V(q[0], -q[1], 0));
      add(tube(wp, w * 0.52, hookMat, wp.length * 3));
      const tb = V(g.tb.x, -g.tb.y, 0), tp = V(g.tip.x, -g.tip.y, 0), dir = tp.clone().sub(tb), len = dir.length(), cone = new T.Mesh(new T.ConeGeometry(w * 0.52, len, 12), hookMat);
      cone.position.copy(tb.clone().add(tp).multiplyScalar(0.5)); cone.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); add(cone);
      const ring = new T.Mesh(new T.TorusGeometry(g.er, w * 0.48, 10, 36), hookMat); ring.position.set(g.ec.x, -g.ec.y, 0); add(ring);
      if (g.eo > 1) add(tube([V(g.st.x, -g.st.y, 0), V(g.ec.x + g.er * Math.cos(g.ang), -(g.ec.y + g.er * Math.sin(g.ang)), 0)], w * 0.5, hookMat, 4)); }

    /* Bindefaden-Unterlage */
    { const pts = []; for (let i = 0; i <= 24; i++) pts.push(frame(0.03 + 0.96 * i / 24).o); add(tube(pts, (H.w + 3.2) / 2, mat(L.thHex, { roughness: 0.6, bumpMap: wrapTex("#888888", 70), bumpScale: 1.5, map: wrapTex(L.thHex, 70) }), 60)); }

    /* Beschwerung */
    if (L.weight && L.weight.material !== "dumbbell") { const pts = []; for (let i = 0; i < 14; i++) pts.push(frame(0.24 + 0.52 * i / 13).o); add(tube(pts, H.w * 0.5 + L.wAdd * 0.9, mat(L.weight.material === "lead" ? "#585d63" : "#8e949a", { metalness: 0.6, roughness: 0.4 }), 40)); }

    /* Körper */
    const bodyHex = L.bodyS ? hexOf(L.bodyS.color) : "#888";
    const fuzzy = m => m === "dubbing_syn" || m === "dubbing_nat" || m === "chenille";
    const surf = (m, hex) => { const o = { roughness: 0.9, metalness: 0.02 };
      if (fuzzy(m)) { o.map = noiseTex(hex, m === "chenille" ? 0.45 : 0.55, 700); o.bumpMap = o.map; o.bumpScale = 1.2; o.roughness = 1; }
      else if (m === "floss") { o.map = wrapTex(hex, 46); o.roughness = 0.32; o.metalness = 0.1; }
      else if (m === "tinsel") { o.map = wrapTex(hex, 40); o.roughness = 0.22; o.metalness = 0.9; }
      else if (m === "peacock") { o.map = peacockTex(hex); o.roughness = 0.42; o.metalness = 0.35; }
      else if (m === "pheasant") { o.map = bandTex(hex, 14); o.roughness = 0.75; }
      else if (m === "foam") o.roughness = 0.5; else if (m === "rubber") o.roughness = 0.18;
      const textured = !!o.map;
      return (m === "foam" || m === "rubber") ? new T.MeshPhysicalMaterial(Object.assign({ color: C(hex), clearcoat: m === "rubber" ? 1 : 0.35, clearcoatRoughness: 0.2 }, o)) : new T.MeshStandardMaterial(Object.assign({ color: textured ? 0xffffff : C(hex) }, o)); };
    const fuzz = (uA, uB, radFn, m, hex, acc, n, sc) => { const FZ = { dubbing_syn: [3, 6, 0.8], dubbing_nat: [4, 9, 0.9], chenille: [5, 10, 1.1], peacock: [4, 8, 0.7], pheasant: [6, 14, 0.8] }[m]; if (!FZ) return;
      for (let i = 0; i < n; i++) { const t = rnd(), u = uA + (uB - uA) * t, f = frame(u), r = radFn(t) * (sc || 1), ph = rnd() * PI * 2, out = f.up.clone().multiplyScalar(Math.cos(ph)).add(f.z.clone().multiplyScalar(Math.sin(ph))), base = f.o.clone().add(out.clone().multiplyScalar(r * 0.92));
        const dir = out.clone().multiplyScalar(m === "pheasant" ? 0.25 : m === "peacock" ? 1 : 0.8).add(f.t.clone().multiplyScalar(m === "peacock" ? 0.15 : m === "pheasant" ? 1 : 0.55)).normalize(), len = FZ[0] + rnd() * (FZ[1] - FZ[0]);
        const cc = C(shd(hex, (rnd() - 0.5) * (m === "dubbing_nat" ? 0.55 : 0.3))); acc.strand(fibPts(base, dir, len, f.t.clone().multiplyScalar(0.15 * (rnd() - 0.2)), 2), FZ[2], 0.25, cc, cc, rnd); } };
    if (L.bodyS && L.bodyOn && L.shp !== "worm") { const m = L.bodyS.material, rf = t => L.bodyRt(t);
      add(new T.Mesh(lathe(L.uR, L.uF, rf, { noise: fuzzy(m) ? 0.1 : 0 }), surf(m, bodyHex)));
      const fa = new Acc(); fuzz(L.uR, L.uF, rf, m, bodyHex, fa, m === "dubbing_nat" ? 420 : m === "chenille" ? 520 : m === "peacock" ? 240 : m === "pheasant" ? 130 : 260); add(fa.mesh({ rough: 1 }));
      const sh = L.bodyS.shell ? hexOf(L.bodyS.shell) : ({ beetle: "#1c1c1c", foam: "#e0b030", hump: "#a8794a", scud: "#c8b890", isopod: "#9a9ea4" })[L.shp];
      const SH = { beetle: [0.62, 1], foam: [0.5, 1], scud: [0.5, 0.55], isopod: [0.56, 0.62] }[L.shp];
      if (SH) { const th = Math.acos(1 - 2 * SH[0]); add(new T.Mesh(lathe(L.uR, L.uF, rf, { ph0: -th, ph1: th, scale: 1.045, add: 0.4, m: 40 }), new T.MeshPhysicalMaterial({ color: C(sh), roughness: L.shp === "beetle" ? 0.15 : 0.45, clearcoat: L.shp === "beetle" ? 1 : 0.3, transparent: SH[1] < 1, opacity: SH[1], side: T.DoubleSide })));
        if (L.shp !== "beetle") { const nr = L.shp === "foam" ? 3 : 8, rm = mat("#202020"); for (let i = 1; i <= nr; i++) { const t = i / (nr + 1), u = L.uR + (L.uF - L.uR) * t, tor = new T.Mesh(new T.TorusGeometry(rf(t) * 1.06, 0.7, 6, 28), rm), f = frame(u); tor.position.copy(f.o); tor.quaternion.setFromUnitVectors(V(0, 0, 1), f.t); add(tor); } } }
      if (L.shp === "hump") { const hm = mat(sh, { roughness: 0.95 }), hf = t => rf(t) * 1.03 + (t < 0.12 || t > 0.97 ? 0 : H.R * 0.62 * Math.pow(Math.sin(PI * (t - 0.12) / 0.85), 0.75));
        add(new T.Mesh(lathe(L.uR, L.uF, hf, { ph0: -1.7, ph1: 1.7, m: 40 }), hm)); const ha = new Acc();
        for (let i = 0; i < 90; i++) { const t = 0.08 + rnd() * 0.5, u = L.uR + (L.uF - L.uR) * t, f = frame(u), ph = (rnd() - 0.5) * 3.2, out = f.up.clone().multiplyScalar(Math.cos(ph)).add(f.z.clone().multiplyScalar(Math.sin(ph))), b = f.o.clone().add(out.clone().multiplyScalar(hf(t) * 0.97)), cc = C(shd(sh, (rnd() - 0.5) * 0.4)); ha.strand(fibPts(b, f.t.clone().add(out.clone().multiplyScalar(0.3)).normalize(), 6 + rnd() * 8, null, 2), 1.4, 0.4, cc, cc, rnd); } add(ha.mesh()); } }
    if (L.bodyS && L.bodyOn && L.shp === "worm") { const rub = L.bodyS.material === "rubber", wd = H.R * (rub ? 0.17 : 0.24) / 2, ext = H.L * (rub ? 1 : 0.95), pts = [];
      for (let i = 0; i <= 14; i++) pts.push(frame(0.1 + 0.87 * i / 14).o); const Bw = at(0.985), amp = H.R * (rub ? 0.95 : 0.35);
      for (let i = 1; i <= 26; i++) { const f = i / 26, wig = Math.sin(f * PI * (rub ? 2.6 : 1.5)) * amp * (rub ? 1 : f); pts.push(V(Bw.x + Math.cos(Bw.a) * f * ext + 4, -(Bw.y + Math.sin(Bw.a) * f * ext - 3 + f * f * H.R * 0.25) + wig * 0.4, Math.sin(f * PI * (rub ? 2.2 : 1.2) + 0.6) * amp * 0.8 * (rub ? 1 : f))); }
      const cv = new T.CatmullRomCurve3(pts); add(new T.Mesh(new T.TubeGeometry(cv, 200, wd, 10, false), surf(L.bodyS.material, bodyHex)));
      if (!rub) { const wa = new Acc(); for (let j = 0; j < 160; j++) { const q = cv.getPoint(j / 160), a = j * 2.4, d = V(0, Math.cos(a), Math.sin(a)).normalize(), cc = C(shd(bodyHex, (rnd() - 0.5) * 0.3)); wa.strand(fibPts(q.clone().add(d.clone().multiplyScalar(wd * 0.9)), d.clone().add(V(0.6, 0, 0)).normalize(), 5 + rnd() * 4, null, 2), 1, 0.25, cc, cc, rnd); } add(wa.mesh({ rough: 1 })); } }

    /* Rippung */
    if (L.rib && L.bodyS && L.bodyOn && L.shp !== "worm" && L.shp !== "ball") { const rb = L.rib, hex = hexOf(rb.color), sp = L.type === "streamer" ? 16 : 10, n = Math.max(3, Math.round((L.uR - L.uF) * hk.total / sp)), pts = [], steps = n * 14;
      for (let i = 0; i <= steps; i++) { const t = i / steps, u = L.uR + (L.uF - L.uR) * t; pts.push(P(u, L.bodyRt(t) * 1.03 + 0.6, t * n * PI * 2)); }
      add(tube(pts, { copperw: 0.85, silverw: 0.85, goldt: 1.5, floss: 1.1, mono: 0.7 }[rb.material] || 0.9, mat(hex, { metalness: ["copperw", "silverw", "goldt"].includes(rb.material) ? 0.9 : 0.1, roughness: 0.25 }), steps)); }

    /* Brustkorb */
    if (L.thorax && L.uTh) { const tm = L.thorax.material, hex = hexOf(L.thorax.color), rf = t => Math.max(L.thRad * 0.35, L.thRad * Math.pow(Math.sin(PI * Math.min(1, 0.06 + 0.88 * t)), 0.62));
      add(new T.Mesh(lathe(L.uTh[1], L.uTh[0], rf, { noise: 0.1, n: 30 }), surf(tm, hex))); const ta = new Acc(); fuzz(L.uTh[1], L.uTh[0], rf, tm, hex, ta, 150); add(ta.mesh({ rough: 1 })); }

    /* Schwanz */
    if (L.tail) { const hex = hexOf(L.tail.color), tm = L.tail.material, B = frame(L.uR), ta = new Acc(), dry = L.type === "dry", d0 = (off, sz) => B.t.clone().multiplyScalar(Math.cos(off)).add(B.up.clone().multiplyScalar(-Math.sin(off))).add(V(0, 0, sz)).normalize();
      if (tm === "hacklefib") { const n = dry ? 6 : 5, len = (dry ? 0.98 : L.type === "streamer" ? 0.38 : 0.5) * H.L; for (let i = 0; i < n; i++) { const sp = i / (n - 1) - 0.5, cc = C(shd(hex, (rnd() - 0.5) * 0.25)); ta.strand(fibPts(B.o.clone().add(V(0, sp * 2, sp)), d0((dry ? -0.06 : 0.1) + sp * 0.22, sp * 0.5), len * (0.92 + rnd() * 0.16), V(0, -0.05, 0), 5), 1.5, 0.3, cc, C(shd(hex, 0.15)), rnd); } add(ta.mesh()); }
      else if (tm === "marabou") { const len = (L.type === "streamer" ? 0.62 : 0.5) * H.L; for (let i = 0; i < 170; i++) { const sp = rnd() * 2 - 1, cc = C(shd(hex, (rnd() - 0.5) * 0.4)), l = len * (0.55 + rnd() * 0.5), d = d0(0.1 + sp * 0.15, (rnd() - 0.5) * 0.6), bd = V(0, (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7);
          ta.strand(fibPts(B.o.clone().add(V(0, sp * 3, (rnd() - 0.5) * 3)), d, l, bd, 6), 2 + rnd() * 2.4, 0.5, cc, cc, rnd); } add(ta.mesh({ rough: 1, op: 0.95 })); }
      else if (tm === "pheasant") { const len = (L.type === "streamer" ? 0.34 : 0.42) * H.L; for (let i = 0; i < 8; i++) { const sp = i / 7 - 0.5; ta.strand(fibPts(B.o.clone().add(V(0, sp * 2, sp)), d0(0.14 + sp * 0.34, sp * 0.5), len * (0.85 + rnd() * 0.3), V(0, -0.09, 0), 5), 1.7, 0.4, C("#c58a55"), C("#3a2314"), rnd); } add(ta.mesh()); }
      else if (tm === "krystal") { const len = (L.type === "streamer" ? 0.75 : 0.6) * H.L; for (let i = 0; i < 8; i++) { const sp = i / 7 - 0.5; ta.strand(fibPts(B.o.clone(), d0(0.05 + sp * 0.5, sp * 0.9), len * (0.8 + rnd() * 0.35), V(0, -0.12, 0), 5), 1.1, 0.5, C(hex), C("#ffffff"), rnd); } add(ta.mesh({ rough: 0.15, metal: 0.7 })); } }

    /* Hechel / Beine */
    const hk2 = L.hackle;
    if (hk2) { const hex = hexOf(hk2.color), barred = !!(D.colorOf(hk2.color) || {}).barred, lenMul = { short: 0.7, med: 1, long: 1.5, xlong: 2 }[hk2.hackLen || "med"], sweepT = Math.tan((hk2.hackSweep != null ? hk2.hackSweep : 18) * PI / 180), soft = hk2.material === "hen" || hk2.material === "cdc", ha = new Acc();
      const barb = (b, out, f, len, bend) => { const d = out.clone().add(f.t.clone().multiplyScalar(sweepT * (soft ? 1.5 : 1))).normalize(), cc = C(shd(hex, (rnd() - 0.5) * 0.22)), pts = fibPts(b, d, len, f.t.clone().multiplyScalar(bend || 0.12).add(out.clone().multiplyScalar(-0.05)), 4);
        ha.strand(pts, soft ? 1.6 : 1.25, 0.3, cc, barred ? C("#262626") : cc, rnd); };
      const radial = (f, ph) => f.up.clone().multiplyScalar(Math.cos(ph)).add(f.z.clone().multiplyScalar(Math.sin(ph)));
      if (L.hst === "palmered" && L.bodyOn) { const len = (L.type === "streamer" ? 0.95 : 0.8) * H.R * lenMul, step = L.type === "streamer" ? 4.5 : 5.5, nS = Math.max(8, Math.round((L.uR - L.uF - 0.02) * hk.total / step));
        for (let i = 0; i < nS; i++) { const t = i / nS, u = L.uR - 0.03 - (L.uR - L.uF - 0.04) * t, f = frame(u), r = L.bodyR(u) + 0.5; for (let j = 0; j < 9; j++) { const ph = j / 9 * PI * 2 + i * 0.7, out = radial(f, ph); barb(f.o.clone().add(out.clone().multiplyScalar(r)), out, f, len * (0.55 + 0.5 * t) * (0.85 + rnd() * 0.3), 0.18); } } add(ha.mesh({ rough: 0.85 })); }
      else if (L.legStyle) { const lm = lenMul, rad = L.hst === "legs" ? 1.3 : L.hst === "knot" ? 1 : 0.8, lm2 = mat(barred ? "#3a3a3a" : hex, { roughness: L.hst === "legs" ? 0.3 : 0.5 }), bu = L.uR - L.uF, atT = t => { const u = L.uF + bu * t; return { u, f: frame(u), r: Math.max(L.bodyR(u), H.R * 0.1) }; };
        const limb = (pts, r) => { add(tube(pts, r, lm2, 24)); pts.slice(1, -1).forEach(k => add(sphere(k, r * 1.5, lm2))); };
        if (L.hst === "legs") { [0.12, 0.3, 0.5].forEach((t, i) => { const q = atT(t); for (let j = 0; j < 6; j++) { const ph = j / 6 * PI * 2 + i * 0.5, out = radial(q.f, ph), len = H.R * (0.8 + i * 0.12) * lm; limb([q.f.o.clone().add(out.clone().multiplyScalar(q.r * 0.8)), q.f.o.clone().add(out.clone().multiplyScalar(q.r + len * 0.5)).add(q.f.t.clone().multiplyScalar(len * 0.15)), q.f.o.clone().add(out.clone().multiplyScalar(q.r + len)).add(q.f.t.clone().multiplyScalar(len * (0.35 + i * 0.12)))], rad); } }); }
        else { const ant = L.shp === "ant", xs = [-0.4, 0.05, 0.45], len = H.R * (ant ? 1.05 : 0.8) * lm; [-1, 1].forEach(sg => { (L.hst === "knot" ? [0.07, 0.2] : ant ? [0.06, 0.17, 0.29] : [0.12, 0.42, 0.72]).forEach((t, i) => { const q = atT(t), A = q.f.o.clone().add(q.f.z.clone().multiplyScalar(sg * q.r * 0.8)).add(q.f.up.clone().multiplyScalar(-q.r * 0.25)); const K = A.clone().add(q.f.t.clone().multiplyScalar(xs[i] * 0.7 * len)).add(q.f.z.clone().multiplyScalar(sg * len * 0.45)).add(q.f.up.clone().multiplyScalar(-len * 0.3)), F = K.clone().add(q.f.t.clone().multiplyScalar(xs[i] * 0.9 * len)).add(q.f.z.clone().multiplyScalar(sg * len * 0.2)).add(q.f.up.clone().multiplyScalar(-len * 0.65)); limb([A, K, F], rad); });
            if (L.hst === "knot") { const q = atT(0.42), len2 = H.R * 1.05 * lm, A = q.f.o.clone().add(q.f.z.clone().multiplyScalar(sg * q.r * 0.6)), K = A.clone().add(q.f.t.clone().multiplyScalar(len2 * 1.05)).add(q.f.up.clone().multiplyScalar(q.r * 0.9 + len2 * 0.28)).add(q.f.z.clone().multiplyScalar(sg * len2 * 0.35)), F = K.clone().add(q.f.t.clone().multiplyScalar(len2 * 0.8)).add(q.f.up.clone().multiplyScalar(-len2 * 1.1)), Tt = F.clone().add(q.f.t.clone().multiplyScalar(len2 * 0.28)).add(q.f.up.clone().multiplyScalar(-5)); limb([A, K, F, Tt], rad * 1.4); } }); } }
      else if (L.uHackle != null && L.wst !== "parachute") { const f = frame(L.uHackle), len = H.R * 0.92 * lenMul, n = hk2.material === "cdc" ? 110 : 90, base = Math.max(2, L.bodyR(L.uHackle) * 0.6 + 2);
        for (let i = 0; i < n; i++) { const ph = (i + rnd()) / n * PI * 2, out = radial(f, ph); barb(f.o.clone().add(out.clone().multiplyScalar(base)), out, f, len * (0.85 + rnd() * 0.3), soft ? 0.22 : 0.1); } add(ha.mesh({ rough: 0.85, op: hk2.material === "cdc" ? 0.7 : 1 })); } }

    /* Flügel */
    if (L.wing) { const w = L.wing, wst = L.wst, wm = w.material, wHex = hexOf(w.color), WH = (L.type === "dry" ? 0.82 : 0.7) * H.L, uw = L.uWing != null ? L.uWing : 0.1, fw = frame(uw), tp = P(uw, Math.max(L.bodyR(uw), 2), 0), wa = new Acc();
      const feather = (base, dir, side, len, wd, curl, hex) => { const N = 14, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const s = i / N, c = base.clone().add(dir.clone().multiplyScalar(len * s)).add(curl.clone().multiplyScalar(s * s)), hw = wd / 2 * Math.pow(Math.max(0.02, Math.sin(PI * (0.1 + 0.82 * s))), 0.75); pos.push(c.x - side.x * hw, c.y - side.y * hw, c.z - side.z * hw, c.x + side.x * hw, c.y + side.y * hw, c.z + side.z * hw); uv.push(0, s, 1, s); }
        for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
        add(new T.Mesh(g, new T.MeshStandardMaterial({ map: featherTex(hex || wHex), alphaTest: 0.3, transparent: true, side: T.DoubleSide, roughness: 0.8 }))); };
      const strands = (n, fn, wd, op) => { for (let i = 0; i < n; i++) { const s = fn(i), cc = C(shd(wHex, (rnd() - 0.5) * 0.28)); wa.strand(s.pts, wd, 0.3, cc, s.tip ? C(shd(wHex, s.tip)) : cc, rnd); } add(wa.mesh({ rough: 0.8, op })); };
      if (wst === "upright" || wst === "post" || wst === "parachute") {
        if (wm === "hackletip") [-1, 1].forEach(sd => { const nym = L.type === "nymph", lean = sd * 0.16, dir = nym ? V(Math.sin(1.0) * 0.95, Math.cos(1.0) * 0.95, sd * 0.3).normalize() : V(0.05, Math.cos(lean) * 0.97, Math.sin(lean) * 1.3).normalize(); feather(tp, dir, V(1, 0, 0), WH * (nym ? 0.72 : 0.96), nym ? 13 : 17, V(8, 0, 0), wHex); });
        else if (wm === "cdc") strands(90, () => { const sp = rnd() - 0.5, ph = rnd() * PI * 2, a = 0.36 * (rnd() - 0.5) * 2; return { pts: fibPts(tp.clone().add(V(0, 0, sp * 5)), V(0.1 + Math.sin(a) * Math.cos(ph) * 0.5, 1, Math.sin(a) * Math.sin(ph) * 0.9).normalize(), WH * (0.5 + rnd() * 0.5), V((rnd() - 0.5) * 0.3, 0, (rnd() - 0.5) * 0.3), 4) }; }, 1, 0.65);
        else { const postW = wst === "post" || wst === "parachute", divided = wm === "calftail" && wst === "upright", comp = wm === "elk" && wst === "upright", n = comp ? 80 : 64;
          strands(n, i => { const sp = rnd() * 2 - 1, g2 = divided ? (i % 2 ? 1 : -1) : 0, lat = postW ? sp * (wst === "parachute" ? 0.7 : 0.22) : divided ? g2 * 0.34 + sp * 0.12 : sp * (comp ? 0.8 : 0.45), l = (comp ? 0.55 : postW ? (wst === "parachute" ? 0.9 : 0.55) : 0.95) * WH * (0.82 + rnd() * 0.3); return { pts: fibPts(tp.clone().add(V(0, 0, sp * 2.5)), V(0.1 + sp * (wst === "parachute" ? 0.95 : 0.12), 1, lat * 1.4).normalize(), l, V(0, 0, 0), 3), tip: -0.4 * rnd() }; }, postW ? 3.2 : 2.8);
          if (postW) add(tube([tp.clone(), tp.clone().add(V(0, WH * (wst === "parachute" ? 0.2 : 0.3), 0))], wst === "parachute" ? 4 : 3, mat(wHex, { roughness: 0.9 }), 6)); }
        if (wst === "parachute" && hk2) { const hx = hexOf(hk2.color), rx = H.R * 1.3 * ({ short: 0.7, med: 1, long: 1.5, xlong: 2 }[hk2.hackLen || "med"]), pa = new Acc(); for (let k = 0; k < 4; k++) for (let i = 0; i < 56; i++) { const a = i / 56 * PI * 2 + rnd() * 0.14 + k * 0.7, cc = C(shd(hx, (rnd() - 0.5) * 0.22)); pa.strand(fibPts(tp.clone().add(V(Math.cos(a) * 3, 2.5 - k * 2.2, Math.sin(a) * 3)), V(Math.cos(a), 0.2, Math.sin(a)).normalize(), rx * (1 - k * 0.04) * (0.75 + rnd() * 0.3), V(0, -0.14, 0), 3), 1.4, 0.3, cc, cc, rnd); } add(pa.mesh()); }
      } else if (wst === "spent") { const fold = L.shp === "ant", len = (fold ? 0.5 : 0.36) * H.L, wd = fold ? 9 : 12;
        [-1, 1].forEach(sd => { const dir = fold ? fw.t.clone().multiplyScalar(0.96).add(fw.z.clone().multiplyScalar(sd * 0.22)).add(V(0, 0.05, 0)).normalize() : fw.t.clone().multiplyScalar(0.4).add(fw.z.clone().multiplyScalar(sd * 0.92)).add(V(0, 0.04, 0)).normalize(); feather(tp.clone().add(V(0, 1, 0)), dir, V(0, 1, 0), len, wd, V(0, 0, 0), wHex); }); }
      else if (wst === "tent") { const xEnd = at(1).x + H.L * 0.28, tie = tp; strands(70, () => { const s = rnd() * 2 - 1, zs = s * (Math.max(L.bodyR(0.5), 3) + 3), hg = (H.R * 0.19 + 3) * (1 - 0.55 * Math.abs(s)), xm = (tie.x + xEnd) / 2, yb = tie.y, l = 0.75 + rnd() * 0.3;
          return { pts: [tie.clone().add(V(0, 0, s * 2)), V(tie.x + (xm - tie.x) * 0.5, yb + hg * 1.1, zs * 0.7), V(xm, yb + hg * 1.2, zs), V(tie.x + (xEnd - tie.x) * l, yb + hg * 0.5 - 3 * Math.abs(s), zs * 1.25)], tip: -0.45 * rnd() }; }, 2.2); }
      else if (wst === "streamer") { const xe = at(1).x + H.L * 0.45, big = wm === "hackletip", n = wm === "krystal" ? 16 : big ? 7 : 48, sx = tp.x + 4, sy = tp.y;
        if (big) { for (let i = 0; i < n; i++) { const f = i / (n - 1) - 0.5, dir = V(1, -0.12 - f * 0.1, f * 0.7).normalize(); feather(V(sx, sy, 0), dir, V(0, 1, 0), xe - sx, 30, V(0, -8, 0), wHex); } }
        else { const kr = wm === "krystal", NN = kr ? 36 : 150, vr = H.R * (kr ? 0.5 : 0.36), len = xe - sx;
          strands(NN, () => { const a = rnd() * PI * 2, rr = Math.sqrt(rnd()), y = Math.sin(a) * vr * rr * 0.8 + vr * 0.25, z = Math.cos(a) * vr * rr, l = len * (0.82 + rnd() * 0.22), dr = -(2 + rnd() * 8);
            return { pts: [V(sx, sy + y * 0.15, z * 0.15), V(sx + l * 0.3, sy + y * 0.75 + 2, z * 0.7), V(sx + l * 0.65, sy + y + dr * 0.4, z), V(sx + l, sy + y * 0.9 + dr + (kr ? 10 : 0), z * 1.1)], tip: kr ? 0.6 : -0.25 * rnd() }; }, kr ? 1.6 : 3.6); } }
      else if (wst === "wound") { const f = frame(uw), ha2 = new Acc(), len = H.R * 0.8; for (let i = 0; i < 40; i++) { const ph = i / 40 * PI * 2, out = f.up.clone().multiplyScalar(Math.cos(ph)).add(f.z.clone().multiplyScalar(Math.sin(ph))), cc = C(shd(wHex, (rnd() - 0.5) * 0.25)); ha2.strand(fibPts(f.o.clone().add(out.clone().multiplyScalar(4)), out.clone().add(f.t.clone().multiplyScalar(0.3)).normalize(), len * (0.85 + rnd() * 0.3), f.t.clone().multiplyScalar(0.1), 3), 1.25, 0.3, cc, cc, rnd); } add(ha2.mesh()); } }

    /* Hantelaugen */
    if (L.weight && L.weight.material === "dumbbell") { const f = frame(L.front + 0.1), r = H.R * 0.2, dm = mat("#cfd3d8", { metalness: 0.9, roughness: 0.25 });
      const bar = new T.Mesh(new T.CylinderGeometry(r * 0.3, r * 0.3, r * 2.6, 12), dm); bar.position.copy(f.o); bar.position.y += H.w; bar.rotation.x = PI / 2; add(bar);
      [-1, 1].forEach(sd => { add(sphere(f.o.clone().add(V(0, H.w, sd * r * 1.3)), r, dm)); add(sphere(f.o.clone().add(V(-r * 0.55, H.w + 0.5, sd * r * 1.75)), r * 0.42, mat("#0c0c0d", { roughness: 0.4 }))); }); }

    /* Perle / Kopf */
    if (L.bead) { const c = D.colorOf(L.bead.color), f = frame(L.front * 0.45), bm = mat(c.hex, { metalness: L.bead.material === "glass" ? 0.1 : 0.95, roughness: L.bead.material === "glass" ? 0.05 : 0.14, transparent: L.bead.material === "glass", opacity: L.bead.material === "glass" ? 0.8 : 1 });
      add(sphere(f.o, L.beadR, bm)); }
    if (L.headDeer) { const hh = L.head, hex = hexOf(hh.color), x0 = L.bead ? at(L.front * 0.85).x : at(0.02).x, rx = H.L * 0.115, ry = H.R * (L.type === "streamer" ? 0.66 : 0.4), cx = x0 + rx * 0.9, cy = -at(0.1).y - 1;
      add(sphere(V(cx, cy, 0), 1, mat("#ffffff", { map: noiseTex(hex, 0.6, 900), bumpMap: noiseTex(hex, 0.6, 900), bumpScale: 1.4, roughness: 1 }), [rx, ry, ry])); const da = new Acc();
      for (let i = 0; i < 140; i++) { const a = i / 140 * PI * 2, c2 = Math.cos(a), s2 = Math.sin(a), cc = C(shd(hex, (rnd() - 0.5) * 0.5)); da.strand(fibPts(V(cx + rx * 0.5, cy + c2 * ry * 0.8, s2 * ry * 0.8), V(1, c2 * 0.35, s2 * 0.35).normalize(), rx * (0.5 + rnd() * 0.6), null, 2), 1.7, 0.4, cc, cc, rnd); } add(da.mesh({ rough: 1 })); }
    else if (!L.bead) { const hd = L.head, hex = hd ? hexOf(hd.color) : L.thHex, f = frame(0.035);
      if (hd && hd.material === "dubbing") { const r = H.R * 0.52; add(sphere(f.o.clone().add(V(3, 0, 0)), r, mat("#ffffff", { map: noiseTex(hex, 0.5, 700), roughness: 1 }), [0.85, 1, 1])); const da = new Acc(); for (let i = 0; i < 160; i++) { const a = rnd() * PI * 2, b = rnd() * PI, d = V(Math.cos(b), Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a)), cc = C(shd(hex, (rnd() - 0.5) * 0.5)); da.strand(fibPts(f.o.clone().add(V(3, 0, 0)).add(d.clone().multiplyScalar(r * 0.9)), d.clone().add(V(0.4, 0, 0)).normalize(), 3 + rnd() * 4, null, 2), 1.4, 0.3, cc, cc, rnd); } add(da.mesh({ rough: 1 })); }
      else add(sphere(f.o.clone().add(V(2, 0, 0)), 1, mat(hex, { roughness: 0.4, bumpMap: wrapTex("#888888", 5), bumpScale: 1.5 }), [6.5 + H.w, 5.6 + H.w * 0.9, 5.6 + H.w * 0.9])); }
    return grp;
  }

  function clear(g) { while (g.children.length) { const c = g.children.pop(); if (c.geometry) c.geometry.dispose(); if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => m.dispose()); if (c.children && c.children.length) clear(c); } }

  function fit(refit) {
    if (!ctx) return; const box = new T.Box3().setFromObject(ctx.group), sz = box.getSize(V()), ce = box.getCenter(V());
    const fov = ctx.camera.fov * PI / 180, aspect = ctx.camera.aspect, dist = Math.max(sz.x / (2 * Math.tan(fov / 2) * aspect), sz.y / (2 * Math.tan(fov / 2))) * 1.12 + sz.z * 0.5;
    ctx.controls.target.copy(ce); ctx.controls.minDistance = dist * 0.35; ctx.controls.maxDistance = dist * 3;
    const dir = ctx.camera.position.clone().sub(ctx.controls.target); if (refit || dir.length() < 1) dir.set(0.22, 0.28, 1);
    dir.normalize(); ctx.camera.position.copy(ce.clone().add(dir.multiplyScalar(dist))); ctx.camera.near = dist / 100; ctx.camera.far = dist * 20; ctx.camera.updateProjectionMatrix(); ctx.controls.update();
  }
  function mount(host, build, opts) {
    destroy();
    const w = host.clientWidth || 360, h = host.clientHeight || 260;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, w / h, 0.5, 5000);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!(opts && opts.still) });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h); host.appendChild(renderer.domElement);
    try { scene.environment = envMap(renderer); } catch (e) { /* ohne Umgebungsreflexe weiter */ }
    const controls = new T.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.09; controls.autoRotate = !(opts && opts.still); controls.autoRotateSpeed = 1.1; controls.enablePan = false;
    scene.add(new T.HemisphereLight(0xe6f0ff, 0x4a4238, 0.35));
    const key = new T.DirectionalLight(0xffffff, 0.75); key.position.set(0.5, 1, 0.8); scene.add(key);
    const fill = new T.DirectionalLight(0xbfd8ff, 0.22); fill.position.set(-1, 0.2, 0.6); scene.add(fill);
    const rim = new T.DirectionalLight(0xffffff, 0.4); rim.position.set(-0.3, 0.6, -1); scene.add(rim);
    const group = new T.Group(); scene.add(group);
    ctx = { host, renderer, scene, camera, controls, group, raf: 0, paused: false, key };
    const loop = () => { if (!ctx) return; ctx.raf = requestAnimationFrame(loop); if (ctx.paused) return; ctx.key.position.copy(camera.position).add(V(0.3, 0.8, 0.2)).sub(controls.target).normalize(); controls.update(); renderer.render(scene, camera); };
    loop();
    ctx.ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => resize()) : null; if (ctx.ro) ctx.ro.observe(host);
    sig = ""; update(build, true);
  }
  function resize() { if (!ctx) return; const w = ctx.host.clientWidth, h = ctx.host.clientHeight; if (w < 2 || h < 2) return; ctx.renderer.setSize(w, h); ctx.camera.aspect = w / h; ctx.camera.updateProjectionMatrix(); }
  function update(build, first) { if (!ctx) return; const s = JSON.stringify(build.slots); if (s === sig && ctx.group.children.length) return; sig = s; clear(ctx.group); try { ctx.group.add(buildFly(build)); fit(!!first); } catch (err) { console.error("3D-Aufbau fehlgeschlagen", err); } }
  function destroy() { if (!ctx) return; cancelAnimationFrame(ctx.raf); if (ctx.ro) ctx.ro.disconnect(); clear(ctx.group); try { ctx.controls.dispose(); ctx.renderer.dispose(); if (ctx.renderer.domElement.parentNode) ctx.renderer.domElement.parentNode.removeChild(ctx.renderer.domElement); } catch (e) { /* egal */ } ctx = null; sig = ""; }
  return { mount, update, destroy, active: () => !!ctx, pause: p => { if (ctx) ctx.paused = !!p; } };
})();
window.FB3D = FB3D;
