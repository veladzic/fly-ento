"use strict";
/* Eigene, schematische Knoten-Zeichnungen, ein Bild pro Textschritt: die Lage der Schnur als SVG-Pfade (Daten) und
   KNOTKIT, das sie als echte Schnur zeichnet und mit dem Spieler der Wurf-Animationen (CASTKIT) bewegt.
   Stück: {d, z, c}  d = SVG-Pfad (nur M, L, C, A), z = Ebene (höher liegt oben)
   c: "a" Vorfach / Schnur, "b" zweite Schnur, "f" Fliegenschnur, "d" doppelt gelegte Schnur, "h" Haken, "t" Röhrchen, "x" roter Hinweispfeil
   Schritt: {show: [Stücke], add: [Stücke, werden eingefädelt], drop: true = anfeuchten} */
const KNOT_ART = {};
/* Dazu je Knoten für die räumliche Ansicht (knot3d.js): names = Name der Schnüre am Bildrand, tips = Schild an der Spitze je Schritt (null = keins),
   pull = {Schritt: [von, bis, {l: Länge der freien Enden}]}: Anteil des gerechneten Zuziehens (knot-tight.js) */
const KNOT_INFO = {
  clinch: {names: {a: ["Hauptschnur", "standing line"]}, pull: {4: [0, 1], 5: [1, 1, {l: 8}]}},
  palomar: {names: {a: ["Hauptschnur", "standing line"]}, tips: {0: ["Schlaufe", "loop"], 1: ["Schlaufe", "loop"], 2: ["Schlaufe über die Fliege", "loop over the fly"]}, pull: {3: [0, .45], 4: [.45, 1], 5: [1, 1, {l: 9}]}},
  uni: {names: {a: ["Hauptschnur", "standing line"]}, pull: {4: [0, 1], 5: [1, 1, {l: 8}]}},
  eugene: {names: {a: ["Hauptschnur", "standing line"]}, pull: {3: [0, .55], 4: [.55, 1], 5: [1, 1, {l: 8}]}},
  nonslip: {names: {a: ["Hauptschnur", "standing line"]}, pull: {5: [0, .5], 6: [.5, 1]}},
  perfection: {names: {a: ["Hauptschnur", "standing line"]}, pull: {3: [0, .5], 4: [.5, 1], 5: [1, 1, {l: 9}]}},
  dropper: {names: {a: ["Vorfach", "leader"]}, tips: {0: null, 1: null, 2: ["Schlaufe", "loop"], 3: null}, pull: {3: [0, .6], 4: [.6, 1]}},
  blood: {names: {a: ["Hauptschnur 1", "standing line 1"], b: ["Hauptschnur 2", "standing line 2"]}, pull: {4: [0, 1], 5: [1, 1, {l: 8}]}},
  surgeon: {names: {a: ["Vorfach", "leader"], b: ["Tippet", "tippet"]}, tips: {1: ["beide zusammen", "both together"], 2: [["beide freien Enden", "both ends"], ["beide freien Enden", "both ends"]]}, pull: {3: [0, 1], 4: [1, 1, {l: 9}]}},
  doubleuni: {names: {a: ["Schnur 1", "line 1"], b: ["Schnur 2", "line 2"]}, pull: {3: [0, .76], 4: [.76, 1], 5: [1, 1, {l: 8}]}, use: {2: {a: ["doubleuni1", 1]}}, thru: {2: {b: ["doubleuni1", 1, 212, 85]}}},
  nail: {names: {f: ["Fliegenschnur", "fly line"], a: ["Vorfach", "leader"], t: ["Röhrchen", "tube"]}, pull: {6: [0, 1], 7: [1, 1, {l: 7}]}},
  albright: {names: {f: ["dicke Schnur", "thicker line"], a: ["dünne Schnur", "thinner line"]}, pull: {4: [0, 1], 5: [1, 1, {l: 9, f: 1}]}},
  stopper: {names: {a: ["Hauptschnur", "main line"]}, pull: {3: [0, 1], 4: [1, 1, {l: 9}]}}
};
(function () {
  const Y = 80, PI = Math.PI;
  const pc = (d, z = 10, c = "a") => ({ d, z, c });
  const r1 = n => Math.round(n * 10) / 10;
  const P = pts => "M" + pts.map(p => r1(p[0]) + " " + r1(p[1])).join(" L");
  const x = (d, z = 40) => pc(d, z, "x");

  /* Hakenform: der Kurzschenkelhaken aus „Fliegen bauen“ (HOOK.shorty in fly-model.js), auf 60 % verkleinert.
     u läuft vom Öhr den Schenkel entlang, v zur Hakenspitze hin; at(u, v) legt den Punkt in die Zeichnung */
  function shorty(at) {
    const s = .6, bx = 46, by = 41, lx = 22, ly = 23, tip = .16, claw = .28, pl = 37, L = [[0, 0], [100, 0]], c2 = 100 + bx - lx, d = Math.atan(lx / ly * Math.tan(tip));
    for (let k = 1; k <= 24; k++) { const u = PI / 2 * k / 24; L.push([100 + bx * Math.sin(u), by - by * Math.cos(u)]); }
    for (let k = 1; k <= 24; k++) { const u = PI / 2 + (PI / 2 + d) * k / 24; L.push([c2 + lx * Math.sin(u), by - ly * Math.cos(u)]); }
    for (let k = 1; k <= 12; k++) { const a = tip + claw * k / 12, e = L[L.length - 1], h = pl / 12; L.push([e[0] - Math.cos(a) * h, e[1] - Math.sin(a) * h]); }
    return P(L.map(q => at(q[0] * s, q[1] * s)));
  }
  /* Haken waagrecht: Öhr bei (e, y), Schenkel nach links (dir = 1) oder nach rechts (dir = -1), Bogen unten, Spitze zum Öhr hin.
     Was durchs Öhr läuft, liegt zwischen hinterer (z 1) und vorderer Hälfte (z 30). */
  function hook(e, y = Y, dir = 1) {
    const X = v => r1(e - dir * v);
    return [
      pc(shorty((u, v) => [X(6 + u), y + v]), 0, "h"),
      { ...pc(`M${e} ${y - 9} A5.5 9 0 0 ${dir > 0 ? 0 : 1} ${e} ${y + 9}`, 1, "h"), eye: [e, y, 5.5, 9] },
      { ...pc(`M${e} ${y - 9} A5.5 9 0 0 ${dir > 0 ? 1 : 0} ${e} ${y + 9}`, 30, "h"), eye: [e, y, 5.5, 9] }
    ];
  }
  /* Haken hängend: Öhr oben bei (e, y), Schenkel nach unten, Spitze links oben */
  function hookV(e, y) {
    return [
      pc(shorty((u, v) => [e - v, y + 11 + u]), 0, "h"),
      { ...pc(`M${e} ${y - 11} A6.5 11 0 0 0 ${e} ${y + 11}`, 1, "h"), eye: [e, y, 6.5, 11] },
      { ...pc(`M${e} ${y - 11} A6.5 11 0 0 1 ${e} ${y + 11}`, 30, "h"), eye: [e, y, 6.5, 11] }
    ];
  }
  /* Halbe Windung für die räumliche Ansicht: bow = Höhe des Bogens über (+) oder unter (-) der Achse; turn = [Nummer, x, y oben, y unten],
     wenn hier eine ganze Windung fertig ist */
  function turn(p, r, half, x0, yc, rr) {
    p.bow = (p.z > 9 ? 1 : -1) * r * .85;
    if (rr > 10 && Math.abs(half % 2) < 1e-6) p.turn = [half / 2, x0, yc - rr, yc + rr];
    return p;
  }
  /* Windungen um eine waagrechte Achse (yc) von xs nach xe, n Umdrehungen, Radius r.
     t0 = 0: Start oben, t0 = PI: Start unten. Vorderseite (z zf) liegt über der Achse, Rückseite (z zb) darunter. */
  function helix(xs, xe, yc, r, n, o = {}) {
    const t0 = o.t0 || 0, k = o.k == null ? (t0 ? -.5 : .5) : o.k, c = o.c || "a", zf = o.zf || 20, zb = o.zb || 2;
    const T = 2 * PI * n, sg = Math.sign(xe - xs);
    const pt = t => [xs + (xe - xs) * (t - t0) / T + sg * k * r * Math.sin(t), yc - r * Math.cos(t)];
    const pieces = []; let a = t0;
    while (a < t0 + T - 1e-6) {
      const b = Math.min(t0 + T, (Math.floor(a / PI + 1e-6) + 1) * PI), pts = [];
      for (let i = 0; i <= 12; i++) pts.push(pt(a + (b - a) * i / 12));
      pieces.push(turn(pc(P(pts), Math.sin((a + b) / 2) > 0 ? zf : zb, c), r, (b - t0) / PI, pt((a + b) / 2)[0], yc, r));
      a = b;
    }
    return { pieces, start: pt(t0), end: pt(t0 + T) };
  }
  /* fester Knoten: enge Windungen */
  const coil = (xs, xe, yc, n, c = "a", r = 6.5, o = {}) => helix(xs, xe, yc, r, n, { k: .18, c, zf: 20, zb: 2, ...o });
  /* Doppelt gelegte Schnur als zwei echte Stränge derselben Schnur: Mittellinie aus kubischen Stücken [x0,y0,x1,y1,x2,y2,x3,y3,z].
     An den Stößen wird die Quer-Richtung gemittelt, damit beide Stränge durchgehend bleiben. A liegt links der Laufrichtung,
     B rechts und eine halbe Ebene höher; B wächst in der Animation zusammen mit A (co).
     o.n0 = Quer-Richtung am Anfang (Anschluss an ein anderes Paar), o.cap = Bogen am Ende (dort kehrt die Schnur um) */
  function pair(segs, o = {}) {
    const off = o.off || 3.2, c = o.c || "a", N = 20;
    const S = segs.map(sg => {
      const [x0, y0, x1, y1, x2, y2, x3, y3, z] = sg, pts = [], nr = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, u = 1 - t;
        pts.push([u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]);
        let dx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2), dy = 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2);
        if (Math.hypot(dx, dy) < 1e-6) { dx = t < .5 ? x2 - x0 : x3 - x1; dy = t < .5 ? y2 - y0 : y3 - y1; }
        const L = Math.hypot(dx, dy) || 1; nr.push([dy / L, -dx / L]);
      }
      return { pts, nr, z };
    });
    const nm = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
    for (let k = 0; k < S.length - 1; k++) S[k].nr[N] = S[k + 1].nr[0] = nm(S[k].nr[N], S[k + 1].nr[0]);
    if (o.n0) S[0].nr[0] = o.n0;
    const side = (sg, g) => sg.pts.map((q, i) => [q[0] + g * off * sg.nr[i][0], q[1] + g * off * sg.nr[i][1]]);
    const pieces = [], As = [], Bs = [];
    S.forEach(sg => { const a = side(sg, 1), b = side(sg, -1); As.push(a); Bs.push(b); pieces.push(pc(P(a), sg.z, c), { ...pc(P(b), sg.z + .5, c), co: true }); });
    const r = q => [r1(q[0]), r1(q[1])], last = S[S.length - 1], n1 = last.nr[N];
    const res = { pieces, a0: r(As[0][0]), b0: r(Bs[0][0]), a1: r(As[As.length - 1][N]), b1: r(Bs[Bs.length - 1][N]), n1 };
    if (o.cap) {
      const t = [-n1[1], n1[0]], k = off * 4 / 3, [ax, ay] = res.a1, [bx, by] = res.b1;
      pieces.push(pc(`M${ax} ${ay} C${r1(ax + t[0] * k)} ${r1(ay + t[1] * k)} ${r1(bx + t[0] * k)} ${r1(by + t[1] * k)} ${bx} ${by}`, last.z + .25, c));
    }
    return res;
  }
  /* Schrittfolge: Grundbild + je Schritt neue Stücke. null = unverändert, "drop" = anfeuchten,
     {view: [...], add: [...], drop} = eigenes Bild für diesen Schritt */
  function prog(base, groups) {
    const steps = []; let shown = base.slice();
    groups.forEach(g => {
      if (!g || g === "drop") steps.push({ show: shown.slice(), add: [], drop: g === "drop" });
      else if (g.view) steps.push({ show: g.view, add: g.add || [], drop: !!g.drop });
      else { steps.push({ show: shown.slice(), add: g }); shown = shown.concat(g); }
    });
    return steps;
  }
  /* Windungen wie helix(), dazu: r0 = Radius am Anfang (geht in der ersten Umdrehung in r über), r1 am Ende, taper = linear
     (Radius nimmt von Anfang bis Ende um taper ab bzw. zu) */
  const sm = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  function wrap(xs, xe, yc, r, n, o = {}) {
    const t0 = o.t0 || 0, k = o.k == null ? (t0 ? -.35 : .35) : o.k, c = o.c || "a", zf = o.zf || 20, zb = o.zb || 2;
    const T = 2 * PI * n, sg = Math.sign(xe - xs), ra = o.r0 == null ? r : o.r0, rb = o.r1 == null ? r : o.r1, tp = o.taper || 0;
    const R = t => {
      const u = t - t0; let v = r + tp * (u / T - .5);
      if (u < 2 * PI) v += (ra - r) * (1 - sm(u / (2 * PI)));
      if (T - u < 2 * PI) v += (rb - r) * (1 - sm((T - u) / (2 * PI)));
      return v;
    };
    const pt = t => [xs + (xe - xs) * (t - t0) / T + sg * k * R(t) * Math.sin(t), yc - R(t) * Math.cos(t)];
    const pieces = []; let a = t0;
    while (a < t0 + T - 1e-6) {
      const b = Math.min(t0 + T, (Math.floor(a / PI + 1e-6) + 1) * PI), pts = [];
      for (let i = 0; i <= 14; i++) pts.push(pt(a + (b - a) * i / 14));
      pieces.push(turn(pc(P(pts), Math.sin((a + b) / 2) > 0 ? zf : zb, c), R((a + b) / 2), (b - t0) / PI, pt((a + b) / 2)[0], yc, r));
      a = b;
    }
    const e = pt(t0 + T);
    return { pieces, end: [r1(e[0]), r1(e[1])] };
  }
  /* zwei Schnüre nebeneinander als durchgehende Stränge (blau links, orange rechts der Laufrichtung): Mittellinie aus kubischen
     Stücken [x0,y0,x1,y1,x2,y2,x3,y3,z]; Quer-Richtung an den Stößen gemittelt; orange wächst mit blau (co) */
  function duo(segs, off = 3.6) {
    const N = 20;
    const S = segs.map(sg => {
      const [x0, y0, x1, y1, x2, y2, x3, y3, z] = sg, pts = [], nr = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, u = 1 - t;
        pts.push([u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]);
        let dx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2), dy = 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2);
        if (Math.hypot(dx, dy) < 1e-6) { dx = t < .5 ? x2 - x0 : x3 - x1; dy = t < .5 ? y2 - y0 : y3 - y1; }
        const L = Math.hypot(dx, dy) || 1; nr.push([dy / L, -dx / L]);
      }
      return { pts, nr, z };
    });
    const nm = (a, b) => { const u = a[0] + b[0], v = a[1] + b[1], L = Math.hypot(u, v) || 1; return [u / L, v / L]; };
    for (let k = 0; k < S.length - 1; k++) S[k].nr[N] = S[k + 1].nr[0] = nm(S[k].nr[N], S[k + 1].nr[0]);
    const side = (sg, g) => sg.pts.map((q, i) => [q[0] + g * off * sg.nr[i][0], q[1] + g * off * sg.nr[i][1]]);
    const pieces = [], As = [], Bs = [];
    S.forEach(sg => { const a = side(sg, 1), b = side(sg, -1); As.push(a); Bs.push(b); pieces.push(pc(P(a), sg.z, "a"), { ...pc(P(b), sg.z + .5, "b"), co: true }); });
    const r = q => [r1(q[0]), r1(q[1])];
    return { pieces, a0: r(As[0][0]), b0: r(Bs[0][0]), a1: r(As[As.length - 1][N]), b1: r(Bs[Bs.length - 1][N]) };
  }
  const A = (id, y0, h, steps) => { KNOT_ART[id] = { y0, h, steps }; };

  /* ---------- Verbesserter Clinchknoten ---------- */
  (function () {
    const e = 112, H = hook(e), base = [...H, pc(`M400 ${Y} L${e + 14} ${Y}`)];
    const s1 = [pc(`M${e + 14} ${Y} L${e - 10} ${Y} C${e - 30} ${Y} ${e - 30} ${Y - 17} ${e - 10} ${Y - 17} L${e + 36} ${Y - 17}`, 12)];
    const w = helix(e + 36, e + 156, Y, 17, 5);
    const s3 = [pc(`M${r1(w.end[0])} ${Y - 17} C${e + 206} ${Y - 18} ${e + 204} ${Y - 58} ${e + 142} ${Y - 68} C${e + 104} ${Y - 74} ${e + 66} ${Y - 72} ${e + 44} ${Y - 62} C${e + 25} ${Y - 53} ${e + 21} ${Y - 46} ${e + 21} ${Y - 30}`, 24),
      pc(`M${e + 21} ${Y - 30} L${e + 21} ${Y - 6}`, 24), pc(`M${e + 21} ${Y - 6} L${e + 21} ${Y + 28}`, 3)];
    const s4 = [pc(`M${e + 21} ${Y + 28} C${e + 21} ${Y + 60} ${e + 97} ${Y + 62} ${e + 100} ${Y + 28}`, 22), pc(`M${e + 100} ${Y + 28} L${e + 102} ${Y - 26}`, 26),
      pc(`M${e + 102} ${Y - 26} L${e + 103} ${Y - 46}`, 26), pc(`M${e + 103} ${Y - 46} L${e + 104} ${Y - 80}`, 3)];
    const c = coil(e + 10, e + 52, Y, 5);
    const fin = tag => [...H, pc(`M400 ${Y} L${e} ${Y}`), ...c.pieces, tag];
    A("clinch", -8, 150, prog(base, [s1, w.pieces, s3, s4,
      { view: fin(pc(`M${e + 12} ${Y + 5} C${e + 8} ${Y + 16} ${e + 4} ${Y + 26} ${e - 4} ${Y + 38}`, 25)), add: [x(`M${e + 190} ${Y - 30} L${e + 250} ${Y - 30}`), x(`M${e - 34} ${Y - 30} L${e - 86} ${Y - 30}`)], drop: true },
      { view: fin(pc(`M${e + 12} ${Y + 5} L${e + 9} ${Y + 12}`, 25)) }]));
  })();

  /* ---------- Palomar (Haken hängt; Öhr unten im lockeren Überhandknoten) ----------
     Die doppelt gelegte Schnur sind zwei Stränge derselben Schnur: oben rechts laufen sie als Hauptschnur und freies Ende weiter,
     an der Schlaufe kehrt die Schnur in einem Bogen um. So bleibt es überall eine durchgehende Schnur ohne Abzweig. */
  (function () {
    const e = 200, q = 150, T = 40, H = hookV(e, q);
    const L3 = (x0, y0, x3, y3, z) => [x0, y0, r1(x0 + (x3 - x0) / 3), r1(y0 + (y3 - y0) / 3), r1(x0 + 2 * (x3 - x0) / 3), r1(y0 + 2 * (y3 - y0) / 3), x3, y3, z];
    const s1 = pair([[330, T, 272, T, 262, q, e, q, 10], L3(e, q, e - 62, q, 10)], { cap: true });
    const ends = [pc(`M${s1.b0[0]} ${s1.b0[1]} C356 ${s1.b0[1]} 372 ${T - 8} 400 ${T - 8}`), pc(`M${s1.a0[0]} ${s1.a0[1]} C352 ${s1.a0[1]} 366 ${T + 10} 386 ${T + 24}`)];
    /* lockerer Überhandknoten mit der doppelten Schnur: oben über, unter, über */
    const kn = pair([L3(330, T, 150, T, 10), [150, T, 112, T, 102, 78, 110, 104, 10], [110, 104, 120, 134, 160, q, e, q, 10], [e, q, 244, q, 268, 122, 264, 86, 10],
      [264, 86, 262, 62, 254, 40, 242, 28, 22], [242, 28, 232, 12, 210, 12, 204, 26, 12], [204, 26, 201, 34, 198, 44, 196, 54, 4], [196, 54, 190, 72, 160, 84, 132, 92, 12], L3(132, 92, 100, 100, 22)]);
    const tip = pair([L3(100, 100, 74, 106, 12)], { n0: kn.n1, cap: true });
    /* Schritt 3: Schlaufe geöffnet und über den Haken gelegt; die beiden Stränge gehen ohne Abzweig in die Schlaufe über,
       oben läuft sie hinter dem Schenkel */
    const od = pair([[100, 100, 86, 104, 74, 114, 72, 132, 14]], { n0: kn.n1 }), [ax, ay] = od.a1, [bx, by] = od.b1;
    const over = [...od.pieces,
      pc(`M${bx} ${by} C50 196 82 286 160 288 C236 290 254 232 234 196`, 12),
      pc(`M234 196 C224 178 210 172 196 171`, -2),
      pc(`M196 171 C150 168 ${r1(ax - 3)} ${r1(ay + 30)} ${ax} ${ay}`, 12)];
    /* Schritt 4: Schlaufe über den Haken nach oben geschoben, sie liegt jetzt um das Öhr; Knoten noch locker */
    const w4 = helix(e + 66, e + 14, q, 12, 2);
    const up = [pc(`M400 ${q - 8} C350 ${q - 8} 314 ${q} ${e + 66} ${q}`), pc(`M${e + 66} ${q} L${e + 8} ${q}`), ...w4.pieces,
      ...pair([[e + 10, q + 12, e - 34, q + 36, e - 34, q - 36, e + 10, q - 12, 24]]).pieces,
      pc(`M${e + 66} ${q + 10} C${e + 84} ${q + 22} ${e + 92} ${q + 38} ${e + 98} ${q + 54}`, 22)];
    const tight = [pc(`M400 ${q - 8} C350 ${q - 8} 300 ${q} ${e + 34} ${q}`), ...coil(e + 34, e + 8, q, 3, "a", 7).pieces,
      ...pair([[e + 8, q + 9, e - 14, q + 20, e - 14, q - 22, e + 8, q - 10, 24]], { off: 2.8 }).pieces];
    A("palomar", 0, 300, [
      { show: H, add: [...ends, ...s1.pieces] },
      { show: [...H, ...ends], add: [...kn.pieces, ...tip.pieces] },
      { show: [...H, ...ends, ...kn.pieces], add: [...over, x(`M34 130 L34 236`)] },
      { show: [...H, ...up], add: [x(`M${e - 70} ${q + 96} L${e - 70} ${q + 24}`)] },
      { show: [...H, ...tight, pc(`M${e + 34} ${q + 7} C${e + 52} ${q + 16} ${e + 62} ${q + 30} ${e + 70} ${q + 44}`, 22)], add: [x(`M322 104 L374 70`), x(`M64 176 L64 236`)], drop: true },
      { show: [...H, ...tight, pc(`M${e + 34} ${q + 7} L${e + 39} ${q + 12}`, 22)], add: [] }
    ]);
  })();

  /* ---------- Uni-Knoten (Schlaufe oben doppelt, unten einfach) ---------- */
  (function () {
    const e = 112, H = hook(e), base = [...H, pc(`M400 ${Y} L${e + 14} ${Y}`)];
    const yp = Y + 13, yc = Y + 6.5, r = 18;
    const s1 = [pc(`M${e + 14} ${Y} L${e - 10} ${Y} C${e - 32} ${Y} ${e - 32} ${yp} ${e - 10} ${yp} L${e + 200} ${yp}`, 12)];
    const s2 = [pc(`M${e + 200} ${yp} C${e + 248} ${yp} ${e + 250} ${Y + 58} ${e + 190} ${Y + 68} C${e + 146} ${Y + 75} ${e + 92} ${Y + 75} ${e + 52} ${Y + 68} C${e + 2} ${Y + 58} ${e + 4} ${yc + r} ${e + 36} ${yc + r}`, 12)];
    const w = helix(e + 36, e + 156, yc, r, 5, { t0: PI });
    const s3 = [...w.pieces, pc(`M${r1(w.end[0])} ${yc + r} C${e + 170} ${yc + r} ${e + 176} ${Y + 34} ${e + 186} ${Y + 44}`, 22)];
    const pair = (x2) => [...H, pc(`M400 ${Y} L${e} ${Y}`), pc(`M${e} ${Y} L${e - 10} ${Y} C${e - 26} ${Y} ${e - 26} ${Y + 8} ${e - 10} ${Y + 8} L${x2} ${Y + 8}`, 12)];
    const mid = coil(e + 120, e + 170, Y + 4, 5, "a", 9, { t0: PI, k: -.2 });
    const end = coil(e + 10, e + 60, Y + 4, 5, "a", 9, { t0: PI, k: -.2 });
    A("uni", 38, 126, prog(base, [s1, s2, s3, "drop",
      { view: [...pair(e + 120), ...mid.pieces, pc(`M${e + 170} ${Y + 13} C${e + 180} ${Y + 16} ${e + 188} ${Y + 24} ${e + 196} ${Y + 36}`, 22)], add: [x(`M${e + 160} ${Y - 26} L${e + 70} ${Y - 26}`)] },
      { view: [...pair(e + 10), ...end.pieces, pc(`M${e + 60} ${Y + 13} L${e + 65} ${Y + 18}`, 22)] }]));
  })();

  /* ---------- Eugene Bend ---------- */
  (function () {
    const e = 112, H = hook(e), base = [...H, pc(`M400 ${Y} L${e + 14} ${Y}`)];
    const yp = Y + 13, yc = Y + 6.5, r = 18;
    /* Ende zurück, unter der Hauptschnur, kleine Schlaufe um den Finger (unten rechts) */
    const s1 = [pc(`M${e + 14} ${Y} L${e - 10} ${Y} C${e - 32} ${Y} ${e - 32} ${yp} ${e - 10} ${yp} L${e + 196} ${yp} C${e + 232} ${yp} ${e + 236} ${Y + 66} ${e + 206} ${Y + 66} C${e + 180} ${Y + 66} ${e + 176} ${Y + 44} ${e + 186} ${Y + 28}`, 12),
      pc(`M${e + 186} ${Y + 28} C${e + 190} ${Y + 18} ${e + 192} ${Y} ${e + 192} ${Y - 6}`, 3), pc(`M${e + 192} ${Y - 6} C${e + 192} ${yc - r} ${e + 188} ${yc - r} ${e + 180} ${yc - r}`, 12)];
    const w = helix(e + 180, e + 84, yc, r, 4);
    const s3 = [pc(`M${r1(w.end[0])} ${yc - r} C${e + 48} ${yc - r} ${e + 48} ${Y - 42} ${e + 100} ${Y - 50} C${e + 130} ${Y - 55} ${e + 160} ${Y - 55} ${e + 184} ${Y - 49} C${e + 203} ${Y - 44} ${e + 208} ${Y - 36} ${e + 208} ${Y - 22}`, 24),
      pc(`M${e + 208} ${Y - 22} L${e + 208} ${Y + 54}`, 24), pc(`M${e + 208} ${Y + 54} L${e + 208} ${Y + 90}`, 3)];
    const pair = x2 => [...H, pc(`M400 ${Y} L${e} ${Y}`), pc(`M${e} ${Y} L${e - 10} ${Y} C${e - 26} ${Y} ${e - 26} ${Y + 8} ${e - 10} ${Y + 8} L${x2} ${Y + 8}`, 12)];
    const loose = [...pair(e + 116), ...coil(e + 160, e + 116, Y + 4, 4, "a", 9).pieces, pc(`M${e + 160} ${Y - 5} C${e + 170} ${Y + 4} ${e + 176} ${Y + 20} ${e + 180} ${Y + 36}`, 22)];
    A("eugene", 20, 162, prog(base, [s1, w.pieces, s3,
      { view: loose },
      { view: loose, add: [x(`M${e + 150} ${Y - 30} L${e + 60} ${Y - 30}`)], drop: true },
      { view: [...pair(e + 10), ...coil(e + 50, e + 10, Y + 4, 4, "a", 9).pieces, pc(`M${e + 50} ${Y - 5} L${e + 55} ${Y}`, 22)] }]));
  })();

  /* ---------- Non-Slip-Schlaufe (Haken rechts) ---------- */
  (function () {
    const e = 300, H = hook(e, Y, -1), c = 150, R = 28, cy = Y - R;
    /* lockerer Überhandknoten: Schlaufe, Ende geht hinten hinein und vorne oben heraus */
    const oh = [pc(`M0 ${Y} L${c - 8} ${Y}`, 10), pc(`M${c - 8} ${Y} C${c + 16} ${Y} ${c + R} ${Y - 12} ${c + R} ${cy}`, 12),
      pc(`M${c + R} ${cy} C${c + R} ${cy - R * 1.1} ${c - R} ${cy - R * 1.1} ${c - R} ${cy}`, 10),
      pc(`M${c - R} ${cy} C${c - R} ${cy + 16} ${c - 16} ${Y - 4} ${c - 6} ${Y + 10}`, 16),
      pc(`M${c - 6} ${Y + 10} C${c + 2} ${Y + 18} ${c + 14} ${Y + 12} ${c + 13} ${Y - 2}`, 14), pc(`M${c + 13} ${Y - 2} L${c + 12} ${Y - 14}`, 6),
      pc(`M${c + 12} ${Y - 14} C${c + 14} ${Y - 32} ${c + 22} ${Y - 50} ${c + 34} ${Y - 60}`, 16),
      pc(`M${c + 34} ${Y - 60} C${c + 50} ${Y - 74} ${c + 78} ${Y - 62} ${c + 90} ${Y - 40} C${c + 100} ${Y - 20} ${c + 104} ${Y} ${e - 30} ${Y}`, 16)];
    const s2 = [pc(`M${e - 30} ${Y} L${e + 10} ${Y} C${e + 30} ${Y} ${e + 30} ${Y + 14} ${e + 10} ${Y + 14} L${e - 50} ${Y + 14}`, 12)];
    /* zurück durch den Knoten, auf derselben Seite hinein, auf der das Ende herauskam */
    const s3 = [pc(`M${e - 50} ${Y + 14} C${e - 104} ${Y + 14} ${c + 74} ${Y - 84} ${c + 24} ${Y - 82} C${c + 6} ${Y - 81} ${c + 2} ${Y - 68} ${c + 3} ${Y - 46}`, 18),
      pc(`M${c + 3} ${Y - 46} L${c + 5} ${Y - 8}`, 18), pc(`M${c + 5} ${Y - 8} L${c + 6} ${Y + 22}`, 3), pc(`M${c + 6} ${Y + 22} C${c + 6} ${Y + 34} ${c - 20} ${Y + 15} ${c - 40} ${Y + 15}`, 22)];
    const w = helix(c - 40, c - 112, Y, 15, 4, { t0: PI });
    const s5 = [pc(`M${r1(w.end[0])} ${Y + 15} C${c - 146} ${Y + 16} ${c - 144} ${Y + 46} ${c - 98} ${Y + 52} C${c - 70} ${Y + 56} ${c - 46} ${Y + 55} ${c - 28} ${Y + 49} C${c - 10} ${Y + 43} ${c - 4} ${Y + 36} ${c - 3} ${Y + 22}`, 22),
      pc(`M${c - 3} ${Y + 22} L${c - 2} ${Y - 8}`, 3), pc(`M${c - 2} ${Y - 8} L${c - 1} ${Y - 46}`, 18), pc(`M${c - 1} ${Y - 46} L${c} ${Y - 84}`, 18)];
    const all = [...H, ...oh, ...s2, ...s3, ...w.pieces, ...s5];
    const fin = tag => [...H, pc(`M0 ${Y} L176 ${Y}`), ...coil(176, 214, Y, 4).pieces,
      pc(`M214 ${Y - 5} C240 ${Y - 18} ${e - 30} ${Y - 16} ${e - 6} ${Y - 4}`, 10), pc(`M${e - 6} ${Y - 4} L${e + 8} ${Y + 4}`, 12),
      pc(`M${e + 8} ${Y + 4} C${e + 14} ${Y + 10} ${e - 10} ${Y + 20} ${e - 30} ${Y + 16} C${e - 60} ${Y + 10} 240 ${Y + 6} 214 ${Y + 5}`, 10), tag];
    A("nonslip", -14, 162, prog(H, [oh, s2, s3, w.pieces, s5,
      { view: all, add: [x(`M200 ${Y + 58} L250 ${Y + 58}`), x(`M250 ${Y + 58} L200 ${Y + 58}`)] },
      { view: fin(pc(`M176 ${Y + 5} L171 ${Y + 10}`, 22)), drop: true }]));
  })();

  /* ---------- Perfection Loop (Hauptschnur von unten) ---------- */
  (function () {
    const base = [pc(`M200 270 L200 188`)];
    const s1 = [pc(`M200 188 C200 166 256 160 256 108 C256 44 144 44 144 108 C144 150 178 170 193 178`, 12), pc(`M193 178 L209 185`, 3), pc(`M209 185 L268 194`, 12)];
    /* zweite Schlaufe: rechts hoch, vorne über die erste Schlaufe nach links, hinter ihr zurück nach rechts */
    const s2 = [pc(`M268 194 C308 197 310 122 264 118`, 14), pc(`M264 118 C222 115 178 115 138 118 C96 122 94 164 134 168`, 22), pc(`M134 168 C176 171 216 171 256 168`, 4)];
    /* freies Ende zwischen den beiden Schlaufen nach links */
    const s3 = [pc(`M256 168 C278 166 278 144 254 142 C212 140 172 141 134 143`, 16)];
    const X = 200, fin = tag => [pc(`M${X} 270 L${X} 178`), pc(`M${X - 4} 140 C${X - 32} 100 ${X - 28} 46 ${X} 46 C${X + 28} 46 ${X + 32} 100 ${X + 4} 140 L${X + 2} 178`, 12),
      pc(`M${X - 4} 140 L${X - 2} 178`, 12), pc(`M${X - 13} 172 L${X + 13} 166`, 20), pc(`M${X - 13} 160 L${X + 13} 154`, 20), pc(`M${X - 13} 148 L${X + 13} 142`, 20), tag];
    A("perfection", 30, 250, prog(base, [s1, s2, s3,
      { view: [...base, ...s1, ...s2, ...s3], add: [x(`M200 112 L200 40`)] },
      { view: fin(pc(`M${X + 13} 156 C${X + 26} 156 ${X + 40} 152 ${X + 54} 146`, 21)), drop: true },
      { view: fin(pc(`M${X + 13} 156 L${X + 19} 155`, 21)) }]));
  })();

  /* ---------- Easy Blood Knot / Springerknoten (Schlaufe mitten in der Schnur) ----------
     Schlaufe legen, die beiden Seiten umeinander wickeln (links 3, rechts 3,5 Windungen, dazwischen das offene Auge),
     die Schlaufe durchs Auge ziehen und an beiden Enden festziehen */
  (function () {
    const Ly = 100, f = r1, co = p => ({ ...p, co: true });
    function knot(c) {
      const { pitch, r, eh, eyeW, g, lob, H, W } = c, L1 = 3 * pitch, L2 = 3.5 * pitch;
      const xo = 200 - (L1 + eyeW + L2) / 2, xi = xo + L1, xe = xi + eyeW, xro = xe + L2, xm = (xi + xe) / 2, cx = (xo + xro) / 2;
      const wl = helix(xo, xi, Ly, r, 3, { t0: PI, k: .3 }), wr = helix(xe, xro, Ly, r, 3.5, { k: .3 });
      /* ein Strang läuft oben über das Auge, der andere unten; die Wicklungen liegen um den jeweils anderen */
      const lS = pc(`M0 ${Ly} L${f(xi - 8)} ${Ly} C${f(xi - 2)} ${Ly} ${f(xi + 4)} ${Ly - eh} ${f(xm)} ${Ly - eh - 1} C${f(xe - 6)} ${Ly - eh - 1} ${f(xe - 3)} ${Ly - r} ${f(xe)} ${Ly - r}`, 10);
      const rS = pc(`M${f(xi)} ${Ly + r} C${f(xi + 3)} ${Ly + r} ${f(xi + 6)} ${Ly + eh + 1} ${f(xm)} ${Ly + eh + 1} C${f(xe - 4)} ${Ly + eh + 1} ${f(xe + 2)} ${Ly} ${f(xe + 8)} ${Ly} L400 ${Ly}`, 10);
      /* Schlaufe unten (nach dem Wickeln) */
      const below = pc(`M${f(xro)} ${Ly + r} C${f(xro + 12)} ${Ly + r} ${f(xro + 16)} ${Ly + 22} ${f(xro + 12)} ${Ly + 40} C${f(xro + 4)} ${Ly + 76} ${f(cx + 50)} ${Ly + 94} ${f(cx)} ${Ly + 94} C${f(cx - 50)} ${Ly + 94} ${f(xo - 4)} ${Ly + 76} ${f(xo - 12)} ${Ly + 40} C${f(xo - 16)} ${Ly + 22} ${f(xo - 12)} ${Ly + r} ${f(xo)} ${Ly + r}`, 10);
      /* Schenkel der Schlaufe durchs Auge: unter der Augenkante unten durch, über die obere hinaus, oben die Schlaufe; sg -1 links, 1 rechts */
      const leg = (x0, sg) => {
        const xt = xm + sg * g;
        return [pc(`M${f(x0)} ${Ly + r} C${f(x0 + sg * 13)} ${Ly + r} ${f(x0 + sg * 15)} ${Ly + lob} ${f(x0 - sg * 18)} ${Ly + lob} C${f(xt + sg * 26)} ${Ly + lob} ${f(xt)} ${Ly + lob - 3} ${f(xt)} ${Ly + eh + 7}`, 10),
          pc(`M${f(xt)} ${Ly + eh + 7} L${f(xt)} ${Ly}`, 2),
          pc(`M${f(xt)} ${Ly} L${f(xt)} ${Ly - eh - 7}`, 24),
          pc(`M${f(xt)} ${Ly - eh - 7} C${f(xt)} ${Ly - eh - 24} ${f(xm + sg * W)} ${Ly - H + 28} ${f(xm + sg * W)} ${Ly - H + 13} C${f(xm + sg * W)} ${Ly - H + 4} ${f(xm + sg * W * .55)} ${Ly - H} ${f(xm)} ${Ly - H}`, 12)];
      };
      return { xro, xm, core: [...wl.pieces, ...wr.pieces], lS, rS, below, lL: leg(xo, -1), rL: leg(xro, 1) };
    }
    const R = knot({ pitch: 17, r: 7, eh: 13, eyeW: 34, g: 5.5, lob: 30, H: 80, W: 22 });
    const Hf = knot({ pitch: 12, r: 6, eh: 8, eyeW: 22, g: 4, lob: 18, H: 58, W: 16 });
    /* 1: Schlaufe legen */
    const s1 = [pc(`M0 ${Ly} L150 ${Ly} C175 ${Ly} 192 ${Ly + 8} 208 ${Ly + 24}`, 14),
      pc(`M208 ${Ly + 24} C236 ${Ly + 52} 250 ${Ly + 76} 236 ${Ly + 90} C222 ${Ly + 104} 178 ${Ly + 104} 164 ${Ly + 90} C150 ${Ly + 76} 164 ${Ly + 52} 192 ${Ly + 24}`, 10),
      pc(`M192 ${Ly + 24} C208 ${Ly + 8} 225 ${Ly} 250 ${Ly} L400 ${Ly}`, 6)];
    /* 2: gewickelt, Schlaufe hängt unten */
    const base = [R.lS, R.rS, ...R.core];
    const rot = [x(`M${f(R.xro + 40)} ${Ly + 86} C${f(R.xro + 62)} ${Ly + 62} ${f(R.xro + 62)} ${Ly + 28} ${f(R.xro + 44)} ${Ly + 12}`)];
    /* 3: Schlaufe durchs Auge; der rechte Schenkel führt, der linke wächst mit */
    const legs = [R.rL[0], co(R.lL[0]), R.rL[1], co(R.lL[1]), R.rL[2], co(R.lL[2]), R.rL[3], { ...co(R.lL[3]), na: true }];
    /* 4: Zwischenstand, an beiden Enden ziehen, die Schlaufe halten */
    const half = [Hf.lS, Hf.rS, ...Hf.core, ...Hf.lL, ...Hf.rL];
    const arr = [x(`M118 ${Ly + 40} L46 ${Ly + 40}`), x(`M282 ${Ly + 40} L354 ${Ly + 40}`), x(`M${f(Hf.xm)} ${Ly - 64} L${f(Hf.xm)} ${Ly - 90}`)];
    /* fest: zwei Wicklungs-Wülste, die Schlaufe steht in der Mitte nach oben */
    const tight = [pc(`M0 ${Ly} L400 ${Ly}`, 10), ...helix(148, 193, Ly, 6.2, 5, { k: .18, t0: PI }).pieces, ...helix(252, 207, Ly, 6.2, 5, { k: .18 }).pieces,
      pc(`M196.5 ${Ly - 4} C195.5 ${Ly - 22} 181 ${Ly - 42} 184 ${Ly - 56} C187 ${Ly - 69} 213 ${Ly - 69} 216 ${Ly - 56} C219 ${Ly - 42} 204.5 ${Ly - 22} 203.5 ${Ly - 4}`, 22)];
    A("dropper", -4, 214, [
      { show: [], add: s1 },
      { show: [...base, R.below], add: rot },
      { show: base, add: legs },
      { show: half, add: arr },
      { show: tight, add: [] }
    ]);
  })();

  /* ---------- Blutknoten ----------
     Die Kreuzung wird zum Auge aufgehalten: blau läuft oben über das Auge, orange unten. Blau wickelt rechts um Orange (Start oben),
     Orange links um Blau (Start unten); die beiden Wicklungen sind gegenläufig. Jedes Ende kommt im runden Bogen zurück und geht durch
     das Auge, blau von oben, orange von unten. Beim Festziehen erst ein Zwischenstand (Windungen rücken zusammen), dann fest. */
  (function () {
    /* e = halbe Augenhöhe, r = Windungsradius, gap = halbe Augenbreite, len = Länge einer Wicklung */
    function eye(e, r, gap, len) {
      const xs = 200 + gap, xl = 200 - gap - 20, xe = xs + len;
      const eA = pc(`M0 ${Y} L${xl} ${Y} C${xl + 14} ${Y} ${xl + 20} ${Y - e} ${xl + 34} ${Y - e} L${xs - 18} ${Y - e} C${xs - 10} ${Y - e} ${xs - 6} ${Y - r} ${xs} ${Y - r}`, 12, "a");
      const eB = pc(`M400 ${Y} L${400 - xl} ${Y} C${386 - xl} ${Y} ${380 - xl} ${Y + e} ${366 - xl} ${Y + e} L${418 - xs} ${Y + e} C${410 - xs} ${Y + e} ${406 - xs} ${Y + r} ${400 - xs} ${Y + r}`, 10, "b");
      return { r, xe, eA, eB, wA: wrap(xs, xe, Y, r, 5), wB: wrap(400 - xs, 400 - xe, Y, r, 5, { t0: PI, c: "b" }) };
    }
    /* runder Bogen (halbe Ellipse) über (sgn 1) bzw. unter (sgn -1) der Wicklung zurück; xt = wo das Ende ins Auge geht, h = Höhe über der Achse */
    function arch(x0, y0, xt, h, sgn, c) {
      const q = .5523, xr = x0 + 8 * sgn, cx = (xr + xt) / 2, rx = Math.abs(xr - xt) / 2, yb = Y - 20 * sgn, ry = h - 20, yt = Y - h * sgn;
      return pc(`M${x0} ${y0} C${r1(x0 + 6 * sgn)} ${y0} ${xr} ${r1(y0 - 3 * sgn)} ${xr} ${yb} C${xr} ${r1(yb - q * ry * sgn)} ${r1(cx + q * rx * sgn)} ${yt} ${r1(cx)} ${yt} C${r1(cx - q * rx * sgn)} ${yt} ${xt} ${r1(yb - q * ry * sgn)} ${xt} ${yb} L${xt} ${Y + sgn}`, 24, c);
    }
    /* zurück: vorne im Bogen ins Auge, dort nach hinten und unter der anderen Kante hinaus */
    const back = (E, h) => ({
      rA: [arch(E.xe, Y - E.r, 207, h, 1, "a"), pc(`M207 ${Y + 1} C207 ${Y + 12} 208 ${Y + 24} 212 ${Y + 40}`, 3, "a")],
      rB: [arch(400 - E.xe, Y + E.r, 193, h, -1, "b"), pc(`M193 ${Y - 1} C193 ${Y - 12} 192 ${Y - 24} 188 ${Y - 40}`, 3, "b")]
    });
    const E = eye(12, 12, 28, 85), R = back(E, 36), H = eye(5.5, 9, 15, 62), HR = back(H, 28);
    /* Schritt 1: über Kreuz (blau vorne), Enden schräg nach oben rechts bzw. unten links */
    const cross = [pc(`M400 ${Y} L250 ${Y} C230 ${Y} 214 ${Y + 2} 200 ${Y + 3} C172 ${Y + 6} 150 ${Y + 26} 110 ${Y + 34}`, 10, "b"),
      pc(`M0 ${Y} L150 ${Y} C170 ${Y} 186 ${Y - 2} 200 ${Y - 3} C228 ${Y - 6} 250 ${Y - 26} 290 ${Y - 34}`, 12, "a")];
    const half = [H.eA, H.eB, ...H.wA.pieces, ...H.wB.pieces, ...HR.rA, ...HR.rB];
    /* fest: zwei gegenläufige, leicht bauchige Wicklungen, Enden mittig nach oben und unten */
    const body = [pc(`M0 ${Y} L200 ${Y}`, 10, "a"), pc(`M400 ${Y} L200 ${Y}`, 10, "b"),
      ...wrap(195, 141, Y, 6.8, 5, { c: "b", taper: -1.6, t0: PI, k: -.2 }).pieces, ...wrap(205, 259, Y, 6.8, 5, { k: .2, taper: -1.6 }).pieces];
    A("blood", 26, 108, [
      { show: [], add: cross },
      { show: [E.eA, E.eB], add: E.wA.pieces },
      { show: [E.eA, E.eB, ...E.wA.pieces], add: R.rA },
      { show: [E.eA, E.eB, ...E.wA.pieces, ...R.rA], add: [...E.wB.pieces, ...R.rB] },
      { show: half, add: [x(`M120 ${Y + 44} L46 ${Y + 44}`), x(`M280 ${Y + 44} L354 ${Y + 44}`)], drop: true },
      { show: [...body, pc(`M205 ${Y + 3} L206.5 ${Y + 11}`, 22, "a"), pc(`M195 ${Y - 3} L193.5 ${Y - 11}`, 22, "b")], add: [] }
    ]);
  })();

  /* ---------- Chirurgenknoten ----------
     Blau von links, orange von rechts nebeneinander; aus beiden zusammen eine Schlaufe über der Achse (das Paar läuft nach rechts,
     oben herum und links vorne über sich selbst nach unten), dann zweimal von hinten durch die Schlaufe. Beim Festziehen erst ein
     Zwischenstand (die Schlaufe zieht sich zusammen), dann fest. */
  (function () {
    const off = 3.6;
    const sB = pc(`M400 ${Y + off} L100 ${Y + off}`, 10, "b"), sA = pc(`M0 ${Y - off} L300 ${Y - off}`, 10, "a"), aL = pc(`M0 ${Y - off} L100 ${Y - off}`, 10, "a");
    const both = duo([[100, Y, 140, Y, 232, Y, 272, Y, 10], [272, Y, 298, Y, 306, Y - 34, 282, Y - 56, 12], [282, Y - 56, 256, Y - 76, 178, Y - 78, 154, Y - 56, 12],
      [154, Y - 56, 140, Y - 42, 138, Y - 16, 145, Y + 2, 22], [145, Y + 2, 149, Y + 14, 152, Y + 22, 156, Y + 30, 22],
    /* zweimal durch: hinter der unteren Kante hoch, in der Schlaufe ein Bogen, vorne über die Kante hinunter */
      [156, Y + 30, 160, Y + 44, 180, Y + 44, 182, Y + 17, 14], [182, Y + 17, 183, Y + 6, 184, Y - 6, 185, Y - 17, 4],
      [185, Y - 17, 188, Y - 42, 207, Y - 44, 209, Y - 17, 14], [209, Y - 17, 210, Y - 6, 210, Y + 6, 211, Y + 17, 24],
      [211, Y + 17, 213, Y + 44, 238, Y + 44, 240, Y + 17, 14], [240, Y + 17, 241, Y + 6, 241, Y - 6, 242, Y - 17, 4],
      [242, Y - 17, 245, Y - 42, 263, Y - 44, 265, Y - 17, 14], [265, Y - 17, 266, Y - 6, 266, Y + 6, 267, Y + 17, 24],
      [267, Y + 17, 269, Y + 32, 288, Y + 36, 312, Y + 31, 14]], off), loop = { ...both, pieces: both.pieces.slice(0, 10) }, pass = { ...both, pieces: both.pieces.slice(10) };
    const [ax, ay] = pass.a1, [bx, by] = pass.b1;
    const ends = [pc(`M${ax} ${ay} C${ax + 10} ${ay - 2} ${ax + 18} ${ay - 4} ${ax + 26} ${ay - 6}`, 14, "a"), pc(`M${bx} ${by} C${bx + 30} ${by - 6} 350 ${Y + 20} 400 ${Y + 18}`, 14, "b")];
    /* Zwischenstand: Schlaufe und Durchgänge um (210, Y - 8) auf 55 % zusammengezogen */
    const s = .55, cx = 210, cy = Y - 8, Q = q => [r1(cx + (q[0] - cx) * s), r1(cy + (q[1] - cy) * s)];
    const sq = ps => ps.map(p => ({ ...p, d: p.d.replace(/(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/g, (m, a, b) => Q([+a, +b]).join(" ")) }));
    const [la, lay] = Q(loop.a0), [lb, lby] = Q(loop.b0), [ea, eay] = Q(pass.a1), [eb, eby] = Q(pass.b1);
    const half = [pc(`M0 ${Y - off} L100 ${Y - off} C130 ${Y - off} ${la - 20} ${lay} ${la} ${lay}`, 10, "a"), pc(`M${lb} ${lby} C${lb - 10} ${lby} ${lb - 22} ${lby + 4} ${lb - 34} ${lby + 10}`, 10, "b"),
      ...sq([...loop.pieces, ...pass.pieces]),
      pc(`M${ea} ${eay} C${ea + 10} ${eay} ${ea + 20} ${eay + 6} ${ea + 30} ${eay + 14}`, 14, "a"), pc(`M${eb} ${eby} C${eb + 30} ${eby} 330 ${Y + 3} 400 ${Y + 3}`, 14, "b")];
    /* fest: kurzer, gedrehter Wulst; links blaue Hauptschnur und oranges Ende, rechts orange Schnur und blaues Ende */
    const body = [pc(`M0 ${Y - 2.5} L200 ${Y - 2.5}`, 10, "a"), pc(`M400 ${Y + 2.5} L200 ${Y + 2.5}`, 10, "b"),
      ...wrap(181, 219, Y, 7.5, 2, { c: "a", k: .25, taper: -1 }).pieces, ...wrap(188, 226, Y, 7.5, 2, { c: "b", k: .25, taper: -1 }).pieces];
    A("surgeon", -10, 140, [
      { show: [], add: [sB, sA] },
      { show: [aL], add: loop.pieces },
      { show: [aL, ...loop.pieces], add: [...pass.pieces, ...ends], drop: true },
      { show: half, add: [x(`M120 ${Y + 44} L46 ${Y + 44}`), x(`M280 ${Y + 44} L354 ${Y + 44}`)] },
      { show: [...body, pc(`M181 ${Y - 6} L176 ${Y - 12}`, 22, "b"), pc(`M226 ${Y + 6} L231 ${Y + 12}`, 22, "a")], add: [] }
    ]);
  })();

  /* ---------- Doppelter Uni-Knoten ---------- */
  (function () {
    const ya = Y - 5, yb = Y + 5;
    const s1 = [pc(`M0 ${ya} L300 ${ya}`, 10, "a"), pc(`M400 ${yb} L100 ${yb}`, 10, "b")];
    const wa = helix(200, 272, Y, 17, 4);
    const s2 = [pc(`M300 ${ya} C350 ${ya} 350 ${Y - 46} 292 ${Y - 56} C262 ${Y - 61} 238 ${Y - 61} 210 ${Y - 56} C164 ${Y - 47} 166 ${Y - 17} 200 ${Y - 17}`, 12, "a"), ...wa.pieces,
      pc(`M${r1(wa.end[0])} ${Y - 17} C284 ${Y - 17} 290 ${Y - 26} 298 ${Y - 38}`, 22, "a")];
    const wb = helix(200, 128, Y, 17, 4, { t0: PI, c: "b" });
    const s3 = [pc(`M100 ${yb} C50 ${yb} 50 ${Y + 46} 108 ${Y + 56} C138 ${Y + 61} 162 ${Y + 61} 190 ${Y + 56} C236 ${Y + 47} 234 ${Y + 17} 200 ${Y + 17}`, 12, "b"), ...wb.pieces,
      pc(`M${r1(wb.end[0])} ${Y + 17} C116 ${Y + 17} 110 ${Y + 26} 102 ${Y + 38}`, 22, "b")];
    const uniA = (g, long = true) => [...coil(200 + g, 246 + g, Y, 5, "a", 9).pieces, pc(`M${246 + g} ${Y - 9} L${(long ? 258 : 250) + g} ${Y - (long ? 22 : 14)}`, 22, "a")];
    const uniB = (g, long = true) => [...coil(200 - g, 154 - g, Y, 5, "b", 9, { t0: PI, k: -.18 }).pieces, pc(`M${154 - g} ${Y + 9} L${(long ? 142 : 150) - g} ${Y + (long ? 22 : 14)}`, 22, "b")];
    const lines = g => [pc(`M0 ${ya} L${246 + g} ${ya}`, 10, "a"), pc(`M400 ${yb} L${154 - g} ${yb}`, 10, "b")];
    A("doubleuni", 12, 134, [
      { show: [], add: s1 },
      { show: s1, add: s2 },
      { show: [pc(`M0 ${ya} L246 ${ya}`, 10, "a"), pc(`M100 ${yb} L400 ${yb}`, 10, "b"), ...uniA(0)], add: s3 },
      { show: [...lines(20), ...uniA(20), ...uniB(20)], add: [], drop: true },
      { show: [...lines(20), ...uniA(20), ...uniB(20)], add: [x(`M84 ${Y + 40} L14 ${Y + 40}`), x(`M300 ${Y + 40} L370 ${Y + 40}`)] },
      { show: [...lines(1), ...uniA(1, false), ...uniB(1, false)], add: [] }
    ]);
  })();

  /* ---------- Nagelknoten ---------- */
  (function () {
    const fl = pc(`M0 ${Y} L290 ${Y}`, 10, "f"), tube = pc(`M104 ${Y - 11} L316 ${Y - 11}`, 8, "t"), lead = pc(`M400 ${Y + 9} L120 ${Y + 9}`, 11, "a");
    const tag0 = pc(`M120 ${Y + 9} L84 ${Y + 9}`, 11, "a");
    const bend = pc(`M120 ${Y + 9} C92 ${Y + 9} 92 ${Y + 22} 116 ${Y + 22} L148 ${Y + 22}`, 21, "a");
    const w = helix(148, 248, Y, 22, 5, { t0: PI });
    const first = w.pieces.slice(0, 4), rest = w.pieces.slice(4);
    const thru = [pc(`M${r1(w.end[0])} ${Y + 22} C276 ${Y + 22} 334 ${Y + 14} 326 ${Y - 11}`, 22, "a"), pc(`M326 ${Y - 11} L316 ${Y - 11}`, 22, "a"), { ...pc(`M316 ${Y - 11} L104 ${Y - 11}`, 6, "a"), inside: true }, pc(`M104 ${Y - 11} L70 ${Y - 30}`, 22, "a")];
    const noTube = [fl, lead, bend, ...w.pieces, pc(`M${r1(w.end[0])} ${Y + 22} C276 ${Y + 22} 300 ${Y + 10} 296 ${Y - 8}`, 22, "a"), pc(`M296 ${Y - 8} L110 ${Y - 8}`, 6, "a"), pc(`M110 ${Y - 8} L76 ${Y - 28}`, 22, "a")];
    const body = [pc(`M0 ${Y} L234 ${Y}`, 10, "f"), pc(`M400 ${Y + 2} L170 ${Y + 2}`, 11, "a"), ...coil(160, 220, Y, 6, "a", 9).pieces];
    A("nail", 28, 104, [
      { show: [], add: [fl, tube, lead, tag0] },
      { show: [fl, tube, lead, tag0], add: [x(`M160 ${Y + 46} L160 ${Y + 24}`)] },
      { show: [fl, tube, lead], add: [bend, ...first] },
      { show: [fl, tube, lead, bend, ...first], add: rest },
      { show: [fl, tube, lead, bend, ...w.pieces], add: thru },
      { show: noTube, add: [x(`M240 ${Y - 44} L340 ${Y - 44}`)] },
      { show: [...body, pc(`M160 ${Y - 8} L134 ${Y - 26}`, 22, "a")], add: [x(`M110 ${Y + 36} L40 ${Y + 36}`), x(`M290 ${Y + 36} L360 ${Y + 36}`)], drop: true },
      { show: [...body, pc(`M160 ${Y - 8} L155 ${Y - 12}`, 22, "a")], add: [] }
    ]);
  })();

  /* ---------- Albright (dicke Schnur gelbgrün, dünne blau) ----------
     Die Fliegenschnur ist steif: Ihre Schlaufe liegt nach den Windungen offen und rund, nicht flach zusammengedrückt */
  (function () {
    const loopF = pc(`M0 ${Y - 7} L250 ${Y - 7} C266 ${Y - 7} 276 ${Y - 16} 296 ${Y - 16} C320 ${Y - 16} 322 ${Y + 16} 296 ${Y + 16} C276 ${Y + 16} 266 ${Y + 7} 250 ${Y + 7} L170 ${Y + 7}`, 10, "f");
    const s2 = [pc(`M400 ${Y} L322 ${Y}`, 12, "a"), pc(`M322 ${Y} L306 ${Y}`, 4, "a"), pc(`M306 ${Y} L130 ${Y}`, 12, "a")];
    const w = helix(150, 262, Y, 17, 7, { t0: 0, k: .4 });
    const s3 = [pc(`M130 ${Y} C112 ${Y} 114 ${Y - 17} 150 ${Y - 17}`, 20, "a"), ...w.pieces];
    const s4 = [pc(`M${r1(w.end[0])} ${Y - 17} C276 ${Y - 17} 282 ${Y - 8} 285 ${Y + 1}`, 20, "a"), pc(`M285 ${Y + 1} L290 ${Y + 19}`, 4, "a"), pc(`M290 ${Y + 19} L314 ${Y + 34}`, 14, "a")];
    const body = [pc(`M0 ${Y - 5.5} L236 ${Y - 5.5} C252 ${Y - 5.5} 252 ${Y + 5.5} 236 ${Y + 5.5} L172 ${Y + 5.5}`, 10, "f"), pc(`M400 ${Y} L246 ${Y}`, 12, "a"), ...coil(172, 236, Y, 8, "a", 11).pieces];
    A("albright", 38, 88, [
      { show: [], add: [loopF] },
      { show: [loopF], add: s2 },
      { show: [loopF, ...s2], add: s3 },
      { show: [loopF, ...s2, ...s3], add: s4 },
      { show: [...body, pc(`M172 ${Y + 5.5} L150 ${Y + 15}`, 22, "f"), pc(`M236 ${Y - 11} L254 ${Y - 27}`, 22, "a")], add: [x(`M120 ${Y + 36} L50 ${Y + 36}`), x(`M300 ${Y + 36} L370 ${Y + 36}`)] },
      { show: [...body, pc(`M172 ${Y + 5.5} L166 ${Y + 8.5}`, 22, "f"), pc(`M236 ${Y - 11} L241 ${Y - 16}`, 22, "a")], add: [] }
    ]);
  })();

  /* ---------- Sighter-Knoten / Stoppknoten: Uni-Knoten aus einem eigenen Schnurstück (orange) um die Hauptschnur ---------- */
  (function () {
    const main = pc(`M0 ${Y} L400 ${Y}`, 10, "a");
    const s1 = [pc(`M130 ${Y + 10} L296 ${Y + 10}`, 11, "b")];
    const s2 = [pc(`M296 ${Y + 10} C346 ${Y + 10} 346 ${Y - 42} 282 ${Y - 51} C250 ${Y - 56} 222 ${Y - 56} 192 ${Y - 51} C142 ${Y - 42} 144 ${Y - 13} 176 ${Y - 13}`, 12, "b")];
    const w = helix(176, 256, Y + 4, 17, 4, { c: "b" });
    const s3 = [...w.pieces, pc(`M${r1(w.end[0])} ${Y - 13} C268 ${Y - 13} 274 ${Y - 22} 282 ${Y - 34}`, 22, "b")];
    const body = [main, ...coil(180, 222, Y, 4, "b", 7.5).pieces];
    A("stopper", 16, 110, prog([main], [s1, s2, s3,
      { view: [...body, pc(`M180 ${Y + 7} L140 ${Y + 22}`, 22, "b"), pc(`M222 ${Y - 7} L262 ${Y - 22}`, 22, "b")], add: [x(`M130 ${Y + 40} L80 ${Y + 40}`), x(`M270 ${Y + 40} L320 ${Y + 40}`)], drop: true },
      { view: [...body, pc(`M180 ${Y + 7} L172 ${Y + 10}`, 22, "b"), pc(`M222 ${Y - 7} L230 ${Y - 10}`, 22, "b")] }]));
  })();
})();

