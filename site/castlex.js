"use strict";
/* Wiki (Techniken): Werf-Lexikon. Techniken rund um das Werfen, die keine eigenen Würfe sind, zum Nachschlagen.
   Quellen stehen nicht im Text, sondern gesammelt im Quellen-Verzeichnis (Ressourcen); am Eintrag bleibt nur das Video. */
(function castLexicon() {
  const host = $("#tab-castlex");
  if (!host) return;
  const YT = id => "https://www.youtube.com/watch?v=" + id;
  const V = T("Video-Kurs", "Video course");
  const S = {
    ffidef: ["FFI", "https://www.flyfishersinternational.org/Fly-Casting-Education/FFI-Fly-Casting-Definitions"],
    ffipu: ["FFI", "https://flyfishersinternational.org/Learn/Learning-Center-Resources/Fly-Casting/Casting-Instruction/Pick-Up-and-Lay-Down-Cast"],
    ffirpu: ["FFI", "https://www.flyfishersinternational.org/Learn/Learning-Center-Resources/Fly-Casting/Casting-Videos/The-Roll-Cast-Pickup"],
    fficod: ["FFI", "https://www.flyfishersinternational.org/Learn/Learning-Center-Resources/Fly-Casting/Casting-Instruction/Change-of-Direction"],
    ogrip: ["Orvis", "https://howtoflyfish.orvis.com/video-lessons/fly-casting/237-fly-casting-grip-and-rod-tip-position"],
    opause: ["Orvis", "https://howtoflyfish.orvis.com/video-lessons/fly-casting/235-fly-casting-pause-and-rod-angles"],
    oshoot: ["Orvis", "https://howtoflyfish.orvis.com/video-lessons/fly-casting/239-shooting-and-handling-line"],
    omend: ["Orvis", "https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/307-mending-line"],
    owind: ["Orvis", "https://howtoflyfish.orvis.com/video-lessons/toms-short-tips/1699-how-to-deal-with-wind-in-fly-fishing"],
    onymph: ["Orvis", "https://www.orvis.com/how-do-i-nymph-with-an-indicator-split-shot-and-multiple-flies.html"],
    ffloop: ["Fly Fisherman", "https://www.flyfisherman.com/editorial/fly-casting-loop-control/463750"],
    ffback: ["Fly Fisherman", "https://www.flyfisherman.com/editorial/jaworowski-fly-casting-backcast/510875"],
    ffwind: ["Fly Fisherman", "https://www.flyfisherman.com/editorial/tips-for-effectively-casting-in-wind/152168"],
    ffweight: ["Fly Fisherman", "https://www.flyfisherman.com/editorial/how-to-fly-cast-weighted-fly-line/152074"],
    ffdiag: ["Fly Fisherman", "https://www.flyfisherman.com/editorial/diagnosing-your-cast/510814"],
    gg5: ["Gink & Gasoline", "https://www.ginkandgasoline.com/fly-casting-2/the-5-essentials-of-a-good-fly-cast-revisited/"],
    ggclear: ["Gink & Gasoline", "https://www.ginkandgasoline.com/fly-fishing-photography/keep-it-clean-with-a-clearing-cast"],
    gg100: ["Gink & Gasoline", "https://www.ginkandgasoline.com/fly-fishing-tips-technique/making-a-100-foot-cast-is-easier-than-you-think/"],
    ggplan: ["Gink & Gasoline", "https://www.ginkandgasoline.com/fly-fishing-tips-technique/practice-your-fly-casting-with-a-plan"],
    mcpause: ["MidCurrent", "https://midcurrent.com/?p=9303"],
    mcready: ["MidCurrent", "https://midcurrent.com/?p=4779"],
    mcacc: ["MidCurrent", "https://midcurrent.com/?p=4399"],
    mctail: ["MidCurrent", "https://midcurrent.com/techniques/fly-casting-how-to-avoid-tailing-loops/"],
    sxtrack: ["Sexyloops", "https://www.sexyloops.com/articles/tracking.shtml"],
    sxdrift: ["Sexyloops", "https://www.sexyloops.com/flycast/drift/"],
    sxhaul: ["Sexyloops", "https://www.sexyloops.com/flycasting/thauling.shtml"],
    sxcod: ["Sexyloops", "https://www.sexyloops.com/flycasting/tchangedirection.shtml"],
    satail: ["Scientific Anglers", "https://scientificanglers.com/special-delivery-bruce-richards-tailing-loops-cause-and-remedy/"]
  };
  const G = {basis: T("Grundlagen", "Basics"), stroke: T("Wurfbewegung steuern", "Controlling the stroke"), line: T("Schnurhand und Schnur", "Line hand and line"),
    water: T("Schnur auf dem Wasser", "Line on the water"), special: T("Besondere Lagen", "Special situations"), fault: T("Fehler erkennen", "Faults"), practice: T("Üben", "Practice")};

  /* Einträge: g = Gruppe, n = Name, d = was es ist, how = So geht's, watch = Darauf achten, fix = Typische Fehler, v = Video-Kurs [id, Sekunde], src = Quellen */
  const E = [
    {g: "basis", n: ["Begriffe am Wurf", "Casting terms"],
      d: ["**Wurfbewegung** ist die Bewegung der Rute, die eine Schlaufe formt. **Schlaglänge** ist der Weg der Hand. **Drehung** ist die Winkeländerung der Rute aus Handgelenk oder Körper. Der **Wurfwinkel** ist der Winkel zwischen Anfang und Stopp, das „Tortenstück“. Die Schlaufe hat einen unteren Teil an der Rute, einen oberen Teil mit der Fliege und vorne die Nase.",
        "The **casting stroke** is the rod movement that forms a loop. **Stroke length** is how far the hand travels. **Rotation** is the rod's change of angle, from wrist or body. The **casting arc** is the angle between start and stop, the \"slice of pie\". The loop has a rod leg at the bottom, a fly leg on top with the fly, and the nose in front."],
      watch: ["Ohne Drehung gibt es keine Schlaufe. Die Schlaglänge ist dagegen zum Teil Stilsache. Wie groß der Winkel sein muss, bestimmt vor allem die Menge Schnur draußen.",
        "There is no loop without rotation. Stroke length, on the other hand, is partly a matter of style. How big the arc must be depends mostly on how much line is out."],
      v: ["3nq3fn6Cu20", 67], src: ["ffidef"]},
    {g: "basis", n: ["Griff und Stand", "Grip and stance"],
      d: ["Wie du die Rute hältst und wie du stehst.", "How you hold the rod and how you stand."],
      how: [["**Zeigefinger oben:** gut für leichte Schnüre und kurze Würfe. An schweren Ruten der Klassen 9 bis 12 lässt sich damit schlecht stoppen.", "**Index finger on top:** good for light lines and short casts. On heavy 9 to 12 weight rods it's hard to stop well."],
        ["**Daumen oben:** der Allround-Griff. Wohin der Daumen zeigt, dahin geht die Rutenspitze.", "**Thumb on top:** the all-round grip. Where the thumb points, the rod tip goes."],
        ["**V-Griff:** Daumen seitlich, die Hand umschließt den Griff wie ein V.", "**V grip:** thumb on the side, the hand wraps the grip in a V."]],
      watch: ["Die Hand bleibt locker und greift erst im Stopp fest zu. Für genaue Würfe Rute, Schulter und Fuß auf das Ziel ausrichten. Bei Grundwürfen steht die Rolle senkrecht unter der Rute.",
        "Keep the hand relaxed and only squeeze at the stop. For accurate casts line up rod, shoulder and foot with the target. For basic casts the reel hangs straight below the rod."],
      fix: ["Wer das Handgelenk zu viel abknickt, kann zum Zeigefinger-Griff wechseln: Er bremst das Abknicken.", "If you break your wrist too much, try the index-finger grip: it limits wrist movement."],
      v: ["3nq3fn6Cu20", 558], src: ["ogrip", "ffloop"]},
    {g: "basis", n: ["Rute laden, keine lose Schnur", "Loading the rod, no slack"],
      d: ["Das Gewicht der Schnur biegt die Rute, sie speichert Energie und gibt sie im Stopp an die Schnur ab. Liegt lose Schnur dazwischen, bewegt sich die Rute ohne sich zu biegen, und es entsteht keine Schlaufe.",
        "The weight of the line bends the rod; it stores energy and releases it into the line at the stop. With slack in between, the rod moves without bending and no loop forms."],
      how: [["Mit der Rutenspitze unten und gestreckter Schnur anfangen.", "Start with the rod tip low and the line straight."],
        ["Vom ersten Moment an spüren, wie sich die Rute biegt.", "Feel the rod bend from the very first moment."],
        ["Vor jedem Schlag die Schnur gestreckt werden lassen.", "Let the line straighten before each stroke."],
        ["Lose Schnur einholen, einen Schritt zurück machen oder mit einem Rollwurf strecken.", "Remove slack by stripping in, stepping back or straightening it with a roll cast."]],
      fix: ["Bei viel Schnur draußen frisst lose Schnur den ganzen Wurfwinkel, die Fliege schlägt hinten auf.", "With a lot of line out, slack uses up the whole arc and the fly hits the ground behind you."],
      v: ["lXcHeNY1eT8", 36], src: ["gg5", "ffipu"]},
    {g: "basis", n: ["Gleichmäßig beschleunigen, abrupt stoppen", "Smooth acceleration, abrupt stop"],
      d: ["Eine durchgehende Beschleunigung, die in einem meist abrupten Stopp endet. Der Stopp formt die Schlaufe.", "One continuous acceleration that ends in a stop that is usually abrupt. The stop forms the loop."],
      how: [["**Pinsel-Übung:** Rutenspitze in Wasser tauchen und wie mit einem Pinsel werfen. Tropfen nur auf dem Handrücken: gleichmäßig. Kein Wasser: zu langsam angefangen. Wasser im Ärmel: zu schnell angefangen.", "**Paintbrush drill:** dip the rod tip in water and cast as if with a brush. Drops only on the back of your hand: smooth. No water: you started too slowly. Water up your sleeve: you started too fast."],
        ["Je härter der Stopp, desto flacher spritzt das Wasser.", "The harder the stop, the flatter the spray."]],
      watch: ["Erst langsam, dann schnell heißt zweimal beschleunigen. Ruckartiges Zustoßen gibt eine gekreuzte Schlaufe. Fest zupacken nur im Stopp.", "Slow then fast means accelerating twice. A sudden punch gives a tailing loop. Grip hard only at the stop."],
      fix: ["Zu wörtlich genommenes „langsam anfangen“ lässt die Rute erst spät biegen und führt zu gekreuzten Schlaufen. Sanft anfangen ja, aber die Rute muss sich von Anfang an biegen.", "Taking \"start slowly\" too literally makes the rod bend late and leads to tailing loops. Start gently, yes, but the rod must bend from the start."],
      v: ["3nq3fn6Cu20", 220], src: ["gg5", "ffidef", "satail"]},
    {g: "basis", n: ["Schlaufe und Bahn der Rutenspitze", "Loop and rod tip path"],
      d: ["Die Bahn der Rutenspitze und wo sie stoppt bestimmen Größe, Form und Richtung der Schlaufe. Wohin die Spitze im Stopp läuft, dahin fliegt die Schnur.", "The path of the rod tip and where it stops set the loop's size, shape and direction. Wherever the tip is travelling at the stop, that's where the line goes."],
      how: [["**Gerade Bahn:** enge Schlaufe mit parallelen Teilen. Für Weite, Genauigkeit, Tempo und leichte Fliegen.", "**Straight path:** narrow loop with parallel legs. For distance, accuracy, speed and light flies."],
        ["**Bogenförmige Bahn:** weite Schlaufe. Für schwere Fliegen, Sinkspitzen und Montagen mit mehreren Nymphen.", "**Arched path:** wide loop. For heavy flies, sink tips and rigs with several nymphs."],
        ["**Delle in der Bahn:** gekreuzte Schlaufe (Tailing Loop), der obere Teil taucht unter den unteren, es gibt Knoten im Vorfach.", "**Dip in the path:** tailing loop, the fly leg dips under the rod leg, and you get knots in the leader."]],
      watch: ["Erst die Biegung der Rute lässt die Spitze gerade laufen. Ohne Biegung läuft sie im Bogen.", "Only the bend in the rod lets the tip travel straight. Without a bend it arcs."],
      v: ["S2AwXmJuz1A", 5], src: ["ffloop", "ffidef"]},

    {g: "stroke", n: ["Mehr Schnur, mehr Tempo", "More line, more speed"],
      d: ["Wie du den Wurf an Schnurlänge und Schnurtempo anpasst.", "How to adjust the cast to line length and line speed."],
      how: [["**Mehr Schnur (etwa 9 auf 15 m):** größerer Winkel, mehr Kraft, längere Pause sind nötig. Längerer Schlag mit mehr Körper und flachere Bahn sind möglich.", "**More line (about 9 to 15 m):** a bigger arc, more force and a longer pause are needed. A longer stroke with more body and a flatter trajectory are optional."],
        ["**Mehr Tempo:** Die Rute biegt sich mehr, der Winkel wächst etwas, mehr Beschleunigung, kürzere Pause. Die Schlaufe dabei gleich groß halten.", "**More speed:** the rod bends more, the arc grows a little, more acceleration, a shorter pause. Keep the loop the same size."],
        ["**Rutenteile:** Kurze Schnur arbeitet mit der Spitze, um 12 bis 15 m mit der Mitte, lange Schnur mit dem Handteil.", "**Rod sections:** a short line works the tip, about 12 to 15 m the middle, a long line the butt."]],
      watch: ["Langsame Würfe für feine Präsentation, schnelle gegen Wind und unter Hindernisse.", "Slow casts for delicate presentation, fast ones for wind and under obstacles."],
      fix: ["Tempo mit der Schlaglänge machen, nicht mit dem Handgelenk, und sanft anfangen, sonst kreuzt sich die Schlaufe.", "Make speed with stroke length, not the wrist, and start smoothly, or the loop tails."],
      v: ["imIjuHEU9A0", 171], src: ["gg5", "mcpause"]},
    {g: "stroke", n: ["Timing und Pause", "Timing and the pause"],
      d: ["Die Pause ist die Zeit zwischen Rück- und Vorwurf. Der nächste Schlag beginnt, wenn sich die Schnur gerade streckt, eher einen Hauch früher. Mehr Schnur braucht eine längere Pause.",
        "The pause is the time between back and forward cast. The next stroke starts as the line straightens, if anything a touch early. More line needs a longer pause."],
      how: [["**Zu lange:** Die Schnur sackt ab, es gibt lose Schnur, eine weitere Schlaufe, und die Fliege tickt hinten auf.", "**Too long:** the line drops, you get slack, a wider loop, and the fly ticks behind you."],
        ["**Zu kurz:** Die Schnur ist noch nicht gestreckt, der Wurf fällt in sich zusammen, oft mit Peitschenknall.", "**Too short:** the line isn't straight yet and the cast collapses, often with a whip-crack."]],
      watch: ["Erst prüfen, ob die Beschleunigung die Schnur überhaupt strecken kann. Beim Rückwurf über die Schulter schauen. Mit geschlossenen Augen spüren, wann die Schnur ankommt.",
        "First check that the acceleration can straighten the line at all. Look over your shoulder at the back cast. Close your eyes and feel when the line arrives."],
      fix: ["Manche Quellen wollen erst starten, wenn die Schnur ganz gestreckt ist. Für die meisten passt: kurz bevor sie sich streckt, wenn sie wie ein Spazierstock aussieht.", "Some sources only start once the line is fully straight. For most casters this works: just before it straightens, when it looks like a walking stick."],
      v: ["HeqqQO6RYog", 37], src: ["opause", "ffback", "gg100"]},
    {g: "stroke", n: ["Schlaufen bewusst öffnen und schließen", "Opening and closing loops on purpose"],
      d: ["Die Größe des Wurfwinkels ist der wichtigste Hebel: kleiner Winkel, enge Schlaufe; großer Winkel, weite Schlaufe.", "The size of the casting arc is the main lever: a small arc gives a narrow loop, a big arc a wide one."],
      how: [["**Weite Schlaufe vorne:** hart stoppen, Rute mit dem Handgelenk bis etwa 20° über die Waagerechte absenken, dann gerade wieder hoch.", "**Wide front loop:** stop hard, roll the rod down with the wrist to about 20° above horizontal, then straight back up."],
        ["**Enge Schlaufe hinten:** tief nach hinten ziehen, erst schieben, dann drehen, und in derselben Ebene bleiben.", "**Narrow back loop:** pull back low, translate first, then rotate, and stay in the same plane."]],
      fix: ["Zu enge Schlaufen bei Nymphen-Montagen und Streamern lassen die Fliegen aneinanderschlagen.", "Loops too narrow for nymph rigs and streamers make the flies hit each other."],
      v: ["2001jsbhBTI", 66], src: ["ffloop"]},
    {g: "stroke", n: ["Gerade Spur (Tracking)", "Tracking"],
      d: ["Die Spur ist der Weg der Rutenspitze von oben gesehen. Läuft sie gerade, liegen Rück- und Vorwurf genau gegenüber, und die Schlaufen sind am effizientesten. Gewollt gebogen ist sie nur bei Kurven- und Ovalwürfen.",
        "Tracking is the path of the rod tip seen from above. If it runs straight, back and forward casts lie exactly opposite and the loops are most efficient. It's deliberately curved only for curve and oval casts."],
      how: [["Die Hand läuft wie in einer Rinne, die Rolle dreht sich nicht.", "The hand travels as if in a trough; the reel doesn't twist."],
        ["Übung: Rückwurf auf eine Linie auf dem Rasen legen, an einer Wand oder vor einem Spiegel werfen.", "Drill: lay the back cast along a line on the grass, cast along a wall or in front of a mirror."]],
      fix: ["Drehen des Handgelenks am Ende des Vorwurfs zieht das Vorfach zur Seite. Viele werfen den Rückwurf ein ganzes Stück neben der Linie.", "Twisting the wrist at the end of the forward cast hooks the leader sideways. Many casters throw the back cast well off line."],
      v: ["O8nFbgWXo0I", 153], src: ["sxtrack", "ffidef"]},
    {g: "stroke", n: ["Drift", "Drift"],
      d: ["Nach dem Stopp die Rute weiter in Wurfrichtung bewegen, während sich die Schnur abrollt. Ruhig und fein, kein Ruck.", "After the stop, keep moving the rod in the direction of the cast while the line unrolls. Calm and subtle, not a yank."],
      how: [["Verlängert den Schlag für den nächsten Wurf.", "Lengthens the stroke for the next cast."],
        ["Schießt du im Rückwurf Schnur, wächst durch die Drift der Winkel mit der Schnur, sonst kreuzt sich die Schlaufe vorne.", "If you shoot line on the back cast, drifting lets the arc grow with the line; otherwise the front loop tails."]],
      watch: ["Erst lernen, wenn der Grundwurf wiederholbar sitzt.", "Learn it only once your basic stroke is repeatable."],
      v: ["aqDl9Y8HA80", 30], src: ["sxdrift", "ffidef"]},
    {g: "stroke", n: ["Wurfebenen, über die andere Schulter, Rückhand", "Casting planes, off-shoulder, backhand"],
      d: ["Die Wurfebene kann senkrecht, schräg, seitlich oder über die andere Schulter liegen. Du wechselst sie wegen Hindernissen und Wind.", "The casting plane can be vertical, angled, sidearm or over the other shoulder. You change it for obstacles and wind."],
      how: [["**Über die andere Schulter:** Rutenspitze über die Gegenschulter neigen, gleicher Winkel wie auf der Wurfseite.", "**Off-shoulder:** lean the rod tip over the opposite shoulder, same arc as on your casting side."],
        ["**Auf dem Rückwurf ablegen:** zum Ziel drehen und den Rückwurf als Präsentation nutzen.", "**Deliver on the back cast:** turn so the back cast becomes the presentation."],
        ["**Tiefer werfen:** Je flacher die Ebene, desto mehr beschleunigen; die Füße mitdrehen.", "**Lower planes:** the flatter the plane, the more acceleration; turn your feet with it."]],
      watch: ["Stell dich so, dass der Wind die Schlaufe von dir wegbläst. Viele gehen über die Gegenschulter zu weit nach hinten, dann öffnet sich die Schlaufe.", "Stand so the wind blows the loop away from you. Many go too far back over the other shoulder, which opens the loop."],
      v: ["wuFvv_5z1X4", 5], src: ["opause", "owind", "ffwind"]},

    {g: "line", n: ["Schnur abheben", "Line pick-up"],
      d: ["Der Anfang jedes Überkopfwurfs, und die häufigste Fehlerquelle.", "The start of every overhead cast, and the most common source of faults."],
      how: [["Rutenspitze unten, Schnur gestreckt.", "Rod tip low, line straight."], ["Gleichmäßig anheben, bis der Knoten zwischen Schnur und Vorfach das Wasser verlässt.", "Lift smoothly until the line-to-leader knot leaves the water."],
        ["Dann zum Stopp beschleunigen, etwa auf 12 bis 1 Uhr.", "Then accelerate to the stop, at about 12 to 1 o'clock."]],
      fix: ["Liegt lose Schnur auf dem Wasser, nicht dagegen ankämpfen: mit einem Rollwurf strecken und neu anfangen.", "If there's slack on the water, don't fight it: straighten it with a roll cast and start again."],
      v: ["aqe9h_Szh44", 158], src: ["ffipu", "ogrip"]},
    {g: "line", n: ["Abheben mit dem Rollwurf", "Roll-cast pick-up"],
      d: ["Ein nach hinten gekippter Rollwurf: weiter hinten anfangen und höher stoppen. Die Bahn nach oben hebt Schnur und Fliege vom Wasser, dann folgt direkt ein Rückwurf.",
        "A roll cast tilted back: start further back and stop higher. The upward path lifts line and fly off the water, then a back cast follows straight away."],
      how: [["Gegen lose Schnur, bei einer Fliege, die schnell auf dich zutreibt, für Sinkschnüre, wenn die Fliege schon oben ist, und wenn Treibgut vor dir liegt.", "For slack, a fly drifting quickly towards you, sinking lines once the fly is near the surface, and debris in front of you."]],
      v: ["3GUoXmqR-Ko", 36], src: ["ffirpu"]},
    {g: "line", n: ["Schnur schießen lassen", "Shooting line"],
      d: ["Im Stopp die Schnur loslassen, damit die Schlaufe zusätzliche Schnur mitzieht.", "Let go of the line at the stop so the loop pulls extra line out."],
      how: [["Erst im Stopp loslassen, nicht während der Bewegung.", "Release at the stop, not during the stroke."], ["Nur eine enge, saubere Schlaufe zieht viel Schnur mit. Wer zu viel Kraft gibt, schießt weniger.", "Only a tight, clean loop pulls a lot of line. Trying too hard shoots less."],
        ["Übung: dreimal abheben und schießen, jedes Mal etwas mehr Winkel, Kraft und Pause.", "Drill: pick up and shoot three times, each time a little more arc, force and pause."]],
      watch: ["Weniger Leerwürfe heißt weniger Fehler und weniger verscheuchte Fische.", "Fewer false casts mean fewer faults and fewer spooked fish."],
      fix: ["Zu früh losgelassen wickelt sich die Schnur um Arm oder Rute.", "Released too early, the line wraps around your arm or the rod."],
      v: ["FgukWphnP4k", 66], src: ["oshoot"]},
    {g: "line", n: ["Timing beim Zug (Haul)", "Haul timing"],
      d: ["Der Zug mit der Schnurhand macht die Schnur schneller. Wie der Doppelzug abläuft, steht bei den Einhandwürfen.", "The pull with the line hand speeds up the line. How the double haul works is on the single-hand casts page."],
      how: [["Ziehen, wenn sich die Rute biegt, und mit dem Stopp fertig sein. Dann die Hand wieder zur Rute führen.", "Haul as the rod bends and finish with the stop. Then let the hand drift back up to the rod."],
        ["Nicht so lang ziehen, dass zwischen Hand und erstem Ring lose Schnur entsteht.", "Don't haul so long that slack forms between your hand and the first guide."]],
      watch: ["Schon auf 12 bis 15 m spart der Zug Kraft. Erst saubere Schlaufen ohne Zug lernen.", "Even at 12 to 15 m the haul saves effort. Learn clean loops without a haul first."],
      fix: ["Wichtiger als die Länge des Zugs ist sein Tempo, möglichst nah am Stopp.", "The speed of the haul matters more than its length, as close to the stop as possible."],
      v: ["OaWvKN-snyg", 222], src: ["sxhaul"]},
    {g: "line", n: ["Schnur bereithalten für schnelle Würfe", "Line management for quick shots"],
      d: ["Für Fische, die plötzlich auftauchen: Schnur so vorbereiten, dass sie sauber abläuft.", "For fish that show up suddenly: prepare the line so it pays out cleanly."],
      how: [["Die nötige Schnur von der Rolle ziehen, einmal ganz auswerfen und wieder einholen. So liegt oben, was zuerst rausgeht.", "Strip the line you need off the reel, cast it all out once and strip it back in. That way the line that leaves first lies on top."],
        ["Bereit: etwa eine Rutenlänge Schnur draußen, Fliege am Hakenbogen halten, auf Zuruf ein bis zwei Leerwürfe und schießen.", "Ready: about a rod length of line out, hold the fly by the hook bend, on the call make one or two false casts and shoot."],
        ["Watend: zwei große Schlaufen in der Hand halten, damit die Schnur nicht im Wasser treibt.", "Wading: hold two big loops in your hand so the line doesn't float on the water."]],
      v: ["3WNw3QmLfLs", 305], src: ["ggclear", "mcready"]},
    {g: "line", n: ["Richtung wechseln", "Changing direction"],
      d: ["Der Rückwurf muss genau entgegengesetzt zum neuen Ziel liegen.", "The back cast must point directly away from the new target."],
      how: [["Kleine Wechsel sind leichter zu kontrollieren.", "Small changes are easier to control."],
        ["Mit Rollwurf-Abheben, schrägem Rückwurf und Vorwurf schaffst du rund 60 bis 70° auf einmal.", "With a roll-cast pick-up, an angled back cast and a forward cast you get round about 60 to 70° in one go."],
        ["Für große Winkel sind Spey-Würfe das beste Werkzeug.", "For big angles, spey casts are the best tool."]],
      fix: ["Mit vielen Leerwürfen Stück für Stück zu drehen dauert lange und verscheucht Fische.", "Turning bit by bit with lots of false casts takes long and spooks fish."],
      v: ["GodAcGopACA", 91], src: ["fficod", "sxcod"]},

    {g: "water", n: ["Schleppen und Mending", "Drag and mending"],
      d: ["Die Fliege schleppt, wenn sie schneller oder langsamer als die Strömung treibt. Fische nehmen sie dann oft nicht. Mending heißt, die Schnur nach dem Stopp mit der Rute umzulegen.",
        "The fly drags when it moves faster or slower than the current. Fish often refuse it then. Mending means rearranging the line with the rod after the stop."],
      how: [["**Auf dem Wasser:** Mit einer rollwurfartigen Bewegung den Bogen in der Schnur umlegen. Die Schnur dafür kurz anheben.", "**On the water:** flip the belly in the line with a roll-cast-like motion. Lift the line briefly first."],
        ["**In der Luft:** Reach Cast und S-Wurf, siehe Einhandwürfe.", "**In the air:** reach cast and wiggle cast, see the single-hand casts page."]],
      watch: ["Mehrere kleine Mends können die Fliege stromab zu einem Fisch füttern. Auf sehr langer Schnur verlieren Mends an Wirkung.", "Several small mends can feed the fly downstream to a fish. On very long lines mends lose their effect."],
      v: ["hXiBGn-f0w4", 92], src: ["omend", "ffidef"]},
    {g: "water", n: ["Wie die Schnur landet", "How the line lands"],
      d: ["Die Präsentation: Fliege, Vorfach und Schnur sollen so landen, dass die Fliege natürlich treibt.", "The presentation: fly, leader and line should land so the fly drifts naturally."],
      how: [["Den letzten Vorwurf fest stoppen und die Spitze nicht am Ende fallen lassen, außer du willst einen Haufen.", "Stop the delivery firmly and don't drop the tip at the end unless you want a pile."],
        ["Am besten landet alles gleichzeitig, oder die Fliege zuerst.", "Ideally everything lands at once, or the fly first."],
        ["Zu viel Schnur für einen nahen Fisch: Arm zurückziehen und die Schnur sanft fallen lassen.", "Too much line for a close fish: pull your arm back and let the line drop softly."]],
      fix: ["Wer die Rute ruckartig senkt, häuft die Schnur an der Spitze auf.", "Jerking the rod down piles the line up at the rod tip."],
      v: ["1UG4nyV61QM", 738], src: ["ffwind", "gg5"]},

    {g: "special", n: ["Werfen bei Wind", "Casting in wind"],
      d: ["Mehr Schnurtempo, enge Schlaufen, ein Zug, und das Vorfach knapp über dem Wasser abrollen. Brille und Kappe tragen. „Windknoten“ sind in Wahrheit gekreuzte Schlaufen.",
        "More line speed, narrow loops, a haul, and unroll the leader just above the water. Wear glasses and a cap. \"Wind knots\" are really tailing loops."],
      how: [["**Wind auf die Wurfschulter:** seitlicher werfen, über die andere Schulter, auf dem Rückwurf ablegen oder den Ovalwurf nehmen.", "**Wind on the casting shoulder:** cast more sidearm, over the other shoulder, deliver on the back cast or use the oval cast."],
        ["**Rückenwind:** kurzer, enger, flacher Rückwurf mit Zug.", "**Tailwind:** a short, tight, low back cast with a haul."],
        ["**Gegenwind:** enge Schlaufe, Tempo, hinten etwas höher, vorne tief. Ein kürzeres, steiferes Vorfach hilft.", "**Headwind:** narrow loop, speed, a little higher behind and low in front. A shorter, stiffer tippet helps."]],
      v: ["3VZHM-xXUuY", 122], src: ["ffwind", "owind"]},
    {g: "special", n: ["Schwere Fliegen, Bissanzeiger, Sinkschnüre", "Heavy flies, indicators, sinking lines"],
      d: ["Schweres Gerät verzeiht keine engen Schlaufen und keinen Ruck.", "Heavy rigs don't forgive tight loops or jolts."],
      how: [["Die Fliege erst nach oben holen, durch Anheben oder Einholen. Aus der Tiefe lässt sie sich nicht rollen.", "Bring the fly up first by lifting or stripping. You can't roll it out of deep water."],
        ["Mit Rollwurf-Abheben starten oder den Zug des Wassers als Rückwurf nutzen, sobald die Schnur gestreckt ist.", "Start with a roll-cast pick-up or use the water's pull as your back cast once the line is straight."],
        ["Mit ovaler Bewegung unter Spannung bleiben, damit die Fliege nie stoppt. Langsamer ziehen, weitere Schlaufen, kaum Leerwürfe.", "Keep tension with an oval motion so the fly never stops. Haul slower, wider loops, hardly any false casts."]],
      fix: ["Bei Schusskopf und schwerer Fliege die Verbindung zur Running Line etwa 30 cm innerhalb der Rutenspitze halten.", "With a shooting head and a heavy fly, keep the junction with the running line about 30 cm inside the rod tip."],
      v: ["0AhDzKL_zbA", 199], src: ["ffweight", "onymph"]},
    {g: "special", n: ["Weit werfen", "Distance casting"],
      d: ["Weite kommt aus Technik und Timing, nicht aus Kraft: ein sauberer Einhandwurf plus Schießen.", "Distance comes from technique and timing, not power: a clean one-hand cast plus shooting."],
      how: [["Langer Schlag mit Körpereinsatz, die Drehung erst spät, wie beim Speerwurf.", "A long stroke with body movement and late rotation, like throwing a spear."],
        ["Nur so viel Schnur in der Luft halten, wie du mit sauberen Schlaufen tragen kannst. Höchstens drei Leerwürfe, auf beiden Seiten schießen.", "Carry only as much line as you can with clean loops. Three false casts at most, shoot on both strokes."],
        ["In kleinen Schritten von 1 bis 1,5 m steigern, bei Fehlern zurück.", "Build up in small steps of 1 to 1.5 m; back off when it fails."]],
      fix: ["Zu viel Schnur in der Luft und zu viele Leerwürfe sind die häufigsten Weitenkiller.", "Carrying too much line and too many false casts are the most common distance killers."],
      v: ["OaWvKN-snyg", 66], src: ["gg100"]},
    {g: "special", n: ["Genau werfen", "Accuracy"],
      d: ["Auf das Ziel schauen, nicht zielen, wie ein Werfer beim Baseball. Wiederholung erledigt den Rest.", "Look at the target, don't aim, like a baseball pitcher. Repetition does the rest."],
      how: [["Enge Schlaufe, gerade Spur, für nahe Ziele steiler.", "Tight loop, straight tracking, steeper for close targets."], ["Die Rutenspitze auf einer Linie zum Ziel führen.", "Drive the rod tip along a line towards the target."],
        ["Übung: Blätter oder Hütchen auf dem Rasen in zufälliger Reihenfolge treffen.", "Drill: hit leaves or cones on the lawn in random order."]],
      watch: ["So langsam werfen, wie es mit sauberen Schlaufen geht. Zu kurz: im Vorwurf etwas nach vorne lehnen. Zu weit: einen Schritt zurück.", "Cast as slowly as clean loops allow. Short? Lean forward on the delivery. Long? Step back."],
      v: ["LOiKVB_Kb1c", 31], src: ["mcacc"]},

    {g: "fault", n: ["Fehler finden", "Finding faults"],
      d: ["Erst Schnur und Schlaufe ansehen, dann die Rute, dann Körper und Hand.", "Look at the line and loop first, then the rod, then body and hand."],
      how: [["Die klassischen Fehler: gekreuzte Schlaufe durch Kriechen oder falsche Kraft, zu viel Handgelenk, schiefe Spur, lose Schnur, schwacher Stopp.", "The classic faults: tailing loop from creep or poor power, too much wrist, crooked tracking, slack, a weak stop."],
        ["Spur von hinten beobachten, dich filmen, jemanden auf die Rutenspitze schauen lassen.", "Watch tracking from behind, film yourself, have someone watch the rod tip."],
        ["Den Fehler bewusst übertreiben, dann weniger machen.", "Exaggerate the fault on purpose, then do less of it."]],
      watch: ["Die Ursache beheben, nicht das Symptom. Eine Bahn nach unten im Vorwurf kommt oft vom Rückwurf.", "Fix the cause, not the symptom. A downward forward path often comes from the back cast."],
      v: ["_0gaI8d3ZMI", 30], src: ["ffdiag"]},
    {g: "fault", n: ["Gekreuzte Schlaufe (Tailing Loop) und Kriechen", "Tailing loops and creep"],
      d: ["Der obere Teil der Schlaufe taucht unter den unteren und kreuzt ihn, es gibt Knoten im Vorfach. Ursache ist immer eine Delle in der Bahn der Rutenspitze.", "The fly leg dips below and crosses the rod leg, and you get knots in the leader. The cause is always a dip in the rod tip path."],
      how: [["**Winkel zu klein** für die Schnurlänge, durch zu frühes Stoppen oder Kriechen. Dann muss man zustoßen.", "**Arc too small** for the line length, from stopping early or creeping. Then you have to punch."],
        ["**Kraftspitze,** vor allem ein Schnappen mit dem Handgelenk am Ende.", "**Power spike,** especially a wrist snap at the end."],
        ["**Kriechen:** Die Rute wandert nach dem Stopp schon nach vorne und verkürzt den Winkel.", "**Creep:** the rod drifts forward after the stop and shortens the arc."]],
      fix: ["Gleichmäßig beschleunigen, die Rute biegt sich von Anfang an, größerer Winkel. Nach dem Stopp kurz stillhalten. Längerer Schlag, weniger Handgelenk. Den letzten Wurf wie jeden anderen behandeln.",
        "Accelerate smoothly with the rod bending from the start and a bigger arc. Hold still briefly after the stop. Longer stroke, less wrist. Treat the last cast like any other."],
      v: ["OPBnCcjiaTc", 244], src: ["satail", "mctail"]},
    {g: "fault", n: ["Zu weite, offene Schlaufen", "Wide, open loops"],
      d: ["Große Schlaufen fangen Wind und bringen lose Schnur.", "Big loops catch wind and add slack."],
      how: [["Meist zu viel Handgelenk, vor allem im Rückwurf.", "Usually too much wrist, especially on the back cast."], ["Ein Winkel, der für die Schnurlänge zu groß ist.", "An arc too big for the line length."],
        ["Ein weicher, langsamer Stopp oder die Rute hinten absinken lassen.", "A soft, slow stop or letting the rod drop behind you."]],
      fix: ["Den Rutengriff in den Ärmel stecken, damit das Handgelenk steif bleibt. An einem Punkt hinter dir stoppen. Längerer Schlag mit mehr Arm. Zuerst den Rückwurf in Ordnung bringen.",
        "Tuck the rod butt into your sleeve to keep the wrist firm. Stop at a landmark behind you. Longer stroke with more arm. Fix the back cast first."],
      v: ["1UG4nyV61QM", 184], src: ["gg5", "ffdiag"]},
    {g: "fault", n: ["Fehler im Rückwurf", "Back-cast faults"],
      d: ["Ein misslungener Vorwurf hat seine Ursache fast immer im Rückwurf.", "A failed forward cast almost always starts with the back cast."],
      how: [["**Fliege schlägt hinten auf:** Pause zu lang, zu wenig Energie, falsche Richtung, zu viel Schnur oder Rute abgesenkt.", "**Fly hits behind you:** pause too long, too little energy, wrong direction, too much line or a dropped rod."],
        ["**Hinten gut, vorne weit:** zu lange gewartet, die Schnur hing durch.", "**Good back loop, wide front loop:** you waited too long and the line sagged."],
        ["**Zu viel Kraft:** Die Spitze geht nach unten, der Winkel öffnet sich. Hoch stoppen, an einem Punkt orientieren.", "**Too much force:** the tip goes down and the arc opens. Stop high, use a landmark."]],
      watch: ["Übung: seitlich werfen und den Rückwurf auf eine Linie am Boden legen, Stück für Stück mehr Schnur.", "Drill: cast sidearm and lay the back cast along a line on the ground, adding line bit by bit."],
      v: ["NjWB-ECsSWQ", 34], src: ["ffback"]},

    {g: "practice", n: ["So übst du", "How to practise"],
      d: ["Auf dem Rasen üben: Auf dem Wasser lenken Strömung, Wellen und Fische ab.", "Practise on grass: on the water, current, chop and fish distract you."],
      how: [["Lieber dreimal pro Woche 45 Minuten als einmal drei Stunden.", "Three 45-minute sessions a week beat one three-hour session."],
        ["Nicht das Scheitern üben: zur letzten guten Weite zurück, zehn gute Würfe hintereinander, dann 60 cm mehr.", "Don't practise failure: go back to the last good distance, make ten good casts in a row, then add 60 cm."],
        ["Mit Plan: aufwärmen, wiederholen, Neues, festigen. Grundlagen vor Fortgeschrittenem.", "With a plan: warm up, review, something new, consolidate. Basics before advanced skills."]],
      watch: ["Mit geschlossenen Augen üben: Beschleunigung kann man nicht sehen, nur spüren. Planloses Werfen auf dem Rasen festigt schlechte Gewohnheiten.", "Practise with your eyes closed: you can't see acceleration, only feel it. Casting on the lawn without a plan reinforces bad habits."],
      v: ["qg6d3kYbYKE", 3], src: ["ggplan"]},
    {g: "practice", n: ["Übungen zum Nachschlagen", "Drill reference"],
      d: ["Die wichtigsten Übungen und wofür sie gut sind.", "The key drills and what they are for."],
      how: [["**Pinsel:** Beschleunigung und Stopp.", "**Paintbrush:** acceleration and stop."], ["**Keine lose Schnur:** die Rute von Anfang an biegen.", "**No slack:** bend the rod from the start."],
        ["**Schnur auf dem Rasen:** Schnur entlang eines Maßbands zwischen Hütchen legen, für gerade Spur und Bahn.", "**Line on the grass:** lay the line along a tape between cones, for straight tracking and path."],
        ["**Spiegel und Wand:** gerade Spur.", "**Mirror and wall:** straight tracking."], ["**Eng und weit im Wechsel:** Schlaufen steuern.", "**Narrow and wide in turn:** loop control."],
        ["**Langsam, mittel, schnell:** Tempo steuern.", "**Slow, medium, fast:** speed control."], ["**Weiten-Leiter:** in kleinen Schritten mehr Schnur.", "**Distance ladder:** more line in small steps."],
        ["**Ziehen mit geschlossenen Augen:** Timing des Zugs.", "**Hauling with eyes closed:** haul timing."]],
      v: ["K6zZE9SW900", 45], src: ["ggplan"]}
  ];

  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const L = x => T(x[0], x[1]);
  const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const text = e => [L(e.n), L(e.d), ...(e.how || []).map(L), e.watch ? L(e.watch) : "", e.fix ? L(e.fix) : ""].join(" ");
  E.forEach(e => addSrc("castlex", (e.src || []).map(k => S[k])));
  function card(e, open) {
    const b = (lab, x) => x ? `<p><b>${esc(lab)}</b> ${md(L(x))}</p>` : "";
    /* Nur das Video bleibt am Eintrag, die übrigen Quellen stehen im Quellen-Verzeichnis (Ressourcen) */
    const vid = `<p class="spy-vid"><span aria-hidden="true">▶</span> <a href="${esc(YT(e.v[0]) + "&t=" + e.v[1] + "s")}" target="_blank" rel="noopener">${esc(V)}</a></p>`;
    return `<details class="gl" id="cl-${E.indexOf(e)}"${open ? " open" : ""}><summary>${esc(L(e.n))}<span class="chip">${esc(G[e.g])}</span></summary><div class="gl-b">
      <p>${md(L(e.d))}</p>${e.how ? `<ul>${e.how.map(x => `<li>${md(L(x))}</li>`).join("")}</ul>` : ""}
      ${b(T("Darauf achten:", "Watch for:"), e.watch)}${b(T("Typische Fehler:", "Typical mistakes:"), e.fix)}
      ${vid}</div></details>`;
  }
  let gc = "", q = "";
  function draw() {
    const f = fold(q.trim());
    const list = E.filter(e => (!gc || e.g === gc) && (!f || fold(text(e)).includes(f)));
    $("#clCount").textContent = T(`${list.length} von ${E.length} Einträgen`, `${list.length} of ${E.length} entries`);
    $("#clList").innerHTML = list.map(e => card(e, f && list.length <= 3)).join("") || `<p class="empty">${esc(T("Kein Eintrag gefunden.", "No entry found."))}</p>`;
    $$("#clCats [data-g]").forEach(b => b.classList.toggle("on", b.dataset.g === gc));
  }
  host.innerHTML = `<div class="page-head"><h2>${esc(T("Werf-Lexikon", "Casting lexicon"))}</h2>
    <p>${esc(T("Alles rund ums Werfen, das kein eigener Wurf ist: Griff, Timing, Schnurhand, Wind, Fehler und wie du übst. Zum Nachschlagen, wenn du dir bei einer Technik unsicher bist. Die Würfe selbst findest du bei den Einhand- und den Spey-Würfen.",
      "Everything about casting that isn't a cast of its own: grip, timing, line hand, wind, faults and how to practise. Look things up here when you're unsure about a technique. The casts themselves are on the single-hand and spey pages."))}</p></div>
    <div class="filterbar"><div class="fb-row"><label class="sr" for="clQ">${esc(T("Technik suchen", "Search techniques"))}</label><input type="search" id="clQ" placeholder="${esc(T("Technik suchen, z. B. Pause, Wind, Tailing …", "Search, e.g. pause, wind, tailing …"))}"></div>
    <div class="fb-row pillrow" id="clCats"><button type="button" class="chip-btn on" data-g="">${esc(T("Alle", "All"))}</button>${Object.keys(G).map(k => `<button type="button" class="chip-btn" data-g="${k}">${esc(G[k])}</button>`).join("")}</div></div>
    <p class="hint" id="clCount"></p><div class="glossary" id="clList"></div>`;
  $("#clQ").addEventListener("input", e => { q = e.target.value; draw(); });
  $("#clCats").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (b) { gc = b.dataset.g; draw(); } });
  /* ☰ Inhalt: Kategorie antippen filtert, Eintrag antippen öffnet ihn */
  const reset = () => { if (gc || q) { gc = ""; q = ""; $("#clQ").value = ""; draw(); } };
  pageMenu(host, () => [{t: T("Alle Einträge", "All entries"), go: reset, el: () => $("#clList")}].concat(Object.keys(G).map(k => ({
    t: G[k], go: () => { gc = k; q = ""; $("#clQ").value = ""; draw(); }, el: () => $("#clList"),
    sub: E.filter(e => e.g === k).map(e => ({t: L(e.n), go: reset, el: () => $("#cl-" + E.indexOf(e))}))}))));
  /* Seitensuche: Einträge aus den Daten, nicht aus der gefilterten Liste; ein Treffer setzt die Filter zurück */
  (window.SX_LISTS = window.SX_LISTS || []).push({tab: host.id.slice(4), skip: "#clList", items: () => E.map((e, i) => ({t: L(e.n), text: text(e),
    show: () => { reset(); return $("#cl-" + i); }}))});
  draw();
})();
