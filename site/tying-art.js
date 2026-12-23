"use strict";
/* Fliegen binden: eigene schematische Zeichnungen für Werkzeug, Haken, Proportionen und Techniken.
   Gleicher Stil wie key-art.js: Orange ist der Teil, auf den es ankommt. Öhr immer rechts. */
const TYART = (function () {
  const INK = "#1C2620", BODY = "#D6DED8", DARK = "#4A5A50", HL = "#D9822B", HLF = "rgba(217,130,43,.22)", METAL = "#C3CCD0",
    THR = "#26407E", WOOD = "#C8A26B";
  const ln = (d, c = INK, w = 1.6, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const sh = (d, fill = BODY, c = INK, w = 1.4) => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const el = (cx, cy, rx, ry, fill = BODY, c = INK, w = 1.4) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
  const rect = (x, y, w, h, fill = BODY, c = INK, sw = 1.4, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
  const txt = (x, y, s, a = "middle", size = 8, c = INK, wgt = 600) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" font-weight="${wgt}" fill="${c}" font-family="system-ui,sans-serif">${s}</text>`;
  const f = v => +v.toFixed(1);
  const arrow = (x1, y1, x2, y2, c = HL, w = 1.6) => {
    const a = Math.atan2(y2 - y1, x2 - x1), l = 4.5;
    return ln(`M${x1} ${y1} L${x2} ${y2} M${f(x2 - l * Math.cos(a - 0.5))} ${f(y2 - l * Math.sin(a - 0.5))} L${x2} ${y2} L${f(x2 - l * Math.cos(a + 0.5))} ${f(y2 - l * Math.sin(a + 0.5))}`, c, w);
  };
  /* Haken von der Seite: Öhr rechts, Bogen links, Spitze zeigt zum Öhr */
  const HOOK = "M94 40 L34 40 C 20 40, 18 64, 34 64 C 42 64, 47 60, 49 53";
  const hook = (c = INK) => ln(HOOK, c, 2) + ln("M49 53 L45.5 56.5", c, 1.4) + `<circle cx="97.5" cy="39" r="3.5" fill="none" stroke="${c}" stroke-width="1.8"/>`;
  /* Windungen über einer Strecke des Schenkels */
  const wraps = (x1, x2, step, c = THR, w = 1.3, h = 3.2) => { let d = ""; for (let x = x1; x <= x2; x += step) d += `M${f(x)} ${f(40 - h)} L${f(x - 2)} ${f(40 + h)} `; return ln(d.trim(), c, w); };
  const fuzz = (cx, cy, rx, ry, n, c = DARK) => { let d = ""; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; d += `M${f(cx + Math.cos(a) * rx * .6)} ${f(cy + Math.sin(a) * ry * .6)} L${f(cx + Math.cos(a) * (rx + 2))} ${f(cy + Math.sin(a) * (ry + 2))} `; } return ln(d.trim(), c, 0.8); };

  const ART = {
    /* ---------- Werkzeug ---------- */
    vise: el(52, 74, 30, 4.5, METAL) + rect(49, 30, 6, 44, METAL) + rect(46, 46, 12, 6, DARK) +
      sh("M52 30 L84 19 L86 25 L55 36 Z", METAL) + ln("M60 33 L72 52", INK, 2.2) + el(73, 54, 3, 3, DARK) +
      sh("M84 18 L106 14 L106 17 L86 24 Z", HLF, HL, 1.8) + sh("M86 24 L106 18 L106 21 L86 27 Z", HLF, HL, 1.8) +
      ln("M104 16.5 L113 16.5", INK, 1.6) + `<circle cx="115.3" cy="16.3" r="2.2" fill="none" stroke="${INK}" stroke-width="1.3"/>`,
    bobbin: ln("M30 30 C 40 30, 58 36, 70 40 M30 54 C 40 54, 58 46, 70 44", METAL.replace("C3", "9A"), 2) + ln("M30 30 C 40 30, 58 36, 70 40 M30 54 C 40 54, 58 46, 70 44", INK, 1) +
      rect(30, 30, 22, 24, THR, INK, 1.4, 3) + ln("M33 34 L49 34 M33 38 L49 38 M33 42 L49 42 M33 46 L49 46 M33 50 L49 50", "#3E5AA0", 1) +
      rect(68, 39, 40, 6, HLF, HL, 1.8, 2.5) + ln("M108 42 L118 42", THR, 1.4),
    scissors: `<circle cx="20" cy="30" r="9" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="20" cy="52" r="9" fill="none" stroke="${INK}" stroke-width="2.4"/>` +
      ln("M28 34 L52 41 M28 48 L52 41", INK, 3) +
      sh("M52 39 L86 37.5 L108 39.5 L86 41 L52 42 Z", METAL) + sh("M52 43 L86 42 L108 41.5 L86 44.5 L52 44 Z", METAL) +
      ln("M88 38.5 L108 39.6 M88 43.8 L108 41.6", HL, 2.4) + el(52, 41.5, 2.5, 2.5, DARK),
    pliers: ln("M100 36 C 70 34, 40 26, 26 32 C 16 37, 16 45, 26 50 C 40 56, 70 46, 100 44", INK, 2.4) +
      rect(96, 33, 16, 5, HLF, HL, 1.8, 1.5) + rect(96, 42, 16, 5, HLF, HL, 1.8, 1.5),
    bodkin: sh("M10 35 L50 34 L54 37 L54 43 L50 46 L10 45 L8 40 Z", WOOD) + ln("M14 35 L14 45 M50 34 L50 46 M10 40 L54 40", "#9B7A48", 0.8) +
      ln("M54 40 L96 40", METAL.replace("C3", "8A"), 2.2) + ln("M96 40 L114 40", HL, 2.2),
    stacker: rect(34, 48, 52, 26, METAL, INK, 1.4, 4) + rect(42, 10, 36, 52, HLF, HL, 1.8, 3) +
      ln("M48 58 L46 14 M53 58 L53 12 M58 58 L59 14 M63 58 L64 13 M68 58 L70 15 M73 58 L74 18", WOOD, 1.4) +
      ln("M44 58 L76 58", HL, 2.4),
    whip: rect(10, 37, 40, 8, WOOD, INK, 1.4, 4) + ln("M50 41 L74 41 C 86 41, 92 32, 100 22 L104 20", INK, 1.8) + ln("M100 22 L104 20 L103 26", HL, 2) +
      ln("M74 41 C 86 44, 94 50, 100 56 L106 54", INK, 1.6) + ln("M100 56 L106 54 L103 50", HL, 2) + el(74, 41, 2.5, 2.5, DARK),
    twister: rect(10, 36, 28, 10, WOOD, INK, 1.4, 5) + ln("M38 41 L96 41", INK, 2) + el(64, 41, 4, 9, METAL) +
      ln("M96 41 L104 41 C 112 41, 112 33, 106 33", HL, 2.2),
    clip: `<circle cx="60" cy="40" r="24" fill="none" stroke="${HL}" stroke-width="6" stroke-dasharray="2.2 2.2"/><circle cx="60" cy="40" r="24" fill="none" stroke="${HL}" stroke-width="1"/>` +
      rect(6, 36, 108, 8, METAL, INK, 1.2, 4) + ln("M84 33 C 92 30, 100 28, 112 30", THR, 1.3),
    threader: rect(10, 36, 34, 9, WOOD, INK, 1.4, 4) + ln("M44 40.5 L60 40.5", INK, 1.6) +
      ln("M60 40.5 C 74 34, 96 32, 112 40.5 C 96 49, 74 47, 60 40.5", HL, 1.8) + ln("M86 30 C 96 34, 104 38, 118 40", THR, 1.2),
    brush: rect(8, 37, 46, 7, WOOD, INK, 1.4, 3) + rect(54, 34, 14, 13, METAL) +
      ln("M68 35 L80 33 M68 38 L82 37 M68 41 L82 41 M68 44 L82 45 M68 46 L80 48", HL, 1.4) +
      rect(90, 54, 22, 14, "#E8D9A8", INK, 1.4, 2) + sh("M92 54 L92 46 C 92 42, 110 42, 110 46 L110 54 Z", "#F3E7BE", INK, 1.2),
    gauge: rect(14, 54, 92, 10, METAL, INK, 1.2, 2) + ln("M22 54 L22 58 M32 54 L32 60 M42 54 L42 58 M52 54 L52 60 M62 54 L62 58 M72 54 L72 60 M82 54 L82 58 M92 54 L92 60", HL, 1.4) +
      rect(54, 20, 4, 34, DARK) + ln("M56 30 L36 22 M56 32 L34 30 M56 34 L36 38 M56 32 L78 22 M56 34 L80 30 M56 36 L78 38", "#8A6A3A", 1.1) + ln("M56 14 L56 50", INK, 1.6),
    razor: rect(14, 22, 54, 36, METAL, INK, 1.4, 2) + sh("M26 36 L30 32 L52 32 L56 36 L56 44 L52 48 L30 48 L26 44 Z", "#fff", INK, 1.1) +
      ln("M14 22 L68 22 M14 58 L68 58", HL, 2.4) + rect(80, 28, 26, 24, METAL, INK, 1.4, 6) + el(93, 40, 5, 5, "#fff"),
    helpers: ln("M14 30 L66 38 M14 50 L66 42", INK, 2.4) + ln("M66 38 L74 40 M66 42 L74 40", HL, 2.2) +
      ln("M84 68 C 88 60, 92 54, 95 47 M110 68 C 106 60, 102 54, 99 47", INK, 3.2) + sh("M94 48 L95 26 L99 26 L100 48 Z", METAL) +
      `<circle cx="97" cy="46" r="3" fill="${METAL}" stroke="${INK}" stroke-width="1.2"/>` + ln("M95 26 L99 26", HL, 2.4),

    /* ---------- Techniken ---------- */
    t_start: hook() + ln("M67 37 L60 25", HL, 1.6) + wraps(64, 80, 3) + ln("M64 40 L64 62", THR, 1.3) + rect(60, 62, 8, 12, METAL, INK, 1.2, 2),
    t_tiein: hook() + wraps(44, 80, 3.5) + ln("M84 36 L40 36", HL, 2.6) + arrow(62, 14, 62, 30, HL),
    t_pinch: hook() + wraps(48, 72, 3) + sh("M74 35 L30 33 L30 37 L74 38 Z", HLF, HL, 1.6) + ln("M62 33 C 60 22, 66 22, 64 33", THR, 1.4) + arrow(64, 46, 64, 62, HL),
    t_dub: hook() + wraps(36, 50, 3) + ln("M50 40 L50 70", THR, 1.3) + sh("M48 46 C 46 52, 46 60, 49 66 C 51 60, 54 52, 52 46 Z", "#B79B74", HL, 1.6) +
      ln("M42 58 C 42 52, 58 52, 58 58", INK, 1.3) + arrow(57.6, 56, 58, 59, INK, 1.3),
    t_loop: hook() + wraps(36, 50, 3) + ln("M48 40 L44 70 M52 40 L56 70", THR, 1.3) + ln("M45.5 48 L54.5 48 M45 54 L55 54 M44.5 60 L55.5 60 M44.5 66 L55.5 66", "#B79B74", 2.6) +
      ln("M44 70 C 44 76, 56 76, 56 70", HL, 2),
    t_collar: hook() + wraps(36, 58, 3) + ln("M66 40 L68 18 M66 40 L62 18", DARK, 1.6) +
      ln("M60 28 L60 52 M63 26 L63 54 M70 26 L70 54 M73 28 L73 52", HL, 1.3) + ln("M57 30 L76 50 M76 30 L57 50", HL, 0.9),
    t_palmer: hook() + sh("M84 37 L36 37 L36 43 L84 43 Z", "#3A3A30", INK, 1) +
      [42, 52, 62, 72, 82].map(x => ln(`M${x} 37 L${x - 6} 27 M${x} 37 L${x - 2} 26 M${x} 43 L${x - 6} 53 M${x} 43 L${x - 2} 54`, HL, 1.1)).join("") + ln("M36 37 L86 43", HL, 1.4),
    t_para: hook() + wraps(36, 80, 4) + rect(64, 14, 5, 26, "#F1F1F1", INK, 1.2, 1.5) +
      ln("M66.5 32 L46 30 M66.5 32 L52 26 M66.5 32 L60 24 M66.5 32 L74 24 M66.5 32 L82 26 M66.5 32 L88 30 M66.5 32 L56 34 M66.5 32 L78 34", HL, 1.3),
    t_rib: hook() + sh("M84 37 L36 37 L36 43 L84 43 Z", "#9AA79F", INK, 1) + ln("M40 43 L44 37 M46 43 L50 37 M52 43 L56 37 M58 43 L62 37 M64 43 L68 37 M70 43 L74 37 M76 43 L80 37", DARK, 0.8) +
      ln("M42 37 L48 43 M54 37 L60 43 M66 37 L72 43 M78 37 L84 43", HL, 2),
    t_stack: rect(44, 50, 32, 22, METAL, INK, 1.4, 4) + rect(48, 12, 24, 44, HLF, HL, 1.6, 3) +
      ln("M52 54 L51 16 M56 54 L56 14 M60 54 L61 16 M64 54 L65 15 M68 54 L68 18", WOOD, 1.4) + ln("M50 54 L70 54", HL, 2.4) + arrow(92, 24, 92, 44, INK, 1.4) + arrow(92, 44, 92, 24, INK, 1.4),
    t_bead: hook() + ln("M36 37 L86 37", "#7A7F80", 0) + [40, 44, 48, 52, 56, 60, 64, 68, 72, 76].map(x => el(x, 40, 1.8, 4, "#7A7F80", INK, 0.8)).join("") +
      el(88, 40, 6, 6.5, "#E3B54A", HL, 2),
    t_eyes: hook() + wraps(56, 84, 3.5) + rect(64, 31, 12, 4, METAL, INK, 1) + el(64, 33, 4, 4.5, METAL) + el(76, 33, 4, 4.5, METAL) +
      ln("M62 30 L78 44 M78 30 L62 44", HL, 1.8),
    t_whip: hook() + wraps(36, 80, 3.5) + ln("M84 36.5 L92 36.5 M84 43.5 L92 43.5", HL, 2) + wraps(85, 92, 1.8, HL, 1.6) + ln("M92 40 L100 62", THR, 1.2),
    t_break: hook() + wraps(36, 62, 3.5) + ln("M60 41 L60 52", THR, 1.3) +
      ln("M58 52 C 57 60, 52 66, 56 72 C 59 76, 63 76, 65 72 C 68 66, 63 60, 62 52", INK, 1.8) + rect(57, 50, 6, 4, HLF, HL, 1.4, 1) +
      wraps(48, 80, 3, HL, 1.6) + ln("M80 40 L82 64", HL, 1.3) + rect(78, 64, 8, 10, METAL, INK, 1.2, 2)
  };

  /* Große, beschriftete Zeichnungen */
  function anatomy() {
    const H = "M196 50 L64 50 C 34 50, 30 102, 64 102 C 82 102, 92 94, 96 80";
    return `<svg class="ty-big" viewBox="0 0 260 130" role="img" aria-label="${T("Teile eines Hakens", "Parts of a hook")}">` +
      ln(H, INK, 3) + ln("M96 80 L89 87", INK, 2) + `<circle cx="203" cy="48" r="7" fill="none" stroke="${HL}" stroke-width="3"/>` +
      ln("M64 50 L196 50", HL, 3) + ln("M60 50 C 34 50, 30 102, 64 102", HL, 3, ' stroke-dasharray="1 0"') +
      ln("M104 52 L104 78", DARK, 1.2, ' stroke-dasharray="3 3"') + ln("M98 80 L110 80 M98 50 L110 50", DARK, 1.2) +
      txt(203, 30, T("Öhr", "Eye")) + txt(130, 42, T("Schenkel", "Shank")) + txt(24, 80, T("Bogen", "Bend"), "middle") +
      txt(118, 68, T("Öffnung", "Gap"), "start") + txt(98, 76, "", "start") + txt(108, 98, T("Spitze", "Point"), "start") + ln("M106 95 L97 82", DARK, 1) +
      txt(72, 120, T("Widerhaken", "Barb"), "middle") + ln("M78 112 L88 89", DARK, 1) + `</svg>`;
  }
  function proportions() {
    /* Trockenfliege von der Seite. Schenkel 90, Öffnung 20: Schwanz 90, Flügel 90, Hechelfasern 32 */
    const y = 100;
    return `<svg class="ty-big" viewBox="0 0 280 172" role="img" aria-label="${T("Proportionen einer Trockenfliege", "Proportions of a dry fly")}">` +
      ln(`M100 ${y - 1} L10 ${y - 5} M100 ${y} L10 ${y} M100 ${y + 1} L10 ${y + 5}`, "#8A6A3A", 1.4) +
      ln(`M190 ${y} L100 ${y} C 80 ${y}, 78 ${y + 34}, 100 ${y + 34} C 112 ${y + 34}, 118 ${y + 28}, 120 ${y + 20}`, INK, 2.6) + `<circle cx="196" cy="${y - 2}" r="5" fill="none" stroke="${INK}" stroke-width="2.2"/>` +
      sh(`M102 ${y - 5} L150 ${y - 5} L150 ${y + 5} L102 ${y + 5} Z`, "#9AA79F", INK, 1.2) +
      ln(`M160 ${y} L152 ${y - 90} M160 ${y} L168 ${y - 90}`, DARK, 2) +
      ln(`M154 ${y - 30} L154 ${y + 30} M158 ${y - 32} L158 ${y + 32} M162 ${y - 32} L162 ${y + 32} M166 ${y - 30} L166 ${y + 30}`, HL, 1.4) +
      ln(`M10 ${y + 50} L100 ${y + 50} M10 ${y + 46} L10 ${y + 54} M100 ${y + 46} L100 ${y + 54}`, HL, 1.3) + txt(55, y + 66, T("Schwanz", "Tail"), "middle", 9) +
      ln(`M100 ${y + 50} L190 ${y + 50} M190 ${y + 46} L190 ${y + 54}`, DARK, 1.3) + txt(145, y + 66, T("Schenkel", "Shank"), "middle", 9) +
      ln(`M182 ${y} L182 ${y - 90} M178 ${y - 90} L186 ${y - 90}`, DARK, 1.2) + txt(188, y - 70, T("Flügel", "Wing"), "start", 9) + txt(188, y - 59, T("= Schenkel", "= shank"), "start", 9) +
      ln(`M172 ${y} L172 ${y + 32} M168 ${y + 32} L176 ${y + 32}`, HL, 1.3) + txt(206, y + 18, T("Hechel 1,5–2 ×", "Hackle 1.5–2 ×"), "start", 9) + txt(206, y + 29, T("Öffnung", "gap"), "start", 9) +
      ln(`M124 ${y} L124 ${y + 20}`, DARK, 1, ' stroke-dasharray="2 2"') + txt(121, y + 14, T("Öffnung", "gap"), "end", 7.5, DARK, 500) +
      `</svg>`;
  }

  const api = id => ART[id] ? `<svg class="ty-art" viewBox="0 0 120 80" aria-hidden="true" focusable="false">${ART[id]}</svg>` : "";
  api.anatomy = anatomy; api.proportions = proportions;
  return api;
})();
