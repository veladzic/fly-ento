/* Einmaliger Patch: Körperformen, Beine, Rehhaarkopf und Hakenfinish für die 3D-Ansicht. */
const fs = require("fs");
const p = __dirname + "/../site/builder3d.js";
let s = fs.readFileSync(p, "utf8");
const rep = (a, b) => { if (!s.includes(a)) throw new Error("fehlt: " + a.slice(0, 70)); s = s.replace(a, () => b); };

// A) Länge / Kopf
rep(`const beadSlot = get("bead"), beadOn = on(beadSlot), x0 = beadOn ? -1.7 : -1.9, x1 = 1.9, bodyLen = x1 - x0, midX = (x0 + x1) / 2;`,
`const beadSlot = get("bead"), beadOn = on(beadSlot), headS = get("head"), deerHead = !!(headS && on(headS) && headS.material === "deerhair");
    const x0 = (beadOn ? -1.7 : -1.9) + (deerHead ? 0.8 : 0), x1 = 1.9, bodyLen = x1 - x0;`);
// B) Profil
rep(`const body = get("body");
    const radFor = m => ({ floss: 0.12, tinsel: 0.13, pheasant: 0.18, peacock: 0.2, dubbing_syn: 0.24, dubbing_nat: 0.26, chenille: 0.32 })[m] || 0.22;`,
`const body = get("body"), shp = (body && body.style) || "normal";
    const radFor = m => ({ floss: 0.12, tinsel: 0.13, pheasant: 0.18, peacock: 0.2, dubbing_syn: 0.24, dubbing_nat: 0.26, chenille: 0.32, foam: 0.3, rubber: 0.1 })[m] || 0.22;`);
rep(`const rAt = tt => bodyR * Math.max(0.22, prof(tt)) * taper(tt);`,
`const ell = (t, a, b, pw) => (t <= a || t >= b) ? 0 : Math.pow(Math.max(0, 1 - Math.pow((t - (a + b) / 2) / ((b - a) / 2), 2)), pw == null ? 0.5 : pw);
    let bx0 = x0, bLen = bodyLen;
    if (shp === "beetle") { bLen = bodyLen * 0.5; bx0 = x1 - bLen; } else if (shp === "isopod") { bLen = bodyLen * 0.55; bx0 = x1 - bLen - 0.1; } else if (shp === "ball") { bLen = 1.25; bx0 = x0 + 0.55; } else if (shp === "foam") { bLen = bodyLen * 0.9; bx0 = x0 + 0.3; } else if (deerHead) { bx0 = x0 + 0.5; bLen = x1 - bx0; }
    const rAt = shp === "ant" ? (tt => Math.max(0.06, 0.34 * ell(tt, 0, 0.44), 0.38 * ell(tt, 0.47, 1)))
      : shp === "beetle" ? (tt => Math.max(0.03, 0.46 * ell(tt, 0, 1, 0.4)))
      : shp === "foam" ? (tt => 0.36 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * tt - 1), 7)), 0.5) + 0.03)
      : shp === "ball" ? (tt => Math.max(0.03, 0.6 * ell(tt, 0, 1, 0.5)))
      : shp === "isopod" ? (tt => Math.max(0.03, 0.4 * ell(tt, 0, 1, 0.46)))
      : (tt => bodyR * Math.max(0.22, prof(tt)) * taper(tt));`);
// C) Finish
rep(`const hookMat = new T.MeshStandardMaterial({ color: new T.Color("#aeb4ba"), metalness: 0.92, roughness: 0.24 });`,
`const hs0 = get("hook") || {}, fin = { blacknickel: ["#30343a", 0.8, 0.36], bronze: ["#a97a3e", 0.85, 0.34], nickel: ["#aeb4ba", 0.92, 0.24] }[hs0.style] || ["#30343a", 0.8, 0.36];
    const hookMat = new T.MeshStandardMaterial({ color: new T.Color(fin[0]), metalness: fin[1], roughness: fin[2] });`);
