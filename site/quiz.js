/* Quiz über das ganze Wiki. Jede Frage entsteht aus den Daten der Seiten (Insekten, Fischarten, Gewässer, Technik, Würfe, Fliegen,
   Binden, Knoten, Ausrüstung, Glossar), hier stehen nur die Fragesätze. Es wird nichts gespeichert.
   Frage: {top Thema, id, q Fragesatz, dazu ein Bild (pic, ar Seitenverhältnis, cut freigestellt), Text (quote), Zeichnung (svg) oder ein Wurf (cast [Datensatz, id]),
   opts [{t, s Zusatz, img}] mit der richtigen Antwort an Stelle ok, hide = Namen unter den Bildern erst nach der Antwort,
   why Erklärung, name und img für die Ergebniskarte, go/attr = „Mehr dazu“} */
(function wikiQuiz() {
  const box = $("#tab-quiz"); if (!box) return;
  const N = 10, MIX = {aqother: 1, crust: 1, landother: 1}; /* Sammelgruppen: hier zählt das Tier selbst, nicht der Name der Sammelgruppe */
  const st = {level: "easy", top: "mix", list: [], i: 0, res: []}, hard = () => st.level === "hard";
  const TOP = [["mix", T("Alles gemischt", "Everything mixed")], ["ins", T("Insekten", "Insects")], ["fish", T("Fischarten", "Fish species")], ["read", T("Gewässer lesen", "Reading water")], ["tech", T("Technik", "Technique")], ["cast", T("Würfe", "Casts")],
    ["fly", T("Fliegenmuster", "Fly patterns")], ["tie", T("Fliegenbinden", "Fly tying")], ["knot", T("Knoten", "Knots")], ["gear", T("Ausrüstung", "Gear")], ["gloss", T("Glossar", "Glossary")]], topName = k => TOP.find(x => x[0] === k)[1];
  const L = x => Array.isArray(x) ? T(x[0], x[1]) : x, one = a => a[Math.random() * a.length | 0];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const same = (gs, a, b) => gs.some(g => g.includes(a) && g.includes(b)); /* Paare, die sich zu ähnlich sind, um gegeneinander zu stehen */

  /* ---------- Texte ---------- */
  /* Das Lösungswort im Text verdecken, auch in Zusammensetzungen; allgemeine Wörter bleiben lesbar */
  const COMMON = /^(flieg|knote|schnu|wurf|cast|line|knot|hook|haken|with|wasse|water|oder|and$|nymph|dropp|system)/i;
  const SHORT = /^(der|die|das|und|mit|auf|von|bei|zum|zur|the|and|for|fly|dry|wet|not|one|two)$/i; /* kurze Wörter nur ganz verdecken */
  function veil(text, name) {
    const h = esc(String(text).replace(/\*\*/g, "")), l = String(name).split(/[^\p{L}]+/u), w = [...new Set(l.filter(x => x.length > 3 && !COMMON.test(x)).map(x => x.slice(0, 6)))], k = l.filter(x => x.length === 3 && !SHORT.test(x));
    const re = [w.length && "[\\p{L}]*(?:" + w.join("|") + ")[\\p{L}]*", k.length && "(?<!\\p{L})(?:" + k.join("|") + ")s?(?!\\p{L})"].filter(Boolean).join("|");
    return re ? h.replace(new RegExp(re, "giu"), `<i class="qz-x" aria-label="${T("Lücke", "blank")}">?</i>`) : h;
  }
  /* ganze Sätze bis etwa n Zeichen */
  const cut = (s, n = 210) => { let o = ""; for (const p of String(s).replace(/\*\*/g, "").split(/(?<=[.!?])\s+(?=\p{Lu})/u)) { if (o && o.length + p.length > n) break; o += (o ? " " : "") + p; } return o.length > n * 1.6 ? o.slice(0, n).replace(/\s+\S*$/, "") + " …" : o; };
  const P = s => `<p>${esc(cut(s, 260))}</p>`;

  /* ---------- Fragen bauen ---------- */
  /* right und wrong: [Text, Zusatz, Bild]; falsche Antworten der Reihe nach, gleiche Texte nur einmal */
  function make(top, id, right, wrong, o) {
    const seen = new Set([right[0]]), l = [right]; for (const w of wrong) { if (l.length === 4) break; if (w && w[0] && !seen.has(w[0])) { seen.add(w[0]); l.push(w); } }
    if (l.length < 4 || (o.quote && o.quote.split("qz-x").length > 3)) return null; /* mehr als zwei Lücken: nicht mehr lesbar */
    const opts = shuf(l.map(([t, s, img], i) => ({t, s, img, ok: !i})));
    return Object.assign({top, id, name: right[0], opts, ok: opts.findIndex(x => x.ok), ans: null, fa: null}, o);
  }
  /* Falsche Antworten sortieren: Leicht zwei aus anderen Schubladen und eine aus derselben, Schwer zuerst alle aus derselben */
  const near = (l, sameBox) => { const s = shuf(l), a = s.filter(sameBox), b = s.filter(x => !sameBox(x)); return hard() ? a.concat(b) : b.slice(0, 2).concat(a, b.slice(2)); };
  const go = (...a) => ({go: a});

  /* Insekten */
  const kind = g => MIX[g.order] ? g.de : g.orderDe, label = g => hard() ? g.de : kind(g), orderOf = {}; ALL.forEach(g => { orderOf[g.id] = g.order; });
  const flyRow = id => (window.atlasRowFor && atlasRowFor(id)) || [], flyGroups = id => flyRow(id)[5] || [], fName = f => f.n || f.name, FL = id => FB.FLIES.find(f => f.id === id), flyImg = id => flySrc(id + "_s.webp");
  const insPics = g => [{f: g.img, t: ""}].concat((g.sub || []).map(s => { const p = typeof SUBPHOTO !== "undefined" && SUBPHOTO[s[0]]; return p && {f: p.f, t: s[0], p}; }).filter(Boolean));
  function insPhoto(g) {
    const p = one(insPics(g)), rank = x => (hard() && x.order === g.order ? -2 : 0) + (x.branch === g.branch ? -1 : 0), opt = x => [label(x), hard() ? x.lat : ""];
    const wrong = shuf(ALL.filter(x => label(x) !== label(g))).sort((a, b) => rank(a) - rank(b)).map(opt);
    const right = window.fliesFor ? fliesFor(g)[0] : null, other = right ? shuf(FB.FLIES.filter(f => { const l = flyGroups(f.id); return l.length && !l.includes(g.id) && !l.some(id => orderOf[id] === g.order); })).slice(0, 2) : [];
    return make("ins", g.id, opt(g), wrong, {q: T("Was ist das?", "What is this?"), pic: photo(p.f), alt: T("Foto des gesuchten Tiers", "Photo of the animal in question"), cap: p.t || p.p ? `<i>${esc(p.t)}</i>${p.p && p.p.b ? ` · ${T("Foto", "Photo")}: ${esc(p.p.b)}${p.p.l ? ", " + esc(p.p.l) : ""}` : ""}` : "",
      add: label(g) !== g.de ? g.de : "", why: MIX[g.order] || hard() ? P(g.info) : `<ul>${findOrder(g.order).id_features.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`,
      name: g.de, img: photo(g.img), attr: `data-open="${g.id}"`, fly: other.length === 2 ? shuf([right].concat(other)) : null, fok: right && right.id});
  }
  /* zufällig, aber Tiere mit passender Fliege kommen öfter dran, damit die zweite Frage selten ausfällt */
  const mix = l => l.map(g => [Math.random() + (window.fliesFor && fliesFor(g).length ? .6 : 0), g]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const HF = [
    ["dunhatch", 0, T("Was gibt der schlüpfenden Maifliege Auftrieb?", "What gives the hatching mayfly buoyancy?"), T("Eine dünne Schicht Gas unter der alten Haut", "A thin layer of gas under the old skin"), T("Schläge mit den neuen Flügeln", "Beats of the new wings"), T("Luftblasen vom Gewässergrund", "Air bubbles from the streambed"), T("Ein Ölfilm auf dem Wasser", "A film of oil on the water")],
    ["dunhatch", 3, T("Wie liegen die Flügel der Maifliege vor dem Schlupf?", "How do the mayfly’s wings lie before the hatch?"), T("In Falten wie eine Ziehharmonika", "In folds like an accordion"), T("Eingerollt wie ein Farnblatt", "Rolled up like a fern leaf"), T("Fertig ausgebreitet auf dem Rücken", "Fully spread on the back"), T("Es gibt sie noch nicht, sie wachsen erst an der Luft", "They do not exist yet and only grow in the air")],
    ["dunhatch", 4, T("Warum bleibt der frisch geschlüpfte Dun trocken?", "Why does the freshly hatched dun stay dry?"), T("Feine Härchen stoßen das Wasser ab", "Fine hairs repel the water"), T("Er berührt das Wasser nie", "It never touches the water"), T("Er schlüpft nur bei Sonne", "It only hatches in sunshine"), T("Seine Haut saugt das Wasser auf", "Its skin soaks up the water")],
    ["stonehatch", 0, T("Wo schlüpfen Steinfliegen?", "Where do stoneflies hatch?"), T("An Land, festgekrallt an Stein oder Holz", "On land, clinging to rock or wood"), T("Frei treibend im Oberflächenfilm", "Drifting freely in the surface film"), T("Im Kies am Gewässergrund", "In the gravel of the streambed"), T("In der Luft über dem Wasser", "In the air above the water")],
    ["stonehatch", 4, T("Was sind die weißen Fäden in der leeren Haut einer Steinfliege?", "What are the white threads in a stonefly’s empty skin?"), T("Die alte Auskleidung der Atemröhren", "The old lining of the breathing tubes"), T("Reste eines Kokons aus Seide", "Remains of a silk cocoon"), T("Fadenalgen vom Stein", "Threads of algae from the rock"), T("Die Beine der Nymphe", "The legs of the nymph")],
    ["stonehatch", 6, T("Was bleibt nach dem Schlupf der Steinfliege am Stein zurück?", "What stays on the rock after the stonefly hatches?"), T("Die leere Haut der Nymphe", "The empty skin of the nymph"), T("Ein Köcher aus Sand", "A case made of sand"), T("Ein Paket mit Eiern", "A packet of eggs"), T("Gar nichts", "Nothing at all")],
    ["caddishatch", 0, T("Womit schneidet sich die Puppe der Köcherfliege aus ihrem Köcher?", "What does the caddisfly pupa use to cut itself out of its case?"), T("Mit kräftigen Kiefern", "Strong jaws"), T("Mit Krallen an den Vorderbeinen", "Claws on the front legs"), T("Mit einem Stachel am Hinterleib", "A spine on the abdomen"), T("Mit den Flügeln", "Its wings")],
    ["caddishatch", 0, T("Wie schwimmt die Puppe der Köcherfliege nach oben?", "How does the caddisfly pupa swim up?"), T("Sie rudert mit den behaarten Mittelbeinen", "It rows with its hairy middle legs"), T("Sie schlägt mit den Flügeln", "It beats its wings"), T("Sie schlängelt sich wie ein Aal", "It wriggles like an eel"), T("Sie stößt Wasser aus wie eine Libellenlarve", "It squirts water like a dragonfly larva")],
    ["caddishatch", 4, T("Wozu dient der Köcherfliege beim Schlupf die leere Puppenhaut?", "What does the caddisfly use the empty pupal skin for as it hatches?"), T("Als Floß auf dem Wasser", "As a raft on the water"), T("Als erste Nahrung", "As its first meal"), T("Als Schutz für die Eier", "As protection for the eggs"), T("Als Köcher für den Winter", "As a case for the winter")],
    ["midgehatch", 1, T("Wie hängt die Puppe der Zuckmücke vor dem Schlupf im Wasser?", "How does the midge pupa hang in the water before it hatches?"), T("Gekrümmt wie ein C, knapp unter der Oberfläche", "Curved like a C, just below the surface"), T("Kopf nach unten am Grund", "Head down on the bottom"), T("Festgekrallt unter einem Stein", "Clinging to the underside of a stone"), T("In einem Köcher aus Sand", "Inside a case made of sand")],
    ["midgehatch", 4, T("Worauf stützt sich die Zuckmücke, wenn sie sich aus der Haut zieht?", "What does the midge push against as it pulls itself out of its skin?"), T("Mit den Beinen auf der Wasserhaut", "The surface of the water, with its legs"), T("Mit den Fühlern auf einem Blatt", "A leaf, with its antennae"), T("Mit den Krallen auf einem Stein", "A stone, with its claws"), T("Mit den Flügeln auf dem Gewässergrund", "The bottom of the lake, with its wings")],
    ["midgehatch", 5, T("Warum schwimmt die leere Haut der Zuckmücke?", "Why does the midge’s empty skin float?"), T("Sie füllt sich mit Luft", "It fills with air"), T("Sie besteht aus Seide", "It is made of silk"), T("Sie hängt an einer Alge", "It is attached to algae"), T("Die Strömung drückt sie hoch", "The current pushes it up")],
    ["dunhatch", 5, T("Was passiert, wenn Flügel oder Schwanzfäden in der Haut hängen bleiben?", "What happens if the wings or tails stay stuck in the skin?"), T("Das Tier stirbt", "The animal dies"), T("Es taucht ab und versucht es am nächsten Tag", "It dives and tries again the next day"), T("Es häutet sich ein zweites Mal", "It molts a second time"), T("Es lebt als Nymphe weiter", "It lives on as a nymph")],
    ["maylay", 2, T("Wie legt das Weibchen der Großen Maifliege seine Eier ab?", "How does the female of the large mayfly lay her eggs?"), T("Es taucht im Flug mehrmals das Ende des Hinterleibs ins Wasser", "She dips the tip of her abdomen into the water several times in flight"), T("Es klebt sie an ein Blatt am Ufer", "She glues them to a leaf on the bank"), T("Es taucht zum Grund und klebt sie an einen Stein", "She dives to the bottom and glues them to a stone"), T("Es trägt sie, bis die Larven schlüpfen", "She carries them until the larvae hatch")],
    ["maylay", 3, T("Wie viele Eier legt eine Eintagsfliege je nach Art?", "How many eggs does a mayfly lay, depending on the species?"), T("400 bis 3.000", "400 to 3,000"), T("5 bis 10", "5 to 10"), T("30 bis 50", "30 to 50"), T("Über 100.000", "More than 100,000")],
    ["maylay", 5, T("Was meinen Fliegenfischer mit Spent?", "What do anglers mean by spent?"), T("Eine ermattete Fliege mit flach ausgebreiteten Flügeln auf dem Wasser", "An exhausted fly with its wings spread flat on the water"), T("Eine Nymphe kurz vor dem Schlupf", "A nymph just before the hatch"), T("Einen Fisch, der nicht mehr beißt", "A fish that has stopped taking"), T("Eine Trockenfliege, die untergeht", "A dry fly that sinks")]];
  const INS = {
    photo: used => { const c = {}; used.forEach(q => { const o = orderOf[q.id]; if (o) c[o] = (c[o] || 0) + 1; }); const land = Math.random() < .3; return insPhoto(mix(ALL.filter(g => (g.branch === "land") === land && (c[g.order] || 0) < 2))[0] || one(ALL)); },
    stage: () => { const k = one(Object.keys(DEEP)), d = DEEP[k], s = one(d.stages.filter(x => x.k !== "ei")), all = Object.values(DEEP).flatMap(x => x.stages.map(y => [x.title, y])), t = (o, x) => o + ": " + x.t;
      return make("ins", "stage:" + k + s.k, [t(d.title, s)], near(all.filter(([o, x]) => x !== s && x.k !== "ei"), ([o]) => o === d.title).map(([o, x]) => [t(o, x)]), {q: T("Welches Stadium ist beschrieben?", "Which stage is described?"), quote: s.look.map(x => veil(x, s.t)).join("<br>"),
        why: P(s.behavior), img: photo(d.icon), go: ["tab", k]}); },
    /* die vier wichtigsten Gruppen, aus der Vergleichstabelle; nur Zeilen, in denen die Gruppe allein steht */
    four: () => { const F = window.ORDERS4; if (!F) return null; const i = Math.random() * 4 | 0, r = shuf(F.rows.filter(r => r.slice(1).filter(x => x === r[i + 1]).length === 1)).slice(0, hard() ? 1 : 2);
      return make("ins", "four:" + F.ids[i] + r[0][0], [F.cols[i]], shuf(F.cols.filter((_, j) => j !== i)).map(x => [x]), {q: T("Welche Gruppe ist gemeint?", "Which group is meant?"), quote: r.map(x => `<b>${esc(x[0])}:</b> ${esc(x[i + 1])}`).join("<br>"),
        why: `<ul>${F.rows.filter(x => !r.includes(x) && x[i + 1].length > 5).slice(0, 3).map(x => `<li><b>${esc(x[0])}:</b> ${esc(x[i + 1])}</li>`).join("")}</ul>`, img: photo(DEEP[F.ids[i]].icon), go: ["tab", F.ids[i]]}); },
    /* Merkmale der 3D-Tiere */
    trait: () => { const I = window.INSECTS3D; if (!I) return null; const id = one(Object.keys(I)), D = I[id], x = one(D.m.filter(m => m[2].length > 40)), o = m => [m[1]];
      return make("ins", "trait:" + x[0], o(x), shuf(D.m.filter(m => m !== x)).map(o), {q: T(`Welches Merkmal ist gemeint: ${D.t}?`, `Which feature is meant: ${D.t}?`), quote: veil(x[2], x[1]), pic: photo(D.pic), alt: D.t, why: P(x[3] || D.s), img: photo(D.pic), go: ["list", D.page, x[1] + " (" + D.t + ")"]}); },
    animal: () => { const I = window.INSECTS3D; if (!I) return null; const id = one(Object.keys(I)), D = I[id], o = k => [I[k].t, hard() ? I[k].lat : ""], vs = D.m.filter(m => m[3]);
      return make("ins", "in3:" + id, o(id), near(Object.keys(I).filter(k => k !== id), k => I[k].page === D.page).map(o), {q: T("Welches Tier ist das?", "Which animal is this?"), pic: photo(D.pic), alt: T("3D-Bild des gesuchten Tiers", "3D picture of the animal in question"), why: `<ul>${(vs.length ? vs : D.m).slice(0, 3).map(m => `<li><b>${esc(m[1])}:</b> ${esc(m[2])}</li>`).join("")}</ul>`, img: photo(D.pic), go: ["list", D.page, D.t]}); },
    /* Schlupf in 3D: welcher Schritt, dazu Fragen zum Ablauf [Tier, Schritt, Frage, richtig, falsch …] */
    hatch: () => { const H = window.HATCH3D; if (!H) return null; const id = one(Object.keys(H)), D = H[id], x = one(D.m), o = m => [m[1]];
      return make("ins", "hatch:" + id + D.m.indexOf(x), o(x), shuf(D.m.filter(m => m !== x)).map(o), {q: T(`${D.t}: Welcher Schritt ist gemeint?`, `${D.t}: which step is meant?`), quote: veil(x[2], x[1]), why: P(x[3] || x[2]), img: photo(D.pic), go: ["list", D.page, x[1] + " (" + D.t + ")"]}); },
    hfact: () => { const H = window.HATCH3D; if (!H) return null; const x = one(HF.filter(f => H[f[0]])), D = H[x[0]], m = D.m[x[1]]; return make("ins", "hf:" + HF.indexOf(x), [x[3]], x.slice(4).map(w => [w]), {q: x[2], why: P(m[2]), img: photo(D.pic), go: ["list", D.page, m[1] + " (" + D.t + ")"]}); },
    month: () => { const m = Math.random() * 12 | 0, act = shuf(ALL.filter(g => g.season[m] === 3)), off = shuf(ALL.filter(g => g.season[m] === 0)), o = g => [g.de, "", photo(g.img)]; if (!act.length) return null;
      return make("ins", "month:" + m, o(act[0]), off.map(o), {q: T(`Welches Tier hat im ${MONTHS_LONG[m]} Hochsaison?`, `Which animal is at its peak in ${MONTHS_LONG[m]}?`), sub: T("gerechnet für Mitteleuropa", "for central Europe"), why: P(T("Beste Zeit: ", "Best time: ") + act[0].day + "."), img: photo(act[0].img), attr: `data-open="${act[0].id}"`}); },
    place: () => { const r = one(REGIONS.filter(r => ALL.some(g => g.geo[r.k] === 0))), o = g => [g.de, "", photo(g.img)], no = one(ALL.filter(g => g.geo[r.k] === 0)), top = REGIONS.filter(x => no.geo[x.k] === 3).map(x => x.de);
      return make("ins", "place:" + no.id, o(no), shuf(ALL.filter(g => g.geo[r.k] >= 2)).map(o), {q: T(`Welches Tier spielt in dieser Region keine Rolle: ${r.de}?`, `Which animal plays no role in this region: ${r.de}?`), why: top.length ? P(T("Häufig ist es hier: ", "It is common here: ") + top.join(", ") + ".") : "", img: photo(no.img), go: ["tab", "map"]}); }
  };

  /* Fischarten */
  const SALMO = ["bachforelle", "regenbogen", "bachsaibling", "marmorata", "aesche", "huchen"], AUT = ["bachforelle", "bachsaibling", "marmorata"], SPR = ["huchen", "aesche", "barbe", "doebel", "rapfen", "hecht"],
    /* Fliegenfrage: Jäger gegen Nymphen, alle anderen gegen die ganz großen Streamer; die Marmorierte Forelle nimmt beides und fehlt deshalb */
    HUNT = ["huchen", "hecht", "rapfen"], BIG = ["huchennase", "huchenaesche", "huchenforelle", "huchenkanin", "huchenschwarzgelb", "deceiver", "hollowfleye", "dahlberg"];
  const fish = o => { const p = one(PREY); return o(p, near(PREY.filter(x => x !== p), x => SALMO.includes(x.k) === SALMO.includes(p.k)), {img: photo(p.img.f), name: p.t, go: ["fish", p.k]}); };
  const FISH = {
    photo: () => fish((p, w, o) => make("fish", p.k, [p.t, hard() ? p.lat : ""], w.map(x => [x.t, hard() ? x.lat : ""]), {...o, q: T("Welcher Fisch ist das?", "Which fish is this?"), pic: photo(p.img.f), alt: T("Foto des gesuchten Fischs", "Photo of the fish in question"), cap: `${T("Foto", "Photo")}: ${esc(p.img.by)}, ${esc(p.img.lic)}`, why: `<ul>${p.look.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`})),
    look: () => fish((p, w, o) => make("fish", "look:" + p.k, [p.t], w.map(x => [x.t]), {...o, q: T("Welcher Fisch ist beschrieben?", "Which fish is described?"), quote: p.look.map(x => veil(x, p.t)).join("<br>"), why: P(p.mix)})),
    fly: () => fish((p, w, o) => { if (p.k === "marmorata") return null; const f = FL(one(p.fl)), pool = HUNT.includes(p.k) ? FB.FLIES.filter(x => x.type === "nymph").map(x => x.id) : BIG, op = id => [fName(FL(id)), "", flyImg(id)];
      return make("fish", "fly:" + p.k, op(f.id), shuf(pool.filter(x => !p.fl.includes(x) && FL(x))).map(op), {...o, q: T(`Mit welcher Fliege fischst du auf: ${p.t}?`, `Which fly do you fish for this species: ${p.t}?`), hide: 1, why: P(p.food)}); }),
    spawn: () => { const a = Math.random() < .5, k = one(a ? AUT : SPR), p = PREY.find(x => x.k === k), o = x => [x.t, "", photo(x.img.f)];
      return make("fish", "spawn:" + p.k, o(p), shuf(PREY.filter(x => (a ? SPR : AUT).includes(x.k))).map(o), {img: photo(p.img.f), go: ["fish", p.k], q: a ? T("Welcher Fisch laicht im Herbst und Winter?", "Which fish spawns in fall and winter?") : T("Welcher Fisch laicht im Frühjahr oder Frühsommer?", "Which fish spawns in spring or early summer?"), why: P(T("Laichzeit: ", "Spawning season: ") + p.spawn + ".")}); }
  };

  /* Gewässer lesen: Bilder, auf denen man die Stelle wirklich erkennt; Kante und Run nur als Text */
  const habImg = k => flySrc("wk_g_" + k + ".webp"), HPIC = ["riffle", "pool", "tail", "eddy", "cut", "weed", "pocket"], HAMB = [["pool", "cut", "tail"], ["riffle", "pocket"], ["run", "seam"], ["eddy", "seam"]];
  const hab = (id, k, o) => { const h = HABS.find(x => x.k === k); return make("read", id, [h.t], shuf(HABS.filter(x => x !== h && !same(HAMB, x.k, k))).map(x => [x.t]), {why: P(h.fish), img: habImg(k), go: ["list", "read", h.t], ...o(h)}); };
  const READ = {
    pic: () => { const k = one(HPIC); return hab(k, k, () => ({q: T("Welche Stelle im Fluss siehst du?", "Which spot in the river is this?"), pic: habImg(k), alt: T("Blick von oben auf den Fluss", "The river seen from above")})); },
    look: () => { const k = one(HABS).k; return hab("look:" + k, k, h => ({q: T("Welche Stelle ist beschrieben?", "Which spot is described?"), quote: veil(h.look, h.t)})); },
    fish: () => { const h = one(HABS); return make("read", "fish:" + h.k, [cut(h.fish, 90)], shuf(HABS.filter(x => x !== h && !same([["run", "seam"], ["riffle", "pocket"]], x.k, h.k))).map(x => [cut(x.fish, 90)]), {q: T(`Wo stehen hier die Fische: ${h.t}?`, `Where do the fish hold here: ${h.t}?`), pic: habImg(h.k), alt: h.t, name: h.t, why: P(h.how), img: habImg(h.k), go: ["list", "read", h.t]}); },
    water: () => { const good = Math.random() < .5, l = KICK_MAP, a = one(l.filter(x => x[9] === (good ? 0 : 2))), w = shuf(l.filter(x => good ? x[9] > 0 : x[9] === 0)), o = x => [x[3], "", flySrc("uw_t_" + x[0] + ".webp")];
      return make("read", "water:" + a[0], o(a), w.map(o), {q: good ? T("Welches Tier zeigt sauberes Wasser an?", "Which animal points to clean water?") : T("Welches Tier hält auch belastetes Wasser aus?", "Which animal also copes with polluted water?"), cutimg: 1, name: a[3], why: P(AMPEL[good ? 0 : 2][0] + ": " + AMPEL[good ? 0 : 2][2] + "."), img: flySrc("uw_t_" + a[0] + ".webp"), icut: 1, go: ["tab", "probe"]}); }
  };

  /* Technik: Stadium, Steigform, Begriffe */
  const RAMB = [[0, 4], [2, 5], [1, 3]], wordQ = (top, x, pool, extra) => { const sib = w => w[1] === x[1]; return make(top, "w:" + x[0], [x[0]], near(pool.filter(w => w !== x && !x[0].split(/[^\p{L}]+/u).some(t => t.length > 4 && w[0].includes(t))), sib).map(w => [w[0]]),
    {q: T("Welcher Begriff ist gemeint?", "Which term is meant?"), quote: veil(x[2], x[0]), why: "", wpic: x[3], img: picSrc(x[3]), icut: picCut(x[3]), go: ["list", "gloss", x[0]], ...extra}); };
  const TECHQ = {
    when: () => { const t = one(TECH); return make("tech", "when:" + t.k, [t.t], shuf(TECH.filter(x => x !== t)).map(x => [x.t]), {q: T("Welche Technik passt?", "Which technique fits?"), quote: veil(cut(t.when, 260), t.t), why: P(t.idea), img: flySrc("wk_tech.webp"), go: ["tab", "tech"]}); },
    rise: () => { const i = Math.random() * RISES.length | 0, r = RISES[i], c = Math.random() < .6 ? 1 : 2; return make("tech", "rise:" + i, [r[c]], shuf(RISES.filter((x, j) => j !== i && !same(RAMB, i, j))).map(x => [x[c]]), {q: c === 1 ? T("Du siehst das am Wasser. Was frisst der Fisch?", "You see this on the water. What is the fish eating?") : T("Du siehst das am Wasser. Was bietest du an?", "You see this on the water. What do you present?"), quote: esc(r[0]), name: T("Steigform", "Rise form"), why: P(r[c === 1 ? 2 : 1] + "."), img: flySrc("wk_g_bulge.webp"), go: ["tab", "tech"]}); },
    strip: () => { const D = window.FUEHREN && FUEHREN.strip; if (!D) return null; const x = one(D), o = {img: flySrc("wk_drift.webp"), go: ["list", "drift", x.t]}, TK = FUEHREN.stripTake;
      if (Math.random() < .5) return make("tech", "strip:" + x.k, [x.t], shuf(D.filter(y => y !== x && !same([["pause", "dead"], ["pause", "saw"], ["swing", "saw"]], x.k, y.k))).map(y => [y.t]), {q: T("Wie führst du den Streamer hier?", "How do you work the streamer here?"), quote: veil(cut(x.w, 260), x.t), why: P(x.d[2]), ...o});
      return make("tech", "take:" + x.k, [TK[x.k]], shuf(D.filter(y => y !== x && !same([["strip", "pause"], ["saw", "pause"]], x.k, y.k))).map(y => [TK[y.k]]), {q: T("Wann kommt der Biss?", "When does the take come?"), quote: `<b>${T("Streamer: ", "Streamer: ") + esc(x.t)}</b><br>${esc(x.s)}`, why: P(x.d[4]), ...o}); },
    /* Drift: Technik zuordnen, Fehler finden, richtig reagieren */
    drift: () => { const D = window.FUEHREN && FUEHREN.drift; if (!D) return null; const o = x => ({img: flySrc("wk_drift.webp"), go: ["list", "drift", x.t]}), r = Math.random(), by = k => D.find(x => x.k === k);
      if (r < .3) { const x = one(D); return make("tech", "drift:" + x.k, [x.t], shuf(D.filter(y => y !== x && y.g === x.g)).concat(shuf(D.filter(y => y.g !== x.g && y.g !== "euro" && !same([["mend", "ind"], ["feed", "roll"]], x.k, y.k)))).map(y => [y.t]), {q: T("Welche Technik passt?", "Which technique fits?"), quote: `<b>${esc(D.G.find(g => g.k === x.g).t)}</b><br>` + veil(cut(x.w, 240), x.t), why: P(x.s + "."), ...o(x)}); }
      if (r < .6) { const x = one(D), e = one(x.x); return make("tech", "slip:" + x.k, [e], shuf(x.ph).map(y => [y]), {q: T(`Was davon ist ein Fehler: ${x.t}?`, `Which of these is a mistake: ${x.t}?`), why: P(x.s + "."), ...o(x)}); }
      const L = [["mend", T("Vor dir fließt es schnell, bei der Fliege langsam. Wie mendest du?", "The water in front of you is fast, slow at the fly. How do you mend?"), T("Stromauf", "Upstream"), [T("Stromab", "Downstream"), T("Gar nicht", "Not at all"), T("Über die Fliege hinweg", "Over the top of the fly")], T("Die schnelle Strömung trägt die Schnur voraus. Ein Bogen stromauf gleicht das aus.", "The fast current carries the line ahead. A curve upstream makes up for it.")],
        ["mend", T("Vor dir fließt es langsam, bei der Fliege schnell. Wie mendest du?", "The water in front of you is slow, fast at the fly. How do you mend?"), T("Stromab", "Downstream"), [T("Stromauf", "Upstream"), T("Gar nicht", "Not at all"), T("Über die Fliege hinweg", "Over the top of the fly")], T("Das langsame Wasser hält die Schnur zurück und bremst die Fliege. Ein Bogen stromab gibt ihr Vorsprung.", "The slow water holds the line back and brakes the fly. A curve downstream gives it a head start.")],
        ["mend", T("Woran siehst du, dass die Schnur an der Trockenfliege zieht?", "How can you tell that the line is pulling on your dry fly?"), T("Sie überholt die Blasen neben ihr", "It overtakes the bubbles beside it"), [T("Sie treibt genau mit den Blasen", "It drifts exactly with the bubbles"), T("Die Schnur liegt in lockeren Kurven", "The line lies in loose curves"), T("Sie dreht sich leicht", "It turns slightly")], T("Zieht die Schnur, läuft die Fliege den Blasen davon. Zieht sie ein V, nimmt fast kein Fisch.", "If the line pulls the fly faster than the current, it runs ahead of the bubbles. Once it leaves a V, hardly any fish will take it.")],
        ["ind", T("Der Indikator treibt etwas langsamer als die Blasen. Was heißt das?", "The indicator drifts slightly slower than the bubbles. What does that mean?"), T("Die Nymphe läuft gut am Grund", "The nymph is running well near the bottom"), [T("Du musst sofort menden", "You have to mend at once"), T("Die Nymphe hängt fest", "The nymph is snagged"), T("Die Schnur zieht am Indikator", "The line is pulling the indicator")], T("Unten fließt es langsamer als oben. Die Nymphe bremst den Indikator ein wenig.", "The water is slower near the bottom than on top. The nymph holds the indicator back a little.")],
        ["roll", T("Der Indikator treibt an dir vorbei, die Schnur wird gleich straff. Was tust du?", "The indicator drifts past you and the line is about to come tight. What do you do?"), T("Mit kleinen Rollwürfen Schnur geben", "Feed line with small roll casts"), [T("Schnur einholen", "Strip in line"), T("Die Rute hoch halten und warten", "Hold the rod high and wait"), T("Sofort neu werfen", "Cast again at once")], by("roll").s + "."],
        ["turn", T("Die Rutenspitze stoppt, der Sighter klappt um und zeigt stromab. Und jetzt?", "The rod tip stops, the sighter flips and points downstream. What now?"), T("Der Drift folgen und die Rute senken", "Follow the drift and lower the rod"), [T("Schnell stromab ziehen", "Pull quickly downstream"), T("Sofort anschlagen", "Strike at once"), T("Schnur einholen", "Strip in line")], by("turn").d[2]],
        ["turn", T("Warum läuft die Nymphe langsamer, wenn der Sighter umgekehrt ist?", "Why does the nymph run slower once the sighter is flipped?"), T("Die Rutenspitze zieht nicht mehr voraus", "The rod tip no longer pulls ahead"), [T("Die Nymphe wird schwerer", "The nymph gets heavier"), T("Das Vorfach wird länger", "The leader gets longer"), T("Der Sighter schwimmt auf dem Wasser", "The sighter floats on the water")], T("Nur noch die Strömung hält das Vorfach straff.", "Only the current keeps the leader tight.")],
        ["feed", T("Die Fliege treibt stromab, der Fisch nimmt. Wie schlägst du an?", "The fly drifts downstream and the fish takes. How do you strike?"), T("Warten, dann tief zur Seite", "Wait, then low to the side"), [T("Sofort steil nach oben", "Straight up at once"), T("Mit der Schnurhand reißen", "Yank with the line hand"), T("Gar nicht, er hakt sich selbst", "Not at all, it hooks itself")], by("feed").d[4]]], w = one(L), x = by(w[0]);
      return make("tech", "react:" + L.indexOf(w), [w[2]], w[3].map(y => [y]), {q: w[1], why: P(w[4]), name: x.t, ...o(x)}); },
    /* Anhieb erkennen, Fehler finden, Rutenwinkel im Drill */
    drill: () => { const D = window.FUEHREN && FUEHREN.drill; if (!D) return null; const o = x => ({img: flySrc("wk_drill.webp"), go: ["list", "drill", x.h]}), r = Math.random();
      if (r < .35) { const l = D.filter(x => x.g), x = one(l), a = y => [cut(y.d[1][1], 110)]; return make("tech", "set:" + x.k, a(x), l.filter(y => y !== x).map(a).concat([[cut(l.find(y => y.k === "streamer").d[4][1], 110)]].slice(x.k === "streamer" ? 1 : 0)), {q: T(`Wie schlägst du hier an: ${x.t}?`, `How do you set the hook here: ${x.t}?`), why: P(x.d[2][1]), ...o(x)}); }
      if (r < .7) { const x = one(D.filter(y => !y.g)), e = one(x.x); return make("tech", "err:" + x.k, [e], shuf(x.ph).map(y => [y]), {q: T(`Was davon ist ein Fehler: ${x.t}?`, `Which of these is a mistake: ${x.t}?`), why: P(x.s + "."), ...o(x)}); }
      const x = D.find(y => y.k === "fight"), A = x.d.slice(0, 4), a = one(A); return make("tech", "ang:" + a[0], [cut(a[1], 110)], shuf(A.filter(y => y !== a)).map(y => [cut(y[1], 110)]), {q: T(`Rutenwinkel im Drill: Was gilt für „${a[0]}“?`, `Rod angle in the fight: what is true for “${a[0]}”?`), why: "", ...o(x)}); },
    /* Lage im Wasser: am Bild erkennen oder dem Muster zuordnen; dazu der Blick des Fisches */
    water: () => { const L = [["stand", "caddis", T("Sie steht auf den Hechelspitzen", "It stands on its hackle tips"), T("Die Hechel ist um den Körper gewickelt und trägt ihn über dem Wasser.", "The hackle is wound around the body and holds it above the water.")], ["film", "adams", T("Ihr Körper liegt flach im Film", "Its body lies flat in the film"), T("Die Hechel liegt waagrecht um den Pfosten, deshalb sitzt der Körper tief.", "The hackle lies flat around the post, so the body sits low.")], ["hang", "klinkhammer", T("Ihr Hinterleib hängt unter dem Film", "Its abdomen hangs below the film"), T("Pfosten und Hechel tragen sie, der gebogene Haken zieht den Hinterleib nach unten.", "Post and hackle hold it up, the curved hook pulls the abdomen down.")], ["jig", "frenchie", T("Sie schwimmt mit der Hakenspitze nach oben", "It rides with the hook point up"), T("Jighaken und schwere Perle drehen die Fliege um. So hängt sie am Grund seltener.", "Jig hook and heavy bead turn the fly over. That way it snags on the bottom less often.")]], x = one(L), f = FL(x[1]), o = {why: P(x[3]), wpic: "wk_w_" + x[0] + ".webp", img: flySrc("wk_w_" + x[0] + ".webp"), attr: `data-bopen="${x[1]}" data-to="water" data-cam="side"`};
      if (Math.random() < .35) { const W = [[T("Den gespiegelten Grund", "The bottom, reflected"), T("Was siehst du als Fisch an der Oberfläche außerhalb des Fensters?", "As a fish, what do you see at the surface outside the window?"), [T("Den Himmel, nur dunkler", "The sky, only darker"), T("Die Bäume am Ufer", "The trees on the bank"), T("Gar nichts, dort ist es schwarz", "Nothing at all, it is black there")], T("Außerhalb des Fensters wirkt die Oberfläche von unten wie ein Spiegel.", "Outside the window the surface acts like a mirror from below."), "wk_g_spiegel"], [T("Was durch den Film ins Wasser ragt", "Whatever pokes through the film into the water"), T("Eine Trockenfliege treibt im Spiegel. Was erkennt der Fisch zuerst?", "A dry fly drifts in the mirror. What does the fish make out first?"), [T("Die Farbe des Flügels", "The color of the wing"), T("Den Rücken der Fliege", "The back of the fly"), T("Das Vorfach auf dem Wasser", "The leader on the water")], T("Hechelspitzen und Körper durchstoßen den Spiegel. Den Flügel sieht er erst am Rand des Fensters.", "Hackle tips and body break through the mirror. It only sees the wing at the edge of the window."), "wk_g_sicht"], [T("Es wird größer", "It gets larger"), T("Der Fisch steht tiefer. Was passiert mit seinem Fenster nach draußen?", "The fish holds deeper. What happens to its window to the outside?"), [T("Es wird kleiner", "It gets smaller"), T("Es bleibt gleich groß", "It stays the same size"), T("Es verschwindet", "It disappears")], T("Der Blickwinkel bleibt bei rund 97 Grad, also wächst der Kreis mit der Tiefe.", "The viewing angle stays at about 97 degrees, so the circle grows with depth."), "wk_g_fenster"]], w = one(W);
        return make("tech", "window:" + W.indexOf(w), [w[0]], w[2].map(y => [y]), {...o, q: w[1], why: P(w[3]), wpic: w[4] + ".webp", img: flySrc(w[4] + ".webp"), attr: 'data-bopen="adams" data-to="water" data-cam="fish"'}); }
      if (Math.random() < .5) return make("tech", "sit:" + x[0], [x[2]], L.filter(y => y !== x).map(y => [y[2]]), {...o, q: T("Wie sitzt diese Fliege im Wasser?", "How does this fly sit in the water?"), name: fName(f), pic: flySrc(x[1] + "_s.webp"), ar: "448/240", alt: fName(f)});
      return make("tech", "which:" + x[0], [fName(f), "", flyImg(x[1])], L.filter(y => y !== x).map(y => [fName(FL(y[1])), "", flyImg(y[1])]), {...o, q: T("Welche Fliege sitzt so im Wasser?", "Which fly sits in the water like this?"), quote: esc(x[2]) + "."}); },
    word: () => { const l = WORDS.filter(w => w[1] === "Technik"); return wordQ("tech", one(l), hard() ? l : WORDS); }
  };

  /* Würfe: die echte Animation, die Tabellen der Wurfseiten und das Werf-Lexikon */
  const CD = {overhead: () => OVERHEAD_DATA, spey: () => SPEY_DATA, eurocast: () => EURO_DATA}, CAMB = [["pick", "false", "haul", "slack", "inv"], ["side", "oval", "curve", "inv", "haul"], ["reach", "wiggle", "slack", "para", "curve"], ["tuck", "slack", "pick"], ["steeple", "pick", "para"], ["switch", "single", "roll"], ["snap", "circle"], ["poke", "double"], ["basis", "wind", "timing", "tuck"]];
  const CANIM = {overhead: ["side", "reach", "wiggle", "tuck", "steeple", "curve", "false"], spey: ["roll", "switch", "double", "snake", "snap", "circle", "poke"]};
  /* Tabelle einer Wurfseite lesen: erste Tabelle mit dieser Überschrift */
  const table = (tab, head) => { const t = [...document.querySelectorAll(`#tab-${tab} table`)].find(x => x.querySelector("th") && x.querySelector("th").textContent.trim() === head); if (!t) return []; const cell = c => { const k = c.cloneNode(true); k.querySelectorAll(".spy-badge").forEach(b => b.remove()); return k.textContent.trim(); }; return [...t.querySelectorAll("tbody tr")].map(r => [...r.cells].map(cell)); };
  const castId = (tab, name) => Object.keys(CD[tab]().casts).find(k => CD[tab]().casts[k].name === name), castImg = tab => flySrc("wk_" + tab + ".webp");
  const CASTQ = {
    anim: () => { const tab = Math.random() < .55 ? "overhead" : "spey", C = CD[tab]().casts, id = one(CANIM[tab]), ids = hard() ? CD[tab]().player : ["pick", "roll"].concat(CANIM[tab]), others = shuf(ids.filter(x => x !== id && C[x] && !same(CAMB, x, id))).map(x => [C[x].name]);
      return make("cast", id, [C[id].name], others, {q: T("Welcher Wurf ist das?", "Which cast is this?"), cast: [tab, id], why: P((tab === "spey" ? T("Besonderheit: ", "What’s special: ") : T("Wozu: ", "Used for: ")) + ((table(tab, T("Wurf", "Cast")).find(r => r[0] === C[id].name) || [])[tab === "spey" ? 6 : 1] || "") + "."), img: castImg(tab), go: ["cast", tab, id]}); },
    use: () => { const tab = one(["overhead", "spey", "eurocast"]), c = tab === "spey" ? 6 : 1, rows = table(tab, T("Wurf", "Cast")).map(r => [castId(tab, r[0]), ...r]).filter(r => r[0]); if (rows.length < 4) return null; const r = one(rows);
      return make("cast", "use:" + tab + ":" + r[0], [r[1]], shuf(rows.filter(x => x !== r && !same(CAMB, x[0], r[0]))).map(x => [x[1]]), {q: tab === "eurocast" ? T("Euronymphen: Welcher Wurf passt?", "Euro nymphing: which cast fits?") : tab === "spey" ? T("Welcher Spey-Wurf ist gemeint?", "Which spey cast is meant?") : T("Welcher Wurf passt?", "Which cast fits?"), quote: veil(r[1 + c], r[1]), why: tab === "spey" ? "" : P((tab === "eurocast" ? T("So kommen die Nymphen an: ", "How the nymphs land: ") : T("Die Schnur landet: ", "The line lands: ")) + r[4] + "."), img: castImg(tab), go: ["cast", tab, r[0]]}); },
    wind: () => { const up = Math.random() < .5, rows = table("spey", T("Wurf", "Cast")), W = [T("stromauf", "upstream"), T("stromab", "downstream")], r = one(rows.filter(x => x[1] === W[up ? 0 : 1])); if (!r) return null; const none = rows.filter(x => x[1] === rows[0][1] );
      return make("cast", "wind:" + castId("spey", r[0]), [r[0]], shuf(rows.filter(x => x[1] === W[up ? 1 : 0])).concat(shuf(none)).map(x => [x[0]]), {q: up ? T("Der Wind weht stromauf. Welcher Spey-Wurf ist sicher?", "The wind blows upstream. Which spey cast is safe?") : T("Der Wind weht stromab. Welcher Spey-Wurf ist sicher?", "The wind blows downstream. Which spey cast is safe?"), why: P(T("Der Anker gehört auf die Seite, zu der der Wind weht. Anker hier: ", "The anchor goes on the downwind side. Anchor here: ") + r[3] + "."), img: castImg("spey"), go: ["cast", "spey", castId("spey", r[0])]}); },
    fault: () => { const eu = Math.random() < .55, rows = table(eu ? "eurocast" : "spey", T("Du siehst", "You see")); if (rows.length < 4) return null; const i = Math.random() * rows.length | 0, r = rows[i], c = eu ? 2 : 1;
      return make("cast", "fault:" + eu + i, [r[c]], shuf(rows.filter(x => x !== r)).map(x => [x[c]]), {q: eu ? T("Euronymphen: Was hilft dagegen?", "Euro nymphing: what fixes this?") : T("Spey: Wie heißt dieser Fehler?", "Spey: what is this fault called?"), quote: veil(r[0], r[c === 1 ? 1 : 0] === r[0] ? "" : r[1]), name: eu ? r[0] : r[1], why: P((eu ? T("Ursache: ", "Cause: ") + r[1] : T("Abhilfe: ", "Fix: ") + r[2]) + "."), img: castImg(eu ? "eurocast" : "spey"), go: ["tab", eu ? "eurocast" : "spey"]}); },
    lex: () => { const l = ["load", "accel", "path", "pause", "size", "track", "drift", "pickup", "rollup", "shoot", "aim", "tail", "wide"], all = (window.SX_LISTS || []).find(x => x.tab === "castlex"); if (!all) return null; const E = all.items().map((e, i) => ({t: e.t, x: e.text.slice(e.t.length).trim(), k: CASTLEX_DATA.player[i]})).filter(e => l.includes(e.k)), e = one(E);
      return make("cast", "lex:" + e.k, [e.t], shuf(E.filter(x => x !== e && !same([["path", "size", "tail", "wide", "track", "aim"], ["load", "accel", "pause"], ["pickup", "rollup"]], x.k, e.k))).map(x => [x.t]), {q: T("Wovon ist die Rede?", "What is this about?"), quote: veil(cut(e.x, 170), e.t), why: "", img: castImg("castlex"), go: ["list", "castlex", e.t]}); }
  };

  /* Fliegenmuster: nicht zwei gegeneinander, die denselben Namensteil haben (Adams und Parachute Adams) */
  const toks = s => s.toLowerCase().split(/[^\p{L}]+/u).filter(x => x.length > 3 || x === "cdc"), alike = (a, b) => toks(fName(a)).some(t => toks(fName(b)).includes(t));
  const flyT = f => flyRow(f.id)[1], away = (f, g) => { const a = flyGroups(f.id).map(x => orderOf[x]), b = flyGroups(g.id).map(x => orderOf[x]); return a.length && b.length && !a.some(x => b.includes(x)); };
  const known = () => { const s = new Set(typeof RECIPES !== "undefined" ? FB.FLIES.filter(f => flyRow(f.id)[6]).map(f => f.id) : []); ["adams", "wulff", "muddler", "woolly", "klinkhammer", "humpy", "zonker", "clouser", "mickeyfinn", "goddard", "comparadun", "coachman"].forEach(x => FL(x) && s.add(x)); return FB.FLIES.filter(f => s.has(f.id)); };
  const flyO = f => ({img: flyImg(f.id), name: fName(f), attr: `data-sheet="${f.id}"`}), says = f => P(T("Imitiert: ", "Imitates: ") + flyRow(f.id)[2] + ".");
  /* Vorbilder, die nur den Namen der Fliege wiederholen, sind keine Frage */
  const honest = f => !toks(fName(f)).some(t => flyRow(f.id)[2].toLowerCase().includes(t));
  const FLYQ = {
    pic: () => { const f = one(hard() ? FB.FLIES : known()), w = near(FB.FLIES.filter(x => x !== f && !alike(x, f)), x => flyT(x) === flyT(f)); return make("fly", f.id, [fName(f)], w.map(x => [fName(x)]), {...flyO(f), q: T("Wie heißt diese Fliege?", "What is this fly called?"), pic: flyImg(f.id), ar: "448/240", alt: T("Bild der gesuchten Fliege", "Picture of the fly in question"), why: says(f)}); },
    imit: () => { const f = one((hard() ? FB.FLIES : known()).filter(x => flyGroups(x.id).length && honest(x))), w = shuf(FB.FLIES.filter(x => away(x, f) && honest(x))); return make("fly", "imit:" + f.id, [flyRow(f.id)[2]], w.map(x => [flyRow(x.id)[2]]), {...flyO(f), q: T(`Was imitiert diese Fliege: ${fName(f)}?`, `What does this fly imitate: ${fName(f)}?`), pic: flyImg(f.id), ar: "448/240", alt: fName(f), why: P(T("Einsatz: ", "Use: ") + flyRow(f.id)[4] + ".")}); },
    find: () => { const g = one(ALL.filter(x => window.fliesFor && fliesFor(x).length && !MIX[x.order])), f = fliesFor(g)[0], o = x => [fName(x), "", flyImg(x.id)]; return make("fly", "find:" + g.id, o(f), shuf(FB.FLIES.filter(x => { const l = flyGroups(x.id); return l.length && !l.some(id => orderOf[id] === g.order); })).map(o), {...flyO(f), q: T("Welche Fliege imitiert dieses Tier?", "Which fly imitates this animal?"), sub: g.de, pic: photo(g.img), alt: g.de, hide: 1, why: says(f)}); }
  };

  /* Fliegenbinden: Material, Techniken, Werkzeug. Auf Fotos sind manche Haare und Glitzerfasern kaum zu unterscheiden, die stehen nie gegeneinander */
  const MAMB = [["cape", "saddle", "henhackle", "partridge", "woodduck", "turkey", "golden", "quill"], ["deerbody", "comparadun", "elkcaddis", "moose", "reindeer", "calfbody", "calftail", "buckhair", "squirrel"], ["arcticfox", "zonker", "hare", "muskrat", "beaver", "dubbing", "flashdub", "seal", "marabou"], ["antron", "polypost", "craftfur2", "wool", "floss", "buckhair", "arcticfox", "calftail"], ["flashfibre", "tinsel", "wire", "overlay", "flashdub"], ["herl", "ostrich", "ptn", "quillstrip", "biots"], ["cdc", "marabou"], ["epoxy", "superglue"], ["sighter", "polypost", "craftfur2", "foam"], ["beads", "conehead", "ballchain"]];
  const TC = k => flySrc("bt_" + k + ".webp"), TW = k => flySrc("bw_" + k + ".webp"), tyPic = k => photo("ty_" + k + ".jpg"), tyCap = k => { const x = TYING.photos[k]; return !x ? "" : `${T("Foto", "Photo")}: ${x.fm ? "Fulling Mill" : `${esc(x.a)}, ${esc(x.l)}`}`; };
  const TIEQ = {
    pic: () => { const M = TYING.mats, m = one(M.filter(x => x.pic && TYING.photos[x.pic])), n = L(m.n); return make("tie", "mat:" + n, [n], near(M.filter(x => x !== m && x.pic && !same(MAMB, x.pic, m.pic)), x => x.cat === m.cat).map(x => [L(x.n)]), {q: T("Welches Material ist das?", "Which material is this?"), pic: tyPic(m.pic), alt: T("Foto des gesuchten Materials", "Photo of the material in question"), cap: tyCap(m.pic), why: P(L(m.d)), img: tyPic(m.pic), go: ["list", "tying", n]}); },
    text: () => { const M = TYING.mats, m = one(M), n = L(m.n), qt = veil(cut(L(m.d)), n); return make("tie", "mat:" + n, [n], near(M.filter(x => x !== m), x => x.cat === m.cat).map(x => [L(x.n)]), {q: T("Welches Material ist beschrieben?", "Which material is described?"), quote: qt, why: "", img: m.pic && TYING.photos[m.pic] ? tyPic(m.pic) : TC("start"), go: ["list", "tying", n]}); },
    tech: () => { const l = TYING.tech.filter(x => x.k !== "start" && x.k !== "broken"), t = one(l), n = L(t.n), A2 = [["collar", "palmer", "soft", "para"], ["stack", "spin", "pinch"], ["dub", "loop"], ["whip", "hitch"], ["tiein", "pinch"]]; return make("tie", "tech:" + t.k, [n], shuf(l.filter(x => x !== t && (hard() || !same(A2, x.k, t.k)))).map(x => [L(x.n)]), {q: T("Welche Bindetechnik ist das?", "Which tying technique is this?"), pic: TC(t.k), ar: "3/2", alt: T("Bild der gesuchten Technik", "Picture of the technique in question"), why: P(L(t.tip || t.d || t.steps[0])), img: TC(t.k), go: ["list", "tying", n]}); },
    tool: () => { const l = TYING.tools.filter(x => x.art !== "helpers"), t = one(l), n = L(t.n), txt = Math.random() < .5; return make("tie", "tool:" + t.art, [n], shuf(l.filter(x => x !== t)).map(x => [L(x.n)]), {q: txt ? T("Welches Werkzeug ist beschrieben?", "Which tool is described?") : T("Welches Werkzeug ist das?", "Which tool is this?"), ...(txt ? {quote: veil(cut(L(t.d)), n)} : {pic: TW(t.art), ar: "3/2", alt: T("Bild des gesuchten Werkzeugs", "Picture of the tool in question")}), why: txt ? "" : P(L(t.d)), img: TW(t.art), go: ["find", "tying", n]}); }
  };

  /* Knoten: im Bild gegen alle, im Text nur gegen Knoten für einen anderen Zweck */
  const kn = k => T(k.name.de, k.name.en), knImg = k => "knoten/" + k.id + ".webp", KBOX = k => k.cat === "line" ? "join" : k.id === "dropper" ? "join" : k.cat;
  const KNOTQ = {
    pic: () => { const k = one(KNOTS); return make("knot", k.id, [kn(k)], near(KNOTS.filter(x => x !== k), x => KBOX(x) === KBOX(k)).map(x => [kn(x)]), {q: T("Welcher Knoten ist das?", "Which knot is this?"), pic: knImg(k), ar: "960/340", alt: T("Bild des gesuchten Knotens", "Picture of the knot in question"), why: P(T(k.use.de, k.use.en)), img: knImg(k), go: ["knot", k.id]}); },
    use: () => { const k = one(KNOTS.filter(x => x.id !== "dropper")); return make("knot", "use:" + k.id, [kn(k)], shuf(KNOTS.filter(x => KBOX(x) !== KBOX(k) && !(k.id === "nonslip" && x.id === "uni"))).map(x => [kn(x)]), {q: T("Welchen Knoten nimmst du dafür?", "Which knot do you use for this?"), quote: veil(cut(T(k.use.de, k.use.en), 240), kn(k)), why: "", img: knImg(k), go: ["knot", k.id]}); }
  };

  /* Ausrüstung: Teile, Schnurprofile */
  const gearL = () => (window.SX_LISTS || []).find(x => x.tab === "gear").items(), gImg = i => flySrc("ag_" + i.k + ".webp"), LINES = ["linefloat", "lineinter", "linetip", "linesink", "leader", "tippet", "euroleader", "euroline", "poly", "skagit", "scandi", "tips", "running"];
  const GAMB = [["linetip", "tips", "linesink"], ["floatant", "sighterwax", "papertowel"], ["leader", "euroleader", "tippet"], ["skagit", "scandi", "running"], ["pack", "jacket"]];
  const TAPE = {WF: "RIO Premier Gold", DT: "RIO Premier Technical Trout DT", L: "Air Cel Level", TT: "Triangle Taper Classic"}, tpArt = k => { const l = LINE_DATA.lines.find(x => x.n === TAPE[k]); return l ? TAPER.draw(l, TAPER.of(l)[0], {plain: 1}) : ""; };
  const gearQ = (i, id, all, o) => make("gear", id, [i.t], near(all.filter(x => x !== i && !same(GAMB, x.k, i.k)), x => x.c === i.c).map(x => [x.t]), {img: gImg(i), icut: 1, go: ["list", "gear", i.t], ...o});
  const GEARQ = {
    pic: () => { const l = gearL().filter(x => !LINES.includes(x.k) && !["layers", "sun", "linecare"].includes(x.k)), i = one(l); return gearQ(i, i.k, l, {q: T("Was ist das?", "What is this?"), pic: gImg(i), cut: 1, alt: T("Bild des gesuchten Teils", "Picture of the item in question"), why: P(i.text)}); },
    text: () => { const l = gearL(), i = one(l.filter(x => !["licence", "firstaid", "whistle"].includes(x.k))); return gearQ(i, i.k, l, {q: T("Welches Teil ist beschrieben?", "Which item is described?"), quote: veil(cut(i.text), i.t), why: ""}); },
    taper: () => { const k = one(Object.keys(TAPE)), svg = tpArt(k), txt = Math.random() < .4, I = TAPER.INFO, n = x => I[x].n.replace(/:.*/, ""); if (!svg) return null; const o = x => [n(x), "", ""];
      return make("gear", "taper:" + k, o(k), shuf(Object.keys(TAPE).filter(x => x !== k)).map(o), {q: T("Welches Schnurprofil ist das?", "Which line profile is this?"), sub: txt ? "" : T("links die Rute, rechts die Fliege; Dicke überhöht", "rod on the left, fly on the right; thickness exaggerated"), ...(txt ? {quote: veil(I[k].d, n(k) + " " + I[k].n)} : {svg}), why: P(T("Gut für: ", "Good for: ") + I[k].g + "."), svgAfter: txt ? svg : "", img: flySrc("ag_linefloat.webp"), icut: 1, go: ["rod", "line"]}); }
  };
  const GLOSS = {word: () => wordQ("gloss", one(WORDS), WORDS)};

  /* Thema → Fragearten mit Gewicht */
  const GEN = {
    ins: [[7, INS.photo], [2, INS.stage], [2, INS.four], [2, INS.trait], [2, INS.animal], [2, INS.hatch], [1, INS.hfact], [1, INS.month], [1, INS.place]], fish: [[4, FISH.photo], [2, FISH.look], [2, FISH.fly], [1, FISH.spawn]], read: [[3, READ.pic], [3, READ.look], [2, READ.fish], [2, READ.water]],
    tech: [[2, TECHQ.when], [2, TECHQ.strip], [3, TECHQ.drift], [2, TECHQ.drill], [2, TECHQ.water], [2, TECHQ.rise], [3, TECHQ.word]], cast: [[4, CASTQ.anim], [3, CASTQ.use], [1, CASTQ.wind], [2, CASTQ.fault], [2, CASTQ.lex]], fly: [[4, FLYQ.pic], [2, FLYQ.imit], [2, FLYQ.find]],
    tie: [[3, TIEQ.pic], [2, TIEQ.text], [3, TIEQ.tech], [2, TIEQ.tool]], knot: [[3, KNOTQ.pic], [2, KNOTQ.use]], gear: [[3, GEARQ.pic], [3, GEARQ.text], [2, GEARQ.taper]], gloss: [[1, GLOSS.word]]
  };
  const base = id => id.split(":").pop();
  /* eine Frage zum Thema, die es in der Runde noch nicht gibt; erst ganz neue Einträge, wenn die ausgehen, dieselben mit anderer Frage */
  function build(top, used) {
    const g = GEN[top], sum = g.reduce((a, x) => a + x[0], 0);
    for (let n = 0; n < 80; n++) { let r = Math.random() * sum, k = 0; while ((r -= g[k][0]) > 0) k++; let q = null; try { q = g[k][1](used); } catch (e) { console.warn("Quiz", top, e); }
      if (q && !used.some(u => u.top === top && (u.id === q.id || (n < 40 && base(u.id) === base(q.id))))) return q; }
    return null;
  }

  /* ---------- Runde ---------- */
  function round(list) {
    if (!list) { list = []; (st.top === "mix" ? shuf(TOP.slice(1).map(x => x[0])) : Array(N).fill(st.top)).forEach(t => { const q = build(t, list); if (q) list.push(q); }); }
    st.list = list; st.i = 0; st.res = []; draw();
  }
  /* dieselbe Frage noch einmal, Antworten neu gemischt */
  const again = q => { const opts = shuf(q.opts); return {...q, opts, ok: opts.findIndex(x => x.ok), ans: null, fa: null, fly: q.fly && shuf(q.fly)}; };
  const pts = q => (q.ans === q.ok ? 1 : 0) + (q.fly && q.fa != null && q.fly[q.fa].id === q.fok ? 1 : 0), max = q => q.fly ? 2 : 1, total = f => st.res.reduce((s, r) => s + f(r), 0);
  const bar = () => `<div class="qz-bar" role="img" aria-label="${T(`Frage ${st.i + 1} von ${st.list.length}`, `Question ${st.i + 1} of ${st.list.length}`)}">${st.list.map((_, i) => { const r = st.res[i]; return `<i class="${r ? (pts(r) === max(r) ? "ok" : pts(r) ? "half" : "bad") : i === st.i ? "now" : ""}"></i>`; }).join("")}</div>`;
  const mark = (on, good) => on ? `<span class="qz-m" aria-hidden="true">${good ? "✓" : "✕"}</span>` : "";

  /* Würfe laufen im Spieler der Wurfseiten; je Seite ein Spieler, der von Frage zu Frage wandert */
  const players = {};
  function castStage(slot, [tab, id]) {
    const D = CD[tab](); let p = players[tab];
    if (!p) { const el = document.createElement("div"); el.className = "qz-cs"; slot.append(el); p = players[tab] = {el, W: CASTKIT.make(D).mount(el, "quiz")}; } else slot.append(p.el);
    p.el.querySelector(".cs-box").setAttribute("aria-label", T("Wurf-Animation", "Cast animation"));
    if (p.id !== id) { p.id = id; p.W.act("cast", {dataset: {i: D.player.indexOf(id)}}); p.W.sync(); p.el.querySelector(".cs-box").setAttribute("aria-label", T("Wurf-Animation", "Cast animation")); }
  }
  const more = q => q.attr || (q.go ? "data-more" : "");
  function jump(q) { const [k, a, b] = q.go, S = window.siteOpen; scrollTo(0, 0);
    if (k === "tab") showTab(a); else if (k === "fish") openFish(a); else if (k === "rod") { showTab("rod"); if (window.rodPart) rodPart(a); } else if (S && S[k]) S[k](a, b); }

  function draw(focus) {
    const q = st.list[st.i], done = q.ans != null, good = done && q.ans === q.ok, last = st.i === st.list.length - 1, over = done && (!q.fly || q.fa != null), right = q.opts[q.ok];
    const imgs = q.opts.some(x => x.img), long = !imgs && q.opts.some(x => x.t.length > 34);
    const fig = q.cast ? `<div class="qz-c3"></div>` : q.pic ? `<figure class="qz-p${q.cut ? " cut" : ""}"${q.ar ? ` style="aspect-ratio:${q.ar}"` : ""}><img src="${q.pic}" alt="${esc(done ? q.name : q.alt)}">${done && q.cap ? `<figcaption>${q.cap}</figcaption>` : ""}</figure>` : "";
    const quote = q.quote ? `<blockquote class="qz-q">${done ? q.quote.replace(/<i class="qz-x"[^>]*>\?<\/i>/g, `<i class="qz-x">?</i>`) : q.quote}</blockquote>` : "", svg = q.svg || (done && q.svgAfter) ? `<div class="qz-sv">${q.svg || q.svgAfter}</div>` : "";
    /* Der Wurf läuft beim Antworten weiter: Bühne beim Neuzeichnen aufheben */
    const keep = q.cast && $("#qzBox .qz-c3");
    $("#qzBox").innerHTML = `<div class="qz-top"><span class="qz-tp">${esc(topName(q.top))}</span>${bar()}<b>${st.i + 1}/${st.list.length}</b></div>
    <div class="qz-g${fig ? "" : " txt"}">${fig}<div class="qz-t"><h3 id="qzQ">${esc(q.q)}${q.sub ? `<small>${esc(q.sub)}</small>` : ""}</h3>${quote}${svg}
      <div class="${imgs ? "qz-f two" : "qz-o"}${q.cutimg ? " cut" : ""}${long ? " long" : ""}${done ? " done" : ""}" role="group" aria-labelledby="qzQ">${q.opts.map((x, i) => { const ok = i === q.ok, name = !q.hide || done; return `<button type="button" class="qz-b${done ? (ok ? " ok" : i === q.ans ? " bad" : " dim") : ""}" data-a="${i}"${name ? "" : ` aria-label="${esc(x.t)}"`}${done ? " disabled" : ""}>${x.img ? `<img src="${x.img}" alt="">` : ""}${name ? `<span>${esc(x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ""}</span>` : ""}${mark(done && (ok || i === q.ans), ok)}</button>`; }).join("")}</div>
      ${done ? `<div class="qz-w ${good ? "ok" : "bad"}" aria-live="polite"><b>${good ? T("Richtig", "Correct") : T("Nein, richtig ist", "No, the answer is")}: ${esc(right.t)}${q.add ? ` <span>(${esc(q.add)})</span>` : ""}</b>${q.wpic ? `<img class="qz-wi${picCut(q.wpic) ? " cut" : ""}" src="${picSrc(q.wpic)}" alt="">` : ""}${q.why || ""}${more(q) ? `<button type="button" class="linkbtn" ${more(q)}>${T("Mehr dazu", "More about this")}</button>` : ""}</div>` : ""}
      ${done && q.fly ? `<h4 id="qzF">${T("Welche Fliege passt dazu?", "Which fly matches it?")}</h4><div class="qz-f${q.fa != null ? " done" : ""}" role="group" aria-labelledby="qzF">${q.fly.map((f, i) => { const ok = f.id === q.fok, open = q.fa != null, name = fName(f); return `<button type="button" class="qz-b${open ? (ok ? " ok" : i === q.fa ? " bad" : " dim") : ""}" data-f="${i}" aria-label="${esc(name)}"${open ? " disabled" : ""}><img src="${flyImg(f.id)}" alt="" width="448" height="240">${open ? `<span>${esc(name)}</span>` : ""}${mark(open && (ok || i === q.fa), ok)}</button>`; }).join("")}</div>` : ""}
      ${over ? `<button type="button" class="btn pri qz-n">${last ? T("Zum Ergebnis", "See the result") : T("Nächste Frage", "Next question")}</button>` : ""}
    </div></div>`;
    if (q.cast) { const s = $("#qzBox .qz-c3"); if (keep) s.replaceWith(keep); else castStage(s, q.cast); }
    if (focus) { const n = box.querySelector(focus); if (n) { n.focus({preventScroll: true}); const r = n.getBoundingClientRect(), low = innerHeight - (innerWidth < 760 ? 92 : 20); if (r.bottom > low) scrollBy({top: r.bottom - low, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth"}); } }
  }
  function end() {
    const p = total(pts), m = total(max), miss = st.res.filter(r => pts(r) < max(r)), share = p / m;
    $("#qzBox").innerHTML = `<div class="qz-e"><b class="qz-s">${p}<small> ${T("von", "of")} ${m}</small></b><p>${share === 1 ? T("Alles richtig.", "All correct.") : share >= .7 ? T("Das meiste sitzt. Die markierten Karten lohnen einen zweiten Blick.", "Most of it sticks. The marked cards deserve a second look.") : T("Tippe die markierten Karten an, lies kurz nach und versuch es noch einmal.", "Tap the marked cards, read up on them, then try again.")}</p>
      <div class="nb-act"><button type="button" class="btn pri" data-q="new">${T("Neue Runde", "New round")}</button>${miss.length ? `<button type="button" class="btn" data-q="miss">${T(`Fehler wiederholen (${miss.length})`, `Repeat mistakes (${miss.length})`)}</button>` : ""}</div></div>
      <div class="ig qz-r">${st.res.map((r, i) => `<div class="qz-c ${pts(r) === max(r) ? "ok" : "bad"}"><button type="button" class="ic" ${r.attr || `data-more="${i}"`}><img loading="lazy" decoding="async"${r.icut ? ` class="cut"` : ""} src="${r.img}" alt=""><b>${esc(r.name)}</b><small>${esc(topName(r.top))}${max(r) > 1 ? ` · ${pts(r)}/${max(r)}` : ""}</small></button></div>`).join("")}</div>`;
    box.querySelector(".qz-e .btn").focus({preventScroll: true}); scrollTo({top: 0});
  }

  box.innerHTML = `<div class="page-head"><h2>Quiz</h2><p>${T("Zehn Fragen quer durchs Wiki oder zu einem Thema: Insekten, Fische, Gewässer, Würfe, Fliegen, Knoten und mehr.", "Ten questions across the whole wiki or on one topic: insects, fish, water, casts, flies, knots and more.")}</p></div>
    <div class="qz-l"><select class="dd" id="qzTop" aria-label="${T("Thema", "Topic")}">${TOP.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select>
      <div class="seg" role="group" aria-label="${T("Schwierigkeit", "Difficulty")}"><button type="button" data-l="easy" class="on" aria-pressed="true">${T("Leicht", "Easy")}</button><button type="button" data-l="hard" aria-pressed="false">${T("Schwer", "Hard")}</button></div></div><div id="qzBox" class="qz"></div>`;
  $("#qzTop").addEventListener("change", e => { st.top = e.target.value; round(); });
  box.addEventListener("click", e => {
    const t = s => e.target.closest(s), q = st.list[st.i]; let b;
    if ((b = t("[data-l]"))) { st.level = b.dataset.l; box.querySelectorAll("[data-l]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); return round(); }
    if ((b = t("[data-a]")) && q.ans == null) { q.ans = +b.dataset.a; if (!q.fly) st.res[st.i] = q; return draw(q.fly ? ".qz-f:not(.two) button" : ".qz-n"); }
    if ((b = t("[data-f]")) && q.fa == null) { q.fa = +b.dataset.f; st.res[st.i] = q; return draw(".qz-n"); }
    if (t(".qz-n")) { if (++st.i < st.list.length) { draw(); scrollTo({top: 0}); } else end(); return; }
    if ((b = t("[data-q]"))) return b.dataset.q === "new" ? round() : round(shuf(st.res.filter(r => pts(r) < max(r)).map(again)));
    if ((b = t("[data-open]"))) return openGroup(b.dataset.open);
    if ((b = t("[data-more]"))) jump(b.dataset.more ? st.res[+b.dataset.more] : q);
  });
  /* erst beginnen, wenn die Seite aufgeht: dann sind auch die Daten aller Seiten geladen */
  let begun = false; const begin = () => { if (!begun) { begun = true; round(); } };
  LAZY.draw("quiz", () => new IntersectionObserver((l, ob) => { if (l.some(x => x.isIntersecting)) { ob.disconnect(); begin(); } }).observe(box)); /* Fragen erst bauen, wenn alle Seiten geladen sind */
  /* Von anderen Seiten: Quiz zu einem Thema */
  window.openQuiz = top => { if (!GEN[top]) top = "mix"; showTab("quiz"); if (begun && st.top === top) return; begun = true; st.top = $("#qzTop").value = top; round(); };
})();
