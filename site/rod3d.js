"use strict";
/* 3D-Ansicht im Ruten-Konfigurator (three.js, erst bei Bedarf geladen): Rute und eine 1,80 m große Person im selben Maßstab.
   Einheit Meter, x nach vorn (Blickrichtung der Person), y nach oben, z zum Betrachter.
   Maßstäblich sind nur die Längen; Griff, Rolle, Ringe und Dicke sind schematisch.
   person("none") = Körper ohne Arme für die Wurf-Szene (cast3d.js) · ROD3D.mount(host) · update({view: "load", a, act, load, cols, frame}) = Biegung unter Last,
   update({view: "side", a, b, frame}) = Längenvergleich · turn(dx, dy) */
window.ROD3D = (function () {
  const X = window.THREE, PI = Math.PI, FT = 0.3048, HUMAN = 1.8;
  const V = (x, y, z) => new X.Vector3(x, y, z || 0);
  const ANG = 60 * PI / 180;                     // Rutenwinkel über der Waagrechten in der Ansicht unter Last
  let ctx = null;

  /* ---------- Person: weich verschmolzene Grundkörper (Distanzfunktion), als Netz mit Surface Nets ---------- */
  const COLS = {wader: "#8b907c", boot: "#4b4a43", shirt: "#4f7c86", skin: "#b98f72", cap: "#5d6350", belt: "#3b3b36", glass: "#22262a"};
  /* Kapsel mit zwei Radien; sz streckt sie quer (z) */
  const cap = (a, b, ra, rb, k, c, sz) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = dx * dx + dy * dy + dz * dz, s = 1 / (sz || 1);
    return {k, c, f: (x, y, z) => { z = z * s; const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / q));
      return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t); }};
  };
  const ell = (o, r, k, c, cutY) => ({k, c, f: (x, y, z) => {
    const a = (x - o[0]) / r[0], b = (y - o[1]) / r[1], d = (z - o[2]) / r[2], k0 = Math.hypot(a, b, d), k1 = Math.hypot(a / r[0], b / r[1], d / r[2]);
    const e = k1 ? k0 * (k0 - 1) / k1 : -Math.min(...r);
    return cutY == null ? e : Math.max(e, cutY - y);
  }});
  /* Arme je Haltung: Schulter ist fest, Ellbogen und Hand wandern; + z ist die Seite zum Betrachter (rechts) */
  const ARMS = {
    none: [],
    stand: [[[-0.03, 1.16, 0.235], [0.03, 0.88, 0.235]], [[-0.03, 1.16, -0.235], [0.03, 0.88, -0.235]]],
    one: [[[0.0, 1.17, 0.235], [0.27, 1.105, 0.205]], [[0.0, 1.16, -0.235], [0.24, 1.06, -0.12]]],
    two: [[[0.12, 1.17, 0.24], [0.285, 1.225, 0.085]], [[-0.02, 1.15, -0.23], [0.125, 0.975, -0.03]]]
  };
  function body(pose) {
    const P = [];
    [1, -1].forEach(s => {
      const z = s * 0.095;
      P.push(cap([-0.055, 0.05, z], [0.15, 0.042, z * 1.15], 0.05, 0.04, 0.03, "boot"), cap([-0.01, 0.08, z], [0.0, 0.5, z], 0.057, 0.067, 0.04, "wader"), cap([0.0, 0.5, z], [-0.005, 0.9, z * 0.95], 0.069, 0.093, 0.04, "wader"));
    });
    P.push(cap([-0.01, 0.96, 0], [0.0, 1.12, 0], 0.112, 0.108, 0.05, "wader", 1.45), cap([0.0, 1.14, 0], [-0.005, 1.38, 0], 0.112, 0.108, 0.06, "torso", 1.5));
    P.push(cap([-0.01, 1.43, -0.155], [-0.01, 1.43, 0.155], 0.062, 0.062, 0.06, "shirt"), cap([-0.01, 1.45, 0], [0.012, 1.6, 0], 0.056, 0.052, 0.03, "skin"));
    /* Kopf: Schädel, Kiefer, Nase; Kappe schließt genau bei 1,80 m ab */
    P.push(ell([0.0, 1.69, 0], [0.098, 0.1, 0.077], 0.03, "head"), ell([0.045, 1.625, 0], [0.055, 0.05, 0.052], 0.04, "head"), ell([0.101, 1.668, 0], [0.017, 0.022, 0.013], 0.015, "skin"));
    P.push(ell([-0.003, 1.708, 0], [0.108, 0.092, 0.087], 0.004, "cap", 1.712), ell([0.125, 1.717, 0], [0.085, 0.011, 0.066], 0.012, "cap"));
    ARMS[pose].forEach(([e, w], i) => {
      const s = i ? -1 : 1, sh = [-0.01, 1.42, s * 0.195], d = V(w[0] - e[0], w[1] - e[1], w[2] - e[2]).normalize(), h = [w[0] + d.x * 0.065, w[1] + d.y * 0.065, w[2] + d.z * 0.065];
      P.push(cap(sh, e, 0.053, 0.044, 0.02, "shirt"), cap(e, w, 0.044, 0.033, 0.02, "shirt"), cap(w, h, 0.03, 0.036, 0.014, "skin"));
    });
    return P;
  }
  const sdf = P => (x, y, z) => { let d = 1e3; for (let i = 0; i < P.length; i++) { const b = P[i].f(x, y, z), k = P[i].k, h = Math.max(k - Math.abs(d - b), 0) / k; d = Math.min(d, b) - h * h * k * 0.25; } return d; };
  function tint(P, x, y, z) {
    let best = 1e3, c = "wader"; P.forEach(p => { const d = p.f(x, y, z); if (d < best) { best = d; c = p.c; } });
    if (c === "torso") c = y < 1.27 ? "wader" : "shirt";
    if (c === "wader" && Math.abs(y - 1.055) < 0.014) c = "belt";
    if (c === "wader" && y < 0.17) c = "boot";
    if (c === "head") c = Math.abs(y - 1.688) < 0.016 && x > -0.02 ? "glass" : "skin";
    return COLS[c];
  }
  const bodyGeo = {};
  function person(pose) {
    if (bodyGeo[pose]) return bodyGeo[pose];
    const P = body(pose), H = 0.0125, lo = [-0.2, -0.02, -0.34], n = [58, 148, 55], [nx, ny, nz] = n, B = 4;
    const at = (i, j, k) => i + nx * (j + ny * k), D = new Float32Array(nx * ny * nz);
    /* blockweise: weit von der Oberfläche entfernte Blöcke gar nicht im Einzelnen rechnen, sonst nur mit den Körpern, die dort nah genug sind */
    const near = new Map(), bk = (i, j, k) => (i / B | 0) + 64 * ((j / B | 0) + 64 * (k / B | 0)), R = B * H * 1.7;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const cx = lo[0] + (i + B / 2) * H, cy = lo[1] + (j + B / 2) * H, cz = lo[2] + (k + B / 2) * H, ds = P.map(p => p.f(cx, cy, cz)), m = Math.min(...ds), far = m > R + 0.03 || m < -R - 0.03;
      const sub = far ? null : P.filter((p, q) => ds[q] < m + 2 * R + 0.06), f = far ? null : sdf(sub); if (!far) near.set(bk(i, j, k), [f, sub]);
      for (let c = k; c < Math.min(nz, k + B); c++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) D[at(a, b, c)] = far ? m : f(lo[0] + a * H, lo[1] + b * H, lo[2] + c * H);
    }
    const id = new Int32Array(D.length).fill(-1), pos = [], nor = [], col = [], idx = [], c3 = new X.Color();
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], e = 0.004;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const v = []; let ins = 0; for (let q = 0; q < 8; q++) { v[q] = D[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) ins++; }
      if (!ins || ins === 8) continue;
      let x = 0, y = 0, z = 0, m = 0;
      E.forEach(([a, b]) => { if (v[a] < 0 === v[b] < 0) return; const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; m++; });
      x = lo[0] + (i + x / m) * H; y = lo[1] + (j + y / m) * H; z = lo[2] + (k + z / m) * H;
      id[at(i, j, k)] = pos.length / 3; pos.push(x, y, z);
      const [f, sub] = near.get(bk(i, j, k)) || [sdf(P), P], g = V(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize(); nor.push(g.x, g.y, g.z);
      c3.set(tint(sub, x, y, z)); col.push(c3.r, c3.g, c3.b);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const s = D[at(i, j, k)] < 0;
      if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
      if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
      if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
    }
    const g = new X.BufferGeometry();
    g.setAttribute("position", new X.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new X.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new X.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    return (bodyGeo[pose] = g);
  }

  /* ---------- Biegung unter Last ----------
     Die Rute ist ein elastischer Stab, der am Griff fest steht; an der Spitze zieht die Schnur. Wo sie nachgibt, kommt aus den Quellen
     (schnell: oberes Drittel, mittel: obere Hälfte, langsam: bis in den Griff; mittel-schnell liegt dazwischen). Alle vier tragen dieselbe Last. */
  const NB = 72, PULL = -14 * PI / 180, sst = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  /* Nachgiebigkeit entlang der Rute (0 = Griff, 1 = Spitze): Beginn und Breite der weichen Zone, Verlauf zur Spitze, Stärke, Rest im unteren Teil */
  const SOFT = [[0, 1, 0.25, 1.15, 0.1], [0.3, 0.3, 0.2, 1.75, 0.06], [0.42, 0.3, 0.16, 2.1, 0.05], [0.56, 0.26, 0.12, 2.9, 0.04]]
    .map(([a, w, e, m, b]) => s => m * (b + (1 - b) * (a ? sst((s - a) / w) : 1)) / (1 - s + e));
  /* Richtung des Zugs: ohne Last hängt die Schnur senkrecht, mit Last läuft sie flach nach vorn */
  const pullDir = F => { const q = 1 - Math.min(1, F / 0.6); return PULL - (PI / 2 + PULL) * q * q; };
  const force = load => 3.2 * Math.pow(load, 1.4);
  /* Winkel der Rute gegen den Griff an NB + 1 Stellen; von der Spitze her gerechnet, der Spitzenwinkel wird so gesucht, dass der Griff stimmt */
  function bendOf(act, F, g) {
    const phi = pullDir(F), fx = Math.cos(phi) * F, fy = Math.sin(phi) * F, h = 1 / NB, C = SOFT[act], out = new Float64Array(NB + 1);
    const run = (al, keep) => { let x = 0, y = 0, a = al; if (keep) out[NB] = ANG - a;
      for (let i = NB; i > 0; i--) { const s = (i - 0.5) / NB, M = -(x - Math.cos(a) * h / 2) * fy + (y - Math.sin(a) * h / 2) * fx, k = s < g ? 0 : M * C(s), am = a - k * h / 2; x -= Math.cos(am) * h; y -= Math.sin(am) * h; a -= k * h; if (keep) out[i - 1] = ANG - a; }
      return a; };
    let lo = phi, hi = ANG; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (run(m) < ANG) lo = m; else hi = m; }
    run((lo + hi) / 2, true); return out;
  }
  /* aus den Winkeln der Verlauf in der Rutenebene: y längs des Griffs, x zur Seite der Ringe; y0 = Abstand vom Rutenende in m */
  function curveOf(ang, L) {
    const X0 = [0], Y0 = [0]; for (let i = 1; i <= NB; i++) { const a = (ang[i] + ang[i - 1]) / 2; X0.push(X0[i - 1] + Math.sin(a) * L / NB); Y0.push(Y0[i - 1] + Math.cos(a) * L / NB); }
    return y0 => { const t = Math.max(0, Math.min(NB - 1e-6, y0 / L * NB)), i = t | 0, f = t - i, mix = l => l[i] + (l[i + 1] - l[i]) * f; return {x: mix(X0), y: mix(Y0), a: mix(ang)}; };
  }
  const tube = (pts, r, mat, seg, straight) => new X.Mesh(new X.TubeGeometry(straight ? new X.LineCurve3(pts[0], pts[1]) : new X.CatmullRomCurve3(pts, false, "centripetal"), seg || 1, r, 6, false), mat);

  /* ---------- Rute: steht auf +y, Handteil bei 0, Rolle und Ringe auf der Seite +x ---------- */
  const std = (hex, o) => new X.MeshStandardMaterial(Object.assign({color: new X.Color(hex), roughness: 0.6, metalness: 0.05}, o || {}));
  function rod(r, fat, bend) {
    const g = new X.Group(), L = r.len * FT, two = r.two, op = r.ghost ? {transparent: true, opacity: 0.85} : {};
    const cork = std("#d2a878", {roughness: 0.9, ...op}), dark = std("#33383b", {roughness: 0.35, metalness: 0.3, ...op}), metal = std("#b9c0c5", {roughness: 0.3, metalness: 0.45, ...op}), blank = std(r.hex, {roughness: 0.35, ...op}), line = std("#e3a93b", {roughness: 0.8, ...op});
    const add = (geo, mat, x, y, z) => { const m = new X.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; };
    const turned = (pts, mat) => add(new X.LatheGeometry(pts.map(p => new X.Vector2(p[0], p[1])), 28), mat);
    const ring = (y, r0, h, mat) => add(new X.CylinderGeometry(r0, r0, h, 28), mat, 0, y);
    /* Maße des Handteils: Rollenhalter von s0 bis s1, Griff von g0 bis g1 */
    const s0 = two ? 0.125 : 0.012, s1 = s0 + (two ? 0.115 : 0.1), g0 = s1, g1 = g0 + (two ? 0.33 : 0.175);
    if (two) turned([[0, 0], [0.013, 0], [0.018, 0.006], [0.0185, 0.03], [0.0165, 0.07], [0.0165, 0.1], [0.014, 0.12], [0.012, 0.125]], cork);
    ring(two ? 0.004 : 0.006, two ? 0.0145 : 0.0145, 0.012, dark);
    ring((s0 + s1) / 2, 0.0115, s1 - s0, dark); ring(s0 + 0.012, 0.0138, 0.02, metal); ring(s1 - 0.014, 0.0138, 0.022, metal);
    const prof = two
      ? [[0.0125, g0], [0.0165, g0 + 0.012], [0.0175, g0 + 0.07], [0.0162, g0 + 0.17], [0.0168, g0 + 0.25], [0.0155, g0 + 0.3], [0.0095, g1]]
      : [[0.0125, g0], [0.0155, g0 + 0.01], [0.0162, g0 + 0.05], [0.0138, g0 + 0.105], [0.0155, g0 + 0.145], [0.0125, g0 + 0.165], [0.0085, g1]];
    turned(prof, cork);
    ring(g1 + 0.003, 0.0085, 0.008, metal);
    /* Blank: von Weitem dicker gezeichnet, sonst wäre die Spitze unsichtbar */
    const R = [0.0098 * fat, 0.0036 * fat], rad = y => R[0] + (R[1] - R[0]) * (y - g1) / (L - g1);
    const bl = add(new X.CylinderGeometry(R[1], R[0], L - g1, 16, bend ? 96 : 1), blank, 0, (g1 + L) / 2), eyes = [];
    /* Ringe: zur Spitze hin enger gesetzt, Leitring zuerst */
    const n = Math.round(r.len) + 1, y0 = g1 + (L - g1) * 0.2, gs = 1.15;
    for (let i = 0; i <= n; i++) {
      const y = i === n ? L : L - (L - y0) * Math.pow(1 - i / n, 1.35), rr = (i === 0 ? 0.0085 : i === n ? 0.0045 : 0.0065 - 0.0025 * i / n) * gs, b = rad(y);
      const t = add(new X.TorusGeometry(rr, 0.0011 * gs, 6, 20), metal, b + rr + (i === n ? 0 : 0.004 * gs), y); t.rotation.x = PI / 2; eyes.push([t.position.x, y]);
      if (i < n) { ring(y - 0.011 * gs, b * 1.12, 0.014 * gs, dark); ring(y + 0.011 * gs, b * 1.12, 0.014 * gs, dark); }
    }
    /* Rolle mit Fuß, Spule, Schnur und Kurbel */
    const rr = two ? 0.052 : 0.043, w = two ? 0.034 : 0.028, ry = (s0 + s1) / 2, rx = 0.0125 + 0.012 + rr;
    add(new X.BoxGeometry(0.004, (s1 - s0) * 0.78, 0.012), metal, 0.013, ry); add(new X.BoxGeometry(0.016, 0.022, 0.009), metal, 0.02, ry);
    const disc = (r0, h, mat, z, seg) => { const m = add(new X.CylinderGeometry(r0, r0, h, seg || 40), mat, rx, ry, z || 0); m.rotation.x = PI / 2; return m; };
    disc(rr * 0.8, w * 0.8, line); disc(rr, 0.003, dark, -w / 2); disc(rr * 0.96, 0.003, dark, w / 2); disc(rr * 0.22, w + 0.008, metal);
    [-1, 1].forEach(s => { const t = add(new X.TorusGeometry(rr, 0.0022, 8, 44), metal, rx, ry, s * w / 2); t.scale.z = 1; });
    for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 0.4; const m = add(new X.CylinderGeometry(rr * 0.13, rr * 0.13, 0.0036, 18), std("#dfe4e2", op), rx + Math.cos(a) * rr * 0.6, ry + Math.sin(a) * rr * 0.6, w / 2); m.rotation.x = PI / 2; }
    const kn = add(new X.CylinderGeometry(0.0055, 0.0045, 0.02, 16), cork, rx + rr * 0.62, ry - rr * 0.45, w / 2 + 0.011); kn.rotation.x = PI / 2;
    /* gebogen: Blank Punkt für Punkt, Ringe und Wicklungen als Ganzes auf die Kurve setzen; dazu die Schnur durch die Ringe */
    if (bend) {
      const put = (x, y, z) => { const q = bend(y); return V(q.x + Math.cos(q.a) * x, q.y - Math.sin(q.a) * x, z || 0); }, z1 = V(0, 0, 1);
      const p = bl.geometry.attributes.position, mid = bl.position.y; for (let i = 0; i < p.count; i++) { const v = put(p.getX(i), p.getY(i) + mid, p.getZ(i)); p.setXYZ(i, v.x, v.y, v.z); } bl.geometry.computeVertexNormals(); bl.position.y = 0;
      g.children.forEach(c => { if (c === bl || c.position.y <= g1 + 0.01) return; const a = bend(c.position.y).a; c.position.copy(put(c.position.x, c.position.y, c.position.z)); c.quaternion.premultiply(new X.Quaternion().setFromAxisAngle(z1, -a)); });
      g.add(tube([V(rx - rr * 0.6, ry + rr * 0.5)].concat(eyes.map(([x, y]) => put(x, y))), 0.0018 * fat, line, 80));
      g.userData.tip = put(eyes[n][0], L);
    }
    Object.assign(g.userData, {L, g: g1 / L, grip: (g0 + g1) / 2, low: 0.06});
    return g;
  }

  /* ---------- Szene ---------- */
  const clear = g => { while (g.children.length) { const c = g.children.pop(); clear(c); if (c.geometry && !c.userData.keep) c.geometry.dispose(); if (c.material && !c.userData.keep) c.material.dispose(); } };
  const lines = (pts, hex, op) => new X.LineSegments(new X.BufferGeometry().setFromPoints(pts), new X.LineBasicMaterial({color: new X.Color(hex), transparent: op != null, opacity: op == null ? 1 : op}));
  const gripOf = two => two ? 0.57 : 0.287;      /* bis hierher ist die Rute Griff und bleibt gerade */
  function build() {
    const {group, state: S} = ctx, mode = S.view; clear(group); ctx.labels = []; ctx.lab.textContent = "";
    const lab = (cls, html, p, ax) => { const el = document.createElement("div"); el.className = "r3-l r3-" + cls; el.innerHTML = html; ctx.lab.appendChild(el); ctx.labels.push({el, p, ax: ax || [0.5, 1]}); };
    const top = S.frame * FT, box = ctx.box, fat = Math.max(1, S.frame / 10) * (mode === "load" ? 1.75 : 1);
    const pose = mode === "side" ? "stand" : S.a.two ? "two" : "one";
    const man = new X.Mesh(person(pose), ctx.skin); man.userData.keep = true; group.add(man);
    const xL = -0.42;
    if (mode === "side") {
      const rods = [S.a].concat(S.b ? [S.b] : []), gap = Math.max(0.5, S.frame * 0.052);
      rods.forEach((q, i) => { const r = rod(q, fat), x = 0.5 + i * gap; r.position.x = x; group.add(r); lab(i ? "rod r3-cmp" : "rod", q.label, V(x, r.userData.L + 0.03, 0)); });
      box.set(-0.8, -0.14, 0.5 + gap + 0.25, top * 1.1 + 0.14);
    } else {
      const L = S.a.len * FT, F = force(ctx.load), r = rod(S.a, fat, curveOf(ctx.ang, L)), u = r.userData, hand = S.a.two ? V(0.17, 0.965, 0.02) : V(0.33, 1.09, 0.2), d = V(Math.cos(ANG), Math.sin(ANG), 0);
      const seat = o => { o.rotation.z = ANG - PI / 2; o.position.copy(hand.clone().sub(d.clone().multiplyScalar(S.a.two ? u.low : u.grip))); group.add(o); };
      seat(r);
      /* die anderen drei Aktionen unter derselben Last, als dünne Linien dahinter */
      const gh = new X.Group(); S.cols.forEach((hex, i) => { if (i === S.act) return; const c = curveOf(bendOf(i, F, gripOf(S.a.two) / L), L), P = []; for (let k = 6; k <= 36; k++) { const q = c(L * k / 36); P.push(V(q.x, q.y, -0.03 - i * 0.004)); }
        gh.add(tube(P, 0.0046 * fat, new X.MeshBasicMaterial({color: new X.Color(hex), transparent: true, opacity: 0.62}), 60)); });
      seat(gh);
      /* Schnur von der Spitze: läuft in Zugrichtung aus dem Bild, ohne Last hängt sie zum Boden */
      box.set(-0.45, -0.1, 0.3 + top * 0.74 + 0.3, 0.95 + top * Math.sin(ANG) + 0.06);
      r.updateMatrixWorld(true); const tip = u.tip.clone().applyMatrix4(r.matrixWorld), a = pullDir(F), far = Math.min((box.z + 3 - tip.x) / Math.max(1e-3, Math.cos(a)), tip.y / Math.max(1e-3, -Math.sin(a)));
      group.add(tube([tip, tip.clone().add(V(Math.cos(a), Math.sin(a), 0).multiplyScalar(far))], 0.0026 * fat, std("#c98a1c", {roughness: 0.8}), 1, true));
    }
    /* Boden, Schatten, Höhenlinien und Maß der Person */
    const wide = Math.max(1.6, (box.z - box.x) / 2 + 0.3), cx = (box.x + box.z) / 2;
    const fl = new X.Mesh(new X.CircleGeometry(wide, 64), new X.MeshBasicMaterial({color: 0xdfe6dc})); fl.rotation.x = -PI / 2; fl.scale.y = 0.4; fl.position.set(cx, -0.004, 0); group.add(fl);
    const sh = new X.Mesh(new X.CircleGeometry(0.34, 40), new X.MeshBasicMaterial({color: 0x9aa79b, transparent: true, opacity: 0.45})); sh.rotation.x = -PI / 2; sh.scale.y = 0.75; sh.position.set(0.03, 0, 0); group.add(sh);
    if (mode !== "side") return;
    const st = S.step, gp = []; for (let i = 1; i * st.m < box.w - 0.12; i++) { const y = i * st.m; gp.push(V(box.x + 0.02, y, -0.001), V(box.z - 0.05, y, -0.001)); lab("tick", st.t(i), V(box.x + 0.02, y, 0), [0, 1]); }
    group.add(lines(gp, "#8fa396", 0.45));
    group.add(lines([V(xL, 0), V(xL, HUMAN), V(xL - 0.05, 0), V(xL + 0.05, 0), V(xL - 0.05, HUMAN), V(xL + 0.05, HUMAN)], "#39433c"));
    lab("man", S.man, V(xL - 0.03, 1.4, 0), [1, 0.5]);
  }
  /* Ausschnitt so, dass der Rahmen ganz ins Bild passt; er hängt nur vom Rutentyp ab, darum bleibt die Person beim Verstellen der Länge gleich groß */
  function goal() {
    const b = ctx.box, t = Math.tan(ctx.camera.fov * PI / 360), w = b.z - b.x, h = b.w - b.y;
    return {x: (b.x + b.z) / 2, y: (b.y + b.w) / 2, d: Math.max(h / (2 * t), w / (2 * t * ctx.camera.aspect)) * 1.02};
  }
  const HOME = [0, 0.05];
  function place(c) { ctx.cam = c; const {camera: k} = ctx, cp = Math.cos(c.ph); k.position.set(c.x + c.d * Math.sin(c.th) * cp, c.y + c.d * Math.sin(c.ph), c.d * Math.cos(c.th) * cp); k.lookAt(c.x, c.y, 0); k.near = c.d / 50; k.far = c.d * 6; k.updateProjectionMatrix(); render(); }
  function render() {
    if (!ctx) return; const {renderer, scene, camera, key, W, H} = ctx; key.position.copy(camera.position).add(V(0.4 * ctx.cam.d, 0.6 * ctx.cam.d, 0)); renderer.render(scene, camera);
    ctx.labels.forEach(l => { const q = l.p.clone().project(camera), el = l.el, w = el.offsetWidth, h = el.offsetHeight;
      const x = Math.max(2, Math.min(W - w - 2, (q.x + 1) / 2 * W - w * l.ax[0])), y = Math.max(2, Math.min(H - h - 2, (1 - q.y) / 2 * H - h * l.ax[1])); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
  }
  function move(to, quick) {
    cancelAnimationFrame(ctx.raf); const from = ctx.cam;
    if (!from || quick || matchMedia("(prefers-reduced-motion: reduce)").matches) { place(to); return; }
    const t0 = performance.now(), step = t => { if (!ctx) return; const u = Math.min(1, (t - t0) / 380), e = u * u * (3 - 2 * u), c = {}; for (const k in to) c[k] = from[k] + (to[k] - from[k]) * e; place(c); if (u < 1) ctx.raf = requestAnimationFrame(step); };
    ctx.raf = requestAnimationFrame(step);
  }
  function home(quick) { move({...goal(), th: HOME[0], ph: HOME[1]}, quick); }
  function turn(dx, dy) { if (!ctx || !ctx.cam) return; cancelAnimationFrame(ctx.raf); const c = ctx.cam; place({...c, th: c.th + dx, ph: Math.max(0.01, Math.min(1.1, c.ph + dy))}); }

  function mount(host) {
    const renderer = new X.WebGLRenderer({antialias: true, alpha: true}), scene = new X.Scene(), camera = new X.PerspectiveCamera(16, 1, 0.1, 100);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); host.textContent = ""; host.appendChild(renderer.domElement);
    const lab = document.createElement("div"); lab.className = "r3-labs"; lab.setAttribute("aria-hidden", "true"); host.appendChild(lab);
    scene.add(new X.HemisphereLight(0xffffff, 0xa9b0a2, 0.72)); const key = new X.DirectionalLight(0xffffff, 0.55); scene.add(key);
    const group = new X.Group(); scene.add(group);
    ctx = {host, renderer, scene, camera, key, group, lab, labels: [], box: new X.Vector4(), state: null, ang: null, load: 0, run: 0, cam: null, raf: 0, W: 0, H: 0, skin: new X.MeshStandardMaterial({vertexColors: true, roughness: 0.85, metalness: 0})};
    const size = () => { const w = host.clientWidth, h = host.clientHeight; if (w < 2 || h < 2) return; ctx.W = w; ctx.H = h; renderer.setSize(w, h); camera.aspect = w / h; if (ctx.state) { const g = goal(); cancelAnimationFrame(ctx.raf); const a = ctx.cam ? [ctx.cam.th, ctx.cam.ph] : HOME; place({...g, th: a[0], ph: a[1]}); } };
    ctx.size = size; size(); if (typeof ResizeObserver !== "undefined") new ResizeObserver(size).observe(host);
    /* Drehen mit Maus oder Finger; senkrechtes Wischen scrollt weiter die Seite (touch-action: pan-y) */
    let last = null; const cv = renderer.domElement;
    cv.addEventListener("pointerdown", e => { last = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", e => { if (!last) return; turn(-(e.clientX - last[0]) * 0.009, e.pointerType === "touch" ? 0 : (e.clientY - last[1]) * 0.006); last = [e.clientX, e.clientY]; });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => cv.addEventListener(t, () => { last = null; }));
  }
  /* Ruten-Winkel weich in die neue Form führen; beim Ziehen am Regler (s.live) sofort */
  function update(s) {
    if (!ctx) return; const old = ctx.state, key = q => [q.view, q.a.two, q.frame].join(), again = !old || key(old) !== key(s); ctx.state = s; cancelAnimationFrame(ctx.run);
    if (s.view === "load") {
      const g = gripOf(s.a.two) / (s.a.len * FT), to = bendOf(s.act, force(s.load), g), from = !ctx.ang || again && old && old.view !== "load" ? new Float64Array(NB + 1) : ctx.ang.slice(), l0 = ctx.ang && !again ? ctx.load : 0;
      if (!s.live && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const t0 = performance.now(), step = t => { if (!ctx || ctx.state !== s) return; const u = Math.max(0, Math.min(1, (t - t0) / 520)), e = u * u * (3 - 2 * u); ctx.ang = to.map((v, i) => from[i] + (v - from[i]) * e); ctx.load = l0 + (s.load - l0) * e; build(); render(); if (u < 1) ctx.run = requestAnimationFrame(step); };
        ctx.ang = from; ctx.load = l0; build(); if (again) home(!old || old.view !== s.view); ctx.run = requestAnimationFrame(step); return;
      }
      ctx.ang = to; ctx.load = s.load;
    }
    build(); if (again) home(!old || old.view !== s.view); else render();
  }
  return {person, mount, update, turn, home: () => ctx && home(), active: () => !!ctx};
})();
