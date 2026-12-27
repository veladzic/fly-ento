/* Backt die Fische aus site/fish-model.js für die Unterwasser-Bühne (site/uw.js): node build/uw_fische.cjs [art …]
   Je Art ein leichtes Netz (site/uwf-<art>.js) und ein Hautbild (site/fotos/uw_haut_<art>.webp, 1024 × 512).
   Hautbild: oben der abgewickelte Körper (Rücken – Seite – Bauch – Seite – Rücken) mit Schuppen, darunter Flossen, Augen und Barteln.
   Netz: Lage, Bildpunkt, Normale und vier Werte je Ecke: Art (0 Körper, 1 Flosse in der Mitte, 2 Flosse links/rechts, 3 Maulhöhle, 4 Auge), Abstand vom Ansatz, Anteil am Unterkiefer, Silberglanz.
   Braucht Python mit PIL zum Speichern der Bilder. Nach Änderungen an fish-model.js neu laufen lassen */
const fs = require("fs"), vm = require("vm"), path = require("path"), os = require("os"), { execFileSync } = require("child_process"), SITE = path.join(__dirname, "..", "site") + path.sep;
const ARTEN = { trout: "browntrout", rainbow: "rainbowtrout", char: "charfish", marble: "marblefish", grayling: "graylingfish", huchen: "huchenfish", barbel: "barbelfish", chub: "chubfish", asp: "aspfish", pike: "pikefish", koppe: "bullhead" };
const GAIN = 1.0, W = 1024, H = 512, BH = 320, PAD = 2, { min, max, abs, floor, round, sin, cos, sqrt, pow, hypot, PI } = Math, TAU = PI * 2, clamp = (v, a, b) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const C = { console, Math, performance, navigator: { hardwareConcurrency: 8 }, matchMedia: () => ({ matches: false }), document: { documentElement: { dataset: {} } }, Float32Array, Uint32Array, DEF: {} }; C.window = C.self = C; vm.createContext(C);
const src = n => vm.runInContext(fs.readFileSync(SITE + n, "utf8"), C, { filename: n }); ["fly-model.js", "insect-model.js", "insect-nymphs.js", "insect-adults.js"].forEach(src);
/* gerade Haltung, kein Stein, feinere Ringe */
vm.runInContext(`(function () { const I = InsectModel, e = I.enlist, a = I.KIT.axis; I.enlist = (i, d) => { DEF[i] = d; e(i, d); }; I.KIT.axis = P => a(P.length > 5 ? P.map(p => [p[0], 0, 0]) : P); I.TOOL.ground = () => -8.6; I.TOOL.stone = () => {}; I.FINE = 3.2; })()`, C); src("fish-model.js");
const noise = vm.runInContext("InsectModel.TOOL.noise", C), fb = (x, y, z) => noise(x, y, z) * .6 + noise(x * 2.1 + 5, y * 2.1, z * 2.1 + 3) * .28 + noise(x * 4.3, y * 4.3 + 8, z * 4.3) * .12, hash = (a, b, c) => { const v = sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453; return v - floor(v); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = hypot(...a) || 1; return a.map(v => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const srgb = v => { v = clamp(v, 0, 1); return v <= .0031308 ? v * 12.92 : 1.055 * pow(v, 1 / 2.4) - .055; };

/* Gitter eines Teils: Zeilen (u) × Spalten (v) */
const grid = g => { let w = 1; while (w * 2 < g.u.length && g.u[w * 2] === g.u[0]) w++; return { w, h: g.p.length / 3 / w, u: k => g.u[k * w * 2], p: (i, j) => { const k = (i * w + j) * 3; return [g.p[k], g.p[k + 1], g.p[k + 2]]; }, c: (i, j) => { const k = (i * w + j) * 4; return [g.c[k], g.c[k + 1], g.c[k + 2], g.c[k + 3]]; } }; };
const lerp4 = (f, i, j) => { const a = floor(i), b = floor(j), x = i - a, y = j - b, A = f(a, b), B = x ? f(a + 1, b) : A, D = y ? f(a, b + 1) : A, E = x && y ? f(a + 1, b + 1) : x ? B : D; return A.map((v, k) => (v * (1 - x) + B[k] * x) * (1 - y) + (D[k] * (1 - x) + E[k] * x) * y); };

function bake(sp) {
  const m = C.DEF[ARTEN[sp]].make(), L = m.K.solids, S = m.S, px = new Uint8Array(W * H * 4), V = [], IX = [];
  const put = (x, y, c, a) => { const k = (y * W + x) * 4; for (let i = 0; i < 3; i++) px[k + i] = round(srgb((1 - Math.exp(-c[i] * GAIN * 1.35)) * .93) * 255); /* Glanzlichter laufen weich aus */ px[k + 3] = round(clamp(a, 0, 1) * 255); };
  const vert = (p, uv, n, kind, t, jaw, sil) => V.push([p, uv, n, kind, t || 0, jaw || 0, sil || 0]) - 1, quad = (a, b, c, d) => IX.push(a, b, c, b, d, c);

  /* ---------- Körper ---------- */
  const B = L.find(s => s.part === "body" && s.mat === "fish"), G = grid(B.geo), nv = G.w - 1, nr = G.h, xs = Array.from({ length: nr }, (_, i) => G.p(i, 0)[0]), U = Array.from({ length: nr }, (_, i) => G.u(i)), wr = j => ((j % nv) + nv) % nv;
  const xe = max(...xs), hx = S ? S.op[0] + 2 : 27; /* der Kopf bekommt mehr Bildpunkte */
  const HX = .36, tex = x => x < hx ? x / hx * HX : HX + (x - hx) / (xe - hx) * (1 - HX), inv = q => q < HX ? q / HX * hx : hx + (q - HX) / (1 - HX) * (xe - hx);
  /* geglättete Lage für die großen Formen, der Unterschied zur feinen Lage wird als Licht und Schatten gemalt */
  const P = [], Q = []; for (let i = 0; i < nr; i++) { const r = []; for (let j = 0; j < nv; j++) r.push(G.p(i, j)); P.push(r); }
  { const R = 9, T = P.map(r => r.map((_, j) => { const s = [0, 0, 0]; for (let k = -R; k <= R; k++) { const q = r[wr(j + k)]; s[0] += q[0]; s[1] += q[1]; s[2] += q[2]; } return s.map(v => v / (2 * R + 1)); })); let a = 0, b = 0; const s = T[0].map(() => [0, 0, 0]); let n = 0;
    for (let i = 0; i < nr; i++) { const rad = min(1.1, .15 + xs[i] * .25, .15 + (xe - xs[i]) * .5); while (b < nr && xs[b] <= xs[i] + rad) { T[b].forEach((p, j) => { for (let k = 0; k < 3; k++) s[j][k] += p[k]; }); b++; n++; } while (a < i && xs[a] < xs[i] - rad) { T[a].forEach((p, j) => { for (let k = 0; k < 3; k++) s[j][k] -= p[k]; }); a++; n--; } Q.push(s.map(v => v.map(z => z / n))); } }
  const nOf = (A, i, j, d) => { const a = A[min(nr - 1, i + d)][j], b = A[max(0, i - d)][j], c = A[i][wr(j + d)], e = A[i][wr(j - d)], n = nrm(cross([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [c[0] - e[0], c[1] - e[1], c[2] - e[2]])), o = A[i][j]; return n[1] * o[1] + n[2] * o[2] < 0 ? n.map(v => -v) : n; };
  const ringAt = x => { let a = 0, b = nr - 1; while (b - a > 1) { const c = (a + b) >> 1; if (xs[c] <= x) a = c; else b = c; } return a + clamp((x - xs[a]) / ((xs[b] - xs[a]) || 1), 0, 1); };
  const sc = B.color, st = B.stripe || 0, k0 = min(st, 1), nz = max(st - 1, 0);
  const acc = new Float32Array(W * BH * 3); /* doppelt so fein gerechnet, dann gemittelt */
  for (let X2 = 0; X2 < W * 2; X2++) { const X = X2 >> 1, ri = ringAt(inv(clamp((X2 / 2 - PAD + .25) / (W - 2 * PAD), 0, 1))), i = min(nr - 1, round(ri)), u = mix(U[floor(ri)], U[min(nr - 1, floor(ri) + 1)], ri - floor(ri));
    for (let Y2 = 0; Y2 < BH * 2; Y2++) { const Y = Y2 >> 1, v = clamp((Y2 / 2 - PAD + .25) / (BH - 2 * PAD), 0, 1), jf = v * nv, j = wr(round(jf)), p = P[i][j], side = p[2] < 0 ? -1 : 1, n = nOf(P, i, j, 2), s = nOf(Q, i, j, 4); let c = lerp4(G.c, ri, min(jf, nv - .001)), f = .84 + .32 * fb(p[0] * 2.3 + 11, p[1] * 2.3, p[2] * 2.3);
      const D = nrm([-.30, .72, .62 * side]); f *= clamp(1 + 1.05 * sm(1, 5, xe - p[0]) * dot([n[0] - s[0], n[1] - s[1], n[2] - s[2]], D), .42, 1.7);
      const k = k0 * sm(sc[2], sc[2] + .05, u); if (k > 0) { const q = [u * sc[0], v * sc[1]]; let d = null, id = null, e = 1; for (let z = 0; z < 2; z++) { const a = floor(q[0]) + z, o = (((a % 2) + 2) % 2) * .5, r = floor(q[1] - o) + .5 + o, dx = (q[0] - a) * .62, dy = q[1] - r, l = hypot(dx, dy) / .56; if (l < 1) { e = l; d = [dx, dy]; id = [a, r]; break; } }
        if (d) { const zx = hash(id[0], id[1], 5) - .5, ed = sm(.70, 1, e) * (d[0] > 0 ? 1 : 0); f *= 1 + k * (.34 * (hash(id[0], id[1], 7) - .5) - .40 * ed - .42 * (d[0] * .30 + zx * .22) + .30 * d[1] * (v < .5 ? -1 : 1) * .5); f *= 1 - k * nz * sm(.60, .86, e); } }
      const q = (Y * W + X) * 3; for (let z = 0; z < 3; z++) acc[q + z] += c[z] * f / 4; } }
  for (let X = 0; X < W; X++) for (let Y = 0; Y < BH; Y++) { const q = (Y * W + X) * 3; put(X, Y, [acc[q], acc[q + 1], acc[q + 2]], 1); }
  /* Netz: Ringe am Kopf dichter; je Seite Oberseite bis zur Maulspalte, darunter der Unterkiefer */
  const mE = S ? S.jaw[0] * .93 : 8.6, mouth = S ? S.mouth : x => -.9 - .13 * x, lowE = Q[round(ringAt(mE))].reduce((a, p) => min(a, p[1]), 0), hR = hx - 3, RX = []; for (const [e, n] of [[.35, 2], [mE, 9], [hR, 8], [xe * .86, 15], [xe - 1.2, 9]]) { const a = RX.length ? RX[RX.length - 1] : 0; for (let i = RX.length ? 1 : 0; i <= n; i++) RX.push(mix(a, e, i / n)); } RX.push(xe - .15);
  const U9 = 9, LO = 7, rows = [], JX = mE, JY = mouth(mE);
  for (const x of RX) { const ri = ringAt(x), i = round(ri), row = Q[i], low = row.reduce((a, p) => min(a, p[1]), 0), ym = x < mE ? mouth(x) : JY / lowE * low; let cut = null;
    /* +z ist die Hälfte mit v von .5 (Bauch) bis 1 (Rücken) */
    for (let j = nv >> 1; j < nv; j++) { const a = row[j][1], b = row[wr(j + 1)][1]; if (a <= ym && b > ym) { cut = j + (ym - a) / (b - a); break; } } if (cut == null) cut = nv * .75; cut = clamp(cut, nv * .54, nv * .92);
    const jaw = x < mE ? 1 : 1 - sm(mE, mE + (hR - mE) * .9, x), R = { a: [], b: [], c: [], cut, x }, vx = (jf, w) => { const jj = min(jf, nv), p = lerp4((a, b) => Q[a][wr(b)], ri, jj), c = lerp4(G.c, ri, min(jj, nv - .001)), n = nOf(Q, min(nr - 3, max(2, i)), wr(round(jj)), 4); return vert(p, [(PAD + tex(x) * (W - 2 * PAD)) / W, (PAD + jj / nv * (BH - 2 * PAD)) / H], n, 0, 0, w, c[3]); };
    for (let k = 0; k <= U9; k++) R.a.push(vx(mix(cut, nv, k / U9), 0)); /* links: Maul bis Rücken */
    for (let k = 0; k <= U9; k++) R.b.push(vx(mix(0, nv - cut, k / U9), 0)); /* rechts: Rücken bis Maul */
    for (let k = 0; k <= LO * 2; k++) R.c.push(vx(mix(nv - cut, cut, k / (LO * 2)), jaw)); rows.push(R); }
  for (let i = 0; i < rows.length - 1; i++) for (const s of ["a", "b", "c"]) for (let k = 0; k < rows[i][s].length - 1; k++) quad(rows[i][s][k], rows[i][s][k + 1], rows[i + 1][s][k], rows[i + 1][s][k + 1]);
  /* Maulhöhle: Gaumen am Oberkiefer, Mundboden am Unterkiefer, dazwischen hinten im Maulwinkel eine Haut, die sich beim Öffnen spannt */
  { const dark = [(W - 6) / W, (H - 6) / H], red = [(W - 20) / W, (H - 6) / H], M = 4, skin = [null, null], roof = [null, null], R2 = rows.filter(R => R.x <= mE + 2.5);
    for (const R of R2) { const up = [V[R.a[0]], V[R.b[U9]]], lo = [V[R.c[LO * 2]], V[R.c[0]]], strip = (P2, lift, f) => { const id = []; for (let k = 0; k <= M; k++) { const t = k / M, q = P2[0][0].map((v, z) => mix(v, P2[1][0][z], t)); q[1] += lift * 4 * t * (1 - t) * min(1, R.x / 3); id.push(vert(q, red, [0, -lift, .3], 3, 0, f * P2[0][5])); } return id; };
      [strip(up, .9, 0), strip(lo, -.5, 1)].forEach((id, w) => { const l = roof[w]; if (l) for (let k = 0; k < M; k++) quad(l[k], l[k + 1], id[k], id[k + 1]); roof[w] = id; });
      if (R.x < mE * .45) continue; [0, 1].forEach(w => { const a = up[w][0], b = lo[w], n = [-.3, .2, w ? -.9 : .9], q = [vert(a, dark, n, 3), vert([a[0] + 1.2, a[1], a[2] * .72], dark, n, 3, 0, b[5] * .5), vert(b[0], dark, n, 3, 0, b[5])], l = skin[w]; if (l) { quad(l[0], l[1], q[0], q[1]); quad(l[1], l[2], q[1], q[2]); } skin[w] = q; }); } }

  /* ---------- Flossen, Augen, Barteln: jedes Gitter ein Feld im Bild ---------- */
  let fx = 0; const seat = {}, FELD = { tail: [136, 188], dorsal: [112, 188], anal: [88, 150], pectoral: [92, 150], pelvic: [80, 130], adipose: [40, 64] }, NETZ = { tail: [9, 20], dorsal: [6, 18], anal: [6, 11], pectoral: [6, 9], pelvic: [5, 8], adipose: [5, 8] }, col = {};
  const place = (w, h) => { if (fx + w > W - 30) throw Error("Bild voll: " + sp); const r = [fx, BH, w, h]; fx += w; return r; }, paint = (g, r, al) => { for (let X = 0; X < r[2]; X++) for (let Y = 0; Y < r[3]; Y++) { const i = clamp((X - 1.5) / (r[2] - 4), 0, 1) * (g.h - 1), j = clamp((Y - 1.5) / (r[3] - 4), 0, 1) * (g.w - 1), c = lerp4(g.c, i, j); put(r[0] + X, r[1] + Y, c, al ? c[3] : 1); } };
  const nOfGrid = (g, i, j) => { const f = (p, q) => g.p(clamp(round(p), 0, g.h - 1), clamp(round(q), 0, g.w - 1)); for (let z = 0; z < 12; z++) for (const s of [-1, 1]) { const a = clamp(i + s * z, 0, g.h - 1), e1 = f(a + 2, j), e0 = f(a - 2, j), g1 = f(a, j + 2), g0 = f(a, j - 2), c = cross(e1.map((v, k) => v - e0[k]), g1.map((v, k) => v - g0[k])); if (hypot(...c) > 1e-3) return nrm(c); } return [0, 0, 1]; };
  const mesh = (g, r, nu, nw, kind, jaw, tf) => { const id = []; for (let a = 0; a <= nu; a++) for (let b = 0; b <= nw; b++) { const i = a / nu * (g.h - 1), j = b / nw * (g.w - 1), p = lerp4(g.p, i, j), n = nOfGrid(g, i, j); id.push(vert(p, [(r[0] + 2 + a / nu * (r[2] - 4)) / W, (r[1] + 2 + b / nw * (r[3] - 4)) / H], n, kind, tf ? tf(a / nu) : 0, typeof jaw === "function" ? jaw(p) : jaw || 0)); } for (let a = 0; a < nu; a++) for (let b = 0; b < nw; b++) { const k = a * (nw + 1) + b; quad(id[k], id[k + 1], id[k + nw + 1], id[k + nw + 2]); } };
  const jawOf = p => p[1] < (p[0] < mE ? mouth(p[0]) : JY) ? (p[0] < mE ? 1 : 1 - sm(mE, hR, p[0])) : 0;
  for (const s of L) { if (s === B || s.part === "stone") continue; const g = grid(s.geo), k = s.part;
    if (FELD[k]) { const pair = k === "pectoral" || k === "pelvic", key = k + (k === "dorsal" && seat.dorsal ? 2 : ""); let r = seat[pair ? k : key]; if (!r) { r = seat[pair ? k : key] = place(...FELD[k]); paint(g, r, s.mat === "memb"); } mesh(g, r, ...NETZ[k], s.mat === "memb" ? pair ? 2 : 1 : 0, 0, t => t); }
    else if (k === "eyes") { const r = place(56, 56); paint(g, r); mesh(g, r, 5, 12, 4, 0); }
    else { const r = place(20, 60); paint(g, r); mesh(g, r, min(8, g.h - 1), min(6, g.w - 1), 0, jawOf); } }
  for (let y = H - 14; y < H; y++) for (let x = W - 28; x < W; x++) put(x, y, x < W - 14 ? [.30, .10, .075] : [.10, .030, .024], 1);

  /* Dreiecke so drehen, dass ihre Vorderseite zur Normale zeigt */
  for (let k = 0; k < IX.length; k += 3) { const [a, b, c] = [0, 1, 2].map(z => V[IX[k + z]]), g = cross(b[0].map((v, z) => v - a[0][z]), c[0].map((v, z) => v - a[0][z])); if (dot(g, a[2]) + dot(g, b[2]) + dot(g, c[2]) < 0) [IX[k + 1], IX[k + 2]] = [IX[k + 2], IX[k + 1]]; }

  /* ---------- Ablegen: ganze Zahlen, je Spalte die Unterschiede zur vorigen Ecke ---------- */
  const n = V.length, N = V.map(v => { const l = v[2]; return [...v[0].map((z) => round(z * 100)), round(v[1][0] * 4096), round(v[1][1] * 4096), ...l.map(z => round(z * 63)), v[3], round(v[4] * 63), round(v[5] * 63), round(v[6] * 63)]; }), out = [];
  const num = v => { v = v < 0 ? -v * 2 - 1 : v * 2; while (v > 127) { out.push(v & 127 | 128); v = floor(v / 128); } out.push(v); }; for (let k = 0; k < 12; k++) { let q = 0; for (const r of N) { num(r[k] - q); q = r[k]; } } { let q = 0; for (const i of IX) { num(i - q); q = i; } }
  const js = `(window.UWF = window.UWF || {}).${sp} = {n: ${n}, i: ${IX.length}, jaw: [${JX.toFixed(2)}, ${JY.toFixed(2)}], d: "${Buffer.from(out).toString("base64")}"};\n`; fs.writeFileSync(SITE + `uwf-${sp}.js`, js);
  const raw = path.join(os.tmpdir(), `uwf-${sp}.rgba`); fs.writeFileSync(raw, px);
  execFileSync("python", ["-c", `import sys\nfrom PIL import Image\nImage.frombytes("RGBA",(${W},${H}),open(sys.argv[1],"rb").read()).save(sys.argv[2],quality=80,alpha_quality=90,method=6,exact=True)`, raw, SITE + `fotos/uw_haut_${sp}.webp`]); fs.unlinkSync(raw);
  console.log(sp, n, "Ecken", IX.length / 3, "Dreiecke", (js.length / 1024).toFixed(0) + " KB Netz", (fs.statSync(SITE + `fotos/uw_haut_${sp}.webp`).size / 1024).toFixed(0) + " KB Haut", "Feld " + fx);
}
(process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ARTEN)).forEach(bake);
