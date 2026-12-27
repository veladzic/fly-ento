"use strict";
/* Insekt in 3D auf den Insektenseiten: drehbares Tier aus insect-model.js, insect-nymphs.js und insect-adults.js mit Punkten an den Merkmalen. Punkt oder Pfeil fährt hin, darunter steht, woran man es erkennt */
(function () {
  const V = document.documentElement.dataset.v || "1", ICO = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`, still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const ONE = T("Steinfliegen haben zwei Krallen pro Fuß.", "Stoneflies have two claws per foot."), TWO = T("Nymphen der Eintagsfliegen haben nur eine Kralle.", "Mayfly nymphs have only one claw.");
  /* b = Knopf in der Auswahl, ad = erwachsen mit Flügeln, m = Merkmale: Schlüssel aus InsectModel.marks, Name, Text, Vergleich. Das erste Tier einer Seite steht beim Öffnen da */
  const TIERE = {
    clinger: {
      page: "mayfly", b: T("Klammerer", "Clinger"), t: T("Nymphe der Klammerer", "Clinger nymph"), lat: "Heptageniidae, Ecdyonurus", pic: "in3_clinger.webp",
      s: T("Vorbild für die March Brown. Die Nymphe sitzt auf Steinen in schneller Strömung und schabt dort Algen ab. Sie schwimmt schlecht.", "The natural behind the March Brown. The nymph sits on stones in fast current and scrapes off algae. It is a poor swimmer."),
      m: [
        ["head", T("Kopf", "Head"), T("Flach und breit. Mit Kopf und Körper liegt sie so dicht am Stein, dass sie sich in schneller Strömung hält und in enge Spalten passt.", "Flat and broad. With head and body it lies so close to the stone that it holds on in fast current and fits into narrow gaps."), ""],
        ["eyes", T("Augen", "Eyes"), T("Sie sitzen oben auf dem Kopf, rundherum bleibt ein Rand frei. Dazwischen liegen drei kleine Punktaugen.", "They sit on top of the head with a margin left all around. Between them are three small simple eyes."), T("Augen oben statt am Rand: ein sicheres Zeichen für Klammerer.", "Eyes on top, not at the edge: a reliable sign of a clinger.")],
        ["pronotum", T("Halsschild", "Pronotum"), T("Die Ecken ziehen sich an beiden Seiten abgerundet nach hinten. Das ist das Kennzeichen der Gattung Ecdyonurus.", "The corners are drawn back and rounded on both sides. That is the mark of the genus Ecdyonurus."), T("Ohne diese Ecken, dafür mit einem dunkelroten Fleck auf jedem Schenkel: Rhithrogena.", "Without these corners but with a dark red spot on each femur: Rhithrogena.")],
        ["wings", T("Flügelscheiden", "Wing pads"), T("Hier wachsen die Flügel. Die Scheiden werden mit jeder Häutung größer. Im letzten Stadium sieht man die Flügel durch die Haut.", "The wings grow in here. The pads get bigger with every molt. In the last stage you can see the wings through the skin."), ""],
        ["gills", T("Kiemen", "Gills"), T("Bis zu sieben Paar am Hinterleib, jedes aus einem Blatt und einem Büschel feiner Fäden. Sie treiben frisches Wasser am Körper vorbei.", "Up to seven pairs on the abdomen, each a plate with a tuft of fine threads. They drive fresh water past the body."), T("Kiemenblätter am Hinterleib: Eintagsfliege.", "Gill plates on the abdomen: mayfly.")],
        ["legs", T("Schenkel", "Femora"), T("Breit, flach und gefleckt. Sie liegen seitlich am Körper und halten das Tier unten am Stein.", "Broad, flat and mottled. They lie out to the sides and keep the animal down on the stone."), ""],
        ["claw", T("Kralle", "Claw"), T("An jedem Fuß sitzt nur eine Kralle.", "Each foot has only one claw."), ONE],
        ["tails", T("Schwanzfäden", "Tails"), T("Drei sehr lange, geringelte Fäden.", "Three very long, banded tails."), T("Steinfliegen haben immer nur zwei. Vorsicht: Bei der Klammerer-Gattung Epeorus sind es auch zwei.", "Stoneflies always have two. Careful: the clinger genus Epeorus also has two.")]]
    },
    swimmer: {
      page: "mayfly", b: T("Schwimmer", "Swimmer"), t: T("Nymphe der Schwimmer", "Swimmer nymph"), lat: "Baetidae, Baetis", pic: "in3_swimmer.webp",
      s: T("Vorbild für die Pheasant Tail. Die Nymphe wird 3 bis 12 mm lang und schwimmt sehr gut: Mit Schlägen des Hinterleibs schnellt sie davon. Sie frisst Algen und feine Pflanzenreste.", "The natural behind the Pheasant Tail. The nymph grows to 3–12 mm and swims very well: it darts off with strokes of the abdomen. It eats algae and fine plant debris."),
      m: [
        ["head", T("Kopf", "Head"), T("Er steht senkrecht zum Körper, die Augen sitzen an den Seiten.", "It is held at a right angle to the body, with the eyes on the sides."), T("Kopf flach, Augen oben: Klammerer.", "Flat head, eyes on top: clinger.")],
        ["antennae", T("Fühler", "Antennae"), T("Lang, mindestens zwei- bis dreimal so lang wie der Kopf breit ist.", "Long, at least two to three times as long as the head is wide."), ""],
        ["thorax", T("Brust", "Thorax"), T("Hoch gewölbt. Der ganze Körper ist schlank und nicht abgeflacht.", "Strongly arched. The whole body is slender and not flattened."), T("Klammerer sind flach und breit.", "Clingers are flat and broad.")],
        ["wings", T("Flügelscheiden", "Wing pads"), T("Hier wachsen die Flügel. Sind die Scheiden groß und dunkel, steht der Schlupf bald bevor.", "The wings grow in here. When the pads are large and dark, the hatch is close."), ""],
        ["gills", T("Kiemen", "Gills"), T("Sieben Paar einfache, ovale Blättchen an den Seiten des Hinterleibs.", "Seven pairs of simple oval plates along the sides of the abdomen."), T("Klammerer haben unter jedem Blatt noch ein Büschel feiner Fäden.", "Clingers have an extra tuft of fine threads under each plate.")],
        ["legs", T("Beine", "Legs"), T("Schlank, mit nur einer Kralle an jedem Fuß.", "Slender, with only one claw on each foot."), ONE],
        ["tails", T("Schwanzfäden", "Tails"), T("Meist drei. Der mittlere ist auf beiden Seiten behaart, die äußeren nur innen. Zusammen schieben sie das Tier beim Schwimmen an.", "Usually three. The middle one is fringed on both sides, the outer ones only on the inside. Together they push the animal along as it swims."), ""]]
    },
    crawler: {
      page: "mayfly", b: T("Kriecher", "Crawler"), t: T("Nymphe der Kriecher", "Crawler nymph"), lat: "Ephemerellidae, Serratella ignita", pic: "in3_crawler.webp",
      s: T("Die Nymphe der europäischen Blue-Winged Olive, passend dazu die Hare’s Ear. Sie wird 5,5 bis 12 mm lang, klettert zwischen Pflanzen, Moos und Steinen umher und schwimmt schlecht.", "The nymph of Europe’s Blue-Winged Olive; the Hare’s Ear is a good match. It grows to 5.5–12 mm, clambers about among plants, moss and stones and is a poor swimmer."),
      m: [
        ["pronotum", T("Körper", "Body"), T("Gedrungen und nur leicht abgeflacht, deutlich kräftiger als bei den Schwimmern.", "Compact and only slightly flattened, clearly sturdier than in the swimmers."), ""],
        ["gills", T("Kiemen", "Gills"), T("Sie liegen oben auf dem Rücken in Vertiefungen des Hinterleibs. Von fünf Paaren sieht man nur vier.", "They lie on top of the back in hollows of the abdomen. Of five pairs you can only see four."), T("Bei Schwimmern und Klammerern sitzen die Kiemen an den Seiten.", "In swimmers and clingers the gills sit along the sides.")],
        ["spines", T("Dornen", "Spines"), T("Zwei Längsreihen kleiner Dornen laufen über den Hinterleib.", "Two lengthwise rows of small spines run along the abdomen."), ""],
        ["legs", T("Beine", "Legs"), T("Hell und dunkel geringelt. Damit hält sie sich an Moos, Pflanzen und Steinen fest.", "Banded light and dark. With them it holds on to moss, plants and stones."), ""],
        ["claw", T("Kralle", "Claw"), T("An jedem Fuß sitzt nur eine Kralle.", "Each foot has only one claw."), ONE],
        ["tails", T("Schwanzfäden", "Tails"), T("Drei geringelte Fäden mit vielen feinen Borsten. Wird sie gestört, stellt sie die Fäden nach vorn über den Kopf.", "Three banded tails with many fine bristles. When disturbed, it raises them forward over its head."), ""]]
    },
    burrower: {
      page: "mayfly", b: T("Grabende", "Burrower"), t: T("Nymphe der Grabenden", "Burrower nymph"), lat: "Ephemeridae, Ephemera danica", pic: "in3_burrower.webp",
      s: T("Die Nymphe der Maifliege, Vorbild für die Danica Nymph. Sie wird rund 30 mm lang, lebt in Sand und Schlamm in einer U-förmigen Röhre und frisst feine Reste, die das Wasser hereinträgt. Bis zum Schlupf dauert es ein bis drei Jahre.", "The nymph of the Mayfly (Ephemera danica), the natural behind the Danica Nymph. It grows to about 30 mm, lives in a U-shaped tunnel in sand and silt and eats fine debris carried in by the water. It takes one to three years to hatch."),
      m: [
        ["tusks", T("Grabzähne", "Tusks"), T("Zwei lange Kieferzähne ragen vor den Kopf. Man sieht sie auch von oben.", "Two long jaw tusks stick out in front of the head. You can see them from above too."), T("Grabzähne vor dem Kopf: Grabende.", "Tusks in front of the head: burrower.")],
        ["dig", T("Vorderbeine", "Front legs"), T("Zum Graben umgebaut. Damit legt sie ihre Röhre an, die an beiden Enden offen ist.", "Modified for digging. With them it builds its tunnel, which is open at both ends."), ""],
        ["gills", T("Kiemen", "Gills"), T("Zweiästig und fedrig, über den Rücken gelegt. Mit ihren Schlägen treiben sie frisches Wasser durch die Röhre.", "Two-branched and feathery, held over the back. Their beating drives fresh water through the tunnel."), T("Einfache Blättchen statt Federn: Schwimmer.", "Simple plates instead of feathers: swimmer.")],
        ["body", T("Körper", "Body"), T("Schmal und walzenförmig, gelblich bis hellbraun.", "Narrow and cylindrical, yellowish to light brown."), ""],
        ["legs", T("Hinterbeine", "Hind legs"), T("Die Schiene, das Glied vor dem Fuß, läuft in eine Spitze aus.", "The tibia, the section before the foot, ends in a point."), ""],
        ["tails", T("Schwanzfäden", "Tails"), T("Drei Fäden, etwa ein Drittel so lang wie der Körper.", "Three tails, about a third as long as the body."), T("Steinfliegen haben immer nur zwei.", "Stoneflies always have two.")]]
    },
    limnephilid: {
      page: "caddis", b: T("Köcherbauer", "Case builder"), t: T("Larve der Köcherbauer", "Case-builder larva"), lat: "Limnephilidae", pic: "in3_limnephilid.webp",
      s: T("Vorbild für die Peeping Caddis. Die Larve wird 6 bis 30 mm lang, schleppt ihren Köcher überallhin mit und frisst Laub und Algenbelag.", "The natural behind the Peeping Caddis. The larva grows to 6–30 mm, drags its case along wherever it goes and eats leaves and algae."),
      m: [
        ["case", T("Köcher", "Case"), T("Eine Röhre aus Steinchen oder Pflanzenteilen. Vorn baut die Larve an, wenn sie wächst, das hintere Ende beißt sie oft ab.", "A tube of small stones or plant pieces. The larva adds to the front as it grows and often bites off the rear end."), T("Kein Köcher: freilebende Larve oder Netzbauer.", "No case: free-living larva or net spinner.")],
        ["head", T("Kopf", "Head"), T("Dunkel und hart. Die winzigen Fühler sitzen zwischen Auge und Kiefer.", "Dark and hard. The tiny antennae sit between the eye and the jaw."), ""],
        ["nota", T("Brustplatten", "Thoracic plates"), T("Die ersten beiden Brustringe tragen harte Platten. Dahinter, im Köcher verborgen, stützt sich die Larve mit ein bis drei Höckern ab.", "The first two thoracic segments carry hard plates. Behind them, hidden in the case, the larva braces itself with one to three humps."), T("Bei Netzbauern sind alle drei Ringe hart.", "In net spinners all three segments are hard.")],
        ["legs", T("Beine", "Legs"), T("Die mittleren und hinteren Beine sind deutlich länger als die vorderen.", "The middle and hind legs are clearly longer than the front ones."), ""],
        ["rear", T("Hinteres Ende", "Rear end"), T("Hier hält sich die Larve innen mit zwei Haken fest. Sie verpuppt sich im Köcher, und die fertige Puppe schneidet sich frei.", "Inside, the larva holds on here with two hooks. It pupates in the case, and the mature pupa cuts itself free."), ""]]
    },
    hydropsyche: {
      page: "caddis", b: T("Netzbauer", "Net spinner"), t: T("Larve der Netzbauer", "Net-spinner larva"), lat: "Hydropsychidae, Hydropsyche", pic: "in3_hydropsyche.webp",
      s: T("Vorbild für die Czech Nymph. Sie spinnt ein Netz quer zur Strömung, wohnt daneben in einem festen Versteck und frisst feine Reste, Algen und kleine Tiere.", "The natural behind the Czech Nymph. It spins a net across the current, lives beside it in a fixed retreat and eats fine debris, algae and small animals."),
      m: [
        ["nota", T("Brustplatten", "Thoracic plates"), T("Alle drei Brustringe tragen oben eine harte, dunkle Platte.", "All three thoracic segments carry a hard, dark plate on top."), T("Nur der erste Ring hart: freilebende Larve.", "Only the first segment hard: free-living larva.")],
        ["gills", T("Kiemen", "Gills"), T("Reihen verzweigter, weißer Büschel auf der Bauchseite.", "Rows of branched white tufts along the underside."), T("Weiße Büschel am Bauch und kein Köcher: Netzbauer.", "White tufts on the belly and no case: net spinner.")],
        ["body", T("Hinterleib", "Abdomen"), T("Oliv bis bräunlich mit kurzen, dunklen Haaren. Der Körper ist meist gebogen wie ein C.", "Olive to brownish with short dark hairs. The body is usually curved like a C."), ""],
        ["head", T("Kopf", "Head"), T("An der Unterseite sitzt eine Art Feile. Reibt die Larve mit den Vorderbeinen darüber, entsteht ein Warnlaut.", "There is a kind of file on the underside. When the larva scrapes its front legs over it, it makes a warning sound."), ""],
        ["fan", T("Haarfächer", "Hair fan"), T("Jeder Nachschieber trägt einen Fächer aus langen Haaren und dahinter einen Haken zum Festhalten.", "Each proleg carries a fan of long hairs, followed by a hook for holding on."), ""]]
    },
    rhyacophila: {
      page: "caddis", b: T("Freilebend", "Free-living"), t: T("Freilebende Larve", "Free-living larva"), lat: "Rhyacophilidae, Rhyacophila", pic: "in3_rhyacophila.webp",
      s: T("Vorbild für die Green Caddis Larva. Sie wird bis zu 25 mm lang, baut keinen Köcher und jagt am Grund. In der Strömung sichert sie sich mit einem Seidenfaden. Erst zur Verpuppung baut sie sich ein Versteck aus Steinchen.", "The natural behind the Green Caddis Larva. It grows up to 25 mm, builds no case and hunts along the bottom. In the current it secures itself with a silk thread. Only to pupate does it build a shelter of small stones."),
      m: [
        ["body", T("Hinterleib", "Abdomen"), T("Oft grün und zwischen den Ringen tief eingeschnürt, fast wie eine Perlenkette.", "Often green and deeply constricted between the segments, almost like a string of beads."), T("Mit weißen Büscheln am Bauch: Netzbauer.", "With white tufts on the belly: net spinner.")],
        ["pronotum", T("Halsschild", "Pronotum"), T("Nur der erste Brustring trägt eine harte Platte. Die beiden dahinter sind weich.", "Only the first thoracic segment carries a hard plate. The two behind it are soft."), T("Alle drei Ringe hart: Netzbauer.", "All three segments hard: net spinner.")],
        ["head", T("Kiefer", "Jaws"), T("Ein Räuber: Er packt andere Wassertiere und verschlingt sie.", "A predator: it grabs other aquatic animals and swallows them."), ""],
        ["legs", T("Beine", "Legs"), T("Drei Paar, alle vorn an der Brust. Der lange Hinterleib trägt keine Beine.", "Three pairs, all up front on the thorax. The long abdomen has no legs."), ""],
        ["prolegs", T("Nachschieber", "Prolegs"), T("Zwei Stummel mit kräftigen Haken am Hinterende. Damit hält sich die Larve am Stein fest.", "Two stubs with strong hooks at the rear end. The larva uses them to hold on to the stone."), T("Haken statt Schwanzfäden: Köcherfliegenlarve.", "Hooks instead of tails: caddis larva.")]]
    },
    perla: {
      page: "stone", b: T("Große Steinfliege", "Large stonefly"), t: T("Nymphe der großen Steinfliegen", "Large stonefly nymph"), lat: "Perlidae, Perla", pic: "in3_perla.webp",
      s: T("Vorbild für die Golden Stone Nymph. Sie wird 15 bis 34 mm lang, lebt ein bis drei Jahre im Bach und jagt andere Wassertiere. Zum Schlupf kriecht sie auf Steine am Ufer.", "The natural behind the Golden Stone Nymph. It grows to 15–34 mm, lives in the stream for one to three years and hunts other aquatic animals. To hatch it crawls out onto stones on the bank."),
      m: [
        ["tails", T("Schwanzfäden", "Tails"), T("Zwei lange Fäden, innen mit einem dichten Saum aus Haaren.", "Two long tails with a dense fringe of hairs on the inside."), T("Eine Steinfliege hat nie einen dritten Faden.", "A stonefly never has a third tail.")],
        ["claw", T("Krallen", "Claws"), T("An jedem Fuß sitzen zwei Krallen.", "Each foot has two claws."), TWO],
        ["gills", T("Kiemen", "Gills"), T("Verzweigte Büschel an der Brust, bei den Ansätzen der Beine. Wird der Sauerstoff knapp, macht das Tier Liegestütze und pumpt so Wasser an ihnen vorbei.", "Branched tufts on the thorax, at the bases of the legs. When oxygen runs low, the animal does push-ups and so pumps water past them."), T("Kiemen am Hinterleib: Eintagsfliege.", "Gills on the abdomen: mayfly.")],
        ["pronotum", T("Zeichnung", "Markings"), T("Gelb und dunkelbraun gemustert, am Kopf, auf der Brust und am Hinterleib.", "Patterned yellow and dark brown on the head, thorax and abdomen."), ""],
        ["head", T("Kopf", "Head"), T("Zwischen den Augen läuft ein dunkles Band, dort sitzen drei Punktaugen. Die Fühler sind lang.", "A dark band runs between the eyes, with three simple eyes in it. The antennae are long."), ""],
        ["wings", T("Flügelscheiden", "Wing pads"), T("Hier wachsen die Flügel. Sind die Scheiden groß und dunkel, steht der Schlupf bald bevor.", "The wings grow in here. When the pads are large and dark, the hatch is close."), ""],
        ["legs", T("Beine", "Legs"), T("Kräftig, mit einem Saum aus langen Borsten. Die Nymphe läuft gut, schwimmt aber schlecht.", "Strong, with a fringe of long bristles. The nymph walks well but is a poor swimmer."), ""]]
    },
    leuctra: {
      page: "stone", b: T("Nadelfliege", "Needle fly"), t: T("Nymphe der Nadelfliegen", "Needle fly nymph"), lat: "Leuctridae, Leuctra", pic: "in3_leuctra.webp",
      s: T("Eine der kleinen, dunklen Steinfliegen. Die Nymphe lebt in schnellem, flachem Wasser und zwischen angeschwemmtem Laub, das sie auch frisst.", "One of the small, dark stoneflies. The nymph lives in fast, shallow water and among packs of drifted leaves, which it also eats."),
      m: [
        ["body", T("Körper", "Body"), T("Lang, schlank und fast walzenförmig.", "Long, slender and almost cylindrical."), T("Große Steinfliegen sind breit und flach.", "Large stoneflies are broad and flat.")],
        ["wings", T("Flügelscheiden", "Wing pads"), T("Die hinteren liegen gerade am Körper an und sind länger als breit.", "The rear ones lie straight along the body and are longer than wide."), T("Stehen sie schräg nach außen: Perlodiden, zum Beispiel die Yellow Sally.", "If they angle outward: perlodids, such as the Yellow Sally.")],
        ["legs", T("Beine", "Legs"), T("Kurz: Ausgestreckt reichen die Hinterbeine nicht bis zum Ende des Hinterleibs.", "Short: stretched back, the hind legs do not reach the end of the abdomen."), ""],
        ["claw", T("Krallen", "Claws"), T("An jedem Fuß sitzen zwei Krallen.", "Each foot has two claws."), TWO],
        ["tails", T("Schwanzfäden", "Tails"), T("Zwei dünne Fäden, wie bei allen Steinfliegen.", "Two thin tails, as in all stoneflies."), T("Eintagsfliegen haben meist drei.", "Mayflies usually have three.")]]
    },
    dun: {
      page: "mayfly", ad: true, b: "Dun", t: T("Maifliege als Dun", "Mayfly dun"), lat: "Ephemera danica, Subimago", pic: "in3_dun.webp",
      s: T("Das erste Stadium mit Flügeln und Vorbild für die Green Drake. Der Dun fliegt vom Wasser in die Ufervegetation und häutet sich dort nach ein bis zwei Tagen noch einmal. Der Körper ist 15 bis 25 mm lang. Hier sitzt ein Männchen.", "The first stage with wings and the natural behind the Green Drake. The dun flies from the water into the bankside vegetation and molts once more there after one or two days. The body is 15–25 mm long. This one is a male."),
      m: [
        ["wings", T("Vorderflügel", "Forewings"), T("Groß und in Ruhe aufrecht wie ein Segel. Beim Dun sind sie trüb und matt gelblich, mit braunen Adern und dunklen Flecken.", "Large and held upright like a sail at rest. In the dun they are cloudy and dull yellowish, with brown veins and dark spots."), T("Klare, glänzende Flügel: Spinner.", "Clear, shiny wings: spinner.")],
        ["hind", T("Hinterflügel", "Hindwings"), T("Viel kleiner als die Vorderflügel.", "Much smaller than the forewings."), T("Manchen Eintagsfliegen fehlen sie ganz, zum Beispiel Cloeon und Caenis.", "Some mayflies have none at all, for example Cloeon and Caenis.")],
        ["eyes", T("Augen", "Eyes"), T("Beim Männchen größer als beim Weibchen. Die Mundwerkzeuge darunter sind verkümmert: Mit Flügeln fressen Eintagsfliegen nichts mehr.", "Larger in the male than in the female. The mouthparts below are stunted: once they have wings, mayflies no longer eat."), ""],
        ["antennae", T("Fühler", "Antennae"), T("Nur zwei kurze, feine Borsten.", "Just two short, fine bristles."), T("Lange Fühler: Köcherfliege oder Steinfliege.", "Long antennae: caddisfly or stonefly.")],
        ["front", T("Vorderbeine", "Front legs"), T("Beim Männchen sehr lang. Im Sitzen streckt es sie nach vorn, bei der Paarung hält es damit das Weibchen fest.", "Very long in the male. At rest it stretches them forward; when mating it uses them to hold the female."), ""],
        ["body", T("Hinterleib", "Abdomen"), T("Gelblich mit braunen Zeichen. Auf den Ringen 7 bis 9 sind sie am kräftigsten.", "Yellowish with brown marks. They are boldest on segments 7 to 9."), T("Dunkle Dreiecke auf jedem Ring: die verwandte Art Ephemera vulgata.", "Dark triangles on every segment: the related species Ephemera vulgata.")],
        ["tails", T("Schwanzfäden", "Tails"), T("Drei dunkle Fäden, beim Dun noch deutlich kürzer als beim Spinner.", "Three dark tails, in the dun still clearly shorter than in the spinner."), T("Steinfliegen haben zwei, Köcherfliegen gar keine.", "Stoneflies have two, caddisflies none at all.")]]
    },
    spinner: {
      page: "mayfly", ad: true, b: "Spinner", t: T("Maifliege als Spinner", "Mayfly spinner"), lat: "Ephemera danica, Imago", pic: "in3_spinner.webp",
      s: T("Das letzte Stadium. Eintagsfliegen sind die einzigen Insekten, die sich mit fertigen Flügeln noch einmal häuten. Dieses Weibchen liegt nach der Eiablage ermattet auf dem Wasser. Vorbild für den CDC Spent Spinner.", "The final stage. Mayflies are the only insects that molt once more when their wings are already complete. This female lies spent on the water after laying her eggs. The natural behind the CDC Spent Spinner."),
      m: [
        ["wings", T("Flügel", "Wings"), T("Klar und glänzend, mit fast schwarzen Adern und dunklen Flecken. Nach der Eiablage liegen sie flach ausgebreitet auf dem Wasser.", "Clear and shiny, with almost black veins and dark spots. After egg laying they lie spread flat on the water."), T("Trübe, matte Flügel: Dun.", "Cloudy, dull wings: dun.")],
        ["eyes", T("Augen", "Eyes"), T("Beim Weibchen kleiner als beim Männchen.", "Smaller in the female than in the male."), ""],
        ["front", T("Vorderbeine", "Front legs"), T("Beim Weibchen viel kürzer als beim Männchen, das damit die Partnerin festhält.", "Much shorter in the female than in the male, which uses them to hold its mate."), ""],
        ["body", T("Hinterleib", "Abdomen"), T("Elfenbeinfarben, mit kräftigen dunklen Zeichen auf den Ringen 7 bis 9.", "Ivory, with bold dark marks on segments 7 to 9."), ""],
        ["eggs", T("Eiablage", "Egg laying"), T("Das Weibchen berührt mit dem Ende des Hinterleibs kurz das Wasser und gibt dabei Eier ab. Danach fällt es auf die Oberfläche.", "The female briefly touches the water with the tip of the abdomen and releases eggs. Afterwards she falls onto the surface."), T("Ermattete Spinner auf dem Wasser heißen Spent.", "Exhausted spinners on the water are called spent.")],
        ["tails", T("Schwanzfäden", "Tails"), T("Drei, viel länger als beim Dun: beim Weibchen 15 bis 25 mm, beim Männchen 35 bis 40 mm.", "Three, much longer than in the dun: 15–25 mm in the female, 35–40 mm in the male."), T("Steinfliegen haben zwei, Köcherfliegen gar keine.", "Stoneflies have two, caddisflies none at all.")]]
    },
    sedge: {
      page: "caddis", ad: true, b: T("Köcherfliege", "Caddisfly"), t: T("Köcherfliege mit Flügeln", "Adult caddisfly"), lat: "Limnephilidae, Halesus", pic: "in3_sedge.webp",
      s: T("Vorbild für die Elk Hair Caddis. Die meisten Arten leben mit Flügeln rund vier Wochen. Sie fliegen vor allem in der Dämmerung und nachts, tagsüber sitzen sie versteckt im feuchten Bewuchs.", "The natural behind the Elk Hair Caddis. Most species live for about four weeks as winged adults. They fly mainly at dusk and at night and hide in moist vegetation by day."),
      m: [
        ["wings", T("Flügel", "Wings"), T("In Ruhe stehen sie wie ein Dach über dem Hinterleib. Unter den schmalen, bräunlich gemusterten Vorderflügeln liegen die breiteren, durchsichtigen Hinterflügel.", "At rest they form a roof over the abdomen. Under the narrow, mottled brown forewings lie the broader, transparent hindwings."), T("Dachförmige Flügel: Köcherfliege.", "Roof-shaped wings: caddisfly.")],
        ["hairs", T("Härchen", "Hairs"), T("Feine Härchen bedecken Flügel und Körper.", "Fine hairs cover the wings and body."), T("Nachtfalter sehen ähnlich aus, haben aber Schuppen und einen eingerollten Rüssel.", "Moths look similar but have scales and a coiled proboscis.")],
        ["antennae", T("Fühler", "Antennae"), T("Fadenförmig und oft länger als der Körper.", "Thread-like and often longer than the body."), T("Eintagsfliegen haben nur kurze Borsten.", "Mayflies have only short bristles.")],
        ["palps", T("Taster", "Palps"), T("Unter dem Kopf hängen auffällige Taster. Die meisten Arten fressen nichts mehr, einige lecken Nektar oder Wasser.", "Conspicuous palps hang below the head. Most species no longer feed; some lap up nectar or water."), ""],
        ["spurs", T("Sporne", "Spurs"), T("An den Schienen der langen Beine sitzen lange, spitze Sporne.", "Long, pointed spurs sit on the tibiae of the long legs."), ""],
        ["rear", T("Hinterleib", "Abdomen"), T("Er ist kürzer als die Flügel und endet ohne Schwanzfäden.", "It is shorter than the wings and ends without tails."), T("Eintagsfliegen haben zwei oder drei Schwanzfäden, Steinfliegen zwei.", "Mayflies have two or three tails, stoneflies two.")]]
    },
    perlaimago: {
      page: "stone", ad: true, b: T("Steinfliege", "Stonefly"), t: T("Steinfliege mit Flügeln", "Adult stonefly"), lat: "Perlidae, Perla marginata", pic: "in3_perlaimago.webp",
      s: T("Vorbild für die Stimulator. Diese Art wird 15 bis 25 mm lang und fliegt von Ende Mai bis Juli, schwerfällig und meist nachts. Tagsüber sitzt sie am Ufer, oft unter Blättern. Sie frisst nichts mehr und lebt etwa zwei Wochen.", "The natural behind the Stimulator. This species grows to 15–25 mm and flies from late May to July, clumsily and mostly at night. By day it sits on the bank, often under leaves. It no longer eats and lives for about two weeks."),
      m: [
        ["wings", T("Flügel", "Wings"), T("Sie liegen flach übereinander auf dem Rücken und ragen über den Hinterleib hinaus. Der breite Hinterflügel steckt wie ein Fächer gefaltet darunter.", "They lie flat on top of each other over the back and reach beyond the abdomen. The broad hindwing is folded underneath like a fan."), T("Flach auf dem Rücken: Steinfliege. Männchen haben oft kurze Flügel und können nicht fliegen.", "Flat over the back: stonefly. Males often have short wings and cannot fly.")],
        ["veins", T("Adern", "Veins"), T("Viele Queradern stehen hintereinander wie die Sprossen einer Leiter.", "Many cross veins follow each other like the rungs of a ladder."), ""],
        ["head", T("Kopf", "Head"), T("Zwischen den Augen liegt ein schwarzes Dreieck, das Kennzeichen von Perla marginata. Dort sitzen auch drei kleine Punktaugen.", "Between the eyes lies a black triangle, the mark of Perla marginata. Three small simple eyes sit there too."), ""],
        ["pronotum", T("Halsschild", "Pronotum"), T("Flach mit deutlichem Rand, gelblich mit dunklen Streifen an den Seiten und in der Mitte.", "Flat with a distinct edge, yellowish with dark stripes at the sides and in the middle."), ""],
        ["antennae", T("Fühler", "Antennae"), T("Lang, etwa halb so lang wie der Körper.", "Long, about half the length of the body."), T("Eintagsfliegen haben nur kurze Borsten.", "Mayflies have only short bristles.")],
        ["feet", T("Füße", "Feet"), T("Jeder Fuß hat drei Glieder und zwei Krallen.", "Each foot has three segments and two claws."), ""],
        ["tails", T("Schwanzfäden", "Tails"), T("Immer zwei. Bei dieser Art ragen sie hinter den Flügeln heraus.", "Always two. In this species they stick out behind the wings."), T("Bei kleinen Arten sind sie kurz und kaum zu sehen.", "In small species they are short and barely visible.")]]
    }
  };
  /* Schlupf (insect-hatch.js): h = Ablauf dort, st = Stadium im Lebenszyklus, das hierher führt, p = Stelle im Vorschaubild, ms = Dauer von Anfang bis Ende, m = Schritte: Ende auf der Zeitleiste, Name, Text, zum Fischen, Fliegen */
  const SCHLUPF = {
    dunhatch: {
      page: "mayfly", h: "dun", st: "aufstieg", b: T("Schlupf", "Hatch"), t: T("So schlüpft die Maifliege", "How the mayfly hatches"), lat: "Ephemera danica", pic: "in3_dunhatch.webp", p: .46, ms: 34000,
      s: T("Aus der Nymphe wird an der Wasseroberfläche ein Dun. Drück auf Abspielen oder geh mit den Pfeilen Schritt für Schritt durch.", "At the water surface the nymph turns into a dun. Press play or use the arrows to go through it step by step."),
      m: [
        [.06, T("Aufstieg", "Rising"), T("Die reife Nymphe schwimmt nach oben. Unter ihrer alten Haut liegt schon der fertige Dun, dazwischen eine dünne Schicht Gas. Sie gibt Auftrieb.", "The mature nymph swims up. The finished dun already lies under the old skin, with a thin layer of gas in between. It gives buoyancy."), T("Jetzt passt eine Nymphe, die am Ende der Drift aufsteigt.", "Now a nymph that rises at the end of the drift fits."), ["ptn", "hares"]],
        [.19, T("Die Haut reißt", "The skin splits"), T("Im Oberflächenfilm platzt die Haut über der Brust der Länge nach auf.", "In the surface film the skin bursts open lengthwise above the thorax."), T("Hier ist die Fliege wehrlos. Fische nehmen jetzt oft nur Emerger und lassen fertige Duns durch.", "The fly is defenseless here. Fish now often take only emergers and let finished duns pass."), ["barrsemerger", "cdcptemerger"]],
        [.33, T("Brust und Kopf", "Thorax and head"), T("Der Dun schiebt sich nach oben heraus. Die Beine liegen noch gestreckt am Bauch, der Hinterleib steckt unter Wasser in der Haut.", "The dun pushes itself up and out. The legs still lie stretched along the belly, and the abdomen is under water inside the skin."), T("Genau so hängt ein Klinkhåmer: Brust über dem Film, Hinterleib darunter.", "This is just how a Klinkhåmer hangs: thorax above the film, abdomen below."), ["klinkhammer", "cdcemerger"]],
        [.50, T("Beine auf dem Wasser", "Legs on the water"), T("Mittel- und Hinterbeine stützen sich auf den Wasserspiegel, die Fliege ruht kurz. Die Flügel sind noch weich und liegen in Falten wie eine Ziehharmonika.", "The middle and hind legs rest on the water surface and the fly pauses briefly. The wings are still soft and folded like an accordion."), "", ["captivedun", "cdcloop"]],
        [.72, T("Die Flügel füllen sich", "The wings fill"), T("Körperflüssigkeit drückt in die Flügel und streckt sie. Nass sind sie nicht: Feine Härchen auf der Haut des Duns stoßen Wasser ab. Bei feuchter Luft dauert es länger.", "Body fluid pushes into the wings and stretches them. They are not wet: fine hairs on the dun’s skin repel water. In humid air it takes longer."), "", ["cdcloop", "shuttlecock"]],
        [.86, T("Aus der Haut", "Out of the skin"), T("Zuletzt gleiten Hinterleib und Schwanzfäden heraus. Bleiben Flügel oder Fäden hängen, stirbt das Tier.", "Last of all, the abdomen and tails slide out. If the wings or tails stay stuck, the animal dies."), T("Muster mit Hülle am Schwanz zeigen eine Fliege, die noch festhängt.", "Patterns with a shuck at the tail show a fly that is still stuck."), ["sparkledun", "cdccripple"]],
        [1, T("Bereit zum Abflug", "Ready for takeoff"), T("Die Flügel stehen aufrecht, die leere Haut treibt davon. Bei einer nahen Verwandten, Hexagenia bilineata, liegen zwischen Riss und Abflug nur 10 bis 20 Sekunden.", "The wings stand upright and the empty skin drifts away. In a close relative, Hexagenia bilineata, only 10 to 20 seconds pass between the split and takeoff."), T("Jetzt ist die Trockenfliege dran.", "Now it is time for the dry fly."), ["greendrake", "cdcdun"]]]
    },
    stonehatch: {
      page: "stone", h: "perlaimago", st: "wanderung", b: T("Schlupf", "Hatch"), t: T("So schlüpft die Steinfliege", "How the stonefly hatches"), lat: "Perla", pic: "in3_stonehatch.webp", p: .50, ms: 34000,
      s: T("Steinfliegen schlüpfen nicht im Wasser, sondern an Land. Drück auf Abspielen oder geh mit den Pfeilen Schritt für Schritt durch.", "Stoneflies hatch on land, not in the water. Press play or use the arrows to go through it step by step."),
      m: [
        [.09, T("An Land", "On land"), T("Die reife Nymphe kriecht aus dem Wasser und krallt sich an einem Stein, Ast oder Pfeiler fest. Große Arten wie Perla grandis tun das nachts, wohl aus Schutz vor Feinden.", "The mature nymph crawls out of the water and clings to a rock, branch or piling. Large species such as Perla grandis do this at night, probably to avoid predators."), T("Vorher wandern die Nymphen zum Ufer. Führe die Nymphe jetzt langsam im flachen Randbereich.", "Before this the nymphs move toward the bank. Now fish the nymph slowly along the shallow edge."), ["kaufmannstone", "rubberlegs", "goldenstone"]],
        [.22, T("Die Haut reißt", "The skin splits"), T("Die alte Haut platzt am Rücken der Länge nach auf, vom Kopf über die Brust. Darunter kommt das helle, weiche neue Tier zum Vorschein.", "The old skin splits lengthwise along the back, from the head across the thorax. The pale, soft new insect shows underneath."), "", []],
        [.35, T("Brust und Kopf", "Thorax and head"), T("Zuerst wölbt sich die Brust heraus, dann zieht das Tier den Kopf nach. Die Krallen der leeren Haut halten weiter am Stein.", "The thorax bulges out first, then the insect pulls its head free. The claws of the empty skin keep holding on to the rock."), "", []],
        [.52, T("Beine und Fühler", "Legs and antennae"), T("Hoch aufgerichtet zieht die Steinfliege Beine und Fühler aus ihren alten Hüllen und greift nach dem Stein.", "Rearing up high, the stonefly draws its legs and antennae out of their old sheaths and reaches for the rock."), "", []],
        [.70, T("Aus der Haut", "Out of the skin"), T("Sie läuft über die leere Haut hinweg nach vorn, der Hinterleib gleitet heraus. In der Haut bleiben feine weiße Fäden zurück: die alte Auskleidung der Atemröhren.", "It walks forward over the empty skin and the abdomen slides out. Fine white threads stay behind in the skin: the old lining of the breathing tubes."), "", []],
        [.88, T("Die Flügel glätten sich", "The wings smooth out"), T("Die Flügel kommen als kurze, faltige Polster heraus. Körperflüssigkeit drückt sie auf, bis sie glatt und flach auf dem Rücken liegen. Nass sind sie nicht, nur noch weich.", "The wings come out as short, crumpled pads. Body fluid pushes them open until they lie smooth and flat on the back. They are not wet, just still soft."), "", []],
        [1, T("Aushärten", "Hardening"), T("Das Tier ruht, bis Flügel und Haut hart sind, und dunkelt dabei nach. Die leere Haut bleibt am Stein kleben.", "The insect rests until its wings and skin are hard, darkening as it does so. The empty skin stays stuck to the rock."), T("Leere Häute an Ufersteinen verraten dir, welche Art gerade schlüpft und wie groß die Fliege sein soll. Steinfliegen fliegen schlecht und fallen bei Wind oft ins Wasser.", "Empty skins on bankside rocks tell you which species is hatching and how big your fly should be. Stoneflies fly poorly and often fall into the water in wind."), ["stimulator", "cdcstone"]]]
    }
  };
  let job = null, noGL = false;
  const load = () => job || (job = loadThree(V).then(() => typeof FlyModel === "undefined" ? loadScript("fly-model.js?v=" + V) : 0).then(() => window.FlyRender ? 0 : loadScript("fly-render.js?v=" + V)).then(() => typeof InsectModel === "undefined" ? loadScript("insect-model.js?v=" + V) : 0).then(() => InsectModel.has("swimmer") ? 0 : loadScript("insect-nymphs.js?v=" + V)).then(() => InsectModel.has("dun") ? 0 : loadScript("insect-adults.js?v=" + V)).then(() => { if (!FlyRender.supported()) { noGL = true; throw noWebGL(); } }).catch(e => { job = null; throw e; }));

  function insect3D(host, id) {
    const D = TIERE[id], M = D.m, n = M.length; let v = null, at = -1, run = 0, pins = [];
    host.innerHTML = `<div class="uw-g in3"><div class="in3-s"><img src="${photo(D.pic)}" alt="${esc(D.t)}" loading="lazy"><div class="in3-p"></div><button type="button" class="uw-p in3-r" hidden aria-label="${T("Ganzes Tier zeigen", "Show the whole animal")}" title="${T("Ganzes Tier zeigen", "Show the whole animal")}">${ICO("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")}</button></div>
      <article class="lc in3-c"><div class="in3-n"><button type="button" data-in="-1" aria-label="${T("Voriges Merkmal", "Previous feature")}">${ICO("M15 5l-7 7 7 7")}</button><div aria-live="polite"></div><button type="button" data-in="1" aria-label="${T("Nächstes Merkmal", "Next feature")}">${ICO("M9 5l7 7-7 7")}</button></div><div class="in3-x"></div></article></div>`;
    const S = host.querySelector(".in3-s"), P = host.querySelector(".in3-p"), R = host.querySelector(".in3-r"), head = host.querySelector(".in3-n div"), txt = host.querySelector(".in3-x");
    function card() {
      const m = M[at];
      head.innerHTML = m ? `<h3>${esc(m[1])}</h3><span>${at + 1} ${T("von", "of")} ${n}</span>` : `<h3>${esc(D.t)}</h3><span><i>${esc(D.lat)}</i></span>`;
      txt.innerHTML = m ? `<p>${esc(m[2])}</p>${m[3] ? `<p class="flowhl">${esc(m[3])}</p>` : ""}` : `<p>${esc(D.s)}</p>`;
      pins.forEach((p, i) => p.setAttribute("aria-pressed", i === at)); R.hidden = !v || at < 0 && !v.off;
    }
    /* Punkte über das Bild legen: Merkmale gibt es links und rechts, gezeigt wird die Seite, die man sieht */
    function place() {
      const q = v && v.space(); if (!q) return; const y = v.pose().yaw, s = Math.cos(y) < -0.15 ? -1 : 1, K = InsectModel.marks(id);
      pins.forEach((p, i) => { const k = K[M[i][0]], [x, z] = q.px(k[0], k[1], k[2] * s), on = x > 6 && z > 6 && x < q.w - 6 && z < q.h - 6; p.style.transform = `translate(${x.toFixed(1)}px,${z.toFixed(1)}px)`; p.hidden = !on; p.classList.toggle("l", x > q.w * .62); });
    }
    /* Fahrt zu Blickwinkel, Vergrößerung und Ziel */
    function fly(to) {
      const a = v.pose(), b = a.box, mid = [(b[0] + b[2]) / 2 + (b[2] - b[0]) * .012, (b[1] + b[3]) / 2 - (b[3] - b[1]) * .02, 0], l0 = a.look || mid, l1 = to.look || mid, turn = Math.atan2(Math.sin(to.yaw - a.yaw), Math.cos(to.yaw - a.yaw)), me = ++run, t0 = performance.now(), D = still() ? 0 : 900;
      const step = () => { if (me !== run || !v || !host.isConnected) return; const f = D ? Math.min(1, (performance.now() - t0) / D) : 1, e = f * f * (3 - 2 * f);
        v.own = true; v.aim(a.yaw + turn * e, a.pit + (to.pit - a.pit) * e, a.zoom * Math.pow(to.zoom / a.zoom, e), l0.map((x, i) => x + (l1[i] - x) * e)); v.own = false; if (f < 1) requestAnimationFrame(step); else if (!to.look) { v.reset(); v.off = false; card(); } };
      step();
    }
    function go(i) { at = i; card(); if (!v || !v.F) return; if (i < 0) { const h = InsectModel.home(id); fly({ yaw: h[0], pit: h[1], zoom: 1 }); return; } const k = InsectModel.marks(id)[M[i][0]]; fly({ yaw: k[3], pit: k[4], zoom: k[5], look: k.slice(0, 3) }); }
    host.addEventListener("click", e => {
      const p = e.target.closest("[data-pin]"), b = e.target.closest("[data-in]");
      if (p) go(+p.dataset.pin); else if (b) go(((at < 0 && +b.dataset.in < 0 ? n : at) + +b.dataset.in + n) % n); else if (e.target.closest(".in3-r")) go(-1);
    });
    card();
    lazy3D(S, () => load().then(() => new Promise(done => {
      P.innerHTML = M.map((m, i) => `<button type="button" data-pin="${i}" aria-pressed="false" hidden><span>${esc(m[1])}</span></button>`).join(""); pins = [...P.children];
      v = FlyRender.view(S, { build: InsectModel.build(id), spin: true, side: true, N: 96, label: D.t + ", " + T("drehbare 3D-Ansicht", "rotatable 3D view"),
        onready: () => { S.classList.add("on"); place(); card(); if (at >= 0) go(at); done(); },
        onmove: () => { place(); if (!v || v.own) return; run++; if (!v.home && !v.off) { v.off = true; card(); } },
        onfail: () => { v = null; pins = []; P.innerHTML = ""; S.classList.remove("on"); card(); done(); } });
      if (window.ResizeObserver) new ResizeObserver(place).observe(S);
    })), () => {});
    return { go, get v() { return v; } };
  }
  /* Schlupf: Bild mit Zeitleiste, daneben der Schritt, der gerade läuft */
  let hjob = null; const hload = () => hjob || (hjob = load().then(() => window.InsectHatch ? 0 : loadScript("insect-hatch.js?v=" + V)).catch(e => { hjob = null; throw e; }));
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>', HALT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></svg>', AGAIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 1-6.6 4.7l1.9.7A5 5 0 1 0 12 7v3.2L7.4 6 12 1.8z"/></svg>';
  function hatch3D(host, id) {
    const D = SCHLUPF[id], M = D.m, n = M.length; let v = null, at = -1, want = null, wait = false;
    host.innerHTML = `<div class="uw-g in3"><div class="in3-hc"><div class="in3-s"><img src="${photo(D.pic)}" alt="${esc(D.t)}" loading="lazy"><button type="button" class="uw-p in3-r" hidden aria-label="${T("Ansicht zurücksetzen", "Reset view")}" title="${T("Ansicht zurücksetzen", "Reset view")}">${ICO("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")}</button><div class="in3-l" role="status" hidden><span>${T("Schlupf wird vorbereitet", "Preparing the hatch")}</span><i></i></div></div>
      <div class="cs-bar"><button type="button" class="cs-ib" data-ico data-hp></button><div class="cs-time"><div class="cs-ticks" aria-hidden="true">${M.map(m => `<i style="--p:${m[0]}"></i>`).join("")}</div><input type="range" class="spy-range" min="0" max="1" step="0.001" value="${D.p}" disabled aria-label="${T("Zeitleiste", "Timeline")}"></div></div></div>
      <article class="lc in3-c"><div class="in3-n"><button type="button" data-in="-1" aria-label="${T("Voriger Schritt", "Previous step")}">${ICO("M15 5l-7 7 7 7")}</button><div aria-live="polite"></div><button type="button" data-in="1" aria-label="${T("Nächster Schritt", "Next step")}">${ICO("M9 5l7 7-7 7")}</button></div><div class="in3-x"></div></article></div>`;
    const S = host.querySelector(".in3-s"), R = host.querySelector(".in3-r"), L = host.querySelector(".in3-l"), B = host.querySelector("[data-hp]"), Z = host.querySelector(".spy-range"), head = host.querySelector(".in3-n div"), txt = host.querySelector(".in3-x"), idx = t => { const i = M.findIndex(m => t <= m[0] + 1e-4); return i < 0 ? n - 1 : i; };
    function card() { const m = M[at];
      head.innerHTML = m ? `<h3>${esc(m[1])}</h3><span>${at + 1} ${T("von", "of")} ${n}</span>` : `<h3>${esc(D.t)}</h3><span><i>${esc(D.lat)}</i></span>`;
      txt.innerHTML = m ? `<p>${esc(m[2])}</p>${m[3] ? `<p class="flowhl">${esc(m[3])}</p>` : ""}${m[4].length ? `<div class="fb">${m[4].map(flyBtn).join("")}</div>` : ""}` : `<p>${esc(D.s)}</p>`; }
    let ico = ""; function knob() { const run = wait || v && v.run, k = run ? "h" : v && at >= 0 && v.time > .999 ? "a" : "p"; if (k !== ico) { ico = k; B.innerHTML = k === "h" ? HALT : k === "a" ? AGAIN : PLAY; const l = k === "h" ? T("Pause", "Pause") : k === "a" ? T("Noch einmal", "Again") : T("Abspielen", "Play"); B.setAttribute("aria-label", l); B.title = l; } R.hidden = !v || v.home; }
    const show = i => { if (i !== at) { at = i; card(); } }, turn = (from, to) => { if (from != null) v.seek(from); v.play(to, Math.max(500, (to - v.time) * D.ms)); knob(); };
    /* Schritt vor: läuft bis dorthin; zurück oder aus der Suche: springt */
    function go(i, jump) { if (!v) { want = () => go(i, true); show(i); return; } const t0 = at < 0 ? 0 : v.time; show(i); if (jump || still() || M[i][0] < t0 + .002 || i !== (at < 0 ? 0 : idx(t0 + .003))) { v.seek(M[i][0]); Z.value = v.time; knob(); } else turn(t0, M[i][0]); }
    function play() { if (!v) { wait = !wait; knob(); return; } if (v.run) { v.halt(); knob(); return; } const fresh = at < 0 || v.time > .999; show(fresh ? 0 : idx(v.time + .003)); turn(fresh ? 0 : null, 1); }
    host.addEventListener("click", e => { const b = e.target.closest("[data-in]"); if (b) { const d = +b.dataset.in; go(at < 0 ? (d > 0 ? 0 : n - 1) : (at + d + n) % n); } else if (e.target.closest("[data-hp]")) play(); else if (e.target.closest(".in3-r")) { v.reset(); knob(); } });
    Z.addEventListener("input", () => { if (!v) return; v.seek(+Z.value); show(idx(v.time)); knob(); });
    card(); knob();
    lazy3D(S, () => hload().then(() => { L.hidden = false; return InsectHatch.build(D.h, f => { L.style.setProperty("--f", f.toFixed(3)); }); }).then(b => new Promise(done => {
      if (!host.isConnected) { done(); return; }
      v = FlyRender.view(S, { build: b, spin: true, side: true, N: 72, time: D.p, label: D.t + ", " + T("drehbare 3D-Ansicht", "rotatable 3D view"),
        ontime: t => { Z.value = t; show(idx(t)); knob(); }, onmove: () => { if (v) knob(); },
        onready: () => { L.hidden = true; S.classList.add("on"); Z.disabled = false; if (want) want(); else if (wait) { wait = false; play(); } want = null; wait = false; knob(); done(); },
        onfail: () => { v = null; L.hidden = true; Z.disabled = true; S.classList.remove("on"); knob(); done(); } });
    })), () => { L.hidden = true; });
    return { go: i => go(i, true), get v() { return v; } };
  }
  window.insect3D = insect3D; window.INSECTS3D = TIERE; window.HATCH3D = SCHLUPF; /* auch fürs Quiz */
  /* Platz auf der Seite: Auswahl der Tiere, darunter das gewählte, dazu jedes Merkmal in der Suche */
  const SHOW = {};
  for (const tab of ["mayfly", "caddis", "stone"]) {
    const h = document.getElementById("in3-" + tab); if (!h) continue; const ids = Object.keys(TIERE).filter(k => TIERE[k].page === tab), hs = Object.keys(SCHLUPF).filter(k => SCHLUPF[k].page === tab); let cur = "", box = null, I = null;
    const grp = [ids.filter(k => !TIERE[k].ad), hs, ids.filter(k => TIERE[k].ad)], stOf = k => SCHLUPF[k] ? 1 : TIERE[k].ad ? 2 : 0, seg = (l, b) => `<div class="seg in3-g" role="tablist" aria-label="${l}">${b}</div>`;
    /* oben Nymphe, Schlupf oder Erwachsen, darunter die Tiere, wenn es mehr als eines gibt */
    h.innerHTML = seg(T("Stadium wählen", "Choose a stage"), [tab === "caddis" ? T("Larve", "Larva") : T("Nymphe", "Nymph"), T("Schlupf", "Hatch"), T("Erwachsen", "Adult")].map((t, i) => !grp[i].length ? "" : `<button type="button" role="tab" data-st="${i}">${t}</button>`).join("")) + grp.map(g => seg(T("Tier wählen", "Choose an animal"), g.map(k => `<button type="button" role="tab" data-an="${k}">${esc((TIERE[k] || SCHLUPF[k]).b)}</button>`).join(""))).join(""); const rows = [...h.querySelectorAll(".in3-g")], last = grp.map(g => g[0]);
    const pick = id => { if (id !== cur) { cur = id; const a = stOf(id); last[a] = id; grp.forEach((g, i) => { rows[i + 1].hidden = i !== a || g.length < 2; }); h.querySelectorAll("[data-an],[data-st]").forEach(b => { const on = b.dataset.an ? b.dataset.an === id : +b.dataset.st === a; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); }); if (box) box.remove(); box = document.createElement("div"); h.append(box); I = a === 1 ? hatch3D(box, id) : insect3D(box, id); } return I; };
    h.addEventListener("click", e => { const b = e.target.closest("[data-an],[data-st]"); if (b) pick(b.dataset.an || last[+b.dataset.st]); }); pick(ids[0]); ids.concat(hs).forEach(k => { SHOW[k] = () => { pick(k); return h; }; });
    (window.SX_LISTS = window.SX_LISTS || []).push({tab, skip: "#in3-" + tab, items: () => ids.flatMap(k => { const D = TIERE[k]; return [{t: D.t, sub: T("in 3D", "in 3D"), text: D.lat + " " + D.s, show: SHOW[k]}].concat(D.m.map((m, i) => ({t: m[1] + " (" + D.t + ")", sub: T("Merkmal in 3D", "Feature in 3D"), text: m[2] + " " + m[3], show: () => { pick(k).go(i); return h; }}))); }).concat(hs.flatMap(k => { const D = SCHLUPF[k]; return [{t: D.t, sub: T("Schlupf in 3D", "Hatch in 3D"), text: D.lat + " " + D.s + T(" Emerger Häutung", " emerger molt"), show: SHOW[k]}].concat(D.m.map((m, i) => ({t: m[1] + " (" + D.t + ")", sub: T("Schlupf in 3D", "Hatch in 3D"), text: m[2] + " " + m[3], show: () => { pick(k).go(i); return h; }}))); }))});
  }
  /* Knopf „In 3D ansehen“ im Insekten-Fenster */
  document.addEventListener("click", e => { const b = e.target.closest("[data-in3]"); if (!b) return; const id = b.dataset.in3; if (!$("#dlg").classList.contains("hidden")) closeDlg(); siteOpen.at((TIERE[id] || SCHLUPF[id]).page, SHOW[id]); });
  const MI = "https://www.macroinvertebrates.org/taxa-info/", DE = T("", " (German)");
  addSrc("mayfly", [["DCRT: Mayfly Identification", "https://dcrt.org.uk/wp-content/uploads/2026/01/Mayfly-Identification-DCRT-Paul-Hancock-pdf.pdf"], ["Macroinvertebrates.org: Heptageniidae", "https://www.macroinvertebrates.org/taxa-info/ephemeroptera-larva/heptageniidae"], ["Wikipedia: Heptageniidae (EN)", "https://en.wikipedia.org/wiki/Heptageniidae"], ["Wikipedia: Mayfly (EN)", "https://en.wikipedia.org/wiki/Mayfly"], [T("Wikipedia: Eintagsfliegen", "Wikipedia: Eintagsfliegen (German)"), "https://de.wikipedia.org/wiki/Eintagsfliegen"], ["Missouri Department of Conservation: Mayfly Larvae", "https://mdc.mo.gov/discover-nature/field-guide/mayfly-larvae"],
    ["Macroinvertebrates.org: Baetis", MI + "ephemeroptera-larva/baetidae/baetis/dorsal"], ["Macroinvertebrates.org: Ephemerellidae", MI + "ephemeroptera-larva/ephemerellidae"], ["Macroinvertebrates.org: Ephemeridae", MI + "ephemeroptera-larva/ephemeridae"], ["Wikipedia: Baetis" + DE, "https://de.wikipedia.org/wiki/Baetis"], ["Wikipedia: Ephemerella ignita" + DE, "https://de.wikipedia.org/wiki/Ephemerella_ignita"], ["Wikipedia: Ephemera danica" + DE, "https://de.wikipedia.org/wiki/Ephemera_danica"], ["Wikipedia: Ephemera danica (EN)", "https://en.wikipedia.org/wiki/Ephemera_danica"], ["First Nature: Ephemera danica", "https://www.first-nature.com/insects/e-ephemera-danica.php"], ["Life in Freshwater: Mayfly nymphs", "https://lifeinfreshwater.net/mayfly-nymphs-ephemeroptera/"],
    ["Edmunds & McCafferty: The Mayfly Subimago (1988)", "https://ephemeroptera-galactica.com/pubs/pub_e/pubedmundsg1988p509.pdf"], ["Morgan: A Contribution to the Biology of May-flies (1913)", "https://insecta.bio.spbu.ru/z/pdf/Morgan1913p371.pdf"], ["UCMP Berkeley: Ephemeroptera", "https://ucmp.berkeley.edu/arthropoda/uniramia/ephemeroptera.html"]]);
  addSrc("caddis", [["Macroinvertebrates.org: Rhyacophilidae", MI + "trichoptera-larva/rhyacophilidae"], ["Macroinvertebrates.org: Hydropsyche", MI + "trichoptera-larva/hydropsychidae/hydropsyche/lateral"], ["Macroinvertebrates.org: Limnephilidae", MI + "trichoptera-larva/limnephilidae"], ["Wikipedia: Köcherfliegen" + DE, "https://de.wikipedia.org/wiki/K%C3%B6cherfliegen"], ["Wikipedia: Caddisfly (EN)", "https://en.wikipedia.org/wiki/Caddisfly"], ["Wikipedia: Limnephilidae (EN)", "https://en.wikipedia.org/wiki/Limnephilidae"], ["Missouri Department of Conservation: Caddisfly Larvae", "https://mdc.mo.gov/discover-nature/field-guide/caddisfly-larvae"], ["NC State Extension: Trichoptera", "https://genent.cals.ncsu.edu/insect-identification/order-trichoptera/"], ["Life in Freshwater: Caddisfly larvae", "https://lifeinfreshwater.net/caddisfly-larvae-trichoptera/"]]);
  addSrc("stone", [["Macroinvertebrates.org: Perlidae", MI + "plecoptera-larva/perlidae"], ["Macroinvertebrates.org: Leuctridae", MI + "plecoptera-larva/leuctridae"], ["Macroinvertebrates.org: Perlodidae", MI + "plecoptera-larva/perlodidae"], ["Wikipedia: Steinfliegen" + DE, "https://de.wikipedia.org/wiki/Steinfliegen"], ["Wikipedia: Perla marginata" + DE, "https://de.wikipedia.org/wiki/Perla_marginata"], ["Wikipedia: Perlidae (EN)", "https://en.wikipedia.org/wiki/Perlidae"], ["Wikipedia: Plecoptera (EN)", "https://en.wikipedia.org/wiki/Plecoptera"], ["NC State Extension: Plecoptera", "https://genent.cals.ncsu.edu/insect-identification/order-plecoptera/"], ["Wikipedia: Leuctridae (EN)", "https://en.wikipedia.org/wiki/Leuctridae"], ["Missouri Department of Conservation: Stonefly Larvae", "https://mdc.mo.gov/discover-nature/field-guide/stonefly-larvae"], ["Wikipedia: Ecdysis (EN)", "https://en.wikipedia.org/wiki/Ecdysis"], ["Wikipedia: Exuviae (EN)", "https://en.wikipedia.org/wiki/Exuviae"], ["Blick ins Wasser 06/2019: Perla grandis" + DE, "https://www.zobodat.at/pdf/Blick-ins-Wasser_06_2019_0001.pdf"], ["White, Carlson & Fox: Emergence Patterns of Fall and Winter Stoneflies (1979)", "https://archive.org/details/biostor-76103"]]);
})();
