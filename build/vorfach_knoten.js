/* Erzeugt site/leader-knots.js: die fertig festgezogenen Knoten aus site/knot-tight.js als Mittellinien für das Vorfach in 3D (leader3d.js).
   Aufruf: node build/vorfach_knoten.js
   Jede Schnur wird auf den Knoten gekürzt: Hauptschnur bis kurz vor die erste Berührung, freie Enden kurz hinter der letzten. Maße wie in knot3d.js (Halbmesser 3,9). */
const fs = require("fs"), path = require("path"), S = path.join(__dirname, "..", "site");
const TIGHT = new Function(fs.readFileSync(path.join(S, "knot-tight.js"), "utf8").replace(/^"use strict";/, "") + ";return KNOT_TIGHT")(), R = 3.9;
const strands = id => TIGHT[id].map(ch => { const a = ch.f[ch.f.length - 1].split(" ").map(Number); for (let i = 3; i < a.length; i++) a[i] += a[i - 3]; const p = []; for (let i = 0; i < a.length; i += 3) p.push([a[i] / 10, a[i + 1] / 10, a[i + 2] / 10]); return p; });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function trim(all, k, lead, tail, min) {
  const p = all[k], L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + dist(p[i], p[i - 1]));
  /* wie viele andere Stränge liegen hier an? Beim Chirurgenknoten laufen beide Schnüre auch außerhalb lange nebeneinander, dort zählen erst zwei */
  const near = i => { const hit = []; all.forEach((q, m) => { let s = 0, on = false; q.forEach((v, j) => { if (j) s += dist(v, q[j - 1]); if (m === k && Math.abs(s - L[i]) < 5 * R) { on = false; return; } const t = dist(v, p[i]) < 2.35 * R; if (t && !on) hit.push(1); on = t; }); }); return hit.length >= min; };
  let a = 0, b = p.length - 1; while (a < b && !near(a)) a++; while (b > a && !near(b)) b--; const s0 = L[a] - lead, s1 = L[b] + tail; return p.filter((v, i) => L[i] >= s0 && L[i] <= s1);
}
/* gleichmäßig neu abtasten */
function even(p, step) { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + dist(p[i], p[i - 1])); const T = L[L.length - 1], n = Math.round(T / step), o = []; let j = 1; for (let i = 0; i <= n; i++) { const s = T * i / n; while (j < p.length - 1 && L[j] < s) j++; const f = (s - L[j - 1]) / (L[j] - L[j - 1] || 1); o.push(p[j - 1].map((v, m) => v + (p[j][m] - v) * f)); } return o; }
const out = {};
for (const [name, id, opt, min] of [["blood", "blood", [[6, 9], [6, 9]], 1], ["surgeon", "surgeon", [[12, 14], [14, 12]], 2]]) {
  const all = strands(id); out[name] = opt.map(([l, t], k) => even(trim(all, k, l, t, min), 3.2).map(q => q.map(v => Math.round(v * 10))));
  out[name].forEach((p, k) => { const m = [0, 1, 2].map(j => [Math.min(...p.map(q => q[j])) / 10, Math.max(...p.map(q => q[j])) / 10]); console.log(name, k, p.length, "x", m[0].join(".."), "y", m[1].join(".."), "z", m[2].join(".."), "von", p[0].map(v => v / 10).join(), "bis", p[p.length - 1].map(v => v / 10).join()); });
}
fs.writeFileSync(path.join(S, "leader-knots.js"), `"use strict";\n/* Knoten für das Vorfach in 3D, erzeugt mit build/vorfach_knoten.js: je Schnur die Punkte in Zehnteln */\nwindow.LEADER_KNOTS = ${JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.map(p => p.map(q => q.join(" ")).join(","))])))};\n`);
console.log(fs.statSync(path.join(S, "leader-knots.js")).size, "Bytes");