// D) Jig
rep(`scud: { wr: 0.050, sx: 1.98,`, `jig: { wr: 0.050, sx: 1.9, R: 0.46, eyeR: 0.14, eye: "up", drop: 0 }, scud: { wr: 0.050, sx: 1.98,`);
rep(`dir = new T.Vector3(-Math.cos(a), -Math.sin(a), 0), Ec = F.clone().add(dir.clone().multiplyScalar(gap + er));
        const eye = new T.Mesh(new T.TorusGeometry(er, wr * 0.82, 14, 30), hookMat); eye.position.copy(Ec); eye.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir.clone().normalize()); grp.add(eye);`,
`dir = HK.eye === "up" ? new T.Vector3(0, 1, 0) : new T.Vector3(-Math.cos(a), -Math.sin(a), 0), Ec = F.clone().add(dir.clone().multiplyScalar(gap + er));
        const eye = new T.Mesh(new T.TorusGeometry(er, wr * 0.82, 14, 30), hookMat); eye.position.copy(Ec); grp.add(eye);`);
// J) Körpermaterial
rep(`else if (m === "chenille") roughness = 0.92;`, `else if (m === "chenille") roughness = 0.92; else if (m === "foam") roughness = 0.6; else if (m === "rubber") { roughness = 0.22; metalness = 0.05; }`);
// E) Körper-Block
const b0 = s.indexOf("    if (body) {\n      const bgeo"), b1 = s.indexOf('    const rib = get("rib");');
if (b0 < 0 || b1 < 0) throw new Error("Körperblock nicht gefunden");
let blk = s.slice(b0, b1);
blk = blk.replace("    if (body) {", '    if (body && shp !== "worm") {');
const m0 = blk.indexOf("      const bgeo"), m1 = blk.indexOf("      const bmth = body.material");
const newMesh = `      const lpts = [new T.Vector2(0.001, bx0)]; for (let i = 0; i <= 40; i++) { const tt = i / 40; lpts.push(new T.Vector2(Math.max(0.012, rAt(tt)), bx0 + tt * bLen)); } lpts.push(new T.Vector2(0.001, bx0 + bLen));
      const lathe = (pp, a, b2) => { const g = new T.LatheGeometry(pp, 44, a, b2); g.rotateZ(-Math.PI / 2); const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, pa.getY(i) + spine(pa.getX(i))); g.computeVertexNormals(); return g; };
      grp.add(new T.Mesh(lathe(lpts), bodyMat(body)));
      const SH = { beetle: [0.62, 1, true, "#1c1c1c"], foam: [0.5, 1, false, "#e0b030"], scud: [0.5, 0.55, false, "#c8b890"], isopod: [0.56, 0.62, false, "#9a9ea4"] }[shp];
      if (SH) { const th = Math.acos(1 - 2 * SH[0]), shc = body.shell ? COLOR(body.shell).hex : SH[3];
        grp.add(new T.Mesh(lathe(lpts.map(q => new T.Vector2(q.x * 1.045 + 0.005, q.y)), 1.5 * Math.PI - th, 2 * th), new T.MeshStandardMaterial({ color: new T.Color(shc), roughness: SH[2] ? 0.18 : 0.5, metalness: SH[2] ? 0.15 : 0.05, transparent: SH[1] < 1, opacity: SH[1], side: T.DoubleSide })));
        if (shp === "foam" || shp === "scud" || shp === "isopod") { const nr = shp === "foam" ? 3 : 8, rm = new T.MeshStandardMaterial({ color: new T.Color("#222222"), roughness: 0.8 }); for (let i = 1; i <= nr; i++) { const tt = i / (nr + 1), x = bx0 + tt * bLen, tor = new T.Mesh(new T.TorusGeometry(rAt(tt) * 1.05, 0.012, 6, 24), rm); tor.position.set(x, spine(x), 0); tor.rotation.y = Math.PI / 2; grp.add(tor); } } }
      if (shp === "hump") { const hc2 = new T.Color(body.shell ? COLOR(body.shell).hex : "#a8794a"), hm = new T.MeshStandardMaterial({ color: hc2, roughness: 0.95 }), dome = new T.Mesh(new T.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), hm), dx = bx0 + bLen * 0.42;
        dome.scale.set(bLen * 0.4, 0.5, 0.46); dome.position.set(dx, rAt(0.45) * 0.6 + spine(dx), 0); grp.add(dome);
        for (let j = 0; j < 40; j++) { const a = j / 40 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), px = dx + bLen * 0.36, yy = 0.18 + Math.abs(sn) * 0.12; fiber(new T.Vector3(px - 0.15, rAt(0.8) * 0.5 + yy * 0.5 * Math.abs(sn), c * 0.36), new T.Vector3(px + 0.25 + (j % 5) * 0.05, rAt(0.8) * 0.5 + yy * 0.4, c * 0.5), 0.012, hm); } }
`;
blk = blk.slice(0, m0) + newMesh + blk.slice(m1);
blk = blk.replace(/x0 \+ tt \* bodyLen/g, "bx0 + tt * bLen");
s = s.slice(0, b0) + blk + s.slice(b1);
// Wurm
rep(`    const rib = get("rib");`, `    if (body && shp === "worm") { const rub = body.material === "rubber", rad = rub ? 0.075 : 0.11, pts = [];
      for (let i = 0; i <= 8; i++) { const x = x0 + 0.5 + (x1 - x0 - 0.5) * i / 8; pts.push(new T.Vector3(x, spine(x), 0)); }
      for (let k = 1; k <= 14; k++) { const f = k / 14, x = x1 + f * 2.7; pts.push(new T.Vector3(x, spine(x1) - f * 0.4 + Math.sin(f * Math.PI * (rub ? 2.8 : 1.6)) * (rub ? 0.45 : 0.12), Math.sin(f * Math.PI * (rub ? 2.2 : 1.2) + 0.6) * (rub ? 0.3 : 0.1))); }
      const cv = new T.CatmullRomCurve3(pts); grp.add(new T.Mesh(new T.TubeGeometry(cv, 180, rad, 10, false), bodyMat(body)));
      if (!rub) { const fm = new T.MeshStandardMaterial({ color: new T.Color(COLOR(body.color).hex || "#aa3333"), roughness: 0.97 }); for (let j = 0; j < 90; j++) { const pt = cv.getPoint(j / 90), a = j * 2.4, l = 0.1 + (j % 4) * 0.02; fiber(pt, new T.Vector3(pt.x - 0.03, pt.y + Math.cos(a) * (rad + l), pt.z + Math.sin(a) * (rad + l)), 0.009, fm); } } }

    const rib = get("rib");`);
