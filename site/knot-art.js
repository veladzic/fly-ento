"use strict";
/* Eigene, schematische Knoten-Zeichnungen (SVG), ein Bild pro Schritt. Neue Schnurstücke werden animiert eingezeichnet.
   Stück: {d, z, c, bk}  d = SVG-Pfad, z = Ebene (höher liegt oben), bk = Rückseite einer Windung (heller)
   c: "a" Schnur / Vorfach, "b" zweite Schnur, "f" Fliegenschnur, "d" doppelt gelegte Schnur, "h" Haken, "t" Röhrchen, "x" Hinweispfeil
   Schritt: {show: [Stücke], add: [Stücke, animiert], drop: true = anfeuchten} */
const KNOT_ART = {};
(function () {
  const Y = 85;
  const pc = (d, z = 10, c = "a", bk = false) => ({ d, z, c, bk });
  const r1 = n => Math.round(n * 10) / 10;
  /* Haken von links, Öhr bei x = e (seitlich gesehen). Was durchs Öhr läuft, liegt zwischen hinterer (z 1) und vorderer Hälfte (z 30). */
  const eye = (e, y = Y) => [pc(`M${e} ${y - 14} A5 14 0 1 0 ${e} ${y + 14} A5 14 0 1 0 ${e} ${y - 14}`, 1, "h"), pc(`M${e} ${y - 14} A5 14 0 0 1 ${e} ${y + 14}`, 30, "h")];
  const hook = (e, y = Y) => [pc(`M0 ${y} L${e - 5} ${y}`, 0, "h"), ...eye(e, y)];
  /* hängender Haken (Schenkel nach links unten), für den Palomar */
  const hookDown = (e, y = Y) => [pc(`M${e - 2} ${y + 13} C${e - 8} ${y + 34} ${e - 22} ${y + 56} ${e - 36} ${y + 62} C${e - 50} ${y + 68} ${e - 60} ${y + 58} ${e - 56} ${y + 46}`, 0, "h"), ...eye(e, y)];
  /* Windungen um ein Bündel (Mitte y, Radius r): vorn über dem Bündel (z 20), hinten darunter (z 2, heller). dir = +1 nach rechts, -1 nach links. */
  function coil(x0, y, r, n, pitch, dir = 1, startTop = false, c = "a") {
    const out = []; let x = x0, top = startTop;
    for (let i = 0; i < n * 2; i++) {
      const x2 = x + dir * pitch / 2, ya = top ? y - r : y + r, yb = top ? y + r : y - r, front = i % 2 === 0;
      out.push(pc(`M${r1(x)} ${r1(ya)} C${r1(x + dir * pitch * .12)} ${r1(ya + (yb - ya) * .3)} ${r1(x2 - dir * pitch * .12)} ${r1(yb - (yb - ya) * .3)} ${r1(x2)} ${r1(yb)}`, front ? 20 : 2, c, !front));
      x = x2; top = !top;
    }
    return { pieces: out, x, y: top ? y - r : y + r };
  }
  /* fester Knoten: Bündel mit schrägen Windungen zwischen xa und xb */
  function barrel(xa, xb, y, n, h = 9, c = "a") {
    const out = [pc(`M${xa} ${y - h} L${xb} ${y - h} L${xb} ${y + h} L${xa} ${y + h} Z`, 18, c)];
    const step = (xb - xa) / n;
    for (let i = 0; i < n; i++) out.push(pc(`M${r1(xa + i * step + 2)} ${y + h} L${r1(xa + (i + 1) * step - 2)} ${y - h}`, 19, c));
    return out;
  }
  /* Schrittfolge: Grundbild + je Schritt neue Stücke. null = unverändert, "drop" = anfeuchten,
     {view: [...], add: [...], drop} = eigenes Bild für diesen Schritt (z. B. fester Knoten) */
  function prog(base, groups) {
    const steps = []; let shown = base.slice();
    groups.forEach(g => {
      if (!g || g === "drop") steps.push({ show: shown.slice(), add: [], drop: g === "drop" });
      else if (g.view) steps.push({ show: g.view, add: g.add || [], drop: !!g.drop });
      else { steps.push({ show: shown.slice(), add: g }); shown = shown.concat(g); }
    });
    return steps;
  }
  const A = (id, h, y0, o, steps) => { if (!steps) { steps = o; o = {}; } KNOT_ART[id] = { h, y0, steps, ...o }; };

  /* ---------- Verbesserter Clinchknoten ---------- */
  (function () {
    const e = 70, base = [...hook(e), pc(`M400 ${Y} L96 ${Y}`)];
    const s1 = [pc(`M96 ${Y} L58 ${Y} C40 ${Y} 40 106 58 106 L102 106`)];
    const w = coil(104, Y, 19, 5, 22, 1, false);
    const s2 = [pc(`M102 106 L104 104`, 20), ...w.pieces];
    const s3 = [pc(`M${w.x} ${w.y} C${w.x + 28} ${w.y} ${w.x + 30} 142 ${w.x - 6} 142 L96 142 C84 142 80 132 80 120 L80 97`, 22), pc(`M80 97 L80 66`, 3)];
    const s4 = [pc(`M80 66 C80 50 132 46 150 60 L150 122`, 24), pc(`M150 122 L150 160`, 3)];
    const body = [...hook(e), pc(`M400 ${Y} L74 ${Y}`), ...barrel(80, 140, Y, 5)];
    A("clinch", 125, 42, prog(base, [s1, s2, s3, s4,
      { view: [...body, pc(`M82 ${Y + 8} C78 104 84 116 96 122`, 21)], drop: true },
      { view: [...body, pc(`M82 ${Y + 8} L84 ${Y + 15}`, 21)] }]));
  })();

  /* ---------- Palomar ---------- */
  (function () {
    const e = 90, H = hookDown(e);
    const ends = [pc(`M300 ${Y - 2} C330 ${Y - 2} 345 ${Y - 8} 400 ${Y - 8}`), pc(`M300 ${Y + 2} C320 ${Y + 2} 332 ${Y + 10} 350 ${Y + 18}`)];
    const v1 = [pc(`M300 ${Y} L28 ${Y}`, 10, "d")];
    /* Überhandknoten mit der doppelten Schnur um die Doppelschnur rechts vom Öhr */
    const kn = [pc(`M300 ${Y} L48 ${Y}`, 8, "d"), pc(`M48 ${Y} C16 ${Y} 16 36 66 36 L150 36`, 8, "d"), pc(`M150 36 C176 36 186 58 186 ${Y} C186 110 166 122 150 120`, 16, "d"),
      pc(`M150 120 C134 118 132 104 134 ${Y}`, 16, "d"), pc(`M134 ${Y} L136 52`, 4, "d"), pc(`M136 52 L138 18`, 16, "d")];
    const v3add = [pc(`M138 18 C140 -4 20 -8 6 60 C-4 112 16 168 56 170`, 16, "d")];
    const done = [pc(`M400 ${Y} L96 ${Y}`), pc(`M${e + 6} ${Y} C${e} ${Y} ${e} ${Y} ${e - 4} ${Y}`, 10)];
    const tight = [...H, ...done, ...barrel(98, 150, Y, 4)];
    A("palomar", 185, 0, [
      { show: H, add: [...v1, ...ends] },
      { show: [...H, ...ends], add: kn },
      { show: [...H, ...ends, ...kn], add: v3add },
      { show: [...H, pc(`M300 ${Y} L96 ${Y}`, 10, "d"), ...ends, ...barrel(98, 150, Y, 4, 12)], add: [pc(`M${e - 8} ${Y - 26} A16 30 0 1 0 ${e - 8} ${Y + 26}`, 21, "d"), pc(`M60 40 L104 40`, 26, "x")] },
      { show: [...tight, pc(`M150 ${Y + 6} C162 ${Y + 14} 170 ${Y + 26} 176 ${Y + 40}`, 21)], add: [], drop: true },
      { show: [...tight, pc(`M150 ${Y + 6} L154 ${Y + 10}`, 21)], add: [] }
    ]);
  })();

  /* ---------- Uni-Knoten ---------- */
  (function () {
    const e = 70, base = [...hook(e), pc(`M400 ${Y} L96 ${Y}`)];
    const s1 = [pc(`M96 ${Y} L58 ${Y} C40 ${Y} 40 106 58 106 L250 106`)];
    const s2 = [pc(`M250 106 C290 106 292 50 252 50 L128 50 C114 50 110 60 110 74`, 22)];
    const w = coil(110, (Y + 106) / 2, 23, 5, 22, 1, true);
    const s3 = w.pieces.concat([pc(`M${w.x} ${w.y} C${w.x + 4} ${w.y - 10} ${w.x + 10} 66 ${w.x + 18} 64`, 22)]);
    const body = [...hook(e), pc(`M400 ${Y} L74 ${Y}`), ...barrel(80, 150, Y, 5)];
    const away = [...hook(e), pc(`M400 ${Y} L96 ${Y}`), pc(`M96 ${Y} L58 ${Y} C40 ${Y} 40 100 58 100 L170 ${Y + 4}`), ...barrel(170, 240, Y + 2, 5, 10), pc(`M240 ${Y - 6} C250 ${Y - 14} 260 ${Y - 22} 274 ${Y - 26}`, 21)];
    A("uni", 100, 32, { flip: Y }, prog(base, [s1, s2, s3, "drop",
      { view: away, add: [pc(`M210 ${Y + 30} L110 ${Y + 30}`, 26, "x")] },
      { view: [...body, pc(`M150 ${Y - 6} L156 ${Y - 11}`, 21)] }]));
  })();

  /* ---------- Eugene Bend ---------- */
  (function () {
    const e = 70, base = [...hook(e), pc(`M400 ${Y} L96 ${Y}`)];
    const s1 = [pc(`M96 ${Y} L58 ${Y} C40 ${Y} 40 106 58 106 L236 106 C268 106 268 136 238 136 L228 136`)];
    const w = coil(226, (Y + 106) / 2, 24, 4, 24, -1, false);
    const s2 = [pc(`M228 136 C226 130 226 124 226 119.5`, 20), ...w.pieces];
    const s3 = [pc(`M${w.x} ${w.y} C${w.x - 10} 52 230 44 252 58 C258 64 256 90 254 112`, 22), pc(`M254 112 L254 128`, 22), pc(`M254 128 L254 152`, 3)];
    const body = (x) => [...hook(e), pc(`M400 ${Y} L74 ${Y}`), ...barrel(x, x + 48, Y, 4)];
    const loose = [...hook(e), pc(`M400 ${Y} L96 ${Y}`), pc(`M96 ${Y} L58 ${Y} C40 ${Y} 40 98 58 98 L150 94`), ...barrel(150, 198, Y + 3, 4, 11), pc(`M198 ${Y + 10} C210 ${Y + 18} 216 ${Y + 30} 222 ${Y + 42}`, 21)];
    A("eugene", 125, 40, prog(base, [s1, s2, s3,
      { view: loose },
      { view: loose, add: [pc(`M200 58 L110 58`, 26, "x")], drop: true },
      { view: [...body(78), pc(`M126 ${Y + 6} L131 ${Y + 11}`, 21)] }]));
  })();

  /* ---------- Non-Slip-Schlaufe ---------- */
  (function () {
    const e = 70, base = hook(e);
    /* lockerer Überhandknoten (drei Kreuzungen, abwechselnd über/unter) */
    const s1 = [pc(`M400 ${Y} L250 ${Y}`, 5), pc(`M250 ${Y} C232 ${Y} 214 76 214 60`, 15), pc(`M214 60 C214 42 228 34 242 34 C258 34 268 46 266 60`, 5),
      pc(`M266 60 C264 72 258 82 250 96`, 15), pc(`M250 96 C244 104 232 104 226 96`, 12), pc(`M226 96 L222 76`, 5), pc(`M222 76 L218 50`, 16),
      pc(`M218 50 C214 30 196 30 188 50 L178 ${Y} L150 ${Y}`, 12)];
    const s2 = [pc(`M150 ${Y} L58 ${Y} C40 ${Y} 40 106 58 106 L160 106`)];
    const s3 = [pc(`M160 106 C196 106 222 110 232 100`, 12), pc(`M232 100 L229 78`, 4), pc(`M229 78 L226 50`, 17), pc(`M226 50 C224 22 270 18 290 40`, 22)];
    const w = coil(292, Y, 16, 4, 20, 1, true);
    const s4 = [pc(`M290 40 C292 52 292 62 292 69`, 22), ...w.pieces];
    const s5 = [pc(`M${w.x} ${w.y} C${w.x + 14} ${w.y + 30} 300 140 260 130 C246 126 240 110 240 100`, 23), pc(`M240 100 C238 90 236 70 234 56`, 3), pc(`M234 56 L232 40`, 17)];
    const fin = [...hook(e), pc(`M400 ${Y} L196 ${Y}`), pc(`M150 ${Y - 5} C112 ${Y - 6} 76 ${Y - 18} 64 ${Y - 2} C58 ${Y + 10} 90 ${Y + 8} 150 ${Y + 5}`, 10), ...barrel(150, 196, Y, 4)];
    A("nonslip", 145, 12, prog(base, [s1, s2, s3, s4, s5, null, { view: fin, drop: true }]));
  })();

  /* ---------- Perfection Loop (Hauptschnur von unten) ---------- */
  (function () {
    const base = [pc(`M200 262 L200 185`)];
    /* Schlaufe 1: hoch, oben herum, hinter der Hauptschnur durch, Ende zeigt nach rechts */
    const s1 = [pc(`M200 185 C200 165 250 160 250 110 C250 50 150 50 150 110 C150 150 180 168 194 176`, 12), pc(`M194 176 L208 182`, 3), pc(`M208 182 L262 190`, 12)];
    /* Schlaufe 2: vorn um Schlaufe 1 herum, dann dahinter */
    const s2 = [pc(`M262 190 C292 190 296 128 262 128 L178 128 C150 128 148 162 178 162`, 22), pc(`M178 162 L244 164`, 4)];
    /* Ende zwischen die beiden Schlaufen, zeigt nach links */
    const s3 = [pc(`M244 164 C264 164 264 146 244 146 L130 146`, 16)];
    const s4 = [pc(`M222 124 L222 40`, 26, "x")];
    const X = 200, fin = (tag) => [pc(`M${X} 262 L${X} 170`), pc(`M${X - 9} 172 L${X + 9} 172 L${X + 9} 140 L${X - 9} 140 Z`, 18), pc(`M${X - 9} 164 L${X + 9} 156`, 19), pc(`M${X - 9} 154 L${X + 9} 146`, 19),
      pc(`M${X - 5} 140 C${X - 30} 102 ${X - 26} 52 ${X} 52 C${X + 26} 52 ${X + 30} 102 ${X + 5} 140`, 12), tag];
    A("perfection", 230, 36, prog(base, [s1, s2, s3, s4,
      { view: fin(pc(`M${X + 9} 152 L${X + 50} 152`, 21)), drop: true },
      { view: fin(pc(`M${X + 9} 152 L${X + 15} 152`, 21)) }]));
  })();

  /* ---------- Blutknoten ---------- */
  (function () {
    const s1 = [pc(`M0 92 L200 ${Y}`, 10, "a"), pc(`M200 ${Y} L222 68`, 12, "a"), pc(`M400 92 L200 ${Y}`, 8, "b"), pc(`M200 ${Y} L178 68`, 8, "b")];
    const wa = coil(222, 89, 14, 5, 18, 1, true, "a");
    const s2 = [pc(`M222 68 L222 75`, 20), ...wa.pieces];
    const s3 = [pc(`M${wa.x} ${wa.y} C${wa.x + 20} 50 250 44 206 58 C204 66 204 74 204 80`, 22), pc(`M204 80 L204 108`, 3)];
    const wb = coil(178, 89, 14, 5, 18, -1, true, "b");
    const s4 = [pc(`M178 68 L178 75`, 20, "b"), ...wb.pieces.map(p => ({ ...p, c: "b" })), pc(`M${wb.x} ${wb.y} C${wb.x - 20} 130 160 132 196 112 C196 104 196 96 196 90`, 22, "b"), pc(`M196 90 L196 62`, 24, "b")];
    const body = [pc(`M0 ${Y} L130 ${Y}`, 10, "a"), pc(`M400 ${Y} L270 ${Y}`, 10, "b"), ...barrel(130, 200, Y, 5, 9, "b"), ...barrel(200, 270, Y, 5, 9, "a")];
    A("blood", 120, 36, prog([], [s1, s2, s3, s4,
      { view: [...body, pc(`M203 ${Y + 9} L212 ${Y + 30}`, 21, "a"), pc(`M197 ${Y - 9} L188 ${Y - 30}`, 21, "b")], drop: true },
      { view: [...body, pc(`M203 ${Y + 9} L205 ${Y + 14}`, 21, "a"), pc(`M197 ${Y - 9} L195 ${Y - 14}`, 21, "b")] }]));
  })();

  /* ---------- Chirurgenknoten (Überhandknoten mit beiden Schnüren zusammen, Enden zweimal durch die Schlaufe) ---------- */
  (function () {
    const s1 = [pc(`M0 ${Y - 4} L300 ${Y - 4}`, 10, "a"), pc(`M90 ${Y + 4} L400 ${Y + 4}`, 10, "b")];
    const left = [pc(`M0 ${Y - 4} L84 ${Y - 4}`, 10, "a"), pc(`M64 ${Y + 4} L84 ${Y + 4}`, 10, "b")];
    const loop = [pc(`M80 ${Y} L200 ${Y}`, 8, "d"), pc(`M200 ${Y} C230 ${Y} 240 50 215 32 C190 14 155 30 165 60 C170 76 180 92 190 120`, 16, "d")];
    const thru = [pc(`M190 120 C200 128 214 116 212 100`, 22, "d"), pc(`M212 100 L210 70`, 4, "d"), pc(`M210 70 L208 18`, 24, "d"),
      pc(`M208 18 C206 0 254 0 256 40 C258 80 244 112 224 112`, 24, "d"), pc(`M224 112 C218 108 218 100 220 94`, 24, "d"), pc(`M220 94 L218 66`, 4, "d"),
      pc(`M218 66 L216 16`, 26, "d"), pc(`M216 16 C214 -4 300 -6 320 50 L330 ${Y - 2}`, 26, "d")];
    const ends = [pc(`M330 ${Y - 2} C350 ${Y - 6} 360 ${Y - 14} 372 ${Y - 22}`, 26, "a"), pc(`M330 ${Y - 2} C352 ${Y + 2} 370 ${Y + 4} 400 ${Y + 4}`, 26, "b")];
    const body = [pc(`M0 ${Y} L176 ${Y}`, 10, "a"), pc(`M400 ${Y} L224 ${Y}`, 10, "b"), pc(`M176 ${Y - 10} C190 ${Y - 18} 210 ${Y + 18} 224 ${Y + 10}`, 18, "d"), pc(`M176 ${Y + 10} C190 ${Y + 18} 210 ${Y - 18} 224 ${Y - 10}`, 19, "d")];
    A("surgeon", 150, -12, [
      { show: [], add: s1 },
      { show: left, add: loop },
      { show: [...left, ...loop], add: [...thru, ...ends], drop: true },
      { show: [...body, pc(`M224 ${Y - 6} L250 ${Y - 26}`, 21, "a"), pc(`M176 ${Y + 6} L150 ${Y + 26}`, 21, "b")], add: [pc(`M110 ${Y + 36} L40 ${Y + 36}`, 26, "x"), pc(`M290 ${Y + 36} L360 ${Y + 36}`, 26, "x")] },
      { show: [...body, pc(`M224 ${Y - 6} L229 ${Y - 10}`, 21, "a"), pc(`M176 ${Y + 6} L171 ${Y + 10}`, 21, "b")], add: [] }
    ]);
  })();

  /* ---------- Doppelter Uni-Knoten ---------- */
  (function () {
    const ya = Y - 6, yb = Y + 6;
    const s1 = [pc(`M0 ${ya} L300 ${ya}`, 10, "a"), pc(`M100 ${yb} L400 ${yb}`, 10, "b")];
    const wa = coil(222, Y, 18, 3, 22, 1, true, "a");
    const s2 = [pc(`M300 ${ya} C336 ${ya} 338 42 300 42 L232 42 C222 42 222 58 222 67`, 22, "a"), ...wa.pieces, pc(`M${wa.x} ${wa.y} C${wa.x + 4} 60 ${wa.x + 8} 56 ${wa.x + 16} 54`, 22, "a")];
    const uniA = [pc(`M0 ${ya} L216 ${ya}`, 10, "a"), pc(`M100 ${yb} L400 ${yb}`, 10, "b"), ...barrel(216, 270, Y, 4, 12, "a"), pc(`M270 ${Y - 8} L286 ${Y - 22}`, 21, "a")];
    const wb = coil(178, Y, 18, 3, 22, -1, false, "b");
    const s3 = [pc(`M100 ${yb} C64 ${yb} 62 128 100 128 L168 128 C178 128 178 112 178 103`, 22, "b"), ...wb.pieces, pc(`M${wb.x} ${wb.y} C${wb.x - 4} 110 ${wb.x - 8} 114 ${wb.x - 16} 116`, 22, "b")];
    const both = (gap) => [pc(`M0 ${Y} L${200 - gap - 54} ${Y}`, 10, "a"), pc(`M400 ${Y} L${200 + gap + 54} ${Y}`, 10, "b"), pc(`M${200 - gap - 54} ${Y} L${200 + gap} ${Y}`, 9, "a"), pc(`M${200 - gap} ${Y} L${200 + gap + 54} ${Y}`, 9, "b"),
      ...barrel(200 + gap, 200 + gap + 54, Y, 4, 12, "a"), ...barrel(200 - gap - 54, 200 - gap, Y, 4, 12, "b")];
    const tags = (g, long) => [pc(`M${200 + g + 54} ${Y - 8} L${200 + g + 54 + (long ? 16 : 4)} ${Y - (long ? 22 : 12)}`, 21, "a"), pc(`M${200 - g - 54} ${Y + 8} L${200 - g - 54 - (long ? 16 : 4)} ${Y + (long ? 22 : 12)}`, 21, "b")];
    A("doubleuni", 110, 30, [
      { show: [], add: s1 },
      { show: s1, add: s2 },
      { show: uniA, add: s3 },
      { show: [...both(22), ...tags(22, true)], add: [], drop: true },
      { show: [...both(22), ...tags(22, true)], add: [pc(`M100 ${Y + 36} L30 ${Y + 36}`, 26, "x"), pc(`M300 ${Y + 36} L370 ${Y + 36}`, 26, "x")] },
      { show: [...both(0), ...tags(0, false)], add: [] }
    ]);
  })();

  /* ---------- Nagelknoten ---------- */
  (function () {
    const fl = pc(`M0 ${Y} L230 ${Y}`, 10, "f"), tube = pc(`M96 ${Y - 9} L262 ${Y - 9}`, 6, "t"), lead = pc(`M400 ${Y + 8} L126 ${Y + 8}`, 11, "a");
    const s1 = [fl, tube, lead, pc(`M126 ${Y + 8} L60 ${Y + 8}`, 11, "a")];
    const base1 = [fl, tube, lead];
    const tail0 = pc(`M126 ${Y + 8} C110 ${Y + 8} 106 ${Y + 30} 130 ${Y + 28}`, 21, "a");
    const w = coil(132, Y - 1, 22, 5, 16, 1, false, "a");
    const first = w.pieces.slice(0, 2), rest = w.pieces.slice(2);
    const s5 = [pc(`M${w.x} ${w.y} C${w.x + 30} ${w.y} 280 ${Y - 9} 262 ${Y - 9}`, 22, "a"), pc(`M262 ${Y - 9} L96 ${Y - 9}`, 7, "a"), pc(`M96 ${Y - 9} L70 ${Y - 26}`, 22, "a")];
    const noTube = [fl, lead, tail0, ...w.pieces, pc(`M${w.x} ${w.y} C${w.x + 30} ${w.y} 270 ${Y - 6} 252 ${Y - 6}`, 22, "a"), pc(`M252 ${Y - 6} L110 ${Y - 6}`, 7, "a"), pc(`M110 ${Y - 6} L84 ${Y - 24}`, 22, "a")];
    const body = [pc(`M0 ${Y} L230 ${Y}`, 10, "f"), pc(`M400 ${Y + 2} L170 ${Y + 2}`, 11, "a"), ...barrel(150, 210, Y, 5, 10, "a")];
    A("nail", 110, 34, [
      { show: [], add: s1 },
      { show: s1, add: [pc(`M150 ${Y + 34} L150 ${Y + 16}`, 26, "x")] },
      { show: base1, add: [tail0, ...first] },
      { show: [...base1, tail0, ...first], add: rest },
      { show: [...base1, tail0, ...w.pieces], add: s5 },
      { show: noTube, add: [pc(`M200 ${Y - 40} L330 ${Y - 40}`, 26, "x")] },
      { show: [...body, pc(`M150 ${Y - 6} L128 ${Y - 22}`, 21, "a"), pc(`M230 ${Y} L246 ${Y}`, 10, "f")], add: [], drop: true },
      { show: [...body, pc(`M150 ${Y - 6} L146 ${Y - 9}`, 21, "a"), pc(`M210 ${Y} L214 ${Y}`, 10, "f")], add: [] }
    ]);
  })();

  /* ---------- Albright ---------- */
  (function () {
    const ut = Y - 8, lt = Y + 8;
    const s1 = [pc(`M0 ${ut} L270 ${ut} C292 ${ut} 292 ${lt} 270 ${lt} L170 ${lt}`, 10, "f")];
    const s2 = [pc(`M400 ${Y} L300 ${Y}`, 12, "a"), pc(`M300 ${Y} L284 ${Y}`, 4, "a"), pc(`M284 ${Y} L150 ${Y}`, 12, "a")];
    const w = coil(176, Y, 15, 8, 11, 1, true, "a");
    const s3 = [pc(`M150 ${Y} C140 ${Y} 150 ${Y - 15} 176 ${Y - 15}`, 20, "a"), ...w.pieces];
    const s4 = [pc(`M${w.x} ${w.y} C${w.x + 8} ${w.y + 14} 268 ${Y + 2} 278 ${Y + 2}`, 12, "a"), pc(`M278 ${Y + 2} L296 ${Y + 2}`, 4, "a"), pc(`M296 ${Y + 2} L326 ${Y + 16}`, 14, "a")];
    const body = [pc(`M0 ${Y} L170 ${Y}`, 10, "f"), pc(`M400 ${Y} L260 ${Y}`, 12, "a"), ...barrel(170, 260, Y, 8, 10, "a")];
    A("albright", 90, 40, [
      { show: [], add: s1 },
      { show: s1, add: s2 },
      { show: [...s1, ...s2], add: s3 },
      { show: [...s1, ...s2, ...s3], add: s4 },
      { show: [...body, pc(`M170 ${Y + 6} L150 ${Y + 14}`, 21, "f"), pc(`M260 ${Y - 6} L276 ${Y - 22}`, 21, "a")], add: [pc(`M120 ${Y + 34} L60 ${Y + 34}`, 26, "x"), pc(`M300 ${Y + 34} L360 ${Y + 34}`, 26, "x")] },
      { show: [...body, pc(`M170 ${Y + 6} L165 ${Y + 8}`, 21, "f"), pc(`M260 ${Y - 6} L264 ${Y - 10}`, 21, "a")], add: [] }
    ]);
  })();

  /* ---------- Stoppknoten (eigenes Schnurstück um die Hauptschnur) ---------- */
  (function () {
    const main = pc(`M0 ${Y} L400 ${Y}`, 10, "a");
    const s1 = [pc(`M140 ${Y + 12} L280 ${Y + 12}`, 11, "b")];
    const s2 = [pc(`M280 ${Y + 12} C314 ${Y + 12} 316 46 282 46 L168 46 C156 46 152 58 152 66`, 22, "b")];
    const w = coil(152, Y + 6, 21, 4, 24, 1, true, "b");
    const s3 = [...w.pieces, pc(`M${w.x} ${w.y} C${w.x + 4} ${w.y - 8} ${w.x + 8} 62 ${w.x + 16} 60`, 22, "b")];
    const body = [main, ...barrel(176, 224, Y, 4, 10, "b")];
    A("stopper", 100, 34, prog([main], [s1, s2, s3,
      { view: [...body, pc(`M176 ${Y + 6} L140 ${Y + 18}`, 21, "b"), pc(`M224 ${Y - 6} L260 ${Y - 18}`, 21, "b")], add: [pc(`M150 ${Y + 40} L110 ${Y + 40}`, 26, "x"), pc(`M250 ${Y + 40} L290 ${Y + 40}`, 26, "x")], drop: true },
      { view: [...body, pc(`M176 ${Y + 6} L166 ${Y + 10}`, 21, "b"), pc(`M224 ${Y - 6} L234 ${Y - 10}`, 21, "b")] }]));
  })();
})();

