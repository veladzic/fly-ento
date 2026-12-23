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
    ffjaw: "https://www.flyfisherman.com/editorial/jaworowski-fly-casting-rotation/510869"
  };
  /* **fett** und [Text](Quelle) */
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\((\w+)\)/g, (m, t, k) => `<a href="${esc(U[k])}" target="_blank" rel="noopener">${t}</a>`);
  const h = (de, en) => `<h3 class="sub">${esc(T(de, en))}</h3>`;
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
  ${fig("player", "Animation · 9 Würfe zum Abspielen", "Animation · 9 casts to play")}
  ${p("Orange ist der Weg der Rutenspitze, Blau die Schnur mit der Fliege. Beim Doppelzug siehst du auch die Schnurhand. Beim Reach Cast und beim Schlangenwurf fließt das Wasser nach rechts, so siehst du, wie die Fliege danach treibt. Die Rute ist leicht zur Seite gekippt, so siehst du die Schlaufe auch von oben und von hinten. Nur beim Tuck Cast steht sie senkrecht. Die Abläufe sind schematisch und gelten für Rechtshänder.",
    "Orange is the path of the rod tip, blue the line with the fly. In the double haul you also see the line hand. In the reach cast and the S-cast the water flows to the right, so you can see how the fly drifts afterwards. The rod is tilted slightly to the side so you can also see the loop from above and from behind. Only in the tuck cast is it vertical. The sequences are schematic and apply to right-handers.")}
  <div class="spy-details">
  <section class="spy-detail" data-casts="pick false" hidden>
  ${h("Überkopfwurf und Leerwurf", "Overhead cast and false cast")}
  ${p("Der Grundwurf: die Fliege leise vom Wasser heben und gestreckt am Ziel ablegen. Alle anderen Würfe auf dieser Seite bauen darauf auf. ([FFI](fpuld))",
    "The basic cast: lift the fly quietly off the water and lay it down straight on target. All other casts on this page build on it. ([FFI](fpuld))")}
  ${list("ol", [
    ["**Start:** Spitze tief, keine lose Schnur. Der Zeigefinger der Wurfhand klemmt die Schnur an den Griff.", "**Start:** Tip low, no slack. The forefinger of your casting hand pinches the line against the handle."],
    ["**Abheben:** Die Schnur langsam und ohne anzuhalten vom Wasser schälen, bis die Rute bei 10:30 steht. Das Heben gehört noch nicht zum eigentlichen Wurf.", "**Lift:** Peel the line off the water slowly and without stopping until the rod is at 10:30. The lift is not yet part of the actual cast."],
    ["**Rückwurf:** Nach oben und hinten beschleunigen und bei 12 Uhr knackig stoppen.", "**Back cast:** Accelerate up and back and stop crisply at 12 o'clock."],
    ["**Pause:** Kurz warten, bis sich die Schnur hinten streckt. Ist das Vorfach fast gestreckt, geht es nach vorne.", "**Pause:** Wait briefly until the line straightens behind you. When the leader is almost straight, go forward."],
    ["**Vorwurf:** Nach vorne beschleunigen, bei etwa 10:30 stoppen. Hat sich die Schlaufe gebildet, die Spitze mit der Schnur senken.", "**Forward cast:** Accelerate forward, stop at about 10:30. Once the loop has formed, lower the tip with the line."]])}
  ${p("Ablauf nach [FFI](fpuld) und [Sexyloops](sxpuld), Pause nach [Orvis](opause).", "Sequence from [FFI](fpuld) and [Sexyloops](sxpuld), pause from [Orvis](opause).")}
  ${p("**Leerwurf:** Vorwurf und Rückwurf, ohne dass die Schnur das Wasser berührt. Damit trocknest du die Trockenfliege, änderst die Richtung oder schätzt die Entfernung ab. Den nächsten Rückwurf beginnst du, kurz bevor die Schnur vorne gestreckt ist oder zu fallen beginnt. Nicht übertreiben, oft werden es zu viele Leerwürfe. ([Orvis](ofalse), [FFI-Definitionen](ffi))",
    "**False cast:** A forward cast and a back cast without the line touching the water. Use it to dry a dry fly, change direction or judge distance. Start the next back cast just before the line straightens in front or starts to fall. Don't overdo it; false casting is often overused. ([Orvis](ofalse), [FFI definitions](ffi))")}
  ${p("**Typischer Fehler:** Die Spitze läuft im Bogen. Dann fällt die Schnur hinten ins Gras, ins Wasser oder ins Gebüsch, und vorne öffnet sich die Schlaufe. Abhilfe: die Spitze auf gerader Bahn führen, beschleunigen und fest stoppen. ([Orvis](orod), [Sexyloops](sxpuld))",
    "**Typical mistake:** The tip travels in an arc. Then the line drops into the grass, water or bushes behind you, and the loop opens in front. Fix: keep the tip on a straight path, accelerate and stop firmly. ([Orvis](orod), [Sexyloops](sxpuld))")}
  </section>
  <section class="spy-detail" data-casts="haul" hidden>
  ${h("Doppelzug", "Double haul")}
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
  </section>
  <section class="spy-detail" data-casts="side" hidden>
  ${h("Seitwurf", "Side cast")}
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
  </section>
  <section class="spy-detail" data-casts="oval" hidden>
  ${h("Ovalwurf (Belgischer Wurf)", "Oval cast (Belgian cast)")}
  ${p("Ein Wurf ohne Stopp: Der Rückwurf geht flach zur Seite, der Vorwurf steiler über den Kopf. Die Rute bleibt in Bewegung, bis du ablegst, und die Schnur steht dauernd unter Spannung. Von oben läuft die Spitze ein Oval statt einer geraden Linie. Andere Namen: elliptischer Wurf, Spannungswurf. ([MidCurrent](mcbel), [FFI-Definitionen](ffidef), [Orvis](osink))",
    "A cast without a stop: the back cast goes low to the side, the forward cast more steeply overhead. The rod keeps moving until you lay the line down, and the line stays under tension the whole time. From above, the tip travels an oval instead of a straight line. Other names: elliptical cast, tension cast. ([MidCurrent](mcbel), [FFI definitions](ffidef), [Orvis](osink))")}
  ${p("**Wann:** schwere oder beschwerte Fliegen wie Streamer und große Nymphen, zwei Nymphen am Vorfach, Bissanzeiger, Sinkschnüre und Wind von der Wurfhandseite. Weil die Schnur am Ende nie zurückschnalzt, verheddert sich weniger. ([MidCurrent](mcbel), [Orvis](obel), [FFI](ffibel), [Gink & Gasoline](ggbel))",
    "**When:** heavy or weighted flies such as streamers and big nymphs, two nymphs on the leader, indicators, sinking lines and wind from your casting-arm side. Because the line never snaps back at the end, there are fewer tangles. ([MidCurrent](mcbel), [Orvis](obel), [FFI](ffibel), [Gink & Gasoline](ggbel))")}
  ${list("ol", [
    ["**Rückwurf flach:** Die Rute flach zur Seite führen, die Spitze knapp über waagerecht, wie ein Suchscheinwerfer durch nahe Bäume.", "**Low back cast:** Move the rod low to the side, the tip just above horizontal, like a searchlight sweeping through nearby trees."],
    ["**Kein Stopp:** Hinten nicht knackig stoppen. Die Schnur muss die ganze Zeit in Bewegung bleiben, sonst fällt die Fliege ab.", "**No stop:** Don't make a crisp stop at the back. The line must keep moving the whole time, otherwise the fly drops."],
    ["**Hoch und über Kopf:** Die Spitze steigt in einem Bogen und kommt über den Kopf nach vorne. Stell dir ein großes Ei vor: Der Rückwurf zieht die äußere Kante, der Vorwurf die Kante nahe am Ohr.", "**Up and overhead:** The tip climbs in an arc and comes forward over your head. Picture a big egg: the back cast draws the outer edge, the forward cast the edge nearest your ear."],
    ["**Vorwurf:** fast senkrecht über Kopf, die Rute etwas schräg, damit die Fliege nicht deinen Kopf trifft. Hoch stoppen, die Rute zeigt eher auf die Baumwipfel als auf die Stämme.", "**Forward cast:** almost straight overhead, the rod tilted a little so the fly doesn't hit your head. Stop high, with the rod pointing at the treetops rather than the trunks."]])}
  ${p("Ablauf nach [MidCurrent](mcbel) und [Orvis](osink). Je dicker das „Ei“, desto weiter die Schlaufe: dick für schwere Fliegen und große Bissanzeiger, schlank für eine Trockenfliege mit kleiner Nymphe ([MidCurrent](mcbel)).",
    "Sequence from [MidCurrent](mcbel) and [Orvis](osink). The fatter the “egg”, the wider the loop: fat for heavy flies and big indicators, skinny for a dry fly with a small nymph ([MidCurrent](mcbel)).")}
  ${p("**Typische Fehler:** Enge, schnelle Schlaufen mit schwerer Fliege enden im Tailing Loop und in Windknoten. Abhilfe: alles langsamer, die Schlaufen weiter, keine abrupten Richtungswechsel ([MidCurrent](mcheavy)). Jeder Ovalwurf dreht die Schnur um eine halbe Drehung. Etwa alle 30 Würfe den Drall wieder herausdrehen ([Sexyloops](sxbel)).",
    "**Typical mistakes:** Tight, fast loops with a heavy fly end in tailing loops and wind knots. Fix: slow everything down, widen the loops, avoid sudden changes of direction ([MidCurrent](mcheavy)). Every oval cast puts half a twist in the line. Spin the twist out about every 30 casts ([Sexyloops](sxbel)).")}
  </section>
  <section class="spy-detail" data-casts="reach" hidden>
  ${h("Reach Cast", "Reach cast")}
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
  </section>
  <section class="spy-detail" data-casts="wiggle" hidden>
  ${h("Schlangenwurf", "S-cast")}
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
  </section>
  <section class="spy-detail" data-casts="tuck" hidden>
  ${h("Tuck Cast", "Tuck cast")}
  ${p("Bringt eine beschwerte Nymphe schnell auf Tiefe: Die Fliege taucht zuerst ein, Vorfach und Schnur fallen danach. So hat sie mehr Zeit zum Sinken. Vor allem für Würfe gerade stromauf in schnellem Wasser. ([Fly Fisherman](fftuck), [Orvis](onymph))",
    "Gets a weighted nymph down fast: the fly enters the water first, the leader and line fall afterwards. That gives it more time to sink. Mainly for casts straight upstream in fast water. ([Fly Fisherman](fftuck), [Orvis](onymph))")}
  ${list("ol", [
    ["**Vorwurf:** gerade über Kopf, Daumen oben, Handgelenk in einer Linie zum Ziel.", "**Forward cast:** straight overhead, thumb on top, wrist in line with the target."],
    ["**Hoher Stopp:** Direkt nach dem Krafteinsatz höher stoppen als sonst. Der Stopp ist ein kurzes, scharfes Zudrücken: Die beiden letzten Finger ziehen, der Daumen drückt.", "**High stop:** Stop higher than normal right after the power stroke. The stop is a short, sharp squeeze: the last two fingers pull while the thumb pushes."],
    ["**Absenken:** Im Stopp das Handgelenk etwa 30° unter die Waagerechte abkippen. Die Fliege trifft vor Schnur und Vorfach aufs Wasser.", "**Drop:** At the stop, drop the wrist about 30° below horizontal. The fly hits the water before the line and leader."],
    ["**Kontakt:** Die Nymphe schlägt unter dem Vorfach durch. Die Spitze oben lassen, damit du Kontakt zur Fliege hast.", "**Contact:** The nymph tucks under the leader. Keep the tip up so you stay in contact with the fly."]])}
  ${p("Ablauf nach [Fly Fisherman](fftuck), Absenken nach [Orvis](onymph).", "Sequence from [Fly Fisherman](fftuck), drop from [Orvis](onymph).")}
  ${p("**Typischer Fehler:** Die Rute kippt zur Seite. Dann schwingt die Nymphe seitlich aus, und zwischen Spitze und Fliege entsteht lose Schnur. Abhilfe: Daumen und Knöchel flach und gerade über Kopf führen. ([Fly Fisherman](fftuck))",
    "**Typical mistake:** The rod cants to the side. Then the nymph swings out sideways and slack forms between the tip and the fly. Fix: move your thumb and knuckles flat and straight overhead. ([Fly Fisherman](fftuck))")}
  </section>
  <section class="spy-detail" data-casts="steeple" hidden>
  ${h("Steeple Cast", "Steeple cast")}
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
    ["**Schlaglänge:** Kurzer Wurf, kurzer Schlag. Langer Wurf, langer Schlag. ([Gink & Gasoline](ggess))",
      "**Stroke length:** Short cast, short stroke. Long cast, long stroke. ([Gink & Gasoline](ggess))"],
    ["**Keine lose Schnur:** Vor dem Abheben die Spitze tief halten und lose Schnur einholen. ([FFI](fpuld), [Sexyloops](sxess))",
      "**No slack:** Keep the tip low and take in slack before you lift. ([FFI](fpuld), [Sexyloops](sxess))"]])}
  ${p("Die Uhrzeiten beschreiben die Rute von der Seite gesehen: 12 Uhr ist senkrecht, 10:30 steht schräg nach vorne. Sie stammen aus der Anleitung der [FFI](fpuld) für den einfachen Überkopfwurf.",
    "The clock positions describe the rod seen from the side: 12 o'clock is vertical, 10:30 points diagonally forward. They come from the [FFI](fpuld) guide to the basic overhead cast.")}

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
    [["Steeple Cast", "Steeple cast"], ["Busch oder Steilufer direkt hinter dir", "bush or steep bank right behind you"], ["nach oben", "upward"], ["gestreckt, nur kurz", "straight, short casts only"]]])}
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
    [["[Kurvenwurf](ocurve)", "[Curve cast](ocurve)"], ["Seitwurf mit zu viel Kraft: Die Schlaufe biegt beim Rechtshänder nach links. Mit zu wenig Kraft hakt sie nach rechts. Auch eine Drehung des Handgelenks im Stopp dreht die Schlaufe. Für den Bogen nach rechts besser quer vor dem Körper oder mit der anderen Hand werfen ([Fly Fisherman](ffcurve)).",
      "A side cast with too much power: for a right-hander the loop curves left. With too little power it hooks right. A twist of the wrist at the stop also turns the loop. For the right curve it is better to cast across your body or with the other hand ([Fly Fisherman](ffcurve))."]],
    [["[Parachute / Pile Cast](oslack)", "[Parachute / pile cast](oslack)"], ["Hoher Vorwurf, dann die Spitze herunterziehen, die Schnur fällt in Lagen. Für Würfe stromab.", "High forward cast, then pull the tip down so the line falls in a pile. For downstream presentations."]],
    [["[Slack-Leader-Wurf](mcslack)", "[Slack-leader cast](mcslack)"], ["Hoher Vorwurf mit weicher Kraft, dann sofort die Spitze senken. Das Vorfach fällt in weichen Wellen, je höher der Stopp, desto mehr.", "High forward cast with smooth power, then drop the tip at once. The leader falls in soft waves; the higher the stop, the more waves."]],
    [["[Pfeil-und-Bogen-Wurf](sxbow)", "[Bow-and-arrow cast](sxbow)"], ["Fliege halten, Rute biegen, an ihr entlang zielen, loslassen. Für völlig zugewachsene Stellen. Den Haken am Bogen oder mit einer Zange halten, damit er dich nicht sticht.", "Hold the fly, bend the rod, aim along it and let go. For completely overgrown spots. Hold the hook by the bend or with forceps so it doesn't stick you."]],
    [["[Rückhand / quer vor dem Körper](ffwind)", "[Backhand / across the body](ffwind)"], ["Dich so drehen, dass der Rückwurf zum Ablegen wird, oder das Handgelenk kippen, damit die Schlaufe auf die windabgewandte Seite geht.", "Turn so that the back cast becomes the delivery, or tilt your wrist so the loop goes to the downwind side."]],
    [["[Umgedrehte Schlaufe](ffsit)", "[Inverted loop](ffsit)"], ["Die Hand läuft auf einer abtauchenden Bahn, die Schlaufe rollt kopfüber ab und die Fliege kommt unter Büsche.", "The hand moves on a dipping path, the loop unrolls upside down and the fly gets under bushes."]]])}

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
  </div>`;
  $$("[data-w]", host).forEach(el => A.mount(el, el.dataset.w));
  /* Unter dem Player steht nur die Anleitung zum gewählten Wurf, sonst wird die Seite zu lang */
  const details = $$(".spy-detail", host), showCast = id => details.forEach(d => { d.hidden = !d.dataset.casts.split(" ").includes(id); });
  showCast(OVERHEAD_DATA.geo.pdefault);
  host.addEventListener("spy-cast", e => showCast(e.detail.id));
})();
