"use strict";
/* Wiki (Techniken): Spey-Würfe mit der Einhandrute. Animationen: cast-anim.js, Wurfdaten: spey-data.js */
(function speyPage() {
  const host = $("#tab-spey");
  if (!host || typeof CASTKIT === "undefined") return;
  const A = CASTKIT.make(SPEY_DATA);
  const U = {
    ffi: "https://www.flyfishersinternational.org/Get-Involved/Casting-Instructor-Certification/How-to-Become-Certified/Definitions/General-Casting",
    mid: "https://midcurrent.com/v2/snap-t-or-double-spey-cast-for-wind/",
    orvis: "https://howtoflyfish.orvis.com/video-lessons/fly-casting/394-basic_spey_casting",
    sxs: "https://www.sexyloops.com/flycasting/tsinglespeyright.shtml",
    sxd: "https://www.sexyloops.com/flycasting/tdoublespeyright.shtml",
    sxn: "https://www.sexyloops.com/flycasting/tsnakeroll.shtml",
    gink: "https://www.ginkandgasoline.com/fly-fishing-tips-technique/the-double-spey-for-single-hand/",
    loop: "https://www.looptackle.com/en-fi/thetake/october-2026/the-pull-of-a-salmon-part-two",
    lfz: "https://letsflyfish.com/skagit_snap_c_t_z.htm",
    lfp: "https://www.letsflyfish.com/perry_poke.htm",
    fft: "https://flyfishingtraditions.blogspot.com/2011/11",
    rio: "https://farbank.com/blogs/rio/spey-casting-from-a-boat",
    ouroll: "https://www.orvis.co.uk/blogs/explore-orvis/mastering-the-roll-cast-a-lifesaving-cast-in-tight-quarters",
    sxroll: "https://www.sexyloops.com/flycast/the-roll-cast/",
    mcsh: "https://midcurrent.com/experts/whats-so-great-about-single-hand-spey/",
    fftrout: "https://www.flyfisherman.com/editorial/tactical-trout-spey/498018",
    sxsnake90: "https://www.sexyloops.com/flycast/snake-roll-90/",
    sxsnapt: "https://www.sexyloops.com/flycast/snap-t-90/",
    mcsnapt: "https://midcurrent.com/experts/using-the-snap-t-cast-to-reposition-line/",
    sxcircle: "https://www.sexyloops.com/flycast/circle-spey-90/",
    ffspeyl: "https://www.flyfisherman.com/editorial/modern-spey-lines/151757",
    mlong: "https://www.missoulianangler.com/blogs/fly-fishing-hot-topics/10-reasons-to-use-a-long-fly-rod",
    mctrout: "https://midcurrent.com/experts/whats-the-right-length-for-a-trout-rod/",
    oukl: "https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-rod-lengths-explained-what-works-best-and-why",
    osmall: "https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/2-small-streams/1357-6-how-to-choose-a-fly-rod-for-small-stream-fishing",
    ffsmall: "https://www.flyfisherman.com/editorial/tips-fly-fishing-small-streams/518668",
    cff: "https://calflyfisher.com/?p=10140",
    cffdead: "https://calflyfisher.com/tips-and-techniques/gearhead-is-the-single-handed-steelhead-rod-dead/",
    trident: "https://tridentflyfishing.com/blogs/all/2019-trout-spey-shootout",
    manic: "https://www.manictackleproject.com/blogs/manic-fly-fishing-blog/single-hand-spey-101",
    fblove: "https://farbank.com/blogs/rio/single-handed-spey-line-love",
    finfire: "https://finandfire.com/blogs/news/spey-is-not-just-for-steelhead",
    deneki: "https://deneki.com/2015/12/the-single-hand-spey-revolution/",
    ggsnapt: "https://www.ginkandgasoline.com/fly-casting-2/the-single-hand-snap-t-cast-video/",
    n40: "https://north40.com/blog/single-hand-skagit-tactics-part-1",
    n40b: "https://north40.com/blog/single-hand-skagit-tactics-part-2-single-hand-skagit-set-up",
    fstrout: "https://www.fieldandstream.com/freshwater-fishing/trout-spey-guide",
    mcspey: "https://midcurrent.com/gear/ask-midcurrent-should-i-buy-a-trout-spey-rod/",
    ffish: "https://www.flyfishersinternational.org/Portals/0/Documents/Casting/MCI/SH_Spey_Sequence_User_Guide_Final_11-7-22.pdf",
    sxsnakesg: "https://www.sexyloops.com/articles/snake-sg.shtml",
    deneki3: "https://deneki.com/2025/10/3-mistakes-youre-making-when-you-spey-cast-and-how-to-fix-them/",
    denekiwade: "https://deneki.com/2018/09/spey-casting-casting-plane-and-wading-depth/",
    gorge: "https://gorgeflyshops.blogspot.com/2014/10/spey-casting-errors-by-charlie-chambers.html",
    manictip: "https://manictackleproject.com/blogs/manic-fly-fishing-blog/techy-thursdays-a-quick-spey-tip",
    ashland: "https://www.youtube.com/watch?v=gTwo-lx_bjQ",
    ashland2: "https://www.youtube.com/watch?v=BxEz9beXQnI",
    hof: "https://www.youtube.com/watch?v=NnTBWbheqA8",
    fmsover: "https://blog.fishingmegastore.com/2017/04/understanding-overhang-in-salmon-casting.html",
    denover: "https://deneki.com/2018/09/spey-fishing-adjusting-overhang/",
    dentight: "https://deneki.com/2015/01/spey-casting-in-tight-quarters-part-3/",
    saskagit: "https://scientificanglers.com/?p=6649"
  };
  /* **fett** und [Text](Quelle) */
  /* Quellen stehen nicht im Text: md entfernt Klammern mit Quellen-Links und sammelt sie, srcs() meldet sie an das
     Quellen-Verzeichnis (Seite „Ressourcen“), cite() sammelt nur. **fett** und [Text](Quelle) */
  let SRC = new Map(), REST = new Map();
  const note = (k, t) => { if (U[k] && !SRC.has(k)) SRC.set(k, t); };
  const cite = (...ks) => { ks.forEach(([k, t]) => note(k, t)); return ""; };
  const hold = () => { SRC.forEach((t, k) => REST.set(k, t)); SRC = new Map(); return ""; };
  const srcs = (rest) => {
    const m = rest ? new Map([...REST, ...SRC]) : SRC;
    addSrc("spey", [...m].map(([k, t]) => [t, U[k]]));
    SRC = new Map(); if (rest) REST = new Map();
    return "";
  };
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\s*\((?:\[[^\]]+\]\(\w+\)(?:,\s*)?)+\)/g, g => { g.replace(/\[([^\]]+)\]\((\w+)\)/g, (m, t, k) => note(k, t)); return ""; })
    .replace(/\[([^\]]+)\]\((\w+)\)/g, (m, t, k) => { note(k, t); return t; })
    .replace(/\{adv\}/g, () => ` ${BADGE}`);
  /* Fortgeschrittene Würfe tragen ein Abzeichen */
  const BADGE = `<span class="spy-badge">${esc(T("Fortgeschritten", "Advanced"))}</span>`;
  /* Beispielvideos: Bezeichnung neutral, die Zeitmarke steckt nur im Link */
  const vid = (...vs) => `<p class="spy-vid"><span aria-hidden="true">▶</span> ${vs.map(([de, en, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(T(de, en))}</a>`).join(" · ")}</p>`;
  const h = (de, en) => `<h3 class="sub">${esc(T(de, en))}</h3>`;
  const hb = (de, en) => `<h3 class="sub">${esc(T(de, en))}${BADGE}</h3>`;
  const p = (de, en) => `<p>${md(T(de, en))}</p>`;
  const list = (tag, items) => `<${tag}>${items.map(([de, en]) => `<li>${md(T(de, en))}</li>`).join("")}</${tag}>`;
  const fig = (id, de, en) => `<figure class="spy-fig"><div data-w="${id}"></div><figcaption>${esc(T(de, en))}</figcaption></figure>`;
  /* Vorschwung in drei Bildern: A Abschussposition, B Hände vor bei gleichem Rutenwinkel, C erst jetzt schließt sich der Keil */
  const abcFig = () => {
    const ink = "var(--cds-text-primary)", q = "var(--cds-text-secondary)", col = "var(--cds-chart-categorical-1)", hl = "var(--cds-chart-categorical-2)";
    const f = v => v.toFixed(1), P = a => f(a[0]) + " " + f(a[1]), L = 108, gy = 214;
    const ln = (a, b, w, c = ink, x = "") => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${x}/>`;
    const pose = (ox, k) => {
      const top = k === "a" ? [ox + 104, 126] : k === "b" ? [ox + 130, 125] : [ox + 134, 122];
      const r = (k === "c" ? 28 : -40) * Math.PI / 180, d = [Math.sin(r), -Math.cos(r)];
      const tip = [top[0] + d[0] * L, top[1] + d[1] * L], bot = [top[0] - d[0] * 34, top[1] - d[1] * 34];
      const elb = k === "c" ? [top[0] - d[0] * 26, top[1] - d[1] * 26] : [top[0] - 4, top[1] + 24];
      return {top, tip, bot, elb, d};
    };
    const rodPath = (o, bend) => { const m = [(o.bot[0] + o.tip[0]) / 2 - o.d[1] * bend, (o.bot[1] + o.tip[1]) / 2 + o.d[0] * bend]; return `M${P(o.bot)}Q${P(m)} ${P(o.tip)}`; };
    const arrow = (x1, y, x2) => `<path d="M${x1} ${y}H${x2}m-6 -4l6 4l-6 4" fill="none" stroke="${hl}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const panel = (ox, k) => {
      const o = pose(ox, k), sh = [ox + 112, 130];
      let s = `<rect x="${ox}" y="${gy}" width="236" height="18" fill="${col}" fill-opacity="0.14"/>`;
      if (k !== "a") { const g = pose(ox, k === "b" ? "a" : "b"); s += `<path d="${rodPath(g, 0)}" fill="none" stroke="${q}" stroke-width="2" stroke-dasharray="5 4" stroke-opacity="0.7"/>`; }
      /* Schnur: hinten der D-Loop, vorne der Anker; bei C rollt die Schlaufe nach vorne ab */
      s += k === "c"
        ? `<path d="M${P(o.tip)}Q${ox + 234} ${o.tip[1] - 3} ${ox + 230} ${o.tip[1] + 9}Q${ox + 214} ${o.tip[1] + 17} ${ox + 172} ${o.tip[1] + 20}L${ox + 70} ${o.tip[1] + 30}" fill="none" stroke="${col}" stroke-width="2.5"/>`
        : `<path d="M${P(o.tip)}C${ox + (k === "b" ? 0 : 4)} ${o.tip[1] + 26} ${ox + 2} ${gy - 12} ${ox + 52} ${gy - 1}L${ox + 176} ${gy - 1}" fill="none" stroke="${col}" stroke-width="2.5"/><circle cx="${ox + 178}" cy="${gy - 1}" r="4" fill="${col}"/>`;
      s += ln([ox + 109, 186], [ox + 104, gy], 7) + ln([ox + 115, 186], [ox + 120, gy], 7) + `<rect x="${ox + 102}" y="128" width="20" height="60" rx="8" fill="${q}"/>`;
      s += `<circle cx="${ox + 112}" cy="113" r="10.5" fill="${ink}"/><path d="M${ox + 112} 103H${ox + 130}V109H${ox + 112}Z" fill="${ink}"/>`;
      s += `<path d="${rodPath(o, k === "b" ? 9 : 0)}" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/>`;
      s += ln(sh, o.bot, 6) + ln(sh, o.elb, 6) + ln(o.elb, o.top, 6) + `<circle cx="${f(o.top[0])}" cy="${f(o.top[1])}" r="4.5" fill="${ink}"/><circle cx="${f(o.bot[0])}" cy="${f(o.bot[1])}" r="4.5" fill="${ink}"/>`;
      if (k !== "c") { const u = [o.top[0] - o.d[0] * 24, o.top[1] - o.d[1] * 24], v = [o.top[0] + (o.elb[0] - o.top[0]) * 0.95, o.top[1] + (o.elb[1] - o.top[1]) * 0.95];
        s += `<path d="M${P(o.top)}L${P(u)}L${P(v)}Z" fill="${hl}" fill-opacity="0.55" stroke="${hl}" stroke-width="1.5" stroke-linejoin="round"/>`; }
      if (k === "b") s += arrow(ox + 90, 90, ox + 132);
      if (k === "c") { const g = pose(ox, "b"); s += `<path d="M${f(g.tip[0] + 6)} ${f(g.tip[1] - 8)}A118 118 0 0 1 ${f(o.tip[0] - 12)} ${f(o.tip[1] - 2)}" fill="none" stroke="${hl}" stroke-width="2.2" stroke-linecap="round"/><path d="M${f(o.tip[0] - 20)} ${f(o.tip[1] - 6)}l8 4l-7 5" fill="none" stroke="${hl}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; }
      return s + `<text x="${ox + 6}" y="26" font-size="24" font-weight="700" fill="${ink}">${k.toUpperCase()}</text>`;
    };
    const lab = T("Vorschwung in drei Bildern: A Abschussposition, B Hände vor bei gleichem Rutenwinkel, C der Keil schließt sich", "Forward stroke in three frames: A key position, B hands forward at the same rod angle, C the wedge closes");
    const svg = `<svg viewBox="0 0 732 234" role="img" aria-label="${esc(lab)}" style="width:100%;height:auto;display:block">${panel(0, "a")}${panel(248, "b")}${panel(496, "c")}</svg>`;
    const cell = (k, de, en) => `<div><b>${k}</b> ${md(T(de, en))}</div>`;
    return `<figure class="spy-fig spy-abc">${svg}<div class="abc-row">${cell("A", "**Abschussposition:** Rute bei etwa 1 Uhr, obere Hand auf Schulterhöhe und nicht vor der Schulter. Zwischen Unterarm und Griff ein kleiner Keil (orange).", "**Key position:** rod at about 1 o'clock, top hand at shoulder height and not in front of the shoulder. A small wedge (orange) between forearm and butt.")}${cell("B", "**Hände vor, Winkel bleibt:** Beide Hände wandern nach vorne, die Rute kippt dabei nicht. Das lädt die Rute, der D-Loop bleibt hinten.", "**Hands forward, angle stays:** both hands travel forward without tipping the rod. This loads the rod, and the D-loop stays behind.")}${cell("C", "**Jetzt schließt sich der Keil:** Die untere Hand zieht zu dir, die Rute dreht nach vorne und stoppt hoch. Die Schlaufe rollt schmal und parallel zum Wasser ab.", "**Now the wedge closes:** the bottom hand pulls in, the rod turns over and stops high. The loop unrolls narrow and parallel to the water.")}</div><figcaption>${md(T("Häufigster Fehler: Die Rute schon zwischen A und B drehen, also über die untere Hand kippen. Dann schrumpft der D-Loop und die Schlaufe wird weit. ([House of Fly (Video)](hof))", "Most common mistake: turning the rod already between A and B, tipping it over the bottom hand. The D-loop then shrinks and the loop opens up. ([House of Fly (Video)](hof))"))}</figcaption></figure>`;
  };
  const table = (head, rows) => {
    const hd = head.map(([de, en]) => T(de, en));
    return `<div class="cal-wrap"><table class="cmp stack spy-tbl"><thead><tr>${hd.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r =>
      `<tr>${r.map(([de, en], i) => `<td data-label="${esc(hd[i])}">${md(T(de, en ?? de))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  };
  const same = s => [s, s];

  host.innerHTML = `<div class="spey">
  <div class="page-head"><h2>${T("Spey-Würfe mit der Einhandrute", "Single-hand spey casts")}</h2>
  ${p("Alle Spey-Würfe enden gleich: D-Loop aufbauen, kurz verankern, nach vorne werfen. Sie unterscheiden sich nur darin, wie die Schnur vorher in Position kommt.",
    "All spey casts end the same way: build a D-loop, anchor briefly, cast forward. They only differ in how the line gets into position beforehand.")}</div>
  ${p("**Ausgangsposition:** Du stehst immer am eigenen Ufer und schaust über den Fluss zum Ziel.", "**Starting position:** You always stand on your own bank and look across the river to the target.")}

  ${h("Animation: alle Würfe in Bewegung", "Animation: all casts in motion")}
  ${p("Wurf antippen, dann läuft er in Zeitlupe. Mit dem Regler oder „Schritt vor“ hältst du jede Phase an. Unter dem Bild steht die Anleitung zum gewählten Wurf.",
    "Tap a cast and it plays in slow motion. Use the slider or “Step forward” to stop at any phase. The guide to the selected cast appears below the picture.")}
  ${fig("player", "Animation · 8 Würfe zum Abspielen", "Animation · 8 casts to play")}
  ${p("Orange ist der Weg der Rutenspitze, Blau die Schnur mit der Fliege, Grün der Anker. Der graue Schatten im Bild von hinten zeigt, wo die Schnur über dem Wasser ist. Die Wellen fließen in Strömungsrichtung und nehmen die Schnur nach dem Wurf stromab mit. Die Abläufe sind schematisch und gelten für Rechtshänder. Bei Snake Roll, Snap-T, Circle-C und Perry Poke wechselst du mit „Linkes Ufer“ und „Rechtes Ufer“ die Seite: Die Rute bleibt in der rechten Hand, am anderen Ufer geht sie über die linke Schulter.",
    "Orange is the path of the rod tip, blue the line with the fly, green the anchor. The grey shadow in the view from behind shows where the line is above the water. The ripples flow with the current and carry the line downstream after the cast. The sequences are schematic and apply to right-handers. For the Snake Roll, Snap-T, Circle-C and Perry Poke, “Left bank” and “Right bank” switch sides: the rod stays in your right hand and goes over your left shoulder on the other bank.")}
  ${hold()}<div class="spy-details">
  <section class="spy-detail" data-casts="roll switch" hidden>
  ${h("Rollwurf und Switch Cast", "Roll cast and switch cast")}
  <p class="spy-fam">${md(T("Familie: Der Rollwurf hat einen **liegenden Anker (Sustained)**, der Switch Cast einen **kurzen Anker (Touch-and-Go)**.", "Family: the roll cast has a **sustained anchor**, the switch cast a **touch-and-go anchor**."))}</p>
  <p class="spy-fly">${md(T("**Am besten für:** Rollwurf: **Nymphe** und **Nassfliege**, weil die Fliege ohne Luftwürfe nass bleibt. Er holt auch sinkende Schnüre nach oben ([Orvis](ouroll), [Sexyloops](sxroll)). Mit Sinkspitze und schwerer Fliege wird er schwierig ([MidCurrent](mcsh)). Für den Switch Cast keine bestimmte Fliegenart.", "**Best for:** Roll cast: **nymph** and **wet fly**, because without aerial casts the fly stays wet. It also brings sinking lines up ([Orvis](ouroll), [Sexyloops](sxroll)). With a sink tip and a heavy fly it gets difficult ([MidCurrent](mcsh)). For the switch cast, no particular fly type."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Je länger die Rute, desto kräftiger der Rollwurf ([Missoulian Angler](mlong), [MidCurrent](mctrout)). Unter tiefen Ästen sind kurze Ruten von 7,5 bis 8 Fuß dagegen handlicher ([Orvis](oukl)). Eine schwerere Schnur hilft, etwa eine 5er oder 6er auf einer 4er-Rute ([Orvis](osmall)). Mit einer 2er-Schnur ist es mühsam ([Fly Fisherman](ffsmall)). Doppelt verjüngte Schnüre rollen am besten ([California Fly Fisher](cff)).", "**Rod and line:** The longer the rod, the more powerful the roll cast ([Missoulian Angler](mlong), [MidCurrent](mctrout)). Under low branches, though, short rods of 7.5 to 8 ft are handier ([Orvis](oukl)). A heavier line helps, say a 5 or 6 weight on a 4 weight rod ([Orvis](osmall)). With a 2 weight line it is hard work ([Fly Fisherman](ffsmall)). Double taper lines roll cast best ([California Fly Fisher](cff))."))}</p>
  ${vid(["Video: Rollwurf", "Video: roll cast", "https://www.youtube.com/watch?v=ep70_39Ys0c"], ["Switch Cast", "switch cast", "https://www.youtube.com/watch?v=A49hs2nq61s"])}
  ${p("Die Basis für alles Weitere, beide ohne nennenswerten Richtungswechsel. Sitzen diese zwei, ist jeder andere Spey-Wurf nur noch eine Frage der Vorbereitung.",
    "The basis for everything else, both without any real change of direction. Once these two work, every other spey cast is just a question of the setup.")}
  ${p("**Rollwurf:** Rute langsam zurückziehen, bis die Schnur hinter der Schulter hängt. Kurz warten, dann gerade nach vorne beschleunigen und hoch stoppen. Sehr leicht zu lernen, aber wenig Reichweite, weil der D-Loop klein bleibt.",
    "**Roll cast:** Draw the rod back slowly until the line hangs behind your shoulder. Wait briefly, then accelerate straight forward and stop high. Very easy to learn but short range, because the D-loop stays small.")}
  ${p("**Switch Cast (Jump Roll, dynamischer Rollwurf):** Rute ruhig heben und zügig zurückschwingen. Die Fliege verlässt das Wasser und tippt etwa eine Rutenlänge entfernt auf. Genau in diesem Moment startet der Vorschwung. Der größere D-Loop bringt deutlich mehr Weite.",
    "**Switch cast (jump roll, dynamic roll cast):** Lift the rod smoothly and swing back briskly. The fly leaves the water and touches down about a rod length away. At exactly that moment the forward stroke starts. The bigger D-loop gives clearly more distance.")}
  ${p("**Typischer Fehler:** beim Switch Cast zu lange warten. Der D-Loop fällt zusammen und zu viel Schnur klebt auf dem Wasser. ([Orvis](orvis))",
    "**Typical mistake:** waiting too long on the switch cast. The D-loop collapses and too much line sticks to the water. ([Orvis](orvis))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="single" hidden>
  ${hb("Single Spey", "Single Spey")}
  <p class="spy-fam">${md(T("Familie: **kurzer Anker (Touch-and-Go)**: Die Fliege tippt nur auf, du wirfst sofort.", "Family: **touch-and-go anchor**: the fly only touches down and you cast at once."))}</p>
  <p class="spy-fly">${md(T("**Am besten für:** **Nymphe** und **Trockenfliege** in freier Drift ([Fly Fisherman](fftrout)). Mit der Einhandrute auch **Streamer** an der Sinkspitze: Der Wurf holt die schwere Fliege an die Oberfläche ([MidCurrent](mcsh)).", "**Best for:** **nymph** and **dry fly** on a dead drift ([Fly Fisherman](fftrout)). With a single-hand rod also a **streamer** on a sink tip: the cast brings the heavy fly to the surface ([MidCurrent](mcsh))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Geht schon mit 9 Fuß Klasse 5 und einer Einhand-Spey-Schnur ([RIO](fblove)), auch mit 10,5 Fuß Klasse 3 und etwas schwererer Schnur ([Fin & Fire](finfire)). Bei Zweihand-Forellenruten schnitten kürzere Modelle mit Scandi-Schnur schlechter ab als längere ([Trident](trident)). Mit kurzen Skagit-Köpfen gelingt er den meisten schlecht ([Manic](manic)).", "**Rod and line:** Works on a 9 ft 5 weight with a single-hand spey line ([RIO](fblove)), and on a 10.5 ft 3 weight with a slightly heavier line ([Fin & Fire](finfire)). Among two-handed trout rods, shorter models did worse with Scandi lines than longer ones ([Trident](trident)). With short Skagit heads it falls apart for most casters ([Manic](manic))."))}</p>
  ${vid(["Video (Zweihandrute)", "Video (two-handed rod)", "https://www.youtube.com/watch?v=wXkg7u5ECJ8"], ["im Vergleich mit anderen Spey-Würfen", "compared with other spey casts", "https://www.youtube.com/watch?v=NnTBWbheqA8&t=840s"])}
  ${p("Der eleganteste Richtungswechsel: ein einziger Schwung, kaum Wasserberührung. Für **Wind stromauf**. Technisch anspruchsvoll, weil du auf den Anker nicht warten darfst.",
    "The most elegant change of direction: a single sweep with hardly any water contact. For **wind blowing upstream**. Technically demanding, because you must not wait for the anchor.")}
  ${list("ol", [
    ["**Heben:** Füße zum Ziel, Oberkörper zur Schnur drehen. Rutenspitze ruhig anheben, bis sich die Schnur vom Wasser löst.", "**Lift:** Feet toward the target, turn your upper body toward the line. Raise the rod tip smoothly until the line comes off the water."],
    ["**Schwingen:** Ohne Pause aus der Hüfte stromauf drehen. Die Spitze taucht kurz ein wenig ab und steigt dann: ein flacher Halbmond.", "**Swing:** Without a pause, turn upstream from the hips. The tip dips a little and then rises: a flat half-moon."],
    ["**Anker:** Die Fliege tippt stromauf und leicht vor dir auf. Nur Vorfach und etwas Schnurspitze liegen auf.", "**Anchor:** The fly touches down upstream and slightly in front of you. Only the leader and a little of the line tip touch the water."],
    ["**Vorschwung:** Sofort Richtung Ziel beschleunigen und hoch stoppen.", "**Forward stroke:** Accelerate toward the target at once and stop high."]])}
  ${p("**Typischer Fehler:** Die Fliege landet stromab der Wurfrichtung. Dann abbrechen und stromab zurückrollen, sonst kreuzt die Schnur und du hakst dich selbst. ([Sexyloops](sxs))",
    "**Typical mistake:** The fly lands downstream of the casting direction. Then abort and roll it back downstream, otherwise the line crosses and you hook yourself. ([Sexyloops](sxs))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="double" hidden>
  ${h("Double Spey", "Double Spey")}
  <p class="spy-fam">${md(T("Familie: **liegender Anker (Sustained)**: Die Schnur liegt auf dem Wasser, du hast Zeit.", "Family: **sustained anchor**: the line lies on the water and you have time."))}</p>
  <p class="spy-fly">${md(T("**Am besten für:** schwere und beschwerte Fliegen wie **Streamer**, Sinkspitzen und Skagit-Köpfe ([Fly Fisherman](fftrout), [Sexyloops](sxsnake90)).", "**Best for:** heavy and weighted flies such as **streamers**, sink tips and Skagit heads ([Fly Fisherman](fftrout), [Sexyloops](sxsnake90))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rutenlänge nennen die Anleitungen nicht. Er passt zu Skagit-Köpfen, Sinkspitzen und beschwerten Fliegen ([Fly Fisherman](fftrout)). Normale Einhand-Überkopfschnüre sind für Würfe mit liegendem Anker nicht ideal ([Deneki](deneki)).", "**Rod and line:** The guides name no particular rod length. It suits Skagit heads, sink tips and weighted flies ([Fly Fisherman](fftrout)). Standard single-hand overhead lines are not ideal for sustained-anchor casts ([Deneki](deneki))."))}</p>
  ${vid(["Video mit Einhandrute", "Video with a single-hand rod", "https://www.youtube.com/watch?v=T6vZ7p5GlEY"], ["mit Zweihandrute", "with a two-handed rod", "https://www.youtube.com/watch?v=kGzoB1qVDzM"], ["im Vergleich mit anderen Spey-Würfen", "compared with other spey casts", "https://www.youtube.com/watch?v=NnTBWbheqA8&t=840s"])}
  ${p("Der gutmütigste Richtungswechsel: Die Schnur liegt zwischendurch auf dem Wasser, du hast also Zeit. Für **Wind stromab**, auch mit Sinktip oder schweren Nymphen.",
    "The most forgiving change of direction: the line lies on the water in between, so you have time. For **wind blowing downstream**, also with a sink tip or heavy nymphs.")}
  ${list("ol", [
    ["**Heben:** Rutenspitze langsam senkrecht nach oben, bis die Schnur frei ist.", "**Lift:** Raise the rod tip slowly straight up until the line is free."],
    ["**Ablegen:** Die Spitze in hohem Bogen auf deine linke Seite führen und tief ablegen, etwa 30 cm über dem Wasser. Die Fliege bleibt stromab, rund eine Rutenlänge entfernt.",
      "**Lay down:** Bring the tip in a high arc to your left side and lay it down low, about 30 cm above the water. The fly stays downstream, about a rod length away."],
    ["**Sweep:** Richtung umkehren. Die Spitze taucht kurz ab und steigt dann gleichmäßig außen herum bis hinter die rechte Schulter. Nicht anhalten, die Schnur schält sich vom Wasser.",
      "**Sweep:** Reverse direction. The tip dips briefly and then rises steadily round the outside to behind your right shoulder. Don't stop; the line peels off the water."],
    ["**Vorschwung:** Fließend in den Vorschwung übergehen, gerade beschleunigen, hoch stoppen.", "**Forward stroke:** Flow into the forward stroke, accelerate straight, stop high."]])}
  ${p("**Typischer Fehler:** Die Fliege landet stromauf der Wurfrichtung. Kurz warten, bis die Strömung sie wieder stromab trägt, dann erst den Sweep starten. ([Sexyloops](sxd), [Gink & Gasoline](gink), [Loop Tackle](loop))",
    "**Typical mistake:** The fly lands upstream of the casting direction. Wait briefly until the current carries it back downstream, only then start the sweep. ([Sexyloops](sxd), [Gink & Gasoline](gink), [Loop Tackle](loop))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="snake" hidden>
  ${hb("Snake Roll", "Snake Roll")}
  <p class="spy-fam">${md(T("Familie: **kurzer Anker (Touch-and-Go)**: Die Fliege tippt nur auf, du wirfst sofort.", "Family: **touch-and-go anchor**: the fly only touches down and you cast at once."))}</p>
  <p class="spy-fly">${md(T("**Am besten für:** leichte Fliegen: **Nymphe** und **Trockenfliege** in freier Drift ([Fly Fisherman](fftrout)). Schwere Fliegen und Sinkspitzen gehen damit schlecht ([Sexyloops](sxsnake90)).", "**Best for:** light flies: **nymph** and **dry fly** on a dead drift ([Fly Fisherman](fftrout)). Heavy flies and sink tips don't work well with it ([Sexyloops](sxsnake90))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Geht schon mit 9 Fuß Klasse 5 und einer Einhand-Spey-Schnur ([RIO](fblove)), auch mit ganz normalen Einhand-Forellenruten ([MidCurrent](mcsh)). Wie beim Single Spey: Mit kurzen Skagit-Köpfen gelingt er den meisten schlecht ([Manic](manic)), und längere Ruten passen besser zu Scandi-Schnüren ([Trident](trident)).", "**Rod and line:** Works on a 9 ft 5 weight with a single-hand spey line ([RIO](fblove)), and with ordinary single-hand trout rods ([MidCurrent](mcsh)). As with the Single Spey, it falls apart with short Skagit heads for most casters ([Manic](manic)), and longer rods suit Scandi lines better ([Trident](trident))."))}</p>
  ${vid(["Video mit Einhandrute", "Video with a single-hand rod", "https://www.youtube.com/watch?v=igHaSrXrw3c"], ["mit Zweihandrute", "with a two-handed rod", "https://www.youtube.com/watch?v=wPOjxH3ROko"])}
  ${p("Die schnelle Alternative zum Double Spey bei **Wind stromab**: eine einzige, leise Kreisbewegung. Stark bei großen Winkeln, auch über 90°.",
    "The quick alternative to the Double Spey with **wind blowing downstream**: a single, quiet circular movement. Strong at big angles, even beyond 90°.")}
  ${list("ol", [
    ["**Start:** Körper zum Ziel drehen, Rute zeigt stromab entlang der Schnur, Spitze etwa auf Kopfhöhe.", "**Start:** Turn your body toward the target, the rod points downstream along the line, tip at about head height."],
    ["**Das „e“:** Gegen den Uhrzeigersinn ein kleines „e“ in die Luft malen, groß und schwungvoll, mehr aus der Schulter als aus dem Handgelenk. In der zweiten Hälfte beschleunigen und bei 1 Uhr stoppen.",
      "**The “e”:** Draw a lower-case “e” in the air counter-clockwise, big and sweeping, more from the shoulder than from the wrist. Accelerate in the second half and stop at 1 o'clock."],
    ["**Anker:** Die Fliege springt aus dem Wasser und landet stromab neben dir, gerade zum Ziel ausgerichtet.", "**Anchor:** The fly jumps out of the water and lands downstream beside you, lined up straight toward the target."],
    ["**Vorschwung:** Sofort nach vorne, hoher Stopp.", "**Forward stroke:** Straight forward at once, high stop."]])}
  ${p("**Typische Fehler:** Kreis zu klein, dann kommt die Fliege nicht nah genug heran. Oder zu viel Kraft am Anfang, dann klatscht zu viel Schnur aufs Wasser. ([Sexyloops](sxn))",
    "**Typical mistakes:** Circle too small, then the fly doesn't come close enough. Or too much power at the start, then too much line slaps onto the water. ([Sexyloops](sxn))")}
  ${p("Über die linke Schulter, also bei Wind stromab am linken Ufer, läuft der Kreis im Uhrzeigersinn.",
    "Over the left shoulder, i.e. with the wind blowing downstream on the left bank, the circle runs clockwise.")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="snap circle" hidden>
  ${h("Snap-T und Circle-C", "Snap-T and Circle-C")}
  <p class="spy-fam">${md(T("Familie: beide mit **liegendem Anker (Sustained)**: Die Schnur liegt auf dem Wasser, du hast Zeit.", "Family: both have a **sustained anchor**: the line lies on the water and you have time."))}</p>
  <p class="spy-fly">${md(T("**Am besten für:** Snap-T: vor allem **Trockenfliege** ([Sexyloops](sxsnapt)), manche werfen damit auch schwere Sinkspitzen mit **Streamer** ([MidCurrent](mcsnapt)). Circle-C: **Streamer**, schwere **Nymphen**-Montagen und Sinkspitzen ([Sexyloops](sxcircle), [Sexyloops](sxsnapt)).", "**Best for:** Snap-T: mainly the **dry fly** ([Sexyloops](sxsnapt)); some also use it for heavy sink tips with a **streamer** ([MidCurrent](mcsnapt)). Circle-C: **streamers**, heavy **nymph** rigs and sink tips ([Sexyloops](sxcircle), [Sexyloops](sxsnapt))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Beide gehen auch mit der Einhand-Forellenrute ([Gink & Gasoline](ggsnapt), [Fin & Fire](finfire)), etwa 9 Fuß Klasse 5 mit Einhand-Spey-Schnur ([RIO](fblove)). Für Würfe mit liegendem Anker sind Skagit-Köpfe am stärksten: am kleinen Bach an 7,5 Fuß Klasse 3 bis 4, für Streamer an 9 Fuß Klasse 5 ([North 40](n40)). Normale Überkopfschnüre sind dafür nicht ideal ([Deneki](deneki)).", "**Rod and line:** Both also work on a single-hand trout rod ([Gink & Gasoline](ggsnapt), [Fin & Fire](finfire)), for example a 9 ft 5 weight with a single-hand spey line ([RIO](fblove)). Skagit heads are strongest for sustained-anchor casts: on small water on a 7.5 ft 3 or 4 weight, for streamers on a 9 ft 5 weight ([North 40](n40)). Standard overhead lines are not ideal for them ([Deneki](deneki))."))}</p>
  ${vid(["Video: Snap-T", "Video: Snap-T", "https://www.youtube.com/watch?v=u4thaZs2umo"], ["Circle-C", "Circle-C", "https://www.youtube.com/watch?v=dNsSYVAM_KI"], ["im Vergleich mit anderen Spey-Würfen", "compared with other spey casts", "https://www.youtube.com/watch?v=NnTBWbheqA8&t=840s"])}
  ${p("Die einfachere Alternative zum Single Spey bei **Wind stromauf**: Der Anker liegt fest, das Timing ist unkritisch. Dafür platscht es, an kleinen, klaren Bächen also mit Bedacht.",
    "The easier alternative to the Single Spey with **wind blowing upstream**: the anchor is set firmly and the timing is not critical. On the other hand it splashes, so use it with care on small, clear streams.")}
  ${list("ol", [
    ["**Heben:** Spitze von stromab schräg nach oben und stromauf führen, bis die Rute hoch steht.", "**Lift:** Move the tip from downstream diagonally up and upstream until the rod is high."],
    ["**Snap:** Zügig nach unten und zurück stromab, unter der Schnur durch. Die Fliege fliegt darüber hinweg und landet stromauf, rund eine Rutenlänge entfernt.",
      "**Snap:** Briskly down and back downstream, underneath the line. The fly flies over it and lands upstream, about a rod length away."],
    ["**Sweep:** Kurz warten, bis der Anker liegt. Dann von stromab tief und gleichmäßig steigend außen herum zur rechten Schulter.",
      "**Sweep:** Wait briefly until the anchor is set. Then from downstream, low and rising steadily, round the outside to your right shoulder."],
    ["**Vorschwung:** Fließend nach vorne, hoher Stopp.", "**Forward stroke:** Flow forward, high stop."]])}
  ${p("**Circle-C (Snap-C, Circle Spey):** gleicher Ablauf, nur fährt die Spitze in Schritt 2 einen runden Bogen statt einer geraden Linie. Das ist sanfter und besser für schwere Fliegen, Sinktips und längere Schnur.",
    "**Circle-C (Snap-C, Circle Spey):** the same sequence, except that in step 2 the tip travels in a round arc instead of a straight line. That is gentler and better for heavy flies, sink tips and longer line.")}
  ${p("**Typischer Fehler:** zu hart schnappen. Im schlimmsten Fall bricht dabei die Rute. Den Snap-T nur mit kurzen Köpfen werfen, sonst reicht der Weg nicht ([letsflyfish.com](lfz)). ([FFI-Definitionen](ffi), [MidCurrent](mid))",
    "**Typical mistake:** snapping too hard. In the worst case the rod breaks. Only cast the Snap-T with short heads, otherwise the stroke is too short ([letsflyfish.com](lfz)). ([FFI definitions](ffi), [MidCurrent](mid))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="poke" hidden>
  ${hb("Perry Poke", "Perry Poke")}
  <p class="spy-fam">${md(T("Familie: **liegender Anker (Sustained)**: Die Schnur liegt auf dem Wasser, du hast Zeit. Der Anker wird dabei neu gesetzt.", "Family: **sustained anchor**: the line lies on the water and you have time. The anchor is re-set in the process."))}</p>
  <p class="spy-fly">${md(T("**Am besten für:** schwere Sinkspitzen und beschwerte Fliegen wie **Streamer**. Er gehört zu den Skagit-Würfen ([letsflyfish](lfp)), und Skagit-Schnüre sind dafür gemacht ([Fly Fisherman](ffspeyl)).", "**Best for:** heavy sink tips and weighted flies such as **streamers**. It is one of the Skagit casts ([letsflyfish](lfp)), and Skagit lines are made for that ([Fly Fisherman](ffspeyl))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rute oder Schnurklasse nennen die Anleitungen nicht. Er hilft an engen Stellen ([North 40](n40)), und dort ist eine kürzere Rute mit kleinerem D-Loop im Vorteil ([California Fly Fisher](cffdead)).", "**Rod and line:** The guides name no particular rod or line weight. It helps in tight spots ([North 40](n40)), and there a shorter rod with a smaller D-loop has the edge ([California Fly Fisher](cffdead))."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=FgUHFqqKL14&t=30s"])}
  ${p("Der Rettungswurf: Er setzt einen verpatzten Anker neu und hilft bei schweren Sinktips oder wenig Platz hinten. Es gibt ihn stromauf und stromab, die Seite bestimmt der Wind. Am besten mit kurzen Schussköpfen.",
    "The rescue cast: it re-sets a botched anchor and helps with heavy sink tips or little room behind you. There is an upstream and a downstream version; the wind decides the side. Best with short shooting heads.")}
  ${list("ol", [
    ["**Ziehen:** Rute heben und fast senkrecht zur stromauf liegenden Schulter führen. Die Fliege kommt vor dir zu liegen.", "**Pull:** Raise the rod and bring it almost vertically to your upstream shoulder. The fly comes to rest in front of you."],
    ["**Poke:** Die Spitze entspannt nach vorne fallen lassen. Die Schnur liegt als lockerer Haufen unter der Rutenspitze.", "**Poke:** Let the tip drop forward in a relaxed way. The line lies in a loose pile under the rod tip."],
    ["**Sweep:** In weitem Bogen außen um den Haufen herum bis hinter die Schulter, die Spitze steigt dabei leicht.", "**Sweep:** In a wide arc round the outside of the pile to behind your shoulder, the tip rising slightly."],
    ["**Vorschwung:** Rute aufrichten, nach vorne beschleunigen, hoch stoppen.", "**Forward stroke:** Raise the rod, accelerate forward, stop high."]])}
  ${p("**Typischer Fehler:** Die Schnur zu weit nach vorne wegschieben statt sie nah vor dir abzulegen. ([Fly Fishing Traditions](fft), [letsflyfish.com](lfp))",
    "**Typical mistake:** pushing the line too far forward instead of laying it down close in front of you. ([Fly Fishing Traditions](fft), [letsflyfish.com](lfp))")}
  ${srcs()}
  </section>
  </div>


  ${h("Grundlagen", "Basics")}
  ${fig("basics", "Grundprinzip · D-Loop, Anker, 180-Grad-Regel", "Basic principle · D-loop, anchor, 180-degree rule")}
  ${vid(["Video: Snap-T, Single und Double Spey hintereinander, jeweils an der Abschussposition angehalten (etwa 2 Minuten)", "Video: Snap-T, single and double spey in a row, each paused at the key position (about 2 minutes)", "https://www.youtube.com/watch?v=NnTBWbheqA8&t=840s"])}
  ${list("ul", [
    ["**Ein Ablauf für alle Würfe:** Jeder Spey-Wurf hat dieselben Schritte: Schnur in Position bringen, mit dem Schwung den Anker zum Ziel ausrichten und den D-Loop bilden, dann der Vorschwung. Die Würfe unterscheiden sich nur darin, wie sie den Anker zum Ziel ausrichten. Der Vorschwung ist immer der des Rollwurfs, deshalb übst du ihn am besten dort ([FFI](ffish), [Ashland Fly Shop (Video)](ashland), [House of Fly (Video)](hof)).",
      "**One sequence for every cast:** Every Spey cast has the same steps: bring the line into position, use the sweep to point the anchor at the target and form the D-loop, then make the forward stroke. The casts differ only in how they point the anchor at the target. The forward stroke is always the roll cast's, so that is the best place to practise it ([FFI](ffish), [Ashland Fly Shop (Video)](ashland), [House of Fly (Video)](hof))."],
    ["**180-Grad-Regel:** D-Loop, Anker und Vorschwung liegen in einer Linie zum Ziel. Der Vorschwung läuft entlang des Ankers wie ein Zug auf seiner Schiene. Wirfst du quer darüber, verheddert sich die Schnur ([House of Fly (Video)](hof)).",
      "**180-degree rule:** D-loop, anchor and forward stroke lie in one line toward the target. The forward stroke runs along the anchor like a train on its track. Cast across it and the line tangles ([House of Fly (Video)](hof))."],
    ["**Anker-Box:** Der Anker landet auf der Seite, über die du wirfst, etwa eine bis eineinhalb Rutenlängen entfernt und knapp vor deiner Querlinie, gerade und zum Ziel zeigend. Im Bild ist das die grüne Box: Sie beginnt eine halbe Rutenlänge neben der Linie zum Ziel, ist eine Rutenlänge breit und reicht eineinhalb Rutenlängen nach vorne ([FFI](ffish), [Orvis](orvis)). Der häufigste Fehler ist ein Anker weit vor dir statt neben dir ([Sexyloops](sxsnakesg)). Liegt er zu nah, verhedderst du dich leicht ([FFI](ffish)).",
      "**Anchor box:** The anchor lands on the side you cast over, about one to one and a half rod lengths away and just in front of the line across your body, straight and pointing at the target. In the picture that is the green box: it starts half a rod length to the side of the line to the target, is one rod length wide and reaches one and a half rod lengths forward ([FFI](ffish), [Orvis](orvis)). The most common fault is an anchor far in front of you instead of beside you ([Sexyloops](sxsnakesg)). Too close and you tangle easily ([FFI](ffish))."],
    ["**Nur wenig Schnur auf dem Wasser:** Ideal haften nur das Vorfach und 30 cm bis 1 m Fliegenschnur, bei langen Köpfen etwas mehr. Achte auf die Stelle, an der die Schnur von der Rutenspitze ins Wasser geht: Zu Beginn des Vorschwungs liegt sie neben oder vor deinem hinteren Fuß. Liegt sie dahinter, ist der Anker zu lang. Er schmatzt und spritzt beim Ablösen und kostet Kraft. Zu wenig Anker oder zu viel Kraft reißt ihn vom Wasser, dann verpufft der Wurf ([FFI](ffish), [Deneki](deneki3), [FFI](ffi), [House of Fly (Video)](hof), [Ashland Fly Shop (Video)](ashland)).",
      "**Only a little line on the water:** Ideally just the leader and 30 cm to 1 m of fly line grip the water, a bit more with long heads. Watch the spot where the line from the rod tip enters the water: at the start of the forward stroke it is beside or in front of your back foot. If it is behind, the anchor is too long. It slurps and sprays as it tears free and costs power. Too little anchor or too much power rips it off the water and the cast fizzles out ([FFI](ffish), [Deneki](deneki3), [FFI](ffi), [House of Fly (Video)](hof), [Ashland Fly Shop (Video)](ashland))."],
    ["**Nur der Kopf draußen:** Vor jedem Wurf die Schnur einholen, bis der Übergang vom Kopf zur dünnen Running Line knapp vor dem Spitzenring liegt. Viele Köpfe haben dort eine Farbmarkierung, sonst markierst du die Running Line mit einem wasserfesten Stift dort, wo dein Finger sie hält. Draußen bleibt nur ein kurzes Stück Running Line, der Überhang: meist etwa 30 cm, je nach Wurfstil und Platz von null bis gut 1 m. Die dünne Running Line kann den schweren Kopf nicht tragen. Mit zu viel Überhang federt die Rute im Vorschwung nach, und Kopf, Vorfach und Fliege drehen nicht sauber ab. Liegt der Kopf dagegen in den Ringen, bremst die Reibung und der Wurf verliert Weite. Geschossen wird erst im Vorschwung ([Fishing Megastore](fmsover), [Deneki](denover), [Deneki](dentight), [Scientific Anglers](saskagit), [Ashland Fly Shop (Video)](ashland2)).",
      "**Only the head outside:** Before every cast strip in until the junction between the head and the thin running line sits just outside the tip ring. Many heads have a colour mark there; otherwise mark the running line with a permanent marker where your finger holds it. Only a short piece of running line stays outside, the overhang: usually about 30 cm, from none to a little over 1 m depending on your stroke and the room you have. The thin running line can't carry the heavy head. With too much overhang the rod bounces on the forward stroke, and the head, leader and fly don't turn over cleanly. If the head is inside the guides, friction slows it and the cast loses distance. You shoot line only on the forward stroke ([Fishing Megastore](fmsover), [Deneki](denover), [Deneki](dentight), [Scientific Anglers](saskagit), [Ashland Fly Shop (Video)](ashland2))."],
    ["**Timing:** Beim kurzen Anker (Single Spey, Snake Roll) beginnt der Vorschwung kurz bevor das erste Stück Schnur oder Vorfach das Wasser berührt, spätestens in diesem Moment, ohne jede Pause. Wartest du, legt sich zu viel Schnur aufs Wasser und der D-Loop fällt zusammen, oft mit einem reißenden Spritzen. Startest du zu früh, greift der Anker nicht ([Sexyloops](sxsnakesg), [FFI](ffish), [Orvis](orvis), [Ashland Fly Shop (Video)](ashland)). Beim liegenden Anker (Double Spey, Snap-T, Circle-C) wartest du, bis sich der Anker gedreht und gelegt hat. Steht der D-Loop, geht es ohne Pause nach vorne, sonst verliert er seine Energie ([FFI](ffish), [Gorge Fly Shop](gorge)).",
      "**Timing:** With a touch-and-go anchor (Single Spey, Snake Roll) the forward stroke starts just before the first bit of line or leader touches the water, at the latest the moment it does, with no pause at all. If you wait, too much line settles on the water and the D-loop collapses, often with a tearing spray. Start too early and the anchor doesn't grip ([Sexyloops](sxsnakesg), [FFI](ffish), [Orvis](orvis), [Ashland Fly Shop (Video)](ashland)). With a sustained anchor (Double Spey, Snap-T, Circle-C) you wait until the anchor has turned and settled. Once the D-loop has formed, go forward without a pause, or it loses its energy ([FFI](ffish), [Gorge Fly Shop](gorge))."],
    ["**Schwung:** Kraft vor allem im ersten Drittel des Schwungs, danach nur folgen. Die Rutenspitze flach und auf gleicher Höhe führen, bis die Rute neben dir ist, erst dann in einer kurzen Kurve ansteigen in die Abschussposition. Wer zu früh oder zu steil anhebt, reißt den Anker ab. Damit die Spitze flach bleibt, den Ellbogen der Wurfhand seitlich absenken, statt die Hand nach hinten zu ziehen. Am Ende des Schwungs die Spitze nicht absinken lassen, sonst wird der Anker zu lang ([FFI](ffish), [Gorge Fly Shop](gorge), [Ashland Fly Shop (Video)](ashland)).",
      "**Sweep:** Power mainly in the first third of the sweep, then just follow through. Keep the rod tip flat and at the same height until the rod is beside you, and only then climb in a short curve into the key position. Lift too early or too steeply and the anchor blows out. To keep the tip flat, drop the elbow of your casting arm to the side instead of pulling your hand back. Don't let the tip dip at the end of the sweep, or the anchor gets too long ([FFI](ffish), [Gorge Fly Shop](gorge), [Ashland Fly Shop (Video)](ashland))."],
    ["**Abschussposition:** Am Ende des Schwungs ist die Wurfhand etwa zwischen Schulter- und Ohrhöhe und nicht hinter der Schulter. Höher bringt nichts außer müden Schultern, und eine weit hinten und tief stehende Spitze reißt die Schnur vom Wasser. Die Rute steht bei etwa 1 Uhr ([FFI](ffish), [Sexyloops](sxsnakesg), [House of Fly (Video)](hof), [Ashland Fly Shop (Video)](ashland)), mit Skagit- und Scandi-Köpfen auch etwas flacher, um 1:30 ([Manic](manictip)). Bei der Zweihandrute bleibt die untere Hand tief. Steigt sie, kippt die Spitze nach hinten ab und zu viel Schnur legt sich aufs Wasser ([Ashland Fly Shop (Video)](ashland)). Nur beim sehr tiefen Waten darf die Hand höher, damit der D-Loop nicht ins Wasser hängt ([Deneki](denekiwade)).",
      "**Key position:** At the end of the sweep your casting hand is roughly between shoulder and ear height and not behind your shoulder. Going higher does nothing but tire your shoulders, and a rod tip far back and low rips the line off the water. The rod is at about 1 o'clock ([FFI](ffish), [Sexyloops](sxsnakesg), [House of Fly (Video)](hof), [Ashland Fly Shop (Video)](ashland)), with Skagit and Scandi heads a little flatter, around 1:30 ([Manic](manictip)). With a two-handed rod the bottom hand stays low. If it rises, the tip drops back and too much line settles on the water ([Ashland Fly Shop (Video)](ashland)). Only when wading very deep may the hand go higher so the D-loop doesn't drag in the water ([Deneki](denekiwade))."],
    ["**Vorschwung:** Erst die Hand nach vorne führen und die Drehung der Rute bis zum Stopp hinauszögern, dann hoch stoppen. Der Winkel zwischen Unterarm und Rutengriff bleibt dabei gleich und schließt sich erst ganz am Ende. Schließt er sich zu früh, wird der D-Loop klein und die Schlaufe weit. Bei der Zweihandrute zieht die untere Hand den Griff zu dir heran, die obere ist eher der Drehpunkt. Wer nur mit der oberen Hand schiebt, biegt bloß die Spitze. Die Schnur nicht aufs Wasser treiben: Sie soll sich in der Luft strecken und erst dann landen ([FFI](ffish), [Ashland Fly Shop (Video)](ashland), [Ashland Fly Shop (Video)](ashland2), [House of Fly (Video)](hof)).",
      "**Forward stroke:** Move the hand forward first and delay the rotation of the rod until the stop, then stop high. The angle between forearm and rod butt stays the same and closes only at the very end. If it closes too early, the D-loop shrinks and the loop opens up. With a two-handed rod the bottom hand pulls the butt towards you and the top hand acts more as the pivot. Pushing only with the top hand just bends the tip. Don't drive the line at the water: let it straighten in the air and only then land ([FFI](ffish), [Ashland Fly Shop (Video)](ashland), [Ashland Fly Shop (Video)](ashland2), [House of Fly (Video)](hof))."],
    ["**Zwei Familien:** Beim kurzen Anker (Touch-and-Go) tippt die Fliege nur auf und du wirfst sofort. Beim liegenden Anker (Sustained) liegt die Schnur auf dem Wasser und du hast Zeit.",
      "**Two families:** With a touch-and-go anchor the fly only touches down and you cast at once. With a sustained anchor the line lies on the water and you have time."],
    ["**Windregel:** Der Anker liegt immer auf der windabgewandten Seite. Sonst treibt dir der Wind die Fliege in den Körper.",
      "**Wind rule:** The anchor always lies on the downwind side. Otherwise the wind blows the fly into your body."],
    ["**Einhand-Vorteil:** Die freie Hand zieht im Vorschwung kurz an der Schnur (Haul). Das bringt spürbar mehr Tempo.",
      "**Single-hand advantage:** Your free hand gives the line a short pull during the forward stroke (haul). That adds noticeable speed."],
    ["**Ufer:** Linkes und rechtes Ufer gelten immer mit Blick stromab.", "**Banks:** Left and right bank always refer to looking downstream."]])}
  ${abcFig()}
  ${vid(["Video: A, B und C vorgeführt (etwa 1 Minute)", "Video: A, B and C demonstrated (about 1 minute)", "https://www.youtube.com/watch?v=NnTBWbheqA8&t=1542s"])}
  ${p("**Rute und Schnur:** Für Spey-Würfe mit der Einhandrute eignet sich fast jede Rute ab 9 Fuß, mit einem Schusskopf passend zum Gewicht der Rute ([Fly Fisherman](fftrout)). Je länger die Rute, desto leichter der Wurf, bis sie zu kopflastig wird ([Manic](manic)). Einhand-Skagit-Köpfe gibt es ab 150 Grain für Ruten der Klassen 3 bis 8 ([North 40](n40b)). Zweihand-Forellenruten sind meist 10,5 bis 12 Fuß lang, unter überhängenden Bäumen wird das zum Problem ([MidCurrent](mcspey)). Ihre Klasse entspricht etwa einer Einhandrute mit drei Klassen mehr ([Field & Stream](fstrout)). Skagit-Köpfe sind kurz und tragen ihre Masse vorne: für schwere Fliegen, Sinkspitzen und sperrige Muster. Scandi-Köpfe sind länger und laufen nach vorne fein aus: für leichte Fliegen und eine weiche Präsentation ([Ashland Fly Shop (Video)](ashland2)).",
    "**Rod and line:** Almost any single-hand rod of 9 ft or longer works for spey casts, with a shooting head matched to the rod's weight ([Fly Fisherman](fftrout)). The longer the rod, the easier the cast, until it gets too tip-heavy ([Manic](manic)). Single-hand Skagit heads start at 150 grains, for 3 to 8 weight rods ([North 40](n40b)). Two-handed trout rods are usually 10.5 to 12 ft long, which becomes a problem under overhanging trees ([MidCurrent](mcspey)). Their weight roughly matches a single-hand rod three sizes heavier ([Field & Stream](fstrout)). Skagit heads are short and carry their mass up front: for heavy flies, sink tips and bulky patterns. Scandi heads are longer with a fine front taper: for light flies and a soft presentation ([Ashland Fly Shop (Video)](ashland2)).")}
  ${p("Zum Üben Brille und Kappe tragen und mit einem Wollfaden statt Haken beginnen. ([FFI](ffi), [MidCurrent](mid)) Übe anfangs nur den Rückschwung und schau, wo und wie der Anker landet: gerade, an der richtigen Stelle und ohne zu hüpfen. ([Ashland Fly Shop (Video)](ashland))",
    "Wear glasses and a cap when practising and start with a piece of yarn instead of a hook. ([FFI](ffi), [MidCurrent](mid)) At first practise only the back stroke and watch where and how the anchor lands: straight, in the right place and without bouncing. ([Ashland Fly Shop (Video)](ashland))")}

  ${h("Welcher Wurf wann", "Which cast when")}
  ${table([["Wurf", "Cast"], ["Wind weht", "Wind blows"], ["Ufer (Rechtshänder)", "Bank (right-handed)"], ["Anker", "Anchor"], ["Richtungswechsel", "Change of direction"], ["Schwierigkeit", "Difficulty"], ["Besonderheit", "What's special"]], [
    [["Rollwurf", "Roll cast"], ["kaum", "hardly"], ["beide", "both"], ["liegend, vor dir", "sustained, in front of you"], ["kaum", "hardly any"], ["leicht", "easy"], ["am einfachsten, aber wenig Weite", "easiest, but short range"]],
    [["Switch Cast", "Switch cast"], ["kaum", "hardly"], ["beide", "both"], ["kurz, neben dir", "touch-and-go, beside you"], ["kaum", "hardly any"], ["mittel", "medium"], ["Fliege tippt kurz auf, mehr Weite als der Rollwurf", "the fly touches down briefly, more distance than the roll cast"]],
    [same("Double Spey"), ["stromab", "downstream"], ["rechts", "right"], ["liegend, stromab", "sustained, downstream"], ["bis etwa 90°", "up to about 90°"], ["leicht bis mittel", "easy to medium"], ["gutmütig, du hast Zeit; auch mit Sinkspitze und schwerer Fliege", "forgiving, you have time; also with a sink tip and a heavy fly"]],
    [same("Snake Roll{adv}"), ["stromab", "downstream"], ["rechts", "right"], ["kurz, stromab", "touch-and-go, downstream"], ["auch über 90°", "even beyond 90°"], ["mittel", "medium"], ["eine leise Kreisbewegung; nur für leichte Fliegen", "one quiet circular movement; light flies only"]],
    [same("Snap-T"), ["stromauf", "upstream"], ["links", "left"], ["liegend, stromauf", "sustained, upstream"], ["ja", "yes"], ["mittel", "medium"], ["Spitze schnappt gerade nach unten und zurück (ein „T“), ruckartig; nur mit kurzen Köpfen", "the tip snaps straight down and back (a “T”), abrupt; short heads only"]],
    [same("Circle-C"), ["stromauf", "upstream"], ["links", "left"], ["liegend, stromauf", "sustained, upstream"], ["ja", "yes"], ["mittel", "medium"], ["Spitze fährt einen runden Bogen (ein „C“), sanfter; auch für schwere Fliegen, Sinkspitzen und längere Schnur", "the tip travels a round arc (a “C”), gentler; also for heavy flies, sink tips and longer line"]],
    [same("Single Spey{adv}"), ["stromauf", "upstream"], ["links", "left"], ["kurz, stromauf", "touch-and-go, upstream"], ["bis etwa 90°", "up to about 90°"], ["schwer", "hard"], ["ein einziger Schwung, kaum Wasserberührung; das Timing ist heikel", "a single sweep, hardly any water contact; the timing is tricky"]],
    [same("Perry Poke{adv}"), ["je nach Seite", "depending on side"], ["beide", "both"], ["liegend, neu gesetzt", "sustained, re-set"], ["als Korrektur", "as a correction"], ["mittel", "medium"], ["die Schnur fällt als Haufen vor dich; für schwere Sinkspitzen und enge Stellen", "the line drops in a pile in front of you; for heavy sink tips and tight spots"]]])}
  ${p("Die Ufer gelten für Würfe über die rechte Schulter. Am anderen Ufer wirfst du über die linke Schulter oder mit der linken Hand. Für Linkshänder sind die Ufer vertauscht. „Wind stromauf“ heißt: Er bläst flussaufwärts. Die Schwierigkeit ist eine Einschätzung.",
    "The banks apply to casts over the right shoulder. On the other bank you cast over your left shoulder or with your left hand. For left-handers the banks are swapped. “Wind upstream” means it blows up the river. The difficulty is an estimate.")}
  ${p("**Sinnvolle Lernreihenfolge:** Rollwurf, Switch Cast, Double Spey, Circle-C, Snake Roll, Single Spey, Perry Poke.",
    "**A sensible learning order:** roll cast, switch cast, Double Spey, Circle-C, Snake Roll, Single Spey, Perry Poke.")}

  ${h("Spickzettel: So läuft die Rutenspitze", "Cheat sheet: how the rod tip travels")}
  ${fig("cheat", "Spickzettel · Bahn der Rutenspitze bei 6 Würfen", "Cheat sheet · rod tip path for 6 casts")}
  ${p("Blau gepunktet bringst du die Schnur in Position, orange ist der Schwung zur Schulter. Die Formen lassen sich gut trocken üben: Rutenspitze in die Luft „malen“, erst langsam, dann im Fluss. Vom anderen Ufer oder als Linkshänder wird alles gespiegelt.",
    "Blue dotted is where you bring the line into position, orange is the swing to the shoulder. The shapes are easy to practise dry: “draw” them in the air with the rod tip, slowly at first, then in the river. From the other bank or as a left-hander everything is mirrored.")}

  ${h("Varianten", "Variants")}
  ${p("Alle weiteren Würfe sind Abwandlungen der Grundformen. Der Schwung zum D-Loop und der Vorschwung bleiben gleich.",
    "All other casts are variations of the basic forms. The swing into the D-loop and the forward stroke stay the same.")}
  ${table([["Variante", "Variant"], ["Was ist anders", "What is different"], ["Wozu", "What for"]], [
    [same("[Snap-Z](lfz)"), ["Snap in spitzem Winkel nach unten und zurück", "Snap down and back at a sharp angle"], ["Flugrichtung der Schnur besser vorhersehbar, aber schwach bei schnell sinkenden Spitzen", "Line direction easier to predict, but weak with fast-sinking tips"]],
    [same("[Wombat](lfp)"), ["Snap-Z, danach Perry Poke", "Snap-Z followed by a Perry Poke"], ["Anker liegt sauberer, Winkelwechsel fällt leichter", "Cleaner anchor, easier change of angle"]],
    [same("[Reverse Snap-T / Circle-C](rio)"), ["Snap unterhalb von dir, quer zur Strömung", "Snap below you, across the current"], ["Anker stromab, zum Beispiel hinten im verankerten Boot", "Anchor downstream, for example at the back of an anchored boat"]],
    [["[Doppelter Snake Roll](sxn)", "[Double Snake Roll](sxn)"], ["Zwei Kreise, der zweite deutlich größer", "Two circles, the second clearly bigger"], ["mehr Schnur aufnehmen", "pick up more line"]],
    [["[Über die linke Schulter](mid) (cack-handed)", "[Over the left shoulder](mid) (cack-handed)"], ["Rechte Hand bleibt, Rute kippt über den Kopf nach links", "Right hand stays, the rod tilts over your head to the left"], ["jeder Wurf am „falschen“ Ufer oder bei Wind von der Wurfhandseite", "any cast on the “wrong” bank or with wind from your casting-hand side"]]])}
  ${p("In Büchern und Lehrfilmen tauchen außerdem Namen wie Spiral Spey, Jelly Roll oder Devon Switch auf. Dafür fehlt hier eine geprüfte Ablaufbeschreibung.",
    "Books and instructional films also mention names such as Spiral Spey, Jelly Roll or Devon Switch. No verified step-by-step description of these is available here.")}

  ${h("Fehlerbilder am Anker", "Anchor faults")}
  ${table([["Du siehst", "You see"], ["Name", "Name"], ["Abhilfe", "Fix"]], [
    [["Anker reißt beim Vorschwung ab, es knallt", "The anchor rips out on the forward stroke, it cracks"], ["Blown Anchor", "Blown anchor"], ["weicher beschleunigen, etwas mehr Schnur auflegen", "accelerate more smoothly, lay a little more line on the water"]],
    [["Anker setzt auf und rutscht nach hinten weg", "The anchor touches down and slides away behind you"], ["Skipped Anchor", "Skipped anchor"], ["Sweep langsamer ausführen", "make the sweep slower"]],
    [["Schnur fällt als Haufen", "The line falls in a pile"], ["Crashed Anchor", "Crashed anchor"], ["Spannung halten, Sweep nicht abbremsen", "keep tension, don't slow the sweep"]],
    [["Anker liegt im rechten Winkel", "The anchor lies at a right angle"], same("Bloody L"), ["Spitze gleichmäßig führen, Richtung zum Ziel prüfen", "move the tip evenly, check the direction to the target"]],
    [["Schnur klebt hinter dir am Wasser", "The line sticks to the water behind you"], same("Trunking"), ["Spitze am Ende des Sweeps steigen lassen, nicht absenken", "let the tip rise at the end of the sweep, don't lower it"]],
    [["Es schmatzt und spritzt beim Vorschwung, der Wurf verpufft", "It slurps and sprays on the forward stroke, the cast fizzles"], ["zu langer Anker", "Anchor too long"], ["früher starten, kurz bevor der Anker aufsetzt; weniger Schnur auflegen", "start earlier, just before the anchor touches; put less line on the water"]]])}
  ${cite(["ffi", "FFI"], ["ashland", "Ashland Fly Shop (Video)"], ["hof", "House of Fly (Video)"])}
  ${srcs(true)}
  </div>`;
  $$("[data-w]", host).forEach(el => A.mount(el, el.dataset.w));
  /* Unter dem Player steht nur die Anleitung zum gewählten Wurf, sonst wird die Seite zu lang */
  const details = $$(".spy-detail", host), showCast = id => details.forEach(d => { d.hidden = !d.dataset.casts.split(" ").includes(id); });
  showCast(SPEY_DATA.geo.pdefault);
  host.addEventListener("spy-cast", e => showCast(e.detail.id));
  /* Abschnitte als Klappen, nur die Animation startet offen */
  foldSections(host.firstElementChild);
  pageMenu(host, () => castHeads(host));
})();
