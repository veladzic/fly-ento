"use strict";
/* Zusatzfunktionen: Jetzt am Wasser · Binderezepte · Tippet-Rechner · Bedingungen */

/* ---------- gemeinsame Helfer ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const monthOpts = sel => { sel.innerHTML = MONTHS_LONG.map((m, i) => `<option value="${i}">${m}</option>`).join(""); sel.value = new Date().getMonth(); };
const hookMid = g => Math.round((g.hook[0] + g.hook[1]) / 2);
const xFor = hook => Math.max(0, Math.min(8, Math.round(hook / 3)));      // Faustregel: Hakengröße ÷ 3 = X-Stärke
const GROUP_BY_ID = Object.fromEntries(ALL.map(g => [g.id, g]));
const ORDER_OF = id => { let o = null; DATA.forEach(b => b.orders.forEach(x => { if (x.id === id) o = x; })); return o; };

/* ---------- Binderezepte (Daten) ---------- */
const RECIPES = [
 /* Starter-Box, nach Insekten geordnet. main = Gruppe für den großen Imitiert-Knopf, sonst Imitiert als kleine Knöpfe aus groups
    (ohne groups keine Zeile). Rezepte nach den Orvis-Bindevideos (vid), dem Musterverzeichnis von „The Orvis Fly-Tying Guide“ (book)
    und Bindeanleitungen im Netz (web); bfly = Muster im 3D-Baukasten; fm = Produktseite des Fotos (Fulling Mill),
    drittes Feld true = das Foto zeigt ein ähnliches Muster. */
 {id:"pheasant-tail", main:"baetidae", bfly:"ptn", fm:["https://www.fullingmill.com/Pheasant-Tail-Nymph-US", "Pheasant Tail Nymph"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/692-american_pheasant_tail_nymph",
  name:"Pheasant Tail Nymph", type:T("Nymphe", "Nymph"), groups:["baetidae","leptophlebiidae","ephemerellidae"], hook:T("Nymphenhaken 2X lang #12–20", "2X-long nymph hook #12–20"), thread:T("braun 6/0 oder 70 den", "brown 6/0 or 70 denier"),
  parts:[[T("Schwanz & Hinterleib", "Tail & abdomen"),T("Fasanenschwanz-Fasern, dunkelbraun", "Pheasant tail fibers, dark brown")],[T("Rippung", "Rib"),T("Kupferdraht, fein", "Copper wire, small")],[T("Flügelscheide & Beine", "Wing case & legs"),T("Fasanenschwanz-Fasern", "Pheasant tail fibers")],["Thorax",T("Pfauenherl, zwei Fibern", "Peacock herl, two strands")],[T("Kopf", "Head"),T("Bindefaden, mit Kopflack", "Tying thread, with head cement")]],
  steps:[T("Faden eine Öhrlänge hinter dem Öhr anlegen. Kupferdraht an der zugewandten Seite einbinden und bis zum Hakenbogen festwickeln.", "Start the thread one eye-length behind the eye. Tie in the copper wire on the near side and bind it down to the bend."),
   T("Etwa 8 Fasanenfasern mit bündigen Spitzen als Schwanz einbinden, etwa ¾ der Schenkellänge.", "Tie in about 8 pheasant fibers with aligned tips as a tail, about ¾ of the shank length."),
   T("Dieselben Fasern eng nach vorn wickeln, der hängende Faden hält sie zusammen. Nach zwei Dritteln des Schenkels abbinden und die Enden abschneiden.", "Wrap the same fibers forward in touching turns; the hanging thread keeps them together. Tie them off two thirds up the shank and trim the ends."),
   T("Draht gegenläufig in offenen Spiralen bis zum Ende des Hinterleibs wickeln, sichern und abbrechen.", "Counter-wrap the wire in open spirals to the front of the abdomen, secure it and break it off."),
   T("Faden ein Drittel der Schenkellänge hinter das Öhr stellen. Etwa 10 Fasanenfasern oben einbinden, Spitzen nach hinten, so lang wie vom Öhr bis zum Hakenbogen.", "Bring the thread to one third of the shank behind the eye. Tie in about 10 pheasant fibers on top, tips pointing back, as long as from the eye to the bend."),
   T("Zwei Pfauenherl einbinden und den Thorax wickeln, kurz vor dem Öhr abbinden.", "Tie in two peacock herls, wrap the thorax and tie them off just short of the eye."),
   T("Fasanenfasern als Flügelscheide über den Thorax nach vorn legen und hinter dem Öhr abbinden. Die Spitzen zu beiden Seiten nach hinten legen und als Beine festbinden.", "Pull the pheasant fibers forward over the thorax as a wing case and tie them down behind the eye. Split the tips to both sides, pull them back and bind them as legs."),
   T("Kopf formen, Abschlussknoten, Kopflack von der Flügelscheide über den Kopf.", "Form the head, whip finish, run head cement from the wing case over the head.")],
  tip:T("Imitiert die Larven vieler Eintagsfliegenarten. Wie lang die Beine werden, entscheidet sich beim Einbinden der Flügelscheide: die Fasern vom Öhr bis zum Hakenbogen abmessen.", "Imitates the nymphs of many mayfly species. Leg length is set when you tie in the wing case: measure the fibers from the eye to the bend.")},
 {id:"hares-ear", main:"ephemerellidae", bfly:"hares", fm:["https://www.fullingmill.com/Gold-Bead-Hares-Ear-Nymph-US", "Gold Bead Hare’s Ear Nymph"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/675-gold_ribbed_hare_s_ear_nymph",
  name:"Gold Ribbed Hare’s Ear", type:T("Nymphe", "Nymph"), groups:["ephemerellidae","heptageniidae","limnephilidae"], hook:T("Nymphenhaken 3X lang #12–20", "3X-long nymph hook #12–20"), thread:T("oliv oder braun 6/0", "olive or brown 6/0"),
  parts:[[T("Kopf", "Head"),T("Goldperle 2,8 mm (7/64″)", "Gold bead 7/64″ (2.8 mm)")],[T("Gewicht", "Weight"),T("10–12 Windungen bleifreier Draht 0,38 mm", "10–12 turns of .015″ lead-free wire")],[T("Rippung", "Rib"),T("Golddraht, Brassie-Stärke", "Gold wire, brassie size")],[T("Schwanz & Flügelscheide", "Tail & wing case"),T("10–12 Fasanenschwanz-Fasern", "10–12 pheasant tail fibers")],[T("Hinterleib & Thorax", "Abdomen & thorax"),T("Hasenmaske und Kaninchen-Dubbing, gemischt", "Hare’s mask and rabbit dubbing, mixed")],[T("Lack", "Finish"),T("UV-Lack oder Kopflack auf der Flügelscheide", "UV finish or head cement on the wing case")]],
  steps:[T("Widerhaken andrücken, Perle mit dem kleinen Loch zuerst aufschieben, Haken einspannen. 10–12 Windungen bleifreien Draht wickeln und in die Perle schieben; ein Tropfen Sekundenkleber hält sie.", "Mash the barb, slide on the bead small hole first and clamp the hook. Wrap 10–12 turns of lead-free wire and push them into the bead; a drop of superglue holds them."),
   T("Faden anlegen, Golddraht an der zugewandten Seite einbinden und bis über den Widerhaken festwickeln.", "Start the thread, tie in the gold wire on the near side and bind it down to above the barb."),
   T("10–12 Fasanenfasern als Schwanz einbinden, etwas länger als die Hakenöffnung. Die Fasern oben bis zur Perle mit festbinden, dann den Faden zur Hakenspitze zurück.", "Tie in 10–12 pheasant fibers as a tail slightly longer than the hook gap. Bind the fibers on top up to the bead, then return the thread to the hook point."),
   T("Eine schlanke, an beiden Enden dünne Dubbingwurst drehen und den Hinterleib bis zur Perle wickeln. Faden auf ein Drittel der Strecke zurückstellen.", "Twist a slender dubbing noodle, thin at both ends, and wrap the abdomen up to the bead. Bring the thread back one third of the way."),
   T("Golddraht in offenen Spiralen bis zum Thorax wickeln, sichern und abbrechen.", "Wrap the gold wire in open spirals up to the thorax, secure it and break it off."),
   T("Fasanenfasern nach hinten legen und den Thorax bis zur Perle dubben. Die Fasern als Flügelscheide nach vorn legen, hinter der Perle abbinden und die Enden abschneiden.", "Fold the pheasant fibers back and dub the thorax up to the bead. Pull the fibers forward as a wing case, tie them down behind the bead and trim the ends."),
   T("Abschlussknoten. Die Flügelscheide dünn mit UV-Lack überziehen und aushärten, dann das Dubbing mit Klettband aufrauen.", "Whip finish. Coat the wing case thinly with UV finish and cure it, then rough up the dubbing with Velcro.")],
  tip:T("Mit anderen Farben von Fasan, Kaninchen und Hasenmaske passt das Muster zu verschiedenen Larven. Das aufgeraute Dubbing bringt Bewegung.", "Other colors of pheasant, rabbit and hare’s mask match different nymphs. Roughed-up dubbing adds movement.")},
 {id:"frenchie", main:"baetidae", bfly:"frenchie", fm:["https://www.fullingmill.co.uk/Red-Neck-Barbless-UK", "Red Neck Barbless", true], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/676-frenchie-nymph",
  web:[["MidCurrent: Frenchie Nymph", "https://midcurrent.com/videos/how-to-tie-the-frenchie-nymph/"]],
  name:"Frenchie", type:T("Nymphe", "Nymph"), groups:["baetidae"], hook:T("Nymphenhaken, z. B. #14, oft widerhakenlos", "Nymph hook, e.g. #14, often barbless"), thread:T("fluo-pink, 70 den oder 8/0", "fluorescent pink, 70 denier or 8/0"),
  parts:[[T("Perle", "Bead"),T("Tungsten, gold, 2,8 mm", "Tungsten, gold, 7/64″")],[T("Gewicht", "Weight"),T("Bleifreier Draht 0,38 mm, etwa 8 Windungen, mit Sekundenkleber", "Lead-free wire .015″, about 8 turns, with superglue")],[T("Schwanz", "Tail"),T("8–10 Fibern Coq de Leon, eine Schenkellänge", "8–10 coq de Leon fibers, one shank long")],[T("Rippung", "Rib"),T("Golddraht, Brassie-Stärke", "Gold wire, brassie size")],[T("Hinterleib", "Abdomen"),T("Etwa 8 Fasanenschwanz-Fibern, natur", "About 8 pheasant tail fibers, natural")],["Thorax",T("UV-pinkes Dubbing, dünn", "UV pink dubbing, sparse")],[T("Hotspot", "Hot spot"),T("Kragen aus dem pinken Bindefaden", "Collar of the pink tying thread")]],
  steps:[T("Die Perle mit der kleinen Öffnung voran aufschieben. Etwa acht Windungen bleifreien Draht dahinter wickeln und mit einem Tropfen Sekundenkleber sichern.", "Slide on the bead, small hole first. Wrap about eight turns of lead-free wire behind it and lock them with a drop of superglue."),
   T("Den pinken Faden anlegen und den Draht überwickeln. Coq-de-Leon-Fibern als Schwanz einbinden, eine Schenkellänge lang, bis zum Beginn des Hakenbogens festgewickelt.", "Start the pink thread and cover the wire. Tie in the coq de Leon fibers as the tail, one shank long, bound down to the start of the bend."),
   T("Den Golddraht einbinden, dann die Fasanenfibern mit den Spitzen voran. Den Faden hinter die Perle führen, die Fibern nach vorn wickeln, abbinden und kürzen.", "Tie in the gold wire, then the pheasant fibers by their tips. Bring the thread up behind the bead, wrap the fibers forward, tie them off and trim."),
   T("Den Draht gegenläufig in offenen Windungen nach vorn wickeln: Das zeigt die Segmente und schützt die Fibern. Abbinden und abdrehen.", "Counter-wrap the wire forward in open turns: that shows the segments and protects the fibers. Tie it off and twist it free."),
   T("Einen dünnen Thorax aus UV-pinkem Dubbing wickeln.", "Dub a thin thorax of UV pink dubbing."),
   T("Mit mehreren Abschlussknoten hintereinander einen sichtbaren pinken Kragen formen. Reichlich Kopflack auf die Windungen geben.", "Build a visible pink collar with several whip finishes in a row. Apply plenty of head cement to the wraps.")],
  tip:T("Im Kern eine schwere Pheasant Tail mit Hotspot, beliebt beim Euro-Nymphing. Sie fischt nah am Grund und geht dort leicht verloren, also gleich mehrere binden. Farben von Faden und Dubbing lassen sich frei wählen; das Foto zeigt eine Variante mit rotem Kragen und natürlichem Thorax.", "At heart a heavy Pheasant Tail with a hot spot, popular for Euro nymphing. It is fished close to the bottom and easily lost there, so tie several. Thread and dubbing colors are up to you; the photo shows a variant with a red collar and a natural thorax.")},
 {id:"perdigon", bfly:"perdigon", fm:["https://www.fullingmill.co.uk/Perdigon-Olive-Hot-Spot-Jig-Barbless-UK", "Perdigon Olive Hot Spot Jig", true], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/1218-sulfur_perdigon",
  web:[["Trident Fly Fishing: Perdigon Nymph", "https://www.tridentflyfishing.com/blogs/all/how-to-tie-a-perdigon-nymph"], ["Fly Fisherman: Perdigon Nymph", "https://www.flyfisherman.com/editorial/perdigon-nymph/330985"]],
  name:"Perdigon", type:T("Nymphe", "Nymph"), groups:["baetidae","midge_larva"], hook:T("Jighaken ohne Widerhaken, z. B. #14–18", "Barbless jig hook, e.g. #14–18"), thread:T("weiß 16/0, für den Hotspot fluo-orange 70 den", "white 16/0, fluorescent orange 70 denier for the hot spot"),
  parts:[[T("Perle", "Bead"),T("Tungsten mit Schlitz, gold, 3,2 mm", "Slotted tungsten, gold, 1/8″")],[T("Gewicht", "Weight"),T("Bleifreier Draht, 5–6 Windungen", "Lead-free wire, 5–6 turns")],[T("Schwanz", "Tail"),T("Ein paar Fibern Coq de Leon, dunkel gesprenkelt", "A few coq de Leon fibers, dark speckled")],[T("Körper", "Body"),T("Antron-Garn, braun", "Antron yarn, brown")],[T("Rippung", "Rib"),T("Golddraht, Brassie-Stärke", "Gold wire, brassie size")],[T("Hotspot", "Hot spot"),T("Fluo-oranger Faden", "Fluorescent orange thread")],[T("Flügelscheide", "Wing case"),T("Schwarzes UV-Harz", "Black UV resin")],[T("Überzug", "Coating"),T("Klares UV-Harz, dünnflüssig", "Clear UV resin, thin")]],
  steps:[T("Perle aufschieben, fünf bis sechs Windungen Draht dahinter wickeln und in die Perle schieben.", "Slide on the bead, wrap five or six turns of wire behind it and push them into the bead."),
   T("Faden anlegen und hinter dem Draht eine kleine, glatte Verjüngung wickeln. Ein paar Coq-de-Leon-Fibern oben auf dem Schenkel als Schwanz einbinden.", "Start the thread and build a small, smooth taper behind the wire. Tie in a few coq de Leon fibers on top of the shank as the tail."),
   T("Golddraht und Garn hinter dem Gewicht einbinden und bis zum Schwanz festwickeln. Das Garn Windung an Windung nach vorn wickeln, hinter der Perle abbinden.", "Tie in the gold wire and the yarn behind the weight and bind them down to the tail. Wrap the yarn forward in touching turns and tie it off behind the bead."),
   T("Den Draht in offenen Windungen nach vorn wickeln, abbinden und abdrehen. Abschlussknoten.", "Wrap the wire forward in open turns, tie it off and twist it free. Whip finish."),
   T("Mit orangem Faden einen schmalen Hotspot hinter der Perle wickeln, Abschlussknoten.", "Wrap a narrow hot spot of orange thread behind the bead and whip finish."),
   T("Die ganze Fliege dünn mit klarem UV-Harz überziehen und mit der UV-Lampe aushärten.", "Coat the whole fly thinly with clear UV resin and cure it with the UV lamp."),
   T("Schwarzes UV-Harz als Flügelscheide oben auf die Perle und direkt dahinter setzen, aushärten.", "Add black UV resin as the wing case on top of the bead and just behind it, then cure.")],
  tip:T("Schlank, glatt und schwer: Sie sinkt schnell und passt zu schneller Strömung und Euro-Nymphing. Das Harz dünn halten, sonst bremst es beim Sinken. Das Foto zeigt eine olive Variante mit silberner Perle, das Video eine gelbe.", "Slim, smooth and heavy: it sinks fast and suits quick current and Euro nymphing. Keep the resin thin or it slows the sink. The photo shows an olive variant with a silver bead, the video a yellow one.")},
 {id:"adams", bfly:"adams_std", fm:["https://www.fullingmill.co.uk/Adams-UK", "Adams"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/743-adams_dry_fly",
  name:"Adams", type:T("Trockenfliege", "Dry fly"), groups:["baetidae","ephemerellidae","leptophlebiidae"], hook:T("Trockenfliegenhaken, z. B. #16", "Dry fly hook, e.g. #16"), thread:T("grau", "gray"),
  parts:[[T("Flügel", "Wings"),T("Zwei Grizzly-Hechelspitzen", "Two grizzly hackle tips")],[T("Schwanz", "Tail"),T("Hechelfasern, Braun und Grizzly gemischt", "Hackle fibers, brown and grizzly mixed")],[T("Körper", "Body"),T("Graues Adams-Dubbing, traditionell Bisam", "Adams gray dubbing, traditionally muskrat")],[T("Hechel", "Hackle"),T("Je eine braune und eine Grizzly-Hechel", "One brown and one grizzly hackle")]],
  steps:[T("Faden anlegen. Zwei Grizzly-Hechelspitzen als Flügel ein Viertel bis ein Drittel der Schenkellänge hinter dem Öhr einbinden, aufrichten und mit Achterwindungen teilen.", "Start the thread. Tie in two grizzly hackle tips as wings a quarter to a third of the shank behind the eye, stand them up and divide them with figure-eight wraps."),
   T("Gemischte braune und Grizzly-Fasern als Schwanz einbinden, mindestens so lang wie der Schenkel, höchstens so lang wie der ganze Haken.", "Tie in mixed brown and grizzly fibers as the tail, at least one shank long and at most as long as the whole hook."),
   T("Dünn dubben und einen schlanken, nach vorn dicker werdenden Körper bis kurz hinter den Flügel wickeln.", "Dub thinly and wrap a slender body that thickens toward the front, up to just behind the wing."),
   T("Von beiden Hecheln unten etwa 3 mm Fasern abstreifen und beide hinter dem Flügel einbinden.", "Strip about 3 mm (1/8″) of fibers from the base of both hackles and tie them in behind the wing."),
   T("Die erste Hechel mit zwei bis drei Windungen hinter und ein bis zwei Windungen vor dem Flügel wickeln, abbinden.", "Wrap the first hackle two or three turns behind and one or two turns in front of the wing, tie it off."),
   T("Die zweite Hechel im Zickzack durch die erste wickeln, abbinden, Abschlussknoten.", "Zigzag the second hackle through the first, tie it off and whip finish.")],
  tip:T("Braun und Grizzly zusammen ergeben den gesprenkelten Grauton, der an viele Eintagsfliegen erinnert. Die zweite Hechel im Zickzack wickeln, damit sie die Fasern der ersten nicht einklemmt.", "Brown and grizzly together give the mottled gray that suggests many mayflies. Zigzag the second hackle so it does not trap the fibers of the first.")},
 {id:"march-brown", main:"heptageniidae", bfly:"marchbrown", fm:["https://www.fullingmill.co.uk/March-Brown-Dry-UK", "March Brown"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/721-march_brown_dry", book:true,
  name:"March Brown", type:T("Trockenfliege", "Dry fly"), groups:["heptageniidae"], hook:T("Trockenfliegenhaken #10–14", "Dry fly hook #10–14"), thread:T("oliv 6/0", "olive 6/0"),
  parts:[[T("Flügel", "Wing"),T("Wood-Duck-Feder, aufrecht und geteilt", "Wood duck feather, upright and divided")],[T("Schwanz", "Tail"),T("Braune Hechelfasern", "Brown hackle fibers")],[T("Körper", "Body"),T("Kaninchen-Dubbing, rehbraun", "Rabbit dubbing, fawn")],[T("Hechel", "Hackle"),T("Braun und Grizzly, gemischt", "Brown and grizzly, mixed")],[T("Kopf", "Head"),T("Bindefaden", "Tying thread")]],
  steps:[T("Faden eine Öhrlänge hinter dem Öhr anlegen. Die Spitze einer Wood-Duck-Feder als Flügel einbinden, etwa eine Schenkellänge lang, mit reichlich Abstand zum Öhr.", "Start the thread one eye-length behind the eye. Tie in the tip of a wood duck feather as the wing, about one shank long, leaving plenty of room behind the eye."),
   T("Die Federenden schräg abschneiden, vor dem Flügel mit Faden einen kleinen Damm bauen und den Flügel fast senkrecht aufstellen.", "Trim the butts at an angle, build a small thread dam in front of the wing and stand it up almost vertical."),
   T("Den Flügel in zwei gleiche Bündel teilen und mit zwei bis drei Achterwindungen trennen.", "Split the wing into two equal clumps and separate them with two or three figure-eight wraps."),
   T("Braune Hechelfasern als Schwanz einbinden, etwa eine Schenkellänge.", "Tie in brown hackle fibers as a tail, about one shank long."),
   T("Rehbraunes Dubbing schlank und nach vorn leicht dicker zum Körper wickeln; hinter dem Flügel etwas Platz lassen.", "Wrap the fawn dubbing into a slim body slightly thicker toward the front; leave a little room behind the wing."),
   T("Braune und Grizzly-Hechel gemeinsam hinter dem Flügel einbinden. Zuerst die braune wickeln, hinter und vor dem Flügel, dann die Grizzly-Hechel im Zickzack durch die braune; abbinden, Abschlussknoten.", "Tie in the brown and grizzly hackles together behind the wing. Wrap the brown first, behind and in front of the wing, then zigzag the grizzly through it; tie off and whip finish.")],
  tip:T("Klassische Catskill-Bindeweise. Der helle Körper ahmt die hellere Unterseite der Eintagsfliege nach, die der Fisch von unten sieht.", "Classic Catskill style. The light body imitates the paler underside of the mayfly that the fish sees from below.")},
 {id:"cdc-mayfly", main:"baetidae", bfly:"cdcdun", fm:["https://www.fullingmill.co.uk/CdC-Mayfly-Dun-Barbless-UK", "CDC Mayfly Dun", true],
  web:[["Fly Fishing the Sierra: CDC Baetis Dun", "https://flyfishingthesierra.com/?p=20113"], [T("Bindeanleitung CDC Comparadun", "Tying guide: CDC Comparadun"), "https://charliesflybox.com/blogs/step-by-step-tutorials/cdc-comparadun"]],
  name:"CDC Mayfly", type:T("Trockenfliege", "Dry fly"), groups:["baetidae"], hook:T("Trockenfliegenhaken #16–22", "Dry fly hook #16–22"), thread:T("Dun-oliv 8/0", "olive dun 8/0"),
  parts:[[T("Schwanz", "Tail"),T("Helle Dun-Fasern (z. B. Microfibbets), gespreizt", "Light dun fibers (e.g. microfibbets), splayed")],[T("Körper", "Body"),T("Feines Dubbing, Baetis-Oliv", "Fine dubbing, BWO olive")],[T("Flügel", "Wing"),T("Zwei CDC-Federn, mittleres Dun, aufrecht", "Two CDC feathers, medium dun, upright")],["Thorax",T("Dasselbe Dubbing", "The same dubbing")]],
  steps:[T("Faden anlegen. Zwei CDC-Federn mit bündigen Spitzen ein Viertel der Schenkellänge hinter dem Öhr oben einbinden, etwa eine Schenkellänge hoch; die Enden nach hinten festbinden und abschneiden.", "Start the thread. Tie in two CDC feathers with aligned tips on top, a quarter of the shank behind the eye, about one shank long; bind the butts down toward the rear and trim them."),
   T("Mit Fadenwindungen direkt vor und hinter dem Flügel ihn senkrecht aufstellen.", "Stand the wing upright with thread wraps tight in front of and behind it."),
   T("Faden zum Hakenbogen. Ein paar Schwanzfasern einbinden, so lang wie der Schenkel, und gespreizt festlegen.", "Take the thread to the bend. Tie in a few tail fibers as long as the shank and fix them splayed."),
   T("Den Hinterleib dünn und leicht konisch bis zum Flügel dubben.", "Dub a thin, slightly tapered abdomen up to the wing."),
   T("Den Thorax mit Achterwindungen um den Flügel dubben, hinter dem Öhr abschließen.", "Dub the thorax with figure-eight wraps around the wing and whip finish behind the eye.")],
  tip:T("Ohne Hechel liegt der Körper flach auf dem Wasser, nur der CDC-Flügel trägt die Fliege. Farbe und Größe nach der schlüpfenden Art wählen, Oliv passt zu Baetis.", "With no hackle the body lies flat on the water and only the CDC wing holds the fly up. Match color and size to the hatching species; olive suits Baetis.")},
 {id:"cdc-mayfly-emerger", main:"baetidae", bfly:"cdcemerger", fm:["https://www.fullingmill.com/CdC-Mayfly-Emerger-BWO-US", "CDC Mayfly Emerger BWO", true],
  web:[["California Fly Fisher: CDC Emerger", "https://calflyfisher.com/tips-and-techniques/cdc-emerger/"]],
  name:"CDC Mayfly Emerger", type:"Emerger", groups:["baetidae"], hook:T("Trockenfliegenhaken #16", "Dry fly hook #16"), thread:T("oliv, fein", "olive, fine"),
  parts:[[T("Hinterleib", "Abdomen"),T("Truthahn-Biot, oliv", "Turkey biot, olive")],[T("Flügelscheide & Flügel", "Wing case & wing"),T("CDC-Feder, grau", "CDC feather, gray")],["Thorax",T("Olives Dubbing", "Olive dubbing")],[T("Beine", "Legs"),T("Herausgezupfte CDC-Fasern", "CDC fibers picked out")]],
  steps:[T("Faden anlegen und bis zum Hakenbogen wickeln. Ein Biot einbinden und eng bis drei Viertel des Schenkels nach vorn wickeln, abbinden.", "Start the thread and wrap to the bend. Tie in a biot and wrap it forward in touching turns to three quarters of the shank; tie it off."),
   T("Eine CDC-Feder an dieser Stelle einbinden, Spitze nach hinten über den Hinterleib.", "Tie in a CDC feather at that point, tip pointing back over the abdomen."),
   T("Eine kleine Kugel aus olivem Dubbing als Thorax wickeln.", "Wrap a small ball of olive dubbing as the thorax."),
   T("Die CDC-Feder über die Kugel nach vorn legen und hinter dem Öhr abbinden. So entstehen Flügelscheide und ein kurzer, aufrechter Flügel.", "Pull the CDC forward over the ball and tie it down behind the eye. That forms the wing case and a short, upright wing."),
   T("Ein paar CDC-Fasern seitlich als Beine herauszupfen. Abschlussknoten; Lack nur auf den Faden, nicht auf das CDC.", "Pick out a few CDC fibers at the sides as legs. Whip finish; put cement only on the thread, not on the CDC.")],
  tip:T("Der Hinterleib hängt im Film, das CDC hält den Kopf an der Oberfläche. Gebunden als Baetis-Emerger in Oliv; mit anderen Farben passt das Muster zu weiteren Eintagsfliegen.", "The abdomen hangs in the film while the CDC keeps the head at the surface. Tied as an olive Baetis emerger; other colors suit other mayflies.")},
 {id:"klinkhamer", bfly:"klinkhammer", fm:["https://www.fullingmill.com/Klinkhammer-Tan-US", "Klinkhammer Tan"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/emerger-flies/817-the_klinkhamer_special", book:true,
  name:"Klinkhamer Special", type:"Emerger", groups:["ephemerellidae","baetidae","ephemeridae"], hook:T("Gebogener Nymphenhaken #10–16", "Curved nymph hook #10–16"), thread:T("schwarz 6/0", "black 6/0"),
  parts:[[T("Flügel (Post)", "Wing post"),T("Weißes Polypropylen-Garn", "White poly yarn")],[T("Hinterleib", "Abdomen"),T("Feines Dubbing, Tan (auch Grau, Braun, Oliv), dünn", "Fine dubbing, tan (also gray, brown, olive), thin")],["Thorax",T("Drei Pfauenherl", "Three peacock herls")],[T("Hechel", "Hackle"),T("Mittleres Dun, etwas größer als üblich", "Medium dun, slightly oversized")]],
  steps:[T("Faden anlegen. Das Poly-Garn ein Stück hinter dem Öhr oben einbinden; die Enden nach hinten zu einem schlanken, konischen Unterkörper festbinden.", "Start the thread. Tie in the poly yarn on top a little behind the eye; bind the ends back into a slim, tapered underbody."),
   T("Das Garn mit Fadenwindungen an der Basis aufrichten, bis es fest steht.", "Stand the yarn up with thread wraps at its base until it holds firm."),
   T("Den Hinterleib dünn mit Tan-Dubbing wickeln, dabei tief im Hakenbogen beginnen.", "Wrap a thin tan dubbed abdomen, starting deep in the bend."),
   T("Die Hechel am Post einbinden. Drei Pfauenherl einbinden und den Thorax um den Post wickeln.", "Tie in the hackle at the post. Tie in three peacock herls and wrap the thorax around the post."),
   T("Die Hechel waagrecht um den Post wickeln, bei #12 etwa 7–8 Windungen, und unter dem Post abbinden. Abschlussknoten.", "Wrap the hackle horizontally around the post, about 7–8 turns on a #12, and tie it off below the post. Whip finish."),
   T("Den Post auf Hechellänge kürzen.", "Trim the post to hackle length.")],
  tip:T("Der Hinterleib hängt unter der Oberfläche, die Parachute-Hechel hält die Fliege oben. So steht sie für viele schlüpfende Wasserinsekten.", "The abdomen hangs below the surface while the parachute hackle holds the fly up. That way it stands in for many hatching aquatic insects.")},
 {id:"rusty-spinner", bfly:"rustyspinner", fm:["https://www.fullingmill.co.uk/Rusty-Spinner-UK", "Rusty Spinner"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/713-poly_wing_rusty_spinner", book:true,
  name:"Rusty Spinner", type:"Spinner", groups:["baetidae","heptageniidae"], hook:T("Trockenfliegenhaken #12–18", "Dry fly hook #12–18"), thread:T("rostbraun oder orange, 8/0", "rusty brown or orange, 8/0"),
  parts:[[T("Schwanz", "Tail"),T("Zwei Microfibbets, gespreizt", "Two microfibbets, split")],[T("Hinterleib", "Abdomen"),T("Feines Dubbing, rostbraun, dünn", "Fine dubbing, rust, thin")],[T("Flügel", "Wings"),T("Ein Viertel eines Strangs Poly-Garn, quer, oder blasse Dun-Hechel", "A quarter strand of poly yarn, crosswise, or pale dun hackle")],["Thorax",T("Rostbraunes Dubbing", "Rust dubbing")]],
  steps:[T("Faden anlegen und zum Hakenbogen wickeln. Zwei Microfibbets einbinden, 1,5- bis 2-mal so lang wie der Schenkel, und mit einer Fadenschlaufe zwischen ihnen auseinanderspreizen.", "Start the thread and wrap to the bend. Tie in two microfibbets 1.5 to 2 times the shank length and split them apart with a thread loop between them."),
   T("Rostbraunes Dubbing dünn auftragen und den Hinterleib bis drei Viertel des Schenkels wickeln.", "Apply rust dubbing thinly and wrap the abdomen to three quarters of the shank."),
   T("Ein Viertel eines Poly-Garnstrangs quer zum Haken auflegen und mit Kreuzwindungen festbinden, sodass die Flügel waagrecht abstehen.", "Lay a quarter strand of poly yarn across the hook and bind it with criss-cross wraps so the wings stick out flat."),
   T("Den Thorax dubben, auch hier mit Kreuzwindungen um die Flügelbasis. Abschlussknoten.", "Dub the thorax, again with criss-cross wraps around the wing base. Whip finish."),
   T("Die Flügel auf Hakenlänge schneiden.", "Trim the wings to hook length.")],
  tip:T("Imitiert die toten Spinner, die nach der Eiablage mit ausgebreiteten Flügeln flach auf dem Wasser treiben, meist am Abend.", "Imitates the spent spinners that drift flat on the water with outspread wings after egg-laying, usually in the evening.")},
 {id:"elk-hair-caddis", main:"limnephilidae", bfly:"caddis", fm:["https://www.fullingmill.co.uk/Elk-Wing-Tan-UK", "Elk Wing Tan"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/735-elk_hair_caddis",
  name:"Elk Hair Caddis", type:T("Trockenfliege", "Dry fly"), groups:["limnephilidae","hydropsychidae","brachycentridae","sericostomatidae"], hook:T("Trockenfliegenhaken mit weiter Öffnung #10–18", "Wide-gap dry fly hook #10–18"), thread:T("braun 8/0 oder 6/0", "brown 8/0 or 6/0"),
  parts:[[T("Rippung", "Rib"),T("Feiner Golddraht", "Fine gold wire")],[T("Körper", "Body"),T("Dubbing in der Farbe der Naturform, z. B. Tan", "Dubbing to match the natural, e.g. tan")],[T("Hechel", "Hackle"),T("Braun, über den ganzen Körper palmiert", "Brown, palmered over the whole body")],[T("Flügel", "Wing"),T("Elk- oder Hirschhaar, ausgekämmt und ausgerichtet", "Elk or deer hair, cleaned and stacked")],[T("Kopf", "Head"),T("Faden und Haarenden", "Thread and wing butts")]],
  steps:[T("Faden hinter dem Öhr anlegen, feinen Golddraht einbinden und bis zum Hakenbogen festwickeln.", "Start the thread behind the eye, tie in fine gold wire and bind it down to the bend."),
   T("Einen dünnen Körper dubben, hinten schlank und vorn etwas dicker.", "Dub a thin body, slender at the back and slightly thicker at the front."),
   T("Die Hechel vorn einbinden und in offenen Windungen nach hinten bis zum Hakenbogen palmieren.", "Tie in the hackle at the front and palmer it back to the bend in open turns."),
   T("Die Hechelspitze mit dem Draht festlegen. Den Draht in offenen Spiralen durch die Hechel nach vorn wickeln, sichern und abbrechen.", "Catch the hackle tip with the wire. Wrap the wire forward through the hackle in open spirals, secure it and break it off."),
   T("Die Hechel oben kürzen, wo der Flügel sitzt. Ein Bündel Elkhaar auskämmen, im Stacker ausrichten und so abmessen, dass die Spitzen bis zum äußeren Hakenbogen reichen.", "Trim the hackle on top where the wing will sit. Comb out a bunch of elk hair, even the tips in a stacker and measure it so the tips reach the outside of the bend."),
   T("Die Haarenden bündig mit dem Öhr abschneiden, das Haar mit zwei lockeren Windungen auflegen und durch Zug aufstellen. Die Enden zurückdrücken, hinter dem Öhr abschließen und die Windungen unter dem Haar lackieren.", "Trim the butts square, even with the eye, set the hair with two loose wraps and pull to flare it. Push the butts back, whip finish behind the eye and cement the wraps under the hair.")],
  tip:T("Der gegenläufige Draht sichert und schützt die palmierte Hechel. Gängige Farben sind Tan und Creme.", "The counter-wrapped wire secures and protects the palmered hackle. Tan and cream are the usual colors.")},
 {id:"caddis-larva", main:"hydropsychidae", bfly:"caddislarva", fm:["https://www.fullingmill.co.uk/Hydropsyche-Larva-V2-Barbless-S10-UK", "Hydropsyche Larva", true], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/686-caddis_larva_green",
  name:"Caddis Larva", type:T("Nymphe", "Nymph"), groups:["hydropsychidae"], hook:T("Emergerhaken #14–16", "Emerger hook #14–16"), thread:T("braun, 70 den", "brown, 70 denier"),
  parts:[[T("Gewicht", "Weight"),T("6–7 Windungen bleifreier Draht 0,38 mm, mit Sekundenkleber", "6–7 turns of .015″ lead-free wire, with superglue")],[T("Rippung", "Rib"),T("Draht fluo-chartreuse, Brassie-Stärke", "Wire, fluorescent chartreuse, brassie size")],[T("Hinterleib", "Abdomen"),T("Dubbing aus Australischem Possum, hell-oliv, dünn", "Australian possum dubbing, light olive, sparse")],["Thorax",T("Australisches Possum, dunkelbraun", "Australian possum, dark brown")]],
  steps:[T("Etwas Sekundenkleber auf die Schenkelmitte streichen und 6–7 Windungen bleifreien Draht darauf wickeln.", "Brush a little superglue on the middle of the shank and wrap 6–7 turns of lead-free wire on it."),
   T("Faden direkt hinter dem Gewicht anlegen. Den Draht für die Rippung einbinden und weit in den Hakenbogen hinein festwickeln: das gibt die gekrümmte Form.", "Start the thread right behind the weight. Tie in the rib wire and bind it well down into the bend: that gives the curved shape."),
   T("Hell-olives Dubbing dünn auftragen und den Hinterleib bis zum Ende des Gewichts wickeln; er soll nicht dick wirken.", "Apply light olive dubbing thinly and wrap the abdomen up to the end of the weight; it should not look plump."),
   T("Den Draht mit kräftigem Zug in offenen Windungen nach vorn wickeln, das betont die Segmente. Sichern und abbrechen.", "Wrap the wire forward in open turns with firm tension to accent the segments. Secure it and break it off."),
   T("Dunkelbraunes Dubbing als Thorax vom Öhr nach hinten über das Grün und wieder nach vorn wickeln, Abschlussknoten.", "Dub the dark brown thorax from the eye back over the green and forward again, whip finish."),
   T("Das Dubbing ausbürsten, damit es wie Beine und Kiemen wirkt.", "Brush out the dubbing so it suggests legs and gills.")],
  tip:T("Netzbauende Köcherfliegenlarven tragen kein Gehäuse. Grün ist die Standardfarbe, Rostbraun fängt ebenfalls.", "Net-spinning caddis larvae build no case. Green is the standard color; rusty brown works too.")},
 {id:"sparkle-emerger", fm:["https://www.fullingmill.com/Emerger-Sparkle-Caddis-Olive-BH-US", "Emerger Sparkle Caddis Olive", true], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/emerger-flies/699-lafontaine_sparkle_emerger",
  name:"Sparkle Emerger", type:"Emerger", groups:["hydropsychidae","limnephilidae","brachycentridae"], hook:T("Trockenfliegenhaken #12–18", "Dry fly hook #12–18"), thread:T("schwarz 6/0", "black 6/0"),
  parts:[[T("Hülle", "Sheath"),T("Antron-Garn, goldgelb", "Antron yarn, golden yellow")],[T("Körper", "Body"),T("Antron-Dubbing, gelbbraun", "Antron dubbing, yellow-brown")],[T("Flügel", "Wing"),T("Hirschhaar, ausgerichtet", "Deer hair, stacked")],[T("Kopf", "Head"),T("Possum-Dubbing, braun", "Possum dubbing, brown")]],
  steps:[T("Faden anlegen. Je ein Bündel Antron-Garn an der zugewandten und der abgewandten Seite einbinden, das zugewandte etwas dicker, und bis zum Hakenbogen festbinden.", "Start the thread. Tie in a clump of Antron yarn on the near side and one on the far side, the near one slightly heavier, and bind them down to the bend."),
   T("Den Körper mit gelbbraunem Antron-Dubbing wickeln.", "Wrap the body with yellow-brown Antron dubbing."),
   T("Die beiden Bündel locker über den Körper nach vorn legen, abbinden und mit einer Nadel zu einer Blase aufzupfen.", "Pull both clumps loosely forward over the body, tie them down and tease them into a bubble with a needle."),
   T("Ein paar Fasern hinten frei lassen und kurz schneiden: das ist die abgestreifte Puppenhaut.", "Leave a few fibers free at the rear and trim them short: they are the trailing shuck."),
   T("Ausgerichtetes Hirschhaar als Flügel einbinden, die Spitzen bis zum Hakenbogen.", "Tie in stacked deer hair as the wing with the tips reaching the bend."),
   T("Einen Kopf aus braunem Possum-Dubbing wickeln, Abschlussknoten.", "Wrap a head of brown possum dubbing and whip finish.")],
  tip:T("Auch als Sparkle Pupa bekannt. Die lockere Antron-Hülle wirkt wie die glänzende Haut der schlüpfenden Köcherfliege.", "Also known as the Sparkle Pupa. The loose Antron sheath looks like the shiny skin of the hatching caddisfly.")},
 {id:"partridge-orange", bfly:"partridgeorange", fm:["https://www.fullingmill.co.uk/Spider-Partridge-Orange-UK", "Spider Partridge & Orange"],
  web:[["Wikipedia: Partridge and Orange", "https://en.wikipedia.org/wiki/Partridge_and_Orange"], ["Trident Fly Fishing: Partridge & Orange", "https://www.tridentflyfishing.com/blogs/all/how-to-tie-the-patridge-orange-soft-hackle-wet-fly"]],
  name:"Partridge & Orange", type:T("Nass / Soft Hackle", "Wet / Soft Hackle"), groups:["hydropsychidae","baetidae"], hook:T("Nassfliegen- oder Puppenhaken #12–18", "Wet fly or caddis pupa hook #12–18"), thread:T("orange 6/0–8/0 oder Seide", "orange 6/0–8/0 or silk"),
  parts:[[T("Körper", "Body"),T("Oranger Faden in zwei Lagen", "Orange thread in two layers")],[T("Rippung", "Rib"),T("Feiner Golddraht (nach Wunsch)", "Fine gold wire (optional)")],["Thorax",T("Etwas oranges Dubbing (nach Wunsch)", "A little orange dubbing (optional)")],[T("Hechel", "Hackle"),T("Rebhuhnfeder, braun gesprenkelt", "Partridge feather, mottled brown")]],
  steps:[T("Faden hinter dem Öhr anlegen, nach Wunsch Golddraht einbinden und einen dünnen Fadenkörper bis zum Hakenbogen und zurück wickeln.", "Start the thread behind the eye, tie in gold wire if you like and wrap a thin thread body to the bend and back."),
   T("Den Draht in offenen Windungen nach vorn wickeln und sichern.", "Wrap the wire forward in open turns and secure it."),
   T("Nach Wunsch eine Prise oranges Dubbing als kleinen Thorax hinter dem Öhr wickeln.", "If you like, wrap a pinch of orange dubbing as a small thorax behind the eye."),
   T("Eine Rebhuhnfeder an der Spitze einbinden und mit wenigen Windungen als Hechel wickeln, abbinden.", "Tie in a partridge feather by its tip, wrap a few turns as a hackle and tie it off."),
   T("Die Fasern nach hinten streichen, Kopf formen, Abschlussknoten.", "Stroke the fibers back, form the head and whip finish.")],
  tip:T("Geschwungen oder tot treibend gefischt. Wirkt wie eine aufsteigende Köcherfliegenpuppe, eine tauchende Köcherfliege oder ein ertrunkener Spinner.", "Fish it on the swing or dead drift. It suggests a rising caddis pupa, a diving caddis or a drowned spinner.")},
 {id:"golden-stone", main:"perlidae", bfly:"goldenstone", fm:["https://www.fullingmill.co.uk/Golden-Stonefly-Barbless-S8-UK", "Golden Stonefly", true], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/835-simple_golden_stone",
  name:"Simple Golden Stone", type:T("Nymphe", "Nymph"), groups:["perlidae"], hook:T("Nymphenhaken 3X lang #8–16", "3X-long nymph hook #8–16"), thread:T("gelb 8/0 oder 70 den", "yellow 8/0 or 70 denier"),
  parts:[[T("Kopf", "Head"),T("Schwarze Perle 2,8 mm (7/64″), Gold geht auch", "Black bead 7/64″ (2.8 mm), gold works too")],[T("Gewicht", "Weight"),T("Bleifreier Draht 0,5 mm, flach gedrückt", "Lead-free wire .020″, flattened")],[T("Schwanz", "Tails"),T("Zwei bernsteinfarbene Gänsebiots", "Two amber goose biots")],[T("Rücken & Flügelscheiden", "Back & wing pads"),T("Gelb gefärbte Fasanenschwanz-Fasern", "Pheasant tail fibers dyed yellow")],[T("Rippung", "Rib"),T("Golddraht, Brassie-Stärke", "Gold wire, brassie size")],[T("Körper", "Body"),T("Australisches Possum, Farbe Golden Stone", "Australian possum, golden stone color")],[T("Lack", "Finish"),T("UV-Kleber auf den Flügelscheiden", "UV glue on the wing pads")]],
  steps:[T("Widerhaken andrücken und die Perle aufschieben. Bleifreien Draht in engen Windungen vom Widerhaken bis zur Perle wickeln und hineinschieben.", "Mash the barb and slide on the bead. Wrap lead-free wire in touching turns from above the barb to the bead and push it in."),
   T("Faden anlegen, den Draht mit Kreuzwindungen überziehen und mit einer Flachzange etwas flach drücken.", "Start the thread, cover the wire with criss-cross wraps and flatten it slightly with flat-nose pliers."),
   T("Am hinteren Ende des Gewichts eine kleine Dubbingkugel wickeln und den Golddraht einbinden.", "Wrap a small dubbing ball at the rear end of the weight and tie in the gold wire."),
   T("Zwei Biots als Schwanz einbinden, etwa eine Schenkellänge, je eine pro Seite mit der Krümmung nach außen.", "Tie in two biots as tails about one shank long, one on each side with the curve facing out."),
   T("10–12 gelbe Fasanenfasern oben einbinden. Den Hinterleib bis etwa zur Mitte zwischen Hakenspitze und Öhr dubben.", "Tie in 10–12 yellow pheasant fibers on top. Dub the abdomen to about halfway between the hook point and the eye."),
   T("Die Fasanenfasern als Rücken nach vorn legen und festbinden, dann den Golddraht in engen, offenen Windungen darüber wickeln.", "Pull the pheasant fibers forward as the back and tie them down, then wrap the gold wire over them in close open turns."),
   T("Zweimal hintereinander: etwas Dubbing wickeln, die Fasern nach vorn legen und abbinden. So entstehen zwei Flügelscheiden. Abschlussknoten.", "Twice in a row: wrap a little dubbing, pull the fibers forward and tie them down. That forms two wing pads. Whip finish."),
   T("UV-Kleber über die Flügelscheiden bis auf die Perle geben und aushärten. Das Dubbing am Thorax seitlich auszupfen, als Beine und Kiemen.", "Put UV glue over the wing pads onto the bead and cure it. Pick out the thorax dubbing at the sides as legs and gills.")],
  tip:T("Schnell gebunden und billig, darum kann man sie ohne Sorge am Grund fischen, wo die Steinfliegenlarven leben. Das gleiche Muster geht in Schwarz, Braun und Gelb.", "Quick and cheap to tie, so you can fish it on the bottom, where stonefly nymphs live, without worrying about losing it. The same pattern works in black, brown and yellow.")},
 {id:"stimulator", bfly:"stimulator", fm:["https://www.fullingmill.co.uk/Stimulator-Orange-UK", "Stimulator Orange"], book:true,
  name:"Stimulator", type:T("Trockenfliege", "Dry fly"), groups:["perlidae","perlodidae","pteronarcyidae","caelifera"], hook:T("Gebogener Nymphenhaken #6–16", "Curved nymph hook #6–16"), thread:T("fluo-feuerorange 6/0", "fluorescent fire orange 6/0"),
  parts:[[T("Schwanz", "Tail"),T("Elkhaar, ein Drittel der Schenkellänge", "Elk hair, a third of the shank long")],[T("Hinterleib", "Abdomen"),T("Oranges Sparkle-Dubbing", "Orange sparkle dubbing")],[T("Hinterleib-Hechel", "Body hackle"),T("Braune Sattelhechel, palmiert", "Brown saddle hackle, palmered")],[T("Rippung", "Rib"),T("Golddraht, gegenläufig", "Gold wire, counter-wrapped")],[T("Flügel", "Wing"),T("Elkhaar", "Elk hair")],["Thorax",T("Rötlich-oranges Sparkle-Dubbing", "Reddish orange sparkle dubbing")],[T("Thorax-Hechel", "Thorax hackle"),"Grizzly"]],
  steps:[T("Faden anlegen. Elkhaar als Schwanz einbinden, ein Drittel der Schenkellänge, dann den Golddraht.", "Start the thread. Tie in elk hair as the tail, a third of the shank long, then the gold wire."),
   T("Den Hinterleib mit orangem Dubbing über zwei Drittel des Schenkels wickeln.", "Wrap the abdomen with orange dubbing over two thirds of the shank."),
   T("Die braune Hechel vorn am Hinterleib einbinden, in offenen Windungen nach hinten palmieren und mit dem Golddraht gegenläufig nach vorn sichern.", "Tie in the brown hackle at the front of the abdomen, palmer it back in open turns and secure it with the gold wire counter-wrapped forward."),
   T("Ein Bündel Elkhaar als Flügel einbinden; die Spitzen reichen fast bis zum Ende des Schwanzes.", "Tie in a bunch of elk hair as the wing; the tips reach almost to the end of the tail."),
   T("Die Grizzly-Hechel einbinden, den Thorax mit rötlich-orangem Dubbing wickeln und die Hechel durch den Thorax nach vorn wickeln. Abschlussknoten.", "Tie in the grizzly hackle, dub the thorax with reddish orange dubbing and wrap the hackle forward through it. Whip finish.")],
  tip:T("Imitiert große Steinfliegen und geht auch als Heuschrecke durch. Schwimmt hoch und kann als Bissanzeiger eine kleine Nymphe tragen.", "Imitates large stoneflies and passes as a grasshopper too. Floats high and can carry a small nymph as an indicator.")},
 {id:"zebra-midge", main:"midge_pupa", bfly:"zebra", fm:["https://www.fullingmill.com/Zebra-Midge-Black-SB-US", "Zebra Midge Black"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/659-zebra_midge",
  name:"Zebra Midge", type:T("Emerger / Puppe", "Emerger / Pupa"), groups:["midge_pupa","midge_larva"], hook:T("Emergerhaken 2X kurz #16–22", "2X-short emerger hook #16–22"), thread:T("schwarz, 70 den oder 8/0", "black, 70 denier or 8/0"),
  parts:[[T("Kopf", "Head"),T("Silberperle 1,6 mm (1/16″)", "Silver bead 1/16″ (1.6 mm)")],[T("Rippung", "Rib"),T("Silberdraht, fein", "Silver wire, small")],[T("Körper", "Body"),T("Schwarzer Bindefaden", "Black tying thread")]],
  steps:[T("Die Perle mit dem kleinen Loch zuerst aufschieben, Haken einspannen und den Faden hinter der Perle anlegen.", "Slide on the bead small hole first, clamp the hook and start the thread behind the bead."),
   T("Silberdraht hinter der Perle einbinden und in mehreren Durchgängen festwickeln: ein Drittel nach hinten und zurück, dann zwei Drittel, dann bis tief in den Bogen. So entsteht ein konischer Unterkörper.", "Tie in the silver wire behind the bead and bind it down in several passes: back one third and forward, then two thirds, then deep into the bend. That builds a tapered underbody."),
   T("Den Bobbin gegen den Uhrzeigersinn drehen, bis der Faden flach liegt, und ihn glatt über den Körper wickeln.", "Spin the bobbin counterclockwise until the thread lies flat, and wrap it smoothly over the body."),
   T("Faden wieder eindrehen. Den Silberdraht in gleichmäßigen offenen Spiralen bis zur Perle wickeln, sichern und abbrechen.", "Retwist the thread. Wrap the silver wire in even open spirals up to the bead, secure it and break it off."),
   T("Einen kleinen Fadenkragen hinter der Perle wickeln, Abschlussknoten.", "Wrap a small thread collar behind the bead, whip finish.")],
  tip:T("Perle, Faden und Draht lassen sich in anderen Farben binden; Schwarz mit Silber ist das Original und bleibt am beliebtesten.", "Bead, thread and wire can be varied in color; black with silver is the original and remains the most popular.")},
 {id:"cdc-shuttlecock", main:"midge_pupa", bfly:"shuttlecock", fm:["https://www.fullingmill.co.uk/Shuttlecock-Olive-UK", "Shuttlecock Olive", true],
  web:[["Hatch Magazine: CDC Shuttlecock Buzzer", "https://www.hatchmag.com/articles/stillwater-flies-tying-cdc-shuttlecock-buzzer/7711168"]],
  name:"CDC Shuttlecock", type:T("Emerger / Puppe", "Emerger / Pupa"), groups:["midge_pupa"], hook:T("Gebogener Haken 3X lang", "Curved 3X-long hook"), thread:"8/0",
  parts:[[T("Hinterleib", "Abdomen"),T("Polish Quill (gestreifter Kielstreifen), mit UV-Lack überzogen", "Polish quill (striped quill strip), coated with UV resin")],[T("Flügel", "Wing"),T("CDC-Büschel, nach vorn gerichtet", "Tuft of CDC, pointing forward")],["Thorax",T("CDC in einer Dubbingschlaufe", "CDC in a dubbing loop")]],
  steps:[T("Faden anlegen und weit in den Hakenbogen wickeln. Den Quill-Streifen dort einbinden.", "Start the thread and wrap well down the bend. Tie in the quill strip there."),
   T("Den Streifen eng nach vorn wickeln bis etwa drei Viertel des Schenkels, abbinden. Dünn mit UV-Lack überziehen und aushärten.", "Wrap the strip forward in touching turns to about three quarters of the shank and tie it off. Coat it thinly with UV resin and cure it."),
   T("Ein oder zwei Bündel CDC oben einbinden, die Spitzen nach vorn über das Öhr; die Enden abschneiden.", "Tie in one or two bunches of CDC on top with the tips pointing forward over the eye; trim the butts."),
   T("CDC-Fasern in einer Dubbingschlaufe eindrehen und als Thorax um die Basis des Büschels wickeln. Abschlussknoten hinter dem Öhr.", "Spin CDC fibers in a dubbing loop and wrap them as the thorax around the base of the tuft. Whip finish behind the eye.")],
  tip:T("Der Hinterleib hängt senkrecht unter der Oberfläche wie eine schlüpfende Zuckmückenpuppe, das CDC hält die Fliege oben. Am See auf steigende Fische.", "The abdomen hangs straight down below the surface like a hatching midge pupa while the CDC keeps the fly afloat. Use it on lakes for rising fish.")},
 {id:"griffiths-gnat", main:"midge_adult", bfly:"griffith", fm:["https://www.fullingmill.co.uk/Griffiths-Gnat-UK", "Griffith’s Gnat"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/dry-flies/730-griffiths-gnat",
  name:"Griffith’s Gnat", type:T("Trockenfliege", "Dry fly"), groups:["midge_adult"], hook:T("Trockenfliegenhaken #14–24", "Dry fly hook #14–24"), thread:T("schwarz, 70 den oder 8/0", "black, 70 denier or 8/0"),
  parts:[[T("Körper", "Body"),T("Pfauenherl, eine Fiber", "Peacock herl, one strand")],[T("Hechel", "Hackle"),T("Grizzly, palmiert", "Grizzly, palmered")],[T("Kopf", "Head"),T("Bindefaden", "Tying thread")]],
  steps:[T("Faden hinter dem Öhr anlegen. Eine Pfauenherl einige Zentimeter unter der Spitze einbinden, bis zum Hakenbogen festwickeln und die brüchige Spitze abtrennen.", "Start the thread behind the eye. Tie in a single peacock herl a few centimeters below its tip, bind it down to the bend and remove the brittle tip."),
   T("Eine Grizzly-Hechel vorbereiten (unten einige Fasern abschneiden, oben ein Stück abstreifen) und mit der matten Seite nach vorn am Hakenbogen einbinden. Faden nach vorn zum Öhr.", "Prepare a grizzly hackle (snip a few fibers at the base, strip a little more) and tie it in at the bend, dull side forward. Bring the thread forward to the eye."),
   T("Die Pfauenherl mit leichter, gleichmäßiger Spannung eng nach vorn wickeln, ohne sie an der Hakenspitze aufzuscheuern; abbinden.", "Wrap the herl forward in touching turns with light, even tension, keeping it off the hook point; tie it off."),
   T("Die Hechel durch den Körper nach vorn palmieren, abbinden, die Spitze abschneiden und abschließen, ohne Fasern einzuklemmen.", "Palmer the hackle forward through the body, tie it off, trim the tip and whip finish without trapping fibers.")],
  tip:T("Ob die Forelle eine einzelne Mücke oder ein Mückenknäuel sieht, weiß niemand; das Muster fängt seit Jahrzehnten, in den Größen #14 bis #22.", "Whether the trout takes it for a single midge or a cluster, nobody knows; the pattern has caught fish for decades, in sizes #14 to #22.")},
 {id:"hot-head-damsel", main:"zygoptera", bfly:"damsel", fm:["https://www.fullingmill.com/Hothead-Damsel-Orange-Bead-S10-US", "Hothead Damsel", true], book:true,
  name:"Hot Head Damsel", type:T("Nymphe", "Nymph"), groups:["zygoptera"], hook:T("Nymphenhaken 2X lang", "2X-long nymph hook"), thread:T("rot 6/0", "red 6/0"),
  parts:[[T("Kopf", "Head"),T("Perle, fluo-chartreuse", "Bead, fluorescent chartreuse")],[T("Schwanz", "Tail"),T("Lange, blass-olive Marabou", "Long, pale olive marabou")],[T("Körper", "Body"),T("Olives Dubbing", "Olive fur dubbing")],[T("Rippung", "Rib"),T("Kupferdraht", "Copper wire")],[T("Beine", "Legs"),T("Oliv gefärbte Rebhuhnfeder, als Kragen gewickelt", "Partridge dyed olive, wrapped as a collar")]],
  steps:[T("Perle aufschieben, Haken einspannen, Faden hinter der Perle anlegen und bis zum Hakenbogen wickeln.", "Slide on the bead, clamp the hook, start the thread behind the bead and wrap it to the bend."),
   T("Lange, blass-olive Marabou als Schwanz einbinden, dann den Kupferdraht.", "Tie in long, pale olive marabou as the tail, then the copper wire."),
   T("Olives Dubbing bis kurz hinter die Perle zum Körper wickeln.", "Wrap the olive dubbing into a body up to just behind the bead."),
   T("Den Draht in offenen Spiralen nach vorn wickeln und sichern.", "Wrap the wire forward in open spirals and secure it."),
   T("Eine oliv gefärbte Rebhuhnfeder einbinden, als Kragen wickeln und abbinden; Abschlussknoten hinter der Perle.", "Tie in an olive-dyed partridge feather, wrap it as a collar and tie it off; whip finish behind the bead.")],
  tip:T("Das Foto zeigt die Fliege mit oranger statt chartreusefarbener Perle; die Perlenfarbe lässt sich frei wählen.", "The photo shows the fly with an orange instead of a chartreuse bead; the bead color is up to you.")},
 {id:"scud", main:"gammarus", bfly:"scud", fm:["https://www.fullingmill.co.uk/Freshwater-Shrimp-Barbless-UK", "Freshwater Shrimp Barbless", true], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/662-simple-scud",
  name:T("Scud (Flohkrebs)", "Scud"), type:T("Nymphe", "Nymph"), groups:["gammarus"], hook:T("Gebogener Emergerhaken #12–18", "Curved emerger hook #12–18"), thread:T("hell-oliv, 70 den oder 8/0", "light olive, 70 denier or 8/0"),
  parts:[[T("Fühler", "Antennae"),T("Ein Hauch Scud-Dubbing, rauchig-oliv", "A wisp of scud dubbing, smoky olive")],[T("Rippung", "Rib"),T("Feiner Golddraht", "Small gold wire")],[T("Rücken", "Back"),T("Streifen Thin Skin, 3 mm, hellbraun-schwarz gesprenkelt", "Strip of Thin Skin, 1/8″, tan and black speckled")],[T("Körper & Beine", "Body & legs"),T("Scud-Dubbing, rauchig-oliv", "Scud dubbing, smoky olive")]],
  steps:[T("Faden anlegen und bis weit in den Hakenbogen wickeln. Dort ein wenig Dubbing als Fühler einbinden und kürzen.", "Start the thread and wrap well down the bend. Tie in a little dubbing there as the antennae and trim it."),
   T("Den Golddraht oben auf dem Schenkel einbinden und bis in den Bogen festwickeln.", "Tie in the gold wire on top of the shank and bind it down into the bend."),
   T("Den Streifen Thin Skin kurz hinter dem Öhr einbinden und nach hinten überwickeln; er muss mittig auf dem Schenkel bleiben.", "Tie in the Thin Skin strip just behind the eye and wrap back over it; keep it centered on the shank."),
   T("Dubbing aufdrehen und nach vorn einen rundlichen Körper wickeln, an beiden Enden dünner.", "Twist on dubbing and wrap a plump body forward, tapered at both ends."),
   T("Den Streifen als Rücken nach vorn ziehen, hinter dem Öhr abbinden und kürzen.", "Pull the strip forward as the back, tie it down behind the eye and trim it."),
   T("Den Draht mit Zug in offenen Windungen nach vorn wickeln: Das teilt den Rücken in Segmente. Abbinden, kleiner Kopf, Abschlussknoten, ein Tropfen Kopflack.", "Wrap the wire forward in open turns with some tension: that divides the back into segments. Tie it off, form a small head, whip finish and add a drop of head cement."),
   T("Das Dubbing unten ausbürsten und auf etwa eine Hakenweite kürzen: Das sind die Beine.", "Brush out the dubbing underneath and trim it to about a hook gap: those are the legs.")],
  tip:T("Imitiert Flohkrebse, die in Bächen und Seen oft nah am Kraut leben. Hellbraun und Grau sind gute weitere Farben. Das Foto zeigt eine Variante mit längeren Beinen und Fühlern.", "Imitates scuds, which often live close to weeds in streams and lakes. Tan and gray are good further colors. The photo shows a variant with longer legs and antennae.")},
 {id:"foam-hopper", main:"caelifera", bfly:"stimiduo", fm:["https://www.fullingmill.com/Foam-Park-Hopper-Tan-US", "Foam Park Hopper Tan", true],
  web:[["Into Fly Fishing: Foam Hopper", "https://intoflyfishing.com/how-to-tie-a-gfa-hopper/"]],
  name:"Foam Hopper", type:"Terrestrial", groups:["caelifera","gryllus"], hook:T("Langschenkliger Haken #8–14", "Long-shank hook #8–14"), thread:T("in der Farbe des Schaumstoffs", "to match the foam"),
  parts:[[T("Unterkörper", "Underbody"),T("Pfauenherl", "Peacock herl")],[T("Körper", "Body"),T("Schaumstoff 2 mm, so breit wie die Hakenöffnung, ein Ende zugespitzt", "2 mm foam, as wide as the hook gap, one end tapered")],[T("Flügel", "Wing"),T("Elkhaar", "Elk hair")],[T("Beine", "Legs"),T("Gummibeine", "Rubber legs")],["Optional",T("Sichtpunkt aus Schaumstoff in Signalfarbe", "Sighter of brightly colored foam")]],
  steps:[T("Faden anlegen, Pfauenherl am Hakenbogen einbinden und als Unterkörper nach vorn wickeln.", "Start the thread, tie in peacock herl at the bend and wrap it forward as the underbody."),
   T("Den Schaumstoffstreifen zuschneiden: 2 mm dick, so breit wie die Hakenöffnung, ein Ende spitz.", "Cut the foam strip: 2 mm thick, as wide as the hook gap, one end pointed."),
   T("Den Schaum mit etwas Kleber oben auf den Unterkörper legen, spitzes Ende hinten, und in drei Segmenten nach vorn abbinden.", "Glue the foam on top of the underbody with the pointed end at the rear and tie it down forward in three segments."),
   T("Am vorderen Segment ein Bündel Elkhaar als Flügel einbinden.", "Tie in a bunch of elk hair as the wing at the front segment."),
   T("Gummibeine an beiden Seiten einbinden, nach Wunsch einen Sichtpunkt obendrauf. Abschlussknoten, etwas Kopflack.", "Tie in rubber legs on both sides and, if you like, a sighter on top. Whip finish and add a little head cement.")],
  tip:T("Imitiert Heuschrecken und Grillen. In Ufernähe mit hörbarem Aufklatschen landen lassen, so wie ein Insekt ins Wasser fällt.", "Imitates grasshoppers and crickets. Land it near the bank with an audible plop, the way an insect falls in.")},
 {id:"foam-ant", main:"lasius", bfly:"foamant", fm:["https://www.fullingmill.com/Quick-Sight-Foam-Ant-Dry-US", "Quick Sight Foam Ant"], book:true,
  name:"Foam Ant", type:"Terrestrial", groups:["lasius","formica","camponotus","alate"], hook:T("Trockenfliegenhaken #14–18", "Dry fly hook #14–18"), thread:T("schwarz 6/0", "black 6/0"),
  parts:[[T("Körper", "Body"),T("Schwarzer Schaumstoff über den Haken gelegt: dicker Hinterleib, kleinerer Kopf und Thorax", "Black foam tied over the hook: a plump abdomen, a smaller head and thorax")],[T("Markierung", "Sighter"),T("Punkt aus leuchtend oranger Stofffarbe auf dem Rücken", "Dot of bright orange fabric paint on the back")],[T("Beine", "Legs"),T("Steifes schwarzes Nylon oder mit Kopflack versteifter Faden", "Stiff black nylon or thread stiffened with head cement")]],
  steps:[T("Faden anlegen und einen Streifen Schaumstoff hinten einbinden.", "Start the thread and tie in a strip of foam at the rear."),
   T("Den Schaum über den Haken nach vorn legen und so abbinden, dass hinten ein dicker Hinterleib entsteht.", "Fold the foam forward over the hook and tie it down so a plump abdomen forms at the rear."),
   T("Vor dem Hinterleib die Beine aus Nylon oder versteiftem Faden einbinden.", "Tie in the legs of nylon or stiffened thread in front of the abdomen."),
   T("Den Schaum weiter nach vorn legen, als kleineren Kopf und Thorax abbinden, den Rest abschneiden, Abschlussknoten.", "Fold the foam further forward, tie it down as a smaller head and thorax, trim the rest and whip finish."),
   T("Den orangen Punkt auf den Rücken malen.", "Paint the orange dot on the back.")],
  tip:T("Der orange Punkt ist für den Angler: Er macht die kleine schwarze Ameise auf dem Wasser sichtbar.", "The orange dot is for the angler: it keeps the small black ant visible on the water.")},
 {id:"cdc-ant", main:"lasius", bfly:"cdcant", fm:["https://www.fullingmill.co.uk/Ant-Black-CdC-UK", "Ant Black CDC"],
  web:[[T("Bindeanleitung CDC Ant", "Tying guide: CDC Ant"), "https://www.johnkreft.com/terrestrial-fly-patterns/harrops-cdc-ant/"]],
  name:"CDC Ant", type:"Terrestrial", groups:["lasius","formica"], hook:T("Trockenfliegenhaken #16", "Dry fly hook #16"), thread:T("schwarz oder braun 8/0", "black or brown 8/0"),
  parts:[[T("Hinterleib & Thorax", "Abdomen & thorax"),T("Dubbing, schwarz oder zimtbraun", "Dubbing, black or cinnamon")],[T("Flügel", "Wing"),T("Zwei CDC-Federn, Dun oder Tan", "Two CDC feathers, dun or tan")],[T("Hechel", "Hackle"),T("Schwarz oder braun, 3–5 Windungen", "Black or brown, 3–5 turns")]],
  steps:[T("Faden anlegen und in der hinteren Hälfte des Schenkels einen runden Hinterleib dubben.", "Start the thread and dub a round abdomen on the rear half of the shank."),
   T("Zwei CDC-Federn vor dem Hinterleib oben auflegen und mit zwei lockeren Windungen halten. An den Kielen ziehen, bis der Flügel die gewünschte Länge hat, dann festbinden und die Enden abschneiden.", "Lay two CDC feathers on top in front of the abdomen and hold them with two loose wraps. Pull on the stems until the wing has the length you want, then bind them down and trim the butts."),
   T("Eine Hechel einbinden, drei bis fünf Windungen wickeln und abbinden.", "Tie in a hackle, wrap three to five turns and tie it off."),
   T("Einen kleinen Thorax bis zum Öhr dubben, Abschlussknoten.", "Dub a small thorax up to the eye and whip finish.")],
  tip:T("Mit den zwei lockeren Windungen lässt sich der Flügel auf Länge ziehen, bevor er festgebunden wird. Für helle Ameisen zimtbraunes Dubbing nehmen.", "The two loose wraps let you pull the wing to length before binding it down. Use cinnamon dubbing for light-colored ants.")},
 {id:"mop-fly", main:"tipulidae", bfly:"mopfly", fm:["https://www.fullingmill.co.uk/Mop-Fly-Beige-Barbless-S14-UK", "Mop Fly Beige", true], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/nymph-flies/949-kinder_gentler_mop_fly",
  name:"Mop Fly", type:T("Nymphe", "Nymph"), groups:["tipulidae"], hook:T("Scud-/Puppenhaken #12", "Scud/pupa hook #12"), thread:T("dunkelgrau, 6/0 bzw. 140 den", "dark gray, 6/0 or 140 denier"),
  parts:[[T("Körper", "Body"),T("Ein Mop-Finger (Mikrofaser), grau meliert", "One mop finger (microfiber), mottled gray")],[T("Kopf", "Head"),T("Graues Kaninchen-Dubbing", "Gray rabbit dubbing")]],
  steps:[T("Faden anlegen und eine Fadenunterlage über den Schenkel wickeln.", "Start the thread and wrap a thread base over the shank."),
   T("Am Ende des Mop-Fingers etwas Mikrofaser abstreifen, bis der Kern frei liegt.", "Strip a little microfiber off the end of the mop finger until the core is exposed."),
   T("Den Kern mit vielen festen Windungen auf den Haken binden. Dann kräftig am Finger ziehen: Er darf sich nicht lösen.", "Bind the core to the hook with plenty of firm wraps. Then tug hard on the finger: it must not come loose."),
   T("Den Faden teilen, graues Kaninchen-Dubbing hineinlegen, eindrehen und als Kopf wickeln.", "Split the thread, insert gray rabbit dubbing, spin it and wrap it as the head."),
   T("Abschlussknoten.", "Whip finish.")],
  tip:T("Imitiert Schnakenlarven. Ein locker gebundener Mop-Finger reißt beim Werfen oder im Drill ab, darum der Zugtest. Das Foto zeigt eine beige Variante mit Perle und Beinen.", "Imitates crane fly larvae. A loosely tied mop finger tears off when casting or playing a fish, hence the tug test. The photo shows a beige variant with a bead and legs.")},
 {id:"squirmy-wormy", bfly:"squirmy", fm:["https://www.fullingmill.co.uk/Procters-Double-Bead-Squirmy-Red-UK", "Double Bead Squirmy Red", true], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/techniques/1262-squirmywormy_material_tiein",
  web:[["Trident Fly Fishing: Squirmy Wormy", "https://www.tridentflyfishing.com/blogs/all/how-to-tie-the-squirmy-wormy-pattern"]],
  name:"Squirmy Wormy", type:T("Wurm", "Worm"), groups:[], hook:T("Gebogener Scud-Haken #14", "Curved scud hook #14"), thread:T("rot 8/0, flach gedreht", "red 8/0, spun flat"),
  parts:[[T("Körper", "Body"),T("Squirmy-Material (weiches Silikon), rot", "Squirmy material (soft silicone), red")],[T("Unterkörper", "Underbody"),T("Eine Prise rotes Dubbing", "A pinch of red dubbing")]],
  steps:[T("Faden anlegen, eine Unterlage über den Schenkel wickeln und den Faden flach drehen.", "Start the thread, wrap a base over the shank and spin the thread flat."),
   T("Eine Prise rotes Dubbing aufdrehen und als kleinen Körper auf den Schenkel wickeln.", "Twist on a pinch of red dubbing and wrap it as a small body on the shank."),
   T("Das Squirmy-Material oben auf den Haken legen und hinten mit zwei Windungen festlegen. Die Spannung langsam erhöhen, sonst schneidet der Faden das Silikon durch.", "Lay the squirmy material on top of the hook and fix it at the rear with two wraps. Increase the tension slowly or the thread cuts through the silicone."),
   T("Hinter dem Öhr ebenso mit zwei Windungen festlegen, Abschlussknoten.", "Fix it the same way with two wraps behind the eye and whip finish."),
   T("Beide Enden auf die gewünschte Länge schneiden.", "Trim both ends to the length you want.")],
  tip:T("Imitiert Würmer. Ein kräftiger, flach gedrehter Faden schneidet weniger ins weiche Material. Das Foto zeigt eine Variante mit zwei Perlen.", "Imitates worms. A strong thread spun flat cuts less into the soft material. The photo shows a variant with two beads.")},
 {id:"san-juan-worm", bfly:"sanjuan", fm:["https://www.fullingmill.com/Vernille-San-Juan-Worm-Red-US", "Vernille San Juan Worm Red"], book:true,
  name:"San Juan Worm", type:T("Wurm", "Worm"), groups:[], hook:T("Kurzer, gebogener Nymphenhaken #8–16", "Short-shank curved nymph hook #8–16"), thread:T("rot 6/0", "red 6/0"),
  parts:[[T("Körper", "Body"),T("Vernille (feine Chenille), Rot oder Tan", "Vernille (fine chenille), red or tan")]],
  steps:[T("Faden anlegen und eine Unterlage bis zum Hakenbogen wickeln.", "Start the thread and wrap a base to the bend."),
   T("Die Vernille am Bogen oben einbinden, ein Stück steht nach hinten über.", "Tie in the Vernille on top at the bend, leaving a piece sticking out at the rear."),
   T("Faden nach vorn führen und die Vernille hinter dem Öhr festbinden; vorn bleibt ebenfalls ein Stück stehen. Abschlussknoten.", "Bring the thread forward and tie the Vernille down behind the eye, leaving a piece in front as well. Whip finish."),
   T("Beide Enden mit einer Flamme vorsichtig anschmelzen, so werden sie spitz.", "Carefully singe both ends with a flame so they taper.")],
  tip:T("Imitiert Würmer. Rot und Tan sind die üblichen Farben; ein Feuerzeug genügt, um die Enden zu formen.", "Imitates worms. Red and tan are the usual colors; a lighter is enough to shape the ends.")},
 {id:"woolly-bugger", bfly:"woolly", fm:["https://www.fullingmill.com/Woolly-Bugger-Olive-US", "Woolly Bugger Olive"], vid:"https://howtoflyfish.orvis.com/fly-tying-videos/salt-bass-streamer-flies/642-bead-head-wooly-bugger", book:true,
  name:"Woolly Bugger", type:"Streamer", groups:["leech","perlidae"], hook:T("Streamerhaken 4X lang #2–14", "4X-long streamer hook #2–14"), thread:T("schwarz oder oliv 6/0", "black or olive 6/0"),
  parts:[["Optional",T("Goldperle", "Gold bead")],[T("Gewicht", "Weight"),T("Bleifreier Draht, z. B. 14 Windungen 0,5 mm", "Lead-free wire, e.g. 14 turns of .020″")],[T("Schwanz", "Tail"),T("Marabou, etwa eine Schenkellänge", "Marabou, about one shank long")],[T("Körper", "Body"),T("Chenille, oliv", "Chenille, olive")],[T("Hechel", "Hackle"),T("Sattelhechel, schwarz oder oliv-Grizzly, palmiert", "Saddle hackle, black or olive grizzly, palmered")]],
  steps:[T("Nach Wunsch eine Goldperle aufschieben. Bleifreien Draht auf den Schenkel wickeln und, falls vorhanden, in die Perle schieben.", "Slide on a gold bead if you like. Wrap lead-free wire on the shank and push it into the bead if there is one."),
   T("Faden anlegen und den Draht überwickeln. Ein Bündel Marabou als Schwanz einbinden, etwa eine Schenkellänge; zu lange Spitzen abzupfen statt abschneiden.", "Start the thread and cover the wire. Tie in a bunch of marabou as the tail, about one shank long; pinch off overlong tips rather than cutting them."),
   T("Die Chenille am Schwanzansatz einbinden, nach vorn wickeln und hinter dem Öhr abbinden.", "Tie in the chenille at the base of the tail, wrap it forward and tie it off behind the eye."),
   T("Die Sattelhechel vorn einbinden und in offenen Windungen nach hinten bis zum Schwanz palmieren.", "Tie in the saddle hackle at the front and palmer it back to the tail in open turns."),
   T("Die Hechelspitze mit dem Faden festlegen und den Faden in gegenläufigen Windungen durch die Hechel nach vorn wickeln. Spitze abschneiden, Kopf formen, Abschlussknoten.", "Catch the hackle tip with the thread and wrap the thread forward through the hackle in counter-wraps. Trim the tip, form the head and whip finish.")],
  tip:T("Je nach Farbe und Führung wirkt er wie Egel, Krebs, Kleinfisch oder große Steinfliegenlarve. Klassisch sind schwarzer Schwanz und schwarze Hechel zu olivem Körper.", "Depending on color and retrieve it suggests a leech, crayfish, baitfish or large stonefly nymph. The classic version has a black tail and hackle with an olive body.")}
];
const RECIPE_BY_GROUP = {};
RECIPES.forEach(r => r.groups.forEach(id => (RECIPE_BY_GROUP[id] = RECIPE_BY_GROUP[id] || []).push(r)));

/* ---------- Segment-Schalter (ersetzen Auswahllisten) ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest(".seg button"); if (!b) return;
  const seg = b.parentElement, inp = document.getElementById(seg.dataset.input); if (!inp) return;
  $$("button", seg).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
  inp.value = b.dataset.v; inp.dispatchEvent(new Event("input", {bubbles: true}));
});
const setSeg = (id, v) => { const inp = document.getElementById(id); inp.value = v; const seg = document.querySelector(`.seg[data-input="${id}"]`); if (seg) $$("button", seg).forEach(x => { const on = x.dataset.v === v; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); };

/* ---------- Jetzt am Wasser ---------- */
(function finder() {
  const f = {m: $("#fMonth"), h: $("#fHemi"), r: $("#fRegion"), w: $("#fWater"), t: $("#fTime"), wx: $("#fWeather"), temp: $("#fTemp"), tv: $("#fTempV")};
  monthOpts(f.m);
  f.r.innerHTML = `<option value="">${T("Europa (Standard)", "Europe (default)")}</option>` + REGIONS.map(r => `<option value="${r.k}">${esc(r.short)}</option>`).join("");
  /* Englische Alternativen greifen nur, falls g.day übersetzt ist; deutsche Texte enthalten diese Wörter nicht. */
  const TIME_RX = {morgen: /morgen|ganzt|tag(?!es)|vormittag|morning|day|noon/, mittag: /mittag|ganzt|tag(?!es)|day|noon/, nachmittag: /nachmittag|mittag|ganzt|tag(?!es)|day|noon/, abend: /abend|dämmerung|ganzt|evening|dusk|twilight|all[- ]day/, nacht: /nacht|dämmerung|night|dusk|twilight/};
  const dayHit = (g, t) => TIME_RX[t].test(g.day.toLowerCase());
  const COLD = new Set(["capniidae", "nemouridae", "taeniopterygidae", "leuctridae"]);
  const WARM_LAND = new Set(["caelifera", "cicadidae", "tettigonia", "gryllus", "isoptera"]);
  /* Bedeutung für den Fliegenfischer: Kerngruppen bevorzugen, selten befischte Gruppen dämpfen */
  const CORE = new Set(["baetidae", "ephemerellidae", "heptageniidae", "ephemeridae", "leptophlebiidae", "limnephilidae", "hydropsychidae", "brachycentridae", "perlidae", "perlodidae", "midge_larva", "midge_pupa", "midge_adult", "gammarus", "lasius", "caelifera"]);
  const REL = {gryllus: .5, isoptera: .5, cicadidae: .6, pentatomidae: .6, araneae: .6, geometridae: .7, operophtera: .8, moth: .8, chrysomelidae: .7, cantharidae: .7, muscidae: .7, cercopidae: .8, cicadellidae: .7, dytiscidae: .8, notonectidae: .8, corixidae: .8, snail: .7, aphididae: .8, vespula: .7, apis: .8, syrphidae: .8, chaoboridae: .8, asellus: .8};
  function score(g) {
    const sIdx = (+f.m.value + (f.h.value === "S" ? 6 : 0)) % 12, season = g.season[sIdx];
    if (!season) return null;
    const why = [], t = +f.temp.value, o = g.order, br = g.branch;
    let s = season * 4; why.push([T("Saison", "Season"), T(["", "möglich", "Hauptzeit", "Hochsaison"], ["", "possible", "main season", "peak season"])[season]]);
    /* g.water ist im Englischen übersetzt (data-en.js); die data-v-Werte bleiben deutsch */
    const WE = typeof WATER_EN === "object" ? WATER_EN : {}, wv = T(f.w.value, WE[f.w.value]);
    if (f.w.value) { if (g.water === wv || g.water === T("beides", WE.beides)) { s += 2; why.push([T("Gewässer", "Water"), T("passt", "matches")]); } else s -= 6; }
    if (f.t.value) { if (dayHit(g, f.t.value)) { s += 3; why.push([T("Tageszeit", "Time of day"), T("passt", "matches")]); } else s -= 2; }
    if (COLD.has(g.id)) { if (t <= 8) { s += 4; why.push([T("Temperatur", "Temperature"), T("kaltes Wasser", "cold water")]); } else if (t > 12) s -= 3; }
    if (g.id === "baetidae" && t >= 4 && t <= 14) { s += 2; why.push([T("Temperatur", "Temperature"), T("ideal für Baetis", "ideal for Baetis")]); }
    if (o === "midge" && t < 8) { s += 2; why.push([T("Temperatur", "Temperature"), T("Zuckmücken dominieren", "midges dominate")]); }
    if (o === "caddis" && t < 7) s -= 2;
    if (o === "caddis" && t >= 10) s += 1;
    if (g.id === "ephemeridae" && t < 9) s -= 2;
    if (["caenidae", "leptohyphidae"].includes(g.id)) { if (t >= 14) s += 2; else if (t < 9) s -= 2; }
    if (g.id === "hydroptilidae" && t < 9) s -= 2;
    if (CORE.has(g.id) && season >= 2) s += 2;
    if (br === "land") { if (t < 8) s -= 5; else if (t < 12) s -= 2; else if (t >= 15) { s += 2; why.push([T("Temperatur", "Temperature"), T("warm genug", "warm enough")]); } }
    if (WARM_LAND.has(g.id)) { if (t >= 16) s += 2; else if (t < 12) s -= 3; }
    if (o === "stone" && g.id !== "capniidae" && t > 16) s -= 2;
    const wx = f.wx.value;
    if (wx === "wind" && br === "land") { s += 3; why.push([T("Wetter", "Weather"), T("Wind bringt Landinsekten", "wind brings terrestrials")]); }
    if (wx === "sonnig" && br === "land") s += 1;
    if (wx === "sonnig" && o === "odonata") s += 2;
    if (wx === "regen" && (g.id === "baetidae" || g.id === "midge_pupa")) { s += 3; why.push([T("Wetter", "Weather"), T("mag nasses Wetter", "likes wet weather")]); }
    if (wx === "regen" && br === "land" && g.id !== "midge_larva") s -= 1;
    if (wx === "bewoelkt" && o === "mayfly") { s += 2; why.push([T("Wetter", "Weather"), T("bedeckt = guter Schlupf", "overcast = good hatch")]); }
    const reg = f.r.value || "EU", geo = g.geo[reg];    /* ohne Auswahl gilt Europa */
    if (!geo) return null; s *= geo / 3; if (f.r.value && geo === 3) why.push(["Region", T("Schwerpunkt", "core range")]);
    s *= REL[g.id] || 1;
    return s > 0 ? {g, s, why} : null;
  }
  const evenHook = g => { const m = hookMid(g); return m % 2 ? m + 1 : m; };
  /* Baukasten-Muster je Insekt: zuerst die Muster, die beim Insekt genannt sind, dann weitere passende */
  let FLYOF = null;
  const nk = x => x.toLowerCase().replace(/[^a-z0-9]/g, "");
  function fliesFor(g) {
    if (typeof FB === "undefined" || !window.atlasRowFor) return [];
    if (!FLYOF) { FLYOF = {}; FB.FLIES.forEach(f => { const p = atlasRowFor(f.id); ((p && p[5]) || []).forEach(id => (FLYOF[id] = FLYOF[id] || []).push({id: f.id, n: f.name, all: [f.name, p[8] || ""].map(nk).filter(Boolean)})); }); }
    const want = g.flies.map(nk), rank = x => { const i = want.findIndex(w => x.all.some(a => a.includes(w) || w.includes(a))); return i < 0 ? 9 : i; };
    return (FLYOF[g.id] || []).map(x => [rank(x), x]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]);
  }
  window.fliesFor = fliesFor;
  let pick = 0, fly = 0, RES = [];
  const chips = r => `<p class="nb-why">${r.why.map(w => `${esc(w[0])}: <b>${esc(w[1])}</b>`).join(" · ")}</p>`;
  function hero(r) {
    const g = r.g, l = fliesFor(g), f = l[Math.min(fly, l.length - 1)], hk = evenHook(g);
    const pic = f ? `<img class="nb-fly" ${curTab === "now" ? 'fetchpriority="high"' : 'loading="lazy"'} src="${flySrc(f.id + ".webp")}" alt="${esc(f.n)}" width="560" height="300">` : `<img class="nb-solo" src="${photo(g.fly || g.img)}" alt="${esc(g.fly ? g.flyName : g.de)}">`;
    return `<article class="nb"><div class="nb-pic${f ? "" : " solo"}">${pic}<span class="nb-k">${pick ? T(`Kandidat ${pick + 1}`, `Candidate ${pick + 1}`) : T("Beste Wahl", "Best pick")}</span>
        <button type="button" class="nb-ins" data-open="${g.id}" title="${T("Insekt zeigen", "Show the insect")}"><img loading="lazy" src="${photo(g.img)}" alt=""><span>${esc(g.de)}</span></button></div>
      ${l.length > 1 ? `<div class="nb-th" role="group" aria-label="${T("Passende Muster", "Matching patterns")}">${l.map((x, i) => `<button type="button" data-nf="${i}" aria-pressed="${x === f}" title="${esc(x.n)}"><img src="${flySrc(x.id + "_s.webp")}" alt="${esc(x.n)}" loading="lazy"></button>`).join("")}</div>` : ""}
      <div class="nb-in"><h3>${esc(f ? f.n : g.flies[0])}</h3><p class="nb-sub">${T("für", "for")} <b>${esc(g.de)}</b> <i>${esc(g.lat)}</i></p>
        <dl class="nb-kv"><div><dt>${T("Haken", "Hook")}</dt><dd>${esc(hookTxt(g))}</dd></div><div><dt>Tippet</dt><dd>${xFor(hookMid(g))}X</dd></div><div><dt>${T("Beste Zeit", "Best time")}</dt><dd>${esc(g.day)}</dd></div></dl>
        <p class="tp">${esc(g.tip)}</p>${chips(r)}
        <div class="nb-act">${f ? `<button type="button" class="btn pri" data-sheet="${f.id}">${T("Binderezept", "Recipe")}</button><button type="button" class="btn" data-bopen="${f.id}">${T("Bauen", "Build")}</button>` : ""}<button type="button" class="btn" data-open="${g.id}">${T("Insekt", "Insect")}</button><button type="button" class="btn" data-tipcalc="${hk}">${T("Vorfach", "Leader")}</button></div></div></article>`;
  }
  function paint() {
    const sum = $("#nowSum"), grid = $("#nowGrid");
    if (!RES.length) { sum.innerHTML = `<div class="empty">${T("Keine passenden Gruppen – Filter lockern.", "No matching groups – loosen the filters.")}</div>`; grid.innerHTML = ""; return; }
    const max = RES[0].s; sum.innerHTML = hero(RES[pick]);
    grid.innerHTML = `<h3 class="sub">${T("Was sonst noch passt", "What else fits")}</h3><div class="nl">${RES.map((r, i) => { const g = r.g, f = fliesFor(g)[0];
      return `<button type="button" class="nr" data-np="${i}" aria-pressed="${i === pick}"><img src="${photo(g.img)}" alt="" loading="lazy"><span class="nr-t"><b>${esc(g.de)}</b><small>${esc(f ? f.n : g.flies[0])} · ${esc(hookTxt(g))}</small><span class="nr-b"><i style="width:${Math.max(8, r.s / max * 100)}%"></i></span></span></button>`; }).join("")}</div>`;
  }
  function render() {
    f.tv.textContent = f.temp.value + " °C";
    /* Bleibt die Liste gleich (Rückkehr zur Seite, andere Wasserfarbe), bleibt auch die gewählte Fliege */
    const ids = () => RES.map(r => r.g.id).join(), old = ids(); RES = ALL.map(score).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 8); if (ids() !== old) pick = fly = 0; paint();
  }
  $("#tab-now").addEventListener("click", e => {
    const p = e.target.closest("[data-np]"), n = e.target.closest("[data-nf]"); if (!p && !n) return;
    if (p) { pick = +p.dataset.np; fly = 0; } else fly = +n.dataset.nf;
    paint(); (p ? $(`#nowGrid [data-np="${pick}"]`) : $(`#nowSum [data-nf="${fly}"]`)).focus({preventScroll: true});
    if (p) { const y = $(".nb").getBoundingClientRect().top - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pmt")) || 60) - 10; if (y < 0) scrollBy({top: y, behavior: "smooth"}); }
  });
  $("#finder").addEventListener("input", render); f.temp.addEventListener("input", render);
  $("#fReset").addEventListener("click", () => { pick = fly = 0; ["fWater", "fTime", "fWeather"].forEach(id => setSeg(id, "")); setSeg("cdColor", "klar"); f.temp.value = 10; monthOpts(f.m); f.h.value = "N"; f.r.value = ""; f.temp.dispatchEvent(new Event("input", {bubbles: true})); });
  $("#tab-now").addEventListener("click", e => {
    const b = e.target.closest("[data-open]"); if (b) return openGroup(b.dataset.open);
    const t = e.target.closest("[data-tipcalc]"); if (t) { $("#tcHook").value = t.dataset.tipcalc; $("#tcHook").dispatchEvent(new Event("input", {bubbles: true})); showTab("tip"); }
  });
  window._renderFinder = render; LAZY.draw("now", render);
  const nowOn = id => { const b = document.querySelector(`.seg[data-input="${id}"] .on`); return b && b.dataset.v ? b.textContent : ""; }, nowSel = s => s.selectedOptions[0] ? s.selectedOptions[0].textContent : "";
  sideMenu({name: T("Bedingungen", "Conditions"), panel: $("#finder"), tags: () => [nowSel(f.m), nowOn("fWater"), {klar: T("Wasser klar", "Clear water"), leicht: T("Wasser getrübt", "Stained water"), trueb: T("Hochwasser", "High water")}[$("#cdColor").value], nowOn("fTime"), nowOn("fWeather"), f.h.value === "S" ? T("Südhalbkugel", "Southern hemisphere") : "", f.r.value ? nowSel(f.r) : ""]});
})();

/* ---------- Rezept-Bausteine der Starter-Box ---------- */
/* Foto von Fulling Mill; fm[2] = ähnliches Muster statt genau dieses Rezepts */
const recPhoto = r => r.fm ? `<figure class="ty-photo fm st-photo"><img loading="lazy" src="${photo("st_" + r.id + ".jpg")}" alt="${esc(r.name)}"><figcaption><span>${esc(r.fm[2] ? T("Foto ähnlich: ", "Similar fly: ") : T("Foto: ", "Photo: "))}<a href="${esc(r.fm[0])}" target="_blank" rel="noopener">Fulling Mill</a></span></figcaption></figure>` : "";
const recBody = r => `<div><h4>${T("Material · Faden", "Materials · Thread")}: ${esc(r.thread)}</h4><dl class="parts">${r.parts.map(p => `<div><dt>${esc(p[0])}</dt><dd>${esc(p[1])}</dd></div>`).join("")}</dl></div>
   <div><h4>${T("Bindeschritte", "Tying steps")}</h4><ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>
   <p class="tp"><b>${T("Tipp", "Tip")}:</b> ${esc(r.tip)}</p>${r.vid ? `<p class="spy-vid"><span aria-hidden="true">▶</span> <a href="${esc(r.vid)}" target="_blank" rel="noopener">${T("Bindevideo bei Orvis", "Tying video at Orvis")}</a></p>` : ""}`;
/* Nachweise der Rezepte: Orvis-Video, Orvis-Buch, Bindeanleitungen im Netz, Produktseite des Fotos */
const recSrc = r => [r.vid && [T("Orvis-Bindevideo: ", "Orvis tying video: ") + r.name, r.vid], r.book && [T("The Orvis Fly-Tying Guide (Buch), Musterverzeichnis", "The Orvis Fly-Tying Guide (book), pattern index")],
  ...(r.web || []).map(w => [w[0].includes(r.name) ? w[0] : `${w[0]} (${r.name})`, w[1]]),
  r.fm && [`Fulling Mill: ${r.fm[1]} (${T("Foto", "photo")}${r.fm[2] ? T(", ähnliches Muster", ", similar pattern") : ""})`, r.fm[0]]].filter(Boolean);

/* ---------- Starter-Box: alle Muster mit Foto, Rezept, Insekt und 3D-Muster in einer Liste ---------- */
(function starterBox() {
  const host = $("#sbList"), page = $("#tab-starter"); if (!host) return;
  const kind = r => /^Emerger/.test(r.type) ? "Emerger" : r.type, ids = r => r.main ? [r.main, ...r.groups.filter(g => g !== r.main)] : r.groups;
  const card = r => `<article class="sb" id="sb-${r.id}">${recPhoto(r)}
    <div class="sb-h"><h3>${esc(r.name)}</h3><span class="hint">${esc(r.type)} · ${esc(r.hook)}</span></div>
    ${ids(r).length ? `<p class="sb-imit"><span>${T("Imitiert", "Imitates")}</span>${ids(r).map(id => `<button type="button" class="pill" data-open="${id}">${esc(GROUP_BY_ID[id].de)}</button>`).join("")}</p>` : ""}
    <div class="bc-foot"><button type="button" data-rec="${r.id}" aria-label="${esc(T("Binderezept: ", "Recipe: ") + r.name)}">${T("Binderezept", "Recipe")}</button>${r.bfly ? `<button type="button" data-bfly="${r.bfly}">${T("Bauen", "Build")}</button>` : ""}</div></article>`;
  const F = {type: "", q: ""}, fold = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), gs = [...new Set(RECIPES.flatMap(ids))].sort((a, b) => GROUP_BY_ID[a].de.localeCompare(GROUP_BY_ID[b].de, LANG));
  const bar = () => host.insertAdjacentHTML("beforebegin", `<div class="filterbar"><label class="sr" for="sbQ">${T("Muster suchen", "Search patterns")}</label><input type="search" id="sbQ" placeholder="${T("Muster oder Insekt suchen …", "Search pattern or insect …")}">
    <div class="chips" id="sbType">${[["", T("Alle", "All")]].concat([...new Set(RECIPES.map(kind))].map(t => [t, t])).map(([v, t]) => `<button type="button" class="chip-btn${v ? "" : " on"}" data-st="${esc(v)}">${esc(t)}</button>`).join("")}</div>
    <select id="sbGrp" aria-label="${T("Imitiert", "Imitates")}"><option value="">${T("alle Insekten", "all insects")}</option>${gs.map(g => `<option value="${g}">${esc(GROUP_BY_ID[g].de)}</option>`).join("")}</select></div><p class="hint" id="sbN" aria-live="polite"></p>`);
  const filter = () => { const q = fold($("#sbQ").value.trim()), g = $("#sbGrp").value; let n = 0;
    $$("#sbType [data-st]").forEach(b => b.classList.toggle("on", b.dataset.st === F.type));
    RECIPES.forEach(r => { const on = (!F.type || kind(r) === F.type) && (!g || ids(r).includes(g)) && (!q || fold([r.name, r.type, r.hook, ...ids(r).map(id => GROUP_BY_ID[id].de)].join(" ")).includes(q)); document.getElementById("sb-" + r.id).classList.toggle("hidden", !on); n += on; });
    /* Am Handy stehen nur Bild und Name auf der Kachel, der Fotonachweis dann hier und im Rezept */
    $("#sbN").innerHTML = n ? T(`${n} Muster`, `${n} ${n === 1 ? "pattern" : "patterns"}`) + `<span class="sb-cr"> · ${T("Fotos", "Photos")}: <a href="https://www.fullingmill.com/" target="_blank" rel="noopener">Fulling Mill</a></span>` : T("Kein Muster passt dazu.", "No pattern matches."); };
  LAZY.draw("starter", () => { host.innerHTML = RECIPES.map(card).join(""); bar();
  $("#sbType").addEventListener("click", e => { const b = e.target.closest("[data-st]"); if (b) { F.type = b.dataset.st; filter(); } });
  $("#sbGrp").addEventListener("change", filter); $("#sbQ").addEventListener("input", filter); filter();
  sideMenu({search: $("#sbQ"), groups: [[T("Imitiert", "Imitates"), $("#sbGrp")], [T("Art", "Type"), $("#sbType")]], count: $("#sbN"), main: [host], old: page.querySelector(".filterbar")}); });
  page.addEventListener("click", e => { const o = e.target.closest("[data-open]"); if (o) return openGroup(o.dataset.open);
    const b = e.target.closest("[data-bfly]"); if (b) openBuilder(b.dataset.bfly); });
  addSrc("starter", RECIPES.flatMap(recSrc));
  const reveal = id => { const el = document.getElementById("sb-" + id); if (el && el.classList.contains("hidden")) { F.type = ""; $("#sbGrp").value = ""; $("#sbQ").value = ""; filter(); } return el; };
  /* Karte zeigen (aus der Suche): Filter lösen und hinscrollen */
  window.starterShow = id => { showTab("starter"); const el = reveal(id); if (el) { el.scrollIntoView({block: "start"}); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1800); } };
  (window.SX_LISTS = window.SX_LISTS || []).push({tab: "starter", skip: "#sbList", items: () => RECIPES.map(r => ({t: r.name, text: [r.type, r.hook, ...r.groups.map(id => GROUP_BY_ID[id].de)].join(" "), show: () => reveal(r.id)}))});
  /* Insekten-Dialog: Rezepte für diese Gruppe */
  const _og = openGroup;
  openGroup = function (id) {
    _og(id);
    const list = RECIPE_BY_GROUP[id]; if (!list) return;
    const acts = $("#dlgBody .actions"); if (!acts) return;
    acts.insertAdjacentHTML("beforebegin", `<h4>${T("Binderezepte", "Tying recipes")}</h4><div class="pillrow">${list.map(r => `<button type="button" class="pill" data-rec="${r.id}">${esc(r.name)}</button>`).join("")}</div>`);
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-rec]"); if (!b) return;
    /* das Rezeptblatt über der Seite, auf der man gerade ist; ohne passendes Baukasten-Muster die Karte in der Starter-Box */
    if (window.recipeSheet && recipeSheet(b.dataset.rec)) return;
    if (!$("#dlg").classList.contains("hidden")) closeDlg();
    window.starterShow(b.dataset.rec);
  });
})();

/* ---------- Haken & Vorfach: Rechner für Trockenfliege, Indikator-Nymphe und Euronymphe ---------- */
(function hooktool() {
  // [X, Durchmesser mm, Tragkraft lb (Orvis SuperStrong Nylon), passende Fliegengrößen (Orvis-Tippet-Tabelle)]
  const X = [[0, .279, 15.5, "#1/0–4"], [1, .254, 13.5, "#2–6"], [2, .229, 11.5, "#4–8"], [3, .203, 8.5, "#6–10"], [4, .178, 6, "#12–16"], [5, .152, 4.75, "#14–18"], [6, .127, 3.5, "#16–22"], [7, .102, 2.5, "#18–24"], [8, .076, 1.75, "#22–28"]];
  /* dicker als 0X: Orvis nennt nur den Durchmesser in Zoll */
  const THICK = [[.381, 25, "#5/0–2/0"], [.330, 20, "#5/0–2/0"], [.305, 18.5, "#5/0–2/0"]];
  const nf = (n, d = 1) => decSep(n.toFixed(d));
  const num = n => decSep(n);
  /* X-Zahl aus dem Durchmesser: 0X = 0,011 Zoll, je X 0,001 Zoll dünner; dicker als 0X heißt 01X, 02X … (wie bei Cortland) */
  const xOf = mm => { const x = Math.round(11 - mm / .0254); return x >= 0 ? x + "X" : "0" + -x + "X"; };
  const inch = mm => { const k = mm / .0254, q = Math.round(k); return decSep("0.") + String(Math.abs(k - q) > .4 ? Math.floor(k) : q).padStart(3, "0") + (Math.abs(k - q) > .4 ? "5″" : "″"); };
  /* Tragkraft in lb: Orvis-Tabellenwert, sonst grob aus dem Durchmesser geschätzt (mit „ca.“) */
  const rowOf = mm => X.concat(THICK.map(([d, lb, hk]) => [null, d, lb, hk])).find(r => Math.abs(r[1] - mm) < .006);
  const lbOf = mm => { const r = rowOf(mm); if (r) return num(r[2]); const lb = 2.2046 * (mm <= .28 ? 97.8 * mm * mm : 7 * Math.pow(mm / .28, 1.6)); return T("ca. ", "approx. ") + (lb < 10 ? nf(lb, 1) : Math.round(lb)); };
  const dTxt = mm => `${nf(mm, mm < .1 ? 3 : 2)} mm`;
  const xlbP = p => (p.xTxt || xOf(p.d)) + (p.nolb ? "" : ` · ${p.lb || lbOf(p.d)} lb`);
  const ftS = f => (f % 1 ? nf(f, 1) : String(f)) + " ft";
  /* Teile heißen nach dem Durchmesser in mm, die Zollangabe steht klein darunter */
  const nameMm = (p, n) => / mm/.test(n) ? n : /^Tippet( \d+X)?$/.test(n) ? "Tippet " + dTxt(p.d) : n + " · " + dTxt(p.d);
  const lenS = p => p.unk ? T("variabel", "variable") : p.min ? T("ab ", "from ") + nf(p.len, 1) + " m" : p.len >= 1 ? nf(p.len, 1) + " m" : cm(p.len) + " cm";
  const XT = THICK.map(([d, lb, hk]) => [xOf(d), d, lb, hk]).concat(X.map(([x, d, lb, hk]) => [x + "X", d, lb, hk]));
  $("#xTable").innerHTML = `<thead><tr><th>${T("Stärke", "Size")}</th><th>${T("Durchmesser", "Diameter")}</th><th>${T("Tragkraft Nylon", "Breaking strength (nylon)")}</th><th>${T("Fliegengrößen", "Fly sizes")}</th></tr></thead><tbody>${XT.map(([x, d, lb, hk]) => `<tr><td>${x}</td><td>${dTxt(d)}<br><small class="xlb">${inch(d)}</small></td><td>${num(lb)} lb<br><small class="xlb">${nf(lb / 2.2046, 1)} kg</small></td><td>${hk}</td></tr>`).join("")}</tbody><tfoot><tr><td colspan="4" class="hint">${T(`Durchmesser genormt: 0X = 0,011″, je X 0,001″ dünner. Tragkraft und Fliegengrößen aus der Orvis-Tippet-Tabelle (SuperStrong-Nylon); andere Hersteller weichen ab, z. B. RIO Powerflex 4X 2,9 kg. Dicker als 0X nennt Orvis nur den Durchmesser; Cortland schreibt 01X = 0,012″, 02X = 0,013″, andere zählen anders.`, `Standardized diameters: 0X = 0.011″, each X 0.001″ thinner. Breaking strength and fly sizes from the Orvis tippet chart (SuperStrong nylon); other manufacturers differ, e.g. RIO Powerflex 4X 2.9 kg. For sizes thicker than 0X, Orvis lists only the diameter; Cortland labels 01X = 0.012″, 02X = 0.013″, others count differently.`)}</td></tr></tfoot>`;
  const cm = m => Math.round(m * 100);
  const COL = {base: "var(--ink)", mid: "var(--water)", tip: "#B8791B", ind: "#D9542B", sight: "#C9A227", hv: "#5FA82B"};

  const SRC = {
    ctfMicro: ["Video: Micro Euro Nymphing (2026)", "https://www.youtube.com/watch?v=pvc_lJNaFN0"],
    ctfLong: ["Video: Euro Nymphing Long Line (2025)", "https://www.youtube.com/watch?v=ed6PqqY-y-Q"],
    harvey: ["Troutbitten: The George Harvey Leader Design (2019)", "https://troutbitten.com/2019/07/21/dry-fly-fishing-the-george-harvey-leader-design/"],
    orvisTip: ["Orvis: Tippet Chart", "https://howtoflyfish.orvis.com/how-to-articles/tippet-chart/"],
    orvisLen: [T("Orvis: Vorfachlänge wählen", "Orvis: Choosing leader length"),"https://howtoflyfish.orvis.com/choosing-equipment/equipment-articles/473-how-to-choose-the-right-leader-length"],
    orvisBlood: [T("Orvis: Blutknoten", "Orvis: Blood knot"), "https://howtoflyfish.orvis.com/fly-fishing-knots/blood-knot-animation"],
    orvisSurg: [T("Orvis: Chirurgenknoten", "Orvis: Surgeon’s knot"),"https://howtoflyfish.orvis.com/fly-fishing-knots/surgeon-s-knot-animation"],
    lcDry: ["LeaderCalc: Dead-Drift Dry", "https://globalflyfisher.com/leadercalc/leader/borger_dead_drift_dry"],
    lcAll: ["LeaderCalc: 4-Segment All-Purpose", "https://globalflyfisher.com/leadercalc/leader/schweitzer_4_segment_all_purpose"],
    lcInd: ["LeaderCalc: Simple Indicator", "https://globalflyfisher.com/leadercalc/leader/simple_indicator"],
    gffDesign: ["Global FlyFisher: Leader Design Principles", "https://globalflyfisher.com/fish-better/leader-design-principles"],
    kesel: ["G. Kesel, Fly Fisherman (2016)", "https://www.flyfisherman.com/editorial/modify-your-fly-leader/151707"],
    tbShot: ["Troutbitten: Split Shot vs Weighted Flies (2017)", "https://troutbitten.com/2017/01/26/split-shot-vs-weighted-flies/"],
    tbTwo: ["Troutbitten: Fish Two Flies (2018)", "https://troutbitten.com/2018/02/25/fifty-fly-fishing-tips-31-fish-two-flies/"],
    tbTags: ["Troutbitten: Tags and Trailers (2016)", "https://troutbitten.com/2016/03/18/tags-and-trailers/"],
    fips: [T("FIPS-Mouche: Wettkampfregeln 2025, Artikel 28", "FIPS-Mouche: Competition rules 2025, article 28"), "https://fips-mouche.cips-fips.com/rules/"],
    olsenMicro: [T("Video: Mikro-Vorfach im Wettkampf (2025)", "Video: Micro leader in competition (2025)"),"https://www.youtube.com/watch?v=R5q7AQVf5bg"],
    tbIndy: ["Troutbitten: Your Indicator Is Too Big (2022)", "https://troutbitten.com/2022/11/11/your-indicator-is-too-big-2/"],
    rosen: [T("Tom Rosenbauer bei MidCurrent (2017)", "Tom Rosenbauer at MidCurrent (2017)"), "https://midcurrent.com/?p=28279"],
    orvisDepth: [T("Orvis: Indikator auf die richtige Tiefe", "Orvis: Setting your indicator to the correct depth"),"https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/4-indicators-and-dry-droppers/1401-10-how-to-set-your-indicator-to-the-correct-depth"],
    orvisStrike: [T("Orvis: Bisse erkennen", "Orvis: Detecting strikes"),"https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/325-detecting-strikes"]
  };
  addSrc("tip", Object.values(SRC).concat([[T("Orvis: Tippet-Tabelle", "Orvis: tippet chart"), "https://howtoflyfish.orvis.com/how-to-articles/tippet-chart/"]]));

  /* Aufbau je Vorfach-Typ: Teile mit Länge in m, Durchmesser in mm */
  function spec(type, o) {
    const mmTip = o.row[1], parts = [], notes = [], note = (t, s) => notes.push([t, s]);
    const ring = {n: T("Tippetring", "Tippet ring"), kind: "ring", len: 0, d: 0, sz: "2 mm", mat: T("Tippetring 2 mm", "Tippet ring 2 mm")};
    const IN = .0254, tMat = x => o.mat === "fc" ? `${x}X Fluorocarbon` : T(`${x}X weiches Nylon`, `${x}X soft nylon`);
    /* Trockenfliege und Indikator: Formeln mit höchstens 4 Knoten aus LeaderCalc (Global FlyFisher). Längen in Zoll, Durchmesser in Zoll. */
    const sec = (lenIn, dIn, c, n, extra = {}) => ({n, len: lenIn * IN, d: dIn * 25.4, nolb: true, c, mat: T(`Monofil ${dTxt(dIn * 25.4)} (${inch(dIn * 25.4)})`, `Monofilament ${dTxt(dIn * 25.4)} (${inch(dIn * 25.4)})`), ...extra});
    const chain = ps => ps.map(p => `${p.len >= 1 ? nf(p.len, 2) + " m" : cm(p.len) + " cm"} (${dTxt(p.d)})`).join(" → ");
    const KNOT = ps => { const j = ps.slice(1).filter((p, i) => ps[i].d - p.d > .0021 * 25.4).length;
      return T(`${j === 1 ? "Ein Übergang ist" : j + " Übergänge sind"} größer als 0,05 mm (0,002″). Dort den Chirurgenknoten nehmen: Er verbindet auch sehr unterschiedliche Durchmesser und ist stark und schnell gebunden, aber nicht so glatt. Der Easy Blood Knot ist nur für Stücke gedacht, die höchstens 0,002″ auseinanderliegen.`,
        `${j === 1 ? "One step down is" : j + " steps down are"} larger than 0.05 mm (0.002″). Use the surgeon’s knot there: it joins even very different diameters and is strong and quick to tie, but not as smooth. The easy blood knot is meant only for pieces no more than 0.002″ apart.`); };
    if (type === "dry") {
      /* Längen in Zoll je Vorfachlänge in ft, aus den LeaderCalc-Tabellen. */
      const DRY3 = {8: [43, 11, 43], 8.5: [45, 11, 45], 9: [48, 12, 48], 9.5: [51, 13, 51], 10: [53, 13, 53], 10.5: [56, 14, 56], 11: [59, 15, 59], 11.5: [61, 15, 61], 12: [64, 16, 64]};
      const DRY4 = {8: [10, 38, 38, 10], 8.5: [10, 41, 41, 10], 9: [11, 43, 43, 11], 9.5: [11, 46, 46, 11], 10: [12, 48, 48, 12], 10.5: [13, 50, 50, 13], 11: [13, 53, 53, 13], 11.5: [14, 55, 55, 14], 12: [14, 58, 58, 14]};
      const ALLP = {6: [32, 18, 7, 14], 6.5: [35, 20, 8, 16], 7: [38, 21, 8, 17], 7.5: [41, 23, 9, 18], 8: [43, 24, 10, 19], 8.5: [46, 26, 10, 20], 9: [49, 27, 11, 22], 9.5: [51, 29, 11, 23], 10: [54, 30, 12, 24]};
      const min = o.dry !== "all", lo = min ? 3 : 2, hi = min ? 7 : 8, xT = Math.min(hi, Math.max(lo, o.x)), dT = X[xT][1];
      const FMIN = min ? 8 : 6, FMAX = min ? 12 : 10, WT = min ? [1, 5] : [4, 7], long = o.lenMode === "long";
      const want = long ? o.rodFt * 1.5 : o.rodFt, ft = Math.min(FMAX, Math.max(FMIN, Math.floor(want * 2 + 1e-9) / 2));
      let L, D;
      if (min && xT <= 5) { L = DRY3[ft]; D = [.013, .010]; }
      else if (min) { L = DRY4[ft]; D = [.013, .010, .007]; }
      else { L = ALLP[ft]; D = xT === 8 ? [.018, .011, .005] : xT >= 6 ? [.018, .012, .007] : xT >= 4 ? [.020, .014, .008] : [.022, .015, .010]; }
      D.forEach((d, i) => parts.push(sec(L[i], d, i === 0 ? "base" : "mid", i === 0 ? T(`Basis ${dTxt(d * 25.4)}`, `Butt ${dTxt(d * 25.4)}`) : dTxt(d * 25.4))));
      const tl = L[L.length - 1] * IN;
      parts.push({n: `Tippet ${xT}X`, len: tl, d: dT, c: "tip", mat: tMat(xT), fly: true});
      const k = parts.length - 1;
      note("aufbau", T(`Aufbau ${ftS(ft)} (${nf(ft * .3048, 2)} m) für Schnurklasse ${WT[0]}–${WT[1]}: ${chain(parts)}. ${parts.length} Teile, ${k} Knoten.`,
        `Setup ${ftS(ft)} (${nf(ft * .3048, 2)} m) for line weight ${WT[0]}–${WT[1]}: ${chain(parts)}. ${parts.length} sections, ${k} knots.`));
      note("laenge", long ? T(`Lang: Als extrem lang gilt ein Vorfach von 1,5 × Rutenlänge, bei ${ftS(o.rodFt)} Rute also ${ftS(want)} (${nf(want * .3048, 2)} m).${ft < want - .01 ? ` Die Formel geht nur bis ${FMAX} ft, deshalb ${ftS(ft)}.` : ""} Lang fischen, wenn das Wasser flach, niedrig oder sehr klar ist.`,
          `Long: a leader of 1.5 × rod length counts as extremely long, so with a ${ftS(o.rodFt)} rod that is ${ftS(want)} (${nf(want * .3048, 2)} m).${ft < want - .01 ? ` The formula only goes up to ${FMAX} ft, so ${ftS(ft)}.` : ""} Fish long when the water is shallow, low or very clear.`)
        : T(`Faustregel: Vorfach so lang wie die Rute, hier ${ftS(o.rodFt)}.${Math.abs(ft - want) > .01 ? ` Die Formel gibt es nur von ${FMIN} bis ${FMAX} ft, deshalb ${ftS(ft)}.` : ""} Bei flachem, niedrigem oder sehr klarem Wasser „Lang“ wählen.`,
          `Rule of thumb: leader as long as the rod, here ${ftS(o.rodFt)}.${Math.abs(ft - want) > .01 ? ` The formula only exists from ${FMIN} to ${FMAX} ft, so ${ftS(ft)}.` : ""} For shallow, low or very clear water choose “Long”.`));
      if (o.wt < WT[0] || o.wt > WT[1]) note("laenge", T(`Die Formel ist für Schnurklasse ${WT[0]}–${WT[1]} angegeben, nicht für Klasse ${o.wt}.`, `The formula is given for line weight ${WT[0]}–${WT[1]}, not for ${o.wt} weight.`));
      else if (o.wt <= 3 || o.wt >= 6) note("laenge", T(`Für Klasse ${o.wt} passt nur ${min ? "Minimal" : "Allround"}: Minimal ist für Schnurklasse 1–5 angegeben, Allround für 4–7.`, `For ${o.wt} weight only ${min ? "Minimal" : "Allround"} fits: Minimal is given for line weight 1–5, Allround for 4–7.`));
      note("aufbau", min ? T("Gedacht für die frei treibende Trockenfliege (Dead Drift). Bei 3X bis 5X sind es nur drei Teile; für 6X und 7X kommt ein Zwischenstück mit 0,18 mm (0,007″) dazu.", "Designed for the free-drifting dry fly (dead drift). For 3X to 5X there are only three sections; for 6X and 7X an intermediate section of 0.18 mm (0.007″) is added.")
        : T("Schnell gebunden und für fast jede Situation geeignet; laut Formel ein gutes Vorfach, um das Binden zu lernen.", "Quick to tie and suitable for almost any situation; according to the formula, a good leader for learning to tie leaders."));
      note("knoten", KNOT(parts));
      if (xT !== o.x) note("tippet", T(`Für #${o.hook} ergibt die Regel ${o.x}X; die Formel geht von ${lo}X bis ${hi}X, deshalb ${xT}X.`, `For #${o.hook} the rule gives ${o.x}X; the formula runs from ${lo}X to ${hi}X, so ${xT}X.`));
      note("fischen", T("Das Vorfach soll in S-Kurven landen, damit die Fliege dragfrei treibt. Dafür den Vorwärtswurf hart stoppen und die Rutenspitze danach Richtung Wasser sinken lassen.", "The leader should land in S-curves so the fly drifts drag-free. To do that, stop the forward cast hard and then let the rod tip drop toward the water."));
      note("tippet", T(`Tippet nach der Regel Hakengröße ÷ 3 = X (#${o.hook} → ${o.x}X). Eine Stufe dicker bei voluminösen Schaumstoff-Fliegen, damit sich das Vorfach nicht verdreht; feiner bei sehr klarem oder langsamem Wasser.`,
        `Tippet by the rule hook size ÷ 3 = X (#${o.hook} → ${o.x}X). One size heavier for bulky foam flies so the leader doesn’t twist; finer in very clear or slow water.`));
      note("laenge", T("Eine andere Faustregel richtet die Länge nach dem Wasser statt nach der Rute: 3,7 m (12 ft) bei flachem, niedrigem oder sehr klarem Wasser, für scheue Forellen in extrem klarem Wasser 4,6 m (15 ft).", "Another rule of thumb sets the length by the water instead of the rod: 3.7 m (12 ft) for shallow, low or very clear water, 4.6 m (15 ft) for spooky trout in extremely clear water."));
      note("tippet", T("Jeder Fliegenwechsel kostet etwa 10 cm (4″) Tippet. Ist es deutlich kürzer als in der Tabelle, ein neues Stück gleicher Stärke ansetzen.", "Every fly change costs about 10 cm (4″) of tippet. Once it is clearly shorter than in the table, tie on a new piece of the same size."));
      if (o.mat === "fc") note("tippet", T("Die Formel nimmt normales Monofil. Fluorocarbon ist dichter und sinkt schneller.", "The formula uses regular monofilament. Fluorocarbon is denser and sinks faster."));
      return {parts, flies: 1, knots: k, total: parts.reduce((s, p) => s + p.len, 0), tip: dT, tipLen: tl, notes, title: T(`Trockenfliege · ${min ? "Minimal" : "Allround"}`, `Dry fly · ${min ? "Minimal" : "Allround"}`), rodFt: o.rodFt, wt: o.wt, line: T(`Fliegenschnur Klasse ${o.wt}`, `Fly line ${o.wt} wt`),
        t3: [cm(tl) + " cm", T("Tippet-Länge", "Tippet length")], src: [min ? SRC.lcDry : SRC.lcAll, SRC.gffDesign, SRC.orvisSurg, SRC.orvisBlood, SRC.orvisTip, SRC.orvisLen, SRC.harvey, SRC.kesel]};
    }
    if (type === "ind") {
      /* Simple indicator: 12 bis 14 ft, Längen in Zoll. Die kürzeste Länge, deren Mittelteil bis zur Tiefe reicht, höchstens 1,5 × Rutenlänge. */
      const IND = {12: [21, 103, 21], 12.5: [21, 107, 21], 13: [22, 111, 22], 13.5: [23, 116, 23], 14: [24, 120, 24]};
      const n = o.flies, D = o.depth * 1.5, maxFt = o.rodFt * 1.5, xT = 5;
      const reach = f => (IND[f][1] + IND[f][2]) * IN;
      const fit = [12, 12.5, 13, 13.5, 14].find(f => reach(f) >= D) || 14, cap = Math.max(12, Math.min(14, Math.floor(maxFt * 2 + 1e-9) / 2)), ft = Math.min(fit, cap);
      const [lb, lm, lt] = IND[ft], tip = lt * IN, mid = lm * IN, pos = D - tip;
      parts.push(sec(lb, .012, "base", T("Basis 0,30 mm", "Butt 0.30 mm")));
      parts.push(sec(lm, .011, "mid", T("Mittelteil 0,28 mm", "Midsection 0.28 mm"), {indOn: true, indAt: 1 - Math.min(mid, Math.max(0, pos)) / mid, indTxt: T("● Indikator", "● Indicator"), fly: n === 2 ? "drop" : undefined}));
      parts.push({n: n === 2 ? T("Tippet bis Endfliege", "Tippet to point fly") : "Tippet 5X", len: tip, d: X[5][1], c: "tip", mat: "5X Fluorocarbon", fly: true});
      const dist = Math.min(tip + mid, Math.max(tip, D));
      note("aufbau", T(`Aufbau ${ftS(ft)} (${nf(ft * .3048, 2)} m) für Schwimmschnur Klasse 5–6: ${chain(parts)} (Fluorocarbon). 3 Teile, 2 Knoten.`,
        `Setup ${ftS(ft)} (${nf(ft * .3048, 2)} m) for floating line, 5–6 weight: ${chain(parts)} (fluorocarbon). 3 sections, 2 knots.`));
      note("laenge", fit > cap ? T(`Für diese Tiefe bräuchte es die ${ftS(fit).replace(" ", "-")}-Variante. Als extrem lang gilt aber schon ein Vorfach von 1,5 × Rutenlänge, bei ${ftS(o.rodFt)} Rute also ${ftS(maxFt)}; deshalb ${ftS(ft)}${maxFt < 12 ? ", die kürzeste Variante der Formel" : ""}.`,
          `This depth would need the ${ftS(fit).replace(" ", "-")} version. But a leader of 1.5 × rod length already counts as extremely long, so with a ${ftS(o.rodFt)} rod that is ${ftS(maxFt)}; therefore ${ftS(ft)}${maxFt < 12 ? ", the shortest version of the formula" : ""}.`)
        : T(`Länge ${ftS(ft)}: die kürzeste Variante der Formel (12 bis 14 ft), die für diese Tiefe reicht. Als extrem lang gilt ein Vorfach von 1,5 × Rutenlänge, bei ${ftS(o.rodFt)} Rute also ${ftS(maxFt)}${maxFt < ft ? "; die Formel ist schon in der kürzesten Variante länger" : ""}.`,
          `Length ${ftS(ft)}: the shortest version of the formula (12 to 14 ft) that reaches this depth. A leader of 1.5 × rod length counts as extremely long, so with a ${ftS(o.rodFt)} rod that is ${ftS(maxFt)}${maxFt < ft ? "; even the shortest version of the formula is longer than that" : ""}.`));
      if (o.wt < 5 || o.wt > 6) note("laenge", T(`Die Formel ist für Schnurklasse 5–6 angegeben, nicht für Klasse ${o.wt}.`, `The formula is given for line weight 5–6, not for ${o.wt} weight.`));
      note("tiefe", T("Der Indikator sitzt irgendwo auf dem langen Mittelteil und wird für die Tiefe verschoben. Mit Tippetring oder Wirbel und einem Gummistopper darüber findet man nach einem Fang dieselbe Tiefe schnell wieder; dann sind es drei Knoten.",
        "The indicator sits somewhere on the long midsection and is slid up or down to set the depth. With a tippet ring or swivel and a rubber stopper above it, you can quickly find the same depth again after catching a fish; that makes three knots."));
      note("aufbau", T("Die Formel wird besonders für schwebend angebotene Zuckmücken-, Egel- und Fischchenmuster empfohlen. Sie gibt nur 5X Fluorocarbon an", "The formula is especially recommended for suspended midge, leech and baitfish patterns. It only specifies 5X fluorocarbon")
        + (o.x !== 5 ? T(`; für #${o.hook} ergäbe die Regel ${o.x}X.`, `; for #${o.hook} the rule would give ${o.x}X.`) : "."));
      note("tiefe", T(`Abstand Indikator – untere Fliege: Startwert 1,5 × Wassertiefe, hier ${nf(D, 2)} m. In schneller Strömung mehr (bis 2 ×), in sehr langsamem Wasser weniger (etwa 1 × bis 1,25 ×). Solche Regeln sind nur ein Startpunkt.`,
        `Distance from indicator to bottom fly: start with 1.5 × water depth, here ${nf(D, 2)} m. More in fast current (up to 2 ×), less in very slow water (about 1 × to 1.25 ×). Such rules are only a starting point.`));
      note("tiefe", pos < .03 ? T(`Flacher geht es mit dieser Formel nicht: Indikator ganz unten auf den Mittelteil, direkt über den Knoten zum Tippet (${cm(tip)} cm über der Fliege).`, `This formula can’t go any shallower: put the indicator at the very bottom of the midsection, right above the knot to the tippet (${cm(tip)} cm above the fly).`)
        : pos > mid ? T(`So tief reicht es nicht: Mit dem Indikator ganz oben auf dem Mittelteil sind es ${nf(tip + mid, 2)} m. Dafür ein längeres Tippet ansetzen.`, `It doesn’t reach that deep: with the indicator at the very top of the midsection it is ${nf(tip + mid, 2)} m. Tie on a longer tippet for that.`)
        : T(`Dafür den Indikator ${cm(pos)} cm über den Knoten Mittelteil–Tippet schieben.`, `For that, slide the indicator ${cm(pos)} cm above the midsection–tippet knot.`));
      note("fliegen", n === 2 ? T("Zwei Fliegen: Den Knoten Mittelteil–Tippet als Chirurgenknoten binden und ein Ende als Seitenarm von 10–15 cm (4–6″) stehen lassen. So bleibt es bei zwei Knoten, und die Fliegen hängen gut 50 cm auseinander.",
          "Two flies: tie the midsection–tippet knot as a surgeon’s knot and leave one end as a dropper tag of 10–15 cm (4–6″). That keeps it at two knots, and the flies hang a good 50 cm apart.")
        : T("Für eine zweite Fliege den Knoten Mittelteil–Tippet als Chirurgenknoten binden und ein Ende als Seitenarm von 10–15 cm stehen lassen; das kostet keinen zusätzlichen Knoten.",
          "For a second fly, tie the midsection–tippet knot as a surgeon’s knot and leave one end as a dropper tag of 10–15 cm; this costs no extra knot."));
      note("knoten", KNOT(parts));
      note("fliegen", T("Blei, wenn die Fliegen nicht schwer genug sind: ein einzelnes kleines Schrot etwa 10–13 cm (4–5″) über der Endfliege, oder zwei verteilte Bleie, etwa 20 cm (8″) über der ersten Fliege.",
        "Weight, if the flies aren’t heavy enough: a single small split shot about 10–13 cm (4–5″) above the point fly, or two spaced-out shots about 20 cm (8″) above the first fly."));
      note("fischen", T("Biss: Der Indikator soll so schnell treiben wie Schaum und Blasen. Stockt er, taucht er ab oder zieht er seitlich weg, anschlagen; es kann auch der Grund sein.",
        "Strikes: the indicator should drift as fast as foam and bubbles. If it hesitates, dips under or moves sideways, set the hook; it may also be the bottom."));
      note("tiefe", T("Indikator so klein wie möglich wählen: gerade groß genug, dass er Fliegen und Blei trägt.", "Choose the indicator as small as possible: just big enough to carry the flies and weight."));
      return {parts, flies: n, knots: parts.length - 1, total: parts.reduce((s, p) => s + p.len, 0), ind: dist, tip: X[xT][1], tipLen: tip, notes,
        title: T("Indikator-Nymphe", "Indicator nymph"), line: T(`Fliegenschnur Klasse ${o.wt}`, `Fly line ${o.wt} wt`), rodFt: o.rodFt, wt: o.wt,
        src: [SRC.lcInd, SRC.gffDesign, SRC.orvisSurg, SRC.rosen, SRC.orvisDepth, SRC.tbShot, SRC.tbTwo, SRC.tbTags, SRC.orvisStrike, SRC.tbIndy]};
    }
    /* Euronymphe: Micro und Long Line. Belege: zwei Lehrvideos (SRC.ctfMicro, SRC.ctfLong), Texte bewusst ohne Namen und Zeitmarken. */
    const n = o.flies;
    if (o.euro === "long") {
      /* Long Line: Hi-Viz 0,31 mm → Maxima 0,25 mm (ca. 3 ft) → Sighter 0,23 mm → Tippetring 2 mm → Tippet */
      const xT = Math.min(7, Math.max(4, o.x)), dT = X[xT][1], FIRST = 66 * IN, GAP = 23 * IN, tipLen = FIRST + (n - 1) * GAP;
      parts.push({n: T("Hi-Viz 0,31 mm", "Hi-Viz 0.31 mm"), len: 1.5, unk: true, d: .31, lb: 10, c: "hv", mat: T("Hi-Viz-Monofil mit wenig Memory, z. B. Amnesia 10 lb (0,31 mm)", "Low-memory hi-viz monofilament, e.g. Amnesia 10 lb (0.31 mm)")});
      parts.push({n: T("Maxima 0,25 mm", "Maxima 0.25 mm"), len: 36 * IN, d: .25, nolb: true, c: "mid", mat: T("Maxima klar oder grün, 0,25 mm, etwa 3 ft (91 cm)", "Maxima clear or green, 0.25 mm, about 3 ft (91 cm)")});
      parts.push({n: T("Sighter 0,23 mm", "Sighter 0.23 mm"), len: .6, unk: true, d: .23, lb: 8, c: "sight", mat: T("Zweifarbiger Sighter 0,23 mm (0,009″, 8 lb), z. B. Cortland Tricolor", "Two-tone sighter 0.23 mm (0.009″, 8 lb), e.g. Cortland Tricolor")});
      parts.push({...ring, mat: T("Tippetring ca. 2 mm, je kleiner, desto besser; unterwegs geht auch eine Perfection-Schlaufe", "Tippet ring about 2 mm, the smaller the better; on the water a perfection loop also works")});
      for (let i = 1; i <= n; i++) parts.push({
        n: n === 1 ? T("Tippet bis Fliege", "Tippet to fly") : i === 1 ? T("Bis 1. Fliege", "To fly 1") : i === n ? T("Bis Endfliege", "To point fly") : T(`Bis ${i}. Fliege`, `To fly ${i}`),
        short: n === 1 ? "Tippet" : i === n ? T("Endfliege", "Point fly") : T(`${i}. Fliege`, `Fly ${i}`),
        len: i === 1 ? FIRST : GAP, d: dT, c: "tip", fly: i === n ? true : "drop",
        mat: i === 1 ? T(`${tMat(xT)}, 1,7 m (5½ ft)`, `${tMat(xT)}, 1.7 m (5½ ft)`) : T(`${tMat(xT)}, 56–61 cm (22–24″), Seitenarm am Tippetring`, `${tMat(xT)}, 56–61 cm (22–24″), dropper tag on the tippet ring`)});
      note("aufbau", T("Aufbau: Hi-Viz-Monofil mit wenig Memory, z. B. Amnesia 10 lb (0,31 mm), dann klares oder grünes Maxima 0,25 mm, etwa 3 ft, das ist ungefähr Brustmitte bis ausgestreckte Hand, dann ein zweifarbiger Sighter 0,23 mm (8 lb, 0,009″), alles mit dem Easy Blood Knot verbunden, dann ein Tippetring von etwa 2 mm.",
        "Setup: low-memory hi-viz monofilament, e.g. Amnesia 10 lb (0.31 mm), then clear or green Maxima 0.25 mm, about 3 ft, roughly from mid-chest to outstretched hand, then a two-tone sighter 0.23 mm (8 lb, 0.009″), all joined with the easy blood knot, then a tippet ring of about 2 mm."));
      note("aufbau", T("Die Längen von Hi-Viz-Basis und Sighter sind variabel; in der Grafik sind beide gestrichelt.", "The lengths of the hi-viz butt and the sighter are variable; both are dashed in the diagram."));
      note("aufbau", T("Vorfach-Material nach Durchmesser in Millimeter vergleichen; die Tragkraft sagt darüber am wenigsten aus.", "Compare leader material by diameter in millimeters; breaking strength tells you the least about it."));
      note("tippet", T("Unterwegs geht statt Ring eine Perfection-Schlaufe. Das Tippet nie stärker als der Sighter: an einen 8-lb-Sighter höchstens 4X, und das nur beim schweren Jiggen. Überstehende Knotenenden abschneiden, sie wirken im Wind wie ein Segel.",
        "On the water a perfection loop works instead of a ring. Never use tippet stronger than the sighter: on an 8 lb sighter at most 4X, and only for heavy jigging. Trim protruding knot ends; in the wind they act like a sail."));
      note("tippet", T(`Tippet: meist 5X–6X, je nach Gewässer auch 4X oder 7X; Fluorocarbon wegen der Abriebfestigkeit. Hier ${xT}X nach der Regel Hakengröße ÷ 3 (#${o.hook}), begrenzt auf 4X–7X.`,
        `Tippet: usually 5X–6X, depending on the water also 4X or 7X; fluorocarbon for its abrasion resistance. Here ${xT}X by the rule hook size ÷ 3 (#${o.hook}), limited to 4X–7X.`));
      note("fliegen", T("Vom Ring bis zur ersten Fliege 4–6 ft, meist 5½ ft (1,7 m), dann 22–24″ (56–61 cm) zwischen den Fliegen, durchgehend in derselben Stärke. Für große Fische die Seitenarme an Tippetringe binden; ein Chirurgenknoten reißt deutlich öfter.",
        "From the ring to the first fly 4–6 ft, usually 5½ ft (1.7 m), then 22–24″ (56–61 cm) between flies, all in the same size. For big fish tie the dropper tags to tippet rings; a surgeon’s knot breaks much more often."));
      note("fliegen", T("Zwei oder drei Fliegen: Mit drei verteilt sich das Gewicht, mehrere Wassertiefen werden abgefischt und der Sighter steht auf Distanz ruhiger. Oft haben alle drei ähnliche Perlen um 3 mm; fressen die Fische höher, kommt die schwerste nach unten und die leichteste nach oben.",
        "Two or three flies: with three, the weight is spread out, several depths are fished and the sighter holds steadier at distance. Often all three have similar beads of around 3 mm; if the fish are feeding higher, the heaviest goes at the bottom and the lightest at the top."));
      note("fischen", T("Einsatz: zwei bis drei Fliegen auf Distanz, oft drei Rutenlängen weit, mit dem belgischen Wurf (Ovalwurf) bis etwa 35 ft (gut 10 m). Dasselbe Vorfach taugt auch zum Jiggen, für die Trockenfliege und am Indikator.",
        "Use: two to three flies at distance, often three rod lengths away, with the Belgian cast (oval cast) out to about 35 ft (just over 10 m). The same leader also works for jigging, for the dry fly and with an indicator."));
      note("laenge", T("Rute: 10′8″ bis 11′2″, mit genug Kraft für 30–35 ft und schneller Erholung. Mit 5X darf der Anschlag kräftiger sein als mit 6X oder 7X.", "Rod: 10′8″ to 11′2″, with enough power for 30–35 ft and fast recovery. With 5X the hook set can be firmer than with 6X or 7X."));
      note("fliegen", T("Anzahl erlaubter Fliegen und Beschwerung vorher in der Gewässerordnung prüfen.", "Check the local fishing regulations beforehand for how many flies and how much weight are allowed."));
      return {parts, flies: n, total: tipLen, tip: dT, tipLen, notes, title: T("Euronymphe Long Line", "Euro nymph Long Line"), line: T("Schnur", "Line"),
        t1: [nf(tipLen, 1) + " m", T("Ring bis Endfliege", "Ring to point fly")], t3: [nf(FIRST, 1) + " m", n === 1 ? T("Ring bis Fliege", "Ring to fly") : T("Ring bis 1. Fliege", "Ring to fly 1")], src: [SRC.ctfLong]};
    }
    /* Micro: ein Stück Hi-Viz 0,14 mm (zugleich Sighter) → Blutknoten → 6X–8X Tippet → eine Fliege */
    const xT = Math.min(8, Math.max(6, o.x)), dT = X[xT][1], TIP = .9, ROD = 3.2, COMP = 2 * ROD, LEAD = COMP - TIP - (n === 2 ? .5 : 0); /* Wettkampflänge: samt Tippet doppelte Rutenlänge, gerechnet mit 10′6″ */
    parts.push({n: T("Hi-Viz 0,14 mm, ein Stück", "Hi-Viz 0.14 mm, one piece"), short: T("Hi-Viz 0,14 mm", "Hi-Viz 0.14 mm"), len: LEAD, min: true, d: .14, xTxt: T("ca. 5½X", "approx. 5½X"), nolb: true, c: "sight", mat: T(`Hi-Viz-Monofil 0,14 mm (etwa 5½X), z. B. Pezon & Michel; gleich dick, zugleich Sighter. Wettkampflänge ${nf(LEAD, 1)} m oder länger`, `Hi-viz monofilament 0.14 mm (about 5½X), e.g. Pezon & Michel; level diameter, doubles as the sighter. Competition length ${nf(LEAD, 1)} m (${Math.round(LEAD / .3048)} ft) or longer`)});
    if (n === 1) parts.push({n: T("Tippet bis Fliege", "Tippet to fly"), short: "Tippet", len: TIP, d: dT, c: "tip", fly: true, mat: T(`${tMat(xT)}, mit dem Easy Blood Knot angeknotet, etwa 90 cm (knapp 3 ft)`, `${tMat(xT)}, attached with the easy blood knot, about 90 cm (just under 3 ft)`)});
    else parts.push({n: T("Bis Seitenarm", "To dropper tag"), short: T("1. Fliege", "Fly 1"), len: TIP, unk: true, d: dT, c: "tip", fly: "drop", mat: T(`${tMat(xT)}, mit dem Easy Blood Knot angeknotet, Länge variabel`, `${tMat(xT)}, attached with the easy blood knot, length variable`)},
      {n: T("Bis Endfliege", "To point fly"), short: T("Endfliege", "Point fly"), len: .5, d: dT, c: "tip", fly: true, mat: T(`${tMat(xT)}, 50 cm (20″); Seitenarm 10–15 cm aus dem Chirurgenknoten`, `${tMat(xT)}, 50 cm (20″); 10–15 cm dropper tag from the surgeon’s knot`)});
    note("aufbau", T("Aufbau: ein gleich dickes Stück Hi-Viz-Monofil um 0,14 mm (etwa 5½X), ohne Verjüngung. Es ist zugleich der Sighter; bei Bedarf mit einem Stift oder Wachsstift markieren. Mit dem Easy Blood Knot ans Tippet, eine Fliege etwa 2½–3 ft (gut 90 cm) darunter, je nach Wasser auch deutlich kürzer.",
      "Setup: a level piece of hi-viz monofilament of about 0.14 mm (about 5½X), with no taper. It doubles as the sighter; mark it with a pen or wax stick if needed. Easy blood knot to the tippet, one fly about 2½–3 ft (a good 90 cm) below, or much shorter depending on the water."));
    note("laenge", T("Länge: Nimm mindestens die Wettkampflänge. Im Wettkampf darf das Vorfach samt Tippet höchstens doppelt so lang sein wie die Rute, bei 10′6″ also 6,4 m (21 ft). Außerhalb des Wettkampfs geht es auch länger. Es hängt an einer kleinen Schlaufe in der Schnur. Man kann das dünne Stück auch an den Tippetring eines dickeren Vorfachs knoten und reichlich davon nehmen: Verheddert sich etwas, wird einfach zurückgeschnitten, statt das ganze Vorfach zu tauschen.",
      "Length: use at least competition length. In competition the leader including tippet may be at most twice the length of the rod, so 6.4 m (21 ft) with a 10′6″ rod. Outside competition you can go longer. It hangs on a small loop in the line. You can also tie the thin piece to the tippet ring of a thicker leader and use plenty of it: if something tangles, just cut it back instead of replacing the whole leader."));
    note("fischen", T("Nachteil: Im Drill hat man die dünne Schnur in der Hand; sie kann einschneiden und ist schwer zu greifen.", "Drawback: while playing a fish you have the thin line in your hand; it can cut in and is hard to grip."));
    note("aufbau", T("Leichter zu handhaben, gut für den Einstieg: Hi-Viz 0,20 mm (0,008″), dann etwa 46 cm (18″) zweifarbiger Sighter 0,18 mm (0,007″), z. B. Cortland Tricolor mit Schwarz in der Mitte, dann 6X oder 7X.",
      "Easier to handle, good for getting started: hi-viz 0.20 mm (0.008″), then about 46 cm (18″) of two-tone sighter 0.18 mm (0.007″), e.g. Cortland Tricolor with black in the middle, then 6X or 7X."));
    note("tippet", T(`Tippet: 6X bis 8X, hier ${xT}X nach der Regel Hakengröße ÷ 3 (#${o.hook}), begrenzt auf diesen Bereich. Mit so dünnem Tippet sanfter anschlagen als beim Long Line, sonst reißen die Fliegen ab. Dazu dünndrahtige Haken, teils Trockenfliegenhaken; biegen sie auf, ist das Tippet zu dick für den Draht.`,
      `Tippet: 6X to 8X, here ${xT}X by the rule hook size ÷ 3 (#${o.hook}), limited to this range. With tippet this thin, set the hook more gently than with Long Line, or the flies will break off. Use fine-wire hooks, some of them dry fly hooks; if they bend open, the tippet is too thick for the wire.`));
    note("fliegen", T("Fliegen etwa #14–22, Perlen meist 3 mm und leichter.", "Flies about #14–22, beads mostly 3 mm or lighter."));
    note("fliegen", T("Eine oder zwei Fliegen: Bei gleichmäßiger Strömung gehen zwei und man kann weiter weg präsentieren, bei verwirbelter Strömung besser eine Fliege auf engem Kontakt. Bei starkem Wind steht der Sighter mit längerem Tippet und zwei Fliegen ruhiger.",
      "One or two flies: in even current two work and you can present farther away; in turbulent current one fly in close contact is better. In strong wind the sighter holds steadier with a longer tippet and two flies.")
      + (n === 2 ? T(" Mit zwei Fliegen ist das Tippet bis zur oberen Fliege variabel; die beiden Fliegen hängen 50 cm (20″) auseinander, wie es im Wettkampf Regel ist. Die obere Fliege kommt an einen Seitenarm von 10–15 cm (4–6″), gebunden als Chirurgenknoten.",
        " With two flies the tippet to the upper fly is variable; the two flies hang 50 cm (20″) apart, as is the rule in competition. The upper fly goes on a 10–15 cm (4–6″) dropper tag, tied as a surgeon’s knot.") : ""));
    note("laenge", T("Rute: meist Klasse 2 bis 3, mit schneller Erholung und genug Nachgiebigkeit, damit das dünne Tippet beim Anschlag hält.", "Rod: usually 2 to 3 weight, with fast recovery and enough give that the thin tippet holds on the hook set."));
    note("aufbau", T("4X-Material gilt als Allround-Micro, echtes Micro ist 5½X bis 6X. An 4X lässt sich noch 5X-Tippet fischen.", "4X material counts as all-round micro; true micro is 5½X to 6X. On 4X you can still fish 5X tippet."));
    note("fliegen", T("Anzahl erlaubter Fliegen und Beschwerung vorher in der Gewässerordnung prüfen.", "Check the local fishing regulations beforehand for how many flies and how much weight are allowed."));
    return {parts, flies: n, total: LEAD + TIP, tip: dT, tipLen: TIP, notes, title: T("Euronymphe Micro", "Euro nymph Micro"), line: T("Schnur, Micro-Schlaufe", "Line, micro loop"),
      t1: n === 1 ? [T("ab ", "from ") + nf(LEAD + TIP, 1) + " m", T("Vorfach bis Fliege", "Leader to fly")] : [T("ab ", "from ") + nf(LEAD, 1) + " m", T("Hi-Viz-Stück", "Hi-viz piece")],
      t3: n === 1 ? [cm(TIP) + " cm", T("Tippet bis Fliege", "Tippet to fly")] : ["50 cm", T("Abstand der Fliegen", "Fly spacing")], src: n === 1 ? [SRC.ctfMicro, SRC.fips] : [SRC.ctfMicro, SRC.fips, SRC.olsenMicro, SRC.tbTags]};
  }

  /* Breiten nach Länge verteilen, aber jedes Teil mindestens so breit wie seine Beschriftung. */
  function fitW(lens, need, W) {
    const sum = need.reduce((a, b) => a + b, 0);
    if (sum >= W) return need.map(n => n / sum * W);
    const fixed = new Set();
    for (;;) {
      if (fixed.size === lens.length) return need.map(n => n / sum * W);
      const restLen = lens.reduce((s, l, i) => fixed.has(i) ? s : s + l, 0), restW = W - [...fixed].reduce((s, i) => s + need[i], 0);
      const ws = lens.map((l, i) => fixed.has(i) ? need[i] : l / restLen * restW);
      const bad = ws.findIndex((w, i) => !fixed.has(i) && w < need[i]);
      if (bad < 0) return ws;
      fixed.add(bad);
    }
  }

  function svg(sp) {
    /* Zeichenfläche so breit wie der Platz, damit die Schrift gleich groß bleibt; rechts Platz für die Endfliege. */
    const box = ($("#leaderSvg").clientWidth || 640) - 14, VW = Math.round(Math.max(600, Math.min(1200, box))), pad = 14, END = 48, WF = VW - 2 * pad - END;
    const label = p => { const t = p.short || (p.n.length > 19 ? p.n.split(/[ ,]/)[0] : p.n); return /^Tippet/.test(t) ? nameMm(p, t) : t; }, thick = p => / mm/.test(label(p)) ? inch(p.d) : dTxt(p.d);
    const drawn = sp.parts.filter(p => p.len > 0), total = drawn.reduce((s, p) => s + p.len, 0);
    /* Mit Rute: Vorfach und Rute im selben Maßstab, damit man sieht, wie lang das Vorfach im Vergleich ist. */
    const rodM = sp.rodFt ? sp.rodFt * .3048 : 0, span = Math.max(total, rodM), W = WF * total / span;
    const need = drawn.map(p => Math.max(label(p).length * 7.4, Math.max(lenS(p).length, thick(p).length, xlbP(p).length) * 7) + (p.fly === "drop" ? 30 : 18));
    const ws = fitW(drawn.map(p => p.len), need, W);
    let x = pad, i = 0, indX = null, h = "";
    sp.parts.forEach(p => {
      if (p.kind === "ring") { h += `<circle cx="${x}" cy="64" r="5" fill="#fff" stroke="#6B7570" stroke-width="2.5"/><text x="${x}" y="84" text-anchor="middle" class="lt2">Ring</text>`; return; }
      if (!(p.len > 0)) return;
      const w = ws[i++], y = 64;
      h += `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${COL[p.c]}" stroke-width="${Math.max(2, p.d * 12)}" stroke-linecap="round"${p.unk ? ' stroke-dasharray="10 8"' : ""}/>`;
      h += `<text x="${x + w / 2}" y="40" text-anchor="middle" class="lt">${esc(label(p))}</text><text x="${x + w / 2}" y="26" text-anchor="middle" class="lt2">${lenS(p)}</text><text x="${x + w / 2}" y="100" text-anchor="middle" class="lt2">${thick(p)}</text><text x="${x + w / 2}" y="114" text-anchor="middle" class="lt3">${xlbP(p)}</text>`;
      if (p.indOn) { indX = x + w * Math.min(.96, Math.max(.04, p.indAt ?? .4)); h += `<circle cx="${indX}" cy="64" r="9" fill="${COL.ind}" stroke="#fff" stroke-width="2"/><text x="${indX}" y="12" text-anchor="middle" class="lt" style="fill:${COL.ind}">${T("Indikator", "Indicator")}</text>`; }
      if (p.fly === "drop") { const dx = x + w - 4; h += `<path d="M${dx} 64v28" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${dx - 4} 92v8c0 6 8 6 8 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`; }
      if (p.drops && p.drops > 1) { const dx = x + w * .5; h += `<path d="M${dx} 64v28" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${dx - 4} 92v8c0 6 8 6 8 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`; }
      x += w;
    });
    h += `<path d="M${x + 4} 54v26c0 9 6 12 11 12 6 0 9-4 9-10v-4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><text x="${x + 14}" y="132" text-anchor="middle" class="lt2">${T("Fliege", "Fly")}</text>`;
    let Y = 140;
    if (indX != null && sp.ind) {
      const fx = x + 15, a = Math.min(indX, fx), b = Math.max(indX, fx);
      h += `<path d="M${indX} ${Y}v14M${fx} ${Y}v14M${a} ${Y + 7}H${b}" stroke="${COL.ind}" stroke-width="1.5" fill="none"/><text x="${(a + b) / 2}" y="${Y + 26}" text-anchor="middle" class="lt" style="fill:${COL.ind}">${T(`${nf(sp.ind, 2)} m Indikator bis ${sp.flies === 2 ? "Endfliege" : "Fliege"}`, `${nf(sp.ind, 2)} m indicator to ${sp.flies === 2 ? "point fly" : "fly"}`)}</text>`;
      Y += 36;
    }
    if (rodM) {
      const rw = rodM / span * WF;
      h += `<line x1="${pad}" y1="${Y + 8}" x2="${pad + rw}" y2="${Y + 8}" stroke="#8A948E" stroke-width="5" stroke-linecap="round"/><text x="${pad}" y="${Y + 28}" class="lt2">${T(`Rute ${ftS(sp.rodFt)} (${nf(rodM, 2)} m) · Schnurklasse ${sp.wt} · Vorfach ${nf(total, 2)} m`, `Rod ${ftS(sp.rodFt)} (${nf(rodM, 2)} m) · Line weight ${sp.wt} · Leader ${nf(total, 2)} m`)}</text>`;
      Y += 36;
    }
    return `<svg viewBox="0 0 ${VW} ${Y}" role="img" aria-label="${T("Vorfachaufbau", "Leader setup")} ${esc(sp.title)}" class="leader">${h}</svg>`;
  }

  /* Hochkant fürs Handy: Schnur oben, Fliege unten, Beschriftung groß daneben. */
  function svgV(sp) {
    const L = 30, TOP = 4, drawn = sp.parts.filter(p => p.len > 0), total = drawn.reduce((s, p) => s + p.len, 0);
    const hook = (x, y) => `<path d="M${x} ${y}l-14 10" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${x - 14} ${y + 10}v8c0 7-9 7-9 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    let y = 30, h = `<text x="${L + 22}" y="${TOP + 14}" class="lv2">↑ ${esc(sp.line || T("Fliegenschnur", "Fly line"))}</text><line x1="${L}" y1="${TOP}" x2="${L}" y2="${y}" stroke="#C9CFC6" stroke-width="5" stroke-linecap="round"/>`;
    sp.parts.forEach(p => {
      if (p.kind === "ring") { h += `<circle cx="${L}" cy="${y + 10}" r="6" fill="#fff" stroke="#6B7570" stroke-width="2.5"/><text x="${L + 22}" y="${y + 15}" class="lv2">${T("Tippetring", "Tippet ring")}${p.sz ? " " + p.sz : ""}</text>`; y += 22; return; }
      const sh = Math.max((p.indOn ? 130 : 60) + (p.drops || 0) * 30, p.len / total * 170), fr = Math.min(1, Math.max(0, p.indAt ?? 0)), m = p.indOn ? (fr <= .5 ? y + sh - 40 : y + 30) : y + sh / 2;
      h += `<line x1="${L}" y1="${y}" x2="${L}" y2="${y + sh}" stroke="${COL[p.c]}" stroke-width="${Math.max(2.5, p.d * 14)}" stroke-linecap="round"${p.unk ? ' stroke-dasharray="10 8"' : ""}/>`;
      h += `<text x="${L + 22}" y="${m - 10}" class="lv">${esc(nameMm(p, p.n))}</text><text x="${L + 22}" y="${m + 8}" class="lv2">${lenS(p)} · ${inch(p.d)}</text><text x="${L + 22}" y="${m + 26}" class="lv3">${xlbP(p)}</text>`;
      if (p.indOn) { const cy = y + 14 + (sh - 28) * fr; h += `<circle cx="${L}" cy="${cy}" r="10" fill="${COL.ind}" stroke="#fff" stroke-width="2"/><text x="${L + 22}" y="${cy + 5}" class="lv" style="fill:${COL.ind}">${p.indTxt || T("● Indikator", "● Indicator")}${sp.ind ? T(` · ${nf(sp.ind, 2)} m bis ${sp.flies === 2 ? "Endfliege" : "Fliege"}`, ` · ${nf(sp.ind, 2)} m to ${sp.flies === 2 ? "point fly" : "fly"}`) : ""}</text>`; }
      if (p.drops && p.drops > 1) h += hook(L, y + sh * .3);
      if (p.fly === "drop") h += hook(L, y + sh - 12);
      y += sh;
    });
    h += `<path d="M${L} ${y}v18c0 11 7 15 13 15 8 0 11-6 11-12v-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><text x="${L + 34}" y="${y + 26}" class="lv">${T("Fliege", "Fly")}</text>`;
    let Y = y + 42;
    if (sp.rodFt) {
      /* Vorfach und Rute als Balken im selben Maßstab */
      const rodM = sp.rodFt * .3048, k = 292 / Math.max(total, rodM);
      h += `<text x="10" y="${Y + 14}" class="lv2">${T("Vorfach", "Leader")} ${nf(total, 2)} m</text><line x1="12" y1="${Y + 26}" x2="${12 + total * k}" y2="${Y + 26}" stroke="${COL.mid}" stroke-width="5" stroke-linecap="round"/>`;
      h += `<text x="10" y="${Y + 52}" class="lv2">${T(`Rute ${ftS(sp.rodFt)} (${nf(rodM, 2)} m) · Klasse ${sp.wt}`, `Rod ${ftS(sp.rodFt)} (${nf(rodM, 2)} m) · ${sp.wt} weight`)}</text><line x1="12" y1="${Y + 64}" x2="${12 + rodM * k}" y2="${Y + 64}" stroke="#8A948E" stroke-width="5" stroke-linecap="round"/>`;
      Y += 78;
    }
    return `<svg viewBox="0 0 320 ${Y}" role="img" aria-label="${T("Vorfachaufbau", "Leader setup")} ${esc(sp.title)}" class="leader v">${h}</svg>`;
  }

  /* ---------- Vorfach in 3D (leader3d.js) ----------
     Ohne WebGL 2 oder ohne Netz bleibt die flache Zeichnung (svg, svgV) */
  const V3D = (function () {
    const host = $("#leaderSvg"), KV = (document.querySelector('script[src*="features.js"]')?.src.match(/v=(\d+)/) || [])[1] || "0"; let view = null, flat = false, job = null, sp = null, args = null, armed = false, ok = false;
    const load = () => job || (job = loadThree(KV).then(() => typeof FlyModel === "undefined" ? loadScript("fly-model.js?v=" + KV) : 0).then(() => window.FlyRender ? 0 : loadScript("fly-render.js?v=" + KV)).then(() => { if (!FlyRender.supported()) throw noWebGL(); return window.KNOT3D ? 0 : loadScript("knot3d.js?v=" + KV); }).then(() => window.LEADER_KNOTS ? 0 : loadScript("leader-knots.js?v=" + KV)).then(() => window.LEADER3D ? 0 : loadScript("leader3d.js?v=" + KV)).catch(e => { job = null; throw e; }));
    const KNAME = {blood: ["dropper", T("Easy Blood Knot", "Easy blood knot")], surgeon: ["surgeon", T("Chirurgenknoten", "Surgeon’s knot")]};
    const pat = (id, short) => { const b = FB.FLIES.find(f => f.id === id); return short ? {id: b.id + "_s", slots: b.slots} : b; };
    /* Teile und Verbindungen der Reihe nach */
    function items(s, type, vert) {
      const out = [], P = s.parts; let ring = false;
      P.forEach((p, i) => {
        if (p.kind === "ring") { out.push({t: "ring", p}); return; }
        const c = p.c === "sight" && s.parts.some(q => q.c === "hv") ? {c: "sight", two: true} : {c: p.c};
        out.push({t: "sec", ...c, p, r: p.d * 13, len: p.len, min: vert ? (p.indOn ? 128 : i === P.length - 1 ? (type === "dry" ? 142 : 104) : 58) : p.indOn ? 150 : 58, wave: type === "euro" ? 2 : p.c === "tip" ? 9 : 6, ind: p.indOn ? Math.min(.94, Math.max(.06, p.indAt ?? .4)) : null});
        const q = P[i + 1]; if (!q || q.kind === "ring") return; ring = ring || P.slice(0, i).some(x => x.kind === "ring");
        out.push(ring ? {t: "ring", tag: p.fly === "drop"} : {t: "knot", k: p.fly === "drop" || (type !== "euro" && p.d - q.d > .0021 * 25.4) ? "surgeon" : "blood", tag: p.fly === "drop"});
      });
      return out;
    }
    const label = p => { const t = p.short || (p.n.length > 19 ? p.n.split(/[ ,]/)[0] : p.n); return /^Tippet/.test(t) ? "Tippet" : t.replace(/ [\d.,]+ mm$/, ""); };
    const secHtml = (p, st, cls) => `<div class="ld-lb${cls}" style="${st}"><b><i style="background:var(--ld-${p.c})"></i>${esc(/^[\d.,]+ mm$/.test(label(p)) ? T("Zwischenstück", "Middle section") : label(p))}</b><span>${lenS(p)} · ${dTxt(p.d)}</span><small>${xlbP(p)}</small></div>`;
    function labels(list) {
      const W = host.clientWidth, vert = sp.v; let h = "";
      list.forEach(l => {
        if (l.it) { const p = l.it.p, ind = l.it.ind; let y = (l.s0 + l.s1) / 2; if (vert && l.it === sp.items[sp.items.length - 1]) y = l.s0 + 32; if (vert && ind != null) y = ind <= .5 ? l.s1 - 34 : l.s0 + 30; h += vert ? secHtml(p, `left:${sp.x0 + 26}px;top:${y.toFixed(0)}px`, " v") : secHtml(p, `left:${((l.s0 + l.s1) / 2).toFixed(0)}px;top:14px`, ""); }
        else if (l.knot) { const k = l.knot, n = k.t === "ring" ? T("Tippetring", "Tippet ring") : KNAME[k.k][1]; const st = vert ? `left:${sp.x0 + 26}px;top:${l.y.toFixed(0)}px` : `left:${(l.x - (k.tag ? 58 : 0)).toFixed(0)}px;top:${sp.y0 + 40}px`; h += k.t === "ring" ? `<span class="ld-kn${vert ? " v" : ""}" style="${st}">${n}</span>` : `<button type="button" class="ld-kn${vert ? " v" : ""}" data-knot="${KNAME[k.k][0]}" style="${st}">${n}</button>`; }
        else if (l.ind) { const t = `<b>${T("Indikator", "Indicator")}</b>${sp.s.ind ? T(`${nf(sp.s.ind, 2)} m bis ${sp.s.flies === 2 ? "Endfliege" : "Fliege"}`, `${nf(sp.s.ind, 2)} m to ${sp.s.flies === 2 ? "point fly" : "fly"}`) : ""}`; h += `<span class="ld-ind${vert ? " v" : ""}" style="${vert ? `left:${sp.x0 + 26}px;top:${l.y.toFixed(0)}px` : `left:${Math.min(W - 80, Math.max(80, l.x)).toFixed(0)}px;top:${sp.y0 + 34}px`}">${t}</span>`; }
      });
      host.querySelector(".ld-lbs").innerHTML = h;
    }
    function bars(s) {
      if (!s.rodFt) return ""; const total = s.parts.reduce((a, p) => a + p.len, 0), rodM = s.rodFt * .3048, m = Math.max(total, rodM), row = (t, v, c) => `<div class="ld-bar"><span>${t}</span><i class="${c}" style="width:${(v / m * 100).toFixed(1)}%"></i></div>`;
      return `<div class="ld-cmp">${row(T(`Vorfach ${nf(total, 2)} m`, `Leader ${nf(total, 2)} m`), total, "")}${row(T(`Rute ${ftS(s.rodFt)} · ${nf(rodM, 2)} m`, `Rod ${ftS(s.rodFt)} · ${nf(rodM, 2)} m`), rodM, "rod")}</div>`;
    }
    function scene(s, type, hook, W, vert) {
      const it = items(s, type, vert), nk = it.filter(q => q.t !== "sec").length, size = .62 + (26 - hook) / 22 * .34, nymph = type !== "dry", v = {s, v: vert, vert, items: it, indR: vert ? 13 : 14, size, tagSize: size * .72, fly: type === "dry" ? pat("adams") : type === "ind" ? pat("ptn") : pat("perdigon"), tagFly: type === "ind" ? pat("ptn", 1) : pat("frenchie")};
      if (vert) { v.x0 = Math.round(Math.max(it.some(q => q.tag) ? 100 : 62, W * .24)); v.top = 66; v.kw = 64; v.end = Math.max(60, 92 * size); v.H = v.top + nk * v.kw + v.end + it.filter(q => q.t === "sec").reduce((a, q) => a + q.min, 0) + 40; v.eye = (F, w, h) => ({p: [Math.min(w - 151 * size - 4, v.x0 + 62), -(h - v.end), 0], d: [1, 0, 0], r: Math.max(1.5, it[it.length - 1].r)}); }
      else { v.y0 = type === "dry" ? 132 : 122; v.top = 78; v.kw = 88; v.end = 151 * size + 34; v.H = it.some(q => q.tag) ? 292 : type === "ind" ? 226 : 216; v.eye = (F, w) => ({p: [w - 151 * size - 4, -v.y0 - 4, 0], d: [1, 0, 0], r: Math.max(1.5, it[it.length - 1].r)}); }
      return v;
    }
    function show(s, type, hook) {
      args = [s, type, hook]; const W = host.clientWidth, vert = W < 560, flatDraw = () => { host.innerHTML = innerWidth < 700 ? svgV(s) : svg(s); };
      if (flat) { flatDraw(); return; }
      /* Reiter noch zu: Der Beobachter unten rechnet beim ersten Anzeigen noch einmal. Musterdaten kommen erst mit builder-data.js */
      if (!W) return; if (typeof FB === "undefined") { LAZY.need("tip").then(calc); return; }
      sp = scene(s, type, hook, W, vert);
      if (!host.querySelector(".ld3")) host.innerHTML = `<div class="ld3 load"><div class="ld-lbs"></div></div><div class="ld-more"></div>`;
      const box = host.querySelector(".ld3"); box.style.height = sp.H + "px"; host.querySelector(".ld-more").innerHTML = bars(s);
      const fail = () => { flat = true; view = null; host.innerHTML = innerWidth < 700 ? svgV(args[0]) : svg(args[0]); };
      /* Bis die Skripte da sind, steht die flache Zeichnung oder der Ladekreis; danach mit den zuletzt gewählten Werten in 3D */
      if (!ok) { if (!armed) { armed = true; lazy3D(host, () => load().then(() => { ok = true; flat = false; show(...args); }), fail); } return; }
      if (!view) view = LEADER3D.view(box, {labels, onready: () => box.classList.remove("load"), onfail: fail});
      view.set(sp, `${T("Vorfachaufbau", "Leader setup")} ${sp.s.title}`);
    }
    return {show};
  })();

  /* Umriss des Trockenfliegenhakens aus dem Baukasten (FlyModel.hookLine), Öhr oben */
  const HOOKP = "M10 1.5a4.2 4.2 0 1 0 .01 0M10 10V98.7L10.1 113.2L11.1 119.2L13.4 124.9L16.8 130.1L21.2 134.5L26.5 138L32.4 140.6L38.7 141.9L44.3 142.2L49.5 141.2L54.2 138.9L58 135.6L61.1 130.3L62 124.4L60.6 113.6L59.1 102.1L57.9 92.5";
  function calc() {
    const h = +$("#tcHook").value, mat = $("#tcMat").value, type = $("#leaderType").value, x = xFor(h), row = X[x];
    const depth = +$("#tcDepth").value, flies = +$("#tcFlies").value || 1, euro = $("#euroKind").value, lenMode = $("#lenMode").value, rodFt = +$("#rodLen").value, wt = +$("#rodWt").value;
    let dry = $("#dryKind").value;
    $("#rodLenV").textContent = `${ftS(rodFt)} · ${nf(rodFt * .3048, 2)} m`;
    $("#fldRod").classList.toggle("hidden", type === "euro"); $("#fldWt").classList.toggle("hidden", type === "euro");
    /* Minimal ist für Klasse 1–5 angegeben, Allround für 4–7 */
    $$(".seg[data-input=\"dryKind\"] button").forEach(b => { b.disabled = b.dataset.v === "min" ? wt > 5 : wt < 4; });
    if (dry === "min" && wt > 5) { dry = "all"; setSeg("dryKind", "all"); } else if (dry === "all" && wt < 4) { dry = "min"; setSeg("dryKind", "min"); }
    $("#hookVal").textContent = "#" + h;  $("#tcDepthV").textContent = nf(depth) + " m";
    $("#fldLen").classList.toggle("hidden", type !== "dry"); $("#fldDry").classList.toggle("hidden", type !== "dry"); $("#fldDepth").classList.toggle("hidden", type !== "ind"); $("#fldFlies").classList.toggle("hidden", type === "dry"); $("#fldEuro").classList.toggle("hidden", type !== "euro");
    const maxF = type === "ind" || (type === "euro" && euro === "micro") ? 2 : 3;
    $$(".seg[data-input=\"tcFlies\"] button").forEach(b => { b.disabled = +b.dataset.v > maxF; });
    let nflies = flies; if (nflies > maxF) { nflies = maxF; setSeg("tcFlies", String(maxF)); }
    const sp = spec(type, {row, depth, flies: nflies, mat, euro, dry, lenMode, rodFt, wt, x, hook: h});
    const third = sp.t3 || (type === "dry" ? [cm(sp.tipLen) + " cm", T("Tippet-Länge", "Tippet length")] : [nf(sp.ind, 2) + " m", sp.flies === 2 ? T("Indikator bis Endfliege", "Indicator to point fly") : T("Indikator bis Fliege", "Indicator to fly")]), tipD = sp.tip || row[1];
    $("#tcTiles").innerHTML = `<div><b>${xOf(tipD)} · ${nf(tipD, 2)} mm</b><span>Tippet</span></div><div><b>${esc(third[0])}</b><span>${esc(third[1])}</span></div>`;
    V3D.show(sp, type, h);
    const matches = ALL.filter(g => h >= Math.min(...g.hook) && h <= Math.max(...g.hook));
    /* Hinweise nach Thema; der Kasten bleibt beim Neuberechnen offen, wenn er offen war. */
    const TOPICS = [["aufbau", T("Aufbau", "Setup")], ["laenge", T("Länge und Rute", "Length and rod")], ["tippet", "Tippet"], ["knoten", T("Knoten", "Knots")], ["tiefe", T("Tiefe und Indikator", "Depth and indicator")], ["fliegen", T("Fliegen und Blei", "Flies and weight")], ["fischen", T("Beim Fischen", "While fishing")]];
    const notesOpen = $("#tcOut details.lnotes")?.open;
    const notesHtml = TOPICS.map(([k, t]) => { const ns = sp.notes.filter(n => n[0] === k); return ns.length ? `<h5>${t}</h5><ul class="mistakes">${ns.map(n => `<li>${esc(n[1])}</li>`).join("")}</ul>${k === "knoten" ? `<p class="knot-go"><button type="button" class="linkbtn" data-go="knot">${T("Knoten-Anleitungen →", "Knot instructions →")}</button></p>` : ""}` : ""; }).join("");
    $("#tcOut").innerHTML = `<h4>${T("Teile und Material", "Sections and materials")}</h4>${cmpTbl([T("Teil", "Section"), T("Länge", "Length"), T("Durchmesser · X · lb", "Diameter · X · lb"), "Material"], sp.parts.map(p => p.kind === "ring" ? [T("Tippetring", "Tippet ring"), "–", p.sz ? p.sz + T(" Ring", " ring") : "Ring", esc(p.mat)] : [esc(p.n), p.unk ? T("variabel", "variable") : p.min ? lenS(p) : p.len >= 1 ? nf(p.len, 2) + " m" : cm(p.len) + " cm", `${dTxt(p.d)} <small class="xlb">${xlbP(p)}</small>`, esc(p.mat)]), x => x)}
      <details class="gl lnotes"${notesOpen ? " open" : ""}><summary>${T("Hinweise zu", "Notes on")} ${esc(sp.title)}<span class="chip">${sp.notes.length}</span></summary><div class="lnotes-in">${notesHtml}</div></details>${sp.src ? srcOut("tip", sp.src) : ""}
      <p class="hint">${T("Richtwerte, die je nach Rute, Gewässer und Hersteller abweichen.", "Guide values that vary with rod, water and manufacturer.")} ${mat === "fc" ? T("Fluorocarbon sinkt und ist fast unsichtbar: ideal für Nymphen.", "Fluorocarbon sinks and is almost invisible: ideal for nymphs.") : T("Nylon schwimmt: gut für Trockenfliegen.", "Nylon floats: good for dry flies.")} ${T("Faustregel: Hakengröße ÷ 3 = X-Stärke.", "Rule of thumb: hook size ÷ 3 = X size.")}</p>
      <h4>${T(`Passt zu ${matches.length} Gruppen in #${h}`, `Matches ${matches.length} groups in #${h}`)}</h4><div class="pillrow">${matches.slice(0, 14).map(g => `<button type="button" class="pill" data-open="${g.id}">${esc(g.de)}</button>`).join("")}${matches.length > 14 ? `<span class="hint">+ ${matches.length - 14} ${T("weitere", "more")}</span>` : ""}</div>`;
    $("#hookVis").innerHTML = Object.keys(HOOKS).map(Number).sort((a, b) => b - a).map(s => `<span class="hk${s === h ? " cur" : ""}" data-h="${s}"><svg height="${Math.round(15 + (26 - s) * 1.45)}" viewBox="3 -2 64 148" fill="none" stroke="currentColor" stroke-width="${(1.5 + (26 - s) * .05).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="${HOOKP}"/></svg>${s}</span>`).join("");
  }
  $("#tipCalc").addEventListener("input", calc);
  /* Neu zeichnen, wenn sich die Breite ändert, auch beim ersten Anzeigen des Reiters. */
  let lastW = 0, lastNarrow = innerWidth < 700, roT;
  new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(() => { const w = $("#leaderSvg").clientWidth, n = innerWidth < 700; if (w && (Math.abs(w - lastW) > 24 || n !== lastNarrow)) { lastW = w; lastNarrow = n; calc(); } }, 120); }).observe($("#leaderSvg"));
  $("#tab-tip").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); const k = e.target.closest(".hk"); if (k) { $("#tcHook").value = k.dataset.h; calc(); } });
  calc();
  const tcOn = id => { const b = document.querySelector(`.seg[data-input="${id}"] .on`); return b ? b.textContent : ""; };
  sideMenu({name: T("Einstellungen", "Settings"), panel: $("#tipCalc"), tags: () => [$("#hookVal").textContent, tcOn("leaderType"), $("#fldRod").classList.contains("hidden") ? "" : $("#rodLenV").textContent, $("#fldWt").classList.contains("hidden") ? "" : T("Klasse ", "Weight ") + tcOn("rodWt"), tcOn("tcMat")]});
})();

