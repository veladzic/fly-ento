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
    rio: "https://farbank.com/blogs/rio/spey-casting-from-a-boat"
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
  <div class="spy-details">
  <section class="spy-detail" data-casts="roll switch" hidden>
  ${h("Rollwurf und Switch Cast", "Roll cast and switch cast")}
  <p class="spy-fam">${md(T("Familie: Der Rollwurf hat einen **liegenden Anker (Sustained)**, der Switch Cast einen **kurzen Anker (Touch-and-Go)**.", "Family: the roll cast has a **sustained anchor**, the switch cast a **touch-and-go anchor**."))}</p>
  ${p("Die Basis für alles Weitere, beide ohne nennenswerten Richtungswechsel. Sitzen diese zwei, ist jeder andere Spey-Wurf nur noch eine Frage der Vorbereitung.",
    "The basis for everything else, both without any real change of direction. Once these two work, every other spey cast is just a question of the setup.")}
  ${p("**Rollwurf:** Rute langsam zurückziehen, bis die Schnur hinter der Schulter hängt. Kurz warten, dann gerade nach vorne beschleunigen und hoch stoppen. Sehr leicht zu lernen, aber wenig Reichweite, weil der D-Loop klein bleibt.",
    "**Roll cast:** Draw the rod back slowly until the line hangs behind your shoulder. Wait briefly, then accelerate straight forward and stop high. Very easy to learn but short range, because the D-loop stays small.")}
  ${p("**Switch Cast (Jump Roll, dynamischer Rollwurf):** Rute ruhig heben und zügig zurückschwingen. Die Fliege verlässt das Wasser und tippt etwa eine Rutenlänge entfernt auf. Genau in diesem Moment startet der Vorschwung. Der größere D-Loop bringt deutlich mehr Weite.",
    "**Switch cast (jump roll, dynamic roll cast):** Lift the rod smoothly and swing back briskly. The fly leaves the water and touches down about a rod length away. At exactly that moment the forward stroke starts. The bigger D-loop gives clearly more distance.")}
  ${p("**Typischer Fehler:** beim Switch Cast zu lange warten. Der D-Loop fällt zusammen und zu viel Schnur klebt auf dem Wasser. ([Orvis](orvis))",
    "**Typical mistake:** waiting too long on the switch cast. The D-loop collapses and too much line sticks to the water. ([Orvis](orvis))")}
  </section>
  <section class="spy-detail" data-casts="single" hidden>
  ${h("Single Spey", "Single Spey")}
  <p class="spy-fam">${md(T("Familie: **kurzer Anker (Touch-and-Go)**: Die Fliege tippt nur auf, du wirfst sofort.", "Family: **touch-and-go anchor**: the fly only touches down and you cast at once."))}</p>
  ${p("Der eleganteste Richtungswechsel: ein einziger Schwung, kaum Wasserberührung. Für **Wind stromauf**. Technisch anspruchsvoll, weil du auf den Anker nicht warten darfst.",
    "The most elegant change of direction: a single sweep with hardly any water contact. For **wind blowing upstream**. Technically demanding, because you must not wait for the anchor.")}
  ${list("ol", [
    ["**Heben:** Füße zum Ziel, Oberkörper zur Schnur drehen. Rutenspitze ruhig anheben, bis sich die Schnur vom Wasser löst.", "**Lift:** Feet toward the target, turn your upper body toward the line. Raise the rod tip smoothly until the line comes off the water."],
    ["**Schwingen:** Ohne Pause aus der Hüfte stromauf drehen. Die Spitze taucht kurz ein wenig ab und steigt dann: ein flacher Halbmond.", "**Swing:** Without a pause, turn upstream from the hips. The tip dips a little and then rises: a flat half-moon."],
    ["**Anker:** Die Fliege tippt stromauf und leicht vor dir auf. Nur Vorfach und etwas Schnurspitze liegen auf.", "**Anchor:** The fly touches down upstream and slightly in front of you. Only the leader and a little of the line tip touch the water."],
    ["**Vorschwung:** Sofort Richtung Ziel beschleunigen und hoch stoppen.", "**Forward stroke:** Accelerate toward the target at once and stop high."]])}
  ${p("**Typischer Fehler:** Die Fliege landet stromab der Wurfrichtung. Dann abbrechen und stromab zurückrollen, sonst kreuzt die Schnur und du hakst dich selbst. ([Sexyloops](sxs))",
    "**Typical mistake:** The fly lands downstream of the casting direction. Then abort and roll it back downstream, otherwise the line crosses and you hook yourself. ([Sexyloops](sxs))")}
  </section>
  <section class="spy-detail" data-casts="double" hidden>
  ${h("Double Spey", "Double Spey")}
  <p class="spy-fam">${md(T("Familie: **liegender Anker (Sustained)**: Die Schnur liegt auf dem Wasser, du hast Zeit.", "Family: **sustained anchor**: the line lies on the water and you have time."))}</p>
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
  </section>
  <section class="spy-detail" data-casts="snake" hidden>
  ${h("Snake Roll", "Snake Roll")}
  <p class="spy-fam">${md(T("Familie: **kurzer Anker (Touch-and-Go)**: Die Fliege tippt nur auf, du wirfst sofort.", "Family: **touch-and-go anchor**: the fly only touches down and you cast at once."))}</p>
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
  </section>
  <section class="spy-detail" data-casts="snap circle" hidden>
  ${h("Snap-T und Circle-C", "Snap-T and Circle-C")}
  <p class="spy-fam">${md(T("Familie: beide mit **liegendem Anker (Sustained)**: Die Schnur liegt auf dem Wasser, du hast Zeit.", "Family: both have a **sustained anchor**: the line lies on the water and you have time."))}</p>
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
  </section>
  <section class="spy-detail" data-casts="poke" hidden>
  ${h("Perry Poke", "Perry Poke")}
  <p class="spy-fam">${md(T("Familie: **liegender Anker (Sustained)**: Die Schnur liegt auf dem Wasser, du hast Zeit. Der Anker wird dabei neu gesetzt.", "Family: **sustained anchor**: the line lies on the water and you have time. The anchor is re-set in the process."))}</p>
  ${p("Der Rettungswurf: Er setzt einen verpatzten Anker neu und hilft bei schweren Sinktips oder wenig Platz hinten. Es gibt ihn stromauf und stromab, die Seite bestimmt der Wind. Am besten mit kurzen Schussköpfen.",
    "The rescue cast: it re-sets a botched anchor and helps with heavy sink tips or little room behind you. There is an upstream and a downstream version; the wind decides the side. Best with short shooting heads.")}
  ${list("ol", [
    ["**Ziehen:** Rute heben und fast senkrecht zur stromauf liegenden Schulter führen. Die Fliege kommt vor dir zu liegen.", "**Pull:** Raise the rod and bring it almost vertically to your upstream shoulder. The fly comes to rest in front of you."],
    ["**Poke:** Die Spitze entspannt nach vorne fallen lassen. Die Schnur liegt als lockerer Haufen unter der Rutenspitze.", "**Poke:** Let the tip drop forward in a relaxed way. The line lies in a loose pile under the rod tip."],
    ["**Sweep:** In weitem Bogen außen um den Haufen herum bis hinter die Schulter, die Spitze steigt dabei leicht.", "**Sweep:** In a wide arc round the outside of the pile to behind your shoulder, the tip rising slightly."],
    ["**Vorschwung:** Rute aufrichten, nach vorne beschleunigen, hoch stoppen.", "**Forward stroke:** Raise the rod, accelerate forward, stop high."]])}
  ${p("**Typischer Fehler:** Die Schnur zu weit nach vorne wegschieben statt sie nah vor dir abzulegen. ([Fly Fishing Traditions](fft), [letsflyfish.com](lfp))",
    "**Typical mistake:** pushing the line too far forward instead of laying it down close in front of you. ([Fly Fishing Traditions](fft), [letsflyfish.com](lfp))")}
  </section>
  </div>


  ${h("Grundlagen", "Basics")}
  ${fig("basics", "Grundprinzip · D-Loop, Anker, 180-Grad-Regel", "Basic principle · D-loop, anchor, 180-degree rule")}
  ${list("ul", [
    ["**180-Grad-Regel:** D-Loop, Anker und Vorschwung liegen in einer Linie zum Ziel.", "**180-degree rule:** D-loop, anchor and forward stroke lie in one line toward the target."],
    ["**Zwei Familien:** Beim kurzen Anker (Touch-and-Go) tippt die Fliege nur auf und du wirfst sofort. Beim liegenden Anker (Sustained) liegt die Schnur auf dem Wasser und du hast Zeit.",
      "**Two families:** With a touch-and-go anchor the fly only touches down and you cast at once. With a sustained anchor the line lies on the water and you have time."],
    ["**Windregel:** Der Anker liegt immer auf der windabgewandten Seite. Sonst treibt dir der Wind die Fliege in den Körper.",
      "**Wind rule:** The anchor always lies on the downwind side. Otherwise the wind blows the fly into your body."],
    ["**Einhand-Vorteil:** Die freie Hand zieht im Vorschwung kurz an der Schnur (Haul). Das bringt spürbar mehr Tempo.",
      "**Single-hand advantage:** Your free hand gives the line a short pull during the forward stroke (haul). That adds noticeable speed."],
    ["**Ufer:** Linkes und rechtes Ufer gelten immer mit Blick stromab.", "**Banks:** Left and right bank always refer to looking downstream."]])}
  ${p("Zum Üben Brille und Kappe tragen und mit einem Wollfaden statt Haken beginnen. Begriffe nach [FFI](ffi), Windregel nach [MidCurrent](mid).",
    "Wear glasses and a cap when practising and start with a piece of yarn instead of a hook. Terms from [FFI](ffi), wind rule from [MidCurrent](mid).")}

  ${h("Welcher Wurf wann", "Which cast when")}
  ${table([["Wurf", "Cast"], ["Wind weht", "Wind blows"], ["Ufer (Rechtshänder)", "Bank (right-handed)"], ["Anker", "Anchor"], ["Richtungswechsel", "Change of direction"], ["Schwierigkeit", "Difficulty"]], [
    [["Rollwurf", "Roll cast"], ["kaum", "hardly"], ["beide", "both"], ["liegend, vor dir", "sustained, in front of you"], ["kaum", "hardly any"], ["leicht", "easy"]],
    [["Switch Cast", "Switch cast"], ["kaum", "hardly"], ["beide", "both"], ["kurz, neben dir", "touch-and-go, beside you"], ["kaum", "hardly any"], ["mittel", "medium"]],
    [same("Double Spey"), ["stromab", "downstream"], ["rechts", "right"], ["liegend, stromab", "sustained, downstream"], ["bis etwa 90°", "up to about 90°"], ["leicht bis mittel", "easy to medium"]],
    [same("Snake Roll"), ["stromab", "downstream"], ["rechts", "right"], ["kurz, stromab", "touch-and-go, downstream"], ["auch über 90°", "even beyond 90°"], ["mittel", "medium"]],
    [same("Snap-T / Circle-C"), ["stromauf", "upstream"], ["links", "left"], ["liegend, stromauf", "sustained, upstream"], ["ja", "yes"], ["mittel", "medium"]],
    [same("Single Spey"), ["stromauf", "upstream"], ["links", "left"], ["kurz, stromauf", "touch-and-go, upstream"], ["bis etwa 90°", "up to about 90°"], ["schwer", "hard"]],
    [same("Perry Poke"), ["je nach Seite", "depending on side"], ["beide", "both"], ["liegend, neu gesetzt", "sustained, re-set"], ["als Korrektur", "as a correction"], ["mittel", "medium"]]])}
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
    [["Schnur klebt hinter dir am Wasser", "The line sticks to the water behind you"], same("Trunking"), ["Spitze am Ende des Sweeps steigen lassen, nicht absenken", "let the tip rise at the end of the sweep, don't lower it"]]])}
  ${p("Namen und Fehlerbilder nach [FFI](ffi), die Abhilfen sind praktische Hinweise.", "Names and faults from [FFI](ffi); the fixes are practical tips.")}
  </div>`;
  $$("[data-w]", host).forEach(el => A.mount(el, el.dataset.w));
  /* Unter dem Player steht nur die Anleitung zum gewählten Wurf, sonst wird die Seite zu lang */
  const details = $$(".spy-detail", host), showCast = id => details.forEach(d => { d.hidden = !d.dataset.casts.split(" ").includes(id); });
  showCast(SPEY_DATA.geo.pdefault);
  host.addEventListener("spy-cast", e => showCast(e.detail.id));
})();
