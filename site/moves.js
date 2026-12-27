"use strict";
/* Bindeanleitung: zerlegt die Schritte eines Rezepts in Handgriffe und ordnet jedem die passende Technik aus den Grundlagen zu (tying-data.js: TYING.tech, tie3d.js).
   MOVES(o) → je Schritt eine Liste von Handgriffen {t Bauteil, n Text, tech, segs [[Technikschritt, von, bis] …], o Farben und Werkstoffe für tie3d.js, txt eigener Text, add neue Teile, own ohne Verweis auf die Technik}.
   o = {parts Bauteile je Schritt, slot(t) eingeschaltetes Bauteil oder nichts, hex(Farbe), bar(Farbe), style(Bauteil), txt(Bauteil) Text, fly Muster} */
window.MOVES = (function () {
  /* Farbe, wenn das Bauteil selbst keine hat */
  const DEF = {peacock: "#1f5d50", copperw: "#b3702f", silverw: "#c4c8cc", goldt: "#d4af37", wire: "#b3702f", elk: "#c7a877", foam: "#d8c08a", mono: "#c9ccd1", lead: "#9097a0"};
  const PINCH = {hair: "elk deer moose bucktail calftail", soft: "marabou cdc fox craftfur ep nayat snowshoe squirrel", fib: "hacklefib cdl microfib partridge mallard woodduck hackletip tippet", herl: "pheasant biot", slip: "turkey"}, pinchOf = m => Object.keys(PINCH).find(k => PINCH[k].split(" ").includes(m));
  const STACK = /^(elk|deer|moose|calftail)$/, BARRED = /^(partridge|mallard|woodduck|cdl|tippet)$/, DUB = /^(dubbing_syn|dubbing_nat|icedub|sealfur|dubbing)$/;
  /* Material als Strang: [beim Einbinden, beim Wickeln] */
  const fz = (fm, fl) => [{look: "fz", fm, fl, ts: {mat: "thread"}}, {look: "fz", fm, fl: fl * 1.4}], foil = [{look: "flat"}, {look: "flat", bs: {mat: "tinsel", stripe: 20}}], quill = [{look: "flat", fm: "hackle"}, {look: "flat", fm: "hackle", bs: {mat: "quill", stripe: 22}}], wire = [{look: "wire", ts: {mat: "metal"}}, {look: "wire", bs: {mat: "metal", stripe: 34}}], clear = [{look: "wire", ts: {mat: "gloss"}}, {look: "wire", bs: {mat: "gloss", stripe: 30}}];
  const LOOK = {peacock: fz("herl", 3.2), ostrich: fz("herl", 5.5), chenille: fz("chen", 4), crystal: fz("ice", 4.5), cdc: fz("mara", 5.5), rabbit: fz("mara", 7), pheasant: [{look: "flat", fm: "pt"}, {look: "fz", fm: "pt", fl: 3}], tinsel: foil, pearl: foil, goldt: foil, flash: foil, epoxy: foil, krystal: foil, flashabou: foil, skin: foil, quill, biot: quill, wire, copperw: wire, silverw: wire, mono: clear, vinyl: clear, rubber: [{look: "tube", ts: {mat: "rubber"}}, {}], foam: [{look: "big", ts: {mat: "foam"}}, {}], mop: [{look: "big", ts: {mat: "fur"}, fm: "chen", fl: 5}, {}]};
  /* Muster, deren Rezepttext ein Material früher einbindet, als es der Plan unten täte (Schritt ab 0) oder es in der Schlaufe verarbeitet */
  const FIX = {caddis: {rib: 0}, griffith: {body: 0, hackle: 0}, stimulator: {front: 1}, wd40: {case: -1}, transmidge: {case: -1}, cdcloop: {wing: 3}, captivedun: {wing: 3}, bubbleback: {wing: 2}, iobohumpy: {wing: 1}, beetle: {shell: 0}, stimiduo: {shell: 0}, cdcnatur: {loop: "hackle"}, cdcjigstreamer: {loop: "hackle"}, shuttlecock: {loop: "thorax"}, cdcelk: {nohackle: 1}, wulff: {band: 1}, coachman: {band: 1}, czech: {first: "hotspot"}, clouser: {belly: 1}};

  const make = function (q) {
    const B0 = q.slot("body"), fix = FIX[q.fly] || (B0 && B0.shell && B0.material !== "foam" && /^(beetle|foam)$/.test(q.style(B0)) ? {shell: q.parts.findIndex(x => x.includes("body"))} : {}), P = q.parts, bare = t => t.replace(/^r\.|\.up$/g, ""), S = t => q.slot(bare(t)), out = P.map(() => []), at = (t, last) => { const l = P.map((x, i) => x.includes(t) ? i : -1).filter(i => i >= 0); return l.length ? l[last ? l.length - 1 : 0] : -1; };
    const hx = (s, f) => s ? s[f || "color"] ? q.hex(s[f || "color"]) : DEF[s.material] || "#8D949B" : undefined, barOf = s => s && (BARRED.test(s.material) || q.bar(s.color)) ? 1 : 0;
    const bodyHex = hx(q.slot("body")) || "#8a8a7c", wingUp = s => s && /^(post|upright|split|fan)$/.test(q.style(s) || ""), W = q.slot("wing"), B = q.slot("body"), H = q.slot("hackle"), palm = H && q.style(H) === "palmered", para = H && q.style(H) === "parachute";
    const all = k => ({start: 3, tiein: 3, pinch: 3, dub: 3, loop: 3, collar: 5, palmer: 3, para: 3, soft: 3, rib: 2, stack: 3, spin: 4, bead: 3, eyes: 3, whip: 3})[k], segs = (k, a, b) => { const l = []; for (let i = a || 0; i < (b == null ? all(k) : b); i++) l.push([i, 0, 1]); return l; };
    const cap = s => s.replace(/^./, c => c.toUpperCase()), mv = (t, n, tech, sg, o, x) => Object.assign({t, n: cap(n), tech: tech || null, segs: sg || (tech ? segs(tech) : null), o: o || {}, add: []}, x || {}), L_ = m => (LOOK[m] || [{look: "yarn"}, {}]);

    /* Material einbinden: Büschel mit der Klemmwicklung, alles andere wie Garn; Haar mit gleichen Spitzen vorher stacken */
    const tie = (t, n, o) => { const s = S(t), p = pinchOf(s.material), k = hx(s), l = [], x = Object.assign({k, bar: barOf(s)}, o || {}); if (p && STACK.test(s.material)) l.push(mv(t, T("Haar stacken", "stack the hair"), "stack", null, {k})); l.push(p ? mv(t, n, "pinch", null, Object.assign({look: p}, x)) : mv(t, n, "tiein", null, Object.assign({}, L_(s.material)[0], x, {dx: 0}))); return l; };
    const WIND = [["In gleichmäßigen Windungen nach vorne wickeln und abbinden.", "Wind forward in even turns and tie off."]];
    const wrap = (t, n, o, rib) => { const s = S(t), l = s.material === "thread" ? {look: "thread", th: hx(s)} : L_(s.material)[1]; return mv(t, n, "rib", [[0, 0, 1]], Object.assign({b: hx(s)}, l, rib ? {w: hx(rib)} : {}, o || {}), {own: 1, txt: rib ? null : WIND}); };
    const ribOver = (t, n) => { const r = S(t), l = B ? DUB.test(B.material) ? {look: "dub"} : B.material === "thread" ? {} : L_(B.material)[1] : {}; return mv(t, n, "rib", [[1, 0, 1]], Object.assign({b: bodyHex, w: hx(r)}, l)); };
    const dub = (t, n) => { const s = S(t); return mv(t, n, "dub", null, {b: hx(s), fm: s.material === "icedub" ? "ice" : undefined}); }, loop = (t, n, x) => { const s = S(t); return mv(t, n, "loop", x, {k: hx(s), fm: /brush|icedub/.test(s.material) && s.type !== "head" ? "ice" : s.material === "cdc" ? "mara" : undefined}); };
    /* Körper oder Brustkorb: einbinden und wickeln, dubben oder spinnen */
    const TXT = {body: [T("Körpermaterial einbinden", "tie in the body material"), T("Körper nach vorn wickeln", "wind the body forward"), T("Körper dubben", "dub the body"), T("Körper in der Dubbingschlaufe drehen und wickeln", "spin the body in a dubbing loop and wind it")], thorax: [T("Material für den Brustkorb einbinden", "tie in the thorax material"), T("Brustkorb wickeln", "wrap the thorax"), T("Brustkorb dubben", "dub the thorax"), T("Brustkorb in der Dubbingschlaufe drehen und wickeln", "spin the thorax in a dubbing loop and wind it")]};
    function trunk(t, rib) {
      const s = S(t), n = TXT[bare(t)], m = s.material, st = q.style(s);
      if (st === "hump") return tie2(t, m).concat(wrap(t, n[1]));
      if (m === "deerhair") return [mv(t, T("Rehhaar spinnen und in Form schneiden", "spin the deer hair and trim it to shape"), "spin", null, {k: hx(s)})];
      if (m === "brush" || fix.loop === bare(t)) return [loop(t, n[3])]; if (DUB.test(m)) return [dub(t, n[2])]; if (m === "thread") return [wrap(t, n[1], null, rib)];
      if (m === "foam" && fix.shell != null) return [mv(t, n[1])]; if (/^(mop|rubber|foam)$/.test(m) || /^(worm|ball|ext)$/.test(st)) return tie(t, T("Körper auf den Schenkel binden", "tie the body onto the shank"), {b: undefined});
      /* Fasern, die schon als Schwanz eingebunden sind, werden gleich weitergewickelt */
      const same = bare(t) === "body" && m === "pheasant" && (q.slot("tail") || {}).material === "pheasant"; return (same || fix.body != null && bare(t) === "body" ? [] : [mv(t, n[0], "tiein", null, Object.assign({k: hx(s)}, L_(m)[0]))]).concat(wrap(t, n[1], null, rib));
    }
    /* Humpy: Haar mit den Spitzen nach hinten für den Buckel */
    const tie2 = t => [mv(t, T("Haar für den Rücken stacken", "stack the hair for the back"), "stack", null, {k: hx(S(t), "shell")}), mv(t, T("Haar mit den Spitzen nach hinten einbinden", "tie in the hair with the tips to the rear"), "pinch", null, {k: hx(S(t), "shell"), look: "hair", dx: 30}, {hang: "shell"})];
    function hackle(t, n) {
      const s = S(t), m = s.material, st = q.style(s), k = hx(s), o = {k, bar: barOf(s), b: bodyHex};
      if (/beard/.test(st)) return tie(t, n); if (fix.loop === bare(t) || m === "fur") return [loop(t, n)];
      if (st === "vee") return tie(t, T("CDC-Büschel links und rechts vom Pfosten einbinden", "tie in CDC bunches left and right of the post")).map(m => Object.assign(m, LAG.lay2)); if (st === "stacker" || /\.up$/.test(t)) return [mv(t, n)];
      if (st === "palmered") return fix.front ? [mv(t, n)] : [mv(t, T("Hechel in offener Spirale nach vorn wickeln", "wind the hackle forward in an open spiral"), "palmer", [[2, 0, 1]], Object.assign(o, {t: hx(q.slot("tail"))}))];
      if (st === "parachute") return m === "cdc" ? [loop(t, T("CDC in die Fadenschlaufe einlegen und zudrehen", "place the CDC in a thread loop and spin it"), [[0, 0, 1], [1, 0, 1], [2, 0, .34]]), mv(t, n, "para", [[2, 0, 1]], Object.assign(o, {p: hx(W)}))] : [mv(t, n, "para", [[2, 0, 1]], Object.assign(o, {p: hx(W)}))];
      if (/^(hen|partridge|mallard|cdc|marabou)$/.test(m)) return [mv(t, n, "soft", null, o)];
      const up = wingUp(W) && t !== "hackle2" && at("wing") <= at(t); return [mv(t, n, "collar", up ? null : [[0, 0, 1], [1, 0, 1], [2, 0, 1], [3, 0, 1], [4, 0, 1]], Object.assign(o, {t: hx(q.slot("tail"))}, up ? {p: hx(W)} : {nowing: 1}), up ? {} : {swap: {3: ["Mehrere Windungen Kiel an Kiel nach vorne.", "Several wraps forward with the stems touching."]}})];
    }
    /* mehrere Büschel nacheinander: eigener Ablauf in bench3d.js (lag), eigener Text je Abschnitt */
    const LAG = {
      lay2: {lag: "lay2", own: 1, txt: [["Das erste Büschel auf einer Seite des Pfostens festbinden, es steht etwa 45 bis 60 Grad nach oben.", "Tie in the first bunch on one side of the post; it stands up at about 45 to 60 degrees."], ["Das zweite Büschel auf der anderen Seite einbinden. Von vorn gesehen bilden beide ein V, der Pfosten steht in der Mitte.", "Tie in the second bunch on the other side. Seen from the front they form a V with the post in the middle."]]},
      lay3: {lag: "lay3", own: 1, txt: [["Die unterste, dünne Lage auflegen und festbinden.", "Lay on the lowest, thin layer and tie it down."], ["Die nächste Lage genau darüber einbinden.", "Tie in the next layer right on top."], ["Die oberste Lage darauf, dann alle Enden abschneiden.", "Add the top layer, then trim all the butts."]]},
      altern: {lag: "altern", own: 1, txt: [["Am Bogen beginnen: ein Büschel unter den Schenkel binden.", "Start at the bend: tie one bunch below the shank."], ["Ein Büschel an derselben Stelle oben einbinden.", "Tie one bunch in on top at the same spot."], ["Immer abwechselnd unten und oben nach vorn arbeiten, jedes Büschel einzeln festbinden.", "Work forward, alternating below and on top, and tie down each bunch on its own."]]},
      hollow: {lag: "hollow", own: 1, txt: [["Das Büschel mit den Spitzen nach vorn einbinden und rund um den Schenkel verteilen.", "Tie in the bunch with the tips pointing forward and spread it around the shank."], ["Das Haar nach hinten streichen und davor einen Wall aus Faden wickeln.", "Sweep the hair back and build a dam of thread in front of it."], ["Weiter vorn wiederholen, jedes Büschel etwas kürzer.", "Repeat farther forward, each bunch a little shorter."]]},
      fwd: {lag: "fwd", own: 1, txt: [["Das erste Büschel oben auf den Schenkel binden, die Spitzen zeigen über das Öhr nach vorn.", "Tie the first bunch on top of the shank with the tips pointing forward past the eye."], ["Das zweite Büschel genauso unter den Schenkel binden.", "Tie the second bunch in below the shank in the same way."]]}
    };
    const HAIR = /^(bucktail|calftail|elk|deer|moose|ep|nayat|craftfur|fox|snowshoe)$/;
    function wing(t, n) {
      const s = S(t), st = q.style(s), k = hx(s);
      if (B && q.style(B) === "hump") return [mv(t, T("Haar als Buckel nach vorn legen, Spitzen aufrichten und teilen", "fold the hair forward as a hump, stand the tips up and divide them"), null, null, null, {fold: "shell"})];
      if (/^(loop|bubble)$/.test(st)) return (fix.wing != null ? [] : tie(t, T("CDC einbinden", "tie in the CDC"), {dx: 40})).concat(mv(t, T("CDC locker nach vorn legen und festbinden", "fold the CDC forward loosely and tie it down"), null, null, null, {fold: 1}));
      if (st === "post" || wingUp(s) && STACK.test(s.material)) return (STACK.test(s.material) ? [mv(t, T("Haar stacken", "stack the hair"), "stack", null, {k})] : []).concat(mv(t, st === "post" ? T("Pfosten einbinden und aufrichten", "tie in the post and stand it up") : T("Flügel einbinden und aufrichten", "tie in the wing and stand it up"), "para", [[0, 0, 1]], {p: k}, st === "post" ? {} : {tn: "wing"}));
      const hair = HAIR.test(s.material), g = st === "hollow" && hair ? "hollow" : st === "profile" && hair ? "altern" : st === "streamer" && hair && (S("head") || {}).material === "reversed" ? "fwd" : st === "streamer" && hair && s.color2 && (S("weight") || {}).material !== "dumbbell" ? "lay3" : "", l = tie(t, n); if (g) Object.assign(l[l.length - 1], LAG[g]); return l;
    }
    /* Kopf: Haar, Dubbing oder Schlaufe formen, dann der Abschlussknoten */
    const whip = (t, n) => mv(t, n || T("Kopf formen und mit dem Abschlussknoten sichern", "form the head and secure it with a whip finish"), "whip", null, {b: hx(q.slot("thorax")) || bodyHex});
    function head(t) { const m = (S(t) || {}).material; return m === "deerhair" ? [mv(t, T("Kopf aus Rehhaar spinnen und schneiden", "spin and trim the deer-hair head"), "spin", null, {k: hx(S(t))}), whip(t, T("Abbinden", "tie off"))] : m === "dubbing" ? [dub(t, T("Kopf dubben", "dub the head")), whip(t, T("Abbinden", "tie off"))] : /^(brush|wool)$/.test(m) ? [loop(t, T("Kopf in der Dubbingschlaufe drehen, wickeln und ausbürsten", "spin the head in a dubbing loop, wind it and brush it out")), whip(t, T("Abbinden", "tie off"))] : m === "reversed" ? [mv(t, T("Haar nach hinten legen und festbinden", "fold the hair back and tie it down"), null, null, null, {back: 1}), whip(t, T("Abbinden", "tie off"))] : [whip(t)]; }

    const one = {
      bead: t => [mv(t, q.txt("bead"), "bead", [[0, 0, 1]], {k: hx(S(t))})],
      weight: t => { const s = S(t); return s.material === "dumbbell" ? [mv(t, T("Augen festbinden", "tie on the eyes"), "eyes")] : [mv(t, q.txt("weight"), "bead", q.slot("bead") ? segs("bead", 1) : [[1, 0, 1], [2, 0, .77]], q.slot("bead") ? {k: hx(q.slot("bead"))} : {nobead: 1})]; },
      eyes: t => /^(chain|mono)$/.test(S(t).material) ? [mv(t, q.txt("eyes"), "eyes")] : [mv(t, q.txt("eyes"))],
      tail: t => tie(t, q.txt("tail"), {dx: 48}), shuck: t => tie(t, q.txt("shuck"), {dx: 48}), gills: t => tie(t, q.txt("gills")), flash: t => tie(t, q.txt("flash")), antennae: t => tie(t, q.txt("antennae")),
      hotspot: t => S(t).material === "thread" ? [wrap(t, q.txt("hotspot"))] : [dub(t, q.txt("hotspot"))], coat: t => [mv(t, q.txt("coat"))], rear: t => [mv(t, q.txt("rear"))],
      legs: t => { const s = S(t); return q.fly === "flyingant" || q.fly === "foamant" ? hackle(t, T("Hechel als Beine wickeln", "wind the hackle as legs")) : tie(t, q.txt("legs")); },
      hackle: t => hackle(t, q.txt(bare(t))), "hackle.up": t => [mv(t, q.txt(t))], hackle2: t => hackle(t, /beard/.test(q.style(S(t))) ? T("Büschel als Bart an die Kehle binden", "tie a bunch in at the throat as a beard") : q.txt("hackle2")), wing: t => wing(t, q.txt("wing")), head
    };

    P.forEach((l0, i) => {
      const L = out[i], on = t => S(t) || t === "r.hook" || t === "r.thread", l = l0.filter(on), has = t => l.includes(t), push = (a, tok) => { a = a.filter(Boolean); if (!a.length) return; if (tok) a[a.length - 1].add.push(tok); L.push(...a); };
      const rank = t => { const b = bare(t); return b === "bead" ? 0 : b === "hook" ? 1 : b === "thread" ? 2 : b === "weight" ? 3 : /^(tail|shuck)$/.test(b) ? 4 : b === "head" ? 8 : b === "eyes" && has("head") && (l.indexOf(t) > l.indexOf("head") || /^(deerhair|wool|brush)$/.test((S("head") || {}).material)) ? 9 : b === "coat" && has("head") && l.indexOf("coat") > l.indexOf("head") ? 9 : 5; };
      const o = l.map((t, k) => [t, rank(t), k]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]), swap = (a, b) => { const x = o.indexOf(a), y = o.indexOf(b); if (x >= 0 && y >= 0 && x < y) { o.splice(x, 1); o.splice(o.indexOf(b) + 1, 0, a); } };
      ["", "r."].forEach(r => { swap(r + "rib", r + "body"); if (palm) swap(r + "rib", r + "hackle"); swap(r + "hackle", r + "body"); swap(r + "case", r + "thorax"); }); if (B && q.style(B) === "hump") swap("hackle", "wing"); if (fix.first && o.includes(fix.first)) { o.splice(o.indexOf(fix.first), 1); o.unshift(fix.first); }
      /* was laut Rezepttext schon in diesem Schritt eingebunden wird */
      const early = () => { if (fix.rib === i && S("rib")) push([mv("rib", T("Rippung einbinden und hängen lassen", "tie in the rib and leave it hanging"), "tiein", null, Object.assign({k: hx(S("rib"))}, L_(S("rib").material)[0]))]); if (fix.shell === i && B && B.shell) push([mv("body", T("Schaumstoff für den Rücken einbinden", "tie in the foam for the back"), "tiein", null, Object.assign({k: hx(B, "shell")}, LOOK.foam[0]), {hang: "shell"})]); if (fix.hackle === i && palm) push([palmIn("hackle")]); if (fix.body === i && B) push([mv("body", TXT.body[0], "tiein", null, Object.assign({k: hx(B)}, L_(B.material)[0]))]); if (fix.wing === i && W) push(tie("wing", T("CDC einbinden", "tie in the CDC"), {dx: fix.wing < 3 ? 48 : 20})); };
      const palmIn = t => mv(t, T("Hechel an der Spitze hinten einbinden", "tie in the hackle by its tip at the rear"), "palmer", [[0, 0, 1], [1, 0, .58]], {k: hx(H), bar: barOf(H), b: bodyHex, t: hx(q.slot("tail"))});
      let done = false;
      o.forEach(t => {
        const b = bare(t), r = t.startsWith("r.") ? "r." : "";
        if (b === "hook") return; if (!done && !/^(bead|thread|weight)$/.test(b)) { early(); done = true; }
        if (b === "thread") { push([mv(r + "hook", r ? T("Hinteren Haken einspannen, Faden anlegen", "clamp the rear hook, start the thread") : has("hook") ? T("Haken einspannen, Faden anlegen", "clamp the hook, start the thread") : q.txt("thread"), "start", null, {}, {t2: "thread"})], t); if (has(r + "hook")) L[L.length - 1].add.push(r + "hook"); return; }
        /* Clouser: Bucktail am Bauch, in den Bauteilen steht dafür Glitzer am Schwanz */
        if (fix.belly && b === "tail") { push([mv("", T("Bucktail als Bauch hinter den Augen einbinden", "tie in the bucktail belly behind the eyes"), "pinch", null, {look: "hair", k: hx(S(t))})], t); return; } if (fix.belly && b === "body") return;
        if (b === "body" || b === "thorax") {
          /* zwei Haken: ein kurzes Büschel deckt zuerst das Gelenk ab */
          const jn = S("rear"), tl = S("tail"); if (b === "body" && !r && jn && q.style(jn) !== "bare" && tl) { const wi = S("wing"), cw = wi && /^(hollow|profile)$/.test(q.style(wi)) ? wi.material : tl.material, cm = /^(craftfur|bucktail|fox|ep|nayat)$/.test(cw) ? cw : "marabou"; /* wie coverOf in fly-model.js */ push([mv("tail", T("Gelenk mit einem kurzen Büschel abdecken", "cover the joint with a short bunch"), "pinch", null, {look: pinchOf(cm), k: hx(tl)}, {cover: cm})], "tail"); }
          const rs = fix.band ? null : S(r + "rib"), rl = P.flat().includes(r + "rib") ? rs : null, body = b === "body";
          if (body && rl && fix.rib == null && at(r + "rib") >= i) push([mv(r + "rib", T("Rippung einbinden und hängen lassen", "tie in the rib and leave it hanging"), "tiein", null, Object.assign({k: hx(rl)}, L_(rl.material)[0]))]);
          if (body && B.shell && /^(scud|isopod|boat)$/.test(q.style(B)) && fix.shell == null) push([mv(t, q.style(B) === "boat" ? T("Fasern für den Rücken einbinden", "tie in the fibers for the back") : T("Folie für den Rücken einbinden", "tie in the shellback"), "tiein", null, Object.assign({k: hx(B, "shell")}, foil[0]), {hang: "shell"})]);
          if (body && palm && P.flat().includes(r + "hackle") && fix.hackle == null && !fix.front && at(r + "hackle") >= i) push([palmIn(r + "hackle")]);
          /* Parachute: Hechel am fertigen Pfosten einbinden, bevor davor gedubbt wird */
          if (para && H.material !== "cdc" && !r && at("wing") >= 0 && (body ? at("thorax") < 0 && at("wing") < i : at("wing") <= i)) push([mv("hackle", T("Sockel am Pfosten wickeln, Hechel am Pfosten einbinden", "build a thread base up the post and tie the hackle to it"), "para", [[1, 0, .57]], {k: hx(H), bar: barOf(H), p: hx(W), b: bodyHex})]);
          const cs = !body && S("case"); if (cs && fix.case == null && at(r + "case") >= 0) push(tie("case", T("Flügelscheide einbinden", "tie in the wing case")));
          push(trunk(t, rl), t);
          if (body && B.shell && (fix.shell != null || /^(scud|isopod|boat)$/.test(q.style(B)) && !(at("rib") > i))) push([mv(t, fix.shell != null ? T("Schaumstoff über den Rücken legen und festbinden", "fold the foam over the back and tie it down") : q.style(B) === "boat" ? T("Fasern über den Rücken nach vorn legen", "pull the fibers forward over the back") : T("Folie über den Rücken nach vorn legen", "pull the shellback forward over the back"), null, null, null, {fold: "shell"})]);
          return;
        }
        if (b === "rib" && fix.band) { push([mv(t, T("Rotes Mittelband wickeln, davor wieder Pfauengras", "wrap the red centre band, then peacock again in front"))], t); return; }
        if (b === "rib") { const tw = P.filter(x => x.includes(t)).length > 1; if (tw && at(t) === i && i < at(r + "body")) { push([mv(t, T("Rippung einbinden und hängen lassen", "tie in the rib and leave it hanging"), "tiein", null, Object.assign({k: hx(S(t))}, L_(S(t).material)[0]))], t); return; }
          if (B && B.shell && /^(scud|isopod|boat)$/.test(q.style(B)) && at("body") < i) push([mv("body", T("Rücken nach vorn legen", "pull the back forward"), null, null, null, {fold: "shell"})]); push([ribOver(t, q.txt("rib"))], t); return; }
        if (b === "case") { const cs = S(t), pads = q.style(cs) === "pads"; if (at("thorax") < 0 || pads) { if (at("thorax") < 0 || !fix.case && !L.some(m => m.t === "case")) push([mv(t, pads || fix.case ? T("Kleine Flügelknospen seitlich stehen lassen", "leave small wing buds at the sides") : q.txt("case"))], t); else if (L.length) L[L.length - 1].add.push(t); } else push([mv(t, T("Flügelscheide nach vorn über den Brustkorb legen", "fold the wing case forward over the thorax"), null, null, null, {fold: 1})], t); return; }
        if (b === "legs" && S("case") && S("case").material === S(t).material && o.indexOf("case") >= 0 && o.indexOf("case") < o.indexOf(t)) { push([mv(t, T("Spitzen als Beine zurücklegen", "fold the tips back as legs"), null, null, null, {back: 1})], t); return; }
        if (b === "hackle" && fix.nohackle) { if (L.length) L[L.length - 1].add.push(t); return; }
        if (one[t] || one[b]) push((one[t] || one[b])(t), t);
      });
      if (!done) early();
      /* der hintere Haken wird fertig abgebunden, bevor der vordere drankommt; ein Harzkopf wird nach dem Abbinden geformt */
      if (l.some(t => t.startsWith("r.")) && !(P[i + 1] || []).some(t => t.startsWith("r."))) push([whip("r.thread", T("Hinteren Haken abbinden", "tie off the rear hook"))]);
      if (has("head") && (S("head") || {}).material === "resin") push([mv("head", T("Kopf mit Harz formen", "shape the head with resin"), null, null, null, {resin: 1})]);
      if (!L.length) L.push(mv(l0[0], q.txt(bare(l0[0])))); const seen = new Set(L.flatMap(m => m.add)); l0.forEach(t => { if (!seen.has(t)) L[L.length - 1].add.push(t); });
    });
    return out;
  };
  make.look = m => (LOOK[m] || [{look: "yarn"}, {}])[0];
  return make;
})();