/* ---------- Bedingungen auf der Seite „Fliegenwahl“: Aktivität, Wasserfarbe, Wetter, Insekten nach Temperatur ---------- */
(function cond() {
  const TI = $("#fTemp");
  function act(t) {
    if (t < 4) return [T("träge", "sluggish"), T("Sehr kalt: der Stoffwechsel ist stark gedrosselt, die Fische fressen kaum. Nur in der Tagesmitte, tiefe ruhige Gumpen, kleine Nymphen und Zuckmücken, sehr langsam.", "Very cold: metabolism is strongly slowed and fish barely feed. Only in the middle of the day: deep, slow pools, small nymphs and midges, fished very slowly."), "bad"];
    if (t < 10) return [T("gedrosselt", "slowed"), T("Kühl: Fische stehen tief und fressen verhalten. Nymphen und Zuckmücken-Muster nahe am Grund, besonders in der warmen Tagesmitte.", "Cool: fish hold deep and feed cautiously. Nymphs and midge patterns near the bottom, especially during the warm middle of the day."), "warn"];
    if (t < 18) return [T("optimal", "optimal"), T("Bester Bereich (etwa 10–18 °C): Fische sind aktiv und fressen am Grund und an der Oberfläche. Alle Methoden sind möglich.", "Best range (about 10–18 °C): fish are active and feed both on the bottom and at the surface. All methods work."), "good"];
    if (t < 20) return [T("warm", "warm"), T("Grenzbereich: früh am Morgen fischen, schnelles, sauerstoffreiches Wasser suchen, Fische kurz drillen und schonend zurücksetzen. Äschen sind empfindlicher als Forellen, bei ihnen schon ab etwa 18 °C vorsichtig sein.", "Borderline: fish early in the morning, look for fast, oxygen-rich water, keep fights short and release fish gently. Grayling are more sensitive than trout; with them, be careful from about 18 °C."), "warn"];
    return [T("gestresst, nicht angeln", "stressed, don’t fish"), T("Zu warm: ab etwa 20 °C stehen Forellen unter Stress, der Sauerstoff wird knapp und die Sterblichkeit nach dem Drill steigt. Besser pausieren oder auf andere Arten ausweichen.", "Too warm: from about 20 °C trout are stressed, oxygen runs short and mortality after the fight rises. Better take a break or switch to other species."), "bad"];
  }
  /* [Name, aktiv ab °C, bis °C, Insektengruppe für Bild und Verweis] */
  const INS = [[T("Zuckmücken", "Midges"), 0, 26, "midge_larva"], [T("Winter-Steinfliegen", "Winter stoneflies"), 0, 8, "nemouridae"], ["Baetis", 4, 16, "baetidae"], [T("Große Eintagsfliegen", "Burrowing mayflies"), 9, 16, "ephemeridae"], [T("Klammerer, Kriecher", "Clingers, crawlers"), 10, 18, "heptageniidae"], [T("Köcherfliegen", "Caddisflies"), 10, 24, "limnephilidae"], [T("Ameisen, Käfer", "Ants, beetles"), 12, 26, "lasius"], [T("Caenis, Tricos", "Caenis, tricos"), 14, 26, "caenidae"], [T("Heuschrecken", "Grasshoppers"), 16, 26, "caelifera"]];
  const COL = {klar: T("Feines Vorfach (0,12–0,14 mm), natürliche Farben und kleinere Muster, vorsichtig anschleichen.", "Fine leader (0.12–0.14 mm), natural colors and smaller patterns; approach carefully."), leicht: T("Etwas größere Muster oder Beadheads, Standardvorfach. Gute Bedingungen für Nymphen.", "Slightly larger patterns or beadheads, standard leader. Good conditions for nymphs."), trueb: T("Große, dunkle oder kontrastreiche Muster (Woolly Bugger, San Juan Worm), ruhige Ufernähe, kräftigeres Tippet (ab 0,20 mm). Vorsicht beim Waten.", "Large, dark or high-contrast patterns (Woolly Bugger, San Juan Worm), calm water near the bank, stronger tippet (0.20 mm and up). Be careful when wading.")};
  const WX = {sonnig: T("Früh und spät fischen, Schatten nutzen, lange feine Vorfächer; mittags Terrestrials und Tiefwasser-Nymphen.", "Fish early and late, use the shade, long fine leaders; at midday terrestrials and deep-water nymphs."), bewoelkt: T("Gute Schlupfbedingungen – Eintagsfliegen (besonders Baetis) steigen oft. Trockenfliegen und Emerger probieren.", "Good hatch conditions – mayflies (especially Baetis) often hatch. Try dry flies and emergers."), regen: T("Baetis-Schlupf wahrscheinlich; Würmer werden ausgeschwemmt, Wurmmuster funktionieren oft.", "Baetis hatch likely; worms get washed in, worm patterns often work."), wind: T("Landinsekten wie Ameisen, Käfer und Hopper am Windufer anbieten; kürzeres, kräftigeres Vorfach.", "Fish terrestrials such as ants, beetles and hoppers along the wind-blown bank; shorter, stronger leader.")};
  /* Muster, die im Text genannt sind */
  const PAT = {trueb: ["woolly", "sanjuan"], regen: ["sanjuan", "squirmy"], wind: ["foamant", "beetle"]};
  const card = (t, x, k) => x ? `<article class="card-s"><h4>${esc(t)}</h4><p>${esc(x)}</p>${PAT[k] ? `<div class="fb">${PAT[k].map(flyBtn).join("")}</div>` : ""}</article>` : "";
  function render() {
    const t = +TI.value, [lbl, txt, cls] = act(t), lvl = t < 4 ? 1 : t < 10 ? 2 : t < 18 ? 4 : t < 20 ? 3 : 1, color = $("#cdColor").value, wx = $("#fWeather").value;
    $("#nowAct").className = "ts-act " + cls;
    $("#nowAct").innerHTML = `<b>${T("Forellen", "Trout")}: ${esc(lbl)}<span class="cd-lv" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i${i <= lvl ? ' class="on"' : ""}></i>`).join("")}</span></b><p>${esc(txt)}</p>`;
    $("#nowTips").innerHTML = card(T("Wasserfarbe", "Water color") + ": " + {klar: T("klar", "clear"), leicht: T("getrübt", "stained"), trueb: T("Hochwasser", "high water")}[color], COL[color], color) + card(T("Wetter", "Weather") + ": " + ({sonnig: T("sonnig", "sunny"), bewoelkt: T("bewölkt", "cloudy"), regen: T("Regen", "rain"), wind: "Wind"}[wx] || ""), WX[wx], wx);
    $("#nowIns").innerHTML = INS.map(([n, a, b, id]) => `<button type="button" class="ci-i${t >= a && t <= b ? "" : " off"}" data-open="${id}"><img src="${photo(GROUP_BY_ID[id].img)}" alt="" loading="lazy"><b>${esc(n)}</b><small>${a}–${b} °C</small></button>`).join("");
  }
  $("#finder").addEventListener("input", render); TI.addEventListener("input", render); LAZY.draw("now", render);
})();

/* ---------- Tab-Hook ---------- */
window.onTab = (id, first) => { if (id === "now" && !first && LAZY.ready("now")) _renderFinder(); };