// F) Rib / palmered
rep(`x = x0 + tt * bodyLen, ang = tt * turns`, `x = bx0 + tt * bLen, ang = tt * turns`);
rep(`const cx = x0 + 0.25 + (bodyLen - 0.4) * (r / (rings - 1)), br = rAt((cx - x0) / bodyLen) + 0.03;`, `const cx = bx0 + 0.25 + (bLen - 0.4) * (r / (rings - 1)), br = rAt((cx - bx0) / bLen) + 0.03;`);
rep(`if (rib && on(rib)) {`, `if (rib && on(rib) && shp !== "worm" && shp !== "ball") {`);
// G) Beine
rep(`      if (style === "palmered") {`, `      if (style === "legs" || style === "bugs" || style === "knot") { const rad = style === "legs" ? 0.032 : 0.02, L = lenMul * (style === "legs" ? 1 : 0.85), mid = t2 => bx0 + t2 * bLen;
        const limb = pts => { grp.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, rad, 6, false), hc)); pts.slice(1, -1).forEach(k => { const j = new T.Mesh(new T.SphereGeometry(rad * 1.5, 8, 6), hc); j.position.copy(k); grp.add(j); }); };
        if (style === "legs") { [0.18, 0.42, 0.66].forEach((t2, i) => { const x = mid(t2), r = rAt(t2); for (let j = 0; j < 6; j++) { const ph = j / 6 * Math.PI * 2 + i * 0.5, dy = Math.sin(ph), dz = Math.cos(ph); limb([new T.Vector3(x, spine(x) + dy * r * 0.8, dz * r * 0.8), new T.Vector3(x + 0.1, spine(x) + dy * (r + 0.4 * L), dz * (r + 0.4 * L)), new T.Vector3(x + 0.3 + i * 0.12, spine(x) + dy * (r + 0.85 * L), dz * (r + 0.85 * L))]); } }); }
        else { const xs = [-0.3, 0, 0.35]; [0.1, 0.28, 0.46].forEach((t2, i) => { const tq = shp === "ant" ? t2 * 0.8 : t2 + (shp === "beetle" ? 0.1 : 0), x = mid(tq), r = rAt(tq); [-1, 1].forEach(sg => { const a = new T.Vector3(x, spine(x) - r * 0.25, sg * r * 0.85), hind = style === "knot" && i === 2;
          limb(hind ? [a, new T.Vector3(x + 0.9 * L, spine(x) + 0.35, sg * (r + 0.4)), new T.Vector3(x + 1.6 * L, spine(x) - 0.7, sg * (r + 0.5)), new T.Vector3(x + 1.85 * L, spine(x) - 0.82, sg * (r + 0.5))] : [a, new T.Vector3(x + xs[i] * 0.35 * L, spine(x) - 0.25 * L, sg * (r + 0.35 * L)), new T.Vector3(x + xs[i] * 0.7 * L, spine(x) - 0.75 * L, sg * (r + 0.55 * L))]); }); }); } }
      else if (style === "palmered") {`);
