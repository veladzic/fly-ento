"use strict";
/* 3D-Ansicht des Fliegen-Baukastens (three.js wird erst bei Bedarf geladen). */
const FB3D = (function () {
  const T = window.THREE;
  const COLOR = id => FB.COLORS.find(c => c.id === id) || {};
  let ctx = null, sig = "";

  const prof = t => Math.sqrt(Math.max(0, 1 - Math.pow(2 * Math.max(0, Math.min(1, t)) - 1, 2)));
  const mat = (colorId, o) => { const c = COLOR(colorId); o = o || {}; return new T.MeshStandardMaterial({ color: new T.Color(c.hex || "#8a8f96"), metalness: o.metal != null ? o.metal : (c.metal ? 0.85 : 0.12), roughness: o.rough != null ? o.rough : (c.metal ? 0.3 : 0.75) }); };
  const bodyMat = slot => { const c = COLOR(slot.color), m = slot.material; let metalness = 0.12, roughness = 0.78; if (m === "tinsel") { metalness = 0.7; roughness = 0.25; } else if (m === "peacock") { metalness = 0.35; roughness = 0.45; } else if (m === "floss") { metalness = 0.22; roughness = 0.32; } else if (m === "chenille") roughness = 0.92; else if (m === "foam") roughness = 0.6; else if (m === "rubber") { roughness = 0.22; metalness = 0.05; } if (c.metal) { metalness = 0.85; roughness = 0.3; } return new T.MeshStandardMaterial({ color: new T.Color(c.hex || "#8a8f96"), metalness, roughness }); };

  function buildFly(build) {
    const grp = new T.Group(), slots = build.slots, get = t => slots.find(s => s.type === t), on = s => s && s.enabled !== false;
    const beadSlot = get("bead"), beadOn = on(beadSlot), headS = get("head"), deerHead = !!(headS && on(headS) && headS.material === "deerhair");
    const x0 = (beadOn ? -1.7 : -1.9) + (deerHead ? 0.8 : 0), x1 = 1.9, bodyLen = x1 - x0;
    const body = get("body"), shp = (body && body.style) || "normal";
    const radFor = m => ({ floss: 0.12, tinsel: 0.13, pheasant: 0.18, peacock: 0.2, dubbing_syn: 0.24, dubbing_nat: 0.26, chenille: 0.32, foam: 0.3, rubber: 0.1 })[m] || 0.22;
    const bodyR = body ? radFor(body.material) : 0.26;
    const taperK = body && body.material === "chenille" ? 0.12 : 0.42;
    const taper = tt => 1 - taperK * Math.max(0, Math.min(1, tt));          // tt: 0 = vorn (Öhr), 1 = hinten (Bogen)
    const ell = (t, a, b, pw) => (t <= a || t >= b) ? 0 : Math.pow(Math.max(0, 1 - Math.pow((t - (a + b) / 2) / ((b - a) / 2), 2)), pw == null ? 0.5 : pw);
    let bx0 = x0, bLen = bodyLen;
    if (shp === "beetle") { bLen = bodyLen * 0.5; bx0 = x1 - bLen; } else if (shp === "isopod") { bLen = bodyLen * 0.55; bx0 = x1 - bLen - 0.1; } else if (shp === "ball") { bLen = 1.25; bx0 = x0 + 0.55; } else if (shp === "foam") { bLen = bodyLen * 0.9; bx0 = x0 + 0.3; } else if (deerHead) { bx0 = x0 + 0.5; bLen = x1 - bx0; }
    const rAt = shp === "ant" ? (tt => Math.max(0.06, 0.34 * ell(tt, 0, 0.44), 0.38 * ell(tt, 0.47, 1)))
      : shp === "beetle" ? (tt => Math.max(0.03, 0.46 * ell(tt, 0, 1, 0.4)))
      : shp === "foam" ? (tt => 0.36 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * tt - 1), 7)), 0.5) + 0.03)
      : shp === "ball" ? (tt => Math.max(0.03, 0.6 * ell(tt, 0, 1, 0.5)))
      : shp === "isopod" ? (tt => Math.max(0.03, 0.4 * ell(tt, 0, 1, 0.46)))
      : (tt => bodyR * Math.max(0.22, prof(tt)) * taper(tt));
    const fiber = (p0, p1, rad, m) => grp.add(new T.Mesh(new T.TubeGeometry(new T.LineCurve3(p0, p1), 1, rad, 6, false), m));
    const hs0 = get("hook") || {}, fin = { blacknickel: ["#30343a", 0.8, 0.36], bronze: ["#a97a3e", 0.85, 0.34], nickel: ["#aeb4ba", 0.92, 0.24] }[hs0.style] || ["#30343a", 0.8, 0.36];
    const hookMat = new T.MeshStandardMaterial({ color: new T.Color(fin[0]), metalness: fin[1], roughness: fin[2] });
    const ht = (get("hook") && get("hook").material) || "nymph";
    const HK = ({ dry: { wr: 0.040, sx: 2.02, R: 0.36, eyeR: 0.135, eye: "down", drop: 0 }, nymph: { wr: 0.050, sx: 2.12, R: 0.44, eyeR: 0.150, eye: "down", drop: 0 }, streamer: { wr: 0.062, sx: 2.70, R: 0.56, eyeR: 0.180, eye: "straight", drop: 0 }, jig: { wr: 0.050, sx: 1.9, R: 0.46, eyeR: 0.14, eye: "up", drop: 0 }, scud: { wr: 0.050, sx: 1.98, R: 0.44, eyeR: 0.150, eye: "down", drop: 0.42 } })[ht] || { wr: 0.050, sx: 2.12, R: 0.44, eyeR: 0.150, eye: "down", drop: 0 };
    const eyeX = -2.35, sxE = HK.sx, drop = HK.drop;
    const spine = drop > 0 ? (x => { let t = (x - eyeX) / (sxE - eyeX); t = Math.max(0, Math.min(1, t)); return -drop * Math.pow(t, 1.6); }) : (() => 0);
    { const sx = HK.sx, R = HK.R, wr = HK.wr, ey = spine(sx), pts = [], fx = eyeX + 0.12;
      pts.push(new T.Vector3(fx, spine(fx), 0));
      for (let i = 1; i <= 16; i++) { const x = fx + (sx - fx) * (i / 16); pts.push(new T.Vector3(x, spine(x), 0)); }
      const cx = sx, cyc = ey - R;
      for (let a = 90; a >= -96; a -= 6) { const r = a * Math.PI / 180; pts.push(new T.Vector3(cx + R * Math.cos(r), cyc + R * Math.sin(r), 0)); }
      const tipX = sx - 1.45 * R, tipY = ey - 1.02 * R;
      pts.push(new T.Vector3(sx - 0.55 * R, ey - 1.98 * R, 0)); pts.push(new T.Vector3(tipX, tipY, 0));
      const curve = new T.CatmullRomCurve3(pts);
      grp.add(new T.Mesh(new T.TubeGeometry(curve, 220, wr, 16, false), hookMat));
      { const t1 = curve.getPoint(1), t0 = curve.getPoint(0.97), dir = t1.clone().sub(t0).normalize(), cone = new T.Mesh(new T.ConeGeometry(wr, wr * 6, 14), hookMat); cone.position.copy(t1.clone().add(dir.clone().multiplyScalar(wr * 2.6))); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); grp.add(cone); }
      { const bp = curve.getPoint(0.92), bp2 = curve.getPoint(0.86), dir = bp.clone().sub(bp2).normalize(), out = new T.Vector3(dir.y, -dir.x, 0).normalize(), tip = bp.clone().add(dir.clone().multiplyScalar(-R * 0.14)).add(out.clone().multiplyScalar(R * 0.32)); grp.add(new T.Mesh(new T.TubeGeometry(new T.LineCurve3(bp, tip), 1, wr * 0.62, 8, false), hookMat)); }
      { const a = HK.eye === "down" ? 26 * Math.PI / 180 : 0, er = HK.eyeR, gap = wr * 1.2, F = new T.Vector3(fx, spine(fx), 0), dir = HK.eye === "up" ? new T.Vector3(0, 1, 0) : new T.Vector3(-Math.cos(a), -Math.sin(a), 0), Ec = F.clone().add(dir.clone().multiplyScalar(gap + er));
        const eye = new T.Mesh(new T.TorusGeometry(er, wr * 0.82, 14, 30), hookMat); eye.position.copy(Ec); grp.add(eye);
        const N = Ec.clone().sub(dir.clone().multiplyScalar(er)); grp.add(new T.Mesh(new T.TubeGeometry(new T.LineCurve3(F, N), 1, wr, 8, false), hookMat)); }
    }

    if (body && shp !== "worm") {
      const lpts = [new T.Vector2(0.001, bx0)]; for (let i = 0; i <= 40; i++) { const tt = i / 40; lpts.push(new T.Vector2(Math.max(0.012, rAt(tt)), bx0 + tt * bLen)); } lpts.push(new T.Vector2(0.001, bx0 + bLen));
      const lathe = (pp, a, b2) => { const g = new T.LatheGeometry(pp, 44, a, b2); g.rotateZ(-Math.PI / 2); const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, pa.getY(i) + spine(pa.getX(i))); g.computeVertexNormals(); return g; };
      grp.add(new T.Mesh(lathe(lpts), bodyMat(body)));
      const SH = { beetle: [0.62, 1, true, "#1c1c1c"], foam: [0.5, 1, false, "#e0b030"], scud: [0.5, 0.55, false, "#c8b890"], isopod: [0.56, 0.62, false, "#9a9ea4"] }[shp];
      if (SH) { const th = Math.acos(1 - 2 * SH[0]), shc = body.shell ? COLOR(body.shell).hex : SH[3];
        grp.add(new T.Mesh(lathe(lpts.map(q => new T.Vector2(q.x * 1.045 + 0.005, q.y)), 1.5 * Math.PI - th, 2 * th), new T.MeshStandardMaterial({ color: new T.Color(shc), roughness: SH[2] ? 0.18 : 0.5, metalness: SH[2] ? 0.15 : 0.05, transparent: SH[1] < 1, opacity: SH[1], side: T.DoubleSide })));
        if (shp === "foam" || shp === "scud" || shp === "isopod") { const nr = shp === "foam" ? 3 : 8, rm = new T.MeshStandardMaterial({ color: new T.Color("#222222"), roughness: 0.8 }); for (let i = 1; i <= nr; i++) { const tt = i / (nr + 1), x = bx0 + tt * bLen, tor = new T.Mesh(new T.TorusGeometry(rAt(tt) * 1.05, 0.012, 6, 24), rm); tor.position.set(x, spine(x), 0); tor.rotation.y = Math.PI / 2; grp.add(tor); } } }
      if (shp === "hump") { const hc2 = new T.Color(body.shell ? COLOR(body.shell).hex : "#a8794a"), hm = new T.MeshStandardMaterial({ color: hc2, roughness: 0.95 }), dome = new T.Mesh(new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), hm), dx = bx0 + bLen * 0.42;
        dome.scale.set(bLen * 0.4, 0.5, 0.46); dome.position.set(dx, rAt(0.45) * 0.6 + spine(dx), 0); grp.add(dome);
        for (let j = 0; j < 40; j++) { const a = j / 40 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), px = dx + bLen * 0.36, yy = 0.18 + Math.abs(sn) * 0.12; fiber(new T.Vector3(px - 0.15, rAt(0.8) * 0.5 + yy * 0.5 * Math.abs(sn), c * 0.36), new T.Vector3(px + 0.25 + (j % 5) * 0.05, rAt(0.8) * 0.5 + yy * 0.4, c * 0.5), 0.012, hm); } }
      const bmth = body.material, bcol = new T.Color(COLOR(body.color).hex || "#8a8f96");
      if (bmth === "peacock") {
        const bands = 14, perBand = 18;
        for (let w = 1; w < bands; w++) { const tt = w / bands, x = bx0 + tt * bLen, rr = rAt(tt), sy = spine(x);
          for (let j = 0; j < perBand; j++) { const ang = j / perBand * Math.PI * 2 + w * 0.4, nx = Math.cos(ang), ny = Math.sin(ang), flu = 0.46 * (0.6 + 0.5 * (((w * 7 + j * 5) % 13) / 13)); const p0 = new T.Vector3(x, sy + nx * rr * 0.96, ny * rr * 0.96), p1 = new T.Vector3(x - 0.05, sy + nx * (rr + flu), ny * (rr + flu)); fiber(p0, p1, 0.011, new T.MeshStandardMaterial({ color: bcol.clone().multiplyScalar(0.8 + 0.4 * (((j * 53) % 11) / 11)), roughness: 0.92, metalness: 0.3 })); } }
      } else if (bmth === "pheasant") {
        const rm = new T.MeshStandardMaterial({ color: new T.Color("#2e2013"), roughness: 0.7, metalness: 0.05 });
        for (let i = 1; i < 9; i++) { const tt = i / 9, x = bx0 + tt * bLen, tor = new T.Mesh(new T.TorusGeometry(rAt(tt) * 1.02, 0.015, 7, 20), rm); tor.position.set(x, spine(x), 0); tor.rotation.y = Math.PI / 2; grp.add(tor); }
      }
      if (bmth === "floss" || bmth === "tinsel") {
        const metal = bmth === "tinsel", tubeR = bmth === "floss" ? 0.016 : 0.022;
        const wm = new T.MeshStandardMaterial({ color: metal ? bcol.clone() : bcol.clone().multiplyScalar(0.62), roughness: metal ? 0.16 : 0.7, metalness: metal ? 0.88 : 0.06 });
        for (let i = 1; i < 14; i++) { const tt = i / 14, x = bx0 + tt * bLen, tor = new T.Mesh(new T.TorusGeometry(rAt(tt) * 1.03, tubeR, 9, 26), wm); tor.position.set(x, spine(x), 0); tor.rotation.y = Math.PI / 2; grp.add(tor); }
      }
      if (bmth === "chenille" || bmth === "dubbing_nat" || bmth === "dubbing_syn") {
        const fm = new T.MeshStandardMaterial({ color: bcol.clone().multiplyScalar(0.9), roughness: 0.97, metalness: 0.02 }), bands = bmth === "chenille" ? 20 : 28, per = bmth === "chenille" ? 14 : 14, len = bmth === "chenille" ? 0.11 : 0.045;
        for (let w = 1; w < bands; w++) { const tt = w / bands, x = bx0 + tt * bLen, rr = rAt(tt), sy = spine(x);
          for (let j = 0; j < per; j++) { const ang = j / per * Math.PI * 2 + w * 0.7, nx = Math.cos(ang), ny = Math.sin(ang), f = len * (0.55 + 0.7 * (((w * 7 + j * 5) % 13) / 13)); fiber(new T.Vector3(x, sy + nx * rr * 0.9, ny * rr * 0.9), new T.Vector3(x - 0.04 + (((j * 3) % 3 - 1) * 0.025), sy + nx * (rr + f), ny * (rr + f)), 0.009, fm); } }
      }
    }

    if (body && shp === "worm") { const rub = body.material === "rubber", rad = rub ? 0.075 : 0.11, pts = [];
      for (let i = 0; i <= 8; i++) { const x = x0 + 0.5 + (x1 - x0 - 0.5) * i / 8; pts.push(new T.Vector3(x, spine(x), 0)); }
      for (let k = 1; k <= 14; k++) { const f = k / 14, x = x1 + f * 2.7; pts.push(new T.Vector3(x, spine(x1) - f * 0.4 + Math.sin(f * Math.PI * (rub ? 2.8 : 1.6)) * (rub ? 0.45 : 0.12), Math.sin(f * Math.PI * (rub ? 2.2 : 1.2) + 0.6) * (rub ? 0.3 : 0.1))); }
      const cv = new T.CatmullRomCurve3(pts); grp.add(new T.Mesh(new T.TubeGeometry(cv, 180, rad, 10, false), bodyMat(body)));
      if (!rub) { const fm = new T.MeshStandardMaterial({ color: new T.Color(COLOR(body.color).hex || "#aa3333"), roughness: 0.97 }); for (let j = 0; j < 90; j++) { const pt = cv.getPoint(j / 90), a = j * 2.4, l = 0.1 + (j % 4) * 0.02; fiber(pt, new T.Vector3(pt.x - 0.03, pt.y + Math.cos(a) * (rad + l), pt.z + Math.sin(a) * (rad + l)), 0.009, fm); } } }

    const rib = get("rib");
    if (rib && on(rib) && shp !== "worm" && shp !== "ball") { const turns = 8, segs = 130, rpts = []; for (let i = 0; i <= segs; i++) { const tt = i / segs, x = bx0 + tt * bLen, ang = tt * turns * Math.PI * 2, rr = rAt(tt) * 1.05 + 0.01; rpts.push(new T.Vector3(x, spine(x) + Math.cos(ang) * rr, Math.sin(ang) * rr)); } grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rpts), 180, 0.028, 8, false), mat(rib.color, {}))); }

    const thorax = get("thorax");
    if (thorax && on(thorax)) { const tcol = new T.Color(COLOR(thorax.color).hex || "#8a8f96"), tx = x0 + 0.55, trX = 0.55, trR = bodyR * 1.5, sy = spine(tx);
      const tm = new T.Mesh(new T.SphereGeometry(1, 22, 16), new T.MeshStandardMaterial({ color: tcol, roughness: 0.97, metalness: 0.02 })); tm.scale.set(trX, trR, trR); tm.position.set(tx, sy, 0); grp.add(tm);
      const fm = new T.MeshStandardMaterial({ color: tcol.clone().multiplyScalar(0.92), roughness: 0.99, metalness: 0 });
      for (let l = 0; l < 7; l++) { const u = l / 6, lx = tx + (u - 0.5) * trX * 1.7, rr = trR * Math.sqrt(Math.max(0.05, 1 - Math.pow((u - 0.5) * 2, 2)));
        for (let j = 0; j < 16; j++) { const ang = j / 16 * Math.PI * 2 + l * 0.55, nx = Math.cos(ang), ny = Math.sin(ang), f = 0.14 * (0.55 + 0.7 * (((l * 7 + j * 5) % 13) / 13)); fiber(new T.Vector3(lx, sy + nx * rr * 0.85, ny * rr * 0.85), new T.Vector3(lx + (((j * 3) % 3 - 1) * 0.03), sy + nx * (rr + f), ny * (rr + f)), 0.007, fm); } } }

    const tail = get("tail");
    if (tail && on(tail)) { const tc = mat(tail.color, { rough: 0.7 }), n = tail.material === "marabou" ? 9 : tail.material === "krystal" ? 6 : 4, rad = tail.material === "marabou" ? 0.045 : 0.03;
      for (let i = 0; i < n; i++) { const s = (n > 1 ? i / (n - 1) : 0.5) - 0.5; grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(x1 * 0.95, 0, 0), new T.Vector3(x1 + 0.5, -0.08, s * 0.5), new T.Vector3(x1 + 1.15, -0.25, s * 0.95), new T.Vector3(x1 + 1.7, -0.42, s * 1.15)]), 26, rad, 6, false), tc)); } }

    const hackle = get("hackle");
    if (hackle && on(hackle)) { const hc = mat(hackle.color, { rough: 0.78 }), style = hackle.style || "collar", lenMul = { short: 0.7, med: 1, long: 1.7, xlong: 2.3 }[hackle.hackLen || "med"], swRad = (hackle.hackSweep != null ? hackle.hackSweep : 18) * Math.PI / 180;
      if (style === "legs" || style === "bugs" || style === "knot") { const rad = style === "legs" ? 0.032 : 0.02, L = lenMul * (style === "legs" ? 1 : 0.85), mid = t2 => bx0 + t2 * bLen;
        const limb = pts => { grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, rad, 6, false), hc)); pts.slice(1, -1).forEach(k => { const j = new T.Mesh(new T.SphereGeometry(rad * 1.5, 8, 6), hc); j.position.copy(k); grp.add(j); }); };
        if (style === "legs") { [0.18, 0.42, 0.66].forEach((t2, i) => { const x = mid(t2), r = rAt(t2); for (let j = 0; j < 6; j++) { const ph = j / 6 * Math.PI * 2 + i * 0.5, dy = Math.sin(ph), dz = Math.cos(ph); limb([new T.Vector3(x, spine(x) + dy * r * 0.8, dz * r * 0.8), new T.Vector3(x + 0.1, spine(x) + dy * (r + 0.4 * L), dz * (r + 0.4 * L)), new T.Vector3(x + 0.3 + i * 0.12, spine(x) + dy * (r + 0.85 * L), dz * (r + 0.85 * L))]); } }); }
        else { const xs = [-0.3, 0, 0.35]; [0.1, 0.28, 0.46].forEach((t2, i) => { const tq = shp === "ant" ? t2 * 0.8 : t2 + (shp === "beetle" ? 0.1 : 0), x = mid(tq), r = rAt(tq); [-1, 1].forEach(sg => { const a = new T.Vector3(x, spine(x) - r * 0.25, sg * r * 0.85), hind = style === "knot" && i === 2;
          limb(hind ? [a, new T.Vector3(x + 0.9 * L, spine(x) + 0.35, sg * (r + 0.4)), new T.Vector3(x + 1.6 * L, spine(x) - 0.7, sg * (r + 0.5)), new T.Vector3(x + 1.85 * L, spine(x) - 0.82, sg * (r + 0.5))] : [a, new T.Vector3(x + xs[i] * 0.35 * L, spine(x) - 0.25 * L, sg * (r + 0.35 * L)), new T.Vector3(x + xs[i] * 0.7 * L, spine(x) - 0.75 * L, sg * (r + 0.55 * L))]); }); }); } }
      else if (style === "palmered") { const ext = 0.42 * lenMul, backShift = Math.sin(swRad) * ext * 1.5, rings = 6;
        for (let r = 0; r < rings; r++) { const cx = bx0 + 0.25 + (bLen - 0.4) * (r / (rings - 1)), br = rAt((cx - bx0) / bLen) + 0.03;
          for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + r * 0.35; fiber(new T.Vector3(cx, Math.sin(a) * br * 0.9, Math.cos(a) * br * 0.9), new T.Vector3(cx + backShift, Math.sin(a) * (br + ext), Math.cos(a) * (br + ext)), 0.012, hc); } } }
      else { const cx = x0 + 0.12, N = 60, ext = 0.8 * lenMul, backShift = Math.sin(swRad) * ext; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; fiber(new T.Vector3(cx, Math.sin(a) * bodyR * 0.9, Math.cos(a) * bodyR * 0.9), new T.Vector3(cx - 0.4 + backShift, Math.sin(a) * (bodyR + ext), Math.cos(a) * (bodyR + ext)), 0.012, hc); } } }

    const wing = get("wing");
    if (wing && on(wing)) { const wc = mat(wing.color, { rough: 0.62 }), st = wing.style || "tent";
      if (st === "upright") { for (let i = 0; i < 12; i++) { const s = i / 11 - 0.5; fiber(new T.Vector3(x0 + 0.35 + s * 0.12, bodyR * 0.55, s * 0.2), new T.Vector3(x0 + 0.2 + s * 0.3, bodyR + 1.05, s * 0.45), 0.02, wc); } }
      else if (st === "tent") { for (let i = 0; i < 18; i++) { const f = i / 17, s = f - 0.5, base = new T.Vector3(x0 + 0.5, bodyR * 0.8, s * bodyR * 1.4), mid = new T.Vector3((x0 + x1) / 2 + 0.3, bodyR + 0.55 + Math.abs(f - 0.5) * 0.3, s * bodyR * 1.7), tip = new T.Vector3(x1 + 0.55, bodyR + 0.7 - f * 0.15, s * bodyR * 2.0); fiber(mid, tip, 0.016, wc); fiber(base, mid, 0.018, wc); } }
      else if (st === "spent" && shp === "ant") { const wm = new T.MeshStandardMaterial({ color: new T.Color(COLOR(wing.color).hex || "#aaaabb"), transparent: true, opacity: 0.55, roughness: 0.35, side: T.DoubleSide });
        [-1, 1].forEach(sg => { const w = new T.Mesh(new T.SphereGeometry(1, 20, 8), wm); w.scale.set(1.2, 0.012, 0.26); w.position.set(bx0 + bLen * 0.55, rAt(0.6) + 0.1, sg * 0.2); w.rotation.set(sg * 0.1, sg * 0.08, 0); grp.add(w); }); }
      else if (st === "spent") { for (let i = 0; i < 12; i++) { const f = i / 11;[-1, 1].forEach(sg => fiber(new T.Vector3(x0 + 0.35, bodyR * 0.5, 0), new T.Vector3(x0 + 0.2 - f * 0.15, bodyR * 0.55 + f * 0.05, sg * (0.5 + f * 1.0)), 0.016, wc)); } }
      else if (st === "post" || st === "parachute") { for (let i = 0; i < 10; i++) { const s = i / 9 - 0.5; fiber(new T.Vector3(x0 + 0.35, bodyR * 0.6, s * 0.1), new T.Vector3(x0 + 0.3 + s * 0.25, bodyR + 1.1, s * 0.18), 0.02, wc); }
        if (st === "parachute") { const hk = get("hackle"), hcl = hk && on(hk) ? mat(hk.color, { rough: 0.78 }) : wc, cx = x0 + 0.35, cy = bodyR * 0.62;
          for (let i = 0; i < 30; i++) { const j = ((i * 37) % 100) / 100, a = i / 30 * Math.PI * 2 + (j - 0.5) * 0.32, RR = 0.55 + j * 0.42, yj = (((i * 53) % 100) / 100 - 0.5) * 0.12; fiber(new T.Vector3(cx, cy, 0), new T.Vector3(cx + Math.cos(a) * RR, cy + yj, Math.sin(a) * RR), 0.011, hcl); } } }
      else if (st === "wound") { const ext = ({ short: 0.7, med: 1, long: 1.7, xlong: 2.3 }[wing.hackLen || "med"]) * 0.85, cx = x0 + 0.12, r0 = bodyR * 0.6; for (let i = 0; i < 34; i++) { const j = ((i * 37) % 100) / 100, a = i / 34 * Math.PI * 2, ll = ext * (0.8 + 0.4 * j); fiber(new T.Vector3(cx, Math.cos(a) * r0, Math.sin(a) * r0), new T.Vector3(cx + (j - 0.5) * 0.08, Math.cos(a) * (r0 + ll), Math.sin(a) * (r0 + ll)), 0.012, wc); } }
      else if (st === "streamer") { for (let i = 0; i < 18; i++) { const s = i / 17 - 0.5; fiber(new T.Vector3(x0, bodyR * 0.3, s * bodyR * 0.9), new T.Vector3(x1 + 2.3, -0.05 + s * 0.1, s * 1.0), 0.02, wc); } } }

    const wt = get("weight");
    if (wt && on(wt) && wt.material === "dumbbell") { const dm = new T.MeshStandardMaterial({ color: new T.Color("#cfd3d8"), metalness: 0.8, roughness: 0.3 }), bar = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.72, 12), dm); bar.position.set(x0 + 0.05, 0, 0); bar.rotation.x = Math.PI / 2; grp.add(bar);
      [-1, 1].forEach(sd => { const e = new T.Mesh(new T.SphereGeometry(0.15, 16, 12), dm); e.position.set(x0 + 0.05, 0, sd * 0.36); grp.add(e); const p = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), new T.MeshStandardMaterial({ color: new T.Color("#0c0c0d"), roughness: 0.5 })); p.position.set(x0 - 0.03, 0.02, sd * 0.44); grp.add(p); }); }

    if (beadOn) { const c = COLOR(beadSlot.color), bm = new T.MeshStandardMaterial({ color: new T.Color(c.hex || "#d4af37"), metalness: c.metal ? 0.95 : 0.45, roughness: c.metal ? 0.18 : 0.35 }), b = new T.Mesh(new T.SphereGeometry(0.34, 30, 24), bm); const bxp = deerHead ? -2.0 : x0 - 0.18; b.position.set(bxp, spine(bxp), 0); grp.add(b); }
    if (deerHead) { const hm = new T.MeshStandardMaterial({ color: new T.Color(COLOR(headS.color).hex || "#b08a5a"), roughness: 0.96 }), hx = x0 - 0.15, h = new T.Mesh(new T.SphereGeometry(1, 30, 20), hm); h.scale.set(0.72, 0.58, 0.58); h.position.set(hx, 0, 0); grp.add(h);
      for (let j = 0; j < 80; j++) { const a = j / 80 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), k2 = 0.8 + (j % 4) * 0.08; fiber(new T.Vector3(hx + 0.5, sn * 0.4, c * 0.4), new T.Vector3(hx + 0.95 + (j % 5) * 0.07, sn * 0.62 * k2, c * 0.62 * k2), 0.013, hm); } }
    else if (!deerHead) { const head = get("head"); if (head && on(head)) { const h = new T.Mesh(new T.SphereGeometry(head.material === "dubbing" ? 0.3 : 0.16, 18, 14), mat(head.color, {})); h.scale.set(1, 1.1, 1.1); h.position.set(x0 - 0.06, 0, 0); grp.add(h); } }

    grp.position.set(-0.35, 0.05, 0);
    return grp;
  }

  function clear(g) { while (g.children.length) { const c = g.children.pop(); if (c.geometry) c.geometry.dispose(); if (c.material) (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => m.dispose()); if (c.children && c.children.length) clear(c); } }

  function mount(host, build) {
    destroy();
    const w = host.clientWidth || 360, h = host.clientHeight || 260;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, w / h, 0.1, 100); camera.position.set(0.4, 1.1, 8.5);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h); host.appendChild(renderer.domElement);
    const controls = new T.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.09; controls.autoRotate = true; controls.autoRotateSpeed = 1.2; controls.enablePan = false; controls.minDistance = 4.5; controls.maxDistance = 16; controls.target.set(0, -0.1, 0);
    scene.add(new T.HemisphereLight(0xdcecff, 0x3a342c, 1.0));
    const key = new T.DirectionalLight(0xffffff, 1.15); key.position.set(5, 7, 5); scene.add(key);
    const fill = new T.DirectionalLight(0xaad4ff, 0.5); fill.position.set(-6, 2, 4); scene.add(fill);
    const rim = new T.DirectionalLight(0xffffff, 0.8); rim.position.set(-3, 4, -7); scene.add(rim);
    const group = new T.Group(); scene.add(group);
    ctx = { host, renderer, scene, camera, controls, group, raf: 0, paused: false };
    const loop = () => { if (!ctx) return; ctx.raf = requestAnimationFrame(loop); if (ctx.paused) return; controls.update(); renderer.render(scene, camera); };
    loop();
    ctx.ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => resize()) : null; if (ctx.ro) ctx.ro.observe(host);
    update(build);
  }
  function resize() { if (!ctx) return; const w = ctx.host.clientWidth, h = ctx.host.clientHeight; if (w < 2 || h < 2) return; ctx.renderer.setSize(w, h); ctx.camera.aspect = w / h; ctx.camera.updateProjectionMatrix(); }
  function update(build) { if (!ctx) return; const s = JSON.stringify(build.slots); if (s === sig && ctx.group.children.length) return; sig = s; clear(ctx.group); try { ctx.group.add(buildFly(build)); } catch (err) { console.error("3D-Aufbau fehlgeschlagen", err); } }
  function destroy() { if (!ctx) return; cancelAnimationFrame(ctx.raf); if (ctx.ro) ctx.ro.disconnect(); clear(ctx.group); try { ctx.controls.dispose(); ctx.renderer.dispose(); if (ctx.renderer.domElement.parentNode) ctx.renderer.domElement.parentNode.removeChild(ctx.renderer.domElement); } catch (e) { /* egal */ } ctx = null; sig = ""; }
  return { mount, update, destroy, active: () => !!ctx, pause: p => { if (ctx) ctx.paused = !!p; } };
})();
window.FB3D = FB3D;
