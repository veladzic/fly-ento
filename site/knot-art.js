"use strict";
/* Eigene, schematische Knoten-Zeichnungen (SVG), ein Bild pro Textschritt, im Stil klassischer Knoten-Anleitungen:
   Schnur als Schlauch mit dunklem Rand (so sieht man, was oben und was unten liegt), Windungen als Schlaufen,
   Haken mit Bogen und Spitze, rote Pfeile für die Richtung. Neue Stücke werden animiert eingezeichnet.
   Stück: {d, z, c}  d = SVG-Pfad, z = Ebene (höher liegt oben)
   c: "a" Vorfach / Schnur, "b" zweite Schnur, "f" Fliegenschnur, "d" doppelt gelegte Schnur, "h" Haken, "t" Röhrchen, "x" roter Hinweispfeil
   Schritt: {show: [Stücke], add: [Stücke, animiert], drop: true = anfeuchten} */
const KNOT_ART = {};
const KNOT_STYLE = {
  a: { w: 6, fill: "#D4E3F7", line: "#26407E" },
  b: { w: 6, fill: "#F2AE4B", line: "#7A4710" },
  f: { w: 9, fill: "#C6DC4C", line: "#4F6114" },
  d: { w: 10, fill: "#D4E3F7", line: "#26407E" },
  h: { w: 4.6, fill: "#AEB6BB", line: "#3B4247" },
  t: { w: 8, fill: "#7D868B", line: "#30373B" }
};
(function () {
  const Y = 80, PI = Math.PI;
  const pc = (d, z = 10, c = "a") => ({ d, z, c });
  const r1 = n => Math.round(n * 10) / 10;
  const P = pts => "M" + pts.map(p => r1(p[0]) + " " + r1(p[1])).join(" L");
  const x = (d, z = 40) => pc(d, z, "x");

  /* Haken waagrecht: Öhr bei (e, y), Schenkel nach links (dir = 1) oder nach rechts (dir = -1), Bogen unten, Spitze nach oben.
     Was durchs Öhr läuft, liegt zwischen hinterer (z 1) und vorderer Hälfte (z 30). */
  function hook(e, y = Y, dir = 1) {
    const X = v => r1(e - dir * v);
    return [
      pc(`M${X(6)} ${y} L${X(58)} ${y} C${X(90)} ${y} ${X(92)} ${y + 42} ${X(60)} ${y + 44} C${X(43)} ${y + 45} ${X(37)} ${y + 33} ${X(36)} ${y + 17}`, 0, "h"),
      pc(`M${X(36.4)} ${y + 27} L${X(42)} ${y + 21}`, 0, "h"),
      pc(`M${e} ${y - 9} A5.5 9 0 0 ${dir > 0 ? 0 : 1} ${e} ${y + 9}`, 1, "h"),
      pc(`M${e} ${y - 9} A5.5 9 0 0 ${dir > 0 ? 1 : 0} ${e} ${y + 9}`, 30, "h")
    ];
  }
  /* Haken hängend: Öhr oben bei (e, y), Schenkel nach unten, Spitze links oben */
  function hookV(e, y) {
    return [
      pc(`M${e} ${y + 11} L${e} ${y + 70} C${e} ${y + 102} ${e - 42} ${y + 104} ${e - 43} ${y + 72} L${e - 43} ${y + 58}`, 0, "h"),
      pc(`M${e - 43} ${y + 68} L${e - 36} ${y + 61}`, 0, "h"),
      pc(`M${e} ${y - 11} A6.5 11 0 0 0 ${e} ${y + 11}`, 1, "h"),
      pc(`M${e} ${y - 11} A6.5 11 0 0 1 ${e} ${y + 11}`, 30, "h")
    ];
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
      pieces.push(pc(P(pts), Math.sin((a + b) / 2) > 0 ? zf : zb, c));
      a = b;
    }
    return { pieces, start: pt(t0), end: pt(t0 + T) };
  }
  /* fester Knoten: enge Windungen */
  const coil = (xs, xe, yc, n, c = "a", r = 6.5, o = {}) => helix(xs, xe, yc, r, n, { k: .18, c, zf: 20, zb: 2, ...o });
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
  const A = (id, y0, h, steps) => { KNOT_ART[id] = { y0, h, steps }; };

  /* ---------- Verbesserter Clinchknoten ---------- */
  (function () {
    const e = 112, H = hook(e), base = [...H, pc(`M400 ${Y} L${e + 14} ${Y}`)];
    const s1 = [pc(`M${e + 14} ${Y} L${e - 10} ${Y} C${e - 30} ${Y} ${e - 30} ${Y - 17} ${e - 10} ${Y - 17} L${e + 36} ${Y - 17}`, 12)];
    const w = helix(e + 36, e + 156, Y, 17, 5);
    const s3 = [pc(`M${r1(w.end[0])} ${Y - 17} C${e + 184} ${Y - 17} ${e + 190} ${Y - 60} ${e + 152} ${Y - 60} L${e + 34} ${Y - 60} C${e + 22} ${Y - 60} ${e + 21} ${Y - 46} ${e + 21} ${Y - 30}`, 24),
      pc(`M${e + 21} ${Y - 30} L${e + 21} ${Y - 6}`, 24), pc(`M${e + 21} ${Y - 6} L${e + 21} ${Y + 28}`, 3)];
    const s4 = [pc(`M${e + 21} ${Y + 28} C${e + 23} ${Y + 52} ${e + 96} ${Y + 54} ${e + 100} ${Y + 28}`, 22), pc(`M${e + 100} ${Y + 28} L${e + 102} ${Y - 26}`, 26),
      pc(`M${e + 102} ${Y - 26} L${e + 103} ${Y - 46}`, 26), pc(`M${e + 103} ${Y - 46} L${e + 104} ${Y - 80}`, 3)];
    const c = coil(e + 10, e + 52, Y, 5);
    const fin = tag => [...H, pc(`M400 ${Y} L${e} ${Y}`), ...c.pieces, tag];
    A("clinch", -8, 150, prog(base, [s1, w.pieces, s3, s4,
      { view: fin(pc(`M${e + 12} ${Y + 5} C${e + 8} ${Y + 16} ${e + 4} ${Y + 26} ${e - 4} ${Y + 38}`, 25)), add: [x(`M${e + 190} ${Y - 30} L${e + 250} ${Y - 30}`), x(`M${e - 34} ${Y - 30} L${e - 86} ${Y - 30}`)], drop: true },
      { view: fin(pc(`M${e + 12} ${Y + 5} L${e + 9} ${Y + 12}`, 25)) }]));
  })();

  /* ---------- Palomar ---------- */
  (function () {
    const e = 150, y = 70, H = hookV(e, y);
    const ends = [pc(`M300 ${y} C330 ${y} 350 ${y - 8} 400 ${y - 8}`), pc(`M300 ${y} C326 ${y} 342 ${y + 10} 364 ${y + 24}`)];
    const s1 = [pc(`M300 ${y} L${e - 52} ${y}`, 10, "d")];
    const kn = [pc(`M${e - 52} ${y} C${e - 88} ${y} ${e - 88} ${y - 60} ${e - 36} ${y - 62} L${e + 46} ${y - 62} C${e + 78} ${y - 62} ${e + 86} ${y - 42} ${e + 86} ${y - 18}`, 12, "d"),
      pc(`M${e + 86} ${y - 18} L${e + 86} ${y + 20}`, 22, "d"), pc(`M${e + 86} ${y + 20} C${e + 86} ${y + 52} ${e + 48} ${y + 52} ${e + 48} ${y + 20}`, 22, "d"),
      pc(`M${e + 48} ${y + 20} L${e + 48} ${y - 18}`, 4, "d"), pc(`M${e + 48} ${y - 18} L${e + 48} ${y - 46}`, 16, "d"), pc(`M${e + 48} ${y - 46} L${e + 46} ${y - 92}`, 16, "d")];
    const over = [pc(`M${e + 46} ${y - 92} C${e + 42} ${y - 132} ${e - 128} ${y - 120} ${e - 116} ${y + 40} C${e - 108} ${y + 140} ${e + 4} ${y + 146} ${e + 46} ${y + 122}`, 16, "d")];
    /* Schritt 4: Schlaufe ist über die Fliege gezogen und wird bis knapp über das Öhr hochgeschoben */
    const up = [pc(`M${e + 46} ${y - 92} C${e + 44} ${y - 124} ${e - 100} ${y - 116} ${e - 92} ${y - 20} C${e - 88} ${y + 30} ${e - 40} ${y + 40} ${e - 6} ${y + 26}`, 16, "d"),
      pc(`M${e - 6} ${y + 26} L${e + 8} ${y + 20}`, -2, "d"), pc(`M${e + 8} ${y + 20} C${e + 20} ${y + 14} ${e + 26} ${y + 4} ${e + 30} ${y - 6}`, 16, "d")];
    const tight = [pc(`M400 ${y - 8} C350 ${y - 8} 300 ${y} ${e + 34} ${y}`), ...coil(e + 34, e + 8, y, 3, "a", 7).pieces,
      pc(`M${e + 8} ${y + 9} C${e - 14} ${y + 20} ${e - 14} ${y - 22} ${e + 8} ${y - 10}`, 24, "d")];
    A("palomar", -52, 262, [
      { show: H, add: [...ends, ...s1] },
      { show: [...H, ...ends, ...s1], add: kn },
      { show: [...H, ...ends, ...s1, ...kn], add: over },
      { show: [...H, ...ends, ...s1, ...kn], add: [...up, x(`M${e - 112} ${y + 90} L${e - 112} ${y + 10}`)] },
      { show: [...H, ...tight, pc(`M${e + 34} ${y + 7} C${e + 52} ${y + 16} ${e + 62} ${y + 30} ${e + 70} ${y + 44}`, 22)], add: [x(`M${e + 120} ${y - 30} L${e + 180} ${y - 30}`), x(`M${e + 92} ${y + 50} L${e + 112} ${y + 78}`)], drop: true },
      { show: [...H, ...tight, pc(`M${e + 34} ${y + 7} L${e + 39} ${y + 12}`, 22)], add: [] }
    ]);
  })();

  /* ---------- Uni-Knoten (Schlaufe oben doppelt, unten einfach) ---------- */
  (function () {
    const e = 112, H = hook(e), base = [...H, pc(`M400 ${Y} L${e + 14} ${Y}`)];
    const yp = Y + 13, yc = Y + 6.5, r = 18;
    const s1 = [pc(`M${e + 14} ${Y} L${e - 10} ${Y} C${e - 32} ${Y} ${e - 32} ${yp} ${e - 10} ${yp} L${e + 200} ${yp}`, 12)];
    const s2 = [pc(`M${e + 200} ${yp} C${e + 236} ${yp} ${e + 240} ${Y + 70} ${e + 200} ${Y + 70} L${e + 40} ${Y + 70} C${e + 14} ${Y + 70} ${e + 12} ${yc + r} ${e + 36} ${yc + r}`, 12)];
    const w = helix(e + 36, e + 156, yc, r, 5, { t0: PI });
    const s3 = [...w.pieces, pc(`M${r1(w.end[0])} ${yc + r} C${e + 170} ${yc + r} ${e + 176} ${Y + 34} ${e + 186} ${Y + 44}`, 22)];
    const pair = (x2) => [...H, pc(`M400 ${Y} L${e} ${Y}`), pc(`M${e} ${Y} L${e - 10} ${Y} C${e - 26} ${Y} ${e - 26} ${Y + 8} ${e - 10} ${Y + 8} L${x2} ${Y + 8}`, 12)];
    const mid = coil(e + 120, e + 170, Y + 4, 5, "a", 9, { t0: PI, k: -.2 });
    const end = coil(e + 10, e + 60, Y + 4, 5, "a", 9, { t0: PI, k: -.2 });
    A("uni", 40, 122, prog(base, [s1, s2, s3, "drop",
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
    const s3 = [pc(`M${r1(w.end[0])} ${yc - r} C${e + 64} ${yc - r} ${e + 62} ${Y - 46} ${e + 96} ${Y - 46} L${e + 196} ${Y - 46} C${e + 206} ${Y - 46} ${e + 208} ${Y - 36} ${e + 208} ${Y - 22}`, 24),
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
      pc(`M${c + 34} ${Y - 60} C${c + 50} ${Y - 74} ${c + 88} ${Y - 58} ${c + 106} ${Y - 30} C${c + 118} ${Y - 12} ${e - 60} ${Y} ${e - 30} ${Y}`, 16)];
    const s2 = [pc(`M${e - 30} ${Y} L${e + 10} ${Y} C${e + 30} ${Y} ${e + 30} ${Y + 14} ${e + 10} ${Y + 14} L${e - 50} ${Y + 14}`, 12)];
    /* zurück durch den Knoten, auf derselben Seite hinein, auf der das Ende herauskam */
    const s3 = [pc(`M${e - 50} ${Y + 14} C${e - 100} ${Y + 14} ${c + 64} ${Y - 74} ${c + 2} ${Y - 74}`, 18), pc(`M${c + 2} ${Y - 74} L${c + 3} ${Y - 46}`, 18),
      pc(`M${c + 3} ${Y - 46} L${c + 5} ${Y - 8}`, 18), pc(`M${c + 5} ${Y - 8} L${c + 6} ${Y + 22}`, 3), pc(`M${c + 6} ${Y + 22} C${c + 6} ${Y + 34} ${c - 20} ${Y + 15} ${c - 40} ${Y + 15}`, 22)];
    const w = helix(c - 40, c - 112, Y, 15, 4, { t0: PI });
    const s5 = [pc(`M${r1(w.end[0])} ${Y + 15} C${c - 132} ${Y + 15} ${c - 134} ${Y + 46} ${c - 102} ${Y + 46} L${c - 22} ${Y + 46} C${c - 8} ${Y + 46} ${c - 4} ${Y + 34} ${c - 3} ${Y + 22}`, 22),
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
    const s2 = [pc(`M268 194 C300 196 304 120 266 120`, 14), pc(`M266 120 L132 120 C104 120 100 166 132 166`, 22), pc(`M132 166 L256 166`, 4)];
    /* freies Ende zwischen den beiden Schlaufen nach links */
    const s3 = [pc(`M256 166 C274 166 274 143 256 143 L134 143`, 16)];
    const X = 200, fin = tag => [pc(`M${X} 270 L${X} 178`), pc(`M${X - 4} 140 C${X - 32} 100 ${X - 28} 46 ${X} 46 C${X + 28} 46 ${X + 32} 100 ${X + 4} 140 L${X + 2} 178`, 12),
      pc(`M${X - 4} 140 L${X - 2} 178`, 12), pc(`M${X - 13} 172 L${X + 13} 166`, 20), pc(`M${X - 13} 160 L${X + 13} 154`, 20), pc(`M${X - 13} 148 L${X + 13} 142`, 20), tag];
    A("perfection", 30, 250, prog(base, [s1, s2, s3,
      { view: [...base, ...s1, ...s2, ...s3], add: [x(`M200 112 L200 40`)] },
      { view: fin(pc(`M${X + 13} 156 C${X + 26} 156 ${X + 40} 152 ${X + 54} 146`, 21)), drop: true },
      { view: fin(pc(`M${X + 13} 156 L${X + 19} 155`, 21)) }]));
  })();

  /* ---------- Blutknoten ---------- */
  (function () {
    const sA = pc(`M0 ${Y + 4} L188 ${Y + 2} C198 ${Y + 1} 210 ${Y - 10} 222 ${Y - 28}`, 12, "a");
    const sB = pc(`M400 ${Y + 4} L212 ${Y + 2} C202 ${Y + 1} 190 ${Y - 10} 178 ${Y - 28}`, 10, "b");
    const wa = helix(240, 336, Y + 3, 15, 5);
    const s2 = [pc(`M222 ${Y - 28} C228 ${Y - 16} 232 ${Y - 12} 240 ${Y - 12}`, 12), ...wa.pieces];
    const s3 = [pc(`M${r1(wa.end[0])} ${Y - 12} C360 ${Y - 12} 364 ${Y - 54} 326 ${Y - 54} L218 ${Y - 54} C208 ${Y - 54} 205 ${Y - 42} 205 ${Y - 28}`, 22), pc(`M205 ${Y - 28} L205 ${Y + 34}`, 11)];
    const wb = helix(160, 64, Y + 3, 15, 5, { c: "b" });
    const s4 = [pc(`M178 ${Y - 28} C172 ${Y - 16} 168 ${Y - 12} 160 ${Y - 12}`, 10, "b"), ...wb.pieces,
      pc(`M${r1(wb.end[0])} ${Y - 12} C40 ${Y - 12} 36 ${Y + 54} 74 ${Y + 54} L182 ${Y + 54} C192 ${Y + 54} 195 ${Y + 44} 195 ${Y + 30}`, 22, "b"), pc(`M195 ${Y + 30} L195 ${Y - 40}`, 11, "b")];
    const body = [pc(`M0 ${Y} L200 ${Y}`, 10, "a"), pc(`M400 ${Y} L200 ${Y}`, 10, "b"), ...coil(198, 140, Y, 5, "b").pieces, ...coil(202, 260, Y, 5, "a").pieces];
    A("blood", 14, 130, prog([], [[sB, sA], s2, s3, s4,
      { view: [...body, pc(`M200 ${Y + 6} L208 ${Y + 30}`, 22, "a"), pc(`M200 ${Y - 6} L192 ${Y - 30}`, 22, "b")], add: [x(`M110 ${Y + 36} L40 ${Y + 36}`), x(`M290 ${Y + 36} L360 ${Y + 36}`)], drop: true },
      { view: [...body, pc(`M200 ${Y + 6} L202 ${Y + 12}`, 22, "a"), pc(`M200 ${Y - 6} L198 ${Y - 12}`, 22, "b")] }]));
  })();

  /* ---------- Chirurgenknoten (beide Schnüre zusammen, doppelt durch die Schlaufe) ---------- */
  (function () {
    const s1 = [pc(`M0 ${Y - 5} L300 ${Y - 5}`, 10, "a"), pc(`M400 ${Y + 5} L100 ${Y + 5}`, 10, "b")];
    const left = [pc(`M0 ${Y - 5} C70 ${Y - 5} 90 ${Y} 110 ${Y}`, 10, "a"), pc(`M86 ${Y + 9} C96 ${Y + 6} 102 ${Y} 110 ${Y}`, 10, "b")];
    const loop = [pc(`M110 ${Y} L190 ${Y}`, 8, "d"), pc(`M190 ${Y} C236 ${Y} 252 ${Y - 40} 230 ${Y - 66} C208 ${Y - 92} 158 ${Y - 82} 157 ${Y - 46} C156 ${Y - 26} 162 ${Y - 12} 168 ${Y - 4}`, 12, "d"),
      pc(`M168 ${Y - 4} L176 ${Y + 10}`, 18, "d"), pc(`M176 ${Y + 10} C180 ${Y + 20} 184 ${Y + 28} 188 ${Y + 36}`, 18, "d")];
    const thru = [pc(`M188 ${Y + 36} C196 ${Y + 46} 206 ${Y + 32} 205 ${Y + 14}`, 20, "d"), pc(`M205 ${Y + 14} L204 ${Y - 14}`, 4, "d"), pc(`M204 ${Y - 14} L202 ${Y - 60}`, 20, "d"),
      pc(`M202 ${Y - 60} L200 ${Y - 104}`, 20, "d"), pc(`M200 ${Y - 104} C198 ${Y - 130} 286 ${Y - 126} 288 ${Y - 52} C290 ${Y + 12} 264 ${Y + 46} 234 ${Y + 42}`, 20, "d"),
      pc(`M234 ${Y + 42} C226 ${Y + 38} 226 ${Y + 26} 227 ${Y + 14}`, 22, "d"), pc(`M227 ${Y + 14} L226 ${Y - 16}`, 4, "d"), pc(`M226 ${Y - 16} L224 ${Y - 58}`, 22, "d"),
      pc(`M224 ${Y - 58} L222 ${Y - 108}`, 22, "d"), pc(`M222 ${Y - 108} C220 ${Y - 136} 326 ${Y - 134} 340 ${Y - 52} L346 ${Y - 8}`, 22, "d")];
    const ends = [pc(`M346 ${Y - 8} C360 ${Y} 376 ${Y + 4} 400 ${Y + 4}`, 22, "b"), pc(`M346 ${Y - 8} C356 ${Y - 14} 366 ${Y - 24} 376 ${Y - 36}`, 22, "a")];
    const body = [pc(`M0 ${Y} L176 ${Y}`, 10, "a"), pc(`M400 ${Y} L224 ${Y}`, 10, "b"),
      pc(`M176 ${Y - 8} C192 ${Y - 22} 208 ${Y + 22} 224 ${Y + 8}`, 18, "d"), pc(`M176 ${Y + 8} C192 ${Y + 22} 208 ${Y - 22} 224 ${Y - 8}`, 20, "d")];
    A("surgeon", -64, 200, [
      { show: [], add: s1 },
      { show: left, add: loop },
      { show: [...left, ...loop], add: [...thru, ...ends], drop: true },
      { show: [...body, pc(`M224 ${Y - 8} L248 ${Y - 30}`, 22, "a"), pc(`M176 ${Y + 8} L152 ${Y + 30}`, 22, "b")], add: [x(`M120 ${Y + 40} L50 ${Y + 40}`), x(`M280 ${Y + 40} L350 ${Y + 40}`)] },
      { show: [...body, pc(`M224 ${Y - 8} L230 ${Y - 13}`, 22, "a"), pc(`M176 ${Y + 8} L170 ${Y + 13}`, 22, "b")], add: [] }
    ]);
  })();

  /* ---------- Doppelter Uni-Knoten ---------- */
  (function () {
    const ya = Y - 5, yb = Y + 5;
    const s1 = [pc(`M0 ${ya} L300 ${ya}`, 10, "a"), pc(`M400 ${yb} L100 ${yb}`, 10, "b")];
    const wa = helix(200, 272, Y, 17, 4);
    const s2 = [pc(`M300 ${ya} C338 ${ya} 340 ${Y - 56} 300 ${Y - 56} L200 ${Y - 56} C174 ${Y - 56} 174 ${Y - 17} 200 ${Y - 17}`, 12, "a"), ...wa.pieces,
      pc(`M${r1(wa.end[0])} ${Y - 17} C284 ${Y - 17} 290 ${Y - 26} 298 ${Y - 38}`, 22, "a")];
    const wb = helix(200, 128, Y, 17, 4, { t0: PI, c: "b" });
    const s3 = [pc(`M100 ${yb} C62 ${yb} 60 ${Y + 56} 100 ${Y + 56} L200 ${Y + 56} C226 ${Y + 56} 226 ${Y + 17} 200 ${Y + 17}`, 12, "b"), ...wb.pieces,
      pc(`M${r1(wb.end[0])} ${Y + 17} C116 ${Y + 17} 110 ${Y + 26} 102 ${Y + 38}`, 22, "b")];
    const uniA = (g, long = true) => [...coil(200 + g, 246 + g, Y, 5, "a", 9).pieces, pc(`M${246 + g} ${Y - 9} L${(long ? 258 : 250) + g} ${Y - (long ? 22 : 14)}`, 22, "a")];
    const uniB = (g, long = true) => [...coil(200 - g, 154 - g, Y, 5, "b", 9, { t0: PI, k: -.18 }).pieces, pc(`M${154 - g} ${Y + 9} L${(long ? 142 : 150) - g} ${Y + (long ? 22 : 14)}`, 22, "b")];
    const lines = g => [pc(`M0 ${ya} L${246 + g} ${ya}`, 10, "a"), pc(`M400 ${yb} L${154 - g} ${yb}`, 10, "b")];
    A("doubleuni", 12, 134, [
      { show: [], add: s1 },
      { show: s1, add: s2 },
      { show: [pc(`M0 ${ya} L246 ${ya}`, 10, "a"), pc(`M100 ${yb} L400 ${yb}`, 10, "b"), ...uniA(0)], add: s3 },
      { show: [...lines(20), ...uniA(20), ...uniB(20)], add: [], drop: true },
      { show: [...lines(20), ...uniA(20), ...uniB(20)], add: [x(`M100 ${Y + 40} L30 ${Y + 40}`), x(`M300 ${Y + 40} L370 ${Y + 40}`)] },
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
    const thru = [pc(`M${r1(w.end[0])} ${Y + 22} C276 ${Y + 22} 334 ${Y + 14} 326 ${Y - 11}`, 22, "a"), pc(`M326 ${Y - 11} L316 ${Y - 11}`, 22, "a"), pc(`M316 ${Y - 11} L104 ${Y - 11}`, 6, "a"), pc(`M104 ${Y - 11} L70 ${Y - 30}`, 22, "a")];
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

  /* ---------- Albright (dicke Schnur gelbgrün, dünne blau) ---------- */
  (function () {
    const loopF = pc(`M0 ${Y - 7} L280 ${Y - 7} C300 ${Y - 7} 300 ${Y + 7} 280 ${Y + 7} L170 ${Y + 7}`, 10, "f");
    const s2 = [pc(`M400 ${Y} L300 ${Y}`, 12, "a"), pc(`M300 ${Y} L284 ${Y}`, 4, "a"), pc(`M284 ${Y} L130 ${Y}`, 12, "a")];
    const w = helix(150, 262, Y, 17, 7, { t0: 0, k: .4 });
    const s3 = [pc(`M130 ${Y} C112 ${Y} 114 ${Y - 17} 150 ${Y - 17}`, 20, "a"), ...w.pieces];
    const s4 = [pc(`M${r1(w.end[0])} ${Y - 17} C280 ${Y - 17} 284 ${Y - 6} 288 ${Y - 1}`, 20, "a"), pc(`M288 ${Y - 1} L298 ${Y + 4}`, 4, "a"), pc(`M298 ${Y + 4} L330 ${Y + 20}`, 14, "a")];
    const body = [pc(`M0 ${Y - 4} L236 ${Y - 4} C248 ${Y - 4} 248 ${Y + 4} 236 ${Y + 4} L172 ${Y + 4}`, 10, "f"), pc(`M400 ${Y} L246 ${Y}`, 12, "a"), ...coil(172, 236, Y, 8, "a", 10).pieces];
    A("albright", 38, 88, [
      { show: [], add: [loopF] },
      { show: [loopF], add: s2 },
      { show: [loopF, ...s2], add: s3 },
      { show: [loopF, ...s2, ...s3], add: s4 },
      { show: [...body, pc(`M172 ${Y + 4} L150 ${Y + 14}`, 22, "f"), pc(`M236 ${Y - 10} L254 ${Y - 26}`, 22, "a")], add: [x(`M120 ${Y + 36} L50 ${Y + 36}`), x(`M300 ${Y + 36} L370 ${Y + 36}`)] },
      { show: [...body, pc(`M172 ${Y + 4} L166 ${Y + 7}`, 22, "f"), pc(`M236 ${Y - 10} L241 ${Y - 15}`, 22, "a")], add: [] }
    ]);
  })();

  /* ---------- Stoppknoten (eigenes Schnurstück, orange) ---------- */
  (function () {
    const main = pc(`M0 ${Y} L400 ${Y}`, 10, "a");
    const s1 = [pc(`M130 ${Y + 10} L296 ${Y + 10}`, 11, "b")];
    const s2 = [pc(`M296 ${Y + 10} C334 ${Y + 10} 336 ${Y - 52} 296 ${Y - 52} L176 ${Y - 52} C150 ${Y - 52} 150 ${Y - 13} 176 ${Y - 13}`, 12, "b")];
    const w = helix(176, 256, Y + 4, 17, 4, { c: "b" });
    const s3 = [...w.pieces, pc(`M${r1(w.end[0])} ${Y - 13} C268 ${Y - 13} 274 ${Y - 22} 282 ${Y - 34}`, 22, "b")];
    const body = [main, ...coil(180, 222, Y, 4, "b", 7.5).pieces];
    A("stopper", 16, 110, prog([main], [s1, s2, s3,
      { view: [...body, pc(`M180 ${Y + 7} L140 ${Y + 22}`, 22, "b"), pc(`M222 ${Y - 7} L262 ${Y - 22}`, 22, "b")], add: [x(`M130 ${Y + 40} L80 ${Y + 40}`), x(`M270 ${Y + 40} L320 ${Y + 40}`)], drop: true },
      { view: [...body, pc(`M180 ${Y + 7} L172 ${Y + 10}`, 22, "b"), pc(`M222 ${Y - 7} L230 ${Y - 10}`, 22, "b")] }]));
  })();
})();

/* Zeichnet Schritt k (0-basiert) eines Knotens in ein <svg>; neue Stücke werden animiert, wenn anim = true. Gibt die Dauer in ms zurück. */
function knotDraw(svg, id, k, anim) {
  const art = KNOT_ART[id]; if (!art) return 0;
  const st = art.steps[Math.max(0, Math.min(k, art.steps.length - 1))];
  svg.setAttribute("viewBox", `0 ${art.y0} 400 ${art.h}`);
  const all = st.show.map(p => [p, -1]).concat(st.add.map((p, j) => [p, j]));
  /* Enden finden: ein Ende, an dem kein anderes Stück gleicher Farbe anschließt, bekommt eine runde Kappe */
  const ends = d => { const n = d.match(/-?\d*\.?\d+/g).map(Number); return [[n[0], n[1]], [n[n.length - 2], n[n.length - 1]]]; };
  const key = (c, p) => c + Math.round(p[0] * 2) + "," + Math.round(p[1] * 2);
  const cnt = new Map();
  all.forEach(([p]) => { if (p.c !== "x") ends(p.d).forEach(q => cnt.set(key(p.c, q), (cnt.get(key(p.c, q)) || 0) + 1)); });
  const order = all.map((v, i) => [v, i]).sort((a, b) => a[0][0].z - b[0][0].z || a[1] - b[1]);
  const last = st.add.length - 1, mk = `ka-${id}`;
  const circ = (q, r, f) => `<circle cx="${q[0]}" cy="${q[1]}" r="${r}" fill="${f}"/>`;
  const one = ([p, j]) => {
    const add = j >= 0, tag = add ? ` class="ka" data-j="${j}"` : "";
    if (p.c === "x") return `<g${tag}><path d="${p.d}" fill="none" stroke="#D7332A" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round" marker-end="url(#${mk})"/></g>`;
    const s = KNOT_STYLE[p.c], wo = s.w + 3.4, eps = ends(p.d), free = eps.map(q => cnt.get(key(p.c, q)) === 1);
    const caps = (r, f) => eps.map((q, i) => free[i] ? circ(q, r, f) : "").join("");
    const dots = eps.map((q, i) => free[i] ? "" : circ(q, s.w / 2 - .3, s.fill)).join("");
    const mid = p.c === "d" ? `<path class="kp" d="${p.d}" fill="none" stroke="${s.line}" stroke-width="1.3"/>` : "";
    const arrow = add && j === last ? `<path d="${p.d}" fill="none" stroke="none" marker-end="url(#${mk})" data-arrow="1"/>` : "";
    return `<g${tag}><path class="kp" d="${p.d}" fill="none" stroke="${s.line}" stroke-width="${wo}" stroke-linejoin="round"/>${caps(wo / 2, s.line)}` +
      `<path class="kp" d="${p.d}" fill="none" stroke="${s.fill}" stroke-width="${s.w}" stroke-linejoin="round"/>${caps(s.w / 2, s.fill)}${dots}${mid}${arrow}</g>`;
  };
  svg.innerHTML = `<defs><marker id="${mk}" viewBox="0 0 10 10" refX="2" refY="5" markerUnits="userSpaceOnUse" markerWidth="15" markerHeight="15" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#D7332A"/></marker></defs>` +
    order.map(([v]) => one(v)).join("") +
    (st.drop ? `<g class="kdrop" transform="translate(362 ${art.y0 + 8})"><path d="M12 0 C12 0 0 14 0 21 a12 12 0 0 0 24 0 C24 14 12 0 12 0z" fill="#9CC7D6"/></g>` : "");
  if (!anim || matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  /* der Reihe nach einzeichnen; Kappen und Pfeilspitze erst am Ende des jeweiligen Stücks */
  let delay = 0;
  st.add.forEach((p, j) => {
    const g = svg.querySelector(`g.ka[data-j="${j}"]`); if (!g) return;
    const d0 = delay;
    if (p.c === "x") {
      const dur = 350; g.style.opacity = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = `opacity ${dur}ms ease ${d0}ms`; g.style.opacity = 1; }));
      delay += dur; return;
    }
    const later = [...g.querySelectorAll("circle, [data-arrow]")];
    later.forEach(el => el.style.visibility = "hidden");
    const els = [...g.querySelectorAll("path.kp")], len = els[0].getTotalLength(), dur = Math.max(140, len * 2.6);
    els.forEach(el => { el.style.strokeDasharray = len + 1; el.style.strokeDashoffset = len + 1; });
    requestAnimationFrame(() => requestAnimationFrame(() => els.forEach(el => { el.style.transition = `stroke-dashoffset ${dur}ms linear ${d0}ms`; el.style.strokeDashoffset = 0; })));
    setTimeout(() => later.forEach(el => el.style.visibility = ""), d0 + dur);
    delay += dur;
  });
  return delay;
}
