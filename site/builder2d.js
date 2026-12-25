"use strict";
/* 2D-Zeichner des Fliegen-Baukastens: Seitenansicht mit echtem Haken (Öhr, Schenkel, Bogen, Spitze, Widerhaken),
   Materialtexturen, Licht von links oben. Liefert einen SVG-String. */
const FBDraw = (function () {
  const PI = Math.PI;
  const hexRgb = h => { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const toHex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const shade = (h, f) => { const c = hexRgb(h), t = f < 0 ? 0 : 255, a = Math.abs(f); return toHex(c.map(v => v + (t - v) * a)); };
  const mixc = (h1, h2, f) => { const a = hexRgb(h1), b = hexRgb(h2); return toHex(a.map((v, i) => v + (b[i] - v) * f)); };
  const rng = seed => { let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } let a = h >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const colorOf = id => FB.COLORS.find(c => c.id === id) || { hex: "#888888" };

  const HOOKS = {
    dry:      { flat: 0.76, L: 170, R: 48, w: 2.5, eyeR: 9,  down: 1, bow: 0, alpha: 0,    W: 560, Hh: 300, oy: 0.56, cw: 400 },
    nymph:    { flat: 0.74, L: 200, R: 46, w: 3.4, eyeR: 10, down: 1, bow: 9, alpha: 0,    W: 560, Hh: 300, oy: 0.44, cw: 370 },
    streamer: { flat: 0.78, L: 300, R: 54, w: 4.4, eyeR: 12, down: 0, bow: 0, alpha: 0,    W: 780, Hh: 340, oy: 0.42, cw: 560 },
    jig:      { flat: 0.62, L: 128, R: 60, w: 3.4, eyeR: 9,  down: 0, bow: 0, alpha: 0,    eyeAng: 45, eyeOff: 1.7, tipLen: 0.3, bR: 44, bendPts: [[22, 3], [46, 18], [62, 48], [58, 82], [36, 104], [4, 110], [-26, 102], [-46, 86], [-56, 68]], W: 560, Hh: 300, oy: 0.46, cw: 290 },
    scud:     { L: 185, R: 42, w: 3.4, eyeR: 10, down: 1, bow: 0, alpha: 0.95, W: 560, Hh: 300, oy: 0.30, cw: 330 },
  };

  function makeHook(type, size) {
    const H = HOOKS[type] || HOOKS.nymph;
    const k = Math.max(0.62, Math.min(1.2, 1.18 - (size - 4) * 0.032));
    const N = 80, pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N; let x, y;
      if (H.alpha) { x = H.L / H.alpha * Math.sin(H.alpha * t); y = H.L / H.alpha * (1 - Math.cos(H.alpha * t)); }
      else { x = H.L * t; y = H.bow * t * t; }
      pts.push({ x, y });
    }
    let acc = 0; pts[0].s = 0;
    for (let i = 1; i <= N; i++) { acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = acc; }
    for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)]; pts[i].a = Math.atan2(b.y - a.y, b.x - a.x); }
    const total = acc;
    const at = u => {
      u = Math.max(0, Math.min(1, u)); const s = u * total; let i = 1; while (i < N && pts[i].s < s) i++;
      const p0 = pts[i - 1], p1 = pts[i], f = (s - p0.s) / ((p1.s - p0.s) || 1), a = p0.a + (p1.a - p0.a) * f;
      return { x: p0.x + (p1.x - p0.x) * f, y: p0.y + (p1.y - p0.y) * f, a, nx: -Math.sin(a), ny: Math.cos(a) };
    };
    return { H, k, at, total };
  }

  /* Das Hakenmetall: Öhr + Schenkel + Bogen + Spitze + Widerhaken */
  const FINISH = {
    blacknickel: { g: ["#7b838a", "#3a3f45", "#171a1d"], glint: "#dfe6ec", gOp: 0.5, tip: "#4a5057", barb: "#3a3f45" },
    bronze: { g: ["#e8b878", "#9a6a34", "#4f3216"], glint: "#fff0cc", gOp: 0.55, tip: "#b98446", barb: "#8a5c2c" },
    nickel: { g: ["#d6dade", "#9aa1a8", "#6b7279"], glint: "#fbfcfd", gOp: 0.85, tip: "#b7bcc1", barb: "#a9afb5" },
  };
  const finishOf = (id, type) => FINISH[id] || (type && type !== "scud" && type !== "jig" ? FINISH.bronze : FINISH.blacknickel);
  /* Hakengeometrie (Pixel, y nach unten): Schenkel + Bogen als Linienzug, Spitze, Öhr. Gemeinsam für 2D und 3D. */
  function hookGeom(hk) {
    const { H, at } = hk, w = H.w;
    const E = at(1), kf = H.flat || 1, C = { x: E.x + kf * H.R * E.nx, y: E.y + kf * H.R * E.ny }, th0 = E.a - PI / 2;
    const Tx = Math.cos(E.a), Ty = Math.sin(E.a);
    const bendPt = (psi, rr) => { rr = rr || H.R; return [C.x + rr * Math.cos(psi) * Tx + kf * rr * Math.sin(psi) * E.nx, C.y + rr * Math.cos(psi) * Ty + kf * rr * Math.sin(psi) * E.ny]; };
    const wire = [];
    for (let i = 0; i <= 24; i++) { const p = at(i / 24); wire.push([p.x, p.y]); }
    let psi = -PI / 2, last, td;
    if (H.bendPts) { // Jig-Haken: Bogen aus Stützpunkten (relativ zum Schenkelende), Catmull-Rom
      const P = [[0, 0]].concat(H.bendPts), G = i => P[Math.max(0, Math.min(P.length - 1, i))];
      for (let i = 0; i < P.length - 1; i++) for (let k = 1; k <= 10; k++) { const t = k / 10, t2 = t * t, t3 = t2 * t, p0 = G(i - 1), p1 = G(i), p2 = G(i + 1), p3 = G(i + 2);
        const cr = j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
        const lx = cr(0), ly = cr(1); wire.push([E.x + lx * Tx + ly * E.nx, E.y + lx * Ty + ly * E.ny]); }
      last = wire[wire.length - 1]; const pv = wire[wire.length - 3], tl = Math.hypot(last[0] - pv[0], last[1] - pv[1]) || 1; td = { x: (last[0] - pv[0]) / tl, y: (last[1] - pv[1]) / tl };
    } else {
    for (let d = 5; d <= (H.bendDeg || 226); d += 5) { psi = -PI / 2 + d * PI / 180; wire.push(bendPt(psi)); }
    last = wire[wire.length - 1]; const tx0 = -Math.sin(psi) * Tx + kf * Math.cos(psi) * E.nx, ty0 = -Math.sin(psi) * Ty + kf * Math.cos(psi) * E.ny, tl0 = Math.hypot(tx0, ty0); td = { x: tx0 / tl0, y: ty0 / tl0 }; }
    const tip = { x: last[0] + td.x * (H.tipLen || 0.42) * H.R, y: last[1] + td.y * (H.tipLen || 0.42) * H.R };
    const tb = { x: tip.x - td.x * 0.26 * H.R, y: tip.y - td.y * 0.26 * H.R };
    wire.push([tb.x, tb.y]);
    const d = "M" + wire.map(p => f1(p[0]) + "," + f1(p[1])).join(" L");
    // Auge
    const er = H.eyeR, ang = (H.eyeAng != null ? H.eyeAng : (H.down ? -40 : -18)) * PI / 180, st = at(0);
    const eo = H.eyeOff || 1, ec = { x: st.x - er * eo * Math.cos(ang), y: st.y - er * eo * Math.sin(ang) };
    return { wire, tip, tb, td, ec, er, ang, eo, st, E, bendPt, w };
  }

  function hookSvg(hk, uid, fin) {
    fin = fin || FINISH.blacknickel;
    const { H, at } = hk, w = H.w, o = [];
    const G = hookGeom(hk), { wire, tip, tb, td, ec, er, ang, eo, st, E, bendPt } = G;
    const d = "M" + wire.map(p => f1(p[0]) + "," + f1(p[1])).join(" L");
    // Schatten, Metall, Glanz
    o.push(`<g fill="none" stroke-linecap="round" stroke-linejoin="round">`);
    o.push(`<path d="${d}" stroke="#2b2f33" stroke-width="${f1(w + 1.6)}" opacity=".28" transform="translate(.8,1.8)"/>`);
    o.push(`<circle cx="${f1(ec.x)}" cy="${f1(ec.y)}" r="${f1(er)}" stroke="#2b2f33" stroke-width="${f1(w * 0.95)}" opacity=".28" transform="translate(.8,1.8)"/>`);
    o.push(`<path d="${d}" stroke="url(#hk${uid})" stroke-width="${f1(w)}"/>`);
    o.push(`<circle cx="${f1(ec.x)}" cy="${f1(ec.y)}" r="${f1(er)}" stroke="url(#hk${uid})" stroke-width="${f1(w * 0.95)}"/>`);
    if (eo > 1) o.push(`<path d="M${f1(st.x)},${f1(st.y)} L${f1(ec.x + er * Math.cos(ang))},${f1(ec.y + er * Math.sin(ang))}" stroke="url(#hk${uid})" stroke-width="${f1(w * 0.95)}" stroke-linecap="round"/>`);
    // Glanzlinie oben am Schenkel und außen am Bogen
    let hl = ""; for (let i = 0; i <= 24; i++) { const p = at(i / 24); hl += (i ? " L" : "M") + f1(p.x - p.nx * w * 0.24) + "," + f1(p.y - p.ny * w * 0.24); }
    o.push(`<path d="${hl}" stroke="${fin.glint}" stroke-width="${f1(w * 0.26)}" opacity="${fin.gOp}"/>`);
    let hb = ""; if (H.bendPts) { for (let i = 25; i < wire.length - 2; i++) hb += (i > 25 ? " L" : "M") + f1(wire[i][0] - w * 0.2) + "," + f1(wire[i][1] - w * 0.22); }
    else for (let a = 20; a <= 170; a += 6) { const q2 = bendPt(-PI / 2 + a * PI / 180, H.R + w * 0.2); hb += (a > 20 ? " L" : "M") + f1(q2[0]) + "," + f1(q2[1]); }
    o.push(`<path d="${hb}" stroke="${fin.glint}" stroke-width="${f1(w * 0.22)}" opacity="${f1(fin.gOp * 0.7)}"/>`);
    o.push(`</g>`);
    // Spitze (zugespitzt) und Widerhaken
    const nx = -td.y, ny = td.x;
    o.push(`<path d="M${f1(tb.x + nx * w * 0.5)},${f1(tb.y + ny * w * 0.5)} L${f1(tip.x)},${f1(tip.y)} L${f1(tb.x - nx * w * 0.5)},${f1(tb.y - ny * w * 0.5)} Z" fill="${fin.tip}"/>`);
    return o.join("");
  }

  function defsSvg(uid, fin) {
    return `<defs>
<linearGradient id="hk${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fin.g[0]}"/><stop offset=".45" stop-color="${fin.g[1]}"/><stop offset="1" stop-color="${fin.g[2]}"/></linearGradient>
<filter id="bl${uid}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
  }

  const WIND = { light: 1.0, med: 2.2, heavy: 3.6 };
  const BODY = {
    dubbing_syn: { r: 0.17, taper: 0.5 }, dubbing_nat: { r: 0.19, taper: 0.5 }, peacock: { r: 0.17, taper: 0.55 },
    chenille: { r: 0.27, taper: 0.88 }, foam: { r: 0.34, taper: 0.9 }, rubber: { r: 0.1, taper: 1 }, floss: { r: 0.105, taper: 0.4 }, tinsel: { r: 0.115, taper: 0.4 }, pheasant: { r: 0.14, taper: 0.38 },
  };
  const RIBW = { copperw: 1.7, silverw: 1.7, goldt: 2.9, floss: 2.2, mono: 1.4 };

  /* ----- Faden / Segmente (Körper, Brustkorb) ----- */
  function segment(hk, o) {
    // o: {uid,id,uF,uR,rfun(t),mat,hex,R(rand),q,barred,fuzzLen}
    const { at } = hk, N = 44, top = [], bot = [], out = [], R = o.R, q = o.q;
    for (let j = 0; j <= N; j++) {
      const t = j / N, u = o.uR + (o.uF - o.uR) * t, p = at(u), r = Math.max(0.6, o.rfun(t));
      top.push([p.x - p.nx * r, p.y - p.ny * r, p]); bot.push([p.x + p.nx * r, p.y + p.ny * r, p]);
    }
    const path = "M" + top.map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " L" + bot.slice().reverse().map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " Z";
    const base = o.hex, m = o.mat, metal = m === "tinsel";
    const gid = "sg" + o.uid + o.id, cid = "sc" + o.uid + o.id;
    const stops = metal
      ? `<stop offset="0" stop-color="${shade(base, 0.62)}"/><stop offset=".22" stop-color="${shade(base, 0.18)}"/><stop offset=".42" stop-color="${base}"/><stop offset=".6" stop-color="${shade(base, 0.35)}"/><stop offset=".82" stop-color="${shade(base, -0.4)}"/><stop offset="1" stop-color="${shade(base, -0.55)}"/>`
      : `<stop offset="0" stop-color="${shade(base, 0.3)}"/><stop offset=".3" stop-color="${base}"/><stop offset=".72" stop-color="${shade(base, -0.2)}"/><stop offset="1" stop-color="${shade(base, -0.42)}"/>`;
    out.push(`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient><clipPath id="${cid}"><path d="${path}"/></clipPath></defs>`);
    // Fusseln am Rand (außerhalb der Silhouette)
    const fz = m === "chenille" ? [2.0, 6.5, 8] : m === "dubbing_nat" ? [2.3, 4.5, 7] : m === "dubbing_syn" ? [3.0, 3.2, 5] : m === "peacock" ? [2.6, 3.4, 5.5] : m === "pheasant" ? [3.4, 2.6, 3.4] : null;
    if (fz) {
      for (let j = 1; j < N; j += 1) {
        if (q < 0.6 && j % 2) continue;
        const reps = m === "chenille" ? 3 : m === "dubbing_nat" ? 2 : 1;
        [top, bot].forEach((edge, side) => {
          for (let rpt = 0; rpt < reps; rpt++) {
            const e = edge[j], p = e[2], sg = side ? 1 : -1;
            const len = fz[1] * (0.5 + R() * 0.9), back = (0.4 + R() * 0.8) * (m === "chenille" ? 0.5 : 1.0);
            const ey = e[1] + p.ny * sg * len * 0.9 + Math.sin(p.a) * back * len, ex2 = e[0] + p.nx * sg * len * 0.9 + Math.cos(p.a) * back * len;
            const sx2 = e[0] - p.nx * sg * 2.2, sy2 = e[1] - p.ny * sg * 2.2;
            const c = shade(base, (R() - 0.5) * (m === "dubbing_nat" ? 0.5 : 0.28));
            out.push(`<path d="M${f1(sx2)},${f1(sy2)} L${f1(ex2)},${f1(ey)}" stroke="${c}" stroke-width="${m === "chenille" ? 1.6 : 1.1}" stroke-linecap="round" opacity="${f1(0.7 + R() * 0.3)}" fill="none"/>`);
          }
        });
      }
    }
    out.push(`<path d="${path}" fill="url(#${gid})"/>`);
    // Textur im Inneren
    const tx = [];
    const rr = o.rfun(0.5);
    const rndPt = () => { const t = R(), u = o.uR + (o.uF - o.uR) * t, p = at(u), r = Math.max(0.6, o.rfun(t)), s = (R() * 2 - 1) * r * 0.9; return { x: p.x + p.nx * s, y: p.y + p.ny * s, p, r }; };
    if (m === "dubbing_syn" || m === "dubbing_nat") {
      const n = Math.round((m === "dubbing_nat" ? 90 : 55) * q);
      for (let i = 0; i < n; i++) { const a = rndPt(), L2 = 2 + R() * (m === "dubbing_nat" ? 5 : 3.2), ang = a.p.a + 0.5 + R() * 1.4 * (R() < 0.5 ? 1 : -1); tx.push(`<path d="M${f1(a.x)},${f1(a.y)} l${f1(Math.cos(ang) * L2)},${f1(Math.sin(ang) * L2)}" stroke="${shade(base, R() < 0.5 ? 0.38 : -0.38)}" stroke-width="${f1(0.7 + R() * 0.7)}" opacity="${f1(0.35 + R() * 0.4)}" stroke-linecap="round"/>`); }
    } else if (m === "peacock") {
      const cols = [mixc(base, "#7fe0b0", 0.55), mixc(base, "#a06ad8", 0.5), mixc(base, "#e0c070", 0.45), shade(base, -0.5)];
      const n = Math.round(95 * q);
      for (let i = 0; i < n; i++) { const a = rndPt(), L2 = 5 + R() * 7, ang = a.p.a + PI / 2 + (R() - 0.5) * 0.9; tx.push(`<path d="M${f1(a.x)},${f1(a.y)} l${f1(Math.cos(ang) * L2)},${f1(Math.sin(ang) * L2)}" stroke="${cols[i % 4]}" stroke-width="${f1(0.7 + R() * 0.9)}" opacity="${f1(0.4 + R() * 0.45)}" stroke-linecap="round"/>`); }
    } else if (m === "chenille") {
      const stepU = (o.uR - o.uF) / 24;
      for (let i = 0; i < 24; i++) { const u1 = o.uR - stepU * i, p1 = at(u1), p2 = at(u1 - stepU * 0.9), r1 = Math.max(1, o.rfun(i / 24)); tx.push(`<path d="M${f1(p1.x - p1.nx * r1)},${f1(p1.y - p1.ny * r1)} L${f1(p2.x + p2.nx * r1)},${f1(p2.y + p2.ny * r1)}" stroke="${shade(base, -0.34)}" stroke-width="2.4" opacity=".45"/>`); }
      const n = Math.round(60 * q); for (let i = 0; i < n; i++) { const a = rndPt(); tx.push(`<circle cx="${f1(a.x)}" cy="${f1(a.y)}" r="${f1(0.7 + R() * 0.9)}" fill="${shade(base, R() < 0.5 ? 0.42 : -0.42)}" opacity=".45"/>`); }
    } else if (m === "pheasant") {
      const nb = 14;
      for (let i = 1; i < nb; i++) { const t = i / nb, u = o.uR + (o.uF - o.uR) * t, p = at(u), r = Math.max(1, o.rfun(t)); tx.push(`<path d="M${f1(p.x - p.nx * r)},${f1(p.y - p.ny * r)} Q${f1(p.x + Math.cos(p.a) * 3)},${f1(p.y + Math.sin(p.a) * 3)} ${f1(p.x + p.nx * r)},${f1(p.y + p.ny * r)}" stroke="#2b1a0e" stroke-width="1.5" fill="none" opacity=".55"/>`); }
      const n = Math.round(46 * q); for (let i = 0; i < n; i++) { const t = R(), u = o.uR + (o.uF - o.uR) * t, p = at(u), r = Math.max(1, o.rfun(t)), s = (R() * 2 - 1) * r * 0.85, L2 = 8 + R() * 12; tx.push(`<path d="M${f1(p.x + p.nx * s)},${f1(p.y + p.ny * s)} l${f1(-Math.cos(p.a) * L2)},${f1(-Math.sin(p.a) * L2)}" stroke="${R() < 0.5 ? "#c58a55" : "#4a2c17"}" stroke-width=".8" opacity=".5" stroke-linecap="round"/>`); }
    } else if (m === "floss") {
      for (let i = 0; i < 52 * q; i++) { const t = i / (52 * q), u = o.uR + (o.uF - o.uR) * t, p = at(u), r = Math.max(1, o.rfun(t)); tx.push(`<path d="M${f1(p.x - p.nx * r)},${f1(p.y - p.ny * r)} L${f1(p.x + p.nx * r + Math.cos(p.a) * 2.2)},${f1(p.y + p.ny * r + Math.sin(p.a) * 2.2)}" stroke="${shade(base, -0.3)}" stroke-width=".7" opacity=".3"/>`); }
    } else if (m === "tinsel") {
      const nw = Math.round(30 * q);
      for (let i = 0; i < nw; i++) { const t = i / nw, u = o.uR + (o.uF - o.uR) * t, p = at(u), r = Math.max(1, o.rfun(t)); tx.push(`<path d="M${f1(p.x - p.nx * r)},${f1(p.y - p.ny * r)} L${f1(p.x + p.nx * r + Math.cos(p.a) * 3.2)},${f1(p.y + p.ny * r + Math.sin(p.a) * 3.2)}" stroke="${shade(base, -0.5)}" stroke-width="1.3" opacity=".55"/><path d="M${f1(p.x - p.nx * r + Math.cos(p.a) * 1.6)},${f1(p.y - p.ny * r + Math.sin(p.a) * 1.6)} L${f1(p.x + p.nx * r + Math.cos(p.a) * 4.8)},${f1(p.y + p.ny * r + Math.sin(p.a) * 4.8)}" stroke="#ffffff" stroke-width="1.2" opacity=".5"/>`); }
    }
    // Lichtkante oben, Schatten unten
    let hi = "", lo = "";
    for (let j = 2; j <= N - 2; j++) { const e = top[j], p = e[2], r = Math.max(0.6, o.rfun(j / N)); hi += (hi ? " L" : "M") + f1(p.x - p.nx * r * 0.5) + "," + f1(p.y - p.ny * r * 0.5); lo += (lo ? " L" : "M") + f1(p.x + p.nx * r * 0.72) + "," + f1(p.y + p.ny * r * 0.72); }
    const spec = { floss: 0.62, tinsel: 0.7, peacock: 0.45, chenille: 0.1, pheasant: 0.2 }[m] ?? 0.18;
    tx.push(`<path d="${hi}" stroke="#fff" stroke-width="${f1(Math.max(1.6, rr * 0.34))}" opacity="${spec}" fill="none" stroke-linecap="round"/>`);
    tx.push(`<path d="${lo}" stroke="#000" stroke-width="${f1(Math.max(1.6, rr * 0.4))}" opacity=".16" fill="none" stroke-linecap="round"/>`);
    out.push(`<g clip-path="url(#${cid})">${tx.join("")}</g>`);
    return { svg: out.join(""), top, bot };
  }

  /* ----- Fasern-Hilfen ----- */
  function fibre(x0, y0, x1, y1, bend, c, w, op, barred) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0;
    const cx = mx - dy * bend, cy = my + dx * bend, d = `M${f1(x0)},${f1(y0)} Q${f1(cx)},${f1(cy)} ${f1(x1)},${f1(y1)}`;
    const rgb = hexRgb(c), lum = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
    let s = lum > 0.72 ? `<path d="${d}" stroke="${shade(c, -0.55)}" stroke-width="${f1(w + 0.9)}" opacity="${f1(op * 0.3)}" fill="none" stroke-linecap="round"/>` : "";
    s += `<path d="${d}" stroke="${c}" stroke-width="${f1(w)}" opacity="${f1(op)}" fill="none" stroke-linecap="round"/>`;
    if (barred) s += `<path d="${d}" stroke="#262626" stroke-width="${f1(w)}" opacity="${f1(op * 0.7)}" fill="none" stroke-dasharray="1.6 2.6"/>`;
    return s;
  }

  /* Lage und Profil aller Bauteile (Pixel, wie im 2D-Bild). Wird auch von der 3D-Ansicht genutzt. */
  function layout(build) {
    const get = t => build.slots.find(s => s.type === t);
    const sl = t => { const s = get(t); return s && s.enabled !== false ? s : null; };
    const only = null, opts = {};
    const hookS = get("hook") || { material: "nymph", size: 14 };
    const hk = makeHook(hookS.material, hookS.size || 14), { H, k, at } = hk;
    const R = rng("fly" + (opts.seed || ""));
    const o = [];

    const bead = sl("bead"), thread = get("thread") || { color: "black" }, weight = sl("weight"), tail = sl("tail"), bodyS = get("body"), rib = sl("rib"), thorax = sl("thorax"), hackle = sl("hackle"), wing = sl("wing"), head = sl("head");
    const bodyOn = !only || only.has("body");
    const thHex = colorOf(thread.color).hex;
    const type = hookS.material === "dry" ? "dry" : hookS.material === "streamer" ? "streamer" : "nymph";

    // ---- Lage der Bauteile entlang des Schenkels (u: 0 = Öhr, 1 = Bogen) ----
    const beadR = bead ? Math.max(8, (H.bR || H.R) * (0.34 + (14 - (hookS.size || 14)) * -0.008)) * (hookS.material === "streamer" ? 0.95 : 1) : 0;
    const headDeer = !!(head && head.material === "deerhair");
    let front = bead ? Math.min(0.2, (beadR * 2.0) / hk.total + 0.01) : 0.075;
    if (headDeer) front = Math.max(front, bead ? 0.2 : 0.21);
    let cur = front, uHackle = null, uWing = null, uTh = null;
    const wst = wing ? wing.style || "tent" : null;
    const hst = hackle ? hackle.style || "collar" : null;
    const legStyle = !!(hackle && (hst === "legs" || hst === "bugs" || hst === "knot"));
    const shp = (bodyS && bodyS.style) || "normal";
    if (hackle && hst !== "palmered" && wst !== "parachute" && !legStyle) { uHackle = cur + 0.04; cur = uHackle + 0.03; }
    if (wing && (wst === "upright" || wst === "post" || wst === "spent")) { uWing = cur + 0.045; cur = uWing + 0.035; }
    else if (wing && wst === "parachute") { const prx = H.R * 0.3 * (hackle ? ({ short: 0.7, med: 1, long: 1.5, xlong: 2 })[hackle.hackLen || "med"] : 1); uWing = Math.max(cur + 0.07, (prx + H.eyeR + 4) / hk.total); uHackle = uWing; cur = uWing - 0.03; }
    else if (wing) { uWing = front + 0.03; }
    if (thorax) { const len = type === "dry" ? 0.13 : 0.19; uTh = [cur - 0.01, cur - 0.01 + len]; cur = uTh[1] - 0.025; }
    let uR = 0.985, uF = Math.max(cur, front + 0.02);
    if (shp === "beetle") { uR = 0.96; uF = Math.max(uF, uR - 0.52); }
    else if (shp === "ball") { const c = Math.max(uF + 0.15, 0.4); uF = c - 0.15; uR = c + 0.15; }
    else if (shp === "isopod") { uR = 0.95; uF = Math.max(uF, uR - 0.5); }
    else if (shp === "ant") { uR = 0.97; }

    // ---- Körperprofil ----
    const bm = bodyS ? bodyS.material : "dubbing_syn", BD = BODY[bm] || BODY.dubbing_syn;
    const wAdd = weight && weight.material !== "dumbbell" ? (WIND[weight.weight] || 2) : 0;
    const RB = BD.r * (H.bR || H.R) + wAdd * 0.8;
    const cap = t => Math.max(0.3, Math.min(Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, t / 0.07), 2))), Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, (1 - t) / 0.05), 2)))));
    const ell = (t, a, b, p) => (t <= a || t >= b) ? 0 : Math.pow(Math.max(0, 1 - Math.pow((t - (a + b) / 2) / ((b - a) / 2), 2)), p == null ? 0.5 : p);
    const bodyRt = shp === "ant" ? (t => Math.max(H.R * 0.1, H.R * 0.33 * ell(t, 0, 0.54), H.R * 0.25 * ell(t, 0.57, 1)))
      : shp === "beetle" ? (t => Math.max(0.6, H.R * 0.47 * ell(t, 0, 1, 0.4)))
      : shp === "foam" ? (t => H.R * 0.36 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 7)), 0.5) + 0.6)
      : shp === "ball" ? (t => Math.max(0.6, H.R * 0.56 * ell(t, 0, 1, 0.5)))
      : shp === "isopod" ? (t => Math.max(0.6, H.R * 0.38 * ell(t, 0, 1, 0.46)))
      : shp === "worm" ? (() => H.R * 0.1)
      : (t => RB * (BD.taper + (1 - BD.taper) * Math.pow(t, 0.9)) * cap(t));
    const thRad = H.R * (type === "dry" ? 0.2 : 0.24) + wAdd * 0.5;
    const bodyR = u => (bodyOn && u >= uF && u <= uR) ? bodyRt((uR - u) / (uR - uF)) : 0;
    const topAt = u => { const p = at(u); return { x: p.x, y: p.y - p.ny * Math.max(bodyR(u), uTh && u >= uTh[0] && u <= uTh[1] ? thRad * 0.8 : 0) }; };

    return { hookS, hk, H, k, at, type, bead, beadR, thread, weight, tail, bodyS, rib, thorax, hackle, wing, head, headDeer, front, uF, uR, uHackle, uWing, uTh, wst, hst, legStyle, shp, bm, bodyRt, bodyR, thRad, wAdd, thHex, bodyOn };
  }

  function render(build, opts) {
    opts = opts || {};
    const uid = opts.uid || "x", q = opts.q == null ? 1 : opts.q, only = opts.only || null;
    const get = t => build.slots.find(s => s.type === t);
    const on = s => s && s.enabled !== false && (!only || only.has(s.type));
    const sl = t => { const s = get(t); return on(s) ? s : null; };
    const hookS = get("hook") || { material: "nymph", size: 14 };
    const hk = makeHook(hookS.material, hookS.size || 14), { H, k, at } = hk;
    const R = rng("fly" + (opts.seed || ""));
    const o = [];

    const bead = sl("bead"), thread = get("thread") || { color: "black" }, weight = sl("weight"), tail = sl("tail"), bodyS = get("body"), rib = sl("rib"), thorax = sl("thorax"), hackle = sl("hackle"), wing = sl("wing"), head = sl("head");
    const bodyOn = !only || only.has("body");
    const thHex = colorOf(thread.color).hex;
    const type = hookS.material === "dry" ? "dry" : hookS.material === "streamer" ? "streamer" : "nymph";

    // ---- Lage der Bauteile entlang des Schenkels (u: 0 = Öhr, 1 = Bogen) ----
    const beadR = bead ? Math.max(8, (H.bR || H.R) * (0.34 + (14 - (hookS.size || 14)) * -0.008)) * (hookS.material === "streamer" ? 0.95 : 1) : 0;
    const headDeer = !!(head && head.material === "deerhair");
    let front = bead ? Math.min(0.2, (beadR * 2.0) / hk.total + 0.01) : 0.075;
    if (headDeer) front = Math.max(front, bead ? 0.2 : 0.21);
    let cur = front, uHackle = null, uWing = null, uTh = null;
    const wst = wing ? wing.style || "tent" : null;
    const hst = hackle ? hackle.style || "collar" : null;
    const legStyle = !!(hackle && (hst === "legs" || hst === "bugs" || hst === "knot"));
    const shp = (bodyS && bodyS.style) || "normal";
    if (hackle && hst !== "palmered" && wst !== "parachute" && !legStyle) { uHackle = cur + 0.04; cur = uHackle + 0.03; }
    if (wing && (wst === "upright" || wst === "post" || wst === "spent")) { uWing = cur + 0.045; cur = uWing + 0.035; }
    else if (wing && wst === "parachute") { const prx = H.R * 0.3 * (hackle ? ({ short: 0.7, med: 1, long: 1.5, xlong: 2 })[hackle.hackLen || "med"] : 1); uWing = Math.max(cur + 0.07, (prx + H.eyeR + 4) / hk.total); uHackle = uWing; cur = uWing - 0.03; }
    else if (wing) { uWing = front + 0.03; }
    if (thorax) { const len = type === "dry" ? 0.13 : 0.19; uTh = [cur - 0.01, cur - 0.01 + len]; cur = uTh[1] - 0.025; }
    let uR = 0.985, uF = Math.max(cur, front + 0.02);
    if (shp === "beetle") { uR = 0.96; uF = Math.max(uF, uR - 0.52); }
    else if (shp === "ball") { const c = Math.max(uF + 0.15, 0.4); uF = c - 0.15; uR = c + 0.15; }
    else if (shp === "isopod") { uR = 0.95; uF = Math.max(uF, uR - 0.5); }
    else if (shp === "ant") { uR = 0.97; }

    // ---- Körperprofil ----
    const bm = bodyS ? bodyS.material : "dubbing_syn", BD = BODY[bm] || BODY.dubbing_syn;
    const wAdd = weight && weight.material !== "dumbbell" ? (WIND[weight.weight] || 2) : 0;
    const RB = BD.r * (H.bR || H.R) + wAdd * 0.8;
    const cap = t => Math.max(0.3, Math.min(Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, t / 0.07), 2))), Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, (1 - t) / 0.05), 2)))));
    const ell = (t, a, b, p) => (t <= a || t >= b) ? 0 : Math.pow(Math.max(0, 1 - Math.pow((t - (a + b) / 2) / ((b - a) / 2), 2)), p == null ? 0.5 : p);
    const bodyRt = shp === "ant" ? (t => Math.max(H.R * 0.1, H.R * 0.33 * ell(t, 0, 0.54), H.R * 0.25 * ell(t, 0.57, 1)))
      : shp === "beetle" ? (t => Math.max(0.6, H.R * 0.47 * ell(t, 0, 1, 0.4)))
      : shp === "foam" ? (t => H.R * 0.36 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 7)), 0.5) + 0.6)
      : shp === "ball" ? (t => Math.max(0.6, H.R * 0.56 * ell(t, 0, 1, 0.5)))
      : shp === "isopod" ? (t => Math.max(0.6, H.R * 0.38 * ell(t, 0, 1, 0.46)))
      : shp === "worm" ? (() => H.R * 0.1)
      : (t => RB * (BD.taper + (1 - BD.taper) * Math.pow(t, 0.9)) * cap(t));
    const thRad = H.R * (type === "dry" ? 0.2 : 0.24) + wAdd * 0.5;
    const bodyR = u => (bodyOn && u >= uF && u <= uR) ? bodyRt((uR - u) / (uR - uF)) : 0;
    const topAt = u => { const p = at(u); return { x: p.x, y: p.y - p.ny * Math.max(bodyR(u), uTh && u >= uTh[0] && u <= uTh[1] ? thRad * 0.8 : 0) }; };

    // ---- Zeichnen ----
    const fin = finishOf(hookS.style, hookS.material);
    o.push(defsSvg(uid, fin));
    // Schatten
    o.push(`<ellipse cx="${f1(H.L * 0.45)}" cy="${f1(H.R * 2.15 + 8)}" rx="${f1(H.L * 0.62)}" ry="7" fill="#1c2620" opacity=".16" filter="url(#bl${uid})"/>`);
    o.push(hookSvg(hk, uid, fin));

    // Bindefaden-Unterlage (sichtbar, wo kein Material liegt)
    { let d = ""; for (let i = 0; i <= 30; i++) { const p = at(0.02 + 0.97 * i / 30); d += (i ? " L" : "M") + f1(p.x) + "," + f1(p.y); }
      o.push(`<path d="${d}" stroke="${thHex}" stroke-width="${f1(H.w + 3.2)}" fill="none" stroke-linecap="round"/>`);
      let ln = ""; for (let i = 0; i <= 56; i++) { const p = at(0.03 + 0.96 * i / 56), r = (H.w + 3.2) / 2; ln += `M${f1(p.x - p.nx * r)},${f1(p.y - p.ny * r)} L${f1(p.x + p.nx * r + 1.4)},${f1(p.y + p.ny * r)} `; }
      o.push(`<path d="${ln}" stroke="#000" stroke-width=".6" opacity=".22" fill="none"/>`); }

    // Bleieinlage (nur sichtbar, wenn der Körper schlank ist)
    if (weight && weight.material !== "dumbbell") {
      let d = ""; const n = 22; for (let i = 0; i < n; i++) { const u = 0.24 + 0.52 * i / (n - 1), p = at(u), r = H.w * 0.5 + wAdd * 0.9; d += `M${f1(p.x - p.nx * r)},${f1(p.y - p.ny * r)} L${f1(p.x + p.nx * r + 1.2)},${f1(p.y + p.ny * r)} `; }
      o.push(`<path d="${d}" stroke="${weight.material === "lead" ? "#585d63" : "#8e949a"}" stroke-width="2.2" opacity=".9" fill="none" stroke-linecap="round"/>`);
    }

    // Schwanz
    if (tail) { const hex = colorOf(tail.color).hex, barred = !!colorOf(tail.color).barred, B = at(uR), ba = B.a;
      const baseX = B.x, baseY = B.y, tm = tail.material;
      if (tm === "hacklefib") { const n = Math.round((type === "dry" ? 6 : 5) * Math.max(0.7, q)), len = (type === "dry" ? 0.98 : type === "streamer" ? 0.38 : 0.5) * H.L;
        for (let i = 0; i < n; i++) { const sp = (i / (n - 1) - 0.5), a = ba + (type === "dry" ? -0.06 : 0.1) + sp * 0.22, l = len * (0.92 + R() * 0.16);
          o.push(fibre(baseX, baseY + sp * 2.2, baseX + Math.cos(a) * l, baseY + Math.sin(a) * l + (type === "dry" ? 0 : 6), 0.05 * (R() - 0.2), shade(hex, (R() - 0.5) * 0.25), 1.4, 0.95, barred)); } }
      else if (tm === "marabou") { const len = (type === "streamer" ? 0.62 : 0.5) * H.L, n = Math.round(46 * q);
        o.push(`<path d="M${f1(baseX)},${f1(baseY - 5)} C${f1(baseX + len * 0.4)},${f1(baseY - 17)} ${f1(baseX + len * 0.8)},${f1(baseY - 9)} ${f1(baseX + len)},${f1(baseY + 6)} C${f1(baseX + len * 0.8)},${f1(baseY + 24)} ${f1(baseX + len * 0.4)},${f1(baseY + 18)} ${f1(baseX)},${f1(baseY + 5)} Z" fill="${hex}" opacity=".32"/>`);
        for (let i = 0; i < n; i++) { const sp = (i / (n - 1) - 0.5) * 2, l = len * (0.55 + R() * 0.6) * (1 - Math.abs(sp) * 0.18), ex = baseX + l, ey = baseY + sp * 24 + 6 + (R() - 0.5) * 12, w1 = (R() - 0.5) * 26;
          o.push(`<path d="M${f1(baseX)},${f1(baseY + sp * 3)} C${f1(baseX + l * 0.3)},${f1(baseY + sp * 9 + w1)} ${f1(baseX + l * 0.65)},${f1(baseY + sp * 13 - w1)} ${f1(ex)},${f1(ey)}" stroke="${shade(hex, (R() - 0.5) * 0.35)}" stroke-width="${f1(1.2 + R() * 1.5)}" opacity="${f1(0.45 + R() * 0.45)}" fill="none" stroke-linecap="round"/>`); } }
      else if (tm === "pheasant") { const len = (type === "streamer" ? 0.34 : 0.42) * H.L, n = 8;
        for (let i = 0; i < n; i++) { const sp = (i / (n - 1) - 0.5), a = ba + 0.14 + sp * 0.34, l = len * (0.85 + R() * 0.3), ex = baseX + Math.cos(a) * l, ey = baseY + Math.sin(a) * l + 5;
          o.push(fibre(baseX, baseY + sp * 2, ex, ey, 0.09, "#b9763a", 1.5, 0.95, false), fibre(baseX + (ex - baseX) * 0.7, baseY + (ey - baseY) * 0.7 + 1, ex, ey, 0.05, "#3a2314", 1.5, 0.9, false)); } }
      else if (tm === "krystal") { const len = (type === "streamer" ? 0.75 : 0.6) * H.L;
        for (let i = 0; i < 7; i++) { const sp = (i / 6 - 0.5), a = ba + 0.05 + sp * 0.5, l = len * (0.8 + R() * 0.35), ex = baseX + Math.cos(a) * l, ey = baseY + Math.sin(a) * l + 10;
          o.push(fibre(baseX, baseY, ex, ey, 0.12, hex, 1.2, 0.95, false), fibre(baseX, baseY, ex, ey, 0.12, "#fff", 0.5, 0.6, false)); } }
    }

    // Körper
    let bodySeg = null, ovn = 0;
    const shellHex = bodyS && bodyS.shell ? colorOf(bodyS.shell).hex : ({ beetle: "#1c1c1c", foam: "#e0b030", hump: "#a8794a", scud: "#c8b890", isopod: "#9a9ea4" })[shp] || "#222222";
    // Rückenschild / Schaumstoffschicht: deckt den oberen Teil des Körpers ab
    const shellOverlay = (seg, hex, frac, opt) => {
      opt = opt || {}; const n = seg.top.length, gid = "ov" + uid + (ovn++), lowB = seg.top.map((e, j) => [e[0] + (seg.bot[j][0] - e[0]) * frac, e[1] + (seg.bot[j][1] - e[1]) * frac]);
      const d = "M" + seg.top.map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " L" + lowB.slice().reverse().map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " Z";
      const al = opt.alpha == null ? 1 : opt.alpha;
      o.push(`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(hex, 0.34)}"/><stop offset=".35" stop-color="${hex}"/><stop offset="1" stop-color="${shade(hex, -0.38)}"/></linearGradient></defs><path d="${d}" fill="url(#${gid})" opacity="${al}" stroke="${shade(hex, -0.55)}" stroke-width=".9"/>`);
      let hl = ""; for (let j = 3; j < n - 3; j++) { const e = seg.top[j], b = lowB[j]; hl += (hl ? " L" : "M") + f1(e[0] + (b[0] - e[0]) * 0.28) + "," + f1(e[1] + (b[1] - e[1]) * 0.28); }
      o.push(`<path d="${hl}" stroke="#fff" stroke-width="${opt.gloss ? 3.2 : 2}" opacity="${opt.gloss ? 0.6 : 0.28}" fill="none" stroke-linecap="round"/>`);
      if (opt.segs) { let sg = ""; for (let k = 1; k <= opt.segs; k++) { const j = Math.round(k / (opt.segs + 1) * (n - 1)), e = seg.top[j], b = lowB[j]; sg += `M${f1(e[0])},${f1(e[1])} Q${f1((e[0] + b[0]) / 2 + 2)},${f1((e[1] + b[1]) / 2)} ${f1(b[0])},${f1(b[1])} `; }
        o.push(`<path d="${sg}" stroke="${shade(hex, -0.6)}" stroke-width="${opt.segW || 1.3}" opacity=".55" fill="none"/>`); }
    };
    if (bodyS && bodyOn && shp === "worm") {
      const hex = colorOf(bodyS.color).hex, rub = bm === "rubber", wd = H.R * (rub ? 0.17 : 0.24), ext = H.L * (rub ? 1.0 : 0.95), pts = [];
      for (let i = 0; i <= 14; i++) { const p = at(0.1 + 0.87 * i / 14); pts.push([p.x, p.y]); }
      const Bw = at(0.985), amp = H.R * (rub ? 0.95 : 0.35), nS = 26;
      for (let i = 1; i <= nS; i++) { const f = i / nS, wig = Math.sin(f * PI * (rub ? 2.6 : 1.5)) * amp * (rub ? 1 : f); pts.push([Bw.x + Math.cos(Bw.a) * f * ext + 4, Bw.y + Math.sin(Bw.a) * f * ext - 3 + wig + f * f * H.R * (rub ? 0.1 : 0.3)]); }
      const dW = "M" + pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" L");
      o.push(`<path d="${dW}" stroke="#000" stroke-width="${f1(wd + 2)}" opacity=".2" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(1,2.2)"/>`);
      o.push(`<path d="${dW}" stroke="${shade(hex, -0.3)}" stroke-width="${f1(wd + 1.2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
      o.push(`<path d="${dW}" stroke="${hex}" stroke-width="${f1(wd)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
      o.push(`<path d="${dW}" stroke="#fff" stroke-width="${f1(wd * 0.22)}" opacity="${rub ? 0.55 : 0.2}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,${f1(-wd * 0.24)})"/>`);
      if (!rub) { const fz = []; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i + 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < 3; k++) { const sd = k % 2 ? 1 : -1, l = wd * (0.5 + R() * 0.5), ax = ang + sd * (1.2 + R() * 0.7); fz.push(`M${f1(pts[i][0])},${f1(pts[i][1])} l${f1(Math.cos(ax) * l)},${f1(Math.sin(ax) * l)}`); } }
        o.push(`<path d="${fz.join(" ")}" stroke="${shade(hex, 0.25)}" stroke-width="1.4" opacity=".75" fill="none" stroke-linecap="round"/>`); }
    } else if (bodyS && bodyOn) { const hex = colorOf(bodyS.color).hex; bodySeg = segment(hk, { uid, id: "b", uF, uR, rfun: t => bodyRt(t), mat: bm, hex, R, q }); o.push(bodySeg.svg);
      if (shp === "beetle") shellOverlay(bodySeg, shellHex, 0.62, { gloss: true });
      else if (shp === "foam") shellOverlay(bodySeg, shellHex, 0.5, { segs: 3, segW: 1.6 });
      else if (shp === "scud") shellOverlay(bodySeg, shellHex, 0.5, { alpha: 0.55, segs: 8 });
      else if (shp === "isopod") shellOverlay(bodySeg, shellHex, 0.56, { alpha: 0.6, segs: 8 });
      else if (shp === "hump") {
        const n = bodySeg.top.length, hs = [], base = [];
        for (let j = 0; j < n; j++) { const t = j / (n - 1); if (t < 0.12 || t > 0.97) continue; const e = bodySeg.top[j], p = e[2], hgt = H.R * 0.62 * Math.pow(Math.sin(PI * (t - 0.12) / 0.85), 0.75); base.push([e[0], e[1]]); hs.push([e[0] - p.nx * hgt + Math.cos(p.a) * (1 - t) * 6, e[1] - p.ny * hgt]); }
        const gid = "hu" + uid, dd = "M" + base.map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " L" + hs.slice().reverse().map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " Z";
        o.push(`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(shellHex, 0.28)}"/><stop offset=".6" stop-color="${shellHex}"/><stop offset="1" stop-color="${shade(shellHex, -0.4)}"/></linearGradient></defs>`);
        for (let i = 0; i < 70 * q; i++) { const k = Math.floor(R() * hs.length), a = base[k], b = hs[k], f = R(); o.push(fibre(a[0] + (b[0] - a[0]) * f * 0.2, a[1] + (b[1] - a[1]) * f * 0.2, b[0] + 3 + R() * 7, b[1] + (R() - 0.3) * 4, 0.05, shade(shellHex, (R() - 0.5) * 0.4), 1.3, 0.7, false)); }
        o.push(`<path d="${dd}" fill="url(#${gid})" opacity=".9" stroke="${shade(shellHex, -0.5)}" stroke-width=".8"/>`);
        let tp = ""; for (let i = 0; i < 24 * q; i++) { const k = Math.floor(R() * hs.length), b = hs[k]; tp += `M${f1(b[0] - 4 - R() * 6)},${f1(b[1] + 2 + R() * 6)} L${f1(b[0] + 2 + R() * 4)},${f1(b[1] + (R() - 0.3) * 3)} `; }
        o.push(`<path d="${tp}" stroke="${shade(shellHex, -0.5)}" stroke-width=".9" opacity=".5" fill="none"/><path d="M${f1(hs[Math.floor(hs.length * 0.25)][0])},${f1(hs[Math.floor(hs.length * 0.25)][1] + 2)} L${f1(hs[Math.floor(hs.length * 0.7)][0])},${f1(hs[Math.floor(hs.length * 0.7)][1] + 2)}" stroke="#fff" stroke-width="2" opacity=".3" fill="none" stroke-linecap="round"/>`);
      } }

    // Rippung
    if (rib && bodyS && shp !== "worm" && shp !== "ball") { const hex = colorOf(rib.color).hex, w = RIBW[rib.material] || 1.7, sp = (type === "streamer" ? 16 : 10), n = Math.max(3, Math.round((uR - uF) * hk.total / sp)), metal = ["copperw", "silverw", "goldt"].includes(rib.material), du = (uR - uF) / n;
      let hl = "", dd = "";
      for (let i = 0; i < n; i++) { const u1 = uR - du * (i + 0.15), u2 = u1 - du * 0.85, p1 = at(u1), p2 = at(u2), r1 = bodyR(u1) + 0.4, r2 = bodyR(u2) + 0.4; if (r1 < 1) continue;
        dd += `M${f1(p1.x + p1.nx * r1)},${f1(p1.y + p1.ny * r1)} Q${f1((p1.x + p2.x) / 2 - 3)},${f1((p1.y + p2.y) / 2)} ${f1(p2.x - p2.nx * r2)},${f1(p2.y - p2.ny * r2)} `;
        hl += `M${f1(p1.x + p1.nx * r1 * 0.5)},${f1(p1.y + p1.ny * r1 * 0.5 - 0.8)} Q${f1((p1.x + p2.x) / 2 - 3)},${f1((p1.y + p2.y) / 2 - 0.8)} ${f1(p2.x - p2.nx * r2 * 0.5)},${f1(p2.y - p2.ny * r2 * 0.5 - 0.8)} `; }
      o.push(`<path d="${dd}" stroke="#000" stroke-width="${f1(w + 0.8)}" opacity=".25" fill="none" transform="translate(.5,.9)"/><path d="${dd}" stroke="${hex}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/>`);
      if (metal) o.push(`<path d="${hl}" stroke="#fff" stroke-width="${f1(w * 0.35)}" opacity=".55" fill="none"/>`); }

    // Rücken (Fasanenschwanz / Flashback)
    if (bodyS && bodyOn && bm === "pheasant" && thorax) { let d = "", d2 = ""; const n = 20;
      for (let i = 0; i <= n; i++) { const u = uTh[1] + (uR - 0.1 - uTh[1]) * i / n, p = at(u), r = (u <= uTh[1] + 0.05 ? thRad : bodyR(u)) * 0.62; d += (i ? " L" : "M") + f1(p.x - p.nx * r * 1.05) + "," + f1(p.y - p.ny * r * 1.05); }
      for (let i = n; i >= 0; i--) { const u = uTh[1] + (uR - 0.1 - uTh[1]) * i / n, p = at(u), r = (u <= uTh[1] + 0.05 ? thRad : bodyR(u)) * 0.62; d2 += " L" + f1(p.x - p.ny * 0 - p.nx * r * 0.25) + "," + f1(p.y - p.ny * r * 0.25); }
      o.push(`<path d="${d}${d2} Z" fill="#4a2e18" opacity=".62"/>`); }

    // Palmerte Hechel
    const hexH = hackle ? colorOf(hackle.color).hex : "#888", barH = hackle ? !!colorOf(hackle.color).barred : false;
    const lenMul = hackle ? ({ short: 0.7, med: 1, long: 1.5, xlong: 2 })[hackle.hackLen || "med"] : 1;
    const sweepT = Math.tan(((hackle && hackle.hackSweep != null ? hackle.hackSweep : 18) * PI) / 180);
    const hackleCollar = (cx, cy, base, len, nF, soft, mat, hexc, barred) => {
      const s = [];
      for (let i = 0; i < nF; i++) { const phi = (i + R()) / nF * PI * 2, c = Math.cos(phi); if (Math.abs(c) < 0.1) continue;
        const mag = len * (0.85 + R() * 0.3), v = mag * c, ex = cx + Math.abs(v) * (sweepT * (soft ? 1.5 : 1) + (R() - 0.5) * (soft ? 0.5 : 0.7)) + (R() - 0.5) * 3, sg = c < 0 ? -1 : 1;
        const bendv = (soft ? 0.2 : 0.07) * sg * (R() * 0.8 + 0.2);
        const col = shade(hexc, (R() - 0.5) * 0.22);
        if (mat === "cdc") s.push(fibre(cx + (R() - 0.5) * 2, cy + sg * base, ex, cy + v, bendv * 2, col, 0.9, 0.55, false));
        else s.push(fibre(cx + (R() - 0.5) * 2, cy + sg * base, ex, cy + v, bendv, col, soft ? 1.3 : 1.15, 0.72 + R() * 0.28, barred)); }
      return s.join("");
    };
    if (hackle && hst === "palmered" && bodyOn) { const len = (type === "streamer" ? 0.95 : 0.8) * H.R * lenMul, step = type === "streamer" ? 4.5 : 5.5, nS = Math.max(6, Math.round((uR - uF - 0.02) * hk.total / step * Math.max(0.55, q)));
      for (let i = 0; i < nS; i++) { const t = i / nS, u = uR - 0.03 - (uR - uF - 0.04) * t, p = at(u), r = bodyR(u) + 0.5;
        for (let side = -1; side <= 1; side += 2) { const phi = R() * PI, c = 0.35 + 0.65 * Math.abs(Math.cos(phi)) * (R() * 0.4 + 0.6), mag = len * (0.55 + 0.5 * t) * (0.85 + R() * 0.3), v = mag * c;
          o.push(fibre(p.x + (R() - 0.5) * 2, p.y + side * r * 0.9, p.x + v * sweepT + (R() - 0.5) * 3, p.y + side * (r + v), 0.07 * side * R(), shade(hexH, (R() - 0.5) * 0.25), type === "streamer" ? 1.5 : 1.2, 0.8, barH)); } } }

    // Brustkorb
    if (thorax) { const hex = colorOf(thorax.color).hex, tm = thorax.material, nR = H.R * 0.0;
      const seg = segment(hk, { uid, id: "t", uF: uTh[0], uR: uTh[1], rfun: t => Math.max(thRad * 0.35, thRad * Math.pow(Math.sin(PI * Math.min(1, 0.06 + 0.88 * t)), 0.62)), mat: tm === "peacock" ? "peacock" : tm, hex, R, q });
      void nR; o.push(seg.svg); }

    // Beine (Gummibeine, Käfer-/Ameisenbeine, Heuschreckenbeine)
    if (hackle && legStyle && bodyOn) {
      const bu = uR - uF, back = p => [Math.cos(p.a), Math.sin(p.a)], lm = lenMul;
      const limb = (pts, w, op, knee) => { const d = "M" + pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" L"), col = barH ? "#3a3a3a" : hexH, dk = shade(col, -0.5);
        o.push(`<path d="${d}" stroke="#000" stroke-width="${f1(w + 1)}" opacity="${f1(op * 0.18)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(.8,1.4)"/><path d="${d}" stroke="${dk}" stroke-width="${f1(w + 0.9)}" opacity="${op}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${f1(w)}" opacity="${op}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#fff" stroke-width="${f1(w * 0.25)}" opacity="${f1(op * 0.4)}" fill="none" stroke-linecap="round" transform="translate(0,${f1(-w * 0.25)})"/>`);
        if (knee) pts.slice(1, -1).forEach(k => o.push(`<circle cx="${f1(k[0])}" cy="${f1(k[1])}" r="${f1(w * 0.85)}" fill="${col}" stroke="${dk}" stroke-width=".7" opacity="${op}"/>`)); };
      const at2 = t => { const u = uF + bu * t, p = at(u); return { p, r: Math.max(bodyR(u), H.R * 0.1) }; };
      if (hst === "legs") {
        [0.12, 0.3, 0.5].forEach((t, i) => { const { p, r } = at2(t), b = back(p); [-1, 1].forEach(sd => { const th = (58 + i * 9) * PI / 180, L = H.R * (0.7 + i * 0.1) * lm * 0.8, dx = b[0] * Math.cos(th) + p.nx * sd * Math.sin(th), dy = b[1] * Math.cos(th) + p.ny * sd * Math.sin(th);
          const A = [p.x + p.nx * sd * r * 0.7, p.y + p.ny * sd * r * 0.7], M = [A[0] + dx * L * 0.55 + b[0] * L * 0.12, A[1] + dy * L * 0.55 + b[1] * L * 0.12], E2 = [A[0] + dx * L + b[0] * L * (0.2 + i * 0.12), A[1] + dy * L + b[1] * L * (0.2 + i * 0.12)];
          limb([A, M, E2], 2.7, sd < 0 ? 0.8 : 1, false); }); });
      } else if (hst === "bugs") {
        const ts = shp === "ant" ? [0.06, 0.17, 0.29] : [0.12, 0.42, 0.72], xs = [-0.4, 0.05, 0.45], L = H.R * (shp === "ant" ? 1.05 : 0.8) * lm;
        [1, 0].forEach(far => ts.forEach((t, i) => { const { p, r } = at2(t), b = back(p), sc = far ? 0.82 : 1, off = far ? 5 : 0;
          const A = [p.x + p.nx * r * 0.75 + off, p.y + p.ny * r * 0.75], K = [A[0] + (b[0] * xs[i] * 0.7) * L * sc + p.nx * 0.0, A[1] + p.ny * L * 0.38 * sc + b[1] * xs[i] * 0.7 * L * sc - L * 0.12 * sc * (far ? 0 : 1) * 0], F = [K[0] + b[0] * xs[i] * 0.9 * L * sc, K[1] + p.ny * L * 0.6 * sc + b[1] * xs[i] * 0.9 * L * sc];
          limb([A, K, F], 1.6, far ? 0.6 : 1, true); }));
      } else {
        [1, 0].forEach(far => { const off = far ? 5 : 0, sc = far ? 0.85 : 1;
          [0.07, 0.2].forEach((t, i) => { const { p, r } = at2(t), b = back(p), L = H.R * 0.8 * lm * sc, A = [p.x + p.nx * r * 0.7 + off, p.y + p.ny * r * 0.7], K = [A[0] + b[0] * (i ? 0.1 : -0.35) * L, A[1] + p.ny * L * 0.4], F = [K[0] + b[0] * (i ? 0.35 : -0.1) * L, K[1] + p.ny * L * 0.6]; limb([A, K, F], 1.7, far ? 0.6 : 1, true); });
          const { p, r } = at2(0.42), b = back(p), L = H.R * 1.05 * lm * sc, A = [p.x + p.nx * r * 0.4 + off, p.y + p.ny * r * 0.3], K = [A[0] + b[0] * L * 1.05, A[1] - r * 0.9 - L * 0.28], F = [K[0] + b[0] * L * 0.8, K[1] + L * 1.1], T2 = [F[0] + b[0] * L * 0.28, F[1] + 5];
          limb([A, K, F, T2], 2.2, far ? 0.6 : 1, true); });
      }
    }

    // Flügel
    const wHex = wing ? colorOf(wing.color).hex : "#888", wBar = false;
    const wMat = wing ? wing.material : "";
    if (wing) {
      const WH = (type === "dry" ? 0.82 : 0.7) * H.L;
      const tie = uWing != null ? at(uWing) : at(0.1), tp = topAt(uWing != null ? uWing : 0.1);
      const tx = tp.x, ty = tp.y - 1;
      if (wst === "upright" || wst === "post" || wst === "parachute") {
        if (wMat === "hackletip") {
          [-1, 1].forEach(sd => { const back = type === "nymph", lean = back ? 1.0 + sd * 0.1 : sd * 0.16 + 0.05, tipx = tx + Math.sin(lean) * WH * (back ? 0.72 : 1.0) + (back ? 0 : sd * 8), tipy = ty - Math.cos(lean) * WH * (back ? 0.72 : 0.96) + (back ? sd * 4 : 0), wd = back ? 13 : 17;
            const grad = `<defs><linearGradient id="wg${uid}${sd}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${shade(wHex, -0.25)}"/><stop offset=".6" stop-color="${wHex}"/><stop offset="1" stop-color="${shade(wHex, 0.25)}"/></linearGradient></defs>`;
            o.push(grad + `<path d="M${f1(tx)},${f1(ty)} C${f1(tx - wd)},${f1(ty - WH * 0.3)} ${f1(tipx - wd * 0.85)},${f1(tipy + WH * 0.3)} ${f1(tipx)},${f1(tipy)} C${f1(tipx + wd * 0.85)},${f1(tipy + WH * 0.3)} ${f1(tx + wd)},${f1(ty - WH * 0.3)} ${f1(tx)},${f1(ty)} Z" fill="url(#wg${uid}${sd})" stroke="${shade(wHex, -0.45)}" stroke-width=".9" opacity=".9"/>`);
            let ba = ""; for (let i = 1; i < 11 * Math.max(0.5, q); i++) { const t = i / (11 * Math.max(0.5, q)), yy = ty + (tipy - ty) * t, xx = tx + (tipx - tx) * t, hw = Math.sin(PI * (0.08 + 0.84 * t)) * wd * 0.85; ba += `M${f1(xx)},${f1(yy)} L${f1(xx - hw)},${f1(yy + 7)} M${f1(xx)},${f1(yy)} L${f1(xx + hw)},${f1(yy + 7)} `; }
            o.push(`<path d="${ba}" stroke="${shade(wHex, -0.4)}" stroke-width=".6" opacity=".35" fill="none"/><path d="M${f1(tx)},${f1(ty)} L${f1(tipx)},${f1(tipy)}" stroke="${shade(wHex, -0.5)}" stroke-width=".8" opacity=".55"/>`); });
        } else if (wMat === "cdc") {
          const n = Math.round(70 * q);
          for (let i = 0; i < n; i++) { const sp = (R() - 0.5) * 2, a = -PI / 2 + sp * 0.36 + 0.1, l = WH * (0.5 + R() * 0.5);
            o.push(fibre(tx + sp * 3, ty, tx + Math.cos(a) * l, ty + Math.sin(a) * l, (R() - 0.5) * 0.3, shade(wHex, (R() - 0.5) * 0.3), 0.8 + R() * 0.5, 0.5 + R() * 0.3, false)); }
          o.push(`<path d="M${f1(tx - 3)},${f1(ty)} L${f1(tx - 2)},${f1(ty - WH * 0.26)} L${f1(tx + 3)},${f1(ty - WH * 0.26)} L${f1(tx + 3)},${f1(ty)} Z" fill="${wHex}" opacity=".7"/>`);
        } else {
          const comp = wMat === "elk" && wst === "upright", n = Math.round((comp ? 40 : wst === "parachute" ? 0 : 28) * Math.max(0.6, q)), divided = wMat === "calftail" && wst === "upright";
          const postW = wst === "post" || wst === "parachute";
          for (let i = 0; i < n; i++) { const sp = (R() - 0.5) * 2, grp = divided ? (i % 2 ? 1 : -1) : 0, spread = comp ? sp * 1.0 : postW ? sp * (wst === "parachute" ? 0.16 : 0.22) : divided ? grp * 0.17 + sp * 0.12 : sp * 0.3, a = -PI / 2 + spread + 0.1, l = (comp ? 0.55 : postW ? (wst === 'parachute' ? 0.66 : 0.55) : 0.95) * WH * (0.82 + R() * 0.3);
            const col = shade(wHex, (R() - 0.5) * 0.26);
            o.push(fibre(tx + sp * 2.5, ty, tx + Math.cos(a) * l, ty + Math.sin(a) * l, 0.03 * (R() - 0.5), col, postW ? (wst === "parachute" ? 2.3 : 1.7) : 1.4, 0.95, wst === "parachute" ? false : wBar)); if (R() < 0.35) o.push(fibre(tx + Math.cos(a) * l * 0.8, ty + Math.sin(a) * l * 0.8, tx + Math.cos(a) * l, ty + Math.sin(a) * l, 0, shade(wHex, -0.45), 1.5, 0.8, false)); }
          if (postW && wst !== "parachute") o.push(`<path d="M${f1(tx)},${f1(ty)} L${f1(tx)},${f1(ty - WH * 0.3)}" stroke="${wHex}" stroke-width="6" stroke-linecap="round" opacity=".95"/>`);
        }
        if (wst === "parachute") { const hx = hackle ? colorOf(hackle.color).hex : wHex, rx = H.R * 1.3 * lenMul, ry = rx * 0.16, WR = 4, n = Math.round(60 * q), cx = tx, cy0 = ty - 1, hl = shade(hx, 0.4);
          /* Pfosten: lockeres, weißes Faserbüschel, oben breit aufgefächert (Poly-Garn) */
          o.push(`<path d="M${f1(cx - 4)},${f1(cy0 + 3)} L${f1(cx - 3)},${f1(cy0 - WH * 0.22)} L${f1(cx + 3)},${f1(cy0 - WH * 0.22)} L${f1(cx + 4)},${f1(cy0 + 3)} Z" fill="${wHex}" opacity=".95"/>`);
          for (let i = 0, m = Math.round(46 * Math.max(0.6, q)); i < m; i++) { const sp = R() * 2 - 1, a = -PI / 2 + sp * 0.62, l = WH * (0.62 + R() * 0.3) * (1 - Math.abs(sp) * 0.15);
            o.push(fibre(cx + sp * 3, cy0 + 1, cx + Math.cos(a) * l, cy0 + Math.sin(a) * l, sp * 0.16 + (R() - 0.5) * 0.45, shade(wHex, (R() - 0.5) * 0.14), 1.5, 0.92, false)); }
          /* Hechel: 4 dicht anliegende Windungen um den Pfosten, Fasern steigen nach außen leicht an und fallen an den Spitzen ab (flache Schale) */
          for (let k = 0; k < WR; k++) { const cy = cy0 + k * 2.4, rk = rx * (1 - k * 0.04);
            o.push(`<ellipse cx="${f1(cx)}" cy="${f1(cy + 1)}" rx="${f1(rk * 0.7)}" ry="${f1(ry * 0.8)}" fill="${shade(hx, -0.5)}" opacity=".22"/>`);
            for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + R() * 0.12 + k * 0.7, j = 0.7 + R() * 0.32, ca = Math.cos(a), sa = Math.sin(a), sg = ca < 0 ? 1 : -1;
              o.push(fibre(cx + ca * 2.5, cy + sa * 1, cx + ca * rk * j, cy + sa * ry * j - Math.abs(ca) * rk * j * 0.06, sg * 0.2 * Math.abs(ca), (i + k) % 4 === 0 ? hl : shade(hx, (R() - 0.5) * 0.3), 1.5, 0.95, hackle && barH)); } } }
      } else if (wst === "spent") {
        const fold = shp === "ant", len = (fold ? 0.5 : 0.36) * H.L, wd = fold ? 9 : 11, tpx = tx + 2, tpy = ty - 1, hasVein = wMat !== "cdc";
        [-1, 1].forEach(sd => { const a = (fold ? 16 + sd * 8 : 66 + sd * 8) * PI / 180 * (sd), dirx = fold ? Math.cos(-a * 0.5) : Math.sin(a) * 0.35 + 0.35, ex = tpx + (fold ? len : Math.abs(Math.sin(a)) * 0 + len * 0.55), ey = tpy + (fold ? -2 + sd * 4 : sd * len * 0.8);
          const gid = "sw" + uid + sd, midx = (tpx + ex) / 2 + 0, midy = (tpy + ey) / 2, nxx = -(ey - tpy), nyy = (ex - tpx), nl = Math.hypot(nxx, nyy) || 1, wx = nxx / nl * wd, wy = nyy / nl * wd; void dirx;
          o.push(`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(wHex, -0.15)}" stop-opacity=".75"/><stop offset="1" stop-color="${shade(wHex, 0.3)}" stop-opacity=".35"/></linearGradient></defs><path d="M${f1(tpx)},${f1(tpy)} C${f1(midx + wx)},${f1(midy + wy)} ${f1(ex - (ex - tpx) * 0.12 + wx * 0.5)},${f1(ey - (ey - tpy) * 0.12 + wy * 0.5)} ${f1(ex)},${f1(ey)} C${f1(ex - (ex - tpx) * 0.12 - wx * 0.5)},${f1(ey - (ey - tpy) * 0.12 - wy * 0.5)} ${f1(midx - wx)},${f1(midy - wy)} ${f1(tpx)},${f1(tpy)} Z" fill="url(#${gid})" stroke="${shade(wHex, -0.45)}" stroke-width=".8" opacity=".9"/>`);
          if (hasVein) { let v = `M${f1(tpx)},${f1(tpy)} L${f1(ex)},${f1(ey)} `; for (let k = 1; k < 7; k++) { const f = k / 7, cx2 = tpx + (ex - tpx) * f, cy2 = tpy + (ey - tpy) * f, hw = Math.sin(PI * f) * 0.8; v += `M${f1(cx2)},${f1(cy2)} L${f1(cx2 + wx * hw + (ex - tpx) * 0.08)},${f1(cy2 + wy * hw + (ey - tpy) * 0.08)} M${f1(cx2)},${f1(cy2)} L${f1(cx2 - wx * hw + (ex - tpx) * 0.08)},${f1(cy2 - wy * hw + (ey - tpy) * 0.08)} `; }
            o.push(`<path d="${v}" stroke="${shade(wHex, -0.5)}" stroke-width=".6" opacity=".4" fill="none"/>`); } });
      } else if (wst === "tent") {
        const uEnd = uR, nE = 26, tipX = at(1).x + H.L * 0.28, top = [], bot = [], gap = 2;
        const p0 = at(uWing); const startX = p0.x;
        for (let i = 0; i <= nE; i++) { const t = i / nE, x = startX + (tipX - startX) * t; const u = Math.min(1, uWing + (uEnd - uWing) * Math.min(1, (x - startX) / Math.max(1, at(uEnd).x - startX))), p = at(u), bt = p.y - Math.max(bodyR(u), 3);
          const hgt = (H.R * 0.19 + 3) * Math.sin(PI * Math.min(1, 0.12 + 0.8 * t)) + gap; const lowY = i > nE * 0.82 ? bt - gap - (i - nE * 0.82) * 0.5 : bt;
          top.push([x, bt - hgt * 1.2 - 3 * (1 - t)]); bot.push([x, Math.min(lowY + 3, p.y)]); }
        const d = "M" + top.map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " L" + bot.slice().reverse().map(p => f1(p[0]) + "," + f1(p[1])).join(" L") + " Z";
        o.push(`<defs><linearGradient id="tw${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(wHex, 0.22)}"/><stop offset="1" stop-color="${shade(wHex, -0.28)}"/></linearGradient></defs><path d="${d}" fill="url(#tw${uid})" stroke="${shade(wHex, -0.45)}" stroke-width=".8"/>`);
        const nF = Math.round(70 * q); for (let i = 0; i < nF; i++) { const t = (i + 0.5) / nF, a = top[0], b = top[nE], idx = Math.floor(R() * nE * 0.9), p = top[idx], r2 = bot[idx]; const yy = p[1] + (r2[1] - p[1]) * (R() * 0.9 + 0.05), end = top[Math.min(nE, idx + 4 + Math.floor(R() * 10))];
          o.push(`<path d="M${f1(p[0])},${f1(yy)} L${f1(end[0] + R() * 3)},${f1(end[1] + (bot[Math.min(nE, idx + 6)][1] - end[1]) * R() * 0.9)}" stroke="${shade(wHex, (R() - 0.5) * 0.7)}" stroke-width="1.1" opacity=".6"/>`); void a; void b; void t; }
        let tipsD = ""; for (let i = Math.floor(nE * 0.75); i <= nE; i += 1) { const p = top[i], r2 = bot[i]; tipsD += `M${f1(p[0])},${f1(p[1])} l${f1(3 + R() * 4)},${f1((r2[1] - p[1]) * (0.2 + R() * 0.6))} `; }
        o.push(`<path d="${tipsD}" stroke="${shade(wHex, -0.5)}" stroke-width="1.1" opacity=".7" fill="none"/>`);
      } else if (wst === "streamer") {
        const sx = tx + 4, sy = ty - 5, ex = at(1).x + H.L * 0.45, n = Math.round((wMat === "krystal" ? 16 : wMat === "hackletip" ? 5 : 44) * Math.max(0.5, q));
        if (wMat === "hackletip") {
          for (let i = 0; i < n; i++) { const f = i / (n - 1) - 0.5, ey = sy + f * 22 + 14, wd = 11, l = ex - sx, ex2 = ex + (R() - 0.5) * 18;
            o.push(`<path d="M${f1(sx)},${f1(sy)} C${f1(sx + l * 0.3)},${f1(sy - wd + f * 10)} ${f1(sx + l * 0.7)},${f1(ey - wd * 1.4)} ${f1(ex2)},${f1(ey)} C${f1(sx + l * 0.7)},${f1(ey + wd * 1.1)} ${f1(sx + l * 0.3)},${f1(sy + wd + f * 10)} ${f1(sx)},${f1(sy)} Z" fill="${shade(wHex, (R() - 0.5) * 0.12)}" stroke="${shade(wHex, -0.4)}" stroke-width=".7" opacity=".82"/>`); }
        } else if (wMat === "krystal") {
          for (let i = 0; i < n; i++) { const f = i / (n - 1) - 0.5, ey = sy + 12 + f * 26 + (R() - 0.5) * 6, exx = ex + 20 + R() * 40; o.push(fibre(sx, sy + f * 6, exx, ey, 0.04 + R() * 0.05, wHex, 1.1, 0.95, false), fibre(sx, sy + f * 6, exx, ey, 0.04, "#fff", 0.45, 0.55, false)); }
        } else {
          o.push(`<path d="M${f1(sx)},${f1(sy - 7)} C${f1(sx + (ex - sx) * 0.4)},${f1(sy - 17)} ${f1(ex - 70)},${f1(sy - 4)} ${f1(ex)},${f1(sy + 10)} C${f1(ex - 80)},${f1(sy + 20)} ${f1(sx + (ex - sx) * 0.4)},${f1(sy + 10)} ${f1(sx)},${f1(sy + 3)} Z" fill="${wHex}" opacity=".3"/>`);
          for (let i = 0; i < n; i++) { const f = i / (n - 1), ey = sy + 1 + f * 15 + (R() - 0.5) * 6, exx = ex - f * 28 + (R() - 0.5) * 22; o.push(fibre(sx + R() * 4, sy - 5 + f * 8, exx, ey, 0.02 + 0.05 * (R() - 0.3), shade(wHex, (R() - 0.5) * 0.3 - f * 0.1), 1.5, 0.78, false)); }
        }
      } else if (wst === "wound") {
        o.push(hackleCollar(tx, topAt(uWing).y + 2, 4, H.R * 0.8 * lenMul, 30, false, "rooster", wHex, wBar));
      }
    }

    // Kragenhechel
    if (hackle && hst !== "palmered" && wst !== "parachute" && uHackle != null) { const p = at(uHackle), len = H.R * 0.92 * lenMul, soft = hackle.material === "hen" || hackle.material === "cdc", n = Math.round((hackle.material === "cdc" ? 80 : 72) * q), base = Math.max(2, bodyR(uHackle) * 0.6 + 2);
      o.push(hackleCollar(p.x, p.y, base, len, n, soft, hackle.material, hexH, barH)); }

    // Hantelaugen
    if (weight && weight.material === "dumbbell") { const p = at(front + 0.1), r = H.R * 0.2, cy = p.y - H.w; const gid = "de" + uid;
      o.push(`<defs><radialGradient id="${gid}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#d4d8dc"/><stop offset="1" stop-color="#6c7278"/></radialGradient></defs><circle cx="${f1(p.x)}" cy="${f1(cy)}" r="${f1(r)}" fill="url(#${gid})" stroke="#4a4f54" stroke-width=".8"/><circle cx="${f1(p.x - r * 0.18)}" cy="${f1(cy + r * 0.12)}" r="${f1(r * 0.34)}" fill="#111"/><circle cx="${f1(p.x - r * 0.3)}" cy="${f1(cy)}" r="${f1(r * 0.1)}" fill="#fff" opacity=".8"/>`); }

    // Gesponnener Rehhaarkopf (Muddler-Kopf)
    if (headDeer) { const hex = colorOf(head.color).hex, x0 = bead ? at(front * 0.85).x : at(0.02).x, rx = H.L * 0.115, ry = H.R * (type === "streamer" ? 0.66 : 0.4), cx = x0 + rx * 0.9, cy = at(0.1).y + 1, cid = "dh" + uid;
      for (let i = 0; i < 90 * q; i++) { const th = (R() - 0.5) * PI * 0.95, sx = cx + rx * 0.45 + R() * rx * 0.3, sy = cy + Math.sin(th) * ry * 0.92, ex = sx + rx * (0.45 + R() * 0.65), ey = sy + Math.sin(th) * ry * (0.12 + R() * 0.3) + (R() - 0.3) * 4;
        o.push(fibre(sx, sy, ex, ey, 0.08 * Math.sign(th), shade(hex, (R() - 0.5) * 0.5), 1.5, 0.8, false)); }
      o.push(`<defs><radialGradient id="${cid}" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${shade(hex, 0.3)}"/><stop offset=".6" stop-color="${hex}"/><stop offset="1" stop-color="${shade(hex, -0.5)}"/></radialGradient><clipPath id="${cid}c"><ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}"/></clipPath></defs>`);
      o.push(`<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${cid})" stroke="${shade(hex, -0.55)}" stroke-width=".8"/>`);
      const tx2 = []; for (let i = 0; i < 160 * q; i++) { const a = R() * PI * 2, d = Math.sqrt(R()), px = cx + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d, ang = Math.atan2(py - cy, px - cx) * 0.5 + (R() - 0.5) * 0.5, l = 4 + R() * 7;
        tx2.push(`M${f1(px)},${f1(py)} l${f1(Math.cos(ang) * l)},${f1(Math.sin(ang) * l)}`); }
      o.push(`<g clip-path="url(#${cid}c)"><path d="${tx2.join(" ")}" stroke="${shade(hex, -0.45)}" stroke-width="1.1" opacity=".4" fill="none"/><path d="M${f1(cx - rx * 0.6)},${f1(cy - ry * 0.62)} Q${f1(cx)},${f1(cy - ry * 0.85)} ${f1(cx + rx * 0.6)},${f1(cy - ry * 0.5)}" stroke="#fff" stroke-width="3" opacity=".3" fill="none" stroke-linecap="round"/></g>`); }

    // Kopf / Perle
    if (bead) { const c = colorOf(bead.color), hex = c.hex, mat = bead.material, p = at(front * 0.45), gid = "bd" + uid, r = beadR; const dark = mat === "tungsten" ? -0.18 : 0;
      o.push(`<defs><radialGradient id="${gid}" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".2" stop-color="${shade(hex, 0.5)}"/><stop offset=".55" stop-color="${shade(hex, dark)}"/><stop offset="1" stop-color="${shade(hex, -0.62)}"/></radialGradient></defs>`);
      o.push(`<ellipse cx="${f1(p.x + 2)}" cy="${f1(p.y + r * 0.95)}" rx="${f1(r * 0.8)}" ry="${f1(r * 0.18)}" fill="#000" opacity=".15"/>`);
      o.push(`<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(r)}" fill="url(#${gid})" stroke="${shade(hex, -0.6)}" stroke-width=".8" opacity="${mat === "glass" ? 0.88 : 1}"/>`);
      o.push(`<ellipse cx="${f1(p.x - r * 0.3)}" cy="${f1(p.y - r * 0.38)}" rx="${f1(r * 0.24)}" ry="${f1(r * 0.15)}" fill="#fff" opacity="${mat === "glass" ? 0.9 : 0.65}" transform="rotate(-25 ${f1(p.x - r * 0.3)} ${f1(p.y - r * 0.38)})"/>`);
      o.push(`<ellipse cx="${f1(p.x + r * 0.25)}" cy="${f1(p.y + r * 0.55)}" rx="${f1(r * 0.4)}" ry="${f1(r * 0.12)}" fill="${shade(hex, 0.35)}" opacity=".35"/>`);
      if (mat === "glass") o.push(`<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(r * 0.55)}" fill="${shade(hex, 0.2)}" opacity=".35"/>`);
    } else if (headDeer) { /* Kopf bereits gezeichnet */ } else if (head || (!only || only.has("thread"))) { const hex = head ? colorOf(head.color).hex : thHex, p = at(0.035), dub = head && head.material === "dubbing";
      if (dub) { const r = H.R * 0.52, cx = p.x + 3, cy = p.y; const cid = "hd" + uid;
        o.push(`<defs><radialGradient id="${cid}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${shade(hex, 0.3)}"/><stop offset=".6" stop-color="${hex}"/><stop offset="1" stop-color="${shade(hex, -0.45)}"/></radialGradient></defs>`);
        const nF = Math.round(70 * q); for (let i = 0; i < nF; i++) { const a = R() * PI * 2, l = r * (0.15 + R() * 0.28); o.push(`<path d="M${f1(cx + Math.cos(a) * r * 0.8)},${f1(cy + Math.sin(a) * r * 0.9)} l${f1(Math.cos(a) * l + 3)},${f1(Math.sin(a) * l)}" stroke="${shade(hex, (R() - 0.5) * 0.5)}" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>`); }
        o.push(`<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(r * 0.85)}" ry="${f1(r)}" fill="url(#${cid})"/>`);
        for (let i = 0; i < 40 * q; i++) { const a = R() * PI * 2, d2 = Math.sqrt(R()) * 0.9; o.push(`<path d="M${f1(cx + Math.cos(a) * r * d2 * 0.85)},${f1(cy + Math.sin(a) * r * d2)} l${f1(2 + R() * 3)},${f1((R() - 0.5) * 2)}" stroke="${shade(hex, R() < 0.5 ? 0.35 : -0.35)}" stroke-width=".8" opacity=".5"/>`); }
      } else if (!only || only.has("head") || only.has("thread")) { const gid = "hh" + uid, rx = 6.5 + H.w, ry = 5.6 + H.w * 0.9;
        o.push(`<defs><radialGradient id="${gid}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${shade(hex, 0.4)}"/><stop offset=".55" stop-color="${hex}"/><stop offset="1" stop-color="${shade(hex, -0.45)}"/></radialGradient></defs><ellipse cx="${f1(p.x + 2)}" cy="${f1(p.y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${gid})" stroke="${shade(hex, -0.5)}" stroke-width=".6"/>`);
        let w2 = ""; for (let i = -2; i <= 2; i++) w2 += `M${f1(p.x + 2 + i * 2.2)},${f1(p.y - ry * 0.9)} Q${f1(p.x + 2 + i * 2.2 + 2)},${f1(p.y)} ${f1(p.x + 2 + i * 2.2)},${f1(p.y + ry * 0.9)} `;
        o.push(`<path d="${w2}" stroke="#000" stroke-width=".5" opacity=".22" fill="none"/><ellipse cx="${f1(p.x - 0.5)}" cy="${f1(p.y - ry * 0.4)}" rx="${f1(rx * 0.35)}" ry="${f1(ry * 0.18)}" fill="#fff" opacity=".35"/>`); }
    }

    // Größe/Fläche
    const ox = (H.W - H.cw * k) / 2 + 22 * k, oy = H.Hh * H.oy;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${H.W} ${H.Hh}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${T("Fliege in Seitenansicht", "Fly, side view")}"><g transform="translate(${f1(ox)},${f1(oy)}) scale(${f1(k * 100) / 100})">${o.join("")}</g></svg>`;
  }

  return { render, makeHook, colorOf, shade, hookGeom, layout, finishOf };
})();
