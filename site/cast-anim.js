"use strict";
/* Würfe animieren: gemeinsames Modul zum Rechnen, Zeichnen und Abspielen.
   Jede Seite liefert nur Daten (spey-data.js, overhead-data.js) und ruft CASTKIT.make(Daten) auf.
   Koordinaten: x quer zum Ziel (+ rechts), y zum Ziel, z Höhe; Einheit etwa eine Rutenlänge / 2,7.
   Keyframe = [Zeit in s, Rute Richtung in Grad (0 = zum Ziel, + = rechts), Rute Höhe in Grad, Schnur, Handversatz].
   Schnur: 15 Zahlen (5 Punkte je x, y, z), 5 Punkte [[x, y, z], …] oder eine Form {l: "W" | "S" | "F" | "B", …},
   die aus der Lage der Rutenspitze berechnet wird (siehe shape). Handversatz [dx, dy, dz] ist optional. */
const CASTKIT = (function () {
  const SRC = document.currentScript?.src || "";
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  /* Farben der flachen Bilder, passend zur 3D-Szene */
  const C = {ink: "#16211E", rod: "#1B2623", sky: "#CFE2EA", hill: "#A6C1B4", wood: "#7D9F87", water: "#2F6E6F", foam: "#A9D2CB", grass: "#93A95A", stone: "#B4AB97", rock: "#8D897E", line: "#FFE13A", lead: "#FFFFFF", fly: "#FF6B35", tipc: "#FF8A2A",
    good: "#46D07F", bad: "#FF6A55", wader: "#7E846F", shirt: "#3F6F7A", skin: "#C29A7C", cap: "#4B5140", quiet: "#4F6660", dark: "#0F2B2B", leaf: "#5E8A3E", bark: "#6B5642"};
  const N = {du: T("Du", "You"), ziel: T("Ziel", "Target"), str: T("Strömung", "Current"), anker: T("Anker", "Anchor"), dl: T("D-Loop", "D-loop"), box: T("Anker-Box", "Anchor box")};
  const VIEW = {hinten: T("Von hinten", "From behind"), seite: T("Von der Seite", "From the side"), oben: T("Von oben", "From above")};
  const f1 = v => v.toFixed(1);
  const Z0 = [0, 0, 0];

  /* ---------- Rechnen ---------- */
  const RAD = Math.PI / 180;
  /* Rutenwinkel (Richtung, Höhe in Grad) als Richtungsvektor; ti kippt das „Oben“ um ti Grad zur Seite der Rutenhand.
     Die Hand bewegt sich etwas mit */
  function dirOf(az, el, ti = 0) {
    const c = Math.cos(el * RAD), s = Math.sin(el * RAD), v = [Math.sin(az * RAD) * c + s * Math.sin(ti * RAD), Math.cos(az * RAD) * c, s * Math.cos(ti * RAD)], n = Math.hypot(...v);
    return v.map(x => x / n);
  }
  /* Feste Schnurpunkte für eine gekippte Rute: alles über Handhöhe kippt mit */
  const tiltPt = (p, ti) => p[2] <= 1.2 ? p : [p[0] + (p[2] - 1.2) * Math.sin(ti * RAD), p[1], 1.2 + (p[2] - 1.2) * Math.cos(ti * RAD)];
  const handOf = (d, o) => [0.22 + 0.28 * d[0] + o[0], 0.1 + 0.3 * d[1] + o[1], 1.2 + 0.3 * d[2] + o[2]];
  const lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  /* Schnurformen aus der Lage der Rutenspitze T:
     W = liegt auf dem Wasser bis zur Fliege (fx, fy); S = gestreckt (g = 1 nach vorne, -1 nach hinten, a = Steigung in Grad);
     T = straff bis zur Fliege (fx, fy, fz), sag = Durchhang in der Mitte (Nymphe an gespannter Schnur);
     F, B = Schlaufe rollt nach vorne oder hinten ab (u = Anteil abgerollt 0 bis 1, h = Schlaufenhöhe, low = Höhe der Fliege beim Abheben);
     der obere Schenkel ist der mit der Fliege, der untere hängt an der Rutenspitze (inv: umgekehrt, wie im Rückwurf des Ovalwurfs).
     tilt kippt die Wurfebene zur Seite (Grad, sonst wie die Rute), x zieht die Schnur seitlich auf diese Linie, L = Schnurlänge,
     az dreht S, F und B um die Rutenspitze (Grad, + = rechts), tail lässt den Fliegenschenkel durchhängen (gekreuzte Schlaufe). */
  function shape(sp, T, G, t0 = 0) {
    if (sp.az) { const c = Math.cos(sp.az * RAD), s = Math.sin(sp.az * RAD); return shape(Object.assign({}, sp, {az: 0}), T, G, t0).map(p => { const x = p[0] - T[0], y = p[1] - T[1]; return [T[0] + x * c + y * s, T[1] - x * s + y * c, p[2]]; }); }
    const L = sp.L || G.L, ti = (sp.tilt ?? t0) * RAD, up = [Math.sin(ti), 0, Math.cos(ti)];
    if (sp.l === "W") {
      const fx = sp.fx ?? G.target[0], fy = sp.fy ?? G.target[1], y0 = T[1] + 1.6;
      return [[T[0] + (fx - T[0]) * 0.12, T[1] + 0.75, T[2] * 0.3]].concat([0, 1, 2, 3].map(i => [T[0] + (fx - T[0]) * (0.25 + 0.25 * i), y0 + (fy - y0) * i / 3, 0]));
    }
    if (sp.l === "T") return [1, 2, 3, 4, 5].map(i => { const u = i / 5, p = lerp(T, [sp.fx, sp.fy, sp.fz || 0], u); p[2] -= (sp.sag || 0) * 4 * u * (1 - u); return p; });
    if (sp.l === "S") {
      const a = (sp.a || 0) * RAD, d = [up[0] * Math.sin(a), (sp.g || 1) * Math.cos(a), up[2] * Math.sin(a)];
      return [1, 2, 3, 4, 5].map(i => { const p = T.map((v, j) => v + d[j] * L * i / 5); if (sp.x != null) p[0] = T[0] + (sp.x - T[0]) * i / 5; return p; });
    }
    const g = sp.l === "F" ? 1 : -1, h = sp.h, run = L - Math.PI * h / 2, A = sp.u * run, dr = sp.drop ?? 0.06;
    const N1 = [T[0] - up[0] * dr * A, T[1] + g * A, T[2] - up[2] * dr * A], iv = sp.inv ? -1 : 1, N2 = [N1[0] + iv * up[0] * h, N1[1], N1[2] + iv * up[2] * h];
    let fall = g > 0 ? (1 - sp.u) * 0.8 : Math.pow(1 - sp.u, 2.5) * (N2[2] - (sp.low ?? 0.25));
    /* Der Fliegenschenkel bleibt über der Rutenspitze, sonst kreuzt er den unteren Schenkel (Tailing Loop) */
    if (!sp.inv && A > 0) { const w = A / (run - A); fall = Math.max(0, Math.min(fall, up[2] * (w < 1 ? (0.6 * h - dr * A) / w : 0.6 * h - dr * (run - A)))); }
    const F = [N2[0], N2[1] - g * (run - A), Math.max(0, N2[2] - fall)];
    if (sp.x != null) N1[0] = N2[0] = F[0] = sp.x;
    const M = lerp(N2, F, 0.5); if (sp.tail) { M[2] -= h + sp.tail; M[0] += 0.06; F[2] = Math.max(0, F[2] - h * 0.55); }
    return [lerp(T, N1, 0.5), N1, N2, M, F];
  }
  /* Keyframe in eine Zeile [Zeit, Richtung x, y, z, 15 Schnurzahlen, Handversatz?]; k[5] = Kippung nur für diesen Keyframe, sonst G.tilt */
  function expand(k, G, tip) {
    if (typeof k[3] !== "object") return [k[0]].concat(dirOf(k[1], k[2]), k.slice(3));
    const ti = k[5] ?? G.tilt ?? 0, ho = k[4] || Z0, d = dirOf(k[1], k[2], ti);
    const pts = Array.isArray(k[3]) ? k[3].map(p => ti ? tiltPt(p, ti) : p) : shape(k[3], tip, G, ti);
    return [k[0]].concat(d, ...pts, ho);
  }
  /* Schläge: Ein Keyframe mit .sk = [von, bis] markiert einen Schlag. Dann biegt sich die Rute, und die Spitze
     läuft gerade von ihrer Lage bei „von“ zu der bei „bis“ (statt im Bogen um die Hand). Die Schnurformen hängen an dieser Spitze. */
  function prep(ks, G, sk) {
    sk = sk || ks.filter(k => k.sk).map(k => k.sk);
    const tmp = ks.map(k => { const o = typeof k[3] === "object"; return [k[0]].concat(dirOf(k[1], k[2], o ? k[5] ?? G.tilt ?? 0 : 0), Array(15).fill(0), o && k[4] || Z0); });
    tmp.sk = sk;
    const K = ks.map(k => expand(k, G, rodAt(tmp, k[0]).tip));
    K.sk = sk;
    return K;
  }
  const cache = new WeakMap();
  /* Monotone kubische Interpolation (Hermite) der Spalte j zur Zeit t */
  function num(K, t, j) {
    let c = cache.get(K); if (!c) { c = {ts: K.map(k => k[0]), v: []}; cache.set(K, c); }
    const ts = c.ts, vs = c.v[j] || (c.v[j] = K.map(k => k[j])), n = ts.length;
    if (t >= ts[n - 1]) return vs[n - 1];
    if (t <= ts[0]) return vs[0];
    let i = 0; while (i < n - 2 && ts[i + 1] <= t) i++;
    const sl = q => (vs[q + 1] - vs[q]) / (ts[q + 1] - ts[q]);
    const mm = q => { if (q <= 0 || q >= n - 1) return 0; const a = sl(q - 1), b = sl(q); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * mm(i) + (3 * u2 - 2 * u3) * vs[i + 1] + (u3 - u2) * h * mm(i + 1);
  }
  function stiffAt(K, t) {
    const a = num(K, t, 1), b = num(K, t, 2), c = num(K, t, 3), n = Math.hypot(a, b, c) || 1, d = [a / n, b / n, c / n];
    const hand = handOf(d, K[0].length > 19 ? [num(K, t, 19), num(K, t, 20), num(K, t, 21)] : Z0);
    return {hand, d, tip: hand.map((v, i) => v + 2.7 * d[i])};
  }
  /* Rute zur Zeit t: hand, tip und c = Kontrollpunkt der gebogenen Rute (liegt auf der Rute, wenn sie gerade ist) */
  function rodAt(K, t) {
    const r = stiffAt(K, t), s = K.sk && K.sk.find(([a, b]) => t > a && t < b);
    if (s) {
      const A = stiffAt(K, s[0]).tip, v = stiffAt(K, s[1]).tip.map((x, i) => x - A[i]), n = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] || 1;
      const u = Math.max(0, Math.min(1, ((r.tip[0] - A[0]) * v[0] + (r.tip[1] - A[1]) * v[1] + (r.tip[2] - A[2]) * v[2]) / n));
      r.tip = A.map((x, i) => x + v[i] * u);
    }
    const L = Math.hypot(...r.tip.map((x, i) => x - r.hand[i]));
    r.c = r.hand.map((x, i) => x + r.d[i] * L * 0.55);
    return r;
  }
  /* deep: die Fliege darf unter die Wasseroberfläche */
  const lineAt = (K, t, deep) => [0, 1, 2, 3, 4].map(i => { const z = num(K, t, 6 + i * 3); return [num(K, t, 4 + i * 3), num(K, t, 5 + i * 3), deep ? z : Math.max(0, z)]; });

  /* Anderes Ufer: Zeile quer spiegeln; Handversatz so, dass die rechte Hand an der linken Schulter landet */
  const mirrorRow = r => {
    const m = r.slice(); m[1] = -m[1];
    for (let i = 4; i < 19; i += 3) m[i] = -m[i];
    if (m.length > 19) m[19] = -0.44 - m[19]; else m.push(-0.44, 0, 0);
    return m;
  };
  /* Texte fürs andere Ufer: links und rechts, Uhrzeigersinn tauschen */
  const LR = {"im Uhrzeigersinn": "gegen den Uhrzeigersinn", "clockwise": "counter-clockwise", rechts: "links", rechte: "linke", rechten: "linken", rechter: "linker", rechtes: "linkes", right: "left"};
  Object.entries(LR).forEach(([a, b]) => { LR[b] = a; [[a, b], [b, a]].forEach(([x, y]) => { LR[x[0].toUpperCase() + x.slice(1)] = y[0].toUpperCase() + y.slice(1); }); });
  const swapLR = x => x.replace(/\b(gegen den Uhrzeigersinn|im Uhrzeigersinn|counter-clockwise|clockwise|[Rr]echt(?:s|e[nrs]?)|[Ll]ink(?:s|e[nrs]?)|[Rr]ight|[Ll]eft)\b/g, w => LR[w] || w);

  /* ---------- Zeichnen ---------- */
  const segs = q => q.slice(1).map((p, i) => {
    const a = q[Math.max(i - 1, 0)], b = q[i], n = q[Math.min(i + 2, q.length - 1)];
    return `C${f1(b[0] + (p[0] - a[0]) / 6)} ${f1(b[1] + (p[1] - a[1]) / 6)} ${f1(p[0] - (n[0] - b[0]) / 6)} ${f1(p[1] - (n[1] - b[1]) / 6)} ${f1(p[0])} ${f1(p[1])}`;
  });
  const smooth = q => `M${f1(q[0][0])} ${f1(q[0][1])}` + segs(q).join("");
  const poly = q => q.map((p, i) => `${i ? "L" : "M"}${f1(p[0])} ${f1(p[1])}`).join("");
  const path = (d, stroke, sw, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${more}/>`;
  const seg = (a, b, sw, c = C.ink) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
  const word = (x, y, s, anchor, fs, bold, fill = "#fff") => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-size="${fs}" font-weight="${bold ? 700 : 600}" fill="${fill}" stroke="${C.dark}" stroke-opacity="0.72" stroke-width="3" stroke-linejoin="round" paint-order="stroke">${esc(s)}</text>`;
  const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true"`}>${body}</svg>`;
  /* Himmel mit Hügeln und Waldrand bis zur Höhe y */
  const land = (w, y) => `<rect width="${w}" height="${y}" fill="${C.sky}"/><path d="M0 ${y}V${f1(y * 0.62)}Q${f1(w * 0.18)} ${f1(y * 0.42)} ${f1(w * 0.36)} ${f1(y * 0.60)}T${f1(w * 0.70)} ${f1(y * 0.56)}T${w} ${f1(y * 0.64)}V${y}Z" fill="${C.hill}"/><path d="M0 ${y}V${f1(y * 0.84)}${Array.from({length: 24}, (_, i) => `L${f1((i + 0.5) * w / 24)} ${f1(y * (0.70 + 0.09 * ((i * 0.618) % 1)))}L${f1((i + 1) * w / 24)} ${f1(y * 0.86)}`).join("")}V${y}Z" fill="${C.wood}"/>`;
  const trail = (K, a, b, P, n = 44) => poly(Array.from({length: n}, (_, i) => P(rodAt(K, a + i / (n - 1) * (b - a)).tip)));
  /* Wellen, die mit der Strömung ziehen */
  function ripples(P, cx, s, w, weit, sw, wide) {
    const R = weit ? 30 : 15, n = weit ? wide[0] : wide[1];
    let o = "";
    for (let i = 0; i < n; i++) {
      const y = 0.9 + ((i * 0.618) % 1) * (weit ? 12.4 : 7.8), len = 0.5 + (i % 3) * 0.35;
      const x = cx - R / 2 + ((((i * 0.7548) % 1) * R + s * w * 2.2) % R + R) % R, a = P([x, y, 0]), b = P([x + len, y, 0]), m = 2 * Math.sin(w * 3 + i);
      o += path(`M${f1(a[0])} ${f1(a[1])}Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + m)} ${f1(b[0])} ${f1(b[1])}`, C.foam, sw, ` stroke-opacity="0.5"`);
    }
    return o;
  }
  const wave = (x0, y0, n, dx, amp, k, w, sw) => path(poly(Array.from({length: n}, (_, i) => [x0 + i * dx, y0 + amp * Math.sin(i * k + w * 4)])), C.foam, sw, ` stroke-opacity="0.8"`);
  /* Du, als Figur in drei Ansichten (lh = Schnurhand) */
  function person(v, x0, h, m = 1, lh = null) {
    if (v === "oben") return `<ellipse cx="${f1(x0)}" cy="252" rx="${13 * m}" ry="${6 * m}" fill="${C.shirt}"/>${lh ? seg([x0 - 7, 251], lh, 4, C.shirt) : ""}${seg([x0 + 10, 251], h, 4, C.shirt)}<path d="M${f1(x0 - 6)} 250C${f1(x0 - 6)} 239 ${f1(x0 + 6)} 239 ${f1(x0 + 6)} 250Z" fill="${C.cap}"/><circle cx="${f1(x0)}" cy="251" r="${5.5 * m}" fill="${C.cap}"/>`;
    if (v === "seite") return `${path("M118 160L115 183M122 160L125 183", C.wader, 5)}<rect x="114" y="142" width="12" height="13" rx="5" fill="${C.shirt}"/><rect x="114" y="151" width="12" height="12" rx="3" fill="${C.wader}"/>${lh ? seg([119, 147], lh, 4, C.shirt) : ""}${seg([121, 146], h, 4, C.shirt)}<circle cx="120" cy="136" r="6" fill="${C.skin}"/><path d="M114 136A6 6 0 0 1 126 134.5H131V136.5Z" fill="${C.cap}"/>`;
    return `${path(`M${f1(x0 - 3.5)} 160L${f1(x0 - 4)} 182M${f1(x0 + 3.5)} 160L${f1(x0 + 4)} 182`, C.wader, 5.5)}<rect x="${f1(x0 - 8)}" y="141" width="16" height="13" rx="5" fill="${C.shirt}"/><rect x="${f1(x0 - 8)}" y="150" width="16" height="12" rx="3" fill="${C.wader}"/>${path(`M${f1(x0 - 7)} 144L${lh ? `${f1(lh[0])} ${f1(lh[1])}` : `${f1(x0 - 11)} 157`}M${f1(x0 + 7)} 144L${f1(h[0])} ${f1(h[1])}`, C.shirt, 4)}<circle cx="${f1(x0)}" cy="134" r="6.5" fill="${C.skin}"/><path d="M${f1(x0 - 6.5)} 135.5A6.5 6.5 0 0 1 ${f1(x0 + 6.5)} 135.5Z" fill="${C.cap}"/>`;
  }
  /* Figur verschieben und skalieren: Punkt a landet auf b; unput rechnet Bildpunkte in die Figur zurück */
  const put = (body, a, b, s) => a[0] === b[0] && a[1] === b[1] && s === 1 ? body : `<g transform="translate(${f1(b[0])} ${f1(b[1])}) scale(${s.toFixed(3)}) translate(${f1(-a[0])} ${f1(-a[1])})">${body}</g>`;
  const unput = (p, a, b, s) => p && [(p[0] - b[0]) / s + a[0], (p[1] - b[1]) / s + a[1]];
  /* Schnur gelb mit dunklem Rand, das letzte Stück ist das Vorfach, orange die Fliege */
  const nym = (p, r) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${C.fly}" stroke="${C.dark}" stroke-opacity="0.5"/>`;
  /* rig = Euronymphen-Vorfach: helles Mono, zweifarbiger Sighter [Anfang, Ende von 122 Teilen], zweite Nymphe */
  const lineArt = (Q, sw, r, rig) => { const d = smooth(Q); if (rig) { const [a, b, n] = rig, l = (b - a) / 2, sig = (c, i) => path(d, c, sw * 1.5, ` pathLength="122" stroke-dasharray="${l} 500" stroke-dashoffset="${-a - l * i}"`); return path(d, C.dark, sw + 1.4, ` stroke-opacity="0.45"`) + path(d, C.lead, sw * 0.8) + sig("#ff4f9a", 0) + sig("#d8f03a", 1) + nym(lerp(Q[4], Q[5], n / 122 * 5 - 4), r * 0.75) + nym(Q[5], r); } return path(d, C.dark, sw + 2, ` stroke-opacity="0.45"`) + path(d, C.line, sw) + path(`M${f1(Q[4][0])} ${f1(Q[4][1])}` + segs(Q)[4], C.lead, sw * 0.9) + nym(Q[5], r); };
  /* Rute von der Hand h über den Kontrollpunkt c zur Spitze e, gebogen während eines Schlags */
  const rod = (h, c, e, sw) => path(`M${f1(h[0])} ${f1(h[1])}Q${f1(c[0])} ${f1(c[1])} ${f1(e[0])} ${f1(e[1])}`, C.rod, sw);
  const rodLine = (Q, h, c, m, sw, rig) => lineArt(Q, sw[0] * m, sw[1] * m, rig) + rod(h, c, Q[0], sw[2] * m);

  /* ---------- Abspielen ---------- */
  const live = [];
  let raf = 0, last = 0, acc = 0;
  function loop(now) {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; acc += dt;
    const run = live.filter(W => W.vis && W.on);
    run.forEach(W => W.adv(dt));
    /* SVG-Bilder mit 30 Bildern je Sekunde, 3D (W.fast) so flüssig, wie das Gerät kann */
    const due = acc >= 1 / 30; if (due) acc = 0;
    run.forEach(W => { if (W.on && (W.fast || due)) W.draw(); });
    if (run.length) raf = requestAnimationFrame(loop); else last = 0;
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
  /* Es gibt nur eine 3D-Bühne. Wer zeichnet, bekommt sie; das andere Bild bleibt als Standbild stehen (held).
     Beim Scrollen läuft das Bild, von dem am meisten zu sehen ist; was jemand selbst gestartet hat (pri), behält den Vorrang, solange es zu sehen ist */
  let stageW = null;
  const hold = W => { if (W.on) { W.on = false; W.held = true; W.btns(); } };
  const take = W => { const o = stageW; if (o === W) return; stageW = W; if (o && o.freeze) { o.freeze(); hold(o); } };
  function settle() {
    const c = live.filter(W => W.freeze && W.vis && (W.on || W.held)); if (!c.length) return;
    const rank = W => W.pri ? 1e6 : W.area * (W === stageW ? 1.2 : 1), best = c.reduce((a, b) => rank(b) > rank(a) ? b : a);
    c.forEach(W => { if (W !== best) hold(W); }); if (best.held) { best.held = false; best.on = true; best.btns(); kick(); }
  }
  const io = new IntersectionObserver(es => { es.forEach(e => {
    const W = e.target._sp; W.vis = e.isIntersecting; W.area = e.intersectionRect.height; if (!W.vis) W.pri = false;
    if (W.vis) { if (!W.ready) { W.ready = true; W.init(); } kick(); }
  }); settle(); }, {rootMargin: "0px 0px 80px", threshold: [0, 0.2, 0.4, 0.6, 0.8, 1]});

  const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICO = {play: ico(`<path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8c.6-.4.6-1.2 0-1.6l-10-6.8C8.9 3.9 8 4.4 8 5.2Z"/>`), pause: ico(`<rect x="6" y="4.500" width="4.200" height="15" rx="1.200"/><rect x="13.800" y="4.500" width="4.200" height="15" rx="1.200"/>`),
    prev: ico(`<path d="M17 5.600v12.800c0 .8-.9 1.300-1.600.8L7.500 13v5.500h-2.500v-13h2.500V11l7.900-6.200c.7-.5 1.600 0 1.600.8Z"/>`), next: ico(`<path d="M7 5.600v12.800c0 .8.9 1.300 1.600.8L16.500 13v5.500H19v-13h-2.500V11L8.600 4.800C7.900 4.300 7 4.800 7 5.600Z"/>`)};
  const badge = () => `<span class="spy-badge">${esc(T("Fortgeschritten", "Advanced"))}</span>`;
  const btn = (label, act, extra = "") => `<button type="button" class="spy-btn" data-act="${act}"${extra}>${esc(label)}</button>`;
  const playBtn = () => btn(T("Pause", "Pause"), "play", ` data-pri="1"`);
  const speedBtns = () => [[0.25, T("Superzeitlupe", "Super slow-mo")], [0.5, T("Zeitlupe", "Slow-mo")], [1, T("Normal", "Normal")]]
    .map(([v, l]) => btn(l, "sp", ` data-v="${v}" aria-pressed="false"`)).join("");
  /* Grundgerüst: Zustand, Tempo, Pause/Abspielen, Sichtbarkeit */
  function base(el, html, o) {
    el.innerHTML = `<div class="spy-w">${html}</div>`;
    const W = Object.assign({root: el.firstChild, vis: false, ready: false, on: !RM.matches, sp: 0.5, t: 0, w: 0, dur: 1, act() {}, adv(dt) { this.t += dt * this.sp; if (this.t > this.dur) this.t = 0; this.w += dt * this.sp; }}, o);
    W.btns = function () {
      const p = W.root.querySelector('[data-act="play"]'); if (p) { const x = W.on ? T("Pause", "Pause") : T("Abspielen", "Play"); if ("ico" in p.dataset) { p.innerHTML = W.on ? ICO.pause : ICO.play; p.setAttribute("aria-label", x); p.title = x; } else p.textContent = x; }
      W.root.querySelectorAll('[data-act="sp"]').forEach(b => b.setAttribute("aria-pressed", +b.dataset.v === W.sp));
    };
    W.sync = () => { W.btns(); if (W.ready) W.draw(); };
    W.root.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      const a = b.dataset.act;
      W.held = false; live.forEach(x => { x.pri = x === W; }); if (a === "play") { W.on = !W.on; W.started = true; if (W.onplay) W.onplay(); if (W.on) kick(); }
      else if (a === "sp") W.sp = +b.dataset.v;
      else W.act(a, b);
      W.sync();
    });
    W.root._sp = W; live.push(W); io.observe(W.root);
    W.sync();
    return W;
  }

  /* ---------- Eine Seite: Daten D, Bildmaße D.geo ---------- */
  function make(D) {
    const G = D.geo;
    /* Spey: gemeinsamer Schluss jedes Wurfs aus ks, also D-Loop, Vorschwung, Landung, danach treibt die Schnur ab */
    const loopD = (t, fx, fy) => [t, 165, 62, 1.05, -2.2, 3.1, 1.35, -2.5, 1.9, 1.5, -1.5, 0.7, fx * 0.7 + 0.45, fy - 1.7, 0.03, fx, fy, 0];
    const fwd = (t, fx, fy) => [Object.assign([t + 0.4, 3, 60, 0.7, 0.5, 3.5, 1.1, -0.9, 2.8, 1.4, -1, 1.5, fx * 0.5 + 0.75, 0.3, 0.35, fx, fy, 0], {sk: [t, t + 0.4]}),
      [t + 0.7, 2, 58, 0.4, 3.2, 3.95, 0.5, 4.8, 4, 0.7, 5.2, 3.5, 0.9, 4, 3.1, 1.1, 2.6, 2.8],
      [t + 1.15, 2, 52, 0.3, 3.2, 3.4, 0.3, 4.6, 3.2, 0.3, 5.9, 3, 0.3, 7.1, 2.8, 0.3, 8.2, 2.6], [t + 1.9].concat(D.land), [t + 2.7].concat(D.land)];
    const built = {};
    /* mir = anderes Ufer: alles quer gespiegelt, die Rute bleibt in der rechten Hand (über die linke Schulter) */
    function cast(id, hold = 0, mir = false) {
      const key = id + ":" + hold + (mir ? ":m" : ""); if (built[key]) return built[key];
      const c = D.casts[id], s = c.s || 0, Gc = c.tilt != null ? Object.assign({}, G, {tilt: c.tilt}) : G;
      let K, f = c.f;
      if (c.k) K = prep(c.k, Gc);
      else { const t = c.d + hold; K = prep(c.ks.concat([loopD(c.d, c.fx, c.fy)], hold ? [loopD(t, c.fx, c.fy)] : [], fwd(t, c.fx, c.fy)), G); f = t + 0.4; }
      const e = K[K.length - 1][0];
      const o = {id, name: c.name, s, vs: c.vs, a: c.a, d: c.d, f, e: c.e ?? (s && !c.k ? e : Infinity), k: K, st: c.st, src: c,
        cx: c.cx ?? (s < 0 ? -1.9 : s > 0 ? 2.3 : 0.6), hl: c.hl, tr: c.tr, lab: c.lab, deep: c.deep, tree: c.tree, rock: c.rock, branch: c.branch, target: c.target || G.target, tv: c.tv};
      if (s && !c.k) {
        const rest = K[0].slice(1);
        o.k = K.concat(prep([[e + 1.1, s * 35, 8, s * 2.3, 3.6, 0.4, s * 3, 4.5, 0, s * 3.5, 5.5, 0, s * 3.8, 6.4, 0, s * 3.9, 7.3, 0],
          [e + 2.2, s * 60, 8, s * 3.5, 2.3, 0.4, s * 4.5, 2.9, 0, s * 5.4, 3.6, 0, s * 6.2, 4.2, 0, s * 6.9, 4.9, 0]], G), [[e + 3.4].concat(rest), [e + 3.9].concat(rest)]);
        o.k.sk = K.sk;
        o.st = c.st.concat([[e, D.drift]]);
      }
      o.dur = o.k[o.k.length - 1][0];
      if (mir) Object.assign(o, {mir, s: -s, cx: -o.cx, target: [-o.target[0], o.target[1]], k: Object.assign(o.k.map(mirrorRow), {sk: o.k.sk}), st: o.st.map(([t, x]) => [t, swapLR(x)])});
      return (built[key] = o);
    }
    /* Spickzettel: Spey nur Rutenwinkel bis zum D-Loop, danach Vorschwung; sonst der ganze Wurf bis f */
    function cheatCast(id) {
      const c = D.casts[id];
      if (c.k) { const b = cast(id); return {name: c.name, bank: c.bank, s: b.s, cv: c.cv || "hinten", sweep: c.sweep || 0, pre: c.f, end: c.f, dur: c.f + 1.2, k: b.k}; }
      const ks = c.ks.map(k => k.slice(0, 3)).concat([[c.d, 165, 62], [c.d + 0.4, 3, 60], [c.d + 1.4, 3, 60]]);
      return {name: c.name, bank: c.bank, s: c.s, sb: !!c.sb, cv: "hinten", sweep: c.sweep, pre: c.d, end: c.d + 0.4, dur: c.d + 1.4, k: prep(ks, G, [[c.d, c.d + 0.4]])};
    }

    /* Blickwinkel: oben (Draufsicht), seite (Ziel rechts), hinten (Perspektive hinter dir) */
    function proj(v, cx, sy = G.side.gy, hy = G.back.hy) {
      const S = G.side, B = G.back, TP = G.top;
      return p => {
        const x = p[0], y = p[1], z = p[2];
        if (v === "oben") return [180 + (x - cx) * TP.k, TP.y - y * TP.k];
        if (v === "seite") return [S.x + y * S.k, sy - z * S.k];
        const k = B.f / (y + B.d);
        return [B.cx + (x - cx) * k, hy + ((B.ch || 5) - z) * k];
      };
    }

    /* Standardbild für Player und Wurf-Animationen. o.small = Phasenbild, o.from = Start der Spur */
    function scene(c, t, view, w, o = {}) {
      const S = G.side, B = G.back, TP = G.top;
      const small = !!o.small, m = small ? 2.2 : 1, ob = view === "oben", se = view === "seite", hi = !ob && !se;
      const cx = c.cx, P = proj(view, cx), r = rodAt(c.k, t), q = [r.tip].concat(lineAt(c.k, t, c.deep)), Q = q.map(P);
      const W = ob ? 360 : S.w, H = ob ? 340 : S.h;
      const h = P(r.hand), fly = Q[5], zi = P([c.target[0], c.target[1], 0]), x0 = P(Z0)[0];
      const back = r.tip[1] < 0, a0 = o.from ?? c.tr ?? 0, b0 = Math.max(a0, Math.min(t, c.f));
      const az = c.src && c.src.az, an = az ? t >= az[0] && t <= az[1] : t >= c.a && t <= c.f, dl = t > c.d - 0.15 && t < c.d + 0.3, d2 = Q[2], rute = rodLine(Q, h, P(r.c), m, [2.5, 4, 3], c.src && c.src.rig);
      const al = c.src && c.src.along, sx = al ? P([c.src.shore, 0, 0])[0] : 0;
      let s = al && ob ? `<rect width="360" height="340" fill="${C.water}"/><rect width="${f1(sx)}" height="340" fill="${C.grass}"/><rect x="${f1(sx - TP.k * 0.6)}" width="${f1(TP.k * 0.6)}" height="340" fill="${C.stone}"/>`
        : al ? land(W, se ? S.gy : B.bg[0]) + (se ? `<rect y="${S.gy}" width="${W}" height="${H - S.gy}" fill="${C.water}"/>` : `<rect y="${B.bg[0]}" width="${W}" height="${H - B.bg[0]}" fill="${C.water}"/><path d="M0 ${B.bg[0]}L${f1(P([c.src.shore, 60, 0])[0])} ${B.bg[0]}L${f1(P([c.src.shore, -6, 0])[0])} ${H}H0Z" fill="${C.grass}"/>`)
        : ob ? `<rect width="360" height="${TP.bank}" fill="${C.water}"/><rect y="${TP.bank}" width="360" height="${340 - TP.bank}" fill="${C.grass}"/><rect y="${TP.bank}" width="360" height="${f1(TP.k * 0.9)}" fill="${C.stone}"/>`
        : se ? land(W, S.gy) + `<rect y="${S.gy}" width="${S.bank}" height="${H - S.gy}" fill="${C.grass}"/><rect x="${f1(S.bank - S.k)}" y="${S.gy}" width="${f1(S.k)}" height="${H - S.gy}" fill="${C.stone}"/><rect x="${S.bank}" y="${S.gy}" width="${W - S.bank}" height="${H - S.gy}" fill="${C.water}"/>`
        : land(W, B.bg[0]) + `<rect y="${B.bg[0]}" width="${W}" height="${B.bg[1] - B.bg[0]}" fill="${C.stone}"/><rect y="${B.bg[1]}" width="${W}" height="${B.bg[2] - B.bg[1]}" fill="${C.water}"/><rect y="${B.bg[2]}" width="${W}" height="${H - B.bg[2]}" fill="${C.grass}"/><rect y="${B.bg[2]}" width="${W}" height="${f1((H - B.bg[2]) * 0.4)}" fill="${C.stone}"/>`;
      if (!small && !(al && !se)) s += se ? wave(S.bank, S.gy + 1, 26, (W - S.bank + 10) / 26, 1.4, 0.8, w, 1.25) : ripples(P, cx, c.s, w, hi, 1.25, [46, 28]);
      /* Hindernisse: Baum hinter dir (tree = [y, Kronenbreite, Höhe]), Ast über dem Wasser (branch = [y von, y bis, Höhe]) */
      if (c.tree && (se || ob)) {
        const [ty, tw, th] = c.tree, p = P([0, ty, 0]), k = se ? S.k : TP.k, r = tw * k / 2, trunk = C.bark;
        if (se) {
          const cy = p[1] - (th - tw / 2) * k;
          s += `<path d="M${f1(p[0] - 0.22 * k)} ${f1(p[1])}L${f1(p[0] - 0.12 * k)} ${f1(cy)}H${f1(p[0] + 0.12 * k)}L${f1(p[0] + 0.22 * k)} ${f1(p[1])}Z" fill="${trunk}"/>` +
            `<g fill="${C.leaf}">${[[0, -0.3, 0.75], [-0.42, 0.12, 0.68], [0.42, 0.12, 0.68], [0, 0.3, 0.7]].map(([dx, dy, f]) => `<circle cx="${f1(p[0] + dx * r)}" cy="${f1(cy + dy * r)}" r="${f1(f * r)}"/>`).join("")}</g>`;
        } else s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${C.leaf}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.22 * k)}" fill="${trunk}"/>`;
      }
      /* Stein im Wasser (rock = [x, y, Radius]), in allen Ansichten */
      if (c.rock) {
        const [rx0, ry0, rr] = c.rock, p = P([rx0, ry0, 0]), rx = se ? rr * S.k : Math.abs(P([rx0 + rr, ry0, 0])[0] - p[0]), ry = ob ? rx : Math.abs(p[1] - P([rx0, ry0, 0.3])[1]);
        s += ob ? `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rx)}" ry="${f1(ry * 0.8)}" fill="${C.rock}"/>`
          : `<path d="M${f1(p[0] - rx)} ${f1(p[1])}A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(p[0] + rx)} ${f1(p[1])}Z" fill="${C.rock}"/>`;
      }
      if (c.branch && se) {
        const [y0, y1, z] = c.branch, a = P([0, y1 + 1.5, z + 2.6]), b = P([0, y0, z]);
        s += path(`M${f1(a[0])} ${f1(a[1])}Q${f1(a[0] - 12)} ${f1(b[1])} ${f1(b[0])} ${f1(b[1])}`, C.bark, 5 * m) + `<g fill="${C.leaf}">${Array.from({length: 13}, (_, i) => `<ellipse cx="${f1(b[0] + (a[0] - b[0]) * i / 13 * 0.7 + 5 * Math.sin(i * 5))}" cy="${f1(b[1] - i * i * 0.35 + 5 * Math.cos(i * 7))}" rx="${5.5 * m}" ry="${3.2 * m}" transform="rotate(${i * 47 % 180} ${f1(b[0] + (a[0] - b[0]) * i / 13 * 0.7)} ${f1(b[1] - i * i * 0.35)})"/>`).join("")}</g>`;
      }
      s += `<ellipse cx="${f1(zi[0])}" cy="${f1(zi[1])}" rx="10" ry="${ob ? 10 : 4}" fill="none" stroke="${C.fly}" stroke-width="${2 * m}"/>`;
      if (c.src && c.src.rule) s += c.src.rule.map(([ax, ay, bx, by, col]) => path(poly([P([ax, hi ? Math.max(ay, -5) : ay, 0]), P([bx, by, 0])]), col || "#fff", 2 * m, ` stroke-dasharray="${8 * m} ${7 * m}" stroke-opacity="0.9"`)).join("");
      s += path(trail(c.k, a0, b0, P), C.tipc, 2 * m, ` stroke-opacity="${t > c.e ? 0.2 : 0.95}"`);
      if (hi) s += path(smooth(q.map(p => P([p[0], p[1], 0]))), C.dark, 2, ` stroke-opacity="0.3"`);
      if (an) s += path(poly(Q.slice(4)), C.good, 11, ` stroke-opacity="0.65"`);
      /* Schnurhand beim Doppelzug: hl = [[Zeit, 0 an der Rutenhand bis 1 an der Hüfte], …] */
      let lh = null;
      if (c.hl) {
        lh = P(lerp([r.hand[0] - 0.3, r.hand[1] + 0.1, r.hand[2] - 0.25], [0.05, 0.7, 0.55], num(c.hl, t, 1)));
        s += seg(P(lerp(r.hand, r.tip, 0.22)), lh, 1.5 * m, c.src && c.src.rig ? C.lead : C.line);
      }
      if (!back) s += rute;
      let pa = [0, 0], pb = [0, 0], sc = 1;
      if (se) { pa = [120, 182]; pb = [S.x, S.gy]; sc = S.k / 27; }
      else if (ob) { pa = [x0, 252]; pb = [x0, TP.y + 2]; sc = TP.k / 28; }
      else if (hi) { pa = [x0, 182]; pb = [x0, B.hy + (B.ch || 5) * 28]; }
      s += put(person(view, x0, unput(h, pa, pb, sc), m, unput(lh, pa, pb, sc)), pa, pb, sc);
      if (back) s += rute;
      if (!small) {
        const fs = 12.5;
        s += ob ? word(x0 - 24 * sc, TP.y + 26 * sc, N.du, "middle", fs, 1) : word(se ? S.x : x0, se ? S.gy + 20 : B.hy + (B.ch || 5) * 28 + 18, N.du, "middle", fs, 1);
        s += ob ? word(zi[0] + 15, zi[1] + 4, N.ziel, "start", fs) : word(zi[0], se ? S.gy + 20 : zi[1] - 9, N.ziel, "middle", fs);
        if (al && ob && !small) s += word(340, 180, N.str, "end", fs) + path("M322 120V160l-5 -8M322 160l5 -8", "#fff", 2.5); else if (c.s && ob) s += word(c.s < 0 ? 344 : 16, 49, N.str, c.s < 0 ? "end" : "start", fs);
        if (c.s && !se && !al) s += path(c.s < 0 ? `M${W - 16} 0H${W - 56}l6 -4M${W - 56} 0l6 4` : "M16 0H56l-6 -4M56 0l-6 4", "#fff", 2.5, ` transform="translate(0 ${ob ? 30 : B.bg[2] - 13})"`);
        /* Anker-Beschriftung auf der Seite der Fliege, die vom Körper weg zeigt */
        const sl = fly[0] < x0;
        if (an) s += word(az && se ? Math.max(62, fly[0]) : fly[0] + (se ? 0 : sl ? -10 : 10), se ? S.gy + 20 : fly[1] - 4, az ? az[2] : N.anker, se ? "middle" : sl ? "end" : "start", fs);
        if (dl) s += word(d2[0] + (se ? -8 : 10), d2[1] + 4, N.dl, se ? "end" : "start", fs);
        /* Beschriftungen aus den Daten: lab = [{t: [von, bis], i: Punkt (0 = Rutenspitze, 5 = Fliege, auch dazwischen) oder at: hand | lh, o: Versatz, txt, v: nur in dieser Ansicht, dx, dy, a}] */
        (c.lab || []).forEach(L => {
          if (t < L.t[0] || t > L.t[1] || ((L.v || L.only) && (L.v || L.only) !== view)) return;
          const i = L.i || 0, j = Math.floor(i), q = L.o, p = L.at === "hand" ? h : L.at === "lh" ? lh || h : L.at ? Q[0] : lerp(Q[j], Q[Math.min(5, j + 1)], i - j);
          s += word(p[0] + (L.dx ?? (q ? q[0] : 10)), p[1] + (L.dy ?? (q ? q[1] : -8)), L.txt, L.a || (q ? "middle" : "start"), fs, 1);
        });
      }
      return svg(W, H, small ? "" : D.aria + " · " + VIEW[view], s);
    }

    /* Spickzettel: Bahn der Rutenspitze, von hinten (cv = "hinten") oder von der Seite (cv = "seite") */
    function cheatTile(c, t, w) {
      const sv = c.cv === "seite", A = [120, 182], B = [150, 216], sc = 40 / 27;
      const P = sv ? p => [150 + p[1] * 40, 216 - p[2] * 40] : p => { const k = 560 / ((c.sb ? p[0] : p[1]) + 12); return [c.sb ? 190 - p[1] * k : 180 + p[0] * k, 78 + (3 - p[2]) * k]; };
      const r = rodAt(c.k, t), h = P(r.hand), tp = P(r.tip), back = !c.sb && r.tip[1] < 0, st = P(rodAt(c.k, 0).tip), bis = Math.min(t, c.end);
      const spur = (a, b) => b <= a ? "M0 0" : trail(c.k, a, b, P, 80);
      const rute = rod(h, P(r.c), tp, 4) + `<circle cx="${f1(tp[0])}" cy="${f1(tp[1])}" r="5" fill="${C.tipc}"/>`;
      let s = sv ? land(360, 216) + `<rect y="216" width="160" height="34" fill="${C.grass}"/><rect x="160" y="216" width="26" height="34" fill="${C.stone}"/><rect x="186" y="216" width="174" height="34" fill="${C.water}"/>` + wave(186, 217, 18, 10, 1.4, 0.8, w, 1.5)
        /* sb = Blick stromab: links der Fluss, rechts das eigene Ufer */
        : c.sb ? land(360, 158) + `<rect y="158" width="360" height="92" fill="${C.grass}"/><path d="M0 158H176L214 250H0Z" fill="${C.water}"/><path d="M176 158H188L238 250H214Z" fill="${C.stone}"/>`
        : land(360, 152) + `<rect y="152" width="360" height="6" fill="${C.stone}"/><rect y="158" width="360" height="54" fill="${C.water}"/><rect y="212" width="360" height="38" fill="${C.grass}"/><rect y="212" width="360" height="12" fill="${C.stone}"/>`;
      if (!sv) for (let i = 0; i < 9; i++) {
        const y = 164 + i * 5.2, x = (((i * 131 + c.s * w * 46) % 400) + 400) % 400 - 30;
        s += c.sb ? path(`M${f1(20 + i * 16)} ${f1(240 - ((i * 37 + w * 24) % 76))}l3 -9`, C.foam, 1.5, ` stroke-opacity="0.55"`)
          : path(`M${f1(x)} ${f1(y)}q13 ${f1(2.5 * Math.sin(w * 3 + i))} 26 0`, C.foam, 1.5, ` stroke-opacity="0.55"`);
      }
      s += path(spur(0, c.pre), "#fff", 2, ` stroke-opacity="0.75" stroke-dasharray="4 5"`) + `<circle cx="${f1(st[0])}" cy="${f1(st[1])}" r="5" fill="${C.ink}"/>`;
      if (!back) s += rute;
      const F = sv ? [A, B, sc] : [[180, 182], [c.sb ? 190 : 180, 216], 1.65];
      s += put(person(sv ? "seite" : "hinten", 180, unput(h, ...F)), ...F);
      const vor = spur(0, Math.min(bis, c.sweep));
      s += path(vor, C.dark, 6.5, ` stroke-opacity="0.6" stroke-dasharray="2 7"`) + path(vor, C.line, 3.5, ` stroke-dasharray="2 7"`) + path(spur(c.sweep, bis), C.tipc, 4);
      if (back) s += rute;
      return svg(360, 250, T("Bahn der Rutenspitze", "Path of the rod tip") + " · " + c.name, s);
    }

    /* 3D erst laden, wenn ein Bild gebraucht wird; klappt es nicht, bleibt das flache Bild */
    function scripts3() {
      const v = SRC.split("?v=")[1] || "1", need = (n, f) => window[n] ? Promise.resolve() : f();
      return loadThree(v).then(() => need("PERSON", () => loadScript("person3d.js?v=" + v))).then(() => PERSON.ready("none")).then(() => need("CAST3D", () => loadScript("cast3d.js?v=" + v))).then(() => { if (!CAST3D.supported()) throw new Error("WebGL2 fehlt"); });
    }
    const view3 = o => Object.assign({src: f => photo("ufer_" + f + ".webp"), rod: (c, t) => rodAt(c.k, t), line: (c, t) => lineAt(c.k, t, c.deep), num, names: N, bank: G.water}, o);

    /* Player: Wurf wählen, große Szene in 3D (cast3d.js, ohne WebGL das flache Bild), kleines Zweitbild, Zeitleiste mit Schritten.
       Meldet jeden Wechsel als „spy-cast“ (detail.id), die Seite zeigt dazu die passende Anleitung */
    /* title = ein einzelnes Bild (Grundlagen): kein Auswahlfeld, stattdessen eine Überschrift */
    function castWidget(el, ids, title) {
      const list = ids.map(id => cast(id)), views = G.pviews.concat("oben"), first = c => views.includes(c.vs[0]) ? c.vs[0] : views[0];
      const groups = D.groups ? D.groups.map(([t, l]) => `<optgroup label="${esc(t)}">${l.map(id => { const j = ids.indexOf(id); return `<option value="${j}" data-id="${id}">${esc(list[j].name)}</option>`; }).join("")}</optgroup>`).join("") : "", PT = D.pick || [T("Wurf wählen", "Choose a cast"), T("Vorheriger Wurf", "Previous cast"), T("Nächster Wurf", "Next cast")];
      const hasAdv = list.some(c => c.src.adv), opts = adv => list.map((c, j) => !!c.src.adv === adv ? `<option value="${j}" data-id="${ids[j]}">${esc(c.name)}</option>` : "").join("");
      const ib = (act, i, t, x = "") => `<button type="button" class="cs-ib" data-act="${act}" title="${esc(t)}" aria-label="${esc(t)}"${x}>${i}</button>`;
      const html = `${title ? `<div class="cs-title">${esc(title)}</div>` : ""}<div class="cs-nav"${title ? " hidden" : ""}><button type="button" data-act="step" data-d="-1" aria-label="${esc(PT[1])}">‹</button><select data-pick aria-label="${esc(PT[0])}">${groups || (hasAdv
        ? `<optgroup label="${esc(T("Grundwürfe", "Basic casts"))}">${opts(false)}</optgroup><optgroup label="${esc(T("Fortgeschritten", "Advanced"))}">${opts(true)}</optgroup>` : opts(false))}</select><button type="button" data-act="step" data-d="1" aria-label="${esc(PT[2])}">›</button></div>
        <div class="cs-stage load"><div class="cs-box" role="img"></div>
          <div class="cs-views" role="group" aria-label="${T("Ansicht", "View")}"></div>
          <button type="button" class="cs-re" data-act="home" hidden>${T("Zurücksetzen", "Reset")}</button>
          <button type="button" class="cs-in" data-act="swap"><span></span></button></div>
        <div class="cs-bar">${ib("play", ICO.play, T("Abspielen", "Play"), ` data-ico`)}
          <div class="cs-time"><div class="cs-ticks" aria-hidden="true"></div><input type="range" class="spy-range" min="0" step="0.01" aria-label="${T("Zeitleiste", "Timeline")}"></div>
          <select class="cs-sp" aria-label="${T("Tempo", "Speed")}"><option value="0.25">${T("0,25", "0.25")}×</option><option value="0.5" selected>${T("0,5", "0.5")}×</option><option value="1">1×</option></select></div>
        <div class="cs-step">${ib("prev", ICO.prev, T("Schritt zurück", "Step back"))}<p><b></b> <span></span></p>${ib("next", ICO.next, T("Schritt vor", "Step forward"))}</div>
        <div class="cs-banks" hidden></div>`;
      const n0 = Math.max(0, ids.indexOf(G.pdefault)), W = base(el, html, {n: n0, k: 0, view: first(list[n0])});
      W.root.classList.add("cs");
      const R = W.root, $r = s => R.querySelector(s), rng = $r(".spy-range"), box = $r(".cs-box"), stage = $r(".cs-stage"), inset = $r(".cs-in"), sel = $r("[data-pick]");
      let V3 = null, flat = false, si = -1;
      /* Ufer-Schalter (flip): W.mir = anderes Ufer als in den Daten */
      const src = () => D.casts[ids[W.n]], cases = () => src().cases, cur = () => cast(cases() ? cases()[W.k][0] : ids[W.n], 0, W.mir && !!src().flip), stepI = () => { const st = cur().st; let i = 0; st.forEach((s, j) => { if (s[0] <= W.t + 0.001) i = j; }); return i; };
      const second = v => v !== "oben" ? "oben" : first(cur()) === "oben" ? views[0] : first(cur());
      /* Handy: Bild geteilt, oben der ganze Wurf, darunter Angler und Rute groß */
      const SM = matchMedia("(max-width:700px)"), duo = () => SM.matches && !flat, split = () => { const d = duo(), h = d && W.view === "oben" && V3 && !V3.breit(); stage.classList.toggle("duo", d); inset.disabled = d; if (stage.classList.contains("duo-o") !== !!h) { stage.classList.toggle("duo-o", !!h); if (V3 && stageW === W) V3.size(); } };
      SM.addEventListener("change", () => { split(); drawViews(); if (V3 && stageW === W) { V3.size(); W.draw(); } });
      function setup() {
        const c = cur(); W.dur = c.dur; rng.max = c.dur; si = -1; sel.value = W.n;
        if (!title) el.dispatchEvent(new CustomEvent("spy-cast", {bubbles: true, detail: {id: ids[W.n]}}));
        box.setAttribute("aria-label", D.aria + ": " + src().name);
        $r(".cs-ticks").innerHTML = c.st.map(s => `<i style="--p:${(s[0] / c.dur).toFixed(4)}"></i>`).join("");
        const bk = $r(".cs-banks"), fl = !!src().flip, side = fl && (W.mir ? -src().s : src().s), cs = cases(); bk.hidden = !fl && !cs;
        /* Varianten stehen über dem Bild, der Ufer-Schalter darunter */
        if (bk.classList.toggle("cs-var", !!cs) !== (bk.nextElementSibling === stage)) cs ? stage.before(bk) : stage.parentElement.append(bk);
        if (cs) bk.innerHTML = `<div class="cs-seg" role="group" aria-label="${T("Varianten", "Variants")}">${cs.map(([, t], j) => `<button type="button" data-act="case" data-i="${j}" aria-pressed="${j === W.k}">${esc(t)}</button>`).join("")}</div>`; else
        bk.innerHTML = fl ? `<div class="cs-seg">${[-1, 1].map(b => `<button type="button" data-act="bank" data-b="${b}" aria-pressed="${b === side}">${b < 0 ? T("Linkes Ufer", "Left bank") : T("Rechtes Ufer", "Right bank")}</button>`).join("")}</div><span>${esc(W.mir ? T("Rechte Hand, Rute über die linke Schulter", "Right hand, rod over your left shoulder") : T("Rechte Hand, Rute über die rechte Schulter", "Right hand, rod over your right shoulder"))}</span>` : "";
        if (V3) { take(W); V3.cast(c); split(); V3.go(W.view, true); } drawViews();
      }
      function drawViews() {
        $r(".cs-views").innerHTML = views.map(v => `<button type="button" data-act="view" data-v="${v}" aria-pressed="${v === W.view}">${esc(VIEW[v])}</button>`).join("");
        const s = duo() ? T("Rute nah", "Rod close up") : VIEW[second(W.view)]; $r(".cs-in span").textContent = s; inset.setAttribute("aria-label", duo() ? s : s + ": " + T("groß zeigen", "show large"));
      }
      const load3 = () => scripts3().then(() => { take(W); const x = CAST3D.view(box, view3({second, duo, inset: () => inset, bar: w => w < 560 ? 40 : 0, onturn: x => { $r(".cs-re").hidden = !x; }})); x.cast(cur()); x.go(W.view, true); return x.ready().then(() => { V3 = x; W.fast = true; x.cast(cur()); x.go(W.view, true); }); });
      W.freeze = () => { if (V3) V3.still(); };
      const show = () => { stage.classList.remove("load"); W.draw(); if (W.on) kick(); };
      W.init = () => { split(); setup(); W.draw(); load3().then(show, () => { flat = true; split(); drawViews(); stage.classList.add("flat"); show(); }); if (window.ResizeObserver) new ResizeObserver(() => { if (V3 && stageW === W) { V3.size(); W.draw(); } }).observe(box); };
      let more = 0;
      W.draw = () => {
        const c = cur(), i = stepI();
        if (i !== si) { si = i; $r(".cs-step b").textContent = `${i + 1}/${c.st.length}`; $r(".cs-step p span").textContent = c.st[i][1]; $r(".cs-ticks").querySelectorAll("i").forEach((x, j) => x.classList.toggle("on", j <= i)); }
        rng.value = W.t; rng.style.setProperty("--p", (W.t / c.dur).toFixed(4));
        if (V3) { take(W); V3.draw(W.t, W.w); if (V3.moving() && !W.on) { cancelAnimationFrame(more); more = requestAnimationFrame(W.draw); } }
        else if (flat) { box.innerHTML = scene(c, W.t, W.view, W.w); inset.firstChild.nextSibling?.remove(); inset.insertAdjacentHTML("beforeend", scene(c, W.t, second(W.view), W.w, {small: true})); }
      };
      const setView = v => { W.view = v; drawViews(); if (V3) { take(W); split(); V3.go(v); } };
      W.act = (a, b) => {
        const c = cur();
        if (a === "cast") { W.n = +b.dataset.i; W.k = 0; W.t = 0; W.mir = false; W.view = first(cur()); if (!RM.matches) W.on = true; setup(); kick(); }
        else if (a === "step") { const o = [...sel.options], j = o.findIndex(x => +x.value === W.n); W.act("cast", {dataset: {i: o[(j + +b.dataset.d + o.length) % o.length].value}}); }
        else if (a === "case") { const v = first(c); W.k = +b.dataset.i; W.t = 0; if (first(cur()) !== v) W.view = first(cur()); if (!RM.matches) W.on = true; setup(); kick(); }
        else if (a === "bank") { W.mir = +b.dataset.b !== src().s; setup(); }
        else if (a === "view") setView(b.dataset.v);
        else if (a === "swap") setView(second(W.view));
        else if (a === "home") { if (V3) V3.go(W.view); }
        else if (a === "prev" || a === "next") { W.on = false; const j = Math.max(0, Math.min(c.st.length - 1, stepI() + (a === "next" ? 1 : -1))); W.t = c.st[j][0]; }
      };
      rng.addEventListener("input", () => { W.on = false; W.t = +rng.value; W.sync(); });
      sel.addEventListener("change", () => { W.act("cast", {dataset: {i: sel.value}}); W.sync(); });
      $r(".cs-sp").addEventListener("change", e => { W.sp = +e.target.value; });
      /* Ziehen dreht die Szene; senkrechtes Wischen am Handy scrollt weiter die Seite (touch-action: pan-y) */
      let last = null;
      box.addEventListener("pointerdown", e => { if (!V3) return; last = [e.clientX, e.clientY]; try { box.setPointerCapture(e.pointerId); } catch (x) {} });
      box.addEventListener("pointermove", e => { if (!last || !V3) return; V3.turn(-(e.clientX - last[0]) * 0.35, e.pointerType === "touch" ? 0 : (e.clientY - last[1]) * 0.25); last = [e.clientX, e.clientY]; if (!W.on) W.draw(); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => box.addEventListener(t, () => { last = null; }));
      return W;
    }

    /* Spickzettel: ein Bild je Wurf mit dem ganzen Weg der Rutenspitze. Es bewegt sich immer nur eines, reihum;
       Antippen spielt einen Wurf ab und bleibt bei ihm. Ohne WebGL bewegen sich die flachen Bilder gemeinsam */
    function cheatWidget(el) {
      const list = D.cheat.map(cheatCast), full = D.cheat.map((id, j) => Object.assign({}, cast(id), {bare: 1, sweep: list[j].sweep, f: list[j].end, dur: list[j].dur, tree: null, rock: null, branch: null, lab: null, hl: null}));
      const html = `<div class="cs-tiles" style="--n:${list.length % 4 ? 3 : 4}">${list.map((c, j) => `<button type="button" class="cs-tile" data-act="tile" data-j="${j}" aria-pressed="false"><span class="cs-tb"><span class="cs-box"></span></span><b>${esc(c.name)}</b><small>${esc(c.bank)}</small></button>`).join("")}</div>
        <div class="cs-bar"><button type="button" class="cs-ib" data-act="play" data-ico></button><select class="cs-sp" aria-label="${T("Tempo", "Speed")}"><option value="0.25">${T("0,25", "0.25")}×</option><option value="0.5" selected>${T("0,5", "0.5")}×</option><option value="1">1×</option></select><span class="cs-hint">${T("Antippen spielt einen Wurf ab", "Tap a picture to play that cast")}</span></div>`;
      const W = base(el, html, {j: 0, auto: true, adv(dt) { this.w += dt * this.sp; this.t += dt * this.sp; if (flat || this.t <= list[this.j].dur) return; if (this.auto) pick((this.j + 1) % list.length); this.t = 0; }});
      const tiles = [...el.querySelectorAll(".cs-tile")], box = j => tiles[j].querySelector(".cs-box"); let V = null, flat = false;
      const mark = () => tiles.forEach((b, j) => b.setAttribute("aria-pressed", j === W.j && !flat));
      const end = j => { V[j].draw(list[j].end, W.w); V[j].still(); };
      function pick(j) { if (V && j !== W.j) end(W.j); W.j = j; W.t = 0; mark(); }
      W.freeze = () => { if (V) V[W.j].still(); };
      W.draw = () => {
        if (V) { take(W); V[W.j].draw(RM.matches && !W.started ? list[W.j].end : W.t, W.w); }
        else if (flat) tiles.forEach((b, j) => { const c = list[j]; box(j).innerHTML = cheatTile(c, RM.matches && !W.started ? c.end : W.w % c.dur, W.w); });
      };
      const all = () => { take(W); full.forEach((c, j) => { V[j].size(); if (j !== W.j) end(j); }); W.draw(); };
      W.init = () => scripts3().then(() => { take(W); const v = full.map((c, j) => { const x = CAST3D.view(box(j), view3({})); x.cast(c); x.go(list[j].sb ? "stromab" : list[j].cv, true); return x; }); return v[0].ready().then(() => { V = v; W.fast = true; mark(); all(); if (W.on) kick(); }); })
        .catch(() => { V = null; flat = true; W.fast = false; el.querySelector(".cs-hint").remove(); W.draw(); if (W.on) kick(); });
      W.act = (a, b) => { if (a !== "tile") return; W.auto = false; pick(+b.dataset.j); W.on = W.started = true; kick(); };
      el.querySelector(".cs-sp").addEventListener("change", e => { W.sp = +e.target.value; });
      let wide = 0, later = 0; if (window.ResizeObserver) new ResizeObserver(() => { const w = box(0).clientWidth; if (!V || !w || w === wide) return; wide = w; clearTimeout(later); later = setTimeout(() => { if (W.vis) all(); }, 200); }).observe(el);
      return W;
    }

    const WIDGETS = {basics: el => castWidget(el, ["basics"], D.basics.title), cheat: cheatWidget, player: el => castWidget(el, D.player), quiz: el => castWidget(el, D.player, " ")};
    return {mount: (el, id) => WIDGETS[id] && WIDGETS[id](el)};
  }
  /* Farben im Bild; am = mit Anker (Spey) */
  const legend = am => `<div class="rv-leg cs-leg">${(am === "euro" ? [["#ff8a2a", T("Weg der Rutenspitze", "Path of the rod tip")], ["#fff", T("Vorfach", "Leader")], ["linear-gradient(90deg,#ff4f9a 50%,#d8f03a 50%)", T("Sighter", "Sighter")], ["#ff6b35", T("Zwei Nymphen", "Two nymphs")]] : [["#ff8a2a", T("Weg der Rutenspitze", "Path of the rod tip")], ["#f3cf1f", T("Schnur", "Line")], ["#fff", T("Vorfach", "Leader")], ["#ff6b35", T("Fliege", "Fly")]]).concat(am === true ? [["#3fd07a", T("Anker", "Anchor")]] : am ? [["#3fd07a", T("Zug vom Wasser", "Pull of the water")]] : [])
    .map(([c, t]) => `<span><i style="background:${c}"></i>${esc(t)}</span>`).join("")}</div>`;
  /* Anleitung eines Wurfs als Karte: Titel, Video, Kurztext und Schritte zuerst, danach Zeilen mit Überschrift; „Rute und Schnur“ klappt auf */
  function guide(sec) {
    const kids = [...sec.children], h = sec.querySelector("h3"), vid = sec.querySelector(".spy-vid"), late = kids.filter(x => x.matches(".spy-fly"));
    kids.filter(x => x.tagName === "P" && !x.matches(".spy-vid,.spy-fam")).forEach(x => {
      const b = x.firstChild; if (!b || b.nodeName !== "B" || !/:$/.test(b.textContent)) return;
      const t = b.textContent.slice(0, -1); b.textContent = t; x.classList.add("cs-row"); if (/Fehler|mistake/i.test(t)) x.classList.add("err");
    });
    if (vid) h.after(vid);
    late.forEach((x, i) => {
      if (!i) { x.classList.add("best"); sec.append(x); return; }
      const d = document.createElement("details"), s = document.createElement("summary"), b = x.firstChild; d.className = "cs-more"; s.textContent = b.textContent; b.remove(); x.classList.remove("cs-row"); d.append(s, x); sec.append(d);
    });
  }
  /* Auch für andere bewegte Bilder (Knoten): Spieler, Zeitleisten-Interpolation, Knöpfe */
  return {make, legend, guide, player: base, at: num, kick, btn, playBtn, speedBtns, ICO, RM};
})();
