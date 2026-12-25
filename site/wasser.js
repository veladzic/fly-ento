"use strict";
/* Drei Seiten mit der Unterwasser-Bühne (uw.js): Beute der Fische, Lebenszyklen (auch auf den Seiten der drei großen Ordnungen),
   Technik nach Stadium. Hier stehen Ablauf, Bildpunkte und Karten; die Texte kommen aus neu.js (PREY), deep.js (DEEP), wissen.js (TECH, RISES)
   und data.js. uw.js und three.js laden erst, wenn eine Bühne ins Bild kommt; ohne WebGL 2 bleiben Bildpunkte und Texte. */
(function waterPages() {
  const E = esc, VER = ((document.querySelector('script[src*="app.js"]') || {getAttribute: () => ""}).getAttribute("src").match(/v=(\d+)/) || [])[1] || "1";
  const load = () => loadThree(VER).then(() => window.UW || loadScript("uw.js?v=" + VER)).then(() => { if (!UW.supported()) throw new Error("WebGL2 fehlt"); });
  const cut = id => flySrc(`uw_${id}.webp`);
  window.uwPics = "adams_std beetle bwo caddis caddislarva caddispupa cdcemerger cdcspent czech daveshopper f_barbel f_chub f_grayling f_minnow f_rainbow f_trout foamant gammarusbead griffith kaufmannstone klinkhammer muddler peepingcaddis prince ptn rustyspinner sanjuan scud shuttlecock stimulator zebra".split(" "); /* zum Speichern für unterwegs (neu.js) */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* Freigestellte Fliegen: Öhr (x, y) und Wasserlinie, je als Anteil von Breite und Höhe */
  const ANCH = {ptn: [.015, .28, .4], klinkhammer: [.21, .77, .60], cdcemerger: [.02, .62, .55], bwo: [.02, .615, .72], adams_std: [.015, .555, .72], rustyspinner: [.025, .755, .62], cdcspent: [.12, .68, .62], caddis: [.025, .545, .62], griffith: [.02, .53, .62], foamant: [.02, .37, .42], daveshopper: [.015, .36, .5], stimulator: [.02, .42, .60], beetle: [.02, .35, .45], shuttlecock: [.36, .78, .50]};
  const at = id => ANCH[id] || [.03, .4, .5];

  /* Rahmen mit Bühne: lädt beim ersten Blick */
  function stage(box, o) {
    const s = {v: null, o}; let asked = false;
    const go = () => { if (asked) return; asked = true; load().then(() => { s.v = UW.view(box, s.o); }).catch(() => { asked = false; box.classList.add("flat"); }); };
    s.set = n => { Object.assign(s.o, n); if (s.v) s.v.set(n); };
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go(); } }, {rootMargin: "200px"}); io.observe(box); } else go();
    return s;
  }
  /* Fisch schwimmt von seinem Platz zur Beute, nimmt sie genau zur Zeit T und lässt sich zurückfallen */
  function hunt(f, home, meet, tau, T, dt, o) {
    o = o || {}; const sc = f.L / 1.18 * .42, lead = o.lead || 1.3, up = meet[1] - home[1], pm = o.pit == null ? clamp(up / Math.max(.25, Math.abs(meet[0] - home[0]) + sc) * .8, -.7, .85) : o.pit;
    const a = ease((tau - (T - lead)) / lead), b = ease((tau - T - .12) / (o.back || 1.9)), k = a * (1 - b), pit = tau < T + .1 ? pm * ease((tau - (T - lead)) / (lead * .8)) : pm * (1 - ease((tau - T - .1) / .45)) - pm * .35 * Math.sin(Math.PI * clamp((tau - T - .3) / 1.4, 0, 1));
    const x0 = home[0] + Math.sin(f.un.uPh.value * .11) * .012, y0 = home[1] + Math.sin(f.un.uPh.value * .083 + 1) * .010, back = .10 * f.L * Math.sin(Math.PI * clamp((tau - T) / 2, 0, 1));
    const nx = mix(x0, meet[0] + sc * Math.cos(pm), k) + back, ny = mix(y0, meet[1] - sc * Math.sin(pm), k), nz = mix(home[2], meet[2] == null ? -.16 : meet[2], k);
    const sp = dt > 0 ? Math.min(2, Math.hypot(nx - f.x, ny - f.y, (nz - f.z) * .7) / dt) : 0; f.s = mix(f.s || 0, sp, .15);
    f.yaw = clamp((nz - f.z) / Math.max(dt, .008) * .35, -.35, .35) * .4 + (f.yaw || 0) * .6; f.x = nx; f.y = ny; f.z = nz; f.pit = pit; f.hz = 1.25 + f.s * 2.2; f.amp = .62 + Math.min(1, f.s * 1.3); f.mo = Math.exp(-Math.pow((tau - T + .05) / .11, 2));
  }
  const rest = (f, home, dt) => hunt(f, home, home, 0, 99, dt);
  /* Knopf für die Bewegung */
  const PAUSE = `<button type="button" class="uw-p" aria-pressed="false" aria-label="${T("Bewegung anhalten", "Pause the motion")}"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="pa" d="M6 4v12M14 4v12"/><path class="pl" d="M6 3.500l10 6.500-10 6.500z"/></svg></button>`;
  document.addEventListener("click", e => { const b = e.target.closest(".uw-p"); if (!b) return; const s = b.closest(".uw")._s; if (!s || !s.v) return; const p = s.v.run; s.v.play(!p); b.setAttribute("aria-pressed", p); });
  /* Bildpunkt auf der Bühne: x von -1 bis 1, y in Metern */
  const place = (v, els) => els.forEach(({el, x, y, z}) => { const p = v.project([x * v.W / 2, y, z || 0]); el.style.left = clamp(p[0], 34, v.box.clientWidth - 34) + "px"; el.style.top = p[1] + "px"; });


  /* ========== Beute der Fische ========== */
  const FISHSP = {bachforelle: "trout", regenbogen: "rainbow", aesche: "grayling", barbe: "barbel", doebel: "chub"};
  /* Beute: Insektengruppe, Name, Foto, wo sie im Bild sitzt, passende Fliege (freigestelltes Bild für die Bühne) */
  const P_ = {
    may: ["baetidae", T("Eintagsfliegen", "Mayflies"), "sub_g-siphlonurus-armatus.jpg", "drift", "ptn", "ptn"],
    mayg: ["heptageniidae", T("Eintagsfliegenlarven", "Mayfly nymphs"), "sub_g-siphlonurus-armatus.jpg", "grund", "ptn", "ptn"],
    midge: ["midge_larva", T("Zuckmückenlarven", "Midge larvae"), "ins_bloodworm.jpg", "grund", "sanjuan", "sanjuan"],
    midgep: ["midge_pupa", T("Zuckmücken", "Midges"), "ins_midgepupa.jpg", "drift", "zebra", "zebra"],
    scud: ["gammarus", T("Flohkrebse", "Scuds"), "ins_gammarus.jpg", "grund", "scud", "scud"],
    caddis: ["hydropsychidae", T("Köcherfliegenlarven", "Caddis larvae"), "sub_cheumatopsyche.jpg", "grund", "caddislarva", "caddislarva"],
    snail: ["snail", T("Schnecken", "Snails"), "ins_radix.jpg", "grund", "", ""],
    ant: ["lasius", T("Ameisen", "Ants"), "ins_lasius.jpg", "film", "foamant", "foamant"],
    beetle: ["phyllopertha", T("Käfer", "Beetles"), "ins_phyllopertha.jpg", "film", "beetle", "beetle"],
    hopper: ["caelifera", T("Heuschrecken", "Grasshoppers"), "ins_grasshopper.jpg", "film", "daveshopper", "daveshopper"],
    fish: ["", T("Kleine Fische", "Small fish"), "", "drift", "muddler", "muddler"]
  };
  const DIET = {bachforelle: ["may", "midge", "scud", "fish", "ant"], regenbogen: ["midgep", "may", "scud", "fish", "hopper"], aesche: ["may", "caddis", "snail", "scud", "ant"], barbe: ["scud", "mayg", "midge", "caddis"], doebel: ["hopper", "beetle", "may", "scud", "fish"]};
  /* Standplatz im Bild: x-Anteil, Tiefe als Anteil, Abschnitt */
  const LIE = {
    bachforelle: {h: [.10, .66], D: 1, flow: .38, rough: .016, weed: 46, stones: [[-.34, -.42, .20], [.72, -1.1, .26], [-.86, -1.2, .16], [.34, -1.9, .18]], seed: 21},
    regenbogen: {h: [.08, .46], D: 1, flow: .55, rough: .030, weed: 0, stones: [[-.70, -.8, .15], [.66, -.6, .12], [.2, -1.7, .22]], seed: 33},
    aesche: {h: [.10, .72], D: 1, flow: .42, rough: .012, weed: 20, stones: [[-.82, -1.0, .13], [.84, -.9, .10]], seed: 45},
    barbe: {h: [.12, .885], D: 1, flow: .60, rough: .024, weed: 0, stones: [[-.40, -.55, .17], [.80, -.7, .15], [-.85, -.9, .22], [.3, -1.5, .20]], seed: 57},
    doebel: {h: [.12, .34], D: 1, flow: .22, rough: .007, weed: 70, lit: .72, stones: [[.76, -.9, .22], [-.7, -1.3, .16]], seed: 69}
  };
  (function prey() {
    const host = $("#tab-prey"); if (!host || typeof PREY === "undefined") return;
    let pk = "bachforelle", sel = 0, S = null, t0 = 0;
    const layY = (l, D) => l === "film" ? -.015 : l === "drift" ? -.40 * D : -D + .07;
    host.innerHTML = `<div class="page-head"><h2>${T("Beute der Fische", "Fish prey")}</h2><p>${T("Fisch wählen, dann eine Beute antippen: Du siehst, wo er sie nimmt und welche Fliege passt.", "Pick a fish, then tap a prey item: you see where it takes it and which fly matches.")}</p></div>
      <div class="fpick" role="tablist" aria-label="${T("Fischart", "Fish species")}">${PREY.map(p => `<button type="button" role="tab" data-pk="${p.k}"><img src="${cut("f_" + FISHSP[p.k])}" alt="" width="180" height="66"><b>${E(p.t).replace(/forelle$/, "&shy;forelle")}</b></button>`).join("")}</div>
      <div class="uw-g"><div><div class="uw" id="prStage"><div class="uw-ov"></div>${PAUSE}</div></div><div id="prInfo" aria-live="polite"></div></div>
      <div id="prCard"></div>
      <div class="flowhl">${T("<b>Grundregel:</b> Fische sind oft auf wenige Beutetypen fixiert. Zuerst herausfinden, was treibt oder im Netz ist (siehe Probe), dann Größe und Silhouette passend wählen.", "<b>Basic rule:</b> fish are often fixed on a few prey types. First find out what is drifting or in the net (see Sampling), then pick a matching size and silhouette.")}</div>`;
    const box = $("#prStage"), ov = box.querySelector(".uw-ov"), items = () => DIET[pk].map(k => P_[k]);
    /* Plätze der Bildpunkte je Schicht */
    const spots = () => { const n = {film: [[.40], [-.62, .40]], drift: [[-.66], [-.70, .74]], grund: [[-.58], [-.62, .66], [-.70, .02, .74]]}, c = {}, L = LIE[pk]; items().forEach(i => { c[i[3]] = (c[i[3]] || 0) + 1; }); const u = {}; return items().map(i => { const l = i[3], k = u[l] = (u[l] || 0) + 1; return {x: n[l][c[l] - 1][k - 1], y: l === "film" ? .13 : l === "drift" ? -.36 * L.D : -L.D + .10}; }); };
    let dots = [];
    function overlay() {
      const sp = spots(); ov.innerHTML = items().map((i, n) => `<button type="button" class="uw-c" data-pi="${n}" aria-pressed="${n === sel}"><img src="${i[2] ? photo(i[2]) : cut("f_minnow")}" alt=""${i[2] ? "" : ' class="ct"'}><span>${E(i[1])}</span></button>`).join("");
      dots = [...ov.children].map((el, n) => ({el, x: sp[n].x, y: sp[n].y})); if (S && S.v && S.v.W) place(S.v, dots); else dots.forEach(d => { d.el.style.left = (d.x + 1) * 50 + "%"; d.el.style.top = (.40 - d.y) / 1.53 * 100 + "%"; });
    }
    function info() {
      const i = items()[sel], g = GROUP_BY_ID[i[0]], f = flyBtn(i[4]), wo = {film: T("Oberfläche", "Surface"), drift: T("Drift, Mittelwasser", "Drift, mid-water"), grund: T("Am Grund", "On the bottom")}[i[3]];
      $("#prInfo").innerHTML = `<article class="lc"><div class="lc-h">${i[2] ? `<img src="${photo(i[2])}" alt="">` : `<img class="ct" src="${cut("f_minnow")}" alt="">`}<div><h3>${E(i[1])}</h3><span>${wo}</span></div></div>
        ${g ? `<p>${E(g.info)}</p>` : `<p>${T("Große Fische nehmen zunehmend Fische. Dazu passen Streamer.", "Large fish increasingly take fish. Streamers match them.")}</p>`}
        ${f ? `<h4>${T("Passende Fliege", "Matching fly")}</h4><div class="fb">${f}</div>` : ""}
        ${g ? `<div class="nb-act"><button type="button" class="btn" data-open="${i[0]}">${T("Insekt ansehen", "View the insect")}</button></div>` : ""}</article>`;
    }
    function text() {
      const p = PREY.find(x => x.k === pk), c = (h, t, w) => `<article class="card-s${w || ""}"><h4>${h}</h4><p>${E(t)}</p></article>`;
      $("#prCard").innerHTML = `<h3 class="sub">${E(p.t)}</h3><p class="lead2">${E(p.lead)}</p><div class="cards2 pr-c">${c(T("Wo sie steht", "Where it holds"), p.stand)}${c(T("So nutzt du es", "How to use it"), p.tips, " hi")}${c(T("Was sie frisst", "What it eats"), p.food)}${c(T("Im Jahresverlauf", "Through the year"), p.season)}</div>`;
    }
    const opts = () => { const L = LIE[pk], fi = [{sp: FISHSP[pk], L: pk === "barbe" ? .52 : .46, x: 0, y: -L.D * L.h[1], z: -.34}]; if (DIET[pk].includes("fish")) for (let k = 0; k < 4; k++) fi.push({sp: "minnow", L: .10 + k * .012, x: -.5, y: -.4, z: -.3, k}); const list = items(); return Object.assign({air: .40, foot: .13, fresh: 1, sprites: list.filter(i => i[5]).map(i => ({id: i[5], src: cut(i[5]), w: .15, on: false})), fish: fi}, L); };
    const frame = (v, t, dt) => {
      const L = LIE[pk], i = items()[sel], f = v.fish[0], home = [L.h[0] * v.W / 2, -L.D * L.h[1], -.34], P = 7.2, T0 = 3.3, tau = (t - t0) % P, y = layY(i[3], L.D), mx = i[3] === "grund" ? home[0] - f.L * .55 : home[0] - f.L * .45;
      for (const k in v.spr) v.spr[k].on = false;
      const bx = mix(-v.W / 2 - .15, mx, tau / T0), eaten = tau > T0;
      if (i[4] === "muddler") { v.fish.slice(1).forEach((m, k) => { m.on = !(eaten && k === 0) || tau > P - .1; const q = tau < T0 ? 0 : tau - T0; m.x = bx + (k ? .10 + k * .07 : 0) - q * (.5 + k * .1); m.y = y + (k ? Math.sin(t * 1.3 + k * 2) * .02 + (k - 2) * .035 : 0) + q * .04 * (k - 1.5); m.z = -.17 - k * .05; m.hz = 3.4 + Math.min(q, 1) * 3; m.amp = 1; m.pit = 0; }); }
      else if (i[5]) { const s = v.spr[i[5]]; if (s) { const a = at(i[5]); s.on = !eaten; s.x = bx; s.z = -.16; s.rot = i[3] === "film" ? .03 * Math.sin(t * 2.3) : .22 * Math.sin(t * 1.7) + .1; s.y = i[3] === "film" ? v.wave(bx) + (a[2] - .5) * s.w * s.ar : y + .018 * Math.sin(t * 2.1); s.a = ease(tau / .5); } }
      if (i[4] !== "muddler") v.fish.slice(1).forEach((m, k) => { m.on = true; const w = v.W / 2; m.x = w * .78 + Math.sin(t * .31 + k * 1.9) * .10; m.y = -.34 * L.D + Math.sin(t * .5 + k) * .03 + (k - 1.5) * .045; m.z = -.55 - k * .08; m.hz = 2.2; m.amp = .8; m.pit = 0; });
      hunt(f, home, [mx, i[3] === "film" ? -.005 : y, -.16], tau, T0, dt, {lead: i[3] === "film" ? 1.5 : 1.2, pit: i[3] === "grund" ? -.30 : null});
      if (i[3] === "film" && tau >= T0 && f.last < T0) v.ring(mx, .016); f.last = tau;
    };
    function draw(fresh) {
      host.querySelectorAll("[data-pk]").forEach(b => b.setAttribute("aria-selected", b.dataset.pk === pk)); overlay(); info(); text();
      if (fresh) { const o = opts(); if (!S) { S = stage(box, Object.assign(o, {label: T("Fisch und seine Beute im Fluss", "Fish and its prey in the river"), frame, build: v => place(v, dots)})); box._s = S; } else S.set(o); }
      if (S.v) t0 = S.v.time;
    }
    host.addEventListener("click", e => {
      const a = e.target.closest("[data-pk]"); if (a) { pk = a.dataset.pk; sel = 0; draw(true); return; }
      const b = e.target.closest("[data-pi]"); if (b) { sel = +b.dataset.pi; draw(false); ov.children[sel].focus({preventScroll: true}); return; }
      const o = e.target.closest("[data-open]"); if (o) openGroup(o.dataset.open);
    });
    draw(true);
  })();

  /* ========== Lebenszyklen ========== */
  const MG = id => GROUP_BY_ID[id];
  const midge = () => { const L = MG("midge_larva"), P = MG("midge_pupa"), A = MG("midge_adult"), o = findOrder("midge"), S = (k, t, g, d) => ({k, t, when: g.day, look: [], behavior: g.info, fish: {how: g.tip, depth: d, hook: hookTxt(g), flies: []}});
    return {stages: [S("larve", T("Larve", "Larva"), L, T("Am Grund", "On the bottom")), S("puppe", T("Puppe & Aufstieg", "Pupa & ascent"), P, T("Mittelwasser bis Film", "Mid-water to film")), Object.assign(S("adult", "Adult", A, T("Oberfläche", "Surface")), {look: o.id_features.slice(0, 3)})]}; };
  /* je Ordnung: Abschnitt und je Stadium Platz im Bild (x-Anteil, Höhe in m), Foto oder freigestellte Fliege, Fliege auf der Bühne, Bewegung, passende Muster */
  const LIFE = {
    mayfly: {D: .92, flow: .34, rough: .010, weed: 40, stones: [[-.62, -.55, .17], [.44, -1.0, .22], [.9, -.6, .12]], st: {
      ei: [-.80, -.42, "", "", "", []], nymph: [-.40, -.80, "sub_g-siphlonurus-armatus.jpg", "ptn", "grund", ["ptn", "hares"]], aufstieg: [.16, -.36, "c:cdcemerger", "cdcemerger", "auf", ["klinkhammer", "partridgeorange", "cdcemerger"]], dun: [.66, .10, "sub_ephemera-danica.jpg", "bwo", "film", ["adams_std", "bwo", "comparadun"]], spinner: [-.14, .43, "sub_ephemera-vulgata.jpg", "rustyspinner", "luft", ["cdcspent", "rustyspinner"]]}},
    caddis: {D: .92, flow: .40, rough: .014, weed: 0, stones: [[-.50, -.5, .19], [.30, -.9, .24], [.88, -.5, .13], [-.1, -1.6, .2]], st: {
      ei: [-.82, -.36, "", "", "", []], larve: [-.42, -.80, "sub_cheumatopsyche.jpg", "caddislarva", "grund", ["peepingcaddis", "czech", "caddislarva"]], puppe: [.18, -.36, "c:caddispupa", "caddispupa", "auf", ["caddispupa", "partridgeorange"]], adult: [.62, .16, "sub_phryganea-grandis.jpg", "caddis", "lauf", ["caddis", "goddard"]]}},
    stone: {D: .80, flow: .48, rough: .022, weed: 0, stones: [[.94, -.55, .86], [-.60, -.5, .18], [.10, -1.0, .22], [.52, -.5, .14]], st: {
      ei: [-.82, -.30, "", "", "", []], nymph: [-.36, -.68, "sub_perla-bipunctata-grandis.jpg", "kaufmannstone", "grund", ["rubberlegs", "kaufmannstone", "goldenstone"]], wanderung: [.40, -.40, "sub_acroneuria.jpg", "prince", "ufer", ["kaufmannstone", "prince"]], adult: [.66, .24, "ins_pteronarcys.jpg", "stimulator", "film", ["stimulator", "yellowsally"]]}},
    midge: {D: .92, flow: .10, rough: .004, weed: 60, stones: [[-.7, -.9, .14], [.6, -1.3, .18]], st: {
      larve: [-.60, -.80, "ins_bloodworm.jpg", "sanjuan", "grund", ["sanjuan"]], puppe: [.02, -.40, "ins_midgepupa.jpg", "zebra", "auf", ["zebra", "shuttlecock"]], adult: [.60, .14, "ins_chironomidae.jpg", "griffith", "film", ["griffith", "cdcmidge"]]}}
  };
  const EGG = `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#F0D98A" stroke="#8a6f2c" stroke-width="1.200"><circle cx="17" cy="20" r="6"/><circle cx="29" cy="17" r="6"/><circle cx="23" cy="28" r="6"/><circle cx="34" cy="28" r="6"/><circle cx="14" cy="32" r="6"/><circle cx="27" cy="38" r="5"/></g></svg>`;
  const pic = s => !s ? EGG : s.startsWith("c:") ? `<img class="ct" src="${cut(s.slice(2))}" alt="">` : `<img src="${photo(s)}" alt="">`;
  /* host = Element, key = Ordnung */
  function life(host, key) {
    const data = key === "midge" ? midge() : DEEP[key], L = LIFE[key], ks = data.stages.map(s => s.k).filter(k => L.st[k]); let cur = ks.find(k => L.st[k][3]), S = null, t0 = 0, dots = [];
    host.innerHTML = `<div class="uw-g"><div><div class="uw life"><svg class="uw-w" aria-hidden="true"></svg><div class="uw-ov"></div>${PAUSE}</div></div><div class="lc-w" aria-live="polite"></div></div>`;
    const box = host.querySelector(".uw"), ov = host.querySelector(".uw-ov"), way = host.querySelector(".uw-w"), by = k => data.stages.find(s => s.k === k);
    ov.innerHTML = ks.map(k => `<button type="button" class="uw-c" data-ls="${k}">${L.st[k][2] ? pic(L.st[k][2]) : EGG}<span>${E(by(k).t)}</span></button>`).join("");
    dots = ks.map((k, i) => ({el: ov.children[i], x: L.st[k][0], y: L.st[k][1]}));
    const lay = v => { place(v, dots); const P = dots.map(d => [parseFloat(d.el.style.left), parseFloat(d.el.style.top)]), w = box.clientWidth, h = box.clientHeight; way.setAttribute("viewBox", `0 0 ${w} ${h}`);
      let d = ""; P.forEach((p, i) => { const q = P[(i + 1) % P.length], back = i === P.length - 1; if (back && P.length < 4) return; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], b = back ? .22 : -.16, l = Math.hypot(dx, dy), c = [mx + dy * b, my - dx * b], u = 34 / l, pt = t => [(1 - t) * (1 - t) * p[0] + 2 * t * (1 - t) * c[0] + t * t * q[0], (1 - t) * (1 - t) * p[1] + 2 * t * (1 - t) * c[1] + t * t * q[1]], a = Array.from({length: 13}, (_, j) => pt(mix(u, 1 - u * 1.08, j / 12))), e = a[12], f = a[11], an = Math.atan2(e[1] - f[1], e[0] - f[0]), ar = s => `L${(e[0] - 9 * Math.cos(an + s)).toFixed(1)} ${(e[1] - 9 * Math.sin(an + s)).toFixed(1)}`; if (l > 78) d += "M" + a.map(z => z.map(n => n.toFixed(1)).join(" ")).join("L") + `M${e[0].toFixed(1)} ${e[1].toFixed(1)}${ar(.5)}M${e[0].toFixed(1)} ${e[1].toFixed(1)}${ar(-.5)}`; }); way.innerHTML = `<path d="${d}"/>`; };
    function card() {
      const s = by(cur), l = L.st[cur], f = s.fish;
      host.querySelector(".lc-w").innerHTML = `<article class="lc"><div class="lc-h">${l[2] ? pic(l[2]) : `<span class="lc-e">${EGG}</span>`}<div><h3>${E(s.t)}</h3><span>${E(s.when)}</span></div></div>
        ${s.look.length ? `<ul class="lc-l">${s.look.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : ""}<p>${E(s.behavior)}</p>
        <div class="lc-f"><h4>${T("So fischst du es", "How to fish it")}</h4><p>${E(f.how)}</p>${f.hook !== "–" ? `<dl class="nb-kv"><div><dt>${T("Haken", "Hook")}</dt><dd>${E(f.hook)}</dd></div><div><dt>${T("Tiefe", "Depth")}</dt><dd>${E(f.depth)}</dd></div></dl>` : ""}
        ${l[5].length ? `<div class="fb">${l[5].map(flyBtn).join("")}</div>` : ""}</div></article>`;
      ks.forEach((k, i) => ov.children[i].setAttribute("aria-pressed", k === cur));
    }
    const frame = (v, t, dt) => {
      const l = L.st[cur], D = L.D, f = v.fish[0], W = v.W / 2, k = l[3], m = l[4], home = [W * .10, -D * .66, -.42]; for (const i in v.spr) v.spr[i].on = false;
      if (!k || !v.spr[k]) { rest(f, home, dt); return; }
      const s = v.spr[k], a = at(k), P = 8, T0 = 4.2, tau = (t - t0) % P, film = y => y + (a[2] - .5) * s.w * s.ar; let x, y, rot = 0, meet, o = {};
      if (m === "grund") { meet = [W * .10 - f.L * .5, -D + .08, -.16]; x = mix(-W * .9, meet[0], tau / T0); y = -D + .075 + .012 * Math.sin(t * 2.2); rot = .12 * Math.sin(t * 1.9); o.pit = -.30; }
      if (m === "ufer") { x = mix(-W * .3, W * .62, tau / P); y = -D + .08 + Math.max(0, x / W - .35) * .9; rot = -.45 * ease((x / W - .3) * 4); meet = null; s.flip = true; }
      if (m === "auf") { meet = [W * .10 - f.L * .35, -.12, -.16]; const q = tau / T0; x = mix(-W * .72, meet[0], q); y = mix(-D + .08, meet[1], ease(q * 1.02)); rot = -.65 * Math.sin(Math.min(1, q) * Math.PI) + .08 * Math.sin(t * 5); }
      if (m === "film" || m === "lauf") { meet = [W * .10 - f.L * .35, -.004, -.16]; const j = m === "lauf" ? .05 * Math.sin(tau * 5.2) : 0; x = mix(-W - .12, meet[0], tau / T0) + j * (1 - ease((tau - T0 + .6) / .6)); y = film(v.wave(x)) + (m === "lauf" ? Math.abs(Math.sin(tau * 5.2)) * .035 * (1 - ease((tau - T0 + .5) / .5)) : 0); rot = .04 * Math.sin(t * 2.4); }
      if (m === "luft") { meet = [W * .10 - f.L * .35, -.004, -.16]; const d = 2.4; if (tau < d) { x = mix(-W * .75, -W * .35, tau / d); y = .30 + .11 * Math.sin(tau * 5.4); rot = .5 * Math.cos(tau * 5.4); } else { const q = (tau - d) / (T0 - d); x = mix(-W * .35, meet[0], q); y = Math.max(film(v.wave(x)), .30 - (tau - d) * 1.1); rot = 0; } }
      s.x = x; s.y = y; s.z = -.16; s.rot = rot; s.on = !meet || tau < T0; s.a = ease(tau / .5) * (meet ? 1 : 1 - ease((tau - P + .6) / .6));
      if (meet) { hunt(f, home, meet, tau, T0, dt, o); if (meet[1] > -.05 && tau >= T0 && f.last < T0) v.ring(meet[0], m === "lauf" ? .026 : .015); f.last = tau; } else rest(f, home, dt);
    };
    host.addEventListener("click", e => { const b = e.target.closest("[data-ls]"); if (!b) return; cur = b.dataset.ls; if (S.v) { t0 = S.v.time; for (const i in S.v.spr) S.v.spr[i].flip = false; } card(); });
    card(); dots.forEach(d => { d.el.style.left = (d.x + 1) * 50 + "%"; d.el.style.top = (.62 - d.y) / (.62 + L.D + .12) * 100 + "%"; });
    S = stage(box, Object.assign({air: .62, foot: .12, frame, build: lay, label: T("Lebenszyklus im Fluss, vom Grund bis in die Luft", "Life cycle in the river, from the bottom to the air"), fish: [{sp: "trout", L: .44, x: 0, y: -.6, z: -.42}], sprites: ks.map(k => L.st[k][3]).filter(Boolean).map(i => ({id: i, src: cut(i), w: .17, on: false}))}, L)); box._s = S;
  }
  window.lifeScene = life;
  (function lifePage() {
    const g = $("#lifeGrid"); if (!g) return; const KEYS = ["mayfly", "caddis", "stone", "midge"]; let k = "mayfly";
    g.className = ""; g.innerHTML = `<div class="opick" role="tablist" aria-label="${T("Ordnung", "Order")}">${KEYS.map(id => { const o = findOrder(id); return `<button type="button" role="tab" data-lo="${id}"><img src="${photo(o.photo)}" alt=""><b>${E(o.de).replace(/(fliegen|mücken)$/, "&shy;$1")}</b></button>`; }).join("")}</div><div id="lifeBox"></div><p class="hint" id="lifeTip"></p>`;
    const draw = () => { const n = document.createElement("div"); n.id = "lifeBox"; $("#lifeBox").replaceWith(n); life(n, k); $("#lifeTip").innerHTML = `${E(findOrder(k).stageTip)}${DEEP[k] ? ` ${xref(k, T("Zur Seite ", "Go to ") + findOrder(k).de, "linkbtn")}` : ""}`; g.querySelectorAll("[data-lo]").forEach(b => b.setAttribute("aria-selected", b.dataset.lo === k)); };
    g.addEventListener("click", e => { const b = e.target.closest("[data-lo]"); if (b) { k = b.dataset.lo; draw(); } }); draw();
  })();
  ["mayfly", "caddis", "stone"].forEach(k => { const n = document.getElementById("stage-" + k); if (n) life(n, k); });

  /* ========== Technik nach Stadium ========== */
  (function tech() {
    const host = $("#tab-tech"); if (!host || typeof TECH === "undefined") return; let st = "nymph", fl = "run", S = null, t0 = 0, ph = -1, tab = "how";
    /* Abschnitt je Strömung; Fliegen und Ablauf je Stadium. ph = Bildunterschriften: Anwurf, Drift, Biss, Anschlag */
    const FL = {riffle: {D: .56, flow: .85, rough: .050, weed: 0, stones: [[-.66, -.35, .13], [-.12, -.6, .11], [.44, -.5, .14], [.86, -.3, .09], [.1, -1.2, .16]], seed: 11}, run: {D: .95, flow: .45, rough: .015, weed: 24, stones: [[-.72, -.7, .16], [.60, -.9, .22], [.1, -1.6, .2]], seed: 23}, pool: {D: 1.35, flow: .18, rough: .004, weed: 80, stones: [[-.80, -1.0, .24], [.76, -1.4, .32], [.2, -2.2, .28]], seed: 37}};
    const M = {
      nymph: {fly: "ptn", ph: [T("Deutlich oberhalb des Fisches einwerfen", "Cast well upstream of the fish"), T("Sinken lassen: Am Grund ist die Strömung langsamer als oben", "Let it sink: the current is slower at the bottom than on top"), T("Biss: Der Indikator stoppt, zuckt oder taucht weg", "Take: the indicator stops, twitches or dips"), T("Im Zweifel anschlagen: kurz und flüssig", "When in doubt, set the hook: short and smooth")]},
      emerger: {fly: "klinkhammer", ph: [T("Trockenfliege mit Emerger als Dropper ablegen", "Lay down the dry fly with the emerger as a dropper"), T("Der Emerger hängt 40–60 cm dahinter im Film", "The emerger hangs in the film 40–60 cm behind"), T("Biss: Die Oberfläche wölbt sich, oft ohne Schnauze", "Take: the surface bulges, often without a snout"), T("Mit kleiner Verzögerung ruhig anheben", "Lift calmly after a short pause")]},
      dry: {fly: "adams_std", ph: [T("Etwa 30–60 cm oberhalb des Fisches ablegen", "Land it about 30–60 cm above the fish"), T("Ohne Zug treiben lassen: kein V hinter der Fliege", "Drift it without drag: no V behind the fly"), T("Biss: ein Ring um die Fliege", "Take: a ring around the fly"), T("Einen Moment warten, dann anheben, nicht reißen", "Wait a moment, then lift, don’t yank")]},
      spinner: {fly: "rustyspinner", ph: [T("Spent-Spinner flach in den Film legen", "Lay the spent spinner flat in the film"), T("Sie sammeln sich in Rinnen, Kehrwasser und am Poolende", "They collect in seams, eddies and the tail of the pool"), T("Biss: ein leiser, schlürfender Ring", "Take: a quiet, sipping ring"), T("Auf den Ring achten, nicht auf die Fliege", "Watch the ring, not the fly")]},
      caddis: {fly: "caddis", ph: [T("Quer über die Strömung anbieten", "Offer it across the current"), T("Mit kleinen Zupfern über die Oberfläche laufen lassen", "Skitter it over the surface with small twitches"), T("Biss: spritzig und kräftig", "Take: splashy and hard"), T("Auch am Ende des Swings kommt der Biss", "The take also comes at the end of the swing")]},
      terr: {fly: "foamant", ph: [T("Dicht am bewachsenen Ufer einwerfen, der Plop darf sein", "Cast tight to the overgrown bank, a plop is fine"), T("Kurz treiben lassen, unter Büschen und Gras", "Let it drift briefly, under bushes and grass"), T("Biss: plötzlich, aus dem Schatten des Ufers", "Take: sudden, from the shade of the bank"), T("Sofort anschlagen", "Set the hook at once")]}
    };
    const P = 9.5, T1 = 1.3, T2 = 5.4, T3 = 6.6;
    host.innerHTML = `<div class="page-head"><h2>${T("Technik nach Stadium", "Technique by stage")}</h2><p>${T("Stadium und Strömung wählen und zusehen: Anwurf, Drift, Biss und Anschlag.", "Pick stage and current and watch: cast, drift, take and hook set.")}</p></div>
      <div class="tpick" id="techStage" role="tablist" aria-label="${T("Stadium", "Stage")}">${TECH.map(x => `<button type="button" role="tab" data-ts="${x.k}"><img src="${cut(M[x.k].fly)}" alt=""><b>${E(TLAB[x.k])}</b></button>`).join("")}</div>
      <div class="uw-g"><div><div class="uw" id="techStg"><div class="uw-cap" aria-hidden="true"></div>${PAUSE}</div>
        <div class="seg tflow" id="techFlow" role="tablist" aria-label="${T("Strömung", "Current")}">${FLOWS.map(([k, l]) => `<button type="button" role="tab" data-tf="${k}">${E(l)}</button>`).join("")}</div>
        <ol class="tst" id="techSteps"></ol></div><div id="techCard" aria-live="polite"></div></div>
      <h3 class="sub">${T("Steigende Fische lesen", "Reading rising fish")}</h3><p class="hint">${T("Die Ringform ist ein Hinweis, kein Beweis: Ein sanftes Schlürfen kann Dun, Spinner, Emerger, Zuckmücke oder Ameise sein. Schau, was tatsächlich treibt.", "The rise form is a clue, not proof: a gentle sip can be a dun, spinner, emerger, midge or ant. Look at what is actually drifting.")}</p>
      ${cmpTbl([T("Das siehst du", "What you see"), T("Das frisst der Fisch", "What the fish is eating"), T("Das bietest du an", "What you offer")], RISES)}`;
    const box = $("#techStg"), cap = box.querySelector(".uw-cap");
    const RB = id => { const r = RECIPES.find(x => x.id === id); return r && r.bfly ? flyBtn(r.bfly) : ""; };
    function card() {
      const t = TECH.find(x => x.k === st), h = (a, b) => `<h4>${a}</h4><p>${E(b)}</p>`, tabs = [["how", T("So geht’s", "How to")], ["gear", T("Ausrüstung", "Gear")], ["err", T("Fehler", "Mistakes")]];
      host.querySelectorAll("[data-ts]").forEach(b => b.setAttribute("aria-selected", b.dataset.ts === st)); host.querySelectorAll("[data-tf]").forEach(b => { b.setAttribute("aria-selected", b.dataset.tf === fl); b.classList.toggle("on", b.dataset.tf === fl); });
      $("#techCard").innerHTML = `<article class="lc"><div class="lc-t"><h3>${E(t.t)}</h3><span>${E(t.sub)}</span></div>
        <div class="flowhl"><b>${E(FLOWS.find(f => f[0] === fl)[1])}:</b> ${E(t.flow[fl])}</div>
        <div class="seg lc-s" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-tt="${k}" aria-selected="${k === tab}" class="${k === tab ? "on" : ""}">${l}</button>`).join("")}</div>
        ${tab === "how" ? h(T("Wann", "When"), t.when) + h(T("Die Idee", "The idea"), t.idea) + h(T("Biss erkennen", "Spotting the take"), t.bite) : tab === "gear" ? `<p>${E(t.gear)}</p><h4>${T("Muster", "Patterns")}</h4><div class="fb">${t.flies.map(RB).join("")}</div>` : `<ul class="lc-l x">${t.err.map(x => `<li>${E(x)}</li>`).join("")}</ul>${t.extra ? h(T("Gut zu wissen", "Good to know"), t.extra) : ""}`}
        <h4>${T("Typische Insekten", "Typical insects")}</h4><div class="lc-i">${t.groups.filter(g => GROUP_BY_ID[g]).map(g => `<button type="button" data-open="${g}"><img src="${photo(GROUP_BY_ID[g].img)}" alt="" loading="lazy"><span>${E(GROUP_BY_ID[g].de)}</span></button>`).join("")}</div></article>`;
      $("#techSteps").innerHTML = M[st].ph.map(x => `<li>${E(x)}</li>`).join(""); ph = -1;
    }
    const phase = n => { if (n === ph) return; ph = n; cap.textContent = M[st].ph[n]; [...$("#techSteps").children].forEach((l, i) => l.classList.toggle("on", i === n)); };
    const eye = s => { const a = at(s.id), dx = (a[0] - .5) * s.w, dy = (.5 - a[1]) * s.w * s.ar, c = Math.cos(s.rot), n = Math.sin(s.rot); return [s.x + dx * c - dy * n, s.y + dx * n + dy * c, s.z]; };
    const frame = (v, t, dt) => {
      const F = FL[fl], D = F.D, W = v.W / 2, f = v.fish[0], A = v.o.air, m = M[st], tau = (t - t0) % P, k = m.fly; phase(tau < T1 ? 0 : tau < T2 - .15 ? 1 : tau < T3 ? 2 : 3);
      for (const i in v.spr) v.spr[i].on = false; const s = v.spr[k]; if (!s) return; const a = at(k), sf = i => (at(i)[2] - .5) * v.spr[i].w * v.spr[i].ar, deep = st === "nymph", hx = W * (deep ? .26 : .22), home = [hx, deep ? -D + .10 + f.L * .10 : -Math.min(D * .55, .55), -.30];
      const meet = deep ? [hx - f.L * .52, -D + .085, -.16] : [hx - f.L * .36, st === "emerger" ? -.035 : -.004, -.16], x0 = -W * .84, go = clamp((tau - .7) / (T2 - .7), 0, 1), fall = ease(tau / .7), out = ease((tau - T3 - .15) / .9), al = ease(tau / .25) * (1 - ease((tau - P + .7) / .5));
      let x = mix(x0, meet[0], go), y; const top = [W * .62, A * 1.15, -.02];
      if (deep) {
        /* Indikator treibt oben schneller, die Nymphe sinkt und bleibt zurück */
        const q = ease(go * 1.9), sink = mix(-.02, meet[1], q); y = tau < .7 ? mix(A * .8, 0, fall) : sink; const bite = clamp((tau - T2) / .35, 0, 1) * (1 - ease((tau - T3) / .3)), ix = mix(x0 + .03, meet[0] + D * .34, go) + bite * .03, iy = (tau < .7 ? mix(A * .9, 0, fall) : v.wave(ix)) - bite * .055;
        s.on = true; s.a = al; const lift = out * .5; s.x = x + lift * .5; s.y = y + lift * D; s.rot = .10 * Math.sin(t * 2.4) - .2 * (1 - q); s.z = -.16; if (tau > T2) { s.x = f.x - f.L * .37 + .01; s.y = f.y + .0; s.a = al * (1 - ease((tau - T2) / .1)); }
        const e = eye(s), tip = tau > T2 ? [f.x - f.L * .352, f.y + f.L * .03, -.15] : e, I = [ix + out * .10, iy + out * .16, -.14], g = tau > T2 ? 0 : (1 - q) * .10; v.line(0, [tip, [mix(tip[0], I[0], .5) - g, mix(tip[1], I[1], .5) - g * .3, -.15], I], 1.5, "#eef3df", al * .95); v.line(1, [I, [mix(I[0], top[0], .4), mix(I[1], top[1], .28) - (1 - out) * .05, -.06], top], 2.2, "#d7e04a", al);
        const b = v.spr.ind; b.on = true; b.a = al; b.x = I[0]; b.y = I[1] + .008; b.z = -.13; b.rot = -.35 * bite - .1 * out;
        hunt(f, home, meet, tau, T2, dt, {lead: 1.0, pit: -.06, back: 2.6});
      } else {
        const skate = st === "caddis" ? 1 - ease((tau - T2 + .5) / .4) : 0, hop = skate * Math.abs(Math.sin(tau * 4.6)), plop = st === "terr"; x += skate * .05 * Math.sin(tau * 9.2) * (tau > .7 ? 1 : 0);
        const lie = v.wave(x); y = tau < .7 ? mix(A * .85, lie, plop ? fall * fall : fall) : lie + hop * .03; if (plop && tau >= .7 && f.p0 < .7) v.ring(x, .02); f.p0 = tau; const gone = tau > T2;
        s.on = true; s.x = x; s.y = y + sf(k); s.z = -.16; s.rot = .035 * Math.sin(t * 2.2); s.a = al * (gone ? 1 - ease((tau - T2) / .08) : 1); let e = gone ? [f.x - f.L * .345, f.y + f.L * .05, -.15] : eye(s);
        if (st === "emerger") { const d = v.spr.adams_std, gap = .46 * Math.min(1, W); d.on = true; d.a = al; d.x = x + gap - out * .1; d.y = (tau < .7 ? mix(A * .85, 0, fall) : v.wave(d.x)) + sf("adams_std") + out * .12 - (gone ? .02 * (1 - out) : 0); d.z = -.16; d.rot = .04 * Math.sin(t * 2); const de = eye(d); v.line(0, [e, [mix(e[0], d.x, .5), -.03 + out * .06, -.15], [d.x + d.w * .12, d.y - d.w * .16, -.15]], 1.4, "#eef3df", al * .95); e = de; }
        /* lockere Schnur bis zum Anschlag, dann straff */
        const sl = (1 - out) * (st === "caddis" ? .3 : 1), mx = mix(e[0], top[0], .45), wy = sl > .02 ? .006 : 0; v.line(1, [e, [mix(e[0], mx, .34), mix(e[1] + .03 * out, wy + v.wave(e[0] + .1), sl), -.10], [mix(e[0], mx, .68) + .02 * sl, mix(mix(e[1], top[1], .3), .012 + .02 * Math.sin(3 + x * 9) * sl, sl), -.07], [mx + .06 * sl, mix(mix(e[1], top[1], .45), A * .16, sl), -.05], top], 2.0, "#d7e04a", al);
        if (st === "spinner") [1, 2].forEach(i => { const n = v.spr["sp" + i]; n.on = true; n.x = ((x + W + i * .55 * W + (tau > T2 ? (tau - T2) * F.flow * .8 : 0)) % (2 * W)) - W; n.y = v.wave(n.x) + (at("cdcspent")[2] - .5) * n.w * n.ar; n.a = al * .95; n.z = -.28 - i * .1; n.rot = .05 * Math.sin(t * 2 + i); });
        const hard = st === "caddis" || plop; hunt(f, home, meet, tau, T2, dt, {lead: hard ? .75 : 1.5, back: hard ? 1.5 : 2.2, pit: st === "emerger" ? .30 : null}); if (tau >= T2 && f.last < T2) v.ring(meet[0], st === "spinner" ? .009 : st === "emerger" ? .012 : hard ? .034 : .018); f.last = tau;
      }
      if (!deep) v.lines[0] && st !== "emerger" && v.line(0, null);
    };
    const opts = () => { const F = FL[fl], air = .34 + F.D * .10, H = air + F.D * 1.12 + .03, w = .15 * H + .02, L = .22 * H + .13, ids = [M[st].fly]; const sp = ids.map(i => ({id: i, src: cut(i), w: i === "ptn" ? w * .92 : w, on: false})); if (st === "nymph") sp.push({id: "ind", src: IND, w: w * .30, order: 7, on: false}); if (st === "emerger") sp.push({id: "adams_std", src: cut("adams_std"), w: w * .95, on: false}); if (st === "spinner") [1, 2].forEach(i => sp.push({id: "sp" + i, src: cut("cdcspent"), w: w * .72, on: false})); return Object.assign({air, fresh: 1, sprites: sp, fish: [{sp: "trout", L, x: 0, y: -.5, z: -.3}]}, F); };
    /* Indikator: zweifarbige Kugel */
    const IND = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), a = g.createRadialGradient(46, 40, 6, 64, 64, 62); a.addColorStop(0, "#ffd9a8"); a.addColorStop(.35, "#ff7a1f"); a.addColorStop(1, "#b8410a"); g.fillStyle = a; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.save(); g.clip(); const b = g.createLinearGradient(0, 70, 0, 128); b.addColorStop(0, "#fbfbf6"); b.addColorStop(1, "#b9beb6"); g.fillStyle = b; g.fillRect(0, 74, 128, 54); g.restore(); return c.toDataURL(); })();
    function draw(fresh) { card(); if (fresh) { const o = opts(); if (!S) { S = stage(box, Object.assign(o, {frame, label: T("Fliege treibt zum Fisch: Anwurf, Drift, Biss, Anschlag", "Fly drifting to the fish: cast, drift, take, hook set")})); box._s = S; } else S.set(o); if (S.v) t0 = S.v.time; } }
    host.addEventListener("click", e => {
      let b = e.target.closest("[data-ts]"); if (b) { st = b.dataset.ts; draw(true); return; }
      b = e.target.closest("[data-tf]"); if (b) { fl = b.dataset.tf; draw(true); return; }
      b = e.target.closest("[data-tt]"); if (b) { tab = b.dataset.tt; card(); $(`[data-tt="${tab}"]`).focus({preventScroll: true}); return; }
      b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open);
    });
    draw(true);
  })();
})();
