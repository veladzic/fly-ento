/* Insekten-Quiz: Foto ansehen, Gruppe bestimmen, passende Fliege wählen. Alles kommt aus den vorhandenen Daten:
   Gruppen und Merkmale aus data.js, Artfotos aus subphotos.js, Fliegen aus dem Baukasten. Es wird nichts gespeichert. */
(function insectQuiz() {
  const box = $("#tab-quiz"); if (!box) return;
  const N = 10, MIX = {aqother: 1, crust: 1, landother: 1}; /* Sammelgruppen: hier zählt das Tier selbst, nicht der Name der Sammelgruppe */
  const st = {level: "easy", list: [], i: 0, q: null, res: []};
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = a => [...new Set(a)];
  const kind = g => MIX[g.order] ? g.de : g.orderDe, label = g => st.level === "easy" ? kind(g) : g.de;
  const orderOf = {}; ALL.forEach(g => { orderOf[g.id] = g.order; });
  const flyGroups = id => { const p = window.atlasRowFor && atlasRowFor(id); return (p && p[5]) || []; };
  /* alle Fotos einer Gruppe: Gruppenfoto und Artfotos */
  const pics = g => [{f: g.img, t: ""}].concat((g.sub || []).map(s => { const p = typeof SUBPHOTO !== "undefined" && SUBPHOTO[s[0]]; return p && {f: p.f, t: s[0], p}; }).filter(Boolean));

  /* zufällig, aber Tiere mit passender Fliege kommen öfter dran, damit die zweite Frage selten ausfällt */
  const mix = l => l.map(g => [Math.random() + (window.fliesFor && fliesFor(g).length ? .6 : 0), g]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  function round(groups) {
    if (!groups) { /* sieben Wassertiere, drei Landtiere, je Ordnung höchstens zwei */
      const take = (l, n) => { const c = {}, o = []; for (const g of mix(l)) { if ((c[g.order] = (c[g.order] || 0) + 1) > 2) continue; o.push(g); if (o.length === n) break; } return o; };
      groups = shuf(take(ALL.filter(g => g.branch !== "land"), 7).concat(take(ALL.filter(g => g.branch === "land"), N - 7)));
    }
    st.list = shuf(groups); st.i = 0; st.res = []; ask();
  }
  function ask() {
    const g = st.list[st.i], P = pics(g), near = ALL.filter(x => label(x) !== label(g)), rank = x => (st.level === "hard" && x.order === g.order ? -2 : 0) + (x.branch === g.branch ? -1 : 0);
    const wrong = uniq(shuf(near).sort((a, b) => rank(a) - rank(b)).map(x => x.id)).map(id => ALL.find(x => x.id === id)), seen = new Set([label(g)]), opts = [g];
    for (const x of wrong) { if (opts.length === 4) break; if (!seen.has(label(x))) { seen.add(label(x)); opts.push(x); } }
    const right = window.fliesFor ? fliesFor(g)[0] : null, other = right ? shuf(FB.FLIES.filter(f => { const l = flyGroups(f.id); return l.length && !l.includes(g.id) && !l.some(id => orderOf[id] === g.order); })).slice(0, 2) : [];
    st.q = {g, pic: P[Math.random() * P.length | 0], opts: shuf(opts), ans: null, fly: other.length === 2 ? shuf([right].concat(other)) : null, right: right && right.id, fa: null};
    draw();
  }
  const pts = r => (r.a ? 1 : 0) + (r.f ? 1 : 0), max = r => 1 + (r.f == null ? 0 : 1), total = f => st.res.reduce((s, r) => s + f(r), 0);
  const bar = () => `<div class="qz-bar" role="img" aria-label="${T(`Frage ${st.i + 1} von ${st.list.length}`, `Question ${st.i + 1} of ${st.list.length}`)}">${st.list.map((_, i) => { const r = st.res[i]; return `<i class="${r ? (pts(r) === max(r) ? "ok" : pts(r) ? "half" : "bad") : i === st.i ? "now" : ""}"></i>`; }).join("")}</div>`;
  const mark = (on, good) => on ? `<span class="qz-m" aria-hidden="true">${good ? "✓" : "✕"}</span>` : "";

  function draw(focus) {
    const q = st.q, g = q.g, done = q.ans != null, good = done && label(q.opts[q.ans]) === label(g), o = findOrder(g.order), last = st.i === st.list.length - 1, over = done && (!q.fly || q.fa != null);
    const why = MIX[g.order] || st.level === "hard" ? `<p>${esc(g.info)}</p>` : `<ul>${o.id_features.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    $("#qzBox").innerHTML = `<div class="qz-top">${bar()}<b>${st.i + 1}/${st.list.length}</b></div>
    <div class="qz-g"><figure class="qz-p"><img src="${photo(q.pic.f)}" alt="${done ? esc(g.de) : T("Foto des gesuchten Tiers", "Photo of the animal in question")}">${done && (q.pic.t || q.pic.p) ? `<figcaption><i>${esc(q.pic.t)}</i>${q.pic.p && q.pic.p.b ? ` · ${T("Foto", "Photo")}: ${esc(q.pic.p.b)}${q.pic.p.l ? ", " + esc(q.pic.p.l) : ""}` : ""}</figcaption>` : ""}</figure>
    <div class="qz-t"><h3 id="qzQ">${T("Was ist das?", "What is this?")}</h3>
      <div class="qz-o${done ? " done" : ""}" role="group" aria-labelledby="qzQ">${q.opts.map((x, i) => { const ok = label(x) === label(g), cls = done ? (ok ? " ok" : i === q.ans ? " bad" : " dim") : ""; return `<button type="button" class="qz-b${cls}" data-a="${i}"${done ? " disabled" : ""}><span>${esc(label(x))}${st.level === "hard" ? `<small>${esc(x.lat)}</small>` : ""}</span>${mark(done && (ok || i === q.ans), ok)}</button>`; }).join("")}</div>
      ${done ? `<div class="qz-w ${good ? "ok" : "bad"}" aria-live="polite"><b>${good ? T("Richtig", "Correct") : T("Nein, richtig ist", "No, the answer is")}: ${esc(label(g))}${label(g) !== g.de ? ` <span>(${esc(g.de)})</span>` : ""}</b>${why}<button type="button" class="linkbtn" data-open="${g.id}">${T("Mehr zu diesem Tier", "More about this animal")}</button></div>` : ""}
      ${done && q.fly ? `<h4 id="qzF">${T("Welche Fliege passt dazu?", "Which fly matches it?")}</h4><div class="qz-f${q.fa != null ? " done" : ""}" role="group" aria-labelledby="qzF">${q.fly.map((f, i) => { const ok = f.id === q.right, open = q.fa != null, name = f.n || f.name; return `<button type="button" class="qz-b${open ? (ok ? " ok" : i === q.fa ? " bad" : " dim") : ""}" data-f="${i}" aria-label="${esc(name)}"${open ? " disabled" : ""}><img src="${flySrc(f.id + "_s.webp")}" alt="" width="448" height="240">${open ? `<span>${esc(name)}</span>` : ""}${mark(open && (ok || i === q.fa), ok)}</button>`; }).join("")}</div>` : ""}
      ${over ? `<button type="button" class="btn pri qz-n">${last ? T("Zum Ergebnis", "See the result") : T("Nächste Frage", "Next question")}</button>` : ""}
    </div></div>`;
    if (focus) { const n = box.querySelector(focus); if (n) { n.focus({preventScroll: true}); const r = n.getBoundingClientRect(), low = innerHeight - (innerWidth < 760 ? 92 : 20); if (r.bottom > low) scrollBy({top: r.bottom - low, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth"}); } }
  }
  function end() {
    const p = total(pts), m = total(max), miss = st.res.filter(r => pts(r) < max(r)), share = p / m;
    $("#qzBox").innerHTML = `<div class="qz-e"><b class="qz-s">${p}<small> ${T("von", "of")} ${m}</small></b><p>${share === 1 ? T("Alles richtig.", "All correct.") : share >= .7 ? T("Das meiste sitzt. Die markierten Tiere lohnen einen zweiten Blick.", "Most of it sticks. The marked animals deserve a second look.") : T("Tippe die markierten Tiere an und schau dir ihre Merkmale an, dann versuch es noch einmal.", "Tap the marked animals, look at their features, then try again.")}</p>
      <div class="nb-act"><button type="button" class="btn pri" data-q="new">${T("Neue Runde", "New round")}</button>${miss.length ? `<button type="button" class="btn" data-q="miss">${T(`Fehler wiederholen (${miss.length})`, `Repeat mistakes (${miss.length})`)}</button>` : ""}</div></div>
      <div class="ig qz-r">${st.res.map(r => `<div class="qz-c ${pts(r) === max(r) ? "ok" : "bad"}">${insCard(r.g, pts(r) + "/" + max(r))}</div>`).join("")}</div>`;
    box.querySelector(".qz-e .btn").focus({preventScroll: true}); scrollTo({top: 0});
  }

  box.innerHTML = `<div class="page-head"><h2>${T("Insekten-Quiz", "Insect quiz")}</h2><p>${T("Foto ansehen, Tier bestimmen und die passende Fliege wählen.", "Look at the photo, identify the animal and pick the matching fly.")}</p></div>
    <div class="seg qz-l" role="group" aria-label="${T("Schwierigkeit", "Difficulty")}"><button type="button" data-l="easy" class="on" aria-pressed="true">${T("Leicht: Ordnung", "Easy: order")}</button><button type="button" data-l="hard" aria-pressed="false">${T("Schwer: Familie", "Hard: family")}</button></div><div id="qzBox" class="qz"></div>`;
  box.addEventListener("click", e => {
    const t = s => e.target.closest(s), q = st.q; let b;
    if ((b = t("[data-l]"))) { st.level = b.dataset.l; box.querySelectorAll("[data-l]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); return round(); }
    if ((b = t("[data-a]")) && q.ans == null) { q.ans = +b.dataset.a; if (!q.fly) save(); return draw(q.fly ? ".qz-f button" : ".qz-n"); }
    if ((b = t("[data-f]")) && q.fa == null) { q.fa = +b.dataset.f; save(); return draw(".qz-n"); }
    if (t(".qz-n")) { if (++st.i < st.list.length) { ask(); scrollTo({top: 0}); } else end(); return; }
    if ((b = t("[data-q]"))) return b.dataset.q === "new" ? round() : round(st.res.filter(r => pts(r) < max(r)).map(r => r.g));
    if ((b = t("[data-open]"))) openGroup(b.dataset.open);
  });
  const save = () => { const q = st.q; st.res[st.i] = {g: q.g, a: label(q.opts[q.ans]) === label(q.g), f: q.fly ? q.fly[q.fa].id === q.right : null}; };
  /* erst beginnen, wenn die Seite aufgeht: dann sind auch die Fliegen geladen */
  new IntersectionObserver((l, ob) => { if (l.some(x => x.isIntersecting)) { ob.disconnect(); round(); } }).observe(box);
})();