// H) Ameisen-Flügel
rep(`else if (st === "spent") {`, `else if (st === "spent" && shp === "ant") { const wm = new T.MeshStandardMaterial({ color: new T.Color(COLOR(wing.color).hex || "#aaaabb"), transparent: true, opacity: 0.55, roughness: 0.35, side: T.DoubleSide });
        [-1, 1].forEach(sg => { const w = new T.Mesh(new T.SphereGeometry(1, 20, 8), wm); w.scale.set(1.2, 0.012, 0.26); w.position.set(bx0 + bLen * 0.55, rAt(0.6) + 0.1, sg * 0.2); w.rotation.set(sg * 0.1, sg * 0.08, 0); grp.add(w); }); }
      else if (st === "spent") {`);
// I) Kopf
rep(`b.position.set(x0 - 0.18, spine(x0 - 0.18), 0); grp.add(b); }`, `const bxp = deerHead ? -2.0 : x0 - 0.18; b.position.set(bxp, spine(bxp), 0); grp.add(b); }
    if (deerHead) { const hm = new T.MeshStandardMaterial({ color: new T.Color(COLOR(headS.color).hex || "#b08a5a"), roughness: 0.96 }), hx = x0 - 0.15, h = new T.Mesh(new T.SphereGeometry(1, 30, 20), hm); h.scale.set(0.72, 0.58, 0.58); h.position.set(hx, 0, 0); grp.add(h);
      for (let j = 0; j < 80; j++) { const a = j / 80 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), k2 = 0.8 + (j % 4) * 0.08; fiber(new T.Vector3(hx + 0.5, sn * 0.4, c * 0.4), new T.Vector3(hx + 0.95 + (j % 5) * 0.07, sn * 0.62 * k2, c * 0.62 * k2), 0.013, hm); } }`);
rep(`else { const head = get("head"); if (head && on(head)) {`, `else if (!deerHead) { const head = get("head"); if (head && on(head)) {`);
fs.writeFileSync(p, s);
console.log("ok");