/* ---------- KNOTKIT: Schnur zeichnen und bewegen ----------
   Stücke einer Farbe, die aneinander anschließen, werden zu einem Strang verbunden und geglättet: keine Knicke an den Stößen,
   Ecken werden zu Bögen, wie bei einer echten Schnur. Jede Schnur hat einen weichen Schatten (so sieht man, was oben liegt),
   Rand, Schattenseite, Fläche und Glanzlicht; freie Enden sind rund.
   Bewegt wird mit der Zeitleiste der Wurf-Animationen: neue Stücke wachsen mit der Spitze voran (die Schnur wird eingefädelt),
   sanft angefahren und abgebremst (CASTKIT.at); ein neues Bild (festziehen) blendet über. */
const KNOTKIT = (function () {
  const DS = 1.5, PASSES = 6, NS = "http://www.w3.org/2000/svg", RED = "#D7332A";
  /* Aussehen: w Breite, e Rand, s Schattenseite, f Fläche, g Glanz */
  const LOOK = {
    a: {w: 6, e: "#2B4682", s: "#A9C0E1", f: "#DDE9F8", g: "#FFFFFF"},
    b: {w: 6, e: "#7A4710", s: "#D88B2B", f: "#F5BA5C", g: "#FFEACB"},
    f: {w: 9, e: "#4F6114", s: "#9AB12B", f: "#CDE05C", g: "#F4FACB"},
    d: {w: 10, e: "#2B4682", s: "#A9C0E1", f: "#DDE9F8", g: "#FFFFFF"},
    h: {w: 4.6, e: "#30373B", s: "#7C868C", f: "#BCC4C9", g: "#F3F6F8"},
    t: {w: 8, e: "#30373B", s: "#5D666B", f: "#8D969B", g: "#CED4D8"}
  };
  /* Zeitleiste in Sekunden bei Tempo „Normal“: V Schnur pro Sekunde (Bildpunkte), RAMP Anfahren und Bremsen */
  const V = 520, RAMP = 0.22, FADE = 0.45, ARROW = 0.3, HOLD = 0.9, LAST = 1.8, DROP = 0.35;
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;

  /* ---------- Pfade in Punkte ---------- */
  function arc(p0, rx, ry, phi, fa, fs, p1, out) {
    const c = Math.cos(phi * Math.PI / 180), s = Math.sin(phi * Math.PI / 180), dx = (p0[0] - p1[0]) / 2, dy = (p0[1] - p1[1]) / 2;
    const x1 = c * dx + s * dy, y1 = -s * dx + c * dy;
    rx = Math.abs(rx); ry = Math.abs(ry);
    const lam = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
    const den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
    let co = den ? Math.sqrt(Math.max(0, (rx * rx * ry * ry - den) / den)) : 0; if (fa === fs) co = -co;
    const cx1 = co * rx * y1 / ry, cy1 = -co * ry * x1 / rx, cx = c * cx1 - s * cy1 + (p0[0] + p1[0]) / 2, cy = s * cx1 + c * cy1 + (p0[1] + p1[1]) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
    let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
    if (!fs && dt > 0) dt -= 2 * Math.PI; else if (fs && dt < 0) dt += 2 * Math.PI;
    const n = Math.max(8, Math.ceil(Math.abs(dt) * Math.max(rx, ry) / DS));
    for (let k = 1; k <= n; k++) { const th = t1 + dt * k / n, x = rx * Math.cos(th), y = ry * Math.sin(th); out.push([c * x - s * y + cx, s * x + c * y + cy]); }
  }
  /* gleichmäßig im Abstand von etwa DS; die Enden bleiben genau */
  function even(raw) {
    const L = [0]; for (let k = 1; k < raw.length; k++) L.push(L[k - 1] + dist(raw[k - 1], raw[k]));
    const tot = L[L.length - 1], n = Math.max(1, Math.round(tot / DS)), out = [raw[0]];
    let q = 1;
    for (let j = 1; j < n; j++) {
      const want = tot * j / n; while (q < raw.length - 1 && L[q] < want) q++;
      const seg = L[q] - L[q - 1]; out.push(seg ? lerp(raw[q - 1], raw[q], (want - L[q - 1]) / seg) : raw[q]);
    }
    out.push(raw[raw.length - 1]); out.len = tot;
    return out;
  }
  function sample(d) {
    const tk = d.match(/[MLCA]|-?\d*\.?\d+/g), raw = [];
    let i = 0, cmd = "", cur = [0, 0];
    const nb = () => +tk[i++];
    while (i < tk.length) {
      if (/[MLCA]/.test(tk[i])) cmd = tk[i++];
      if (cmd === "M") { cur = [nb(), nb()]; raw.push(cur); cmd = "L"; }
      else if (cmd === "L") { const p = [nb(), nb()], n = Math.max(1, Math.ceil(dist(cur, p) / DS)); for (let k = 1; k <= n; k++) raw.push(lerp(cur, p, k / n)); cur = p; }
      else if (cmd === "C") {
        const a = [nb(), nb()], b = [nb(), nb()], p = [nb(), nb()], n = Math.max(8, Math.ceil((dist(cur, a) + dist(a, b) + dist(b, p)) / DS));
        for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; raw.push([A * cur[0] + B * a[0] + C * b[0] + D * p[0], A * cur[1] + B * a[1] + C * b[1] + D * p[1]]); }
        cur = p;
      } else if (cmd === "A") { const rx = nb(), ry = nb(), ph = nb(), fa = nb(), fs = nb(), p = [nb(), nb()]; arc(cur, rx, ry, ph, fa, fs, p, raw); cur = p; }
      else i++;
    }
    return even(raw);
  }
  const RAW = new WeakMap();
  const raw = p => { let r = RAW.get(p); if (!r) RAW.set(p, r = sample(p.d)); return r; };
  const len = p => raw(p).len;

  /* ---------- Ein Schritt: Stücke, Stränge, Glättung ---------- */
  const key = (c, p) => c + Math.round(p[0] * 2) + "," + Math.round(p[1] * 2);
  function smooth(P, cyc) {
    const n = P.length; if (n < 3) return P;
    let A = P;
    for (let r = 0; r < PASSES; r++) {
      const B = A.slice();
      for (let i = 0; i < n; i++) {
        if (!cyc && (i === 0 || i === n - 1)) continue;
        const a = A[(i - 1 + n) % n], b = A[i], c = A[(i + 1) % n];
        B[i] = [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4];
      }
      A = B;
    }
    return A;
  }
  const MODEL = {};
  function model(id, k) {
    const all = MODEL[id] || (MODEL[id] = []);
    if (all[k]) return all[k];
    const st = KNOT_ART[id].steps[k];
    const items = st.show.map(p => ({p, j: -1})).concat(st.add.map((p, j) => ({p, j})));
    items.forEach((it, i) => { it.i = i; });
    const rope = items.filter(it => it.p.c !== "x"), stiff = it => it.p.c === "h" || it.p.c === "t";
    rope.forEach(it => { const r = raw(it.p); it.sm = r; it.k0 = key(it.p.c, r[0]); it.k1 = key(it.p.c, r[r.length - 1]); });
    const at = new Map();
    rope.forEach(it => [it.k0, it.k1].forEach((kk, e) => { if (!at.has(kk)) at.set(kk, []); at.get(kk).push([it, e]); }));
    /* Nachbar am Ende e (0 Anfang, 1 Ende): nur wenn genau zwei Enden zusammentreffen */
    const nb = (x, e) => { const L = at.get(e ? x.k1 : x.k0); if (!L || L.length !== 2) return null; const o = L[0][0] === x && L[0][1] === e ? L[1] : L[0]; return stiff(o[0]) || stiff(x) ? null : o; };
    rope.forEach(it => { const a = nb(it, 0), b = nb(it, 1); it.n0 = a && a[0]; it.n1 = b && b[0]; });
    const done = new Set(), chains = [];
    rope.forEach(it => {
      if (done.has(it) || stiff(it)) return;
      /* rückwärts zum Anfang des Strangs; [Stück, umgedreht] */
      let head = [it, false], cyc = false;
      for (let g = 0; g < 400; g++) {
        const o = nb(head[0], head[1] ? 1 : 0); if (!o) break;
        if (o[0] === it) { cyc = true; break; }
        head = [o[0], o[1] === 0];
      }
      const ch = [head], seen = new Set([head[0]]);
      for (let g = 0; g < 400; g++) {
        const [x, rv] = ch[ch.length - 1], o = nb(x, rv ? 0 : 1); if (!o) break;
        if (seen.has(o[0])) { if (o[0] === ch[0][0]) cyc = true; break; }
        ch.push([o[0], o[1] === 1]); seen.add(o[0]);
      }
      const P = [], seg = [];
      ch.forEach(([x, rv]) => { const q = rv ? x.sm.slice().reverse() : x.sm, a = P.length ? P.length - 1 : 0; P.push(...(P.length ? q.slice(1) : q)); seg.push([x, rv, a, P.length - 1]); done.add(x); });
      const ring = cyc && P.length > 3 && dist(P[0], P[P.length - 1]) < 1, Q = smooth(ring ? P.slice(0, -1) : P, ring), m = Q.length;
      const get = i => ring ? Q[((i % m) + m) % m] : Q[i];
      seg.forEach(([x, rv, a, b]) => {
        const q = []; for (let i = a; i <= b; i++) q.push(get(i));
        /* je zwei Punkte über die Enden hinaus (für Überlappungen am Stoß) */
        const at2 = i => ring || (i >= 0 && i < P.length) ? get(i) : null, pre = [at2(a - 1), at2(a - 2)], post = [at2(b + 1), at2(b + 2)];
        x.sm = rv ? q.reverse() : q; x.e0 = rv ? post : pre; x.e1 = rv ? pre : post;
      });
      chains.push({c: it.p.c, ring, seg, pts: ring ? Q.concat([Q[0]]) : Q});
    });
    return (all[k] = {items, rope, st, chains});
  }

  /* ---------- Zeitleiste ---------- */
  const TLS = {};
  function timeline(id) {
    if (TLS[id]) return TLS[id];
    const steps = KNOT_ART[id].steps, at = window.CASTKIT && CASTKIT.at;
    let t = 0;
    const tl = steps.map((st, k) => {
      const prev = k ? steps[k - 1] : null, seen = prev && new Set(prev.show.concat(prev.add));
      const fade = prev && !st.show.every(p => seen.has(p)) ? FADE : 0, t0 = t, runs = [];
      t += fade;
      let run = null;
      st.add.forEach((p, j) => {
        if (p.c === "x") { run = null; runs.push({x: j}); return; }
        /* co: zweiter Strang einer doppelt gelegten Schnur, wächst gleichzeitig mit dem Stück davor */
        if (p.co && run && run.js.length) { run.co.push([j, run.js[run.js.length - 1]]); return; }
        if (!run) runs.push(run = {js: [], cum: [0], co: []});
        run.js.push(j); run.cum.push(run.cum[run.cum.length - 1] + Math.max(1, len(p)));
      });
      runs.forEach(r => {
        if (r.x != null) { r.a = t; r.b = t += ARROW; return; }
        const L = r.cum[r.cum.length - 1], T = L / V + RAMP, a = t, b = t += T;
        if (T > 2 * RAMP + 0.05) { const vm = L / (T - RAMP); r.K = [[a, 0], [a + RAMP, vm * RAMP / 2], [b - RAMP, L - vm * RAMP / 2], [b, L]]; }
        else r.K = [[a, 0], [b, L]];
        r.s = tt => at ? at(r.K, tt, 1) : L * clamp((tt - a) / (b - a));
      });
      /* Zuziehen in der räumlichen Ansicht braucht Zeit */
      const q = typeof KNOT_INFO !== "undefined" && KNOT_INFO[id] && KNOT_INFO[id].pull && KNOT_INFO[id].pull[k], pull = q && q[1] > q[0] ? [t0 + 0.35, t0 + 0.35 + 1 + 1.8 * (q[1] - q[0])] : null;
      if (pull) t = Math.max(t, pull[1]);
      const tg = t;
      t += (k === steps.length - 1 ? LAST : HOLD) + (st.drop ? DROP : 0);
      return {t0, fade, runs, tg, t1: t, pull, drop: !!st.drop};
    });
    return (TLS[id] = {steps: tl, dur: t});
  }

  /* ---------- Zeichnen ---------- */
  let uid = 0;
  const poly = q => q.length ? "M" + q.map(p => f1(p[0]) + " " + f1(p[1])).join("L") : "";
  const dot = p => `M${f1(p[0])} ${f1(p[1])}l0 0`;
  /* Licht von links oben: Fläche und Glanz quer zur Schnur verschieben (nicht längs, sonst passen die Stöße nicht) */
  const shift = (Q, ax, ay) => Q.map((p, i) => {
    const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, d = ax * tx + ay * ty;
    return [p[0] + ax - d * tx, p[1] + ay - d * ty];
  });
  function ropeSvg(it) {
    const S = LOOK[it.p.c], w = S.w, wo = w + 3.2, tr = (x, y) => ` transform="translate(${f1(x)} ${f1(y)})"`;
    const pth = (l, col, sw, cap) => `<path data-l="${l}" fill="none" stroke="${col}" stroke-width="${f1(sw)}" stroke-linejoin="round"${cap ? ' stroke-linecap="round"' : ""}/>`;
    return `<g data-i="${it.i}" style="display:none"><g opacity=".16"${tr(1.1, 1.9)}>${pth("sh", "#14201A", wo + 2)}${pth("shc", "#14201A", wo + 2, 1)}</g>` +
      pth("e", S.e, wo) + pth("ec", S.e, wo, 1) + pth("s", S.s, w) + pth("sc", S.s, w, 1) +
      pth("f", S.f, w * .7) + pth("fc", S.f, w * .7, 1) + pth("g", S.g, w * .26) +
      (it.p.c === "d" ? `<path data-l="m" fill="none" stroke="${S.e}" stroke-opacity=".75" stroke-width="1.2"/>` : "") + `</g>`;
  }
  function build(svg, id, k, mk) {
    const m = model(id, k), st = m.st, art = KNOT_ART[id];
    const order = m.items.slice().sort((a, b) => a.p.z - b.p.z || a.i - b.i);
    const lastAdd = st.add.length ? m.items[m.items.length - 1] : null, head = lastAdd && lastAdd.p.c !== "x" && !lastAdd.p.na ? lastAdd : null;
    const g = document.createElementNS(NS, "g"); g.setAttribute("class", "kl");
    g.innerHTML = order.map(it => it.p.c === "x"
      ? `<g data-i="${it.i}" style="opacity:0"><path d="${it.p.d}" fill="none" stroke="${RED}" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round" marker-end="url(#${mk})"/></g>`
      : ropeSvg(it)).join("") +
      (head ? `<path data-ah fill="none" stroke="none" marker-end="url(#${mk})" d="${poly(head.sm.slice(-3))}" style="display:none"/>` : "") +
      (st.drop ? `<g data-drop style="opacity:0"><path d="M12 0 C12 0 0 14 0 21 a12 12 0 0 0 24 0 C24 14 12 0 12 0z" fill="#9CC7D6"/></g>` : "");
    const ref = {};
    [...g.children].forEach(el => { if (el.dataset.i != null) { const r = ref[el.dataset.i] = {el, key: ""}; el.querySelectorAll("[data-l]").forEach(x => { r[x.dataset.l] = x; }); } });
    return {g, m, ref, head, ah: g.querySelector("[data-ah]"), drop: g.querySelector("[data-drop]"), y0: art.y0};
  }
  /* Ein Stück mit Anteil p (0 bis 1) zeichnen; cnt zählt sichtbare Enden je Stelle (Stoß = zwei) */
  function put(r, it, p, cnt) {
    if (p <= 0) { r.el.style.display = "none"; return; }
    r.el.style.display = "";
    let q = it.sm;
    if (p < 1) { const x = p * (q.length - 1), i = Math.floor(x), fr = x - i; q = q.slice(0, i + 1); if (fr > 0.02) q.push(lerp(it.sm[i], it.sm[i + 1], fr)); }
    const j0 = cnt.get(it.k0) >= 2, j1 = p >= 1 && cnt.get(it.k1) >= 2, w = LOOK[it.p.c].w;
    /* Stoß: Das Stück, das zuerst gezeichnet wird, läuft mit allen Schichten ein Stück unter das Nachbarstück; dessen gerade
       Schnittkanten liegen dann auf gleichen Farben, und es bleibt kein heller Haarstrich */
    const under = n => n && (it.p.z < n.p.z || (it.p.z === n.p.z && it.i < n.i));
    const E0 = j0 && it.e0 && it.e0[0] && under(it.n0) ? it.e0.filter(Boolean) : [], E1 = j1 && it.e1 && it.e1[0] && under(it.n1) ? it.e1.filter(Boolean) : [];
    const Q = E0.slice(0, 1).concat(q, E1.slice(0, 1));
    const F = shift(Q, -w * .1, -w * .12), G = shift(Q, -w * .2, -w * .24), d = poly(Q), last = Q.length - 1;
    const caps = A => (j0 ? "" : dot(A[0])) + (j1 ? "" : dot(A[last]));
    /* Schatten: an einem Stoß mit einem früher gezeichneten Stück zwei Punkte kürzer (sonst fällt seine Kante als Strich auf das
       Nachbarstück); das früher gezeichnete läuft dafür zwei Punkte weiter, so bleibt der Schatten ohne Lücke */
    const c0 = j0 && !E0.length ? 2 : 0, c1 = j1 && !E1.length ? 2 : 0;
    const H = E0.slice().reverse().concat(q.length > c0 + c1 + 1 ? q.slice(c0, q.length - c1) : [], E1);
    r.sh.setAttribute("d", poly(H)); r.shc.setAttribute("d", H.length ? (j0 ? "" : dot(H[0])) + (j1 ? "" : dot(H[H.length - 1])) : "");
    r.e.setAttribute("d", d); r.ec.setAttribute("d", caps(Q)); r.s.setAttribute("d", d); r.sc.setAttribute("d", caps(Q));
    r.f.setAttribute("d", poly(F)); r.fc.setAttribute("d", caps(F)); r.g.setAttribute("d", poly(G));
    if (r.m) r.m.setAttribute("d", d);
  }
  /* Lage L zur Zeit t (Infinity = fertig) */
  function paint(L, S, t) {
    const add = L.m.st.add, pr = add.map(() => 0);
    S.runs.forEach(r => {
      if (r.x != null) { pr[r.x] = t === Infinity ? 1 : clamp((t - r.a) / (r.b - r.a)); return; }
      const s = t === Infinity ? Infinity : r.s(t);
      r.js.forEach((j, i) => { pr[j] = clamp((s - r.cum[i]) / (r.cum[i + 1] - r.cum[i])); });
      r.co.forEach(([j, i]) => { pr[j] = pr[i]; });
    });
    const P = it => it.j < 0 ? 1 : pr[it.j], cnt = new Map(), inc = kk => cnt.set(kk, (cnt.get(kk) || 0) + 1);
    L.m.rope.forEach(it => { const p = P(it); if (p > 0) { inc(it.k0); if (p >= 1) inc(it.k1); } });
    L.m.items.forEach(it => {
      const r = L.ref[it.i], p = P(it);
      if (it.p.c === "x") { const o = String(Math.round(p * 100) / 100); if (r.key !== o) { r.key = o; r.el.style.opacity = o; } return; }
      const kk = p <= 0 ? "0" : (p >= 1 ? "1" : p.toFixed(4)) + "|" + cnt.get(it.k0) + "|" + (p >= 1 ? cnt.get(it.k1) : 0);
      if (r.key !== kk) { r.key = kk; put(r, it, p, cnt); }
    });
    if (L.ah) L.ah.style.display = P(L.head) >= 1 ? "" : "none";
    if (L.drop) { const u = t === Infinity ? 1 : clamp((t - S.tg) / DROP); L.drop.style.opacity = u; L.drop.setAttribute("transform", `translate(362 ${f1(L.y0 + 8 - (1 - u) * 12)})`); }
  }
  const defs = mk => `<defs><marker id="${mk}" viewBox="0 0 10 10" refX="2" refY="5" markerUnits="userSpaceOnUse" markerWidth="15" markerHeight="15" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${RED}"/></marker></defs>`;
  /* Bewegte Ansicht in einem <svg>: frame(t) zeichnet die Zeit t und gibt den Schritt zurück */
  function view(svg, id) {
    const art = KNOT_ART[id], TL = timeline(id), mk = "ka" + (++uid), lay = new Map();
    svg.setAttribute("viewBox", `0 ${art.y0} 400 ${art.h}`);
    svg.innerHTML = defs(mk);
    const cx = 200, cy = art.y0 + art.h / 2, zoom = (L, s, o) => { L.g.setAttribute("transform", s === 1 ? "" : `translate(${cx} ${f1(cy)}) scale(${s.toFixed(4)}) translate(${-cx} ${f1(-cy)})`); L.g.style.opacity = o; };
    return {TL, frame(t) {
      const S = TL.steps; let k = S.findIndex(s => t < s.t1); if (k < 0) k = S.length - 1;
      const u = S[k].fade ? clamp((t - S[k].t0) / S[k].fade) : 1, need = u < 1 ? [k - 1, k] : [k];
      lay.forEach((L, kk) => { if (!need.includes(kk)) { L.g.remove(); lay.delete(kk); } });
      need.forEach(kk => { if (!lay.has(kk)) { lay.set(kk, build(svg, id, kk, mk)); } svg.appendChild(lay.get(kk).g); });
      if (u < 1) { const P = lay.get(k - 1); paint(P, S[k - 1], Infinity); zoom(P, 1 - 0.035 * u, 1 - u); }
      const L = lay.get(k); paint(L, S[k], t); zoom(L, u < 1 ? 1.035 - 0.035 * u : 1, u);
      return k;
    }};
  }
  /* Standbild von Schritt k (fertig gezeichnet); plain = ohne Pfeile und Tropfen, jedes Stück als eigenes Kind des <svg> */
  function still(svg, id, k, plain) {
    const art = KNOT_ART[id], mk = "ka" + (++uid), L = build(svg, id, k, mk);
    svg.setAttribute("viewBox", `0 ${art.y0} 400 ${art.h}`);
    svg.innerHTML = plain ? "" : defs(mk);
    svg.appendChild(L.g); paint(L, timeline(id).steps[k], Infinity);
    if (plain) { $$("[data-ah], [data-drop]", L.g).forEach(el => el.remove()); L.m.items.forEach(it => { if (it.p.c === "x") L.ref[it.i].el.remove(); }); }
    [...L.g.children].forEach(el => svg.insertBefore(el, L.g)); L.g.remove();
  }
  return {timeline, view, still, model, raw, LOOK};
})();
