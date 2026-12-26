"use strict";
/* Wiki (Würfe): Euronymphen-Würfe. Animationen: cast-anim.js und cast3d.js, Wurfdaten: euro-data.js.
   Quellen stehen nicht auf der Seite, sie gehen an das Quellen-Verzeichnis (Ressourcen) */
(function euroPage() {
  const host = $("#tab-eurocast");
  if (!host || typeof CASTKIT === "undefined" || typeof EURO_DATA === "undefined") return;
  const A = CASTKIT.make(EURO_DATA), OV = "https://howtoflyfish.orvis.com/", EL = OV + "video-lessons/advanced-intermediate-fly-fishing-lessons/1-euro-nymphing/", FF = "https://www.flyfisherman.com/editorial/", YT = "https://www.youtube.com/watch?v=";
  const V = {cast: EL + "1338-11-how-to-cast-a-euro-nymphing-rig", wind: EL + "1339-12-casting-a-euro-nymphing-rig-in-the-wind", line: EL + "1340-13-line-control-when-euro-nymphing", angle: EL + "1330-casting-angles-for-euro-nymphing",
    micro: YT + "KFyLUjZHww0", klass: YT + "UWszBCAuyo0", wind2: YT + "waBTdRTb2b4", frisbee: YT + "7dJf7menSFo", tuck: "https://midcurrent.com/?p=69932"};
  addSrc("eurocast", [
    ["Orvis: How to Cast a Euro Nymphing Rig", V.cast], ["Orvis: Casting a Euro Nymphing Rig in the Wind", V.wind], ["Orvis: Line Control when Euro Nymphing", V.line], ["Orvis: Casting Angles for Euro Nymphing", V.angle],
    ["Fly Fisherman: Tips & Tactics for Contact Nymphing", FF + "tips-tactics-for-contact-nymphing/384816"], ["Fly Fisherman: George Daniel's Hauling Tuck Cast", FF + "hauling-tuck-cast/378889"],
    ["Fulling Mill: Fishing a Single Nymph on a Micro Leader with George Daniel", V.micro], ["Orvis Podcast: A New Nymph-Fishing Technique, with George Daniel", OV + "podcasts/general-fly-fishing/1797-a-new-nymph-fishing-technique-and-the-under-rated-10-foot-fly-rod-with-george-daniel"],
    ["Fly Fisherman: The Frisbee Cast, by Josh Miller", FF + "josh-miller-frisbee-cast/549125"], ["Orvis Podcast: A New Way of Fishing a Dry-Dropper, with Josh Miller", OV + "podcasts/general-fly-fishing/1853-a-new-way-of-fishing-a-dry-dropper-with-josh-miller"],
    ["Destination Angler: Masterclass on the Little Juniata with Josh Miller, Part 2", "https://www.destinationanglerpodcast.com/masterclass-on-the-little-juniata-with-josh-miller-part-2/"],
    ["Fly Fish Food: Euro Nymphing Class with Lance Egan", V.klass], ["Fly Fish Food: Tips for Euro Nymphing in the Wind, with Lance Egan", V.wind2], ["Fly Fisherman: The Basics of Euro Nymphing, by Lance Egan", FF + "euro-nymphing-2/152714"],
    ["Fly Fisherman: Getting to the Bottom", FF + "getting-to-the-bottom/518777"], ["MidCurrent: Turnover and the Tuck Cast", V.tuck], [T("FIPS-Mouche: Wettkampfregeln", "FIPS-Mouche: competition rules"), "https://fips-mouche.cips-fips.com/rules/"]]);
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const h = (de, en) => `<h3 class="sub">${esc(T(de, en))}</h3>`, p = (de, en) => `<p>${md(T(de, en))}</p>`, fly = (de, en) => `<p class="spy-fly">${md(T(de, en))}</p>`;
  const list = (tag, items) => `<${tag}>${items.map(([de, en]) => `<li>${md(T(de, en))}</li>`).join("")}</${tag}>`;
  const vid = (...vs) => `<p class="spy-vid"><span aria-hidden="true">▶</span> ${vs.map(([de, en, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(T(de, en))}</a>`).join(" · ")}</p>`;
  const table = (head, rows) => { const hd = head.map(([de, en]) => T(de, en)); return `<div class="cal-wrap"><table class="cmp stack spy-tbl"><thead><tr>${hd.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(([de, en], i) => `<td data-label="${esc(hd[i])}"><span>${md(T(de, en ?? de))}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`; };
  const sec = (id, body) => `<section class="spy-detail" data-casts="${id}" hidden>${body}</section>`;

  host.innerHTML = `<div class="spey cs-host">
  <div class="page-head"><h2>${T("Euronymphen-Würfe", "Euro nymphing casts")}</h2>
  ${p("Auch mit dünnem Vorfach und leichten Nymphen wird geworfen, nicht geschleudert: Das Wasser spannt das Vorfach, die Rute lädt sich, du stoppst hoch und hast sofort Kontakt.",
    "Even with a thin leader and light nymphs you cast, you don't lob: the water tightens the leader, the rod loads, you stop high and have contact at once.")}</div>
  <div class="cs-page"><div class="cs-left"><div data-w="player"></div>${CASTKIT.legend("euro")}
  <details class="cs-note"><summary>${T("Zum Bild", "About the picture")}</summary>
  ${p("Du stehst am Rand des Flusses und schaust stromauf, das Wasser kommt auf dich zu. Jeder Wurf läuft im Kreis: Das Ende der Drift ist die Ladung für den nächsten Wurf. Grün leuchtet das Vorfach, solange das Wasser daran zieht. Ziehen dreht das Bild, das kleine Bild tauscht beim Antippen mit dem großen. Die Abläufe sind schematisch und gelten für Rechtshänder; genaue Winkel und Uhrzeiten geben die Quellen für diese Würfe nicht an.",
    "You stand at the edge of the river looking upstream, the water comes toward you. Every cast runs in a circle: the end of the drift is the load for the next cast. The leader glows green while the water pulls on it. Drag to turn the picture, tap the small picture to swap it with the large one. The sequences are schematic and apply to right-handers; the sources give no exact angles or clock positions for these casts.")}</details></div>
  <div class="spy-details cs-card">
  ${sec("basis", h("Kompakter Grundwurf", "Compact basic cast") + vid(["Video: Euro-Rig werfen", "Video: casting a euro rig", V.cast], ["Wurfwinkel", "casting angles", V.angle])
    + p("Der Wurf für fast alles in der Nähe, etwa 6 bis 7,5 m, meist gerade stromauf in der Strömungsbahn der Nymphe.", "The cast for almost everything up close, about 20 to 25 ft, mostly straight upstream in line with the nymph's current.")
    + list("ol", [["**Aufsteigen lassen:** Am Ende der Drift schwingen die Nymphen stromab nach oben. Dieser Zug lädt den Vorwurf, ein Leerwurf ist nicht nötig.", "**Let them swing up:** At the end of the drift the nymphs swing up downstream. This pull loads the forward cast, no false cast needed."],
      ["**Haltung:** Hand vor dem Körper, Handgelenk nach hinten gekippt, Ellbogen nah am Körper. Der Körper bleibt ruhig.", "**Position:** Hand in front of you, wrist cocked back, elbow close to your body. The body stays still."],
      ["**Vorwurf:** Die Hand beginnt tief und schnippt weich nach oben. Die Nymphen laufen in einer geraden Linie von hinten zum Ziel.", "**Forward cast:** The hand starts low and flicks up smoothly. The nymphs travel in one straight line from behind to the target."],
      ["**Stopp:** Die Spitze stoppt hoch und bleibt hoch. Es hilft, über das Ziel zu schauen.", "**Stop:** The tip stops high and stays high. It helps to look above the target."],
      ["**Kontakt:** Der Sighter ist von Anfang an über dem Wasser. Sobald die Nymphe eintaucht, bist du in Kontakt. Etwa die Hälfte der Bisse kann schon beim Absinken kommen.", "**Contact:** The sighter is off the water from the start. As soon as the nymph goes in you are in contact. About half of the takes can come on the drop."]])
    + p("**Quer werfen:** Das Rig erst hinter dir ablegen, damit der Zug aus der richtigen Richtung kommt. Dann gerade zum neuen Ziel werfen.", "**Casting across:** First drop the rig behind you so the pull comes from the right direction. Then cast straight to the new target.")
    + p("**Typische Fehler:** Zu viel Kraft schüttelt das Vorfach durch und bringt lose Schnur. Wer nach dem Wurf die Spitze senkt, übersieht Bisse.", "**Typical mistakes:** Too much power shocks the leader and creates slack. If you drop the tip after the cast, you miss takes.")
    + fly("**Am besten für:** kurze Distanz, klare Strömungsbahnen, **eine oder zwei Nymphen**.", "**Best for:** short range, clear current lanes, **one or two nymphs**."))}
  ${sec("oval", h("Unten zurück, oben vor", "Under and over") + vid(["Video: Kurs Euronymphen", "Video: euro nymphing class", V.klass])
    + p("Das Vorfach läuft unter der Rutenspitze zurück, schwingt gespannt herum und kommt über der Spitze nach vorne. Damit triffst du deutlich genauer.", "The leader travels back under the rod tip, swings round under tension and comes forward over the tip. This makes you much more accurate.")
    + list("ol", [["**Lift:** Am Ende der Drift die Nymphen aus dem Wasser heben.", "**Lift:** At the end of the drift lift the nymphs out of the water."], ["**Zurück:** Tief nach hinten, unter der Spitze durch, und den Nymphen Zeit geben, sich zu strecken.", "**Back:** Low to the rear, under the tip, and give the nymphs time to unroll."],
      ["**Vor:** Gespannt herum und von oben über die Spitze zum Ziel, dann hoch stoppen.", "**Forward:** Round under tension and from above over the tip to the target, then stop high."]])
    + p("**Grenzen:** Der Wurf braucht Platz hinter dir und verfängt sich gern in Bäumen. Mit sehr leichten Nymphen, dünnem Vorfach und Wind klappt er schlechter.", "**Limits:** The cast needs room behind you and easily catches trees. It works less well with very light nymphs, thin leaders and wind.")
    + p("**Typischer Fehler:** Aus Gewohnheit am Ende der Drift einen Rollwurf machen. Dafür fehlt die schwere Schnur auf dem Wasser.", "**Typical mistake:** Making a roll cast out of habit at the end of the drift. There is no heavy line on the water to do it with.")
    + fly("**Am besten für:** genaue Würfe an offenen Ufern, etwas **kräftigere Vorfächer**.", "**Best for:** accurate casts on open banks, somewhat **heavier leaders**."))}
  ${sec("tuck", h("Tuck Cast", "Tuck cast") + vid(["Video: Kurs Euronymphen", "Video: euro nymphing class", V.klass], ["Strecken und Tuck", "turnover and tuck", V.tuck])
    + p("Die Nymphen klappen unter dem Vorfach durch und treffen zuerst auf. Der Sighter fällt darüber, deshalb sinken sie im freien Fall.", "The nymphs tuck under the leader and hit first. The sighter falls on top of them, so they sink in free fall.")
    + list("ol", [["**Laden:** Wie beim Grundwurf zieht das Wasser das Vorfach straff.", "**Load:** As in the basic cast, the water pulls the leader tight."], ["**Vorwurf:** Kurz und scharf, mit mehr Kraft als zum Strecken nötig. Dazu etwas mehr Vorfach draußen haben.", "**Forward cast:** Short and sharp, with more power than it takes to straighten the leader. Have a little extra leader out."],
      ["**Stopp und Zug:** Hoch stoppen und leicht zurückziehen. Das Rig dreht sich in der Luft um.", "**Stop and pull:** Stop high and pull back slightly. The rig turns over in the air."], ["**Sinken lassen:** Die Spitze bleibt oben. Erst unten Kontakt aufnehmen und führen.", "**Let it sink:** The tip stays up. Pick up contact once the nymphs are down, then lead."]])
    + p("**Wann:** Bei tiefem Wasser oder sehr leichten Nymphen, und zwar bevor du mehr Gewicht nimmst. Im knietiefen Wasser brauchst du ihn selten.", "**When:** In deep water or with very light nymphs, and before you add weight. In knee-deep water you rarely need it.")
    + p("**Risiko:** In schnellem Wasser zieht es die Nymphe unter dem Sighter weg, dann geht der Kontakt verloren.", "**Risk:** In fast water the nymph is swept away under the sighter and contact is lost.")
    + fly("**Am besten für:** tiefe Rinnen und Taschen, **leichte Nymphen**.", "**Best for:** deep slots and pockets, **light nymphs**."))}
  ${sec("haul", h("Tuck Cast mit Zug", "Hauling tuck cast") + vid(["Video: Schnurkontrolle", "Video: line control", V.line])
    + p("Für noch tieferes Wasser: Das Tempo kommt aus einem Zug der Schnurhand, die Wurfhand bleibt so weich wie beim Grundwurf.", "For deeper water still: the speed comes from a haul with the line hand, the casting hand stays as smooth as in the basic cast.")
    + list("ol", [["**Laden:** Die Nymphen hängen stromab, die Schnurhand hält das Vorfach.", "**Load:** The nymphs hang downstream, the line hand holds the leader."], ["**Zug:** Während des Vorwurfs kurz und glatt nach unten ziehen.", "**Haul:** Pull down short and smooth during the forward cast."],
      ["**Stopp:** Hoch stoppen. Die Nymphen kommen steil ins Wasser, unter dem Sighter.", "**Stop:** Stop high. The nymphs enter steeply, under the sighter."]])
    + p("**Warum nicht einfach fester werfen?** Zu viel Kraft aus der Wurfhand läuft als Schlag ins Vorfach. Der Zug bringt das Tempo ohne diesen Schlag.", "**Why not just cast harder?** Too much power from the casting hand sends a shock into the leader. The haul adds the speed without that shock.")
    + p("**Im flachen Wasser:** den Zug weglassen und weich werfen.", "**In skinny water:** leave out the haul and cast softly.")
    + fly("**Am besten für:** tiefes Wasser, wenn die Nymphen schnell nach unten sollen, **ohne mehr Gewicht**.", "**Best for:** deep water when the nymphs must get down fast, **without more weight**."))}
  ${sec("frisbee", h("Frisbee-Wurf", "Frisbee cast") + vid(["Video: Frisbee-Wurf", "Video: Frisbee cast", V.frisbee])
    + p("Flach von der Seite, ohne Rückwurf durch die Luft. Das Wasser hält das Vorfach fest und lädt die Rute, ein kurzer Schlag aus dem Handgelenk schickt die Nymphen dicht über dem Wasser los.", "Low from the side, without an aerial back cast. The water grips the leader and loads the rod, a short flick of the wrist sends the nymphs off just above the water.")
    + list("ol", [["**Griff:** Locker mit drei Punkten: Zeigefinger seitlich am Kork, Gewicht auf dem Mittelfinger, Daumen stützt.", "**Grip:** Loose, with three points: index finger on the side of the cork, weight on the middle finger, thumb in support."], ["**Anker:** Die Nymphen hängen stromab, die Rute zeigt schräg stromab. Die Strömung nimmt alles Lose heraus.", "**Anchor:** The nymphs hang downstream, the rod is angled downstream. The current takes out the slack."],
      ["**Laden:** Der Arm führt die Spitze langsam stromauf, die Rute parallel zum Wasser, bis die Nymphen an der Oberfläche sind.", "**Load:** The arm slowly moves the tip upstream, rod parallel to the water, until the nymphs reach the surface."],
      ["**Schlag:** Aus dem Handgelenk, oft läuft die Spitze nur etwa 30 cm. Mit der Vorhand drückt der Zeigefinger, mit der Rückhand führt er. Dazu ein kurzer Zug der Schnurhand.", "**Flick:** From the wrist, the tip often travels only about a foot. On the forehand the index finger pushes, on the backhand it leads. Add a short single haul."],
      ["**Stopp:** Stoppen und Vorfach freigeben. Die Nymphen fliegen gerade zum Ziel, das Tippet ist beim Auftreffen straff.", "**Stop:** Stop and release the leader. The nymphs fly straight to the target, the tippet is tight on landing."]])
    + p("**Lädt die Rute zu wenig?** Noch tiefer beginnen, dann haftet mehr Vorfach am Wasser.", "**Rod not loading enough?** Start even lower, then more leader grips the water.")
    + p("**Typischer Fehler:** Das Handgelenk nach oben drehen. Dann fliegen die Nymphen hoch in Äste und Wind.", "**Typical mistake:** Rotating the wrist upward. Then the nymphs fly high into branches and wind.")
    + fly("**Am besten für:** unter Ästen, enge Stellen, Wind, flaches Wasser, aufliegender Sighter und **Trockenfliege mit Nymphe**.", "**Best for:** under branches, tight spots, wind, shallow water, a floating sighter and **dry-dropper**."))}
  ${sec("wind", h("Wind: Wurf, Reach, Zug", "Wind: cast, reach, strip") + vid(["Video: Werfen im Wind", "Video: casting in the wind", V.wind], ["Tipps für Wind", "tips for wind", V.wind2])
    + p("Wind drückt einen Bogen ins dünne Vorfach, und mit dem Bogen ist der Kontakt weg. Deshalb kommt die Rute gleich nach dem Wurf tief zur Seite.", "Wind pushes a bow into the thin leader, and with the bow contact is gone. That is why the rod goes low and to the side right after the cast.")
    + list("ol", [["**Strecken:** Warten, bis hinter dir alles gestreckt ist.", "**Extend:** Wait until everything is straight behind you."], ["**Wurf:** Hand hinaus, Handgelenk kippen.", "**Cast:** Hand out, flip the wrist."], ["**Reach:** Sofort danach die Hand stromab gleiten lassen wie beim Reach Cast.", "**Reach:** Right after that, slide the hand downstream as in a reach cast."],
      ["**Zug:** Lose Schnur sofort mit einem langsamen, glatten Zug aufnehmen. Die Rutenhand folgt nur der Drift.", "**Strip:** Take up slack at once with one slow, smooth strip. The rod hand only follows the drift."]])
    + p("**Andere Möglichkeit:** Rute tief, Arm steif, ein langer Zug der Schnurhand.", "**Another way:** Rod low, arm stiff, one long draw with the line hand.")
    + p("**Gegen den Wind hilft auch:** schwerere Nymphen, dünneres Vorfach und näher herangehen.", "**Also helps in wind:** heavier nymphs, a thinner leader and standing closer.")
    + p("**Typische Fehler:** Beim Werfen den Körper drehen oder kurz und ruckartig schlagen. Beides macht einen Bogen.", "**Typical mistakes:** Turning your body while casting, or a short, jerky stroke. Both create a bow.")
    + fly("**Am besten für:** Wind von vorne oder von der Seite, **Micro-Vorfächer**.", "**Best for:** wind from the front or the side, **micro leaders**."))}
  </div></div>

  ${h("Welcher Wurf wann", "Which cast when")}
  ${table([["Wurf", "Cast"], ["Wozu", "What for"], ["Platz hinten", "Room behind"], ["So kommen die Nymphen an", "How the nymphs arrive"]], [
    [["Kompakter Grundwurf", "Compact basic cast"], ["kurze Distanz, gerade stromauf", "short range, straight upstream"], ["wenig, das Rig liegt stromab im Wasser", "little, the rig lies downstream in the water"], ["an straffem Vorfach, sofort Kontakt", "on a tight leader, contact at once"]],
    [["Unten zurück, oben vor", "Under and over"], ["genau treffen, kräftigere Vorfächer", "accuracy, heavier leaders"], ["nötig", "needed"], ["von oben, straff", "from above, tight"]],
    [["Tuck Cast", "Tuck cast"], ["tiefes Wasser, leichte Nymphen", "deep water, light nymphs"], ["wenig", "little"], ["Nymphen zuerst, freier Fall", "nymphs first, free fall"]],
    [["Tuck Cast mit Zug", "Hauling tuck cast"], ["noch tiefer, ohne mehr Gewicht", "deeper still, without more weight"], ["wenig", "little"], ["steil, unter dem Sighter", "steep, under the sighter"]],
    [["Frisbee-Wurf", "Frisbee cast"], ["Äste, Wind, flaches Wasser, Trockenfliege mit Nymphe", "branches, wind, shallow water, dry-dropper"], ["keiner, nichts fliegt hinter dir hoch", "none, nothing flies up behind you"], ["flach und gerade", "low and straight"]],
    [["Wurf, Reach, Zug", "Cast, reach, strip"], ["Wind", "wind"], ["das Rig streckt sich hinten", "the rig straightens behind you"], ["mit tiefer Rute, ohne Bogen", "with a low rod, without a bow"]]])}

  ${h("Was alle Würfe gemeinsam haben", "What all these casts share")}
  ${list("ul", [["**Erst spannen, dann werfen:** Zug vom Wasser oder vom gestreckten Rig, dann weich beschleunigen.", "**Tighten first, then cast:** pull from the water or the extended rig, then accelerate smoothly."],
    ["**Klar stoppen:** Ein guter Stopp streckt das Vorfach und bringt den schnellen Kontakt. Ein geworfenes Rig landet genau und mit Kontrolle, das ist der Unterschied zum Schleudern.", "**Stop clearly:** a good stop straightens the leader and brings quick contact. A rig that is cast lands accurately and under control, that is the difference to lobbing."],
    ["**Sighter über dem Wasser** und straff beim Auftreffen, außer du lässt ihn im flachen Wasser bewusst aufliegen.", "**Sighter off the water** and tight on landing, unless you float it on purpose in shallow water."],
    ["**Gerade Linie:** Die Nymphen laufen von hinten gerade zum Ziel.", "**Straight line:** the nymphs travel straight from behind to the target."],
    ["**Leicht werfen lernen:** Schwere Nymphen spürt man beim Werfen, deshalb greift man gern dazu. Mit gutem Wurf geht es auch leichter.", "**Learn to cast light:** you can feel heavy nymphs when casting, so it is tempting to use them. With a good cast you can go lighter."]])}

  ${h("Tiefe und Kontakt steuern", "Controlling depth and contact")}
  ${table([["Lage nach dem Wurf", "Position after the cast"], ["Wirkung", "Effect"]], [
    [["Sighter straff und stromab der Nymphe", "Sighter tight and downstream of the nymph"], ["fischt höher", "fishes higher"]],
    [["Sighter über der Nymphe", "Sighter on top of the nymph"], ["fischt tiefer", "fishes deeper"]],
    [["Sighter und Nymphe stromauf", "Sighter and nymph both upstream"], ["am meisten Zeit zum Sinken", "most time to sink"]]])}
  ${p("**Schneller tief ohne Anheben:** Die Spitze zeigt auf den Sighter, dann ein langer Zug, bis er senkrecht hängt. Erst danach führen. So sinken die Nymphen schneller als beim Anheben der Rute.",
    "**Down faster without lifting:** Point the tip at the sighter, then one long pull until it hangs vertical. Only then lead. The nymphs sink faster this way than when you lift the rod.")}

  ${h("Rute und Vorfach dazu", "Rod and leader")}
  ${list("ul", [["**Rute:** ab 10 Fuß (3 m), mit weicher Spitze, die sich schon auf kurze Distanz lädt.", "**Rod:** from 10 ft, with a soft tip that loads at short range."],
    ["**Vorfach:** Es gibt nicht die eine Lösung. Üblich sind 10,5 bis 12 m durchgehendes Mono mit etwa 6 lb oder 6 bis 7,5 m durchgehend 3X bis 4X. Zum Lernen ist ein dickeres leichter zu werfen. Im Wettkampf darf das Vorfach samt Tippet höchstens doppelt so lang sein wie die Rute.", "**Leader:** There is no single answer. Common choices are 35 to 40 ft of level mono of about 6 lb, or 20 to 25 ft of level 3X to 4X. A thicker one is easier to learn with. In competitions the leader including tippet may be no longer than twice the rod."]])}
  <p><button type="button" class="linkbtn" data-go="tip">${esc(T("Vorfach berechnen →", "Work out the leader →"))}</button> <button type="button" class="linkbtn" data-go="rod">${esc(T("Rute wählen →", "Choose the rod →"))}</button></p>

  ${h("Fehlerbilder", "Casting faults")}
  ${table([["Du siehst", "You see"], ["Ursache", "Cause"], ["Abhilfe", "Fix"]], [
    [["Das Vorfach federt und landet lose", "The leader shakes and lands slack"], ["zu viel Kraft", "too much power"], ["weicher beschleunigen, das Tempo aus dem Zug holen", "accelerate more smoothly, get the speed from a haul"]],
    [["Ein Bogen im Vorfach", "A bow in the leader"], ["Körper dreht mit, kurzer ruckartiger Schlag, Wind", "body turning, short jerky stroke, wind"], ["ruhig stehen, sofort mit der Rute nachgehen, Spitze tief", "stand still, follow with the rod at once, tip low"]],
    [["Die Nymphen hängen in den Ästen", "The nymphs end up in the branches"], ["Handgelenk dreht nach oben, Rückwurf zu hoch", "wrist rotates upward, back cast too high"], ["flach werfen wie eine Frisbee", "cast flat like a Frisbee"]],
    [["Kein Kontakt nach dem Auftreffen", "No contact after landing"], ["Spitze gesenkt oder Tuck in zu schnellem Wasser", "tip dropped, or a tuck in water that is too fast"], ["Spitze oben lassen, Sighter straff halten", "keep the tip up, keep the sighter tight"]],
    [["Der Vorwurf hat keine Kraft", "The forward cast has no power"], ["Nymphen hängen noch nicht stromab, Rute zu hoch", "the nymphs are not hanging downstream yet, rod too high"], ["aufsteigen lassen, tiefer beginnen", "let them swing up, start lower"]]])}
  </div>`;
  $$("[data-w]", host).forEach(el => A.mount(el, el.dataset.w));
  /* neben dem Player steht nur die Anleitung zum gewählten Wurf */
  const details = $$(".spy-detail", host), showCast = id => details.forEach(d => { d.hidden = d.dataset.casts !== id; });
  showCast(EURO_DATA.geo.pdefault);
  host.addEventListener("spy-cast", e => showCast(e.detail.id));
  details.forEach(CASTKIT.guide);
  foldSections(host.firstElementChild, []);
  pageMenu(host, () => castHeads(host));
})();
