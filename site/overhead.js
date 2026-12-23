"use strict";
/* Wiki (Techniken): Einhandwürfe, Überkopfwurf und Varianten. Animationen: cast-anim.js, Wurfdaten: overhead-data.js */
(function overheadPage() {
  const host = $("#tab-overhead");
  if (!host || typeof CASTKIT === "undefined") return;
  const A = CASTKIT.make(OVERHEAD_DATA);
  const SX = "https://www.sexyloops.com/flycasting/", OV = "https://howtoflyfish.orvis.com/video-lessons/";
  const U = {
    ffi: "https://www.flyfishersinternational.org/Get-Involved/Casting-Instructor-Certification/How-to-Become-Certified/Definitions/General-Casting",
    fpuld: "https://flyfishersinternational.org/Learn/Learning-Center-Resources/Fly-Casting/Casting-Instruction/Pick-Up-and-Lay-Down-Cast",
    sxpuld: "https://www.sexyloops.com/flycast/pick-up-and-lay-down/",
    sxess: SX + "concept/index.shtml", sxtail: SX + "tailingloops.shtml", sxback: SX + "tbackcast.shtml", sxside: SX + "tsidecasting.shtml",
    sxwrig: SX + "twriggle.shtml", sxreach: SX + "treach.shtml", sxsteep: SX + "tsteeple.shtml", sxwind: SX + "tintowind.shtml", sxbow: SX + "tbowandarrow.shtml",
    sxdh: "https://www.sexyloops.com/beginners/doublehauldistance.shtml",
    ofalse: OV + "fly-casting/343-false-casting", orod: OV + "the-basics-of-fly-fishing/234-casting-what-a-fly-rod-needs-to-do",
    opause: OV + "fly-casting/235-fly-casting-pause-and-rod-angles", odh: OV + "fly-casting/295-the-basic-double-haul",
    oslack: OV + "fly-casting/313-lessons-on-slack-line-casts", ocurve: OV + "fly-casting/344-curve-casts",
    onymph: "https://howtoflyfish.orvis.com/how-to-articles/trout-fishing-articles/basic-nymph-fishing-techniques",
    ggess: "https://www.ginkandgasoline.com/fly-casting-2/the-5-essentials-of-a-good-fly-cast-revisited/",
    ggstop: "https://ginkandgasoline.com/fly-fishing-tips-technique/fly-fishing-the-stop",
    ggside: "https://www.ginkandgasoline.com/saltwater-fly-fishing/the-virtues-of-a-sidearm-cast-in-saltwater-fly-fishing/",
    fftuck: "https://www.flyfisherman.com/editorial/tuck-cast/518779",
    ffwind: "https://www.flyfisherman.com/editorial/tips-for-effectively-casting-in-wind/152168",
    ffback: "https://www.flyfisherman.com/editorial/fix-backcast/467646",
    ffcurve: "https://www.flyfisherman.com/editorial/casting-curves/456875",
    ffsit: "https://www.flyfisherman.com/editorial/jaworowski-fly-casting-situational-casts/510876",
    mcsteep: "https://midcurrent.com/experts/the-steeple-cast/",
    mcslack: "https://midcurrent.com/techniques/the-slack-leader-cast",
    mcpile: "https://midcurrent.com/2025/07/25/how-to-fix-one-of-the-most-common-fly-casting-mistakes/",
    mcbel: "https://midcurrent.com/techniques/the-belgian-cast/", mcheavy: "https://midcurrent.com/experts/casting-heavy-flies/",
    sxbel: SX + "tbelgian.shtml", obel: "https://howtoflyfish.orvis.com/advanced-tactics/916-how-to-make-a-belgian-cast-or-oval-cast",
    osink: OV + "advanced-intermediate-fly-fishing-lessons/3-streamers/1375-8-special-casts-for-sinking-lines",
    ffibel: "https://www.flyfishersinternational.org/Learn/Learning-Center-Resources/Fly-Casting/Casting-Videos/The-Belgian-Cast",
    ffidef: "https://www.flyfishersinternational.org/Fly-Casting-Education/FFI-Fly-Casting-Definitions",
    ggbel: "https://www.ginkandgasoline.com/fly-fishing/the-belgian-cast/",
    ffjaw: "https://www.flyfisherman.com/editorial/jaworowski-fly-casting-rotation/510869",
    owets: "https://howtoflyfish.orvis.com/video-lessons/fly-casting/322-casts-for-wets-and-nymphs",
    mchvy: "https://midcurrent.com/techniques/how-to-cast-heavy-flies-without-getting-hurt-or-humbled",
    osinktip: "https://www.orvis.com/should-i-use-a-sink-tip-or-full-sink-fly-line/should-i-use-a-sink-tip-or-full-sink-fly-line.html",
    odrift: "https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/310-getting-a-natural-drift",
    odrag: "https://howtoflyfish.orvis.com/video-lessons/1996-how-to-reduce-drag-part-2",
    ffdrag: "https://www.flyfisherman.com/editorial/instructive-steps-to-defeat-drag/470604",
    rioover: "https://farbank.com/blogs/rio/how-to-fly-fish-in-an-overgrown-river",
    sierra: "https://flyfishingthesierra.com/steeple-casts/",
    slcurved: SX + "tcurved.shtml", slover: "https://www.sexyloops.com/flycast/?p=273", nff: "https://www.thenewflyfisher.com/articles/the-curve-cast/",
    slpara: SX + "tparachute.shtml", slpile: SX + "tpile.shtml", o207: "https://howtoflyfish.orvis.com/podcasts/general-fly-fishing/207-video_the_parachute_and_pile_casts",
    sierrapara: "https://flyfishingthesierra.com/parachute-casts/", mcpilec: "https://midcurrent.com/videos/the-pile-cast/",
    ffmahler: "https://www.flyfisherman.com/editorial/drag-free-drift-casting/151991", ffhdrag: "https://www.flyfisherman.com/editorial/handling-drag/460055",
    slunderhand: SX + "tunderhand.shtml", slpend: "https://www.sexyloops.com/flycast/pendulum-cast/", slinv: "https://www.sexyloops.com/index.php/ps/inverted-upside-down-loops",
    fsshort: "https://www.floridasportsman.com/editorial/short-fly-rods/399623",
    fsshort2: "https://www.floridasportsman.com/editorial/short-fly-fishing-rods/524209",
    fscounter: "https://www.floridasportsman.com/editorial/counter-current-casting/399434",
    mlong: "https://www.missoulianangler.com/blogs/fly-fishing-hot-topics/10-reasons-to-use-a-long-fly-rod",
    osmall: "https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/2-small-streams/1357-6-how-to-choose-a-fly-rod-for-small-stream-fishing",
    saweight: "https://scientificanglers.com/choose-right-fly-line-weight/",
    swshort: "https://www.saltwatersportsman.com/?p=55590",
    ffdown: "https://www.flyfisherman.com/editorial/downsizing-streamer-rod-more-fish/452688",
    mctrout: "https://midcurrent.com/experts/whats-the-right-length-for-a-trout-rod/",
    mcsmall: "https://midcurrent.com/?p=3278",
    sierra2: "https://flyfishingthesierra.com/?p=23165",
    ffsmallrod: "https://www.flyfisherman.com/editorial/small-water-long-rod-long-leader/152863",
    tfonymph: "https://tforods.com/?p=870",
    cffshort: "https://calflyfisher.com/tips-and-techniques/gearhead-too-darn-short/",
    oukl: "https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-rod-lengths-explained-what-works-best-and-why",
    mc5: "https://midcurrent.com/?p=9306",
    ffangle: "https://www.flyfisherman.com/editorial/jaworowski-fly-casting-critical-angle/510867",
    epic: "https://www.epicflyrods.com/blogs/news/tailing-loops-and-how-to-cure-them",
    manicsh: "https://www.manictackleproject.com/blogs/manic-fly-fishing-blog/techy-thursday-shooting-heads-forty-plus-lines-and-how-to-handle-them",
    sxsh: "https://www.sexyloops.com/articles/shootingheads4.shtml",
    sxover: "https://www.sexyloops.com/flycasting/toverhang.shtml",
    swsover: "https://www.saltwatersportsman.com/?p=52788",
    fmssh: "https://blog.fishingmegastore.com/2013/08/a-guide-to-shooting-heads.html"
  };
  /* **fett** und [Text](Quelle) */
  /* Quellen stehen nicht im Text: md entfernt Klammern mit Quellen-Links und sammelt sie; srcs() setzt sie am Ende
     eines Abschnitts als zugeklappte Zeile „Quellen“ ab, cite() sammelt nur. **fett** und [Text](Quelle) */
  let SRC = new Map(), REST = new Map();
  const note = (k, t) => { if (U[k] && !SRC.has(k)) SRC.set(k, t); };
  const cite = (...ks) => { ks.forEach(([k, t]) => note(k, t)); return ""; };
  const hold = () => { SRC.forEach((t, k) => REST.set(k, t)); SRC = new Map(); return ""; };
  const srcs = (rest) => {
    const m = rest ? new Map([...REST, ...SRC]) : SRC, by = new Map();
    m.forEach((t, k) => { if (!by.has(t)) by.set(t, []); by.get(t).push(k); });
    /* t ist schon maskiert (aus md) */
    const a = (k, t) => `<a href="${esc(U[k])}" target="_blank" rel="noopener">${t}</a>`;
    const out = [...by].map(([t, ks]) => ks.length === 1 ? a(ks[0], t) : `${t} ${ks.map((k, i) => a(k, String(i + 1))).join(", ")}`).join(" · ");
    SRC = new Map(); if (rest) REST = new Map();
    return out ? `<details class="spy-src"><summary>${esc(T("Quellen", "Sources"))}</summary><p>${out}</p></details>` : "";
  };
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\s*\((?:\[[^\]]+\]\(\w+\)(?:,\s*)?)+\)/g, g => { g.replace(/\[([^\]]+)\]\((\w+)\)/g, (m, t, k) => note(k, t)); return ""; })
    .replace(/\[([^\]]+)\]\((\w+)\)/g, (m, t, k) => { note(k, t); return t; }).replace(/\{adv\}/g, () => ` <span class="spy-badge">${esc(T("Fortgeschritten", "Advanced"))}</span>`);
  /* Beispielvideos: Bezeichnung neutral, die Zeitmarke steckt nur im Link */
  const vid = (...vs) => `<p class="spy-vid"><span aria-hidden="true">▶</span> ${vs.map(([de, en, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(T(de, en))}</a>`).join(" · ")}</p>`;
  const h = (de, en) => `<h3 class="sub">${esc(T(de, en))}</h3>`;
  const BADGE = `<span class="spy-badge">${esc(T("Fortgeschritten", "Advanced"))}</span>`;
  const hb = (de, en) => `<h3 class="sub">${esc(T(de, en))}${BADGE}</h3>`;
  const p = (de, en) => `<p>${md(T(de, en))}</p>`;
  const list = (tag, items) => `<${tag}>${items.map(([de, en]) => `<li>${md(T(de, en))}</li>`).join("")}</${tag}>`;
  const fig = (id, de, en) => `<figure class="spy-fig"><div data-w="${id}"></div><figcaption>${esc(T(de, en))}</figcaption></figure>`;
  const table = (head, rows) => {
    const hd = head.map(([de, en]) => T(de, en));
    return `<div class="cal-wrap"><table class="cmp stack spy-tbl"><thead><tr>${hd.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r =>
      `<tr>${r.map(([de, en], i) => `<td data-label="${esc(hd[i])}">${md(T(de, en ?? de))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  };

  host.innerHTML = `<div class="spey">
  <div class="page-head"><h2>${T("Einhandwürfe: Überkopfwurf und Varianten", "Single-hand casts: the overhead cast and its variants")}</h2>
  ${p("Fast jeder Einhandwurf ist ein Überkopfwurf: Rückwurf, kurze Pause, Vorwurf. Die Varianten ändern die Wurfebene, die Höhe oder das, was du nach dem Stopp mit der Rute machst.",
    "Almost every single-hand cast is an overhead cast: back cast, short pause, forward cast. The variants change the casting plane, the height or what you do with the rod after the stop.")}</div>
  ${p("**Ausgangsposition:** Du stehst am Ufer und wirfst geradeaus zum Ziel.", "**Starting position:** You stand on the bank and cast straight ahead to the target.")}

  ${h("Animation: alle Würfe in Bewegung", "Animation: all casts in motion")}
  ${p("Wurf antippen, dann läuft er in Zeitlupe. Mit dem Regler oder „Schritt vor“ hältst du jede Phase an. Unter dem Bild steht die Anleitung zum gewählten Wurf.",
    "Tap a cast and it plays in slow motion. Use the slider or “Step forward” to stop at any phase. The guide to the selected cast appears below the picture.")}
  ${fig("player", "Animation · 13 Würfe zum Abspielen", "Animation · 13 casts to play")}
  ${p("Orange ist der Weg der Rutenspitze, Blau die Schnur mit der Fliege. Beim Doppelzug siehst du auch die Schnurhand. Beim Reach Cast und beim Schlangenwurf fließt das Wasser nach rechts, so siehst du, wie die Fliege danach treibt. Die Rute ist leicht zur Seite gekippt, so siehst du die Schlaufe auch von oben und von hinten. Nur beim Tuck Cast steht sie senkrecht. Die Abläufe sind schematisch und gelten für Rechtshänder.",
    "Orange is the path of the rod tip, blue the line with the fly. In the double haul you also see the line hand. In the reach cast and the S-cast the water flows to the right, so you can see how the fly drifts afterwards. The rod is tilted slightly to the side so you can also see the loop from above and from behind. Only in the tuck cast is it vertical. The sequences are schematic and apply to right-handers.")}
  ${hold()}<div class="spy-details">
  <section class="spy-detail" data-casts="pick false" hidden>
  ${h("Überkopfwurf und Leerwurf", "Overhead cast and false cast")}
  <p class="spy-fly">${md(T("**Am besten für:** **Trockenfliege**, die Leerwürfe trocknen sie ([Orvis](ofalse)). Mit **Nymphen**, zwei Fliegen und Bissanzeiger besser kaum Leerwürfe machen ([Orvis](owets)).", "**Best for:** the **dry fly**, false casts dry it ([Orvis](ofalse)). With **nymphs**, two flies and an indicator, keep false casts to a minimum ([Orvis](owets))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Gut mit 9 Fuß: Damit hebst du mehr Schnur ab und hältst mehr in der Luft ([Florida Sportsman](fsshort)). Kurze Ruten tragen beim Leerwurf weniger Schnur ([Salt Water Sportsman](swshort)), und den Zug der Schnur im Rückwurf spürst du schwächer ([Florida Sportsman](fsshort)). Am kleinen Bach reichen Klasse 4 bis 5, höchstens 6 ([Orvis](osmall)). Für kurze Würfe hilft eine Schnurklasse mehr, für eine feine Präsentation eine weniger ([Scientific Anglers](saweight)).", "**Rod and line:** Works well with 9 ft: you lift more line off the water and keep more in the air ([Florida Sportsman](fsshort)). Short rods carry less line when false casting ([Salt Water Sportsman](swshort)), and you feel the line pull on the back cast less ([Florida Sportsman](fsshort)). On small streams a 4 or 5 weight is enough, a 6 at most ([Orvis](osmall)). A line one size heavier helps short casts, one size lighter a delicate presentation ([Scientific Anglers](saweight))."))}</p>
  ${vid(["Video: Überkopfwurf", "Video: overhead cast", "https://www.youtube.com/watch?v=lPrqbdEgJ_k&t=110s"], ["Leerwurf", "false cast", "https://www.youtube.com/watch?v=uLLsF68kdKE"])}
  ${p("Der Grundwurf: die Fliege leise vom Wasser heben und gestreckt am Ziel ablegen. Alle anderen Würfe auf dieser Seite bauen darauf auf. ([FFI](fpuld))",
    "The basic cast: lift the fly quietly off the water and lay it down straight on target. All other casts on this page build on it. ([FFI](fpuld))")}
  ${list("ol", [
    ["**Start:** Spitze tief, keine lose Schnur. Der Zeigefinger der Wurfhand klemmt die Schnur an den Griff.", "**Start:** Tip low, no slack. The forefinger of your casting hand pinches the line against the handle."],
    ["**Abheben:** Die Schnur langsam und ohne anzuhalten vom Wasser schälen, bis die Rute bei 10:30 steht. Das Heben gehört noch nicht zum eigentlichen Wurf.", "**Lift:** Peel the line off the water slowly and without stopping until the rod is at 10:30. The lift is not yet part of the actual cast."],
    ["**Rückwurf:** Nach oben und hinten beschleunigen und bei 12 Uhr knackig stoppen.", "**Back cast:** Accelerate up and back and stop crisply at 12 o'clock."],
    ["**Pause:** Kurz warten, bis sich die Schnur hinten streckt. Ist das Vorfach fast gestreckt, geht es nach vorne.", "**Pause:** Wait briefly until the line straightens behind you. When the leader is almost straight, go forward."],
    ["**Vorwurf:** Nach vorne beschleunigen, bei etwa 10:30 stoppen. Hat sich die Schlaufe gebildet, die Spitze mit der Schnur senken.", "**Forward cast:** Accelerate forward, stop at about 10:30. Once the loop has formed, lower the tip with the line."]])}
  ${cite(["fpuld", "FFI"], ["sxpuld", "Sexyloops"], ["opause", "Orvis"])}
  ${p("**Leerwurf:** Vorwurf und Rückwurf, ohne dass die Schnur das Wasser berührt. Damit trocknest du die Trockenfliege, änderst die Richtung oder schätzt die Entfernung ab. Den nächsten Rückwurf beginnst du, kurz bevor die Schnur vorne gestreckt ist oder zu fallen beginnt. Nicht übertreiben, oft werden es zu viele Leerwürfe. ([Orvis](ofalse), [FFI-Definitionen](ffi))",
    "**False cast:** A forward cast and a back cast without the line touching the water. Use it to dry a dry fly, change direction or judge distance. Start the next back cast just before the line straightens in front or starts to fall. Don't overdo it; false casting is often overused. ([Orvis](ofalse), [FFI definitions](ffi))")}
  ${p("**Typischer Fehler:** Die Spitze läuft im Bogen. Dann fällt die Schnur hinten ins Gras, ins Wasser oder ins Gebüsch, und vorne öffnet sich die Schlaufe. Abhilfe: die Spitze auf gerader Bahn führen, beschleunigen und fest stoppen. ([Orvis](orod), [Sexyloops](sxpuld))",
    "**Typical mistake:** The tip travels in an arc. Then the line drops into the grass, water or bushes behind you, and the loop opens in front. Fix: keep the tip on a straight path, accelerate and stop firmly. ([Orvis](orod), [Sexyloops](sxpuld))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="haul" hidden>
  ${h("Doppelzug", "Double haul")}
  <p class="spy-fly">${md(T("**Am besten für:** **Streamer** und schwere Fliegen, auch mit Sinkspitze. Dazu Weite und Wind ([Orvis](odh), [MidCurrent](mchvy), [Orvis](osinktip)).", "**Best for:** **Streamers** and heavy flies, also on a sink tip. Plus distance and wind ([Orvis](odh), [MidCurrent](mchvy), [Orvis](osinktip))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Mit kurzen Ruten von 7,5 bis 8 Fuß holt der Doppelzug die fehlende Weite zurück ([Florida Sportsman](fsshort)). Für Streamer im Wind reicht eine moderne Klasse 6, aber nur mit gutem Doppelzug ([Fly Fisherman](ffdown)). Große, schwere Fliegen brauchen eher Klasse 7 bis 9, eine 4er reicht dafür nicht ([MidCurrent](mchvy)). Bei Wind eine Schnurklasse höher wählen, etwa 5 statt 4, und schneller ziehen ([Sexyloops](sxwind)).", "**Rod and line:** With short rods of 7.5 to 8 ft the double haul wins back the missing distance ([Florida Sportsman](fsshort)). For streamers in wind a modern 6 weight is enough, but only with a good double haul ([Fly Fisherman](ffdown)). Big, heavy flies call for a 7 to 9 weight, a 4 weight won't do ([MidCurrent](mchvy)). In wind go up one line size, say 5 instead of 4, and haul faster ([Sexyloops](sxwind))."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=jG3oAyf9E7w"])}
  ${p("Mehr Schnurtempo für Wind, große Fliegen und weite Würfe. Die Schnurhand zieht im Rückwurf und im Vorwurf je einmal an der Schnur. Das lädt die Rute stärker und schont die Wurfhand. ([Orvis](odh), [Sexyloops](sxdh))",
    "More line speed for wind, big flies and long casts. The line hand pulls on the line once in the back cast and once in the forward cast. That loads the rod more and spares your casting hand. ([Orvis](odh), [Sexyloops](sxdh))")}
  ${list("ol", [
    ["**Erster Zug:** Im Rückwurf zieht die Schnurhand die Schnur kurz und kräftig durch die Ringe. Richtig los geht der Zug, wenn der Griff die Senkrechte passiert.", "**First haul:** On the back cast the line hand gives the line a short, firm pull through the guides. The haul starts in earnest as the butt passes vertical."],
    ["**Zurückgeben:** In der Pause wandert die Schnurhand zurück Richtung Rolle, etwa 45 bis 60 cm, aber nicht hoch bis zum ersten Ring.", "**Give back:** During the pause the line hand drifts back toward the reel, about 45 to 60 cm, but not up to the stripping guide."],
    ["**Zweiter Zug:** Im Vorwurf noch einmal ziehen, diesmal fester bis hinunter zur Hosentasche. Dann die Schnur schießen lassen.", "**Second haul:** Haul again on the forward cast, this time firmer, down to your pocket. Then let the line shoot."]])}
  ${p("Die FFI beschreibt den Doppelzug als zwei Züge in aufeinanderfolgenden Würfen, dazwischen kehrt die Schnurhand zur Rutenhand zurück ([FFI](ffi)). Wie lang ein Zug ist, richtet sich nach der Schnurlänge außerhalb der Spitze ([Gink & Gasoline](ggess)).",
    "FFI describes the double haul as two hauls on consecutive strokes, with the line hand returning toward the rod hand in between ([FFI](ffi)). How long a haul is depends on the length of line outside the tip ([Gink & Gasoline](ggess)).")}
  ${p("**Typische Fehler:** Die Hände finden nicht mehr zusammen, oder zwischen Zughand und erstem Ring entsteht lose Schnur. Abhilfe: langsamer und runder werfen ([Sexyloops](sxdh)). Endet der Zug zu früh, steigt die Spitze und die Schlaufe schließt sich zum Tailing Loop ([Sexyloops](sxtail)).",
    "**Typical mistakes:** The hands don't come back together, or slack forms between the hauling hand and the stripping guide. Fix: cast slower and smoother ([Sexyloops](sxdh)). If the haul ends too early, the tip rises and the loop closes into a tailing loop ([Sexyloops](sxtail)).")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="side" hidden>
  ${h("Seitwurf", "Side cast")}
  <p class="spy-fly">${md(T("**Am besten für:** keine bestimmte Fliegenart. Es geht um Äste und Wind ([RIO](rioover), [Fly Fisherman](ffwind)).", "**Best for:** no particular fly type. It is about branches and wind ([RIO](rioover), [Fly Fisherman](ffwind))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Kurze Ruten machen den flachen Seitwurf unter Ästen und Stegen leichter ([Florida Sportsman](fsshort), [Florida Sportsman](fsshort2)). Lange Ruten sind unter überhängenden Büschen eher hinderlich ([MidCurrent](mctrout)). Bei Wind eine Schnurklasse höher wählen ([Sexyloops](sxwind)).", "**Rod and line:** Short rods make the flat side cast under branches and docks easier ([Florida Sportsman](fsshort), [Florida Sportsman](fsshort2)). Long rods tend to get in the way under overhanging bushes ([MidCurrent](mctrout)). In wind go up one line size ([Sexyloops](sxwind))."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=3VZHM-xXUuY&t=540s"])}
  ${p("Die Wurfebene kippt zur Seite, die Rute steht fast waagerecht. Für überhängende Bäume, scheue Fische und Wind: Nah am Wasser weht es schwächer, und die Fliege landet weicher. ([Sexyloops](sxside), [Gink & Gasoline](ggside))",
    "The casting plane tilts onto its side and the rod is almost horizontal. For overhanging trees, wary fish and wind: the air near the water moves more slowly, and the fly lands softer. ([Sexyloops](sxside), [Gink & Gasoline](ggside))")}
  ${list("ol", [
    ["**Kippen:** Die Rute fast waagerecht zur Seite legen.", "**Tilt:** Lay the rod over to the side until it is almost horizontal."],
    ["**Rückwurf:** flach und parallel zum Wasser.", "**Back cast:** low and parallel to the water."],
    ["**Vorwurf:** in derselben flachen Ebene, mit enger, tiefer Schlaufe.", "**Forward cast:** on the same flat plane, with a low, narrow loop."],
    ["**Andere Seite:** Für einen Wurf auf der anderen Körperseite die Handfläche nach unten drehen.", "**Other side:** To cast on the other side of your body, turn your palm down."]])}
  ${p("Die gerade Bahn der Spitze lässt sich in fast jedem Winkel werfen, auch so tief, dass die Schnur unter einem Busch durchgeht ([Orvis](opause)).",
    "The straight tip path can be cast at almost any angle, even low enough for the line to pass under a bush ([Orvis](opause)).")}
  ${p("**Typischer Fehler:** Beim Ablegen zeigt die Spitze nicht nach unten, dann schlägt die Schnur gegen die Rute. ([Sexyloops](sxside))",
    "**Typical mistake:** On the delivery the tip doesn't point down, so the line clashes with the rod. ([Sexyloops](sxside))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="oval" hidden>
  ${h("Ovalwurf (Belgischer Wurf)", "Oval cast (Belgian cast)")}
  <p class="spy-fly">${md(T("**Am besten für:** schwere Fliegen wie **Streamer** und Doppel-**Nymphe**, Montagen mit zwei Fliegen oder Bissanzeiger und sinkende Schnüre ([Orvis](obel), [MidCurrent](mcbel)).", "**Best for:** heavy flies such as **streamers** and double **nymph** rigs, two-fly or indicator rigs and sinking lines ([Orvis](obel), [MidCurrent](mcbel))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Die Rutenlänge spielt in den Anleitungen keine Rolle. Gemacht ist er für schwere Fliegen und sinkende Schussköpfe, gut geht er schon mit einer Klasse 6 ([MidCurrent](mcbel)). Für sehr schwere Fliegen eher Klasse 7 bis 9, eine 4er ist zu leicht ([MidCurrent](mchvy)).", "**Rod and line:** Rod length plays no part in the guides. It is made for heavy flies and sinking shooting heads and already works well on a 6 weight ([MidCurrent](mcbel)). For very heavy flies rather a 7 to 9 weight, a 4 weight is too light ([MidCurrent](mchvy))."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=TTVWW5YIOzc"])}
  ${p("Ein Wurf ohne Stopp: Der Rückwurf geht flach zur Seite, der Vorwurf steiler über den Kopf. Die Rute bleibt in Bewegung, bis du ablegst, und die Schnur steht dauernd unter Spannung. Von oben läuft die Spitze ein Oval statt einer geraden Linie. Andere Namen: elliptischer Wurf, Spannungswurf. ([MidCurrent](mcbel), [FFI-Definitionen](ffidef), [Orvis](osink))",
    "A cast without a stop: the back cast goes low to the side, the forward cast more steeply overhead. The rod keeps moving until you lay the line down, and the line stays under tension the whole time. From above, the tip travels an oval instead of a straight line. Other names: elliptical cast, tension cast. ([MidCurrent](mcbel), [FFI definitions](ffidef), [Orvis](osink))")}
  ${p("**Wann:** schwere oder beschwerte Fliegen wie Streamer und große Nymphen, zwei Nymphen am Vorfach, Bissanzeiger, Sinkschnüre und Wind von der Wurfhandseite. Weil die Schnur am Ende nie zurückschnalzt, verheddert sich weniger. ([MidCurrent](mcbel), [Orvis](obel), [FFI](ffibel), [Gink & Gasoline](ggbel))",
    "**When:** heavy or weighted flies such as streamers and big nymphs, two nymphs on the leader, indicators, sinking lines and wind from your casting-arm side. Because the line never snaps back at the end, there are fewer tangles. ([MidCurrent](mcbel), [Orvis](obel), [FFI](ffibel), [Gink & Gasoline](ggbel))")}
  ${list("ol", [
    ["**Rückwurf flach:** Die Rute flach zur Seite führen, die Spitze knapp über waagerecht, wie ein Suchscheinwerfer durch nahe Bäume.", "**Low back cast:** Move the rod low to the side, the tip just above horizontal, like a searchlight sweeping through nearby trees."],
    ["**Kein Stopp:** Hinten nicht knackig stoppen. Die Schnur muss die ganze Zeit in Bewegung bleiben, sonst fällt die Fliege ab.", "**No stop:** Don't make a crisp stop at the back. The line must keep moving the whole time, otherwise the fly drops."],
    ["**Hoch und über Kopf:** Die Spitze steigt in einem Bogen und kommt über den Kopf nach vorne. Stell dir ein großes Ei vor: Der Rückwurf zieht die äußere Kante, der Vorwurf die Kante nahe am Ohr.", "**Up and overhead:** The tip climbs in an arc and comes forward over your head. Picture a big egg: the back cast draws the outer edge, the forward cast the edge nearest your ear."],
    ["**Vorwurf:** fast senkrecht über Kopf, die Rute etwas schräg, damit die Fliege nicht deinen Kopf trifft. Hoch stoppen, die Rute zeigt eher auf die Baumwipfel als auf die Stämme.", "**Forward cast:** almost straight overhead, the rod tilted a little so the fly doesn't hit your head. Stop high, with the rod pointing at the treetops rather than the trunks."]])}
  ${cite(["mcbel", "MidCurrent"], ["osink", "Orvis"])}${p("Je dicker das „Ei“, desto weiter die Schlaufe: dick für schwere Fliegen und große Bissanzeiger, schlank für eine Trockenfliege mit kleiner Nymphe ([MidCurrent](mcbel)).",
    "The fatter the “egg”, the wider the loop: fat for heavy flies and big indicators, skinny for a dry fly with a small nymph ([MidCurrent](mcbel)).")}
  ${p("**Typische Fehler:** Enge, schnelle Schlaufen mit schwerer Fliege enden im Tailing Loop und in Windknoten. Abhilfe: alles langsamer, die Schlaufen weiter, keine abrupten Richtungswechsel ([MidCurrent](mcheavy)). Jeder Ovalwurf dreht die Schnur um eine halbe Drehung. Etwa alle 30 Würfe den Drall wieder herausdrehen ([Sexyloops](sxbel)).",
    "**Typical mistakes:** Tight, fast loops with a heavy fly end in tailing loops and wind knots. Fix: slow everything down, widen the loops, avoid sudden changes of direction ([MidCurrent](mcheavy)). Every oval cast puts half a twist in the line. Spin the twist out about every 30 casts ([Sexyloops](sxbel)).")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="reach" hidden>
  ${h("Reach Cast", "Reach cast")}
  <p class="spy-fly">${md(T("**Am besten für:** **Trockenfliege** und **Nymphe** in freier Drift ([Orvis](odrift), [Orvis](odrag)). **Nassfliege** und **Streamer** dürfen dagegen oft gegen die Strömung ziehen, da braucht es ihn nicht ([Orvis](odrift)).", "**Best for:** **dry fly** and **nymph** on a dead drift ([Orvis](odrift), [Orvis](odrag)). A **wet fly** or **streamer**, by contrast, is often allowed to swing against the current, so it is not needed there ([Orvis](odrift))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Je länger die Rute, desto weiter reicht die Schnur zur Seite: 9 Fuß oder mehr sind ideal ([Florida Sportsman](fscounter), [Missoulian Angler](mlong)). An Bächen von 2,5 bis 6 m Breite geht er auch mit 8 Fuß, 8,5 bis 9 Fuß sind aber besser ([MidCurrent](mcsmall)). Längere Ruten helfen auch beim Mending ([MidCurrent](mctrout)).", "**Rod and line:** The longer the rod, the further the line reaches to the side: 9 ft or more is ideal ([Florida Sportsman](fscounter), [Missoulian Angler](mlong)). On streams 2.5 to 6 m wide an 8 ft rod works too, but 8.5 to 9 ft is better ([MidCurrent](mcsmall)). Longer rods also help with mending ([MidCurrent](mctrout))."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=hXiBGn-f0w4"])}
  ${p("Für Würfe quer über die Strömung: Du legst die Schnur schon in der Luft stromauf, die Fliege treibt dadurch länger frei. Das ist ein Mend in der Luft. ([Orvis](oslack), [Sexyloops](sxreach), [FFI](ffi))",
    "For casts across the current: you place the line upstream while it is still in the air, so the fly drifts freely for longer. It is an aerial mend. ([Orvis](oslack), [Sexyloops](sxreach), [FFI](ffi))")}
  ${list("ol", [
    ["**Wurf:** Normaler Überkopfwurf, Stopp mit der Rute zum Ziel.", "**Cast:** Normal overhead cast, stop with the rod aimed at the target."],
    ["**Reach:** Während die Schnur schießt, die Rute etwa 90° dorthin schwenken, wo der Bogen liegen soll, meist stromauf.", "**Reach:** As the line shoots, sweep the rod about 90° toward where you want the curve, usually upstream."],
    ["**Schnur geben:** Etwas Schnur durch die Hand gleiten lassen, damit die Fliege am Ziel bleibt.", "**Give line:** Let a little line slip through your hand so the fly stays on target."],
    ["**Senken:** Die Spitze senken, während die Schnur landet.", "**Lower:** Lower the tip as the line lands."]])}
  ${p("Je früher du schwenkst, desto weiter vorne in der Schnur liegt der Bogen ([Sexyloops](sxreach)).",
    "The earlier you reach, the further down the line the curve lies ([Sexyloops](sxreach)).")}
  ${p("**Typischer Fehler:** Die Fliege wird vom Ziel weggezogen. Abhilfe: beim Schwenken Schnur nachgeben ([Orvis](oslack)). Mit einer Keulenschnur klappt es schlechter, wenn schon dünne Laufschnur außerhalb der Spitze ist ([Sexyloops](sxreach)).",
    "**Typical mistake:** The fly is pulled off target. Fix: give line as you reach ([Orvis](oslack)). With a weight-forward line it works less well when thin running line is already outside the tip ([Sexyloops](sxreach)).")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="wiggle" hidden>
  ${h("Schlangenwurf", "S-cast")}
  <p class="spy-fly">${md(T("**Am besten für:** eine freie Drift, auch stromab. Für die meisten Situationen mit **Trockenfliege** hilft er wenig, weil die lose Schnur vor allem in der Fliegenschnur liegt ([Fly Fisherman](ffdrag)).", "**Best for:** a free drift, also downstream. For most **dry-fly** situations it helps little, because the slack ends up mostly in the fly line ([Fly Fisherman](ffdrag))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rute oder Schnurklasse nennen die Anleitungen nicht. Es kommt auf das Wackeln der Rutenspitze an, nicht auf die Ausrüstung.", "**Rod and line:** The guides name no particular rod or line weight. What matters is wiggling the rod tip, not the gear."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=8UNsuRi-pio&t=100s"])}
  ${p("Legt die Schnur in S-Bögen aufs Wasser. Das Ziel ist dasselbe wie beim Reach Cast, die Fliege soll frei treiben. Anders als der Reach Cast geht er auch stromab. ([Sexyloops](sxwrig), [Sexyloops](sxreach))",
    "Lays the line on the water in S-curves. The aim is the same as with the reach cast: the fly should drift freely. Unlike the reach cast it also works downstream. ([Sexyloops](sxwrig), [Sexyloops](sxreach))")}
  ${list("ol", [
    ["**Wurf:** Normaler Überkopfwurf, Rute stoppen.", "**Cast:** Normal overhead cast, stop the rod."],
    ["**Wackeln:** Während die Schnur schießt, die Spitze seitlich hin und her bewegen.", "**Waggle:** As the line shoots, waggle the tip from side to side."],
    ["**Senken:** Rute senken, die Schnur landet in Bögen.", "**Lower:** Lower the rod, the line lands in curves."]])}
  ${p("Früh gewackelt liegen die Bögen nah an der Fliege, spät gewackelt nah an der Rute. Große Ausschläge geben wenige große Bögen, kleine geben viele kleine. ([Sexyloops](sxwrig))",
    "Waggle early and the curves lie near the fly, waggle late and they lie near the rod. Big waggles give a few large curves, small ones give many small curves. ([Sexyloops](sxwrig))")}
  ${p("**Typischer Fehler:** keine Schnur schießen lassen. Dann springt die Fliege zurück und alles liegt durcheinander. ([Sexyloops](sxwrig))",
    "**Typical mistake:** not shooting line. Then the fly bounces back and everything ends up in a tangle. ([Sexyloops](sxwrig))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="tuck" hidden>
  ${h("Tuck Cast", "Tuck cast")}
  <p class="spy-fly">${md(T("**Am besten für:** beschwerte **Nymphe** ([Fly Fisherman](fftuck), [Orvis](onymph)).", "**Best for:** a weighted **nymph** ([Fly Fisherman](fftuck), [Orvis](onymph))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rute oder Schnurklasse nennen die Anleitungen nicht. Zum Nymphenfischen werden oft längere Ruten von 9 bis 11 Fuß bevorzugt, und dort ist der Tuck Cast der übliche Wurf stromauf ([TFO](tfonymph)). Kurze Ruten tun sich mit schweren Nymphen unter dem Bissanzeiger schwer ([California Fly Fisher](cffshort)).", "**Rod and line:** The guides name no particular rod or line weight. Nymph anglers often prefer longer rods of 9 to 11 ft, and there the tuck cast is the usual upstream cast ([TFO](tfonymph)). Short rods struggle with heavy nymphs under an indicator ([California Fly Fisher](cffshort))."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=Yy4FptzL94A"])}
  ${p("Bringt eine beschwerte Nymphe schnell auf Tiefe: Die Fliege taucht zuerst ein, Vorfach und Schnur fallen danach. So hat sie mehr Zeit zum Sinken. Vor allem für Würfe gerade stromauf in schnellem Wasser. ([Fly Fisherman](fftuck), [Orvis](onymph))",
    "Gets a weighted nymph down fast: the fly enters the water first, the leader and line fall afterwards. That gives it more time to sink. Mainly for casts straight upstream in fast water. ([Fly Fisherman](fftuck), [Orvis](onymph))")}
  ${list("ol", [
    ["**Vorwurf:** gerade über Kopf, Daumen oben, Handgelenk in einer Linie zum Ziel.", "**Forward cast:** straight overhead, thumb on top, wrist in line with the target."],
    ["**Hoher Stopp:** Direkt nach dem Krafteinsatz höher stoppen als sonst. Der Stopp ist ein kurzes, scharfes Zudrücken: Die beiden letzten Finger ziehen, der Daumen drückt.", "**High stop:** Stop higher than normal right after the power stroke. The stop is a short, sharp squeeze: the last two fingers pull while the thumb pushes."],
    ["**Absenken:** Im Stopp das Handgelenk etwa 30° unter die Waagerechte abkippen. Die Fliege trifft vor Schnur und Vorfach aufs Wasser.", "**Drop:** At the stop, drop the wrist about 30° below horizontal. The fly hits the water before the line and leader."],
    ["**Kontakt:** Die Nymphe schlägt unter dem Vorfach durch. Die Spitze oben lassen, damit du Kontakt zur Fliege hast.", "**Contact:** The nymph tucks under the leader. Keep the tip up so you stay in contact with the fly."]])}
  ${cite(["fftuck", "Fly Fisherman"], ["onymph", "Orvis"])}
  ${p("**Typischer Fehler:** Die Rute kippt zur Seite. Dann schwingt die Nymphe seitlich aus, und zwischen Spitze und Fliege entsteht lose Schnur. Abhilfe: Daumen und Knöchel flach und gerade über Kopf führen. ([Fly Fisherman](fftuck))",
    "**Typical mistake:** The rod cants to the side. Then the nymph swings out sideways and slack forms between the tip and the fly. Fix: move your thumb and knuckles flat and straight overhead. ([Fly Fisherman](fftuck))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="steeple" hidden>
  ${h("Steeple Cast", "Steeple cast")}
  <p class="spy-fly">${md(T("**Am besten für:** **Trockenfliege**, sie wird hinten nicht nass. Auch zwei beschwerte **Nymphen** lassen sich so leichter abheben ([Fly Fishing the Sierra](sierra)).", "**Best for:** **dry fly**, it doesn't get wet behind you. Two weighted **nymphs** are also easier to pick up this way ([Fly Fishing the Sierra](sierra))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rute oder Schnurklasse nennen die Anleitungen nicht. Mit einer längeren Rute bleibt der Rückwurf leichter über den Büschen ([MidCurrent](mcsmall)). Weit wirft man damit nicht, meist nicht mehr als etwa 9 m ([Fly Fishing the Sierra](sierra2)).", "**Rod and line:** The guides name no particular rod or line weight. A longer rod keeps the back cast above the bushes more easily ([MidCurrent](mcsmall)). It doesn't go far, usually no more than about 9 m ([Fly Fishing the Sierra](sierra2))."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=yxpz-rO9Dbc"])}
  ${p("Ein hoher, fast senkrechter Rückwurf für den Fall, dass hinter dir kein Platz ist, etwa vor einem Steilufer oder Gebüsch. Auch vom Driftboot aus nützlich. Nur für kurze Würfe. ([Sexyloops](sxsteep), [Fly Fisherman](ffsit), [MidCurrent](mcsteep))",
    "A high, almost vertical back cast for when there is no room behind you, for example in front of a steep bank or bushes. Also useful from a drift boat. Short casts only. ([Sexyloops](sxsteep), [Fly Fisherman](ffsit), [MidCurrent](mcsteep))")}
  ${list("ol", [
    ["**Start:** Spitze tief. Die Hand so drehen, dass die Rolle oben und der Daumen unten ist.", "**Start:** Tip low. Turn your hand so the reel is on top and the thumb underneath."],
    ["**Hoch:** Die Spitze fast senkrecht nach oben treiben, Stopp bei 12 Uhr.", "**Up:** Drive the tip almost straight up, stop at 12 o'clock."],
    ["**Drift:** Kurz bevor sich die Schnur oben streckt, den Arm etwas senken und die Hand drehen, bis der Daumen hinter der Rute liegt. Dieser Schritt ist entscheidend.", "**Drift:** Just before the line straightens overhead, lower your arm slightly and turn your hand until the thumb is behind the rod. This step is critical."],
    ["**Vorwurf:** nach vorne, eher hoch gezielt.", "**Forward cast:** forward, aimed rather high."]])}
  ${p("Der Steeple Cast ist eine bewusste Ausnahme von der Regel, dass Rückwurf und Vorwurf etwa 180° auseinanderliegen ([Sexyloops](sxtail)).",
    "The steeple cast is a deliberate exception to the rule that the back cast and forward cast lie about 180° apart ([Sexyloops](sxtail)).")}
  ${p("**Typische Fehler:** zu weit werfen, dann erwischt der Wind die Schnur. Und zu viele Leerwürfe, das ermüdet den Arm. ([MidCurrent](mcsteep))",
    "**Typical mistakes:** casting too far, so the wind catches the line. And too many false casts, which tire your arm. ([MidCurrent](mcsteep))")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="curve" hidden>
  ${hb("Kurvenwurf", "Curve cast")}
  <p class="spy-fly">${md(T("**Am besten für:** um Hindernisse wie Steine, Äste oder Seerosen herum ([Fly Fisherman](ffcurve), [Orvis](ocurve)), und damit die Fliege vor dem Vorfach ankommt und der Fisch keine Schnur sieht ([Sexyloops](slcurved)). Mit **Streamer** zum Einstrippen am Ufer entlang ([Orvis](ocurve)).", "**Best for:** getting around obstacles such as rocks, branches or lily pads ([Fly Fisherman](ffcurve), [Orvis](ocurve)), and so the fly arrives before the leader and the fish doesn't see the line ([Sexyloops](slcurved)). With a **streamer**, for stripping it back along the bank ([Orvis](ocurve))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rute oder Schnurklasse nennen die Anleitungen nicht. Wichtiger ist ein passendes Vorfach ([Sexyloops](slcurved)).", "**Rod and line:** The guides name no particular rod or line weight. A suitable leader matters more ([Sexyloops](slcurved))."))}</p>
  ${vid(["Video", "Video", "https://www.youtube.com/watch?v=LYid1Jb9KfY&t=43s"])}
  ${p("Die Schnur landet mit einem Bogen, das Ende hakt seitlich ab, im Extremfall bis etwa 90°. Für Rechtshänder ist der Bogen nach links der leichtere. Grundregel: Die Schnur läuft weiter in die Richtung, in die sich die Rutenspitze zuletzt bewegt. ([Fly Fisherman](ffcurve))",
    "The line lands in a curve with the end hooking to the side, at most up to about 90°. For right-handers the curve to the left is the easier one. The rule: the line keeps going in the direction the rod tip last moved. ([Fly Fisherman](ffcurve))")}
  ${list("ol", [
    ["**Ebene:** Seitwurf, die Rute zwischen 45° und 90° zur Seite gekippt, die Schlaufe läuft etwa waagerecht ([The New Fly Fisher](nff), [Sexyloops](slover)).", "**Plane:** Side cast, the rod tilted between 45° and 90° to the side, the loop running roughly horizontal ([The New Fly Fisher](nff), [Sexyloops](slover))."],
    ["**Zu viel Kraft:** spät und plötzlich beschleunigen, die Schlaufe muss überladen sein ([Sexyloops](slover)).", "**Too much power:** accelerate late and suddenly; the loop has to be overpowered ([Sexyloops](slover))."],
    ["**Harter Stopp:** abrupt stoppen und die Rute dort halten. Ein kurzer Zug, kurz bevor sich die Schnur streckt, oder ein Zurückschnappen der Spitze verstärkt den Effekt ([The New Fly Fisher](nff), [Sexyloops](slcurved)).", "**Hard stop:** stop abruptly and hold the rod there. A short haul just before the line straightens, or flicking the tip back, makes it stronger ([The New Fly Fisher](nff), [Sexyloops](slcurved))."],
    ["**Umschlagen:** Das Schnurende schlägt nach links um ([Sexyloops](slcurved), [Orvis](ocurve)).", "**Kick:** The end of the line kicks over to the left ([Sexyloops](slcurved), [Orvis](ocurve))."]])}
  ${p("**Mit dem Handgelenk:** Das geht auch über Kopf. Genau im Stopp die Hand kurz und scharf drehen, wie beim Eindrehen einer Glühbirne über dir, dazu etwas mehr Kraft. Die Schlaufe dreht sich mit. ([Orvis](ocurve), [Fly Fisherman](ffsit), [Fly Fisherman](ffcurve))",
    "**With the wrist:** This also works overhead. Right at the stop, turn your hand briefly and sharply, like screwing in a light bulb above you, with a little more power. The loop turns with it. ([Orvis](ocurve), [Fly Fisherman](ffsit), [Fly Fisherman](ffcurve))")}
  ${p("**Bogen nach rechts:** Für Rechtshänder deutlich schwerer. Ein Weg ist ein Seitwurf mit zu wenig Kraft, dann hakt die Schlaufe nach rechts ([Orvis](ocurve), [Sexyloops](slcurved)). Andere halten das für keinen echten Kurvenwurf, weil die Schlaufe nur zusammenfällt. Sie werfen über die andere Schulter, quer vor dem Körper oder mit der Schnurhand ([Fly Fisherman](ffcurve), [Fly Fisherman](ffsit)).",
    "**Curve to the right:** Much harder for right-handers. One way is a side cast with too little power, so the loop hooks right ([Orvis](ocurve), [Sexyloops](slcurved)). Others don't count that as a real curve cast because the loop just collapses. They cast over the opposite shoulder, across the body or with the line hand ([Fly Fisherman](ffcurve), [Fly Fisherman](ffsit)).")}
  ${p("**Typische Fehler:** Während des überladenen Schlags Schnur schießen lassen, dann bleibt das Umschlagen aus ([Sexyloops](slcurved)). Die Spitze nach unten zum Wasser führen: Hand und Griff bleiben etwa auf einer Höhe ([Fly Fisherman](ffcurve)). Zum Üben mit nur 4 bis 5 m Schnur anfangen, eine schwerere Fliege und ein kürzeres Vorfach helfen ([Sexyloops](slover)).",
    "**Typical mistakes:** Shooting line during the overpowered stroke, which kills the kick ([Sexyloops](slcurved)). Driving the tip down toward the water: keep your hand and the grip at about the same height ([Fly Fisherman](ffcurve)). To practise, start with only 4 to 5 m of line; a heavier fly and a shorter leader help ([Sexyloops](slover)).")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="para" hidden>
  ${hb("Parachute Cast", "Parachute cast")}
  <p class="spy-fly">${md(T("**Am besten für:** **Trockenfliege**, die stromab so natürlich wie möglich treiben soll ([Orvis](oslack)).", "**Best for:** a **dry fly** that should drift downstream as naturally as possible ([Orvis](oslack))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rute oder Schnurklasse nennen die Anleitungen nicht. Für Trockenfliegen sind leichte Klassen von 2 bis 5 üblich ([Orvis](oukl)).", "**Rod and line:** The guides name no particular rod or line weight. For dry flies light 2 to 5 weights are usual ([Orvis](oukl))."))}</p>
  ${vid(["Video: Parachute", "Video: parachute", "https://www.youtube.com/watch?v=oIqvVH5hpDU&t=32s"], ["Pile Cast", "pile cast", "https://www.youtube.com/watch?v=oIqvVH5hpDU&t=83s"])}
  ${p("Für Würfe stromab, über Kehrwasser und wechselnde Strömungen: Die Fliege landet mit viel loser Schnur und treibt so lange frei. ([Orvis](oslack), [Orvis](o207), [MidCurrent](mcpilec))",
    "For downstream casts, back eddies and conflicting currents: the fly lands with plenty of slack and drifts freely for a long time. ([Orvis](oslack), [Orvis](o207), [MidCurrent](mcpilec))")}
  ${p("**Name:** Viele nennen ihn auch Pile Cast und meinen denselben Wurf ([Orvis](oslack), [MidCurrent](mcpilec)). Andere trennen die beiden: Beim Parachute bleibt die Rute oben und sinkt erst mit der Drift, beim Pile wird die Spitze sofort heruntergezogen ([Orvis](o207), [Fly Fishing the Sierra](sierrapara), [Sexyloops](slpara)). Die Animation zeigt den Parachute.",
    "**Name:** Many also call it the pile cast and mean the same cast ([Orvis](oslack), [MidCurrent](mcpilec)). Others keep them apart: in the parachute the rod stays up and only comes down with the drift; in the pile the tip is pulled down at once ([Orvis](o207), [Fly Fishing the Sierra](sierrapara), [Sexyloops](slpara)). The animation shows the parachute.")}
  ${list("ol", [
    ["**Vorwurf:** normaler Überkopfwurf, aber hoch stoppen ([Fly Fishing the Sierra](sierrapara)).", "**Forward cast:** a normal overhead cast, but stop high ([Fly Fishing the Sierra](sierrapara))."],
    ["**Oben lassen:** Die Rute bleibt im Stopp stehen, die Spitze fast senkrecht ([Sexyloops](slpara), [Fly Fishing the Sierra](sierrapara)).", "**Keep it up:** The rod stays where it stopped, the tip almost vertical ([Sexyloops](slpara), [Fly Fishing the Sierra](sierrapara))."],
    ["**Fallschirm:** Die Schnur streckt sich und sinkt sanft aufs Wasser. Zwischen Spitze und Wasser hängt ein Bauch Schnur ([Sexyloops](slpara), [Orvis](o207)).", "**Parachute:** The line straightens and sinks gently to the water. A belly of line hangs between the tip and the water ([Sexyloops](slpara), [Orvis](o207))."],
    ["**Mitgehen:** Während die Fliege stromab treibt, die Spitze langsam senken und auf die Fliege gerichtet halten ([Fly Fishing the Sierra](sierrapara)). Für noch mehr Schnur den Arm nach dem Stopp nach vorne strecken ([Sexyloops](slpara)).", "**Follow:** As the fly drifts downstream, lower the tip slowly and keep it pointed at the fly ([Fly Fishing the Sierra](sierrapara)). For even more line, extend your arm after the stop ([Sexyloops](slpara))."]])}
  ${p("**Variante Pile Cast:** flacher Rückwurf, Vorwurf hoch gezielt und nicht überladen, dann gleich nach dem Stopp die Spitze rasch bis zum Wasser senken. Die Schnur fällt in einem Haufen vor dir ([MidCurrent](mcpilec), [Fly Fisherman](ffmahler)). Der Pile passt eher zu längeren Würfen stromab, der Parachute zu ganz nahen Fischen ([Fly Fishing the Sierra](sierrapara)).",
    "**Pile cast variant:** low back cast, forward cast aimed high and not overpowered, then right after the stop lower the tip quickly to the water. The line falls in a heap in front of you ([MidCurrent](mcpilec), [Fly Fisherman](ffmahler)). The pile suits longer downstream casts, the parachute very close fish ([Fly Fishing the Sierra](sierrapara)).")}
  ${p("**Typische Fehler:** zu viel lose Schnur ausbringen. Besser gleich weniger, zur Not hilft ein Rollwurf ([Sexyloops](slpile)). Den Vorwurf nicht überladen ([Fly Fisherman](ffmahler)). Bei Wind ist der Wurf schwer zu kontrollieren und ungenau ([MidCurrent](mcpilec)).",
    "**Typical mistakes:** putting out too much slack. Better to use less from the start; a roll cast helps in a pinch ([Sexyloops](slpile)). Don't overpower the forward cast ([Fly Fisherman](ffmahler)). In wind the cast is hard to control and inaccurate ([MidCurrent](mcpilec)).")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="slack" hidden>
  ${hb("Slack-Leader-Wurf", "Slack-leader cast")}
  <p class="spy-fly">${md(T("**Am besten für:** **Trockenfliege**, am leichtesten mit stark gehechelten Mustern ([Fly Fisherman](ffdrag), [Fly Fisherman](ffhdrag)). Vor allem in langsamem Wasser mit steigenden Fischen ([Fly Fisherman](ffhdrag)).", "**Best for:** a **dry fly**, easiest with heavily hackled patterns ([Fly Fisherman](ffdrag), [Fly Fisherman](ffhdrag)). Above all in slow water with rising fish ([Fly Fisherman](ffhdrag))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rute oder Schnurklasse nennen die Anleitungen nicht. An kleinen Gewässern bremsen eine lange Rute um 10 Fuß und ein Vorfach ab 9 Fuß das Schleppen der Fliege besser als kurze Ruten von 7 bis 8 Fuß ([Fly Fisherman](ffsmallrod)).", "**Rod and line:** The guides name no particular rod or line weight. On small water a long rod of about 10 ft with a leader of 9 ft or more reduces drag better than short 7 to 8 ft rods ([Fly Fisherman](ffsmallrod))."))}</p>
  ${p("Die lose Schnur landet im Vorfach, nicht in der Fliegenschnur, und die Fliege trotzdem genau am Ziel ([MidCurrent](mcslack), [Fly Fisherman](ffdrag)). Ein Vorfach von etwa 3,6 m passt so in einen Kreis von knapp einem Meter ([Fly Fisherman](ffdrag)).",
    "The slack lands in the leader, not in the fly line, and the fly still lands right on target ([MidCurrent](mcslack), [Fly Fisherman](ffdrag)). A leader of about 3.6 m fits into a circle of just under a metre this way ([Fly Fisherman](ffdrag)).")}
  ${list("ol", [
    ["**Hoch zielen:** Vorwurf erhöht, mit weiter Schlaufe ([MidCurrent](mcslack), [Fly Fisherman](ffdrag)).", "**Aim high:** an elevated forward cast with a wide loop ([MidCurrent](mcslack), [Fly Fisherman](ffdrag))."],
    ["**Weich:** die Kraft sanft einsetzen ([MidCurrent](mcslack)).", "**Soft:** apply the power smoothly ([MidCurrent](mcslack))."],
    ["**Stopp:** Je höher du stoppst, desto mehr Wellen ([MidCurrent](mcslack)).", "**Stop:** The higher you stop, the more waves ([MidCurrent](mcslack))."],
    ["**Senken:** Gleich nach dem Stopp die Spitze bis aufs Wasser senken. Schnurspitze und Vorfach fallen senkrecht und landen in Wellen ([MidCurrent](mcslack)).", "**Lower:** Right after the stop, drop the tip to the water. The line tip and leader fall straight down and land in waves ([MidCurrent](mcslack))."]])}
  ${p("Ein flacher Rückwurf ist nicht nötig ([MidCurrent](mcslack)). Ein paar seitliche Wackler der Spitze bringen zusätzlich lose Schnur in die Fliegenschnur ([Fly Fisherman](ffdrag)). Zielt der Vorwurf hoch genug, wird daraus ein Stack Cast ([MidCurrent](mcslack)).",
    "A low back cast is not needed ([MidCurrent](mcslack)). A few side-to-side waggles of the tip add slack to the fly line as well ([Fly Fisherman](ffdrag)). Aim the forward cast high enough and it becomes a stack cast ([MidCurrent](mcslack)).")}
  ${p("**Typische Fehler:** schnell werfen und hart stoppen, dann springt die Schnur zurück. Die Rute oben lassen: Dann sackt die Schnur an der Spitze zurück und zieht die Wellen gerade. ([MidCurrent](mcslack)) Bei Wind wird er ungenau, in schnellem Wasser setzt sich das Vorfach zu langsam ([Fly Fisherman](ffdrag)).",
    "**Typical mistakes:** casting fast and stopping hard, so the line recoils. Keeping the rod up: the line at the tip sags back and pulls the waves straight. ([MidCurrent](mcslack)) In wind it gets inaccurate, and in fast water the leader settles too slowly ([Fly Fisherman](ffdrag)).")}
  ${srcs()}
  </section>
  <section class="spy-detail" data-casts="inv" hidden>
  ${hb("Umgedrehte Schlaufe", "Inverted loop")}
  <p class="spy-fly">${md(T("**Am besten für:** **Trockenfliege** auf kurze bis mittlere Distanz ([Sexyloops](slinv)), unter Büsche und tief hängende Äste ([Fly Fisherman](ffsit)).", "**Best for:** a **dry fly** at short to medium range ([Sexyloops](slinv)), under bushes and low-hanging branches ([Fly Fisherman](ffsit))."))}</p>
  <p class="spy-fly">${md(T("**Rute und Schnur:** Eine bestimmte Rute oder Schnurklasse nennen die Anleitungen nicht. Er ist für enge Stellen unter Bäumen und an kleinen Bächen gedacht ([Sexyloops](slunderhand)). Dort sind kurze Ruten von 7,5 bis 8 Fuß handlicher ([Orvis](oukl)).", "**Rod and line:** The guides name no particular rod or line weight. It is meant for tight spots under trees and on small streams ([Sexyloops](slunderhand)). There short rods of 7.5 to 8 ft are handier ([Orvis](oukl))."))}</p>
  ${p("Die Schlaufe rollt kopfüber ab: Der Schenkel mit der Fliege läuft unten, knapp über dem Wasser. So kommt die Fliege unter Büsche und tief hängende Äste ([Fly Fisherman](ffsit), [Sexyloops](slunderhand)). Selbst wenn die Schlaufe den Ast streift, rutscht die Fliege oft darunter durch. Oft wird er als Abwandlung des Seitwurfs geworfen und heißt auch Pendulum Cast. ([Sexyloops](slunderhand))",
    "The loop unrolls upside down: the leg with the fly travels underneath, just above the water. That gets the fly under bushes and low-hanging branches ([Fly Fisherman](ffsit), [Sexyloops](slunderhand)). Even if the loop touches the branch, the fly often kicks underneath. It is often thrown as a variation of the side cast and is also called the pendulum cast. ([Sexyloops](slunderhand))")}
  ${list("ol", [
    ["**Rückwurf:** flach, sonst klappt es nicht ([Sexyloops](slpend)).", "**Back cast:** low, otherwise it won't work ([Sexyloops](slpend))."],
    ["**Vorwurf:** Die Hand läuft auf einer nach unten gewölbten Bahn, sie sinkt und kommt wieder hoch ([Fly Fisherman](ffsit)). Die Spitze läuft dabei fast waagerecht ([Sexyloops](slpend)).", "**Forward cast:** Your hand moves on a path that sags downward, dropping and coming back up ([Fly Fisherman](ffsit)). The tip travels almost level ([Sexyloops](slpend))."],
    ["**Haken:** Am Ende hakt die Spitze kurz nach oben, dann kräftig stoppen ([Sexyloops](slpend), [Sexyloops](slunderhand)).", "**Hook:** At the end the tip hooks up briefly, then stop firmly ([Sexyloops](slpend), [Sexyloops](slunderhand))."],
    ["**Kopfüber:** Die Schlaufe rollt unter der Rutenspitze ab, die Fliege etwa 30 cm über dem Wasser ([Sexyloops](slunderhand), [Fly Fisherman](ffsit)).", "**Upside down:** The loop unrolls beneath the rod tip, the fly about 30 cm above the water ([Sexyloops](slunderhand), [Fly Fisherman](ffsit))."]])}
  ${p("Je kleiner die Senke in der Bahn, desto enger die Schlaufe ([Sexyloops](slunderhand)). Für weite Würfe taugt er wenig ([Sexyloops](slinv)).",
    "The smaller the dip in the path, the tighter the loop ([Sexyloops](slunderhand)). It is not much use for long casts ([Sexyloops](slinv)).")}
  ${srcs()}
  </section>
  </div>


  ${h("Grundlagen", "Basics")}
  ${fig("basics", "Grundprinzip · Stopps, Pause, Schlaufe", "Basic principle · stops, pause, loop")}
  ${list("ul", [
    ["**Gerade Bahn:** Die Rutenspitze läuft möglichst gerade, die Schnur folgt ihr. Je gerader die Bahn, desto enger die Schlaufe. Läuft sie im Bogen, öffnet sich die Schlaufe. ([Sexyloops](sxess), [Orvis](orod))",
      "**Straight path:** The rod tip travels as straight as possible and the line follows it. The straighter the path, the tighter the loop. If it travels in an arc, the loop opens. ([Sexyloops](sxess), [Orvis](orod))"],
    ["**Beschleunigen und stoppen:** Die Rute biegt sich und wird dann abrupt gestoppt, zweimal pro Wurf. Erst der Stopp formt die Schlaufe. ([Orvis](orod), [FFI](ffi))",
      "**Accelerate and stop:** The rod bends and then stops abruptly, twice per cast. The stop is what forms the loop. ([Orvis](orod), [FFI](ffi))"],
    ["**Pause:** Nach dem Rückwurf warten, bis die Schnur hinten fast gestreckt ist. Gehst du zu früh nach vorne, knallt es wie eine Peitsche. ([Orvis](opause), [Sexyloops](sxback))",
      "**Pause:** After the back cast, wait until the line is almost straight behind you. Go forward too early and it cracks like a whip. ([Orvis](opause), [Sexyloops](sxback))"],
    ["**Wurfebene:** Die gerade Bahn kann in jedem Winkel um den Körper liegen, senkrecht über dem Kopf oder mehr zur Seite ([Orvis](opause)). Leicht zur Seite gekippt lädt sich die Rute oft leichter als genau senkrecht ([Fly Fisherman](ffjaw)).",
      "**Casting plane:** The straight path can lie at any angle around your body, straight overhead or more to the side ([Orvis](opause)). Tilted slightly to the side, the rod often loads more easily than straight vertical ([Fly Fisherman](ffjaw))."],
    ["**Schlaglänge und Handgelenk:** Kurzer Wurf, kurzer Schlag. Langer Wurf, langer Schlag und größerer Winkel ([Gink & Gasoline](ggess), [Sexyloops](sxtail), [MidCurrent](mc5)). Kurze, genaue Würfe darfst du aus dem Handgelenk machen. Je mehr Schnur draußen ist, desto mehr bewegt sich der Unterarm, und die Schulter wird zum Drehpunkt ([Fly Fisherman](ffangle)). Die Hand führt die Rute nach vorne, gedreht wird erst spät zum Stopp hin ([Epic](epic)).",
      "**Stroke length and wrist:** Short cast, short stroke. Long cast, long stroke and a wider arc ([Gink & Gasoline](ggess), [Sexyloops](sxtail), [MidCurrent](mc5)). Short, accurate casts can come from the wrist. The more line is out, the more the forearm moves and the shoulder becomes the pivot ([Fly Fisherman](ffangle)). The hand leads the rod forward and the rotation comes late, towards the stop ([Epic](epic))."],
    ["**Typische Fehler dabei:** Zu viel Drehung und zu wenig Weg der Hand geben runde, offene Schlaufen ([Gink & Gasoline](ggess)). Ist der Schlag oder der Winkel für die Schnurlänge zu kurz, kreuzt sich die Schlaufe (Tailing Loop) ([Epic](epic), [Sexyloops](sxtail)).",
      "**Typical faults:** Too much rotation and too little hand travel give round, open loops ([Gink & Gasoline](ggess)). If the stroke or the arc is too short for the length of line, the loop crosses itself (tailing loop) ([Epic](epic), [Sexyloops](sxtail))."],
    ["**Wenig Running Line draußen:** Bei Schusskopf und Schnüren mit kurzem Kopf liegt vor dem letzten Vorwurf nur ein kurzes Stück der dünnen Running Line vor dem Spitzenring, meist etwa 60 cm bis knapp 2 m. Die dünne Running Line kann den schweren Kopf nicht umdrehen: Mit zu viel Überhang streckt sich die Schlaufe nicht mehr, und du wedelst mit der Rute, ohne dass sich der Kopf richtig bewegt. Ohne Überhang läuft dagegen beim Doppelzug die Verbindung in den Spitzenring. Mit langen Köpfen und WF-Schnüren darf beim Leerwurf mehr Running Line draußen sein, dann aber mit enger, schneller Schlaufe und Zug beim Stopp. Mit Schusskopf: Kopf strecken, aufnehmen, kaum Leerwürfe, schießen ([Manic](manicsh), [Sexyloops](sxsh), [Sexyloops](sxover), [Salt Water Sportsman](swsover), [Fishing Megastore](fmssh)).",
      "**Little running line outside:** With a shooting head or a short-head line, only a short piece of the thin running line sits outside the tip ring before the final false cast, usually about 60 cm to just under 2 m. The thin running line can't turn over the heavy head: with too much overhang the loop no longer straightens, and you wave the rod about while the head barely moves. With no overhang, the connection runs into the tip ring when you double haul. With long heads and WF lines you can false cast with more running line out, but then with a tight, fast loop and a haul at the stop. With a shooting head: straighten the head, pick it up, hardly any false casts, shoot ([Manic](manicsh), [Sexyloops](sxsh), [Sexyloops](sxover), [Salt Water Sportsman](swsover), [Fishing Megastore](fmssh))."],
    ["**Keine lose Schnur:** Vor dem Abheben die Spitze tief halten und lose Schnur einholen. ([FFI](fpuld), [Sexyloops](sxess))",
      "**No slack:** Keep the tip low and take in slack before you lift. ([FFI](fpuld), [Sexyloops](sxess))"]])}
  ${p("Die Uhrzeiten beschreiben die Rute von der Seite gesehen: 12 Uhr ist senkrecht, 10:30 steht schräg nach vorne. ([FFI](fpuld))",
    "The clock positions describe the rod seen from the side: 12 o'clock is vertical, 10:30 points diagonally forward. ([FFI](fpuld))")}

  ${h("Welcher Wurf wann", "Which cast when")}
  ${table([["Wurf", "Cast"], ["Wozu", "What for"], ["Platz hinten", "Room behind"], ["Die Schnur landet", "The line lands"]], [
    [["Überkopfwurf", "Overhead cast"], ["Grundwurf: Fliege leise abheben und am Ziel ablegen", "Basic cast: lift the fly quietly and lay it down on target"], ["nötig", "needed"], ["gestreckt", "straight"]],
    [["Leerwurf", "False cast"], ["Fliege trocknen, Richtung ändern, Entfernung abschätzen", "Dry the fly, change direction, judge distance"], ["nötig", "needed"], ["gar nicht, sie bleibt in der Luft", "not at all, it stays in the air"]],
    [["Doppelzug", "Double haul"], ["mehr Schnurtempo für Wind, große Fliegen, weite Würfe", "more line speed for wind, big flies, long casts"], ["nötig", "needed"], ["gestreckt und weiter", "straight and further"]],
    [["Seitwurf", "Side cast"], ["unter Ästen hindurch, bei scheuen Fischen und Wind", "under branches, for wary fish and in wind"], ["flach zur Seite", "low to the side"], ["gestreckt und weich", "straight and soft"]],
    [["Ovalwurf", "Oval cast"], ["schwere Fliegen, zwei Nymphen, Bissanzeiger, Sinkschnüre, Wind von der Wurfhandseite", "heavy flies, two nymphs, indicators, sinking lines, wind from your casting-arm side"], ["flach zur Seite", "low to the side"], ["mit weiter Schlaufe, ohne Verheddern", "with a wide loop, without tangles"]],
    [["Reach Cast", "Reach cast"], ["quer über die Strömung, die Fliege treibt länger frei", "across the current, the fly drifts freely for longer"], ["nötig", "needed"], ["stromauf der Fliege", "upstream of the fly"]],
    [["Schlangenwurf", "S-cast"], ["lose Schnur für eine freie Drift, auch stromab", "slack for a free drift, also downstream"], ["nötig", "needed"], ["in Bögen", "in curves"]],
    [["Tuck Cast", "Tuck cast"], ["beschwerte Nymphe schnell auf Tiefe, stromauf in schnellem Wasser", "get a weighted nymph down fast, upstream in fast water"], ["nötig", "needed"], ["Fliege zuerst, Vorfach darauf", "fly first, leader on top"]],
    [["Steeple Cast", "Steeple cast"], ["Busch oder Steilufer direkt hinter dir", "bush or steep bank right behind you"], ["nach oben", "upward"], ["gestreckt, nur kurz", "straight, short casts only"]],
    [["Kurvenwurf{adv}", "Curve cast{adv}"], ["um Steine und Äste herum, die Fliege kommt vor dem Vorfach an", "around rocks and branches, the fly arrives before the leader"], ["flach zur Seite", "low to the side"], ["im Bogen, das Ende hakt ab", "in a curve, the end hooks"]],
    [["Parachute Cast{adv}", "Parachute cast{adv}"], ["stromab, Kehrwasser, ganz nahe Fische", "downstream, back eddies, very close fish"], ["nötig", "needed"], ["mit einem Bauch zwischen Spitze und Wasser", "with a belly between the tip and the water"]],
    [["Slack-Leader-Wurf{adv}", "Slack-leader cast{adv}"], ["genau treffen und trotzdem loses Vorfach, langsames Wasser", "accurate yet with a slack leader, slow water"], ["nötig", "needed"], ["gerade, das Vorfach in Wellen", "straight, the leader in waves"]],
    [["Umgedrehte Schlaufe{adv}", "Inverted loop{adv}"], ["unter Büsche und tief hängende Äste", "under bushes and low-hanging branches"], ["flach", "low"], ["kopfüber abgerollt, unter dem Ast", "unrolled upside down, under the branch"]]])}
  ${p("Quellen in der Anleitung zum jeweiligen Wurf: im Player oben auswählen. **Reihenfolge zum Lernen:** Erst müssen Überkopfwurf und Schnurschießen sicher sitzen, dann kommt der Doppelzug ([Orvis](odh)).",
    "Sources are in the guide to each cast: select it in the player above. **Learning order:** the overhead cast and shooting line must be consistent first, then comes the double haul ([Orvis](odh)).")}
  ${p("**Bei Wind** ([Fly Fisherman](ffwind), [Sexyloops](sxwind)):", "**In wind** ([Fly Fisherman](ffwind), [Sexyloops](sxwind)):")}
  ${list("ul", [
    ["**Von hinten:** kurzer Rückwurf, vorne mehr Schnur schießen lassen. Schwere Fliegen kommen schnell nach vorne, pass auf deinen Kopf auf.", "**From behind:** short back cast, shoot more line on the forward cast. Heavy flies come forward fast, so watch your head."],
    ["**Von vorne:** tief abheben, den Rückwurf nach oben kippen, vorne eine enge Schlaufe leicht nach unten werfen und kräftiger ziehen. Nicht versuchen, unter dem Wind durchzuwerfen.", "**In your face:** low pick-up, tilt the back cast up, throw a narrow forward loop aimed slightly down and haul harder. Don't try to cast under the wind."],
    ["**Von der Wurfhandseite:** Seitwurf, damit die Schnur etwa eine Rutenlänge vom Körper bleibt, oder quer vor dem Körper werfen. Auch der Ovalwurf hilft hier ([Gink & Gasoline](ggbel)).", "**From your casting-arm side:** side cast so the line stays about a rod length from your body, or cast across your body. The oval cast also helps here ([Gink & Gasoline](ggbel))."],
    ["**Von der anderen Seite:** Spitze zur windabgewandten Seite senken, der Wind hält die Schnur vom Körper weg.", "**From the other side:** lower the tip to the downwind side, the wind keeps the line away from your body."]])}

  ${h("Spickzettel: So läuft die Rutenspitze", "Cheat sheet: how the rod tip travels")}
  ${fig("cheat", "Spickzettel · Bahn der Rutenspitze bei 8 Würfen", "Cheat sheet · rod tip path for 8 casts")}
  ${p("Orange ist die Bahn der Rutenspitze, der schwarze Punkt zeigt, wo sie beginnt. Überkopfwurf, Steeple und Tuck siehst du von der Seite, Leerwurf, Seitwurf, Ovalwurf, Reach Cast und Schlangenwurf von hinten. Von hinten siehst du den Unterschied: Beim Leerwurf läuft die Spitze auf einer leicht schrägen Linie hin und zurück, beim Ovalwurf auf einem Oval. Als Linkshänder wird alles gespiegelt.",
    "Orange is the path of the rod tip, the black dot shows where it starts. The overhead cast, steeple and tuck are seen from the side, the false cast, side cast, oval cast, reach cast and S-cast from behind. From behind you can see the difference: in the false cast the tip travels back and forth on a slightly slanted line, in the oval cast on an oval. For left-handers everything is mirrored.")}

  ${h("Varianten", "Variants")}
  ${table([["Variante", "Variant"], ["So geht's", "How it works"]], [
    [["[Pfeil-und-Bogen-Wurf](sxbow)", "[Bow-and-arrow cast](sxbow)"], ["Fliege halten, Rute biegen, an ihr entlang zielen, loslassen. Für völlig zugewachsene Stellen. Den Haken am Bogen oder mit einer Zange halten, damit er dich nicht sticht.", "Hold the fly, bend the rod, aim along it and let go. For completely overgrown spots. Hold the hook by the bend or with forceps so it doesn't stick you."]],
    [["[Rückhand / quer vor dem Körper](ffwind)", "[Backhand / across the body](ffwind)"], ["Dich so drehen, dass der Rückwurf zum Ablegen wird, oder das Handgelenk kippen, damit die Schlaufe auf die windabgewandte Seite geht.", "Turn so that the back cast becomes the delivery, or tilt your wrist so the loop goes to the downwind side."]]])}

  ${h("Fehlerbilder", "Casting faults")}
  ${table([["Du siehst", "You see"], ["Name", "Name"], ["Ursache", "Cause"], ["Abhilfe", "Fix"]], [
    [["Die obere Schnur taucht ab und kreuzt die untere", "The upper leg dips and crosses the lower leg"], ["Tailing Loop", "Tailing loop"],
      ["Spitze sinkt unter die gerade Bahn: Kriechen in der Pause, Winkel zu klein für die Schnurlänge, ruckartige Kraft am Ende, Schlag oder Zug zu früh beendet", "The tip dips below the straight path: creep during the pause, arc too small for the line length, jerky power at the end, stroke or haul finished too early"],
      ["länger pausieren und die Rute in der Pause leicht mitführen, Winkel an die Schnur anpassen, gleichmäßig beschleunigen ([Sexyloops](sxtail), [FFI](ffi))", "pause longer and let the rod drift during the pause, match the arc to the line, accelerate smoothly ([Sexyloops](sxtail), [FFI](ffi))"]],
    [["Weite, offene Schlaufe", "Wide, open loop"], ["Offene Schlaufe", "Open loop"],
      ["Spitze läuft im Bogen, kein fester Stopp, zu viel Handgelenk, zu später Stopp", "The tip travels in an arc, no firm stop, too much wrist, stopping too late"],
      ["fest stoppen, weniger Handgelenk, nach dem Stopp die Spitze oben halten, bis die Schlaufe abrollt ([Sexyloops](sxpuld), [Gink & Gasoline](ggstop))", "stop firmly, use less wrist, keep the tip high after the stop until the loop unrolls ([Sexyloops](sxpuld), [Gink & Gasoline](ggstop))"]],
    [["Der Rückwurf schlägt hinten auf", "The back cast hits the ground or water behind"], ["Tiefer Rückwurf", "Low back cast"],
      ["Spitze läuft im Bogen, Rute geht zu weit nach hinten, Handgelenk knickt ab", "The tip travels in an arc, the rod goes too far back, the wrist breaks"],
      ["kurzer Schlag, den Rückwurf nach oben zielen, knackig stoppen ([Sexyloops](sxback), [Orvis](orod), [Fly Fisherman](ffback))", "short stroke, aim the back cast up, stop crisply ([Sexyloops](sxback), [Orvis](orod), [Fly Fisherman](ffback))"]],
    [["Es knallt wie eine Peitsche", "It cracks like a whip"], ["Peitschenknall", "Cracking the whip"],
      ["Pause zu kurz, die Schnur war hinten noch nicht gestreckt", "Pause too short, the line had not straightened behind you"],
      ["höher abheben, länger warten ([Sexyloops](sxback))", "lift higher, pause longer ([Sexyloops](sxback))"]],
    [["Die Schnur fällt vorne als Haufen", "The line falls in a heap in front"], ["Schnurhaufen", "Piled line"],
      ["Spitze nicht gerade, zu spät gestoppt, zu früh nach vorne, Rückwurf tief und Vorwurf hoch", "Tip path not straight, stopped too late, went forward too early, low back cast followed by a high forward cast"],
      ["gerade Bahn, früher stoppen, die Pause abwarten, den Rückwurf höher ansetzen ([Gink & Gasoline](ggstop), [Sexyloops](sxback), [MidCurrent](mcpile))", "straight path, stop earlier, wait out the pause, aim the back cast higher ([Gink & Gasoline](ggstop), [Sexyloops](sxback), [MidCurrent](mcpile))"]]])}
  ${p("„Kriechen“ (Creep) heißt: Die Rute wandert in der Pause schon in Richtung des nächsten Wurfs. Das verkürzt den Schlag ([FFI](ffi), [Sexyloops](sxess)).",
    "“Creep” means the rod already moves toward the next cast during the pause. It shortens the stroke ([FFI](ffi), [Sexyloops](sxess)).")}
  ${h("Quellen zu Grundlagen und Tabellen", "Sources for basics and tables")}${srcs(true)}
  </div>`;
  $$("[data-w]", host).forEach(el => A.mount(el, el.dataset.w));
  /* Unter dem Player steht nur die Anleitung zum gewählten Wurf, sonst wird die Seite zu lang */
  const details = $$(".spy-detail", host), showCast = id => details.forEach(d => { d.hidden = !d.dataset.casts.split(" ").includes(id); });
  showCast(OVERHEAD_DATA.geo.pdefault);
  host.addEventListener("spy-cast", e => showCast(e.detail.id));
})();
