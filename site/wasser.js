"use strict";
/* Vier Seiten mit der Unterwasser-Bühne (uw.js): Fischarten, Probe & Wasserqualität, Lebenszyklen (auch auf den Seiten der drei großen Ordnungen),
   Technik nach Stadium. Hier stehen Ablauf, Bildpunkte und Karten; die Texte kommen aus fish-data.js (PREY), deep.js (DEEP), wissen.js (TECH, RISES)
   und data.js. uw.js und three.js laden erst, wenn eine Bühne ins Bild kommt; ohne WebGL 2 bleiben Bildpunkte und Texte. */
(function waterPages() {
  const E = esc, VER = ((document.querySelector('script[src*="app.js"]') || {getAttribute: () => ""}).getAttribute("src").match(/v=(\d+)/) || [])[1] || "1";
  const load = () => loadThree(VER).then(() => window.UW || loadScript("uw.js?v=" + VER)).then(() => { if (!UW.supported()) throw noWebGL(); return UW.ready(); });
  const cut = id => flySrc(`uw_${id}.webp`);
  window.uwPics = "adams adams_std beetle bunnyleech bwo caddis caddislarva caddispupa cdcemerger cdcjigstreamer cdcspent czech daveshopper dubsculpin f_asp f_barbel f_char f_chub f_grayling f_huchen f_marble f_minnow f_pike f_rainbow f_trout foamant frenchie gammarusbead griffith gulpsculp hares huchenaesche huchenforelle huchenkanin huchennase huchenschwarzgelb k_bein k_netzb k_netzv kaufmannstone klinkhammer maraboumuddler muddler peepingcaddis perdigon prince ptn rustyspinner sanjuan scud shuttlecock stimulator t_assel t_baetis t_gamm t_klammer t_koecher t_kriecher t_mueck t_rhyaco t_stein woolly zebra zonker".split(" "); /* zum Speichern für unterwegs (neu.js) */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  /* Freigestellte Fliegen: Öhr (x, y) und Wasserlinie, je als Anteil von Breite und Höhe */
  const ANCH = {ptn: [.015, .28, .4], hares: [.025, .39, .4], frenchie: [.02, .375, .4], perdigon: [.02, .38, .4], klinkhammer: [.21, .77, .60], cdcemerger: [.02, .62, .55], bwo: [.02, .615, .72], adams: [.10, .60, .60], adams_std: [.015, .555, .72], rustyspinner: [.025, .755, .62], cdcspent: [.12, .68, .62], caddis: [.025, .545, .62], griffith: [.02, .53, .62], foamant: [.02, .37, .42], daveshopper: [.015, .36, .5], stimulator: [.02, .42, .60], beetle: [.02, .35, .45], shuttlecock: [.36, .78, .50]};
  const at = id => ANCH[id] || [.03, .4, .5];

  /* Rahmen mit Bühne: lädt beim ersten Blick. Beobachtet wird der Kasten darum, denn ohne Szene sind manche Rahmen ausgeblendet */
  function stage(box, o) {
    const s = {v: null, o};
    s.set = n => { Object.assign(s.o, n); if (s.v) s.v.set(n); };
    lazy3D(box.parentElement, () => load().then(() => { box.classList.remove("flat"); s.v = UW.view(box, s.o); }), () => box.classList.add("flat"));
    return s;
  }
  /* Neue Auswahl von vorn zeigen; angehalten das Bild kurz vor dem Biss, sonst wäre das Tier noch nicht zu sehen */
  const restart = v => { v.kick(); return v.time - (v.run ? 0 : 3); };
  /* Fisch schwimmt von seinem Platz zur Beute, nimmt sie genau zur Zeit T und lässt sich zurückfallen */
  function hunt(f, home, meet, tau, T, dt, o) {
    o = o || {}; const sc = f.L / 1.18 * .42, lead = o.lead || 1.3, up = meet[1] - home[1], pm = o.pit == null ? clamp(up / Math.max(.25, Math.abs(meet[0] - home[0]) + sc) * .8, -.7, .85) : o.pit;
    const a = ease((tau - (T - lead)) / lead), b = ease((tau - T - .12) / (o.back || 1.9)), k = a * (1 - b), pit = tau < T + .1 ? pm * ease((tau - (T - lead)) / (lead * .8)) : pm * (1 - ease((tau - T - .1) / .45)) - pm * .35 * Math.sin(Math.PI * clamp((tau - T - .3) / 1.4, 0, 1));
    const x0 = home[0] + Math.sin(f.un.uPh.value * .11) * .012, y0 = home[1] + Math.sin(f.un.uPh.value * .083 + 1) * .010, back = .10 * f.L * Math.sin(Math.PI * clamp((tau - T) / 2, 0, 1));
    const nx = mix(x0, meet[0] + sc * Math.cos(pm), k) + back, ny = mix(y0, meet[1] - sc * Math.sin(pm), k), nz = mix(home[2], meet[2] == null ? -.16 : meet[2], k);
    const sp = dt > 0 ? Math.min(2, Math.hypot(nx - f.x, ny - f.y, (nz - f.z) * .7) / dt) : 0; f.s = mix(f.s || 0, sp, .15);
    f.yaw = (dt > 0 ? clamp((nz - f.z) / Math.max(dt, .008) * .35, -.35, .35) : 0) * .4 + (f.yaw || 0) * .6; f.x = nx; f.y = ny; f.z = nz; f.pit = pit; f.hz = 1.25 + f.s * 2.2; f.amp = .62 + Math.min(1, f.s * 1.3); f.mo = Math.exp(-Math.pow((tau - T + .05) / .11, 2));
  }
  const rest = (f, home, dt) => hunt(f, home, home, 0, 99, dt);
  /* Knopf für die Bewegung */
  const PAUSE = `<button type="button" class="uw-p" aria-pressed="false" aria-label="${T("Bewegung anhalten", "Pause the motion")}"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="pa" d="M6 4v12M14 4v12"/><path class="pl" d="M6 3.500l10 6.500-10 6.500z"/></svg></button>`;
  document.addEventListener("click", e => { const b = e.target.closest(".uw-p"); if (!b) return; const s = b.closest(".uw")._s; if (!s || !s.v) return; const p = s.v.run; s.v.play(!p); b.setAttribute("aria-pressed", p); });
  /* Bildpunkt auf der Bühne: x von -1 bis 1, y in Metern */
  /* auch für „Drift“ und „Anhieb, Drill & Landung“ (fuehren.js) */
  window.UWK = {VER, stage, restart, hunt, rest, PAUSE, cut, at, ANCH};
  const place = (v, els) => els.forEach(({el, x, y, z}) => { const p = v.project([x * v.W / 2, y, z || 0]); const w = Math.max(34, (el.querySelector("span")?.offsetWidth || 0) / 2 + 6); el.style.left = clamp(p[0], w, v.box.clientWidth - w) + "px"; el.style.top = p[1] + "px"; });


  /* ========== Fischarten: Steckbrief, Beute auf der Bühne, Standplatz, Fliegen ========== */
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
    stone: ["perlidae", T("Steinfliegenlarven", "Stonefly nymphs"), "sub_perla-bipunctata-grandis.jpg", "grund", "kaufmannstone", "kaufmannstone"]
  };
  /* Beutefische: Art auf der Bühne, Länge, Anzahl, Tiefe (Anteil), Name, Fliege, Text */
  const B_ = {
    fish: {sp: "minnow", L: .10, n: 4, y: .40, t: T("Kleine Fische", "Small fish"), fly: "muddler", d: T("Große Fische nehmen zunehmend Fische. Dazu passen Streamer.", "Large fish increasingly take fish. Streamers match them.")},
    koppe: {sp: "minnow", L: .11, n: 3, y: .74, t: T("Kleine Fische", "Small fish"), fly: "dubsculpin", d: T("In vielen Gewässern sind Koppen die wichtigste Fischbeute, dazu kommen junge Äschen. Den Streamer dicht am Grund führen.", "In many waters sculpins are the most important fish prey, along with small grayling. Work the streamer close to the bottom.")},
    weiss: {sp: "chub", L: .17, n: 4, y: .60, t: T("Weißfische", "Coarse fish"), fly: "huchennase", d: T("Die Nase ist die wichtigste Beute, dazu Schneider, Döbel und Barbe. Die Fliege darf groß sein.", "Nase are the most important prey, plus spirlin, chub and barbel. The fly can be big.")},
    salmo: {sp: "grayling", L: .22, n: 2, y: .66, t: T("Äschen und Forellen", "Grayling and trout"), fly: "huchenaesche", d: T("Auch Äschen und Bachforellen gehören zur Beute. Ein gegliederter Streamer in ihren Farben bewegt sich wie ein ganzer Fisch.", "Grayling and brown trout are prey as well. An articulated streamer in their colours moves like one whole fish.")},
    laube: {sp: "asp", L: .11, n: 6, y: .20, t: T("Lauben", "Bleak"), fly: "zonker", d: T("Der Schwarm steht dicht unter der Oberfläche, der Rapfen stößt von der Seite hinein.", "The shoal hangs just below the surface and the asp charges in from the side.")},
    brut: {sp: "minnow", L: .055, n: 8, y: .14, t: T("Fischbrut", "Fish fry"), fly: "clouser", d: T("Im Frühsommer pickt er still einzelne Brütlinge auf. Kleine, helle Streamer bis 5 cm.", "In early summer it quietly picks off single fry. Small, pale streamers up to 5 cm.")},
    rotauge: {sp: "chub", L: .15, n: 4, y: .42, t: T("Weißfische", "Coarse fish"), fly: "deceiver", d: T("Er wartet zwischen den Pflanzen, bis ein Fisch nah genug ist, und schießt dann vor.", "It waits among the weeds until a fish comes close enough, then shoots forward.")},
    hechtl: {sp: "pike", L: .20, n: 1, y: .56, t: T("Junge Hechte", "Young pike"), fly: "hollowfleye", d: T("Hechte fressen auch Artgenossen. Junge brauchen deshalb Pflanzen als Versteck.", "Pike eat their own kind too. That is why young ones need weeds to hide in.")}
  };
  for (const k in B_) P_[k] = Object.assign(["", B_[k].t, "", "drift", B_[k].fly, ""], {bait: B_[k]});
  const DIET = {bachforelle: ["may", "midge", "scud", "fish", "ant"], regenbogen: ["midgep", "may", "scud", "fish", "hopper"], aesche: ["may", "caddis", "snail", "scud", "ant"], barbe: ["scud", "mayg", "midge", "caddis"], doebel: ["hopper", "beetle", "may", "scud", "fish"],
    bachsaibling: ["may", "scud", "caddis", "hopper", "fish"], marmorata: ["koppe", "stone", "caddis", "may"], huchen: ["weiss", "salmo"], rapfen: ["laube", "brut"], hecht: ["rotauge", "hechtl"]};
  /* Standplatz im Bild: x-Anteil, Tiefe als Anteil, Abschnitt */
  const LIE = {
    bachforelle: {h: [.10, .66], D: 1, flow: .38, rough: .016, weed: 46, stones: [[-.34, -.42, .20], [.72, -1.1, .26], [-.86, -1.2, .16], [.34, -1.9, .18]], seed: 21},
    regenbogen: {h: [.08, .46], D: 1, flow: .55, rough: .030, weed: 0, stones: [[-.70, -.8, .15], [.66, -.6, .12], [.2, -1.7, .22]], seed: 33},
    aesche: {h: [.10, .72], D: 1, flow: .42, rough: .012, weed: 20, stones: [[-.82, -1.0, .13], [.84, -.9, .10]], seed: 45},
    barbe: {h: [.12, .885], D: 1, flow: .60, rough: .024, weed: 0, stones: [[-.40, -.55, .17], [.80, -.7, .15], [-.85, -.9, .22], [.3, -1.5, .20]], seed: 57},
    doebel: {h: [.12, .34], D: 1, flow: .22, rough: .007, weed: 70, lit: .72, stones: [[.76, -.9, .22], [-.7, -1.3, .16]], seed: 69},
    bachsaibling: {h: [.10, .62], D: 1, L: .42, flow: .34, rough: .018, weed: 8, stones: [[-.36, -.45, .22], [.76, -.8, .30], [-.88, -1.1, .20], [.26, -1.6, .24]], seed: 71},
    marmorata: {h: [.10, .78], D: 1, L: .56, flow: .46, rough: .020, weed: 0, stones: [[.84, -1.15, .28], [-.84, -1.1, .26], [.1, -1.7, .30], [-.44, -.5, .13]], seed: 83},
    huchen: {h: [.12, .76], D: 1, L: .72, flow: .42, rough: .014, weed: 0, stones: [[.92, -1.25, .34], [-.8, -1.4, .28], [-.2, -1.9, .24], [.5, -.45, .10]], seed: 95},
    rapfen: {h: [.14, .36], D: 1, L: .52, flow: .62, rough: .030, weed: 0, stones: [[.80, -1.2, .30], [-.7, -1.5, .20]], seed: 101},
    hecht: {h: [.20, .60], D: 1, L: .66, flow: .06, rough: .004, weed: 110, lit: .82, stones: [[-.8, -1.4, .14]], seed: 113}
  };
  (function prey() {
    const host = $("#tab-prey"); if (!host || typeof PREY === "undefined") return;
    let pk = "bachforelle", sel = 0, S = null, t0 = 0;
    const layY = (l, D) => l === "film" ? -.015 : l === "drift" ? -.40 * D : -D + .07;
    host.innerHTML = `<div class="page-head"><h2>${T("Fischarten", "Fish species")}</h2><p>${T("Fisch wählen: Merkmale, Beute, Standplatz und passende Fliegen.", "Pick a fish: features, prey, holding water and matching flies.")}</p></div>
      <div class="fpick" role="tablist" aria-label="${T("Fischart", "Fish species")}">${PREY.map(p => `<button type="button" role="tab" data-pk="${p.k}"><img loading="lazy" src="${cut("f_" + p.sp)}" alt="" width="180" height="66"><b>${E(p.t).replace(/(forelle|saibling)$/, "&shy;$1")}</b></button>`).join("")}</div>
      <div id="prId"></div>
      <h3 class="sub" id="prHead"></h3>
      <div class="uw-g"><div><div class="uw" id="prStage"><div class="uw-ov"></div>${PAUSE}</div></div><div id="prInfo" aria-live="polite"></div></div>
      <div id="prCard"></div>
      <div class="flowhl">${T("<b>Grundregel:</b> Fische sind oft auf wenige Beutetypen fixiert. Zuerst herausfinden, was treibt oder im Netz ist (siehe Probe), dann Größe und Silhouette passend wählen.", "<b>Basic rule:</b> fish are often fixed on a few prey types. First find out what is drifting or in the net (see Sampling), then pick a matching size and silhouette.")}</div>`;
    const box = $("#prStage"), ov = box.querySelector(".uw-ov"), items = () => DIET[pk].map(k => P_[k]), fish = () => PREY.find(p => p.k === pk);
    /* Bild einer Beute: Foto oder freigestellter Fisch */
    const pimg = i => i.bait ? `<img loading="lazy" class="ct" src="${cut("f_" + i.bait.sp)}" alt="">` : `<img loading="lazy" src="${photo(i[2])}" alt="">`;
    /* Plätze der Bildpunkte je Schicht und Anzahl: x oder [x, Tiefe], damit mehrere den Fisch frei lassen */
    const spots = () => { const n = {film: [[.40], [-.62, .40]], drift: [[-.66], [-.70, .74], [-.72, [-.20, -.15], .74]], grund: [[-.58], [-.62, .66], [-.70, .02, .74], [-.76, [-.44, -.50], [.44, -.50], .78]]}, c = {}, L = LIE[pk]; items().forEach(i => { c[i[3]] = (c[i[3]] || 0) + 1; }); const u = {}; return items().map(i => { const l = i[3], k = u[l] = (u[l] || 0) + 1, [x, y] = [].concat(n[l][c[l] - 1][k - 1]); return {x, y: y != null ? y * L.D : l === "film" ? .13 : l === "drift" ? -.36 * L.D : -L.D + .10}; }); };
    let dots = [];
    function overlay() {
      const sp = spots(); ov.innerHTML = items().map((i, n) => `<button type="button" class="uw-c" data-pi="${n}" aria-pressed="${n === sel}">${pimg(i)}<span>${E(i[1])}</span></button>`).join("");
      dots = [...ov.children].map((el, n) => ({el, x: sp[n].x, y: sp[n].y})); if (S && S.v && S.v.W) place(S.v, dots); else dots.forEach(d => { d.el.style.left = (d.x + 1) * 50 + "%"; d.el.style.top = (.40 - d.y) / 1.53 * 100 + "%"; });
    }
    function info() {
      const i = items()[sel], g = GROUP_BY_ID[i[0]], f = flyBtn(i[4]), B = i.bait, wo = B ? (B.y < .25 ? T("Dicht unter der Oberfläche", "Just below the surface") : B.y < .58 ? T("Mittelwasser", "Mid-water") : T("Tief, nahe am Grund", "Deep, close to the bottom")) : {film: T("Oberfläche", "Surface"), drift: T("Drift, Mittelwasser", "Drift, mid-water"), grund: T("Am Grund", "On the bottom")}[i[3]];
      $("#prInfo").innerHTML = `<article class="lc"><div class="lc-h">${pimg(i)}<div><h3>${E(i[1])}</h3><span>${wo}</span></div></div>
        ${g ? `<p>${E(g.info)}</p>` : `<p>${E(B.d)}</p>`}
        ${f ? `<h4>${T("Passende Fliege", "Matching fly")}</h4><div class="fb">${f}</div>` : ""}
        ${g ? `<div class="nb-act"><button type="button" class="btn" data-open="${i[0]}">${T("Insekt ansehen", "View the insect")}</button></div>` : ""}</article>`;
    }
    function text() {
      const p = fish(), c = (h, t, w) => `<article class="card-s${w || ""}"><h4>${h}</h4><p>${E(t)}</p></article>`, kv = (h, t) => t ? `<div><dt>${h}</dt><dd>${E(t)}</dd></div>` : "", m = p.img;
      $("#prId").innerHTML = `<article class="fs-id"><figure class="ty-photo"><img loading="lazy" src="${photo(m.f)}" alt="${E(p.t)}" width="640" height="440"><figcaption><span>${T("Foto", "Photo")}: <a href="${E(m.page)}" target="_blank" rel="noopener">${E(m.by)}, ${E(m.lic)}</a></span></figcaption></figure>
        <div><h3>${E(p.t)}</h3><i>${E(p.lat)}</i><p>${E(p.lead)}</p><h4>${T("Merkmale", "Features")}</h4><ul class="lc-l">${p.look.map(x => `<li>${E(x)}</li>`).join("")}</ul><p class="fs-mix">${E(p.mix)}</p>
        <dl class="fs-kv">${kv(T("Länge", "Length"), p.len)}${kv(T("Laichzeit", "Spawning"), p.spawn)}${kv(T("Rute", "Rod"), p.rod)}</dl></div></article>`;
      $("#prHead").textContent = T("Beute antippen", "Tap a prey item");
      $("#prCard").innerHTML = `<div class="cards2 pr-c">${c(T("Standplatz", "Holding water"), p.stand)}${c(T("So fischst du", "How to fish"), p.tips, " hi")}${c(T("Nahrung", "Food"), p.food)}${c(T("Im Jahresverlauf", "Through the year"), p.season)}</div>
        <h3 class="sub">${T("Passende Fliegen", "Matching flies")}</h3><div class="fb">${p.fl.map(flyBtn).join("")}</div>
        <div class="pillrow fs-go">${p.go.map(([id, t]) => `<button type="button" class="pill" data-go="${id}">${E(t)} →</button>`).join("")}</div>`;
    }
    const opts = () => { const L = LIE[pk], fi = [{sp: fish().sp, L: L.L || (pk === "barbe" ? .52 : .46), x: 0, y: -L.D * L.h[1], z: -.34}], list = items(); list.forEach((i, j) => { const b = i.bait; if (b) for (let k = 0; k < b.n; k++) fi.push({sp: b.sp, L: b.L * (1 + k * .1 * (k % 2 ? 1 : -.6)), x: -.5, y: -b.y, z: -.3, k, j}); }); return Object.assign({air: .40, foot: .13, fresh: 1, sprites: list.filter(i => i[5]).map(i => ({id: i[5], src: cut(i[5]), w: .15, on: false})), fish: fi}, L); };
    const frame = (v, t, dt) => {
      const o_ = S.o.fish.slice(1), L = LIE[pk], i = items()[sel], f = v.fish[0], home = [L.h[0] * v.W / 2, -L.D * L.h[1], -.34], P = 7.2, T0 = 3.3, tau = (t - t0) % P, y = layY(i[3], L.D), mx = i[3] === "grund" ? home[0] - f.L * .55 : home[0] - f.L * .45;
      for (const k in v.spr) v.spr[k].on = false;
      const B = i.bait, by = B ? -B.y * L.D : y, bx = mix(-v.W / 2 - .15 - (B ? B.L : 0), mx, tau / T0), eaten = tau > T0;
      /* Beutefische: der gewählte Schwarm treibt heran und stiebt nach dem Biss auseinander, der andere steht weiter hinten */
      v.fish.slice(1).forEach((m, n) => { const o = o_[n], b = items()[o.j].bait, k = o.k, gap = b.L * 1.05;
        if (o.j === sel) { m.on = !(eaten && k === 0) || tau > P - .1; const q = tau < T0 ? 0 : tau - T0; m.x = bx + (k ? gap * (.5 + Math.ceil(k / 2) * .75) * (k % 2 ? -1 : .8) : 0) - q * (.5 + k * .1); m.y = by + (k ? Math.sin(t * 1.3 + k * 2) * .02 + ((k % 3) - 1) * b.L * .42 : 0) + q * .04 * (k - 1.5); m.z = -.17 - k * .05; m.hz = 3.4 + Math.min(q, 1) * 3; m.amp = 1; m.pit = 0; }
        else { m.on = b.L < .19 && o.k < 4; m.x = v.W / 2 * .70 + Math.sin(t * .31 + k * 1.9) * .10; m.y = -b.y * L.D * .85 + Math.sin(t * .5 + k) * .03 + (k - 1.5) * b.L * .4; m.z = -.75 - k * .08; m.hz = 2.2; m.amp = .8; m.pit = 0; } });
      if (!B && i[5]) { const s = v.spr[i[5]]; if (s) { const a = at(i[5]); s.on = !eaten; s.x = bx; s.z = -.16; s.rot = i[3] === "film" ? .03 * Math.sin(t * 2.3) : .22 * Math.sin(t * 1.7) + .1; s.y = i[3] === "film" ? v.wave(bx) + (a[2] - .5) * s.w * s.ar : y + .018 * Math.sin(t * 2.1); s.a = ease(tau / .5); } }
      hunt(f, home, [mx, i[3] === "film" ? -.005 : by, -.16], tau, T0, dt, {lead: i[3] === "film" ? 1.5 : 1.2, pit: i[3] === "grund" ? -.30 : null});
      if (i[3] === "film" && tau >= T0 && f.last < T0) v.ring(mx, .016); f.last = tau;
    };
    function draw(fresh) {
      host.querySelectorAll("[data-pk]").forEach(b => b.setAttribute("aria-selected", b.dataset.pk === pk)); overlay(); info(); text();
      if (fresh) { const o = opts(); if (!S) { S = stage(box, Object.assign(o, {label: T("Fisch und seine Beute im Fluss", "Fish and its prey in the river"), frame, build: v => place(v, dots)})); box._s = S; } else S.set(o); }
      if (S.v) t0 = restart(S.v);
    }
    host.addEventListener("click", e => {
      const a = e.target.closest("[data-pk]"); if (a) { pk = a.dataset.pk; sel = 0; draw(true); return; }
      const b = e.target.closest("[data-pi]"); if (b) { sel = +b.dataset.pi; draw(false); ov.children[sel].focus({preventScroll: true}); return; }
      const o = e.target.closest("[data-open]"); if (o) openGroup(o.dataset.open);
    });
    draw(true);
    /* Art von außen öffnen (Suche, Quiz) */
    window.openFish = k => { showTab("prey"); if (PREY.some(p => p.k === k)) { pk = k; sel = 0; draw(true); } };
    (window.SX_LISTS = window.SX_LISTS || []).push({tab: "prey", skip: "#prId,#prCard,#prInfo", kind: "fish", items: () => PREY.map(p => ({t: p.t, sub: p.lat, text: [p.lat, p.lead, ...p.look, p.mix, p.stand, p.food, p.season, p.tips].join(" "), show: () => openFish(p.k)}))});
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
  const pic = s => !s ? EGG : s.startsWith("c:") ? `<img loading="lazy" class="ct" src="${cut(s.slice(2))}" alt="">` : `<img loading="lazy" src="${photo(s)}" alt="">`;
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
    host.addEventListener("click", e => { const b = e.target.closest("[data-ls]"); if (!b) return; cur = b.dataset.ls; if (S.v) { t0 = restart(S.v); for (const i in S.v.spr) S.v.spr[i].flip = false; } card(); });
    card(); dots.forEach(d => { d.el.style.left = (d.x + 1) * 50 + "%"; d.el.style.top = (.62 - d.y) / (.62 + L.D + .12) * 100 + "%"; });
    S = stage(box, Object.assign({air: .62, foot: .12, frame, build: lay, label: T("Lebenszyklus im Fluss, vom Grund bis in die Luft", "Life cycle in the river, from the bottom to the air"), fish: [{sp: "trout", L: .44, x: 0, y: -.6, z: -.42}], sprites: ks.map(k => L.st[k][3]).filter(Boolean).map(i => ({id: i, src: cut(i), w: .17, on: false}))}, L)); box._s = S;
  }
  window.lifeScene = life;
  (function lifePage() {
    const g = $("#lifeGrid"); if (!g) return; const KEYS = ["mayfly", "caddis", "stone", "midge"]; let k = "mayfly";
    g.className = ""; g.innerHTML = `<div class="opick" role="tablist" aria-label="${T("Ordnung", "Order")}">${KEYS.map(id => { const o = findOrder(id); return `<button type="button" role="tab" data-lo="${id}"><img loading="lazy" src="${photo(o.photo)}" alt=""><b>${E(o.de).replace(/(fliegen|mücken)$/, "&shy;$1")}</b></button>`; }).join("")}</div><div id="lifeBox"></div><p class="hint" id="lifeTip"></p>`;
    const draw = () => { const n = document.createElement("div"); n.id = "lifeBox"; $("#lifeBox").replaceWith(n); life(n, k); $("#lifeTip").innerHTML = `${E(findOrder(k).stageTip)}${DEEP[k] ? ` ${xref(k, T("Zur Seite ", "Go to ") + findOrder(k).de, "linkbtn")}` : ""}`; g.querySelectorAll("[data-lo]").forEach(b => b.setAttribute("aria-selected", b.dataset.lo === k)); };
    g.addEventListener("click", e => { const b = e.target.closest("[data-lo]"); if (b) { k = b.dataset.lo; draw(); } }); draw();
  })();
  ["mayfly", "caddis", "stone"].forEach(k => { const n = document.getElementById("stage-" + k); if (n) life(n, k); });

  /* ========== Probe & Wasserqualität ========== */
  (function probe() {
    const host = $("#tab-probe"); if (!host || typeof KICK_MAP === "undefined") return; let sel = 0, ph = -1, S = null;
    const tier = k => cut("t_" + k), CAP = [T("Netz auf den Grund, Öffnung gegen die Strömung", "Net on the bottom, opening into the current"), T("1 m oberhalb kicken, 20–30 Sekunden", "Kick 1 m upstream, 20–30 seconds"), T("Netz heben und in die Schale kippen", "Lift the net, empty it into the tray"), T("Alle Tiere sofort zurücksetzen", "Put all animals back right away")], STEP = [1, 2, 3, 5];
    host.innerHTML = `<div class="page-head"><h2>${T("Probe &amp; Wasserqualität", "Sampling &amp; water quality")}</h2><p>${T("Mit dem Netz sehen, was im Wasser lebt, und daraus Fliege und Wasserqualität ableiten.", "Net what lives in the water, then work out the fly and the water quality from it.")}</p></div>
      <div class="uw-g"><div><div class="uw" id="pbStg"><div class="uw-cap" aria-hidden="true"></div>${PAUSE}</div><p class="hint">${T("Tiere im Bild vergrößert.", "Animals in the picture are enlarged.")}</p></div>
        <div><h3 class="sub pb-h">${T("Kick-Sampling in 6 Schritten", "Kick sampling in 6 steps")}</h3><div class="tri-l kst">${KICK_STEPS.map((s, i) => `<details name="kick"${i ? "" : " open"}><summary><b>${i + 1}</b>${E(s[0])}</summary><p>${E(s[1])}</p></details>`).join("")}</div>
        <div class="flowhl">${T("<b>Nicht in Laichgruben kicken:</b> Forellen laichen im Herbst und Winter, Äschen im Frühjahr im Kies. Aufgewühlte Kiesflächen ohne Algenbewuchs und flache Gruben sind meist Laichplätze: Lass sie in Ruhe.", "<b>Don't kick in redds:</b> trout spawn in the gravel in fall and winter, grayling in spring. Disturbed gravel patches without algae growth and shallow pits are usually spawning sites: leave them alone.")}</div></div></div>
      <h3 class="sub">${T("Was ist in deiner Schale?", "What is in your tray?")}</h3><p class="hint">${T("Tier antippen: Du siehst, was es ist und welche Fliege passt.", "Tap an animal: you see what it is and which fly matches.")}</p>
      <div class="uw-g pb-g"><div><div class="tray" role="tablist" aria-label="${T("Tiere in der Schale", "Animals in the tray")}">${KICK_MAP.map((k, i) => `<button type="button" role="tab" data-pt="${i}"><img src="${tier(k[0])}" alt="" loading="lazy"><span>${E(k[1])}</span></button>`).join("")}</div></div><div id="pbCard" aria-live="polite"></div></div>
      <p class="hint">${T("Nimm die Tiere, die am häufigsten sind und in der Größe passen. Der Fisch frisst, was massenhaft da ist.", "Go by the animals that are most common and match them in size. Fish eat what is there in large numbers.")}</p>
      <h3 class="sub">${T("Was die Probe über das Wasser sagt", "What the sample tells you about the water")}</h3>
      <p>${T("Eintags-, Stein- und Köcherfliegen (EPT) reagieren empfindlich auf Verschmutzung. Viele verschiedene EPT-Tiere deuten auf gute Wasserqualität hin. Überwiegen rote Zuckmückenlarven und Wasserasseln, ist die Strecke belastet oder schlammig.", "Mayflies, stoneflies and caddisflies (EPT) are sensitive to pollution. Many different EPT animals point to good water quality. If red midge larvae and aquatic sowbugs dominate, the stretch is polluted or silty.")}</p>
      <div class="amp">${AMPEL.map((a, n) => `<article class="a${n}"><h4>${E(a[0])}<span>${E(a[1])}</span></h4><div>${KICK_MAP.map((k, i) => k[9] === n ? `<button type="button" data-pt="${i}" data-up="1"><img src="${tier(k[0])}" alt="" loading="lazy"><span>${E(k[1])}</span></button>` : "").join("")}</div><p>${E(a[2])}</p></article>`).join("")}</div>
      <p class="hint">${T("Grobe Faustregel. Die Toleranz schwankt auch innerhalb der Gruppen; genauere Werte gibt es auf Familienebene.", "Rough rule of thumb. Tolerance also varies within the groups; more precise values exist at family level.")}</p>
      <h3 class="sub">${T("Beispiel: Saprobien-System", "Example: saprobic system")}</h3><p class="hint">${T("Gewässergüte nach Zeigerarten: Jede Art hat einen Wert. Aus den Werten der gefundenen Arten wird der Index berechnet.", "Water quality by indicator species: every species has a value. The index is calculated from the values of the species found.")}</p>
      <ol class="sap">${SAPRO.map((s, n) => `<li class="s${n}"><b>${s[0]}</b><div><strong>${E(s[1])}</strong><span>${T("Index", "Index")} ${E(s[2])}</span></div>${s[3].length ? `<ul>${s[3].map(x => `<li>${x[0] ? `<img src="${tier(x[0])}" alt="" loading="lazy">` : ""}${E(x[1])}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ol>
      <p class="hint">${T("Angaben nach dem Hessen-Verfahren (HLNUG). Die Grenzen sind gewässertypspezifisch und gelten nicht in allen Ländern gleich.", "Values follow the Hessen method (HLNUG). The limits are specific to each water type and are not the same in all countries.")}</p>`;
    const box = $("#pbStg"), cap = box.querySelector(".uw-cap"), steps = [...host.querySelectorAll(".kst details")];
    function card() {
      const k = KICK_MAP[sel], a = AMPEL[k[9]], fl = k[5].map(flyBtn).join(""); host.querySelectorAll(".tray [data-pt]").forEach(b => b.setAttribute("aria-selected", +b.dataset.pt === sel));
      $("#pbCard").innerHTML = `<article class="lc"><div class="lc-h pb-p"><span class="pb-f">${k[7] ? `<img loading="lazy" src="${photo(k[7])}" alt=""${k[8] === "z" ? ' class="z"' : k[8] ? ` style="object-position:${k[8]}"` : ""}>` : `<img loading="lazy" class="ct" src="${tier(k[0])}" alt="">`}</span><div><h3>${E(k[3])}</h3><span class="tol a${k[9]}">${E(a[0])}</span></div></div>
        <h4>${T("Das siehst du", "What you see")}</h4><p>${E(k[2])}</p><h4>${T("Das bietest du an", "What you fish")}</h4><p>${E(k[4])}</p>${fl ? `<div class="fb">${fl}</div>` : ""}
        ${GROUP_BY_ID[k[6]] ? `<div class="nb-act"><button type="button" class="btn" data-open="${k[6]}">${T("Insekt ansehen", "View the insect")}</button></div>` : ""}</article>`;
    }
    /* Ablauf: Netz setzen, kicken, Netz heben, Tiere zurücksetzen (Sekunden) */
    const P = 16, A = 2.7, B = 9.9, C = 12.4, D = .62, IN = [["baetis", .15], ["stein", .19], ["gamm", .11], ["klammer", .15], ["rhyaco", .14], ["koecher", .13], ["kriecher", .14], ["mueck", .10]], N = 12;
    const PUFF = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const a = r() * 6.283, q = 30 * Math.sqrt(r()), x = 64 + q * Math.cos(a), y = 64 + q * Math.sin(a), R = 14 + 18 * r(), d = g.createRadialGradient(x, y, 0, x, y, R), k = Math.round(118 + 34 * r()); d.addColorStop(0, `rgba(${k},${Math.round(k * .86)},${Math.round(k * .64)},.27)`); d.addColorStop(1, `rgba(${k},${Math.round(k * .86)},${Math.round(k * .64)},0)`); g.fillStyle = d; g.fillRect(0, 0, 128, 128); } return c.toDataURL(); })();
    const frame = (v, t, dt) => {
      const tau = t % P, W = v.W, fx = -W * .29, nx = W * .11, s = v.spr, n = tau < A ? 0 : tau < B ? 1 : tau < C ? 2 : 3; if (n !== ph) { ph = n; cap.textContent = CAP[n]; steps.forEach((d, i) => d.classList.toggle("on", i === STEP[n])); }
      const up = 1.22 * (1 - ease(tau / 1.9)) + 1.30 * ease((tau - B - .2) / 1.9), kick = ease((tau - A) / .5) * (1 - ease((tau - B + .6) / .6)), sway = .012 * Math.sin(t * 2.1) + .008 * Math.sin(t * 5.3);
      ["k_netzb", "k_netzv"].forEach(k => { const q = s[k]; if (!q) return; q.on = up < 1.2; q.x = nx + .13 + up * .10; q.y = -D + .54 + up; q.rot = sway * (1 - up * .5) - up * .10; });
      [["bein", 0, -.30, 0], ["bein2", -.12, -.20, 2.6]].forEach(([k, dx, z, o]) => { const q = s[k]; if (!q) return; const a = t * 6.4 + o, r = kick * .085 * Math.sin(a); q.on = true; q.rot = .02 + r; q.x = fx + dx + Math.sin(r) * .58; q.y = -D + .615 + kick * .030 * Math.max(0, Math.cos(a)) + (1 - Math.cos(r)) * .5; });
      for (let i = 0; i < N; i++) { const q = s["p" + i]; if (!q) continue; const a = (tau - A - .15 - i * .56) / 3.4; q.on = a > 0 && a < 1; if (!q.on) continue; q.x = fx + .08 + a * (nx - fx + .34); q.y = -D + .07 + (.10 + .05 * Math.sin(i * 2.1)) * Math.sqrt(a) + .02 * Math.sin(t + i); q.w = .17 + .42 * a; q.rot = i * 1.3 + a * 1.2; q.a = .95 * Math.pow(Math.sin(Math.PI * Math.min(1, a * 1.02)), .6); }
      IN.forEach(([k], i) => { const q = s["t_" + k]; if (!q) return; const T0 = A + .5 + i * .72, a = clamp((tau - T0) / 2.2, 0, 1), e = ease(a), j = (i * .618) % 1, ex = nx + .20 + .11 * j - .03 * (i % 2), ey = -D + .085 + .030 * (i % 3) + .035 * j; q.on = tau > T0;
        if (tau < C) { const L = tau > B ? up : 0; q.a = Math.min(1, a * 9); q.x = mix(fx + .10, ex, a) + L * .10; q.y = mix(-D + .035, ey, e) + (.07 + .06 * j) * Math.sin(a * Math.PI) + L + .004 * Math.sin(t * 7 + i); q.rot = (i % 2 ? 1 : -1) * (1 - e) * (1.6 + j) + (j - .5) * .7 + .05 * Math.sin(t * 6 + i * 2) * (a < 1 ? 1 : .5); q.on = q.on && L < 1.25; }
        else { const b = tau - C - .15 - i * .10, f = clamp(b / 2.1, 0, 1), x = mix(-W * .06, W * .30, ((i * 5) % 8) / 7); q.on = b > 0; q.a = Math.min(1, b * 4) * (1 - ease((tau - P + .45) / .4)); q.x = x + .10 * f; q.y = mix(.26, -D + .035, 1 - Math.pow(1 - f, 1.7)); q.rot = .5 * Math.sin(b * 3 + i) * (1 - f) + .06 * (j - .5); if (b > 0 && f > .16 && q.wet < .16) v.ring(x, .008); q.wet = b > 0 ? f : 0; } });
      if (dt > 0) { const w = -D + .33 + up; if ((w > 0) !== (v.nw > 0) && v.nw != null) v.ring(nx + .1, .026); v.nw = w; }
    };
    const opts = {D, air: .44, flow: .62, rough: .030, murk: .16, weed: 0, seed: 27, t0: A + 3.4, stones: [[-.96, -.62, .11], [-.10, -.95, .13], [.92, -.5, .13], [-.52, -1.5, .20], [.46, -1.5, .17]],
      sprites: [{id: "k_netzb", src: cut("k_netzb"), w: .60, z: -.20, order: 5}, {id: "bein", src: cut("k_bein"), w: .60, z: -.30, order: 5}, {id: "bein2", src: cut("k_bein"), w: .60, z: -.20, order: 6}].concat(IN.map(([k, w]) => ({id: "t_" + k, src: tier(k), w, z: -.16, order: 7, on: false})), [{id: "k_netzv", src: cut("k_netzv"), w: .60, z: -.12, order: 8}], Array.from({length: N}, (_, i) => ({id: "p" + i, src: PUFF, w: .2, z: -.10, order: 9, on: false}))),
      label: T("Kick-Sampling im Fluss: Netz setzen, kicken, heben, zurücksetzen", "Kick sampling in the river: set the net, kick, lift, put back"), frame};
    S = stage(box, opts); box._s = S; cap.textContent = CAP[1]; card();
    host.addEventListener("click", e => {
      const b = e.target.closest("[data-pt]"); if (b) { sel = +b.dataset.pt; card(); if (b.dataset.up) $(".tray").scrollIntoView({block: "center", behavior: "smooth"}); return; }
      const o = e.target.closest("[data-open]"); if (o) openGroup(o.dataset.open);
    });
  })();

  /* ========== Technik nach Stadium ========== */
  (function tech() {
    const host = $("#tab-tech"); if (!host || typeof TECH === "undefined") return; let st = "nymph", fl = "run", S = null, t0 = 0, ph = -1, tab = "how", tr = 0;
    /* Abschnitt je Strömung; Fliegen und Ablauf je Stadium. ph = Bildunterschriften: Anwurf, Drift, Biss, Anschlag */
    const FL = {riffle: {D: .56, flow: .85, rough: .050, weed: 0, stones: [[-.66, -.35, .13], [-.12, -.6, .11], [.44, -.5, .14], [.86, -.3, .09], [.1, -1.2, .16]], seed: 11}, run: {D: .95, flow: .45, rough: .015, weed: 24, stones: [[-.72, -.7, .16], [.60, -.9, .22], [.1, -1.6, .2]], seed: 23}, pool: {D: 1.35, flow: .18, rough: .004, weed: 80, stones: [[-.80, -1.0, .24], [.76, -1.4, .32], [.2, -2.2, .28]], seed: 37}};
    const M = {
      nymph: {fly: "ptn", ph: [T("Alle drei werfen deutlich oberhalb des Fisches ein", "All three cast well upstream of the fish"), T("Sinken lassen: Am Grund ist die Strömung langsamer als oben", "Let it sink: the current is slower at the bottom than on top"), T("Biss: Im Kreis siehst du ihn, am Indikator, am Vorfach oder am Sighter", "Take: watch the circle, at the indicator, the leader or the sighter"), T("Im Zweifel anschlagen: kurz und flüssig", "When in doubt, set the hook: short and smooth")]},
      emerger: {fly: "klinkhammer", ph: [T("Beide legen ein Stück oberhalb des steigenden Fisches ab", "Both land a little upstream of the rising fish"), T("Ohne Zug treiben lassen: Der Emerger hängt im Film", "Drift without drag: the emerger hangs in the film"), T("Biss: Die Trockenfliege zuckt, oder es wölbt sich dort, wo der Emerger treibt", "Take: the dry fly twitches, or the surface bulges where the emerger drifts"), T("Einen Moment warten, dann ruhig anheben", "Wait a moment, then lift calmly")]},
      dry: {fly: "adams_std", ph: [T("Etwa 30–60 cm oberhalb des Fisches ablegen", "Land it about 30–60 cm above the fish"), T("Ohne Zug treiben lassen: kein V hinter der Fliege", "Drift it without drag: no V behind the fly"), T("Biss: ein Ring um die Fliege", "Take: a ring around the fly"), T("Einen Moment warten, dann anheben, nicht reißen", "Wait a moment, then lift, don’t yank")]},
      spinner: {fly: "rustyspinner", ph: [T("Spent-Spinner flach in den Film legen", "Lay the spent spinner flat in the film"), T("Sie sammeln sich in Rinnen, Kehrwasser und am Poolende", "They collect in seams, eddies and the tail of the pool"), T("Biss: ein leiser, schlürfender Ring", "Take: a quiet, sipping ring"), T("Auf den Ring achten, nicht auf die Fliege", "Watch the ring, not the fly")]},
      caddis: {fly: "caddis", ph: [T("Quer über die Strömung anbieten", "Offer it across the current"), T("Mit kleinen Zupfern über die Oberfläche laufen lassen", "Skitter it over the surface with small twitches"), T("Biss: spritzig und kräftig", "Take: splashy and hard"), T("Auch am Ende des Swings kommt der Biss", "The take also comes at the end of the swing")]},
      terr: {fly: "foamant", ph: [T("Dicht am bewachsenen Ufer einwerfen, der Plop darf sein", "Cast tight to the overgrown bank, a plop is fine"), T("Kurz treiben lassen, unter Büschen und Gras", "Let it drift briefly, under bushes and grass"), T("Biss: plötzlich, aus dem Schatten des Ufers", "Take: sudden, from the shade of the bank"), T("Sofort anschlagen", "Set the hook at once")]}
    };
    /* Nymphe: drei Techniken nebeneinander in einem Bild: [Name, Aufbau, Führen, Biss, Wo stark] */
    const TRI = [[T("Mit Indikator", "With an indicator"), T("Der Indikator trägt die Nymphe und hält sie auf Tiefe. Abstand zur unteren Fliege etwa 1,5 × Wassertiefe.", "The indicator carries the nymph and keeps it at depth. Set it about 1.5 × the water depth above the lower fly."), T("Oben treibt der Indikator, die Nymphe folgt am Grund langsamer. Schnur menden, damit sie den Indikator nicht zieht.", "The indicator rides on top, the nymph follows more slowly near the bottom. Mend the line so it does not pull the indicator."), T("Der Indikator stoppt, zuckt oder taucht ab.", "The indicator stops, twitches or dips."), T("Am leichtesten zu lernen. In schnellem Taschenwasser reißt es den Indikator weg, in klarem Wasser kann er Fische verscheuchen.", "The easiest to learn. Fast pocket water sweeps the indicator away, and in clear water it can spook fish.")],
      [T("Upstream ohne Indikator", "Upstream, no indicator"), T("Schwimmschnur und normales Vorfach, kein Schwimmer. Eine auffällige Schnurspitze hilft beim Sehen.", "Floating line and a standard leader, no float. A bright line tip makes it easier to see."), T("Mit kurzer Schnur stromauf werfen, die Nymphe treibt zu dir zurück. Lose Schnur einholen, möglichst wenig davon auf dem Wasser lassen.", "Cast upstream on a short line and let the nymph drift back to you. Take in slack and keep as little line on the water as you can."), T("Schau dorthin, wo das Vorfach ins Wasser geht: Es zuckt, stoppt oder wandert stromauf.", "Watch where the leader enters the water: it twitches, stops or moves upstream."), T("Klares, flaches Wasser mit vorsichtigen Fischen und Taschenwasser auf kurze Distanz. Bei Wind schwierig.", "Clear, shallow water with wary fish, and pocket water at short range. Difficult in wind.")],
      [T("Euro-Nymphing", "Euro nymphing"), T("Langes, dünnes Vorfach mit farbigem Sighter und schwere Nymphe mit Tungstenperle. Keine Fliegenschnur auf dem Wasser.", "A long, thin leader with a colored sighter and a heavy nymph with a tungsten bead. No fly line on the water."), T("Rute hoch, alles straff. Die Rutenspitze folgt der Drift und führt die Nymphe über den Grund.", "Rod high, everything tight. The rod tip follows the drift and guides the nymph along the bottom."), T("Zucken oder Stopp im Sighter, oder ein weicher Zug in der Hand. Steine ticken hart.", "A tick or stop in the sighter, or a soft pull in your hand. Rocks tick hard."), T("Schnelles Taschenwasser auf kurze Distanz, kaum weiter, als die Rute reicht.", "Fast pocket water at short range, hardly farther than the rod reaches.")]];
    addSrc("tech", [["Orvis: European-Style Nymphing", "https://www.orvis.com/what-is-european-style-nymphing.html"], ["MidCurrent: Should I Not Use a Strike Indicator?", "https://midcurrent.com/?p=70202"], ["California Fly Fisher: Short-Line Nymphing", "https://calflyfisher.com/tips-and-techniques/short-line-nymphing/"], ["Deneki Outdoors: Nymphing Without an Indicator", "https://deneki.com/2015/02/nymphing-without-an-indicator-8-tips"], ["Fly Fisherman: Nymph Fishing", "https://www.flyfisherman.com/editorial/nymph-fishing/152338"], ["Bass Pro Shops 1Source: Tight-Line Nymphing on Small Streams", "https://1source.basspro.com/news-tips/fly-fishing/6454/how-use-tight-line-nymphing-technique-small-streams"]]);
    /* Emerger: zwei Techniken nebeneinander, gleicher Aufbau der Texte wie bei der Nymphe */
    const DUO = [[T("Mit Trockenfliege", "With a dry fly"), T("Den Emerger mit 30–60 cm Tippet an den Hakenbogen einer gut sichtbaren Trockenfliege binden. Sie ist dein Bissanzeiger.", "Tie the emerger to the hook bend of an easy-to-see dry fly with 30–60 cm of tippet. The dry fly is your strike indicator."), T("Beide ohne Zug in die Futterspur treiben lassen. Schau auf die Trockenfliege, der Emerger treibt kurz dahinter im Film.", "Let both drift into the feeding lane without drag. Watch the dry fly; the emerger drifts in the film just behind it."), T("Die Trockenfliege zuckt, stoppt oder geht unter, oder der Fisch steigt knapp daneben.", "The dry fly twitches, stops or goes under, or the fish rises right next to it."), T("Beginn des Schlupfs, wenig Licht und kleine Emerger, die du sonst nicht siehst. Zwei Fliegen verheddern leichter und lassen sich schwerer genau werfen.", "The start of a hatch, low light, and small emergers you could not see otherwise. Two flies tangle more easily and are harder to cast accurately.")],
      [T("Ohne Trockenfliege", "Without a dry fly"), T("Ein einzelner Emerger am langen, feinen Vorfach. Das Vorfach bis etwa 15 cm vor die Fliege fetten, den Körper der Fliege nicht.", "A single emerger on a long, fine leader. Grease the leader to within about 15 cm of the fly, but not the body of the fly."), T("Ein Stück oberhalb des Fisches ablegen und ganz ohne Zug treiben lassen. Ein Muster mit sichtbarem Schopf oder Flügel hilft, z. B. der Klinkhamer.", "Land it a little upstream of the fish and let it drift with no drag at all. A pattern with a visible post or wing helps, e.g. the Klinkhamer."), T("Eine Wölbung, ein Wirbel oder ein kleiner Ring dort, wo deine Fliege treibt.", "A bulge, a swirl or a small ring where your fly is drifting."), T("Ruhiges, klares Wasser und Fische, die steigen, aber die Trockenfliege ablehnen. In schnellem Wasser geht der Emerger unter, bei wenig Licht siehst du ihn kaum.", "Calm, clear water and fish that rise but refuse the dry fly. In fast water the emerger sinks, and in low light you can hardly see it.")]];
    const WAYS = {nymph: TRI, emerger: DUO};
    addSrc("tech", [["MidCurrent: When Should You Use an Emerger Instead of a Dry Fly?", "https://midcurrent.com/techniques/ask-midcurrent-when-should-you-use-an-emerger-instead-of-a-dry-fly/"], ["Orvis: Tips on Fishing Emergers", "https://howtoflyfish.orvis.com/how-to-articles/trout-fishing-articles/tips-on-fishing-emergers"], ["MidCurrent: 3 Dry-Fly Tandem Rigs", "https://midcurrent.com/techniques/double-up-3-dry-fly-tandem-rigs-to-help-you-help-catch-more-trout/"], ["Sports Illustrated: Fishing With Emerger Flies", "https://www.si.com/onsi/fishing/fly-fishing/how-to-fly-fish-fishing-with-emerger-flies"], ["Gink and Gasoline: 2 Scenarios for Greasing Your Leader", "https://www.ginkandgasoline.com/fly-fishing-tips-technique/2-scenarios-for-greasing-your-leader/"], ["Tackle Village: What Is an Emerger Fly?", "https://tacklevillage.com/what-is-an-emerger-fly/"]]);
    const P = 9.5, T1 = 1.3, T2 = 5.4, T3 = 6.6;
    host.innerHTML = `<div class="page-head"><h2>${T("Technik nach Stadium", "Technique by stage")}</h2><p>${T("Stadium und Strömung wählen und zusehen: Anwurf, Drift, Biss und Anschlag.", "Pick stage and current and watch: cast, drift, take and hook set.")}</p></div>
      <div class="tpick" id="techStage" role="tablist" aria-label="${T("Stadium", "Stage")}">${TECH.map(x => `<button type="button" role="tab" data-ts="${x.k}"><img loading="lazy" src="${cut(M[x.k].fly)}" alt=""><b>${E(TLAB[x.k])}</b></button>`).join("")}</div>
      <div class="uw-g"><div><div class="uw" id="techStg"><div class="uw-cap" aria-hidden="true"></div><div class="uw-tri" id="techTri"></div>${PAUSE}</div>
        <div class="seg tflow" id="techFlow" role="tablist" aria-label="${T("Strömung", "Current")}">${FLOWS.map(([k, l]) => `<button type="button" role="tab" data-tf="${k}">${E(l)}</button>`).join("")}</div>
        <ol class="tst" id="techSteps"></ol></div><div id="techCard" aria-live="polite"></div></div>
      <h3 class="sub">${T("Steigende Fische lesen", "Reading rising fish")}</h3><p class="hint">${T("Die Ringform ist ein Hinweis, kein Beweis: Ein sanftes Schlürfen kann Dun, Spinner, Emerger, Zuckmücke oder Ameise sein. Schau, was tatsächlich treibt.", "The rise form is a clue, not proof: a gentle sip can be a dun, spinner, emerger, midge or ant. Look at what is actually drifting.")}</p>
      <select class="rise-s" id="riseSel" aria-label="${T("Was siehst du?", "What do you see?")}">${[T("Kopf, Rücken, Schwanz (Head and Tail)", "Head, back, tail (head and tail)"), T("Wölbung ohne Blasen (Bulging)", "Bulge without bubbles (bulging)"), T("Platscher oder Spritzer", "Splash or spray"), T("Flosse ragt heraus (Tailing)", "Fin sticks out (tailing)"), T("Leiser, schlürfender Ring", "Quiet sipping ring"), T("Fisch springt ganz heraus", "Fish jumps clear")].map((t, i) => `<option value="${i}">${t}</option>`).join("")}</select>
      <div id="riseT">${cmpTbl([T("Das siehst du", "What you see"), T("Das frisst der Fisch", "What the fish is eating"), T("Das bietest du an", "What you offer")], RISES)}</div>`;
    /* Am Handy steht nur die gewählte Steigform da, sonst die ganze Tabelle */
    const rise = () => host.querySelectorAll("#riseT tbody tr").forEach((r, i) => r.classList.toggle("on", i === +$("#riseSel").value)); $("#riseSel").addEventListener("change", rise); rise();
    const box = $("#techStg"), cap = box.querySelector(".uw-cap");
    /* Muster mit Bild aus dem Baukasten; gibt es dort keins, ein einfacher Knopf zum Rezept */
    const RB = ids => { const l = ids.map(id => RECIPES.find(x => x.id === id)).filter(Boolean), b = l.filter(r => r.bfly), p = l.filter(r => !r.bfly); return `${b.length ? `<div class="fb">${b.map(r => flyBtn(r.bfly)).join("")}</div>` : ""}${p.length ? `<div class="pillrow">${p.map(r => `<button type="button" class="pill" data-rec="${r.id}">${E(r.name)}</button>`).join("")}</div>` : ""}`; };
    function card() {
      const t = TECH.find(x => x.k === st), h = (a, b) => `<h4>${a}</h4><p>${E(b)}</p>`, tabs = [["how", T("So geht’s", "How to")], ["gear", T("Ausrüstung", "Gear")], ["err", T("Fehler", "Mistakes")]];
      host.querySelectorAll("[data-ts]").forEach(b => b.setAttribute("aria-selected", b.dataset.ts === st)); host.querySelectorAll("[data-tf]").forEach(b => { b.setAttribute("aria-selected", b.dataset.tf === fl); b.classList.toggle("on", b.dataset.tf === fl); });
      $("#techCard").innerHTML = `<article class="lc"><div class="lc-t"><h3>${E(t.t)}</h3><span>${E(t.sub)}</span></div>
        <div class="flowhl"><b>${E(FLOWS.find(f => f[0] === fl)[1])}:</b> ${E(t.flow[fl])}</div>
        <div class="seg lc-s" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-tt="${k}" aria-selected="${k === tab}" class="${k === tab ? "on" : ""}">${l}</button>`).join("")}</div>
        ${tab === "how" ? h(T("Wann", "When"), t.when) + h(T("Die Idee", "The idea"), t.idea) + (WAYS[st] ? `<h4>${st === "nymph" ? T("Drei Wege, im Bild von links nach rechts", "Three ways, left to right in the picture") : T("Zwei Wege, im Bild links und rechts", "Two ways, left and right in the picture")}</h4><div class="tri-l">${WAYS[st].map((x, i) => `<details name="tri"${i === tr ? " open" : ""}><summary><b>${i + 1}</b>${E(x[0])}</summary><dl>${[T("Aufbau", "Rig"), T("Führen", "Drift"), T("Biss", "Take"), T("Stark bei", "Good for")].map((n, j) => `<div><dt>${n}</dt><dd>${E(x[j + 1])}</dd></div>`).join("")}</dl></details>`).join("")}</div>${st === "nymph" ? xref("wk:fischen/euro", T("Euro-Nymphing im Detail", "Euro nymphing in detail")) : ""}` : h(T("Biss erkennen", "Spotting the take"), t.bite)) : tab === "gear" ? `<p>${E(t.gear)}</p><h4>${T("Muster", "Patterns")}</h4>${RB(t.flies)}` : `<ul class="lc-l x">${t.err.map(x => `<li>${E(x)}</li>`).join("")}</ul>${t.extra ? h(T("Gut zu wissen", "Good to know"), t.extra) : ""}`}
        <h4>${T("Typische Insekten", "Typical insects")}</h4><div class="lc-i">${t.groups.filter(g => GROUP_BY_ID[g]).map(g => `<button type="button" data-open="${g}"><img src="${photo(GROUP_BY_ID[g].img)}" alt="" loading="lazy"><span>${E(GROUP_BY_ID[g].de)}</span></button>`).join("")}</div></article>`;
      const lanes = $("#techTri"), ws = WAYS[st] || []; lanes.hidden = !ws.length; box.classList.toggle("tri", !!ws.length);
      if (lanes.dataset.st !== st) { lanes.dataset.st = st; lanes.innerHTML = ws.map((x, i) => `<button type="button" data-tr="${i}"><span>${E(x[0])}</span></button><i aria-hidden="true"></i>`).join(""); rings = lanes.querySelectorAll("i"); }
      $("#techSteps").innerHTML = M[st].ph.map(x => `<li>${E(x)}</li>`).join(""); ph = -1;
    }
    const phase = n => { if (n === ph) return; ph = n; cap.textContent = M[st].ph[n]; [...$("#techSteps").children].forEach((l, i) => l.classList.toggle("on", i === n)); };
    /* Öhr zeigt zum Vorfach (flip): rechts, zum Angler hin */
    const pin = (s, px, py) => { const dx = (px - .5) * s.w * (s.flip ? -1 : 1), dy = (.5 - py) * s.w * s.ar; return dx * Math.sin(s.rot) + dy * Math.cos(s.rot); };
    const eye = s => { const a = at(s.id), dx = (a[0] - .5) * s.w * (s.flip ? -1 : 1), dy = (.5 - a[1]) * s.w * s.ar, c = Math.cos(s.rot), n = Math.sin(s.rot); return [s.x + dx * c - dy * n, s.y + dx * n + dy * c, s.z]; };
    /* Nymphe: drei Bahnen nebeneinander, in jeder eine Technik mit eigenem Fisch */
    const TB = [4.9, 5.4, 5.9], euroFly = () => fl === "riffle" ? "perdigon" : "frenchie"; let rings = [];
    const mark = (v, i, p, on, hit) => { const r = rings[i]; if (!r) return; const q = v.project(p); r.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; r.className = on ? (hit ? "on hit" : "on") : ""; };
    const tri = (v, t, dt, tau) => {
      const D = FL[fl].D, W = v.W / 2, A = v.o.air, h = W / 3, w = v.wave, al = ease(tau / .25) * (1 - ease((tau - P + .7) / .5)), fall = ease(tau / .7); phase(tau < T1 ? 0 : tau < TB[0] - .15 ? 1 : tau < TB[2] + .8 ? 2 : 3);
      ["hares", "ptn", euroFly()].forEach((id, i) => {
        const f = v.fish[i], s = v.spr[id]; if (!f || !s) return; const cx = (i * 2 - 2) * h, T2 = TB[i], home = [cx + h * .46, -D + .09 + f.L * .10, -.30], meet = [home[0] - f.L * .52, -D + .075, -.16], x0 = cx - h * 1.02;
        const go = clamp((tau - .7) / (T2 - .7), 0, 1), q = ease(go * (i === 2 ? 2.5 : 1.9)), out = ease((tau - T2 - 1.15) / .8), bite = clamp((tau - T2) / .3, 0, 1) * (1 - ease((tau - T2 - 1.15) / .3)), got = tau > T2;
        s.on = s.flip = true; s.a = al * (got ? 1 - ease((tau - T2) / .1) : 1); s.z = -.16; s.rot = .09 * Math.sin(t * 2.4 + i) + .2 * (1 - q); s.x = mix(x0, meet[0], go); s.y = tau < .7 ? mix(A * .7, -.02, fall) : mix(-.02, meet[1], q);
        const e = got ? [f.x - f.L * .352, f.y + f.L * .03, -.15] : eye(s), R = [cx + h * (i === 2 ? 0 : .74) + out * .05, A * (i === 2 ? .70 : .74) + out * .10, -.05]; let look;
        if (i === 0) { /* Indikator treibt oben schneller, die Nymphe sinkt und bleibt zurück; lose Schnur auf dem Wasser */
          const ix = mix(x0 + .05 + s.w * .5, Math.min(meet[0] + s.w * .5 + D * .28, cx + h * .60), go) + out * .04, I = [ix, (tau < .7 ? mix(A * .8, 0, fall) : w(ix)) - bite * .055 + out * .12, -.14], b = v.spr.ind, g = got ? 0 : (1 - q) * .06; b.on = true; b.a = al; b.x = I[0]; b.y = I[1] + .008; b.z = -.13; b.rot = -.35 * bite;
          v.line(0, [e, [mix(e[0], I[0], .5) - g, mix(e[1], I[1], .5), -.15], I], 1.5, "#eef3df", al * .95); const sl = (1 - out) * fall, X = u => mix(I[0], R[0], u), Y = u => mix(I[1], R[1], u);
          v.line(1, [I, [X(.38), mix(Y(.38), .008 + w(X(.38)), sl), -.10], [X(.78), mix(Y(.78), .012, sl), -.08], [X(1) + .02 * sl, mix(Y(.9), R[1] * .45, sl), -.06], R], 2.1, "#d7e04a", al); look = I;
        } else if (i === 1) { /* kein Schwimmer: Vorfach läuft ins Wasser, die helle Schnurspitze liegt kurz auf */
          const ex = mix(x0 + .05 + s.w * .5, Math.min(meet[0] + s.w * .5 + D * .24, cx + h * .44), go) - bite * .045 + out * .05, N = [ex, tau < .7 ? mix(A * .7, .002, fall) : w(ex) - bite * .012 + out * .10, -.13], Q = [Math.min(ex + h * .40, R[0] - .01), mix(mix(A * .74, .010 + w(ex + .1), fall), mix(N[1], R[1], .45), out), -.10], g = got ? 0 : (1 - q) * .05;
          v.line(2, [e, [mix(e[0], N[0], .5) - g, mix(e[1], N[1], .55), -.15], N], 1.5, "#eef3df", al * .95); v.line(3, [N, [mix(N[0], Q[0], .5), mix(N[1], Q[1], .5) - bite * .01, -.11], Q], 2.8, "#ff7a1f", al); const sl = 1 - out; v.line(4, [Q, [mix(Q[0], R[0], .55) + .02 * sl, mix(Q[1], R[1], .4) - .05 * sl, -.08], R], 2.1, "#d7e04a", al); look = N;
        } else { /* Euro: alles straff und steil, der Sighter bleibt über Wasser, die Rutenspitze geht mit */
          R[0] = Math.max(e[0], x0) + h * .34 - bite * .015 + out * .06; R[1] -= bite * .02; const at = y => { const u = clamp((R[1] - y) / (R[1] - e[1] || 1), 0, 1); return [mix(R[0], e[0], u), mix(R[1], e[1], u), -.12]; }, y0 = .045 + out * .08, y1 = y0 + (R[1] - y0) * .62, ym = (y0 + y1) / 2;
          if (tau < .7) { v.line(5, [R, e], 1.5, "#eef3df", al); v.line(6, null); v.line(7, null); v.line(8, null); } else { v.line(5, [R, at(y1)], 1.6, "#e9efe2", al); v.line(6, [at(y1), at(ym)], 3, "#ffd62e", al); v.line(7, [at(ym), at(y0)], 3, "#ff3d8b", al); v.line(8, [at(y0), at(mix(y0, e[1], .5)), e], 1.4, "#eef3df", al * .95); } look = at(ym);
        }
        v.line(9 + i, [[cx + h * (i === 2 ? 1.0 : 1.22), A * 1.22, -.05], [mix(cx + h * 1.1, R[0], .55), mix(A * 1.22, R[1], .62), -.05], R], 3.4, "#23211f", 1);
        mark(v, i, look, tau > .9 && tau < T2 + 1.1, got);
        hunt(f, home, meet, tau, T2, dt, {lead: 1.0, pit: -.06, back: 2.4});
      });
    };
    /* Emerger: zwei Bahnen, links hinter der Trockenfliege, rechts allein am gefetteten Vorfach */
    const duo = (v, t, dt, tau) => {
      const D = FL[fl].D, W = v.W / 2, A = v.o.air, h = W / 2, w = v.wave, al = ease(tau / .25) * (1 - ease((tau - P + .7) / .5)), fall = ease(tau / .7); phase(tau < T1 ? 0 : tau < TB[0] - .15 ? 1 : tau < TB[2] + .7 ? 2 : 3);
      ["cdcemerger", "klinkhammer"].forEach((id, i) => {
        const f = v.fish[i], s = v.spr[id]; if (!f || !s) return; const T2 = i ? 5.7 : TB[0], cx = (i * 2 - 1) * h, home = [cx + h * (i ? .34 : .30), -Math.min(D * .55, .55), -.30], meet = [home[0] - f.L * .36, -.035, -.16], x0 = cx - h * .96;
        const go = clamp((tau - .7) / (T2 - .7), 0, 1), out = ease((tau - T2 - 1.3) / .9), got = tau > T2, bite = clamp((tau - T2) / .25, 0, 1) * (1 - ease((tau - T2 - 1.3) / .3)), R = [cx + h * .80 + out * .04, A * .76 + out * .10, -.05], sl = 1 - out;
        s.on = s.flip = true; s.x = mix(x0, meet[0], go); s.z = -.16; s.rot = (i ? .36 : .42) * (tau < .7 ? fall : 1) + .035 * Math.sin(t * 2.2 + i); s.y = (tau < .7 ? mix(A * .75, w(s.x), fall) : w(s.x)) - (i ? pin(s, .42, .56) : pin(s, .26, .44)); s.a = al * (got ? 1 - ease((tau - T2) / .08) : 1); const e = got ? [f.x - f.L * .345, f.y + f.L * .05, -.15] : eye(s); let look, Q;
        if (!i) { /* Trockenfliege vorn, Emerger am Hakenbogen dahinter; beim Biss zuckt und taucht sie */
          const d = v.spr.adams, gap = Math.min(.42, h * .74); d.on = d.flip = true; d.a = al; d.x = s.x + gap * (tau < .7 ? .7 : 1) - bite * .035 + out * .03; if (got) d.x = meet[0] + gap - bite * .035 + out * .03; d.y = (tau < .7 ? mix(A * .82, 0, fall) : w(d.x)) + (at("adams")[2] - .5) * d.w * d.ar - bite * .035 + out * .10; d.z = -.16; d.rot = .04 * Math.sin(t * 2) - .22 * bite; const b = [d.x - d.w * .23, d.y - d.w * d.ar * .30, -.15];
          v.line(0, [e, [mix(e[0], b[0], .5), mix(e[1], b[1], .5) - .02 * sl, -.15], b], 1.4, "#eef3df", al * .95); Q = eye(d); look = [d.x, d.y, -.16];
        } else { /* die letzten Zentimeter hängen im Film, das gefettete Vorfach schwimmt */
          const px = Math.min((got ? meet[0] : s.x) + .15, cx + h * .60) - bite * .05 + out * .05, p = [px, tau < .7 ? mix(A * .75, .002, fall) : w(px) + .004 + out * .10, -.13]; Q = [Math.min(px + h * .42, R[0] - .03), mix(tau < .7 ? mix(A * .76, .006, fall) : .006 + w(px + .1), mix(p[1], R[1], .5), out), -.10];
          v.line(2, [e, [mix(e[0], p[0], .55), mix(e[1], p[1], .55) - .012 * sl, -.14], p], 1.4, "#eef3df", al * .95); v.line(3, [p, [mix(p[0], Q[0], .5), mix(p[1], Q[1], .5), -.11], Q], 2.4, "#ffe9a8", al); look = [got ? meet[0] : s.x, .004, -.16];
        }
        v.line(4 + i, [Q, [mix(Q[0], R[0], .5) + .03 * sl, mix(mix(Q[1], R[1], .4), .012 + w(Q[0] + .1), sl), -.09], [R[0] + .02 * sl, mix(mix(Q[1], R[1], .8), A * .34, sl), -.07], R], 2.1, "#d7e04a", al);
        v.line(9 + i, [[cx + h * 1.14, A * 1.22, -.05], [mix(cx + h * 1.05, R[0], .55), mix(A * 1.22, R[1], .62), -.05], R], 3.4, "#23211f", 1);
        mark(v, i, look, tau > .9 && tau < T2 + 1.2, got);
        hunt(f, home, meet, tau, T2, dt, {lead: 1.5, back: 2.2, pit: .30}); if (tau >= T2 && f.last < T2) v.ring(meet[0], .013); f.last = tau;
      });
    };
    const frame = (v, t, dt) => {
      if (st === "emerger") { for (const i in v.spr) v.spr[i].on = false; duo(v, t, dt, (t - t0) % P); return; }
      if (st === "nymph") { for (const i in v.spr) v.spr[i].on = false; tri(v, t, dt, (t - t0) % P); return; }
      const F = FL[fl], D = F.D, W = v.W / 2, f = v.fish[0], A = v.o.air, m = M[st], tau = (t - t0) % P, k = m.fly; phase(tau < T1 ? 0 : tau < T2 - .15 ? 1 : tau < T3 ? 2 : 3);
      for (const i in v.spr) v.spr[i].on = false; const s = v.spr[k]; if (!s) return; const a = at(k), sf = i => (at(i)[2] - .5) * v.spr[i].w * v.spr[i].ar, hx = W * .22, home = [hx, -Math.min(D * .55, .55), -.30];
      const meet = [hx - f.L * .36, -.004, -.16], x0 = -W * .84, go = clamp((tau - .7) / (T2 - .7), 0, 1), fall = ease(tau / .7), out = ease((tau - T3 - .15) / .9), al = ease(tau / .25) * (1 - ease((tau - P + .7) / .5));
      let x = mix(x0, meet[0], go), y; const top = [W * .62, A * 1.15, -.02];
      {
        const skate = st === "caddis" ? 1 - ease((tau - T2 + .5) / .4) : 0, hop = skate * Math.abs(Math.sin(tau * 4.6)), plop = st === "terr"; x += skate * .05 * Math.sin(tau * 9.2) * (tau > .7 ? 1 : 0);
        const lie = v.wave(x); y = tau < .7 ? mix(A * .85, lie, plop ? fall * fall : fall) : lie + hop * .03; if (plop && tau >= .7 && f.p0 < .7) v.ring(x, .02); f.p0 = tau; const gone = tau > T2;
        s.on = s.flip = true; s.x = x; s.y = y + sf(k); s.z = -.16; s.rot = .035 * Math.sin(t * 2.2); s.a = al * (gone ? 1 - ease((tau - T2) / .08) : 1); let e = gone ? [f.x - f.L * .345, f.y + f.L * .05, -.15] : eye(s);
        /* lockere Schnur bis zum Anschlag, dann straff */
        const sl = (1 - out) * (st === "caddis" ? .3 : 1), mx = mix(e[0], top[0], .45), wy = sl > .02 ? .006 : 0; v.line(1, [e, [mix(e[0], mx, .34), mix(e[1] + .03 * out, wy + v.wave(e[0] + .1), sl), -.10], [mix(e[0], mx, .68) + .02 * sl, mix(mix(e[1], top[1], .3), .012 + .02 * Math.sin(3 + x * 9) * sl, sl), -.07], [mx + .06 * sl, mix(mix(e[1], top[1], .45), A * .16, sl), -.05], top], 2.0, "#d7e04a", al);
        if (st === "spinner") [1, 2].forEach(i => { const n = v.spr["sp" + i]; n.on = true; n.x = ((x + W + i * .55 * W + (tau > T2 ? (tau - T2) * F.flow * .8 : 0)) % (2 * W)) - W; n.y = v.wave(n.x) + (at("cdcspent")[2] - .5) * n.w * n.ar; n.a = al * .95; n.z = -.28 - i * .1; n.rot = .05 * Math.sin(t * 2 + i); });
        const hard = st === "caddis" || plop; hunt(f, home, meet, tau, T2, dt, {lead: hard ? .75 : 1.5, back: hard ? 1.5 : 2.2, pit: null}); if (tau >= T2 && f.last < T2) v.ring(meet[0], st === "spinner" ? .009 : hard ? .034 : .018); f.last = tau;
      }
    };
    const opts = () => {
      const F = FL[fl], n3 = st === "nymph", air = n3 ? .60 + F.D * .06 : .34 + F.D * .10, H = air + F.D * (n3 ? 1.10 : 1.12) + .03, w = .15 * H + .02;
      if (n3) { const lane = H * (box.clientWidth / Math.max(1, box.clientHeight) || 1) / 3, L = Math.min(.22 * H + .10, lane * .66), fw = Math.min(w * .92, lane * .42); return Object.assign({air, fresh: 1, sprites: [["hares", 1], ["ptn", 1.05], [euroFly(), .92]].map(([id, k]) => ({id, src: cut(id), w: fw * k, on: false})).concat({id: "ind", src: IND, w: fw * .36, order: 7, on: false}), fish: [0, 1, 2].map(i => ({sp: "trout", L: L * [1, .94, 1.03][i], x: 0, y: -.5, z: -.3}))}, F, {flow: F.flow * .35, murk: .19, weed: 0, stones: [[-1.02, -.75, .15], [-.36, -1.25, .17], [.30, -1.0, .15], [.98, -1.3, .20], [-.70, -2.0, .22]]}); }
      if (st === "emerger") { const lane = H * (box.clientWidth / Math.max(1, box.clientHeight) || 1) / 2, L = Math.min(.22 * H + .12, lane * .62), fw = Math.min(w, lane * .28); return Object.assign({air: air + .14, fresh: 1, sprites: [["cdcemerger", .74], ["adams", 1.28], ["klinkhammer", .95]].map(([id, k]) => ({id, src: cut(id), w: fw * k, on: false})), fish: [0, 1].map(i => ({sp: "trout", L: L * [1, .95][i], x: 0, y: -.5, z: -.3}))}, F, {weed: 0}); }
      const L = .22 * H + .13, sp = [{id: M[st].fly, src: cut(M[st].fly), w, on: false}]; if (st === "spinner") [1, 2].forEach(i => sp.push({id: "sp" + i, src: cut("cdcspent"), w: w * .72, on: false})); return Object.assign({air, fresh: 1, sprites: sp, fish: [{sp: "trout", L, x: 0, y: -.5, z: -.3}]}, F); };
    /* Indikator: zweifarbige Kugel */
    const IND = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), a = g.createRadialGradient(46, 40, 6, 64, 64, 62); a.addColorStop(0, "#ffd9a8"); a.addColorStop(.35, "#ff7a1f"); a.addColorStop(1, "#b8410a"); g.fillStyle = a; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.save(); g.clip(); const b = g.createLinearGradient(0, 70, 0, 128); b.addColorStop(0, "#fbfbf6"); b.addColorStop(1, "#b9beb6"); g.fillStyle = b; g.fillRect(0, 74, 128, 54); g.restore(); return c.toDataURL(); })();
    function draw(fresh) { card(); if (fresh) { const o = opts(); if (!S) { S = stage(box, Object.assign(o, {frame, label: T("Fliege treibt zum Fisch: Anwurf, Drift, Biss, Anschlag", "Fly drifting to the fish: cast, drift, take, hook set")})); box._s = S; } else S.set(o); if (S.v) t0 = restart(S.v); } }
    host.addEventListener("click", e => {
      let b = e.target.closest("[data-ts]"); if (b) { st = b.dataset.ts; tr = 0; draw(true); return; }
      b = e.target.closest("[data-tf]"); if (b) { fl = b.dataset.tf; draw(true); return; }
      b = e.target.closest("[data-tr]"); if (b) { tr = +b.dataset.tr; tab = "how"; card(); const d = $("#techCard").querySelectorAll(".tri-l details")[tr], r = d.getBoundingClientRect(); if (r.bottom > innerHeight - 70 || r.top < 120) d.scrollIntoView({block: "center", behavior: "smooth"}); return; }
      b = e.target.closest("[data-tt]"); if (b) { tab = b.dataset.tt; card(); $(`[data-tt="${tab}"]`).focus({preventScroll: true}); return; }
      b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open);
    });
    draw(true);
  })();
})();