/* Zeichnet Schritt k (0-basiert) eines Knotens in ein <svg>; neue Stücke werden animiert, wenn anim = true. Gibt die Dauer in ms zurück. */
function knotDraw(svg, id, k, anim) {
  const art = KNOT_ART[id]; if (!art) return 0;
  const st = art.steps[Math.max(0, Math.min(k, art.steps.length - 1))];
  /* flip: Zeichnung an der Linie y = flip spiegeln */
  const f = art.flip, y0 = f ? 2 * f - (art.y0 || 0) - art.h : art.y0 || 0;
  svg.setAttribute("viewBox", `0 ${y0} 400 ${art.h}`);
  const all = st.show.map(p => [p, -1]).concat(st.add.map((p, j) => [p, j]));
  const order = all.map((x, i) => [x, i]).sort((a, b) => a[0][0].z - b[0][0].z || a[1] - b[1]);
  const last = st.add.length - 1, mk = `ka-${id}`;
  const one = ([p, j]) => {
    const add = j >= 0, cur = add ? " cur" : "", c = p.c, hint = c === "x";
    const halo = c === "h" && p.z === 0 || hint ? "" : `<path class="kh${c === "d" ? " kh-d" : ""}" d="${p.d}"/>`;
    const line = `<path class="kl kl-${c}${p.bk ? " kbk" : ""}${cur}" d="${p.d}"${add && j === last || hint ? ` marker-end="url(#${mk})"` : ""}/>`;
    const inner = c === "d" ? `<path class="kl-di" d="${p.d}"/>` : "";
    return `<g${add ? ` class="ka" data-j="${j}"` : ""}>${halo}${line}${inner}</g>`;
  };
  svg.innerHTML = `<defs><marker id="${mk}" viewBox="0 0 10 10" refX="5" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#E07B39"/></marker></defs>` +
    (f ? `<g transform="matrix(1 0 0 -1 0 ${2 * f})">` : "") + order.map(([x]) => one(x)).join("") + (f ? "</g>" : "") +
    (st.drop ? `<g class="kdrop" transform="translate(360 ${y0 + 8})"><path d="M12 0 C12 0 0 14 0 21 a12 12 0 0 0 24 0 C24 14 12 0 12 0z"/></g>` : "");
  if (!anim || matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  /* der Reihe nach einzeichnen; Pfeilspitze erst am Ende */
  let delay = 0;
  const marks = [...svg.querySelectorAll("g.ka path[marker-end]")].map(p => [p, p.getAttribute("marker-end")]);
  marks.forEach(([p]) => p.removeAttribute("marker-end"));
  st.add.forEach((p, j) => {
    const g = svg.querySelector(`g.ka[data-j="${j}"]`); if (!g) return;
    const els = [...g.querySelectorAll("path")], len = els[0].getTotalLength(), d0 = delay;
    if (p.c === "x") {
      /* Hinweispfeil (gestrichelt) nur einblenden */
      const dur = 350; g.style.opacity = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = `opacity ${dur}ms ease ${d0}ms`; g.style.opacity = 1; }));
      const mark = marks.find(([q]) => g.contains(q));
      if (mark) setTimeout(() => mark[0].isConnected && mark[0].setAttribute("marker-end", mark[1]), d0);
      delay += dur; return;
    }
    const dur = Math.max(160, len * 3);
    els.forEach(el => { el.style.strokeDasharray = len; el.style.strokeDashoffset = len; });
    requestAnimationFrame(() => requestAnimationFrame(() => els.forEach(el => { el.style.transition = `stroke-dashoffset ${dur}ms linear ${d0}ms`; el.style.strokeDashoffset = 0; })));
    const mark = marks.find(([q]) => g.contains(q));
    if (mark) setTimeout(() => mark[0].isConnected && mark[0].setAttribute("marker-end", mark[1]), d0 + dur);
    delay += dur;
  });
  return delay;
}
