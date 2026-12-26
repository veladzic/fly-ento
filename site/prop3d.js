"use strict";
/* Proportionen im Baukasten: misst Hechel, Schwanz und Flügel an der gezeigten Fliege und legt Maßstäbe darüber.
   Der Haken ist das Lineal (Schenkel und Öffnung). Die Richtwerte sind dieselben wie in der Tabelle „Proportionen“ bei den Bindegrundlagen (tying-data.js).
   PROP3D.measure(space) → Liste {t, unit, v, lo, hi, n, g, ok, a, b, d}   PROP3D.draw(canvas, space, Liste, hell) */
window.PROP3D = (function () {
  const L = Math.hypot, q90 = (a, p) => { a.sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : 0; };
  const SOFT = /^(hen|partridge|mallard|fur|marabou|cdc)$/;
  /* Richtwert je Teil: [Einheit, von, bis, Wortlaut]; null = dafür gibt es keinen festen Wert */
  function rule(s, b, dry, type) {
    const st = s.style, m = s.material, on = t => b.slots.find(x => x.type === t && x.enabled !== false), str = type === "streamer";
    if (s.type === "hackle") {
      if (SOFT.test(m) || !/^(undefined|collar|parachute|stacker|palmered)$/.test(String(st))) return null;
      if (st === "palmered") return dry || str ? ["gap", 0.8, 1.2, T("etwa 1 Öffnung", "about 1 gap")] : null;
      return dry ? ["gap", 1.5, 2, T("1,5 bis 2 Öffnungen", "1.5 to 2 gaps")] : null;
    }
    if (s.type === "tail") {
      if (st === "stub" || m === "rubber" || on("rear")) return null;
      if (dry) return ["shank", 0.8, 1.2, T("1 Schenkel", "1 shank")];
      if (m === "marabou" && str) return ["shank", 0.8, 1.2, T("etwa 1 Schenkel", "about 1 shank")];
      return str || /^(rabbit|craftfur|fox|ep|nayat|flashabou)$/.test(m) ? null : ["shank", 0.22, 0.45, T("etwa ein Drittel Schenkel", "about a third of the shank")];
    }
    if (s.type === "wing") {
      if (dry && m !== "foam" && /^(post|upright|split|fan|wound)$/.test(st || "")) return ["shank", 0.76, 1.2, T("1 Schenkel hoch", "1 shank high")];
      const w = on("weight"); if (m === "bucktail" && st === "streamer" && w && w.material === "dumbbell" && !on("rear")) return ["shank", 1.7, 2.3, T("etwa 2 Schenkel", "about 2 shanks")];
    }
    return null;
  }
  function measure(sp) {
    const b = sp.build, hook = b.slots.find(s => s.type === "hook"), G = FlyModel.gauge(hook && hook.material), dry = sp.type ? sp.type === "dry" : FlyModel.floats(b), out = [];
    const strands = t => { const k = sp.pick.names.indexOf(t), l = []; if (k >= 0) sp.pick.lines.forEach(([n, p]) => { if (n !== k || p.length < 6) return; let d = 0; for (let i = 3; i < p.length; i += 3) d += L(p[i] - p[i - 3], p[i + 1] - p[i - 2], p[i + 2] - p[i - 1]); const e = p.length - 3; l.push({ d, o: [p[0], p[1], p[2]], e: [p[e], p[e + 1], p[e + 2]] }); }); return l; };
    for (const s of b.slots) {
      if (s.enabled === false) continue; const r = rule(s, b, dry, sp.type); if (!r) continue; const u = r[0] === "gap" ? G.gap.d : 100, m = { t: s.type, unit: r[0], lo: r[1], hi: r[2], txt: r[3], u };
      const l = strands(s.type); if (!l.length) continue;
      if (s.type === "hackle") {
        m.v = q90(l.map(x => x.d), 0.8) / u; const pal = s.style === "palmered", xs = l.map(x => x.o[0]).sort((a, c) => a - c), x0 = xs[Math.floor(xs.length * (pal ? 0.35 : 0.5))], up = s.style === "stacker", side = s.style === "parachute";
        /* Lineal entlang einer Faser, die gut zu sehen ist: Kragen nach unten, Parachute zur Seite, Stacker nach oben */
        let f = null, best = 1e9; l.forEach(x => { const dx = x.e[0] - x.o[0], dy = x.e[1] - x.o[1], dz = x.e[2] - x.o[2], c = Math.abs(x.d / u - m.v) * 2 + Math.abs(dz) / x.d * 3 + Math.abs(x.o[0] - x0) / 12 + (side ? (dx < 0 ? 0 : 3) + Math.abs(dy) / x.d : (up ? dy > 0 : dy < 0) ? 1.2 * Math.abs(dx) / x.d : 4); if (c < best) { best = c; f = x; } });
        const q = f.o, d = [f.e[0] - q[0], f.e[1] - q[1]], n = L(d[0], d[1]) || 1; m.o = q; m.d = [d[0] / n, d[1] / n];
      } else if (s.type === "tail") {
        const e = G.at(100), ds = l.map(x => L(x.e[0] - e.x, x.e[1] - e.y, x.e[2])); m.v = q90(ds.slice(), 0.85) / u; const far = l.filter((x, i) => ds[i] > m.v * u * 0.85), c = [0, 1].map(j => far.reduce((a, x) => a + x.e[j], 0) / far.length), d = [c[0] - e.x, c[1] - e.y], n = L(d[0], d[1]); m.o = [e.x, e.y, 0]; m.d = [d[0] / n, d[1] / n];
      } else if (s.style === "streamer") {
        const x0 = q90(l.map(x => x.o[0]), 0.1), y0 = q90(l.map(x => x.o[1]), 0.5), e = q90(l.map(x => x.e[0]), 0.9), y1 = q90(l.filter(x => x.e[0] > e * 0.85).map(x => x.e[1]), 0.5), n = L(e - x0, y1 - y0); m.v = n / u; m.o = [x0, y0, 0]; m.d = [(e - x0) / n, (y1 - y0) / n];
      } else {
        const xm = q90(l.map(x => x.o[0]), 0.5); let g = 0, w = 1e9; for (let x = 0; x <= 100; x += 2) { const c = Math.abs(G.at(x).x - xm); if (c < w) { w = c; g = x; } } const a = G.at(g), nx = -Math.sin(a.a), ny = Math.cos(a.a); m.v = q90(l.map(x => (x.e[0] - a.x) * nx + (x.e[1] - a.y) * ny), 0.9) / u; m.o = [a.x, a.y, 0]; m.d = [nx, ny];
      }
      const e = r[0] === "gap" && r[1] === 1.5 ? 0.09 : 0.03; m.ok = m.v < m.lo - e ? -1 : m.v > m.hi + e ? 1 : 0; out.push(m);
    }
    return out;
  }
  const num = v => (Math.round(v * 10) / 10).toFixed(1).replace(".", T(",", ".")), COL = { ok: "#5fe08a", off: "#ffb53a", as: "#9fd3ff" };
  const NAME = { hackle: T("Hechel", "Hackle"), tail: T("Schwanz", "Tail"), wing: T("Flügel", "Wing") };
  const mul = m => num(m.v) + " × " + (m.unit === "gap" ? T("Öffnung", "gap") : T("Schenkel", "shank"));
  function draw(cv, sp, list, keep) {
    const k = Math.min(3, window.devicePixelRatio || 1), c = cv.getContext("2d"), hook = sp.build.slots.find(s => s.type === "hook"), G = FlyModel.gauge(hook && hook.material), P = p => sp.px(p[0], p[1], p[2] || 0), used = (keep || []).slice();
    cv.width = Math.round(sp.w * k); cv.height = Math.round(sp.h * k); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, sp.w, sp.h); c.lineCap = "round"; c.lineJoin = "round"; const small = sp.w < 460; c.font = `600 ${small ? 11.5 : 13}px "Inter Tight",sans-serif`;
    const line = (a, b, w, col, dash) => { c.setLineDash(dash || []); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = "rgba(10,12,14,.55)"; c.lineWidth = w + 2; if (!dash) c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.setLineDash([]); };
    const cross = (p, a, b, r, w, col) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = L(dx, dy) || 1, x = -dy / n * r, y = dx / n * r; line([p[0] - x, p[1] - y], [p[0] + x, p[1] + y], w, col); };
    /* Beschriftung: bleibt im Bild und weicht den schon gesetzten aus */
    const label = (txt, p, col, dir) => { const w = c.measureText(txt).width + (col ? 21 : 13), h = small ? 19 : 22; let x = p[0] + (dir[0] < -0.4 ? -w - 7 : dir[0] > 0.4 ? 7 : -w / 2), y = p[1] + (dir[1] < -0.4 ? -h - 6 : dir[1] > 0.4 ? 6 : -h / 2); x = Math.max(5, Math.min(sp.w - w - 5, x)); y = Math.max(5, Math.min(sp.h - h - 5, y));
      const hit = (a, b) => b < 4 || b + h > sp.h - 4 || used.some(u => a < u[0] + u[2] + 3 && a + w + 3 > u[0] && b < u[1] + u[3] + 3 && b + h + 3 > u[1]), x0 = x, y0 = y, s = dir[1] < 0 ? -1 : 1;
      search: for (const dx of [0, w * 0.5, -w * 0.5, w + 8, -w - 8]) for (let r = 0; r < 6; r++) for (const q of r ? [s, -s] : [s]) { const a = Math.max(5, Math.min(sp.w - w - 5, x0 + dx)), b = y0 + q * r * (h + 3) * 0.6; if (!hit(a, b)) { x = a; y = b; break search; } }
      used.push([x, y, w, h]); c.fillStyle = "rgba(16,17,18,.82)"; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, 6); else c.rect(x, y, w, h); c.fill(); if (col) { c.fillStyle = col; c.beginPath(); c.arc(x + 10, y + h / 2, 3.6, 0, 7); c.fill(); } c.fillStyle = "#fff"; c.textBaseline = "middle"; c.fillText(txt, x + (col ? 17 : 6.5), y + h / 2 + 0.5); };
    /* der Haken als Lineal: Schenkel unter dem Haken, Öffnung an der Spitze */
    const g = G.gap, a0 = G.at(0), a1 = G.at(100), low = Math.min(g.b[1], a1.y) - 16, WH = "rgba(255,255,255,.92)", s0 = P([a0.x, low]), s1 = P([a1.x, low]); line(s0, s1, 1.6, WH); cross(s0, s0, s1, 5, 1.6, WH); cross(s1, s0, s1, 5, 1.6, WH); [[a0, s0], [a1, s1]].forEach(([q, e]) => line(P([q.x, q.y]), e, 0.8, "rgba(255,255,255,.4)", [2, 4]));
    const ga = P(g.a), gb = P(g.b); line(ga, gb, 1.6, WH); cross(ga, ga, gb, 5, 1.6, WH); cross(gb, ga, gb, 5, 1.6, WH);
    /* Platz hinter dem Öhr: so breit wie das Öhr */
    const h0 = P([a0.x, a0.y]), hx = G.at(G.eye), h1 = P([hx.x, hx.y]); line(h0, h1, small ? 5 : 7, "rgba(120,205,255,.85)");
    const names = []; for (const m of list) { const at = v => P([m.o[0] + m.d[0] * v * m.u, m.o[1] + m.d[1] * v * m.u, m.o[2] || 0]), o = at(0), lo = at(m.lo), hi = at(m.hi), e = at(m.v), col = m.ok ? m.as ? COL.as : COL.off : COL.ok;
      c.strokeStyle = "rgba(95,224,138,.42)"; c.lineWidth = small ? 13 : 17; c.lineCap = "butt"; c.beginPath(); c.moveTo(lo[0], lo[1]); c.lineTo(hi[0], hi[1]); c.stroke(); c.lineCap = "round";
      line(o, m.v > m.hi ? e : hi, 1.4, "rgba(255,255,255,.75)"); cross(lo, o, hi, small ? 9 : 12, 1.6, "#5fe08a"); cross(hi, o, hi, small ? 9 : 12, 1.6, "#5fe08a"); cross(e, o, hi, small ? 12 : 16, 3.2, col);
      /* Name neben dem Maßstab, nicht darauf: rechts bei senkrechten, darüber bei waagrechten */
      const dx = hi[0] - o[0], dy = hi[1] - o[1], up = Math.abs(dy) > Math.abs(dx), q = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], w = small ? 11 : 15; names.push([NAME[m.t] + " " + mul(m), up ? [q[0] + w, q[1]] : [q[0], q[1] - w], col, up ? [1, 0] : [0, -1]]); }
    names.forEach(a => label(...a));
    label(T("Schenkel = 1", "Shank = 1"), [(s0[0] + s1[0]) / 2, s0[1]], null, [0, 1]); label(T("Öffnung = 1", "Gap = 1"), [gb[0], gb[1]], null, [-1, 0]); label(T("Platz am Öhr", "Room at the eye"), [h0[0] - 4, h0[1]], null, [-0.5, -0.9]);
  }
  return { measure, draw, mul, num, NAME, COL };
})();
