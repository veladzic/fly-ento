"use strict";
/* Tier bestimmen: eigene schematische Zeichnungen je Merkmal. Kopf immer rechts.
   Orange ist das Merkmal, auf das es ankommt; die Zahl oben links zählt Flügel. */
const KEYART = (function () {
  const INK = "#1C2620", BODY = "#D6DED8", DARK = "#4A5A50", HL = "#D9822B", HLF = "rgba(217,130,43,.22)",
    WING = "rgba(255,255,255,.75)", BLACK = "#2A302C", YEL = "#F2C230";
  const ln = (d, c = INK, w = 1.6, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const sh = (d, fill = BODY, c = INK, w = 1.5) => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const el = (cx, cy, rx, ry, fill = BODY, c = INK, w = 1.5, rot = 0) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ""} fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
  const legs = (arr, c = INK, w = 1.5) => arr.map(d => ln(d, c, w)).join("");
  const flipY = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${x} ${80 - +y}`);
  const both = (arr, c, w) => legs(arr, c, w) + legs(arr.map(flipY), c, w);
  const f = v => +v.toFixed(1);
  const badge = n => `<circle cx="12" cy="12" r="9.5" fill="${HL}"/><text x="12" y="16.6" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${n}</text>`;
  /* Querstreifen in einer Ellipse (Wespe, Schwebfliege) */
  const bands = (cx, cy, rx, ry, xs, w = 3.5) => xs.map(x => { const h = ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) - 0.8; return ln(`M${x} ${f(cy - h)} L${x} ${f(cy + h)}`, BLACK, w); }).join("");
  /* gefiederte Fühler: Linie mit Borsten zu beiden Seiten */
  const plume = (x1, y1, x2, y2, c = INK, n = 6, len = 3.2) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), px = -dy / L * len, py = dx / L * len;
    let d = `M${x1} ${y1} L${x2} ${y2}`;
    for (let i = 1; i <= n; i++) { const x = x1 + dx * i / (n + 1), y = y1 + dy * i / (n + 1); d += ` M${f(x - px)} ${f(y - py)} L${f(x + px)} ${f(y + py)}`; }
    return ln(d, c, 1.1);
  };
  /* Strahlen (Kopffächer der Kriebelmückenlarve) */
  const fan = (cx, cy, a0, a1, n, len, c = HL) => {
    let d = "";
    for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; d += `M${cx} ${cy} L${f(cx + Math.cos(a) * len)} ${f(cy + Math.sin(a) * len)} `; }
    return ln(d.trim(), c, 1.2);
  };
  /* Haarsaum an einer Linie (Ruderbein) */
  const fringe = (x1, y1, x2, y2, n, len, c = HL) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), px = -dy / L * len, py = dx / L * len;
    let d = "";
    for (let i = 1; i <= n; i++) { const x = x1 + dx * i / (n + 1), y = y1 + dy * i / (n + 1); d += `M${f(x)} ${f(y)} L${f(x + px)} ${f(y + py)} `; }
    return ln(d.trim(), c, 0.9);
  };
  /* Haare rund um eine Ellipse */
  const hairs = (cx, cy, rx, ry, n, len = 2.6) => {
    let d = "";
    for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; d += `M${f(x)} ${f(y)} L${f(x + Math.cos(a) * len)} ${f(y + Math.sin(a) * len)} `; }
    return ln(d.trim(), INK, 0.9);
  };

  /* Eintagsfliege von der Seite: Segelflügel und Schwanzfäden */
  const mayfly = hind => legs(["M76 50 L70 58 L64 66", "M80 51 L80 60 L78 68", "M84 50 L92 56 L100 62"]) +
    sh("M74 42 C 60 42, 42 44, 28 33 C 26 34, 25 36, 26 38 C 40 50, 60 52, 74 50 Z") +
    ln("M64 43 L64 51 M56 44 L56 51 M48 43 L48 50 M40 41 L40 47 M33 37 L33 43", DARK, 0.8) +
    ln("M26 36 C 18 32, 10 27, 2 21 M26 37 C 17 36, 9 36, 2 35 M26 38 C 18 41, 10 45, 3 50", HL, 1.8) +
    (hind ? sh("M73 43 C 71 37, 68 34, 64 35 C 65 39, 68 42, 72 45 Z", WING, INK, 1.1) : "") +
    sh("M73 41 C 71 26, 68 14, 62 6 C 74 8, 86 20, 84 41 Z", HLF, HL, 2) + ln("M76 40 L68 14 M80 40 L75 12", HL, 0.7) +
    el(79, 45, 8, 6) + el(90, 44, 4.5, 4.5) + el(91.5, 42.5, 1.8, 1.8, DARK, DARK, 0.5) + ln("M93 41 L99 36", INK, 1);

  const ART = {
    /* ---------- fliegende Insekten ---------- */
    two: both(["M70 35 L74 24 L80 20", "M66 35 L62 24 L58 20", "M74 37 L84 28"]) +
      el(46, 40, 17, 8) + ln("M38 33 L38 47 M46 32 L46 48 M54 33 L54 47", DARK, 0.8) +
      sh("M66 35 C 58 20, 38 10, 24 15 C 26 25, 46 33, 64 38 Z", HLF, HL, 2) + sh(flipY("M66 35 C 58 20, 38 10, 24 15 C 26 25, 46 33, 64 38 Z"), HLF, HL, 2) +
      el(68, 40, 9, 8) + el(82, 40, 6, 7) + el(83, 35.5, 3.5, 3, DARK, INK, 1) + el(83, 44.5, 3.5, 3, DARK, INK, 1) + badge(2),
    may2: mayfly(false) + badge(2),
    four: both(["M70 35 L74 24 L80 20", "M66 35 L62 24 L58 20", "M74 37 L84 28"]) +
      el(44, 40, 20, 6) + ln("M34 34.5 L34 45.5 M42 34 L42 46 M50 34 L50 46", DARK, 0.8) +
      sh("M64 38 C 54 28, 38 25, 28 30 C 32 37, 50 39, 62 40 Z", HLF, HL, 1.8) + sh(flipY("M64 38 C 54 28, 38 25, 28 30 C 32 37, 50 39, 62 40 Z"), HLF, HL, 1.8) +
      sh("M70 36 C 66 22, 56 8, 44 5 C 40 14, 50 28, 66 38 Z", HLF, HL, 1.8) + sh(flipY("M70 36 C 66 22, 56 8, 44 5 C 40 14, 50 28, 66 38 Z"), HLF, HL, 1.8) +
      el(70, 40, 8, 7) + el(83, 40, 5.5, 6) + badge(4),
    beetle: both(["M60 26 L58 16 L52 10", "M70 28 L76 18 L82 14", "M48 26 L42 18 L34 16"]) +
      ln("M93 36 L100 28 L107 26 M93 44 L100 52 L107 54", INK, 1.2) +
      sh("M72 40 C 72 24, 56 20, 40 22 C 24 24, 20 34, 20 40 C 20 46, 24 56, 40 58 C 56 60, 72 56, 72 40 Z", HLF, HL, 2.2) + ln("M20 40 L72 40", HL, 1.5) +
      el(80, 40, 8, 11) + el(91, 40, 5, 6),
    ant: legs(["M61 43 L55 56 L49 66", "M65 44 L65 58 L63 68", "M69 43 L77 56 L85 66"]) +
      el(32, 44, 13, 9) + ln("M44 43 L56 41", INK, 2.4) + el(50, 41, 3, 4.5) + el(65, 40, 10, 5) + el(81, 37, 6.5, 6) +
      ln("M85 32 L90 22 L102 24", INK, 1.3) + ln("M87 41 L92 43", INK, 1.3) + badge(0),
    midge: legs(["M74 47 L68 58 L62 68", "M71 47 L60 56 L50 64"]) + ln("M78 47 L86 39 L92 27", HL, 1.9) +
      sh("M68 43 C 52 42, 32 44, 16 50 C 15 52, 17 54, 20 53 C 34 49, 52 48, 68 48 Z") +
      sh("M72 39 C 60 35, 44 36, 34 40 C 46 42, 60 42, 72 42 Z", WING, INK, 1.1) +
      el(75, 42, 8, 6.5) + el(84, 45, 3.5, 3.5) + plume(86, 43, 101, 35, HL, 6, 3.6),
    crane: legs(["M68 35 L54 50 L30 76", "M70 36 L66 56 L56 78", "M73 36 L80 56 L84 78", "M75 35 L90 50 L106 76", "M66 34 L48 44 L20 66", "M72 36 L74 58 L70 78"], HL, 1.5) +
      sh("M70 28 C 58 14, 40 8, 28 10 C 32 16, 52 24, 70 31 Z", WING, INK, 1.1) +
      sh("M66 31 C 52 30, 34 31, 22 34 C 21 35.5, 22.5 37, 25 37 C 36 36, 52 35, 66 35 Z") +
      el(72, 32, 7, 5.5) + el(82, 33, 3.5, 3) + ln("M85 34 L91 36", INK, 1.4),
    bibio: legs(["M64 41 L60 56 L62 72", "M68 42 L68 58 L70 74", "M72 41 L77 56 L82 72"], HL, 3.6) + legs(["M64 41 L60 56 L62 72", "M68 42 L68 58 L70 74", "M72 41 L77 56 L82 72"], BLACK, 1.8) +
      sh("M64 28 C 56 12, 40 6, 30 8 C 34 16, 48 24, 62 31 Z", "rgba(74,90,80,.35)", INK, 1.1) +
      hairs(46, 37, 17, 7, 22) + hairs(67, 34, 9, 8, 12) +
      el(46, 37, 17, 7, BLACK, BLACK) + el(67, 34, 9, 8, BLACK, BLACK) + el(79, 37, 4.5, 4.5, BLACK, BLACK),
    blackfly: legs(["M62 52 L58 62", "M68 53 L68 63", "M74 52 L80 61"]) +
      el(50, 48, 13, 8) + sh("M64 40 C 52 32, 38 33, 30 40 C 40 45, 54 45, 64 44 Z", WING, INK, 1.1) +
      sh("M58 52 C 56 36, 70 27, 80 36 C 84 42, 82 50, 74 53 Z", BODY, HL, 2.2) + el(84, 48, 4.5, 4.5),
    hover: both(["M70 35 L72 27", "M66 35 L62 27", "M74 37 L80 31"]) +
      el(46, 40, 18, 10, YEL, INK, 1.3) + bands(46, 40, 18, 10, [36, 44, 52, 59]) +
      sh("M66 36 C 58 22, 40 16, 30 20 C 32 28, 48 34, 64 38 Z", "rgba(255,255,255,.5)", INK, 1.1) + sh(flipY("M66 36 C 58 22, 40 16, 30 20 C 32 28, 48 34, 64 38 Z"), "rgba(255,255,255,.5)", INK, 1.1) +
      el(68, 40, 9, 8, "#5A4A2A") + el(81, 40, 6, 7, "#5A4A2A") + el(82, 35.5, 4, 3.5, "#9C3D22", INK, 1) + el(82, 44.5, 4, 3.5, "#9C3D22", INK, 1),
    mayfly: mayfly(true),
    caddis: legs(["M62 47 L58 58 L52 66", "M70 47 L70 58 L68 68", "M78 46 L84 56 L92 62"]) +
      sh("M84 38 C 72 24, 42 24, 16 44 C 30 49, 60 49, 84 47 Z", HLF, HL, 2.2) +
      ln("M30 41 L34 38 M42 36 L46 33 M54 33 L58 31 M66 33 L70 31 M38 44 L42 42 M52 42 L56 40 M66 41 L70 39", HL, 0.8) +
      el(89, 43, 4.5, 4.5) + ln("M91 40 C 100 22, 80 12, 24 15 M92 41 C 104 28, 86 20, 34 22", HL, 1.5),
    stone: both(["M78 34 L76 24 L70 18", "M85 34 L87 24 L93 18", "M72 34 L64 26 L58 22"]) +
      ln("M97 37 C 104 30, 110 26, 117 20 M97 43 C 104 50, 110 54, 117 60", INK, 1.2) +
      ln("M24 38 L5 29 M24 42 L5 51", HL, 2.2) + el(48, 40, 25, 6) +
      sh("M78 33 L24 34 C 16 35, 16 45, 24 46 L78 47 Z", "#F7E2CB", HL, 2.2) + ln("M22 40 L78 40", HL, 1) +
      el(84, 40, 6.5, 7) + el(94, 40, 5.5, 6),
    dragon: sh("M66 37 C 60 24, 54 10, 50 4 C 56 3, 64 18, 70 37 Z", WING, INK, 1.1) + sh(flipY("M66 37 C 60 24, 54 10, 50 4 C 56 3, 64 18, 70 37 Z"), WING, INK, 1.1) +
      sh("M72 37 C 74 24, 80 10, 87 4 C 91 6, 84 22, 76 37 Z", WING, INK, 1.1) + sh(flipY("M72 37 C 74 24, 80 10, 87 4 C 91 6, 84 22, 76 37 Z"), WING, INK, 1.1) +
      sh("M64 38 L12 38.6 C 8 39, 8 41, 12 41.4 L64 42 Z", BODY, HL, 2) + ln("M20 38.5 L20 41.5 M28 38.4 L28 41.6 M36 38.3 L36 41.7 M44 38.2 L44 41.8 M52 38.1 L52 41.9", DARK, 0.8) +
      el(70, 40, 8, 6.5) + el(87, 40, 3, 4) + el(82, 35.5, 5.5, 5, HLF, HL, 2) + el(82, 44.5, 5.5, 5, HLF, HL, 2),
    moth: sh("M62 39 C 52 30, 36 30, 28 36 C 32 40, 48 40, 62 40 Z", HLF, HL, 1.6) + sh(flipY("M62 39 C 52 30, 36 30, 28 36 C 32 40, 48 40, 62 40 Z"), HLF, HL, 1.6) +
      sh("M66 37 C 60 22, 52 10, 42 6 C 32 10, 30 22, 38 30 C 46 35, 56 37, 66 38 Z", HLF, HL, 1.8) + sh(flipY("M66 37 C 60 22, 52 10, 42 6 C 32 10, 30 22, 38 30 C 46 35, 56 37, 66 38 Z"), HLF, HL, 1.8) +
      [[46, 16], [41, 23], [52, 22], [48, 29], [56, 30]].map(([x, y]) => el(x, y, 1.6, 1.6, HL, HL, 0.5) + el(x, 80 - y, 1.6, 1.6, HL, HL, 0.5)).join("") +
      el(54, 40, 16, 4.5) + el(70, 40, 6, 5.5) + el(79, 40, 4, 4.5) +
      plume(81, 37, 93, 24) + plume(81, 43, 93, 56) + ln("M83 40 C 92 38, 96 44, 91 47 C 87 49, 85 45, 89 44", HL, 1.6),
    wasp: legs(["M58 46 L52 58 L48 66", "M62 47 L62 60 L60 68", "M66 46 L74 58 L80 66"]) +
      el(32, 45, 15, 9, YEL, INK, 1.3) + bands(32, 45, 15, 9, [24, 31, 38, 44]) + ln("M46 43.5 L53 41", HL, 3.2) +
      el(62, 40, 10, 7, "#3A3A30") + el(78, 40, 6.5, 6.5, "#3A3A30") + ln("M82 35 L90 26 L98 28", INK, 1.3) +
      sh("M62 33 C 52 28, 36 28, 24 33 C 36 36, 50 36, 62 36 Z", "rgba(255,255,255,.6)", INK, 1),
    leafhop: ln("M30 28 C 46 8, 80 8, 98 24", HL, 1.5, ' stroke-dasharray="4 4"') + ln("M91 19 L98 24 L90 27", HL, 1.5) +
      legs(["M70 46 L56 54 L72 58", "M82 46 L84 57", "M76 47 L76 57"]) +
      sh("M86 40 C 78 32, 52 32, 26 42 C 25.5 44, 27 46, 29 46 C 52 47, 74 47, 86 46 Z", HLF, HL, 2.2) + el(90, 43, 4.5, 4.5),
    grass: legs(["M72 48 L70 58 L74 66", "M78 47 L82 58 L86 66"]) + el(50, 44, 26, 8) + ln("M34 37 L34 51 M42 36 L42 52 M50 36 L50 52", DARK, 0.8) +
      sh("M72 38 C 60 34, 42 36, 26 42 C 40 44, 58 44, 72 43 Z", "rgba(255,255,255,.75)", INK, 1.1) +
      sh("M70 36 C 72 33, 80 33, 82 36 L82 50 C 78 52, 72 52, 70 50 Z") + sh("M82 35 C 88 33, 93 38, 92 46 C 91 50, 86 51, 82 50 Z") +
      el(87, 39, 2.5, 3, DARK, DARK, 0.5) + ln("M88 35 L98 26 L106 24", INK, 1.2) +
      ln("M34 31 L56 62 L66 62", HL, 2.2) +
      sh("M66 50 C 60 38, 44 28, 34 27 C 29 27, 29 33, 33 35 C 44 40, 54 48, 60 55 C 63 57, 67 54, 66 50 Z", "#F2C9A0", HL, 2),

    /* ---------- Larven und Krebse im Wasser ---------- */
    maynymph: both(["M68 34 L60 24 L52 20", "M74 34 L74 22 L70 16", "M80 34 L88 26 L96 24"]) + both(["M52 20 L47 20", "M70 16 L67 12.5", "M96 24 L100 20.5"], HL, 1.6) +
      ln("M22 38 L4 28 M22 40 L2 40 M22 42 L4 52", HL, 1.9) +
      [28, 35, 42, 49, 56].map(x => el(x, 32.5, 2.8, 4.6, HLF, HL, 1.2, -25) + el(x, 47.5, 2.8, 4.6, HLF, HL, 1.2, 25)).join("") +
      el(43, 40, 21, 7) + ln("M30 34.5 L30 45.5 M36 33.6 L36 46.4 M42 33.2 L42 46.8 M48 33.3 L48 46.7 M54 34 L54 46", DARK, 0.8) +
      el(72, 40, 9, 8) + el(70, 35, 6, 2.6, DARK, INK, 1, -15) + el(70, 45, 6, 2.6, DARK, INK, 1, 15) +
      el(86, 40, 6, 6.5) + ln("M91 37 L100 31 M91 43 L100 49", INK, 1),
    stonenymph: both(["M66 33 L58 22 L52 18", "M77 31 L77 20 L73 14", "M87 33 L95 22 L101 18"], INK, 2.4) +
      both(["M52 18 L47 17 M52 18 L49 22", "M73 14 L69 12 M73 14 L71 18", "M101 18 L99 14 M101 18 L105 16"], HL, 1.5) +
      ln("M22 38 L4 28 M22 42 L4 52", HL, 2.2) +
      el(42, 40, 21, 9) + ln("M30 32 L30 48 M37 31 L37 49 M44 31 L44 49 M51 31.5 L51 48.5", DARK, 0.8) +
      el(77, 40, 13, 10) + el(73, 34, 5, 2.5, DARK, INK, 1, -20) + el(73, 46, 5, 2.5, DARK, INK, 1, 20) + el(82, 34, 4.5, 2.5, DARK, INK, 1, -20) + el(82, 46, 4.5, 2.5, DARK, INK, 1, 20) +
      el(95, 40, 6.5, 7) + ln("M100 36 C 106 30, 110 26, 117 20 M100 44 C 106 50, 110 54, 117 60", INK, 1.2),
    caddislarva: sh("M10 36 C 10 30, 14 28, 20 28 L 62 30 C 68 30, 70 34, 70 44 C 70 54, 66 56, 62 56 L 20 58 C 14 58, 10 54, 10 50 Z", "#CDBE9F", HL, 2.2) +
      [[20, 36, 4], [30, 34, 3.5], [40, 37, 4.5], [52, 35, 3.5], [61, 38, 3], [18, 48, 4], [28, 46, 4.5], [40, 50, 4], [51, 47, 4], [61, 49, 3.5], [25, 54, 2.5], [47, 55, 2.5]]
        .map(([x, y, r]) => el(x, y, r, r * 0.85, "#B3A27E", "#8C7A58", 0.8)).join("") +
      el(74, 42, 5, 6, "#E8DCC4") + el(80, 41, 4.5, 5.5, "#E8DCC4") + el(87, 41, 5, 5, "#6B5A3A") +
      legs(["M74 47 L72 56 L76 60", "M80 46 L82 56 L86 60", "M85 45 L91 54 L95 56"], HL, 1.9),
    midgelarva: ln("M12 46 C 26 30, 44 58, 62 44 C 76 32, 90 36, 100 45", "#B3261E", 8) + ln("M12 46 C 26 30, 44 58, 62 44 C 76 32, 90 36, 100 45", "#D9574E", 2.6) +
      el(103, 47, 4, 3.5, "#4A2A20", INK, 1) + ln("M94 44 L93 52", HL, 2.8) + ln("M12 48 L8 55 M15 49 L14 56", HL, 2.4),
    blacklarva: el(42, 72, 40, 9, "#B9B3A6", "#8B8478", 1.2) +
      sh("M18 66 C 12 54, 22 44, 34 44 C 48 44, 62 36, 74 26 C 77 26, 79 28, 79 30 C 70 40, 58 52, 44 58 C 36 61, 32 66, 28 68 Z") +
      ln("M30 47 L32 56 M40 45 L40 55 M50 43 L48 52 M60 38 L57 47", DARK, 0.8) +
      fan(83, 22, -110, -20, 7, 11) + fan(85, 26, -30, 50, 7, 11) + el(80, 26, 5, 4.5, "#6B5A3A", INK, 1.2, -35),
    odolarva: legs(["M68 45 L60 56 L54 64", "M72 46 L72 58 L70 66", "M76 45 L84 56 L90 62"]) +
      el(14, 36, 10, 2.6, HLF, HL, 1.3, 16) + el(12, 42, 11, 2.6, HLF, HL, 1.3) + el(14, 48, 10, 2.6, HLF, HL, 1.3, -16) +
      sh("M66 39 C 52 38, 36 39, 24 40 C 22 41, 22 43, 24 44 C 36 45, 52 45, 66 45 Z") +
      el(72, 41, 7.5, 6) + el(66, 37, 8, 2.4, DARK, INK, 1, -6) + el(86, 38, 6, 5.5) + el(88, 35.5, 3, 3, DARK, INK, 1) +
      ln("M80 44 L92 50 L100 45 L102 40", HL, 2.4) + ln("M102 40 L97 39", HL, 1.6),
    gammarus: ln("M18 58 L10 66 M20 60 L16 70", INK, 1.2) +
      legs(["M40 46.5 L35 57", "M47 43.5 L43 55", "M54 41.5 L51 53", "M61 40 L60 52", "M68 39.5 L69 51", "M75 40 L78 51", "M82 41 L87 50"], INK, 1.3) +
      legs(["M33 51 L28 56", "M29.5 54 L24.5 59", "M27 57.5 L22.5 62"], INK, 1.1) +
      sh("M16 58 C 16 28, 56 14, 94 30 C 100 33, 102 40, 98 44 C 84 40, 62 38, 46 44 C 34 49, 26 56, 24 62 Z", "#C9C2A8", HL, 2.2) +
      ln("M30 37 L35 50 M42 29 L46 45 M54 25 L56 41 M66 24 L66 39 M78 25 L77 39 M88 28 L87 40", DARK, 0.8) +
      el(92, 34, 2, 2.5, DARK, DARK, 0.5) + ln("M98 32 C 106 26, 112 20, 118 14 M99 36 C 106 34, 112 32, 118 32", INK, 1.2),
    asellus: both([0, 1, 2, 3, 4, 5, 6].map(i => { const x = 34 + i * 7; return i >= 4 ? `M${x} 30 L${x + 4} 19 L${x + 8} 15` : `M${x} 30 L${x - 4} 19 L${x - 8} 15`; }), HL, 1.6) +
      ln("M27 36 L10 28 L6 30 M27 44 L10 52 L6 50", INK, 1.4) +
      el(56, 40, 30, 12, "#AEB4B0") + [36, 43, 50, 57, 64, 71, 78].map(x => { const h = 12 * Math.sqrt(1 - ((x - 56) / 30) ** 2) - 0.8; return ln(`M${x} ${f(40 - h)} L${x} ${f(40 + h)}`, DARK, 0.8); }).join("") +
      el(89, 40, 6, 7, "#AEB4B0") + ln("M94 36 C 102 30, 110 24, 118 18 M94 44 C 102 50, 110 56, 118 62 M94 38 L102 34 M94 42 L102 46", INK, 1.2),
    bug: `<g transform="translate(-8 17) scale(.6)">` + ln("M50 32 L36 18 L20 8", HL, 2.4) + fringe(36, 18, 20, 8, 6, 3.5) + ln(flipY("M50 32 L36 18 L20 8"), HL, 2.4) + fringe(36, 62, 20, 72, 6, -3.5) +
      both(["M60 32 L62 20 L58 12", "M70 34 L78 28"], INK, 1.4) +
      el(52, 40, 22, 12) + ln("M74 40 L30 40", DARK, 1) + ln("M70 30 C 50 32, 36 36, 31 40", DARK, 0.8) +
      el(78, 40, 6, 8) + el(79, 34.5, 3, 3, DARK, INK, 1) + el(79, 45.5, 3, 3, DARK, INK, 1) + `</g>` +
      ln("M56 40 L45 40", INK, 1.3) +
      [58, 63, 68, 73, 78, 83].map(x => ln(`M${x} 35 L${x - 3} 27 M${x} 45 L${x - 3} 53`, HL, 1.4)).join("") +
      both(["M90 36 L86 28 L82 25", "M95 35 L95 27 L92 23", "M100 36 L104 28 L108 26"], INK, 1.3) +
      el(71, 40, 16, 5.5) + ln("M62 35 L62 45 M68 34.6 L68 45.4 M74 34.6 L74 45.4 M80 35 L80 45", DARK, 0.7) +
      el(95, 40, 7, 5.5) + el(106, 40, 5, 5) + ln("M110 37 L116 34 L117 37 M110 43 L116 46 L117 43", HL, 2)
  };
  return id => ART[id] ? `<svg class="key-art" viewBox="0 0 120 80" aria-hidden="true" focusable="false">${ART[id]}</svg>` : "";
})();
