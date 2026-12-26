"use strict";
/* 3D-Ansicht im Ruten-Konfigurator (three.js, erst bei Bedarf geladen): Rute und eine 1,80 m große Person im selben Maßstab.
   Einheit Meter, x nach vorn (Blickrichtung der Person), y nach oben, z zum Betrachter.
   Maßstäblich sind nur die Längen; Griff, Rolle, Ringe und Dicke sind schematisch.
   Die Person kommt aus person3d.js (PERSON), Licht und Schatten stehen fest zum Betrachter, der Hintergrund ist CSS (.r3-stage).
   ROD3D.mount(host) · update({view: "load", a, act, load, cols, frame}) = Biegung unter Last,
   update({view: "side", a, b, frame}) = Längenvergleich · turn(dx, dy) */
window.ROD3D = (function () {
  const X = window.THREE, PI = Math.PI, FT = 0.3048, HUMAN = 1.8;
  const V = (x, y, z) => new X.Vector3(x, y, z || 0);
  const ANG = 60 * PI / 180;                     // Rutenwinkel über der Waagrechten in der Ansicht unter Last
  let ctx = null;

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
  const lin = hex => new X.Color(hex).convertSRGBToLinear(), std = (hex, o) => new X.MeshStandardMaterial(Object.assign({color: lin(hex), roughness: 0.6, metalness: 0.05}, o || {}));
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
  const lines = (pts, hex, op) => new X.LineSegments(new X.BufferGeometry().setFromPoints(pts), new X.LineBasicMaterial({color: lin(hex), transparent: op != null, opacity: op == null ? 1 : op}));
  const gripOf = two => two ? 0.57 : 0.287;      /* bis hierher ist die Rute Griff und bleibt gerade */
  function build() {
    const {group, state: S} = ctx, mode = S.view; clear(group); ctx.labels = []; ctx.lab.textContent = "";
    const lab = (cls, html, p, ax) => { const el = document.createElement("div"); el.className = "r3-l r3-" + cls; el.innerHTML = html; ctx.lab.appendChild(el); ctx.labels.push({el, p, ax: ax || [0.5, 1]}); };
    const top = S.frame * FT, box = ctx.box, fat = Math.max(1, S.frame / 10) * (mode === "load" ? 1.75 : 1);
    const pose = mode === "side" ? "stand" : S.a.two ? "two" : "one";
    /* Person: wird im Hintergrund gerechnet und kommt dazu, sobald sie fertig ist */
    if (PERSON.has(pose)) { const man = new X.Mesh(PERSON.geo(pose), ctx.skin); man.userData.keep = man.castShadow = man.receiveShadow = true; group.add(man); }
    else PERSON.ready(pose).then(() => { if (ctx && ctx.state) { build(); render(); } });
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
        gh.add(tube(P, 0.0046 * fat, new X.MeshBasicMaterial({color: lin(hex), transparent: true, opacity: 0.62}), 60)); });
      seat(gh);
      /* Schnur von der Spitze: läuft in Zugrichtung aus dem Bild, ohne Last hängt sie zum Boden */
      box.set(-0.45, -0.1, 0.3 + top * 0.74 + 0.3, 0.95 + top * Math.sin(ANG) + 0.06);
      r.updateMatrixWorld(true); const tip = u.tip.clone().applyMatrix4(r.matrixWorld), a = pullDir(F), far = Math.min((box.z + 3 - tip.x) / Math.max(1e-3, Math.cos(a)), tip.y / Math.max(1e-3, -Math.sin(a)));
      group.add(tube([tip, tip.clone().add(V(Math.cos(a), Math.sin(a), 0).multiplyScalar(far))], 0.0026 * fat, std("#c98a1c", {roughness: 0.8}), 1, true));
    }
    /* Boden, Schatten, Höhenlinien und Maß der Person */
    const flat = (geo, mat, x, y, z) => { const o = new X.Mesh(geo, mat); o.rotation.x = -PI / 2; o.position.set(x, y, z); group.add(o); return o; };
    flat(new X.PlaneGeometry(24, 24), new X.ShadowMaterial({opacity: 0.2}), 0, 0, 0).receiveShadow = true;
    [[0.012, 0.105], [0.117, -0.105]].forEach(([x, z]) => { const o = flat(new X.PlaneGeometry(0.5, 0.3), new X.MeshBasicMaterial({map: ctx.blob, transparent: true, depthWrite: false}), x, 0.001, z); o.renderOrder = 1; });
    const reach = Math.max(1.3, Math.hypot(box.z - box.x, box.w) * 0.62), sc = ctx.key.shadow.camera; sc.left = sc.bottom = -reach; sc.right = sc.top = reach; sc.far = 16; sc.updateProjectionMatrix(); ctx.key.target.position.set((box.x + box.z) / 2, box.w * 0.4, 0);
    if (mode !== "side") return;
    const st = S.step, gp = []; for (let i = 1; i * st.m < box.w - 0.12; i++) { const y = i * st.m; gp.push(V(box.x + 0.02, y, -0.001), V(box.z - 0.05, y, -0.001)); lab("tick", st.t(i), V(box.x + 0.02, y, 0), [0, 1]); }
    group.add(lines(gp, "#7d868c", 0.4));
    group.add(lines([V(xL, 0), V(xL, HUMAN), V(xL - 0.05, 0), V(xL + 0.05, 0), V(xL - 0.05, HUMAN), V(xL + 0.05, HUMAN)], "#39433c"));
    lab("man", S.man, V(xL - 0.03, 1.4, 0), [1, 0.5]);
  }
  /* Ausschnitt so, dass der Rahmen ganz ins Bild passt; er hängt nur vom Rutentyp ab, darum bleibt die Person beim Verstellen der Länge gleich groß */
  function goal() {
    const b = ctx.box, t = Math.tan(ctx.camera.fov * PI / 360), w = b.z - b.x, h = b.w - b.y;
    return {x: (b.x + b.z) / 2, y: (b.y + b.w) / 2, d: Math.max(h / (2 * t), w / (2 * t * ctx.camera.aspect)) * 1.02};
  }
  const HOME = [0, 0.05];
  function place(c) { ctx.cam = c; const {camera: k} = ctx, cp = Math.cos(c.ph), d = c.d * (1 + 0.1 * Math.sin(c.th) ** 2); /* gedreht steht die Person näher an der Kamera */ k.position.set(c.x + d * Math.sin(c.th) * cp, c.y + d * Math.sin(c.ph), d * Math.cos(c.th) * cp); k.lookAt(c.x, c.y, 0); k.near = c.d / 50; k.far = c.d * 6; k.updateProjectionMatrix(); render(); }
  function render() {
    if (!ctx) return; const {renderer, scene, camera, key, W, H} = ctx; const a = ctx.cam.th - 0.75, t = key.target.position; key.position.set(t.x + Math.sin(a) * 4.6, t.y + 6, Math.cos(a) * 4.6); ctx.rim.position.set(Math.sin(a + 3.3) * 3, 2.4, Math.cos(a + 3.3) * 3); renderer.render(scene, camera);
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

  /* Stoff, Haut, Glas: Farbe und Rauheit stehen im Netz der Person */
  function skin() {
    const m = new X.MeshStandardMaterial({vertexColors: true, roughness: 1, metalness: 0, side: X.DoubleSide, envMapIntensity: 0.9});
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float gloss;varying float vGl;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGl=gloss;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vGl;").replace("#include <color_fragment>", "vec3 vc=pow(vColor,vec3(2.2));diffuseColor.rgb*=mix(vec3(dot(vc,vec3(.21,.72,.07))),vc,.82);").replace("#include <roughnessmap_fragment>", "float roughnessFactor=vGl;");
    };
    return m;
  }
  /* Umgebung für Spiegelungen und Grundlicht: grauer Raum mit heller Decke und zwei Leuchtflächen */
  function studio(renderer) {
    const s = new X.Scene(), add = (g, c, x, y, z) => { const o = new X.Mesh(g, new X.MeshBasicMaterial({color: new X.Color(c, c, c), side: X.DoubleSide})); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); };
    add(new X.SphereGeometry(20, 24, 12), 0.42, 0, 0, 0); add(new X.PlaneGeometry(16, 16), 1.5, 0, 12, 0.1); add(new X.PlaneGeometry(4, 12), 5, -11, 4, 8); add(new X.PlaneGeometry(3, 12), 3.2, 12, 3, -3); add(new X.PlaneGeometry(24, 24), 0.62, 0, -9, 0.1);
    const g = new X.PMREMGenerator(renderer), t = g.fromScene(s, 0.03).texture; g.dispose(); s.children.forEach(o => { o.geometry.dispose(); o.material.dispose(); }); return t;
  }
  /* weicher Kontaktschatten unter den Schuhen */
  function blob() { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); [[0, 0.42], [0.35, 0.3], [0.7, 0.08], [1, 0]].forEach(([t, a]) => g.addColorStop(t, `rgba(20,22,26,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new X.CanvasTexture(c); }

  function mount(host) {
    const renderer = new X.WebGLRenderer({antialias: true, alpha: true}), scene = new X.Scene(), camera = new X.PerspectiveCamera(16, 1, 0.1, 100);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); host.textContent = ""; host.appendChild(renderer.domElement);
    const lab = document.createElement("div"); lab.className = "r3-labs"; lab.setAttribute("aria-hidden", "true"); host.appendChild(lab);
    renderer.outputEncoding = X.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = X.PCFSoftShadowMap;
    /* Studiolicht: weiches Umgebungslicht aus hellen Flächen, Hauptlicht mit Schatten von links oben, Kantenlicht von hinten */
    scene.environment = studio(renderer); scene.add(new X.HemisphereLight(0xffffff, 0xa39f98, 0.34));
    const key = new X.DirectionalLight(0xfff6ea, 1.02), rim = new X.DirectionalLight(0xe4ecff, 0.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4; key.shadow.bias = -0.0012; key.shadow.normalBias = 0.014; scene.add(key, key.target, rim);
    const group = new X.Group(); scene.add(group);
    ctx = {host, renderer, scene, camera, key, rim, blob: blob(), group, lab, labels: [], box: new X.Vector4(), state: null, ang: null, load: 0, run: 0, cam: null, raf: 0, W: 0, H: 0, skin: skin()};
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
  return {mount, update, turn, home: () => ctx && home(), active: () => !!ctx};
})();
