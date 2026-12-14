"use strict";
/* Wissensseiten: Technik-Matrix, Gewässer lesen, Glossar */

/* ============ 1) TECHNIK ============ */
const FLOWS = [["riffle", T("Schnell & flach", "Fast & shallow")], ["run", T("Mittel & gleichmäßig", "Medium & steady")], ["pool", T("Langsam & tief", "Slow & deep")]];
const TECH = [
  {k: "nymph", t: T("Nymphe am Grund", "Nymph near the bottom"), sub: T("Larven, Nymphen, Puppen", "Larvae, nymphs, pupae"),
   when: T("Immer, wenn nichts steigt. Bei kaltem Wasser (unter etwa 10 °C) ist es die wichtigste Methode, weil die Fische tief stehen und kaum nach oben gehen.", "Any time nothing is rising. In cold water (below about 10 °C) it is the most important method, because the fish hold deep and rarely move up."),
   idea: T("Die Fliege driftet frei wie ein natürliches Insekt in der unteren Wasserschicht, dort wo die Fische die meiste Nahrung finden. Die Strömung ist am Grund deutlich langsamer als an der Oberfläche, deshalb muss die Fliege sinken, bevor sie am Fisch ankommt: Wirf deutlich oberhalb der Stelle an.", "The fly drifts freely like a natural insect in the lower part of the water column, where the fish find most of their food. The current near the bottom is much slower than at the surface, so the fly has to sink before it reaches the fish: cast well upstream of the spot."),
   gear: T("Indikator-Vorfach (Indikator etwa 1,5 × Wassertiefe über der unteren Fliege) oder Euro-Vorfach mit Sighter. Beschwerte Nymphe (Kugelkopf) oder Schrot. Tippet meist 4X–5X, sehr kleine Nymphen 5X–6X.", "Indicator leader (indicator about 1.5 × water depth above the lower fly) or Euro leader with a sighter. Weighted nymph (beadhead) or split shot. Tippet usually 4X–5X, very small nymphs 5X–6X."),
   bite: T("Der Indikator stoppt, zuckt, taucht schräg oder bewegt sich anders als die Strömung. Beim Euronymphing zeigt sich der Biss als Zupfen oder Stopp im Sighter. Im Zweifel anschlagen: kurz und flüssig, nicht ruckartig.", "The indicator stops, twitches, dips at an angle or moves differently from the current. When Euro nymphing, the take shows as a tick or a stop in the sighter. When in doubt, set the hook: short and smooth, not jerky."),
   err: [T("Fliege driftet zu hoch: Sie muss nahe am Grund laufen, gelegentlich leicht anticken.", "Fly drifts too high: it has to travel close to the bottom, occasionally ticking it lightly."), T("Schnur zieht die Fliege (Drag): Schnur mit Mending oder hoher Rutenhaltung entlasten.", "The line pulls the fly (drag): take tension off the line by mending or holding the rod high."), T("Zu grobes Tippet in klarem, langsamem Wasser.", "Tippet too heavy in clear, slow water.")],
   flow: {riffle: T("Mehr Gewicht, kurze Drift, Fliege in die kleinen Taschen und Kanten. Die Fische müssen schnell zugreifen und sind weniger scheu.", "More weight, short drifts, fly into the small pockets and along the edges. The fish have to grab quickly and are less wary."),
          run: T("Der klassische Platz: lange, saubere Drift in der Futterspur, in Schritten flussabwärts abfischen.", "The classic spot: long, clean drifts in the feeding lane, working downstream step by step."),
          pool: T("Leichter und feiner fischen, langsamere Drift, kleiner Indikator. Fische sehen die Fliege lange, daher nur unauffällige, kleine Muster (z. B. Pheasant Tail).", "Fish lighter and finer, slower drift, small indicator. Fish see the fly for a long time, so use only subtle, small patterns (e.g. Pheasant Tail).")},
   flies: ["pheasant-tail", "hares-ear", "zebra-midge"], groups: ["baetidae", "heptageniidae", "ephemerellidae", "hydropsychidae"],
   extra: T("Steinfliegen schlüpfen an Land: Ihre Nymphen wandern vor dem Schlupf zum Ufer. Dort, dicht an Steinen und Uferkante, sind Steinfliegennymphen besonders wirksam.", "Stoneflies hatch on land: their nymphs migrate to the bank before the hatch. There, close to rocks and the edge of the bank, stonefly nymphs are especially effective.")},
  {k: "emerger", t: T("Emerger im Film", "Emerger in the film"), sub: T("Aufsteigende Nymphe, Puppe, Schlupf", "Ascending nymph, pupa, hatch"),
   when: T("Wenn Fische steigen, aber du keine Duns auf dem Wasser siehst, oder wenn sie deine Trockenfliege ignorieren. Beginn des Schlupfs.", "When fish are rising but you see no duns on the water, or when they ignore your dry fly. Start of the hatch."),
   idea: T("Der Emerger steckt im oder knapp unter dem Oberflächenfilm und kann nicht mehr fliehen. Das ist der verletzlichste Moment des Insekts und für Fische eine leichte Beute. Daher nehmen sie oft gezielt Emerger und lassen fertige Duns treiben.", "The emerger is stuck in or just below the surface film and can no longer escape. This is the insect’s most vulnerable moment and easy prey for fish. That is why they often target emergers and let fully emerged duns drift by."),
   gear: T("Emerger-Muster (Klinkhamer, CDC) oder Soft Hackle. Als Dropper 40–60 cm hinter einer Trockenfliege oder allein. Tippet 5X–6X, leicht gefettet nur an der Spitze (Emerger soll im Film hängen).", "Emerger pattern (Klinkhamer, CDC) or soft hackle. As a dropper 40–60 cm behind a dry fly, or on its own. Tippet 5X–6X; grease lightly and only at the tip (the emerger should hang in the film)."),
   bite: T("Sanftes Wölben oder Kopf-Schwanz-Ring, oft ohne sichtbare Schnauze. Anschlag mit kleiner Verzögerung, ruhig.", "A gentle bulge or head-and-tail rise, often without a visible snout. Set the hook calmly, with a slight delay."),
   err: [T("Fische nehmen Emerger, du bietest eine Dun-Imitation an.", "Fish are taking emergers while you offer a dun imitation."), T("Emerger wird zu stark gefettet und schwimmt auf statt im Film.", "Emerger is greased too heavily and floats on top of the film instead of in it."), T("Zu früh anschlagen: Fisch hat die Fliege noch nicht im Maul.", "Setting the hook too early: the fish doesn’t have the fly in its mouth yet.")],
   flow: {riffle: T("Selten die Hauptmethode, Emerger werden schnell weggespült. Soft Hackle quer-abwärts über Kanten swingen.", "Rarely the main method; emergers get washed away quickly. Swing a soft hackle down and across over the edges."),
          run: T("Ideal: Emerger als Dropper hinter der Trockenfliege, dragfrei in der Futterspur.", "Ideal: emerger as a dropper behind the dry fly, drag-free in the feeding lane."),
          pool: T("Der Film ist ruhig und Fische prüfen genau: Kleine, schlanke Muster, lange Vorfächer, präzise vor den Fisch legen.", "The film is calm and fish inspect closely: small, slim patterns, long leaders, placed precisely in front of the fish.")},
   flies: ["klinkhamer", "partridge-orange", "sparkle-pupa"], groups: ["baetidae", "ephemerellidae", "midge_pupa"]},
  {k: "dry", t: T("Trockenfliege", "Dry fly"), sub: T("Duns, adulte Eintagsfliegen, Zuckmücken", "Duns, adult mayflies, midges"),
   when: T("Bei sichtbarem Schlupf und steigenden Fischen. Hauptzeit je nach Art und Jahreszeit mittags (Baetis im Herbst/Frühling) bis abends (große Eintagsfliegen im Sommer).", "During a visible hatch with rising fish. Depending on species and season, peak time runs from midday (Baetis in fall/spring) to evening (large mayflies in summer)."),
   idea: T("Die Fliege muss exakt so treiben wie das echte Insekt: ohne Zug (dragfrei). Schon ein kleines V hinter der Fliege verrät sie. Platziere sie etwa 30–60 cm oberhalb des Fisches, damit er sie ruhig kommen sieht.", "The fly has to drift exactly like the real insect: without any pull (drag-free). Even a small V behind the fly gives it away. Place it about 30–60 cm upstream of the fish so it can watch the fly drift in calmly."),
   gear: T("Langes, feines Vorfach (2,7–4 m), Tippet 5X–7X. Parachute, Comparadun oder CDC. Größe passend zum Naturinsekt: Größe zuerst, Muster später.", "Long, fine leader (2.7–4 m), tippet 5X–7X. Parachute, Comparadun or CDC. Size matched to the natural insect: size first, pattern second."),
   bite: T("Sichtbarer Ring um die Fliege oder die Fliege verschwindet. Einen Moment warten (Fisch dreht sich zurück), dann anheben, nicht reißen.", "A visible ring around the fly, or the fly disappears. Wait a moment (the fish turns back down), then lift; don’t yank."),
   err: [T("Drag: Fliege zieht eine V-Welle. Lösung: Reach Cast oder Slack-Line-Wurf mit S-Kurven.", "Drag: the fly pulls a V-wake. Fix: reach cast or slack-line cast with S-curves."), T("Schnur oder Vorfach fällt über den Fisch (er flüchtet). Seitlich oder von unten anwerfen.", "Line or leader lands over the fish (it bolts). Cast from the side or from below."), T("Falsche Größe: Fische sind bei Schlupf oft auf ein einziges Insekt fixiert.", "Wrong size: during a hatch, fish are often keyed on a single insect.")],
   flow: {riffle: T("Muster mit mehr Auftrieb und Sichtbarkeit (Elk-Hair-Typen, Parachute). Kurze Drift, viele Würfe. Die Strömung tarnt den Angler.", "Patterns with more flotation and visibility (elk hair types, parachutes). Short drifts, many casts. The current hides the angler."),
          run: T("Comparadun oder Parachute. Auf einzelne Fische anspielen, nicht blind absuchen.", "Comparadun or parachute. Target individual fish instead of searching blind."),
          pool: T("Sehr feines Vorfach (6X–7X), tief stehende, unauffällige Fliege, Anschleichen und lange Drift. Fische beurteilen jede Fliege in Ruhe.", "Very fine leader (6X–7X), a low-riding, subtle fly, a stealthy approach and long drifts. Fish judge every fly at their leisure.")},
   flies: ["adams", "elk-hair-caddis", "griffiths-gnat"], groups: ["baetidae", "ephemerellidae", "heptageniidae"]},
  {k: "spinner", t: T("Spinnerfall (Spent)", "Spinner fall (spent)"), sub: T("Erschöpfte Spinner im Film", "Spent spinners in the film"),
   when: T("Abends und morgens nach Eiablage der Eintagsfliegen. Oft zeigen sich nach dem Schlupf viele ruhige Ringe, die Fische ignorieren Duns.", "Evenings and mornings after the mayflies lay their eggs. After the hatch you often see many quiet rings while the fish ignore duns."),
   idea: T("Nach der Eiablage fallen die Weibchen erschöpft aufs Wasser, die Flügel liegen flach im Film. Die Fische fressen sie gezielt und genau. Die Spinner sammeln sich in Strömungsrinnen, Kehrwassern und am Poolende (Tailout).", "After laying their eggs, the exhausted females fall onto the water, wings lying flat in the film. The fish feed on them selectively and precisely. The spinners collect in current lanes, eddies and at the end of the pool (tailout)."),
   gear: T("Spent-Spinner mit flach liegenden Flügeln (CDC, Poly-Wing), Körper nicht fetten, die Flügel liegen flach. Tippet 6X–7X. Bei Dämmerung hilft ein sichtbarer Post oder Indikator-Abschnitt.", "Spent spinner with flat wings (CDC, poly wing); don’t grease the body, the wings lie flat. Tippet 6X–7X. At dusk a visible post or indicator section helps."),
   bite: T("Leise, schlürfende Ringe. In der Dämmerung musst du auf den Ring statt auf die Fliege achten: Wirf oberhalb und schlage an, wenn der Ring an der erwarteten Stelle erscheint.", "Quiet, sipping rings. At dusk you have to watch for the ring instead of the fly: cast upstream and set the hook when a ring appears where you expect your fly to be."),
   err: [T("Aufrechte Dun-Imitation statt flach liegender Spinner.", "An upright dun imitation instead of a flat-lying spinner."), T("Zu schwere Annäherung: Im Tailout sind die Fische besonders vorsichtig.", "Too heavy-footed an approach: in the tailout the fish are especially cautious."), T("Zu früh aufgeben: Das Zeitfenster ist oft kurz, häufig nur Minuten bis etwa eine Stunde, und spät am Abend.", "Giving up too early: the window is often short, frequently only minutes to about an hour, and late in the evening.")],
   flow: {riffle: T("Selten relevant, Spinner sammeln sich in ruhigeren Zonen.", "Rarely relevant; spinners collect in calmer zones."),
          run: T("Strömungsrinnen und Kanten absuchen, Fische stehen dort in der Futterspur.", "Work the current lanes and edges; fish hold there in the feeding lane."),
          pool: T("Hauptort: Tailout und Kehrwasser. Sehr fein, präzise, unauffällig, in der Dämmerung.", "Main spots: tailout and eddies. Very fine, precise, subtle, at dusk.")},
   flies: ["cdc-spinner", "adams"], groups: ["baetidae", "ephemerellidae", "heptageniidae", "ephemeridae"]},
  {k: "caddis", t: T("Köcherfliegen & Steinfliegen (Adulte)", "Caddisflies & stoneflies (adults)"), sub: T("Skitter, Twitch, Eiablage", "Skitter, twitch, egg-laying"),
   when: T("Abends in warmen Nächten und bei Schlupf. Köcherfliegen sind aktiv, laufen über den Film und tauchen zur Eiablage; Steinfliegen legen Eier mit Tippen auf das Wasser.", "Evenings on warm nights and during hatches. Caddisflies are active, run across the film and dive to lay their eggs; stoneflies lay eggs by tapping on the water."),
   idea: T("Anders als Eintagsfliegen treiben diese Insekten nicht hilflos. Köcherfliegen schlüpfen schnell, flattern und laufen über die Oberfläche (Skitter). Biete die Fliege deshalb auch mit Bewegung an: kleine Zupfer, Anlauf, Swing am Ende der Drift.", "Unlike mayflies, these insects don’t drift helplessly. Caddisflies hatch quickly, flutter and run across the surface (skitter). So present the fly with movement too: small twitches, a lift, a swing at the end of the drift."),
   gear: T("Elk Hair Caddis, Stimulator (große Steinfliegen). Tippet 4X–5X, weil die Bisse hart sein können. Dropper mit Puppe/Soft Hackle ist stark.", "Elk Hair Caddis, Stimulator (large stoneflies). Tippet 4X–5X, because takes can be hard. A dropper with a pupa/soft hackle is very effective."),
   bite: T("Oft spritzig und kräftig, auch am Ende des Swings (Fisch folgt der Fliege). Bei Puppen: plötzlicher Zug im Swing.", "Often splashy and strong, also at the end of the swing (the fish follows the fly). With pupae: a sudden pull during the swing."),
   err: [T("Nur tote Drift, wenn Fische aktive Insekten jagen.", "Only dead drifts while fish are chasing active insects."), T("Zu feines Tippet: Die Bisse können hart sein.", "Tippet too fine: takes can be hard."), T("Falsche Tageszeit: Viele Köcherfliegen fliegen abends und nachts.", "Wrong time of day: many caddisflies fly in the evening and at night.")],
   flow: {riffle: T("Skitter und Swing in Wellen und über Kanten. Sehr dankbare Methode.", "Skitter and swing in the chop and over edges. A very rewarding method."),
          run: T("Zupfen oder Drift mit Anlauf am Ende. Auch Dropper (Puppe) unter der Trockenfliege.", "Twitch, or drift with a lift at the end. Also a dropper (pupa) under the dry fly."),
          pool: T("Am Ende des Pools Dämmerung nutzen, Spent-Fliegen oder Elk Hair, still schwimmend.", "At the end of the pool, make use of dusk: spent flies or Elk Hair, floating motionless.")},
   flies: ["elk-hair-caddis", "stimulator", "sparkle-pupa"], groups: ["limnephilidae", "hydropsychidae", "brachycentridae", "perlidae"]},
  {k: "terr", t: T("Landinsekten (Terrestrials)", "Terrestrials"), sub: T("Ameisen, Käfer, Heuschrecken, Zikaden", "Ants, beetles, grasshoppers, cicadas"),
   when: T("Hoch- und Spätsommer, besonders an warmen, windigen Tagen und an bewachsenen Ufern. Fliegende Ameisen im Spätsommer.", "High and late summer, especially on warm, windy days and along vegetated banks. Flying ants in late summer."),
   idea: T("Land-Insekten fallen zufällig ins Wasser, besonders bei Wind. Fische erwarten sie unter Büschen, Gras und Bäumen. Eine Fliege mit hörbarem Aufprall (Plop) kann hier ein Vorteil sein, weil sie die Fische aufmerksam macht.", "Land insects fall into the water by accident, especially in wind. Fish expect them under bushes, grass and trees. A fly that lands with an audible splat (plop) can be an advantage here, because it gets the fish’s attention."),
   gear: T("Foam-Ant, Käfer, Hopper. Gerne als Dry-Dropper mit Nymphe darunter. Tippet 3X–5X, kurze Vorfächer sind okay.", "Foam ant, beetle, hopper. Often as a dry-dropper with a nymph underneath. Tippet 3X–5X; short leaders are fine."),
   bite: T("Oft plötzlich und kräftig, aus dem Schatten des Ufers. Anschlag sofort, Fisch verschwindet sonst schnell in der Deckung.", "Often sudden and strong, out of the shade of the bank. Set the hook immediately, or the fish quickly disappears into cover."),
   err: [T("Zu weit vom Ufer entfernt: Landinsekten fallen vor allem entlang bewachsener Ufer ins Wasser, dort stehen die Fische.", "Too far from the bank: land insects mostly fall in along vegetated banks, and that’s where the fish hold."), T("Zu perfekte Drift: Land-Insekten zappeln oder treiben unregelmäßig.", "Drift too perfect: land insects struggle or drift irregularly."), T("Falsche Jahreszeit: Hauptzeit ist der Sommer. Im Frühjahr gibt es vor allem die Märzfliege (Bibio marci, Ende April/Mai) und Maikäfer (Mai).", "Wrong season: the main time is summer. In spring there is mainly the St. Mark’s fly (Bibio marci, late April/May) and cockchafers (May).")],
   flow: {riffle: T("Hopper und Ameise in die Kanten und hinter Steine.", "Hopper and ant into the edges and behind rocks."),
          run: T("Dicht entlang der bewachsenen Uferseite.", "Tight along the vegetated bank."),
          pool: T("Unter überhängenden Ästen und an der Außenkurve, mit Anschleichen und kurzer Distanz.", "Under overhanging branches and on the outside bend, with a stealthy approach at short distance.")},
   flies: ["foam-ant", "stimulator"], groups: ["lasius", "alate", "melolontha", "phyllopertha", "tettigonia", "caelifera"]}
];

const TLAB = {nymph: T("Nymphe", "Nymph"), emerger: "Emerger", dry: T("Trockenfliege", "Dry fly"), spinner: T("Spinnerfall", "Spinner fall"), caddis: T("Köcher & Stein (adult)", "Caddis & stone (adult)"), terr: T("Landinsekten", "Terrestrials")};
const RISES = [
  [T("Sanfter Ring, Kopf, Rücken und Schwanz erscheinen nacheinander (Head and Tail)", "Gentle ring; head, back and tail appear one after the other (head and tail)"), T("Meist Spinner oder erschöpfte Köcherfliegen, die im Film liegen", "Usually spinners or spent caddisflies lying in the film"), T("Spent-Spinner oder flach im Film liegende Fliege, dragfrei", "Spent spinner or a fly lying flat in the film, drag-free")],
  [T("Wölbung der Oberfläche, meist nur der Rücken, keine Blasen (Bulging)", "A bulge in the surface, usually only the back shows, no bubbles (bulging)"), T("Emerger oder Nymphen kurz unter dem Film", "Emergers or nymphs just below the film"), T("Emerger oder Soft Hackle tief im Film; Dun-Imitationen werden dabei oft ignoriert", "Emerger or soft hackle riding low in the film; dun imitations are often ignored")],
  [T("Platscher oder Spritzer, Fisch jagt", "Splash or spray, the fish is chasing"), T("Aktive Insekten (schlüpfende Köcherfliegen, Landinsekten); oft auch kleine Fische", "Active insects (hatching caddisflies, terrestrials); often small fish as well"), T("Elk Hair Caddis oder Hopper, mit Bewegung angeboten", "Elk Hair Caddis or hopper, presented with movement")],
  [T("Rückenflosse oder Schwanz ragt in flachem Wasser aus dem Wasser (Tailing)", "Dorsal fin or tail sticks out of the water in the shallows (tailing)"), T("Nymphen und Krebse vom Grund", "Nymphs and crustaceans from the bottom"), T("Kleine Nymphe oder Scud nah am Grund, vorsichtig anschleichen", "Small nymph or scud near the bottom; approach carefully")],
  [T("Ring mit leisem, schlürfendem Geräusch in Strömungsrinne oder Kehrwasser, abends", "A ring with a quiet sipping sound in a current lane or eddy, in the evening"), T("Spinnerfall oder Mücken im Film", "Spinner fall or midges in the film"), T("Spent-Spinner oder Griffith’s Gnat im Film", "Spent spinner or Griffith’s Gnat in the film")],
  [T("Fisch springt ganz aus dem Wasser", "The fish jumps clear of the water"), T("Oft aufsteigende Köcherfliegenpuppen, kann aber auch ohne Futter geschehen", "Often ascending caddis pupae, but it can also happen without any food involved"), T("Puppen-Muster im Aufstieg oder Swing, nicht lange auf Springer warten", "Pupa pattern on the rise or on the swing; don’t wait long for jumping fish")]
];

/* ============ 2) GEWÄSSER LESEN ============ */
const HABS = [
  {k: "riffle", t: T("Riffle (Stromschnelle)", "Riffle (fast and shallow)"), look: T("Flaches, schnelles Wasser über Kies und Steinen, Oberfläche gekräuselt.", "Shallow, fast water over gravel and stones, with a rippled surface."),
   role: T("Hier lebt besonders viel Futter: Strömungsliebende Larven sitzen auf und unter den Steinen, von hier driften sie flussabwärts. Zugleich sind die Fische weniger scheu, weil die unruhige Oberfläche den Angler tarnt.", "Food is especially plentiful here: current-loving larvae live on and under the stones, and from here they drift downstream. At the same time the fish are less wary, because the broken surface hides the angler."),
   groups: ["baetidae", "heptageniidae", "ephemerellidae", "hydropsychidae", "rhyacophilidae", "glossosomatidae", "simuliidae", "perlidae"],
   fish: T("Eher kleinere bis mittlere Fische in Taschen und an Kanten; große Fische halten sich in tiefen Rinnen oder am Auslauf des Riffles.", "Mostly small to medium fish in pockets and along edges; large fish hold in deep troughs or at the tail of the riffle."),
   how: T("Kurze Distanz, beschwerte Nymphen oder Dry-Dropper, Fliege in jede Tasche. Mit hohen Würfen und kurzer Drift abfischen.", "Short distance, weighted nymphs or a dry-dropper, fly into every pocket. Fish it with high casts and short drifts.")},
  {k: "run", t: T("Run (gleichmäßige Strömung)", "Run (steady current)"), look: T("Gleichmäßig strömend, mitteltief, Oberfläche leicht gewellt.", "Steady flow, medium depth, surface slightly wavy."),
   role: T("Die Hauptdriftbahn: Nymphen und Larven aus den Riffles treiben hier in der Futterspur.", "The main drift lane: nymphs and larvae from the riffles drift through here in the feeding lane."),
   groups: ["baetidae", "ephemerellidae", "leptophlebiidae", "limnephilidae", "brachycentridae"],
   fish: T("Fische stehen in der Futterspur (feeding lane) und an Strömungskanten. Äschen halten sich eher im freien Wasser, Forellen näher an Deckung.", "Fish hold in the feeding lane and along current seams. Grayling tend to hold in open water, trout closer to cover."),
   how: T("Klassischer Platz für tote Nymphen-Drift und Trockenfliege. Systematisch in Schritten abfischen.", "The classic spot for dead-drifted nymphs and dry flies. Fish it systematically, step by step.")},
  {k: "pool", t: T("Pool (Kolk, tief und langsam)", "Pool (deep and slow)"), look: T("Tief, langsam, oft dunkle Farbe, wenig Oberflächenbewegung.", "Deep, slow, often dark in color, little surface movement."),
   role: T("Sediment am Rand und Boden: grabende Eintagsfliegen (Ephemera), Zuckmückenlarven und Kleine Weiße (Caenis). Hier sammeln sich auch Spinner und Schaum.", "Sediment along the edges and on the bottom: burrowing mayflies (Ephemera), midge larvae and angler’s curse (Caenis). Spinners and foam also collect here."),
   groups: ["ephemeridae", "polymitarcyidae", "caenidae", "midge_larva", "midge_pupa"],
   fish: T("Große, vorsichtige Fische, oft tagsüber tief und aktiv in der Dämmerung. Sie sehen alles in Ruhe.", "Large, cautious fish, often deep during the day and active at dusk. They get a long, calm look at everything."),
   how: T("Lange feine Vorfächer, Anschleichen, tagsüber tief nymphen, in der Dämmerung Trockenfliege.", "Long, fine leaders, a stealthy approach, nymph deep during the day, dry fly at dusk.")},
  {k: "tail", t: T("Tailout (Auslauf des Pools)", "Tailout (tail of the pool)"), look: T("Der Übergang vom tiefen Pool zum nächsten Riffle: glatt, flacher werdend, oft spiegelnd.", "The transition from the deep pool to the next riffle: smooth, getting shallower, often glassy."),
   role: T("Strömung und Schaum bündeln Spinner, Emerger und Mücken.", "Current and foam concentrate spinners, emergers and midges."),
   groups: ["baetidae", "ephemerellidae", "midge_adult", "caenidae"],
   fish: T("Fische stehen exponiert und kritisch, weil die Oberfläche glatt ist. Sie betrachten die Fliege genau.", "Fish hold exposed and are picky, because the surface is smooth. They inspect the fly closely."),
   how: T("Sehr feines Tippet (6X–7X), kleine Fliege, seitlich von unten annähern, keine Schnur über den Fisch legen.", "Very fine tippet (6X–7X), small fly, approach from the side and below, never lay line over the fish.")},
  {k: "eddy", t: T("Kehrwasser & Schaumlinie", "Eddy & foam line"), look: T("Rückströmung hinter Steinen und Kurven, oft eine Schaumlinie an der Grenze.", "Reverse current behind rocks and bends, often with a foam line along the edge."),
   role: T("Sammelstelle für alles, was treibt: Spinner, Duns, Landinsekten, Pollen. Futter kommt hier konzentriert an.", "A collecting point for everything that drifts: spinners, duns, terrestrials, pollen. Food arrives here concentrated."),
   groups: ["midge_adult", "lasius", "alate", "coccinellidae"],
   fish: T("Fische kreisen in der Rückströmung und nehmen alles an der Schaumlinie. Oft mehrere Ringe auf kleinem Raum.", "Fish circle in the reverse current and take everything along the foam line. Often several rises in a small area."),
   how: T("Fliege in die Schaumlinie, dragfrei. Die Kreisströmung zieht Schnur und Vorfach besonders schnell.", "Fly into the foam line, drag-free. The circular current pulls on line and leader especially quickly.")},
  {k: "seam", t: T("Strömungskante (Seam)", "Seam (current edge)"), look: T("Linie zwischen schnellem und langsamem Wasser, oft sichtbar als Wechsel von Wellen und glatter Fläche.", "The line between fast and slow water, often visible as a change from waves to a smooth surface."),
   role: T("Die Kante bringt Futter aus dem schnellen Wasser und bietet den Fischen zugleich Ruhe: wenig Kraftverbrauch, viel Nahrung.", "The seam brings food from the fast water and at the same time gives the fish a place to rest: little energy spent, lots of food."),
   groups: [],
   fish: T("Eine typische Standzone von Forelle und Äsche: auf der ruhigen Seite der Kante, leicht erhöht in der Strömung.", "A typical holding zone for trout and grayling: on the slow side of the seam, slightly elevated in the current."),
   how: T("Fliege entlang der Kante führen, Drift möglichst lang halten. Auch Dry-Dropper entlang der Kante.", "Lead the fly along the seam and keep the drift as long as possible. A dry-dropper along the seam works too.")},
  {k: "cut", t: T("Prallufer & unterspülte Ufer", "Cut banks & undercut banks"), look: T("Außenkurve mit steilem Ufer, Wurzeln und Überhängen, oft tief und dunkel.", "Outside bend with a steep bank, roots and overhangs, often deep and dark."),
   role: T("Landinsekten fallen hier ins Wasser, Wurzeln und Höhlen bieten Deckung. Steinfliegennymphen kriechen vor dem Schlupf ans Ufer.", "Terrestrials fall into the water here; roots and hollows provide cover. Stonefly nymphs crawl to the bank before the hatch."),
   groups: ["lasius", "melolontha", "phyllopertha", "tettigonia", "caelifera", "perlidae"],
   fish: T("Große Forellen stehen oft direkt am Ufer unter Überhang, tagsüber kaum sichtbar.", "Big trout often hold right against the bank under an overhang, barely visible during the day."),
   how: T("Fliege dicht ans Ufer legen, präzise und mit wenig Platz zum Werfen. Dry-Dropper oder Streamer.", "Put the fly tight to the bank, precisely and with little room to cast. Dry-dropper or streamer.")},
  {k: "weed", t: T("Wasserpflanzen & Krautbänke", "Aquatic plants & weed beds"), look: T("Wasserhahnenfuß und andere Pflanzen, häufig in klaren, kalkreichen Bächen und Quellflüssen mit Kiesgrund und stetiger Strömung.", "Water crowfoot and other plants, common in clear, lime-rich streams and spring creeks with gravel bottoms and steady current."),
   role: T("Extrem insektenreich: Flohkrebse, Wasserasseln, Schnecken, Kleine Weiße (Caenis) und Zuckmückenlarven leben im Kraut.", "Extremely rich in insects: scuds, aquatic sow bugs, snails, angler’s curse (Caenis) and midge larvae live in the weeds."),
   groups: ["gammarus", "asellus", "snail", "caenidae", "midge_larva", "zygoptera", "leptoceridae"],
   fish: T("Fische stehen in Lücken und an den Rändern der Pflanzen, oft in kleiner Deckung und mit Blick nach oben.", "Fish hold in gaps and along the edges of the plants, often in small pockets of cover and looking up."),
   how: T("Scud oder Nymphe knapp über dem Kraut. Trockenfliege in Lücken. Vorsichtig fischen: Pflanzen führen schnell zu Hängern.", "Scud or nymph just above the weeds. Dry fly in the gaps. Fish carefully: plants quickly lead to snags.")},
  {k: "pocket", t: T("Taschenwasser (Pocket Water)", "Pocket water"), look: T("Steine und Blöcke im schnellen Wasser, hinter jedem Stein eine kleine ruhige Zone.", "Rocks and boulders in fast water, with a small calm zone behind each rock."),
   role: T("Strömungsliebende Larven leben an den Steinen. In jeder Tasche sammelt sich Drift, jede Tasche kann einen Fisch halten.", "Current-loving larvae live on the rocks. Drift collects in every pocket, and every pocket can hold a fish."),
   groups: ["heptageniidae", "rhyacophilidae", "hydropsychidae", "perlidae"],
   fish: T("Meist ein Fisch pro Tasche, nahe Strömungsschutz hinter dem Stein. Typisch für Gebirgsflüsse wie die Soča.", "Usually one fish per pocket, close to the shelter from the current behind the rock. Typical of mountain rivers like the Soča."),
   how: T("Kurze Würfe, kurzes Vorfach, Fliege in jeder Tasche nur eine kurze Drift lang, dann die nächste. Von unten annähern, nicht stören.", "Short casts, short leader, only one short drift per pocket, then on to the next. Approach from below without disturbing the water.")}
];

/* ============ 3) GLOSSAR ============ */
const WORDS = [
  [T("Adult / Imago", "Adult / imago"), "Insekt", T("Das fertig entwickelte, geschlechtsreife Insekt mit voll entwickelten Flügeln. Bei Eintagsfliegen heißt dieses Stadium Spinner.", "The fully developed, sexually mature insect with fully developed wings. In mayflies this stage is called the spinner.")],
  [T("Aufsteigende Nymphe", "Ascending nymph"), "Insekt", T("Nymphe oder Puppe auf dem Weg vom Grund zur Oberfläche, kurz vor dem Schlupf. Fische jagen sie gezielt.", "A nymph or pupa on its way from the bottom to the surface, shortly before hatching. Fish target them specifically.")],
  [T("Cerci (Schwanzfäden)", "Cerci (tails)"), "Insekt", T("Fadenförmige Anhänge am Hinterleib. Eintagsfliegen haben 2–3, Steinfliegen 2. Wichtiges Bestimmungsmerkmal.", "Thread-like appendages at the end of the abdomen. Mayflies have 2–3, stoneflies 2. An important feature for identification.")],
  ["Dun / Subimago", "Insekt", T("Das erste geflügelte Stadium der Eintagsfliege. Matte Farbe, aufrechte Flügel. Es häutet sich nach Stunden bis etwa einem Tag zum Spinner.", "The first winged stage of the mayfly. Dull color, upright wings. After a few hours to about a day it molts into the spinner.")],
  ["Drift", "Insekt", T("Das Mitreißen von Insekten in der Strömung. Larven lösen sich vom Grund, besonders in der Dämmerung. Fische stehen so, dass sie die Drift fressen.", "Insects being carried along by the current. Larvae let go of the bottom, especially at dusk. Fish position themselves to feed on the drift.")],
  [T("Eintagsfliegen", "Mayflies"), "Insekt", T("Ordnung Ephemeroptera. Zwei geflügelte Stadien (Dun, Spinner), 2–3 Schwanzfäden, aufrechte Flügel.", "Order Ephemeroptera. Two winged stages (dun, spinner), 2–3 tails, upright wings.")],
  [T("Emergenz / Schlupf (Hatch)", "Emergence / hatch"), "Insekt", T("Das Schlüpfen der flugfähigen Insekten aus dem Wasser. Löst oft das Steigen der Fische aus.", "The flying insects emerging from the water. Often triggers the fish to start rising.")],
  ["Emerger", "Insekt", T("Insekt im Moment des Schlüpfens, halb in der Nymphen- oder Puppenhaut, im oder unter dem Oberflächenfilm.", "An insect in the act of hatching, still half inside its nymphal or pupal skin, in or just below the surface film.")],
  ["EPT", "Insekt", T("Abkürzung für Ephemeroptera (Eintagsfliegen), Plecoptera (Steinfliegen), Trichoptera (Köcherfliegen). Die Gruppen reagieren empfindlich auf Verschmutzung und gelten als Indikator für gute Wasserqualität.", "Abbreviation for Ephemeroptera (mayflies), Plecoptera (stoneflies), Trichoptera (caddisflies). These groups are sensitive to pollution and are considered indicators of good water quality.")],
  [T("Exuvie", "Exuvia (shuck)"), "Insekt", T("Die abgestreifte Haut nach der Häutung oder dem Schlupf. Am Ufer oder auf Steinen findest du sie als Hinweis auf aktuelle Arten.", "The skin shed during molting or hatching. You’ll find it on the bank or on rocks as a clue to which species are currently around.")],
  [T("Flügelscheiden (wing pads)", "Wing pads"), "Insekt", T("Ausbuchtungen auf dem Rücken der Nymphe. Wenn sie dunkel und groß sind, steht der Schlupf bald bevor.", "Bulges on the back of the nymph. When they are dark and large, the hatch is close.")],
  [T("Gattung / Familie / Ordnung", "Genus / family / order"), "Insekt", T("Stufen der Biologie-Systematik: Ordnung (z. B. Eintagsfliegen) ⊃ Familie (z. B. Baetidae) ⊃ Gattung (z. B. Baetis) ⊃ Art.", "Levels of biological classification: order (e.g. mayflies) ⊃ family (e.g. Baetidae) ⊃ genus (e.g. Baetis) ⊃ species.")],
  [T("Hemimetabol (unvollständige Verwandlung)", "Hemimetabolous (incomplete metamorphosis)"), "Insekt", T("Ei, Nymphe, Adult. Die Nymphe sieht dem Adulten ähnlich, hat aber noch keine Flügel. Eintags-, Stein- und Libellen.", "Egg, nymph, adult. The nymph resembles the adult but has no wings yet. Mayflies, stoneflies and dragonflies.")],
  [T("Holometabol (vollständige Verwandlung)", "Holometabolous (complete metamorphosis)"), "Insekt", T("Ei, Larve, Puppe, Adult. Larve und Adult sehen völlig verschieden aus. Köcherfliegen, Zuckmücken, Käfer, Fliegen.", "Egg, larva, pupa, adult. Larva and adult look completely different. Caddisflies, midges, beetles, true flies.")],
  [T("Katastrophendrift", "Catastrophic drift"), "Insekt", T("Massenhaftes Mitgerissenwerden von Larven durch Hochwasser, Austrocknung oder Verschmutzung. Kurzfristig viel Futter, danach oft Leere.", "Larvae swept away en masse by floods, drying up or pollution. Lots of food in the short term, often very little afterward.")],
  [T("Köcher", "Case"), "Insekt", T("Das selbst gebaute Gehäuse mancher Köcherfliegenlarven aus Sand, Steinchen oder Pflanzenteilen.", "The self-built case of some caddis larvae, made of sand, small stones or plant material.")],
  [T("Köcherfliegen", "Caddisflies"), "Insekt", T("Ordnung Trichoptera. Dachförmig gelegte, behaarte Flügel, lange Fühler, vollständige Verwandlung.", "Order Trichoptera. Hairy wings held roof-like over the body, long antennae, complete metamorphosis.")],
  [T("Nymphe", "Nymph"), "Insekt", T("Wasserlebendes Jugendstadium von Eintags-, Stein- und Libellen. Auch ein Fliegenmuster, das dieses Stadium nachahmt.", "Aquatic juvenile stage of mayflies, stoneflies and dragonflies. Also a fly pattern that imitates this stage.")],
  [T("Puppe", "Pupa"), "Insekt", T("Ruhestadium bei vollständiger Verwandlung (Köcherfliegen, Zuckmücken). Vor dem Schlupf steigt sie zur Oberfläche auf.", "Resting stage in complete metamorphosis (caddisflies, midges). Before hatching it rises to the surface.")],
  ["Spinner", "Insekt", T("Das geschlechtsreife Endstadium der Eintagsfliege. Glänzende, klare Flügel, sehr lange Schwanzfäden.", "The sexually mature final stage of the mayfly. Shiny, clear wings, very long tails.")],
  [T("Spinnerfall", "Spinner fall"), "Insekt", T("Nach der Eiablage fallen die Weibchen erschöpft aufs Wasser. Die Fische fressen sie gezielt, oft abends.", "After laying their eggs, the exhausted females fall onto the water. Fish feed on them selectively, often in the evening.")],
  ["Spent", "Insekt", T("Erschöpfter Spinner mit flach ausgebreiteten Flügeln im Oberflächenfilm. Auch ein Fliegenmuster.", "An exhausted spinner with its wings spread flat in the surface film. Also a fly pattern.")],
  [T("Steinfliegen", "Stoneflies"), "Insekt", T("Ordnung Plecoptera. Zwei Schwanzfäden, flach anliegende Flügel, Nymphe krabbelt zum Ufer und schlüpft an Land.", "Order Plecoptera. Two tails, wings folded flat over the back; the nymph crawls to the bank and hatches on land.")],
  ["Terrestrials", "Insekt", T("Landinsekten (Ameisen, Käfer, Heuschrecken), die zufällig ins Wasser fallen.", "Land insects (ants, beetles, grasshoppers) that fall into the water by accident.")],
  [T("Univoltin", "Univoltine"), "Insekt", T("Nur eine Generation pro Jahr. Viele Eintagsfliegen sind univoltin, andere (z. B. Baetis) haben mehrere Generationen.", "Only one generation per year. Many mayflies are univoltine, others (e.g. Baetis) have several generations.")],
  [T("Kriecher / Schwimmer / Klammerer / Grabende", "Crawlers / swimmers / clingers / burrowers"), "Insekt", T("Die vier Nymphentypen der Eintagsfliegen nach Körperform und Lebensweise.", "The four types of mayfly nymphs, by body shape and way of life.")],
  ["Comparadun", "Fliege & Binden", T("Trockenfliege ohne Hackle, mit Hirschhaar-Flügel. Sitzt flach im Film und imitiert Duns.", "Dry fly without hackle, with a deer hair wing. Sits flat in the film and imitates duns.")],
  ["CDC", "Fliege & Binden", T("Cul de Canard: Federn vom Entenbürzel. Sie schwimmen sehr gut und bewegen sich natürlich, daher beliebt für Emerger und Spinner.", "Cul de canard: feathers from a duck’s rump. They float very well and move naturally, which makes them popular for emergers and spinners.")],
  ["Dubbing", "Fliege & Binden", T("Körpermaterial aus Fell oder Kunstfaser, das auf den Faden gedreht wird.", "Body material made of fur or synthetic fiber that is twisted onto the thread.")],
  ["Hackle", "Fliege & Binden", T("Feder (meist vom Hahn), die als Kragen um den Haken gewickelt wird. Sie hält die Trockenfliege über Wasser.", "A feather (usually from a rooster) wound around the hook as a collar. It keeps the dry fly afloat.")],
  ["Klinkhamer", "Fliege & Binden", T("Emerger-Muster, bei dem der Haken senkrecht im Film hängt und der Hackle auf dem Film steht.", "Emerger pattern in which the hook hangs vertically in the film and the hackle sits on the film.")],
  [T("Kugelkopf (Beadhead)", "Beadhead"), "Fliege & Binden", T("Perle am Hakenkopf: Sie beschwert die Nymphe und sorgt für schnelleres Absinken.", "A bead at the head of the hook: it weights the nymph and makes it sink faster.")],
  ["Parachute", "Fliege & Binden", T("Trockenfliege, bei der der Hackle waagerecht um einen Flügelpost gewickelt ist. Die Fliege sitzt tiefer im Film.", "Dry fly with the hackle wound horizontally around a wing post. The fly sits lower in the film.")],
  [T("Schonhaken (barbless)", "Barbless hook"), "Fliege & Binden", T("Haken ohne Widerhaken oder mit angedrücktem Widerhaken. Schonend für den Fisch; an vielen Gewässern vorgeschrieben.", "Hook without a barb or with the barb pinched down. Gentle on the fish; required on many waters.")],
  [T("Soft Hackle", "Soft hackle"), "Fliege & Binden", T("Nassfliege mit weicher Feder, die im Wasser pulsiert. Imitiert Emerger oder aufsteigende Puppen.", "Wet fly with a soft feather that pulses in the water. Imitates emergers or ascending pupae.")],
  ["Streamer", "Fliege & Binden", T("Große Fliege, die kleine Fische oder große Beute imitiert.", "A large fly that imitates small fish or large prey.")],
  ["Scud", "Fliege & Binden", T("Muster des Flohkrebses (Gammarus).", "Imitation of the freshwater shrimp (Gammarus).")],
  ["Wing case", "Fliege & Binden", T("Der Flügelscheiden-Abschnitt an einer Nymphen-Imitation, oft aus Folie oder Feder.", "The wing pad section on a nymph imitation, often made of foil or feather.")],
  [T("Anschlag", "Hook set"), "Technik", T("Das ruckartige Anheben der Rute, wenn der Fisch beißt, um den Haken zu setzen.", "Lifting the rod sharply when the fish takes, to set the hook.")],
  [T("Dead Drift", "Dead drift"), "Technik", T("Natürliche Drift ohne Zug der Schnur: Die Fliege treibt wie ein echtes Insekt mit der Strömung.", "A natural drift without pull from the line: the fly drifts with the current like a real insect.")],
  [T("Down and Across", "Down and across"), "Technik", T("Fischen quer-abwärts: Die Fliege schwingt am Ende der Drift im Bogen.", "Fishing down and across: the fly swings in an arc at the end of the drift.")],
  ["Drag", "Technik", T("Zug auf die Fliege durch die Fliegenschnur, der die Drift unnatürlich macht. Häufigster Fehler beim Trockenfliegenfischen.", "Pull on the fly from the fly line that makes the drift unnatural. The most common mistake in dry-fly fishing.")],
  [T("Dry-Dropper", "Dry-dropper"), "Technik", T("Trockenfliege mit Nymphe darunter als Dropper. Sie dient zugleich als Indikator.", "A dry fly with a nymph underneath as a dropper. The dry fly doubles as an indicator.")],
  [T("Euronymphing / Contact Nymphing", "Euro nymphing / contact nymphing"), "Technik", T("Nymphen mit straffer Schnur und langem Vorfach, ohne Fliegenschnur im Wasser. Gibt direkten Kontakt zur Fliege.", "Nymphing with a tight line and a long leader, with no fly line on the water. Gives direct contact with the fly.")],
  [T("Fischfenster", "Fish’s window"), "Technik", T("Der Kreis an der Wasseroberfläche, durch den der Fisch nach oben sehen kann. Er hat etwa 96–97° Öffnungswinkel; außerhalb sieht der Fisch nur Spiegelungen.", "The circle on the water surface through which the fish can see out. It has an opening angle of about 96–97°; outside it, the fish sees only reflections.")],
  [T("Indikator", "Indicator"), "Technik", T("Schwimmer oder auffälliger Vorfachteil, der den Biss einer Nymphe anzeigt.", "A float or brightly colored leader section that signals a take on a nymph.")],
  [T("Leisenring Lift", "Leisenring lift"), "Technik", T("Die Nymphe sinkt und wird am Ende der Drift langsam angehoben. Imitiert aufsteigende Insekten.", "The nymph sinks and is slowly lifted at the end of the drift. Imitates ascending insects.")],
  ["Mending", "Technik", T("Korrigieren der Schnur auf dem Wasser, um Drag zu verhindern.", "Repositioning the line on the water to prevent drag.")],
  [T("Reach Cast", "Reach cast"), "Technik", T("Wurf, bei dem die Rute in der Luft, vor der Landung, seitlich stromauf geschwenkt wird. Die Schnur landet stromauf und die Fliege treibt länger ohne Zug.", "A cast in which the rod is swung sideways upstream in the air, before the line lands. The line lands upstream and the fly drifts longer without drag.")],
  [T("Skitter / Skating", "Skitter / skating"), "Technik", T("Die Fliege wird mit kleinen Zupfern über den Film gezogen. Imitiert eine laufende Köcherfliege.", "The fly is pulled across the film with small twitches. Imitates a caddisfly running on the water.")],
  [T("Slack-Line-Wurf", "Slack-line cast"), "Technik", T("Wurf mit bewusst lockerer Schnur in S-Kurven, damit die Fliege länger ohne Zug treibt.", "A cast with deliberately slack line in S-curves, so the fly drifts longer without drag.")],
  ["Tightline", "Technik", T("Nymphenfischen mit gespannter Schnur und ohne Indikator.", "Nymph fishing with a tight line and no indicator.")],
  [T("Bulging Rise", "Bulging rise"), "Technik", T("Wölbung der Oberfläche, bei der der Fisch einen Emerger knapp unter dem Film nimmt, ohne dass die Schnauze erscheint.", "A bulge in the surface where the fish takes an emerger just below the film without its snout breaking the surface.")],
  [T("Cut Bank (Prallufer)", "Cut bank"), "Gewässer", T("Steiles Außenufer einer Kurve, meist tief und mit Deckung.", "Steep outside bank of a bend, usually deep and with cover.")],
  ["Freestone", "Gewässer", T("Fluss, der von Regen und Schneeschmelze gespeist wird. Wassermenge und Temperatur schwanken stark.", "A river fed by rain and snowmelt. Flow and temperature fluctuate strongly.")],
  [T("Futterspur (Feeding Lane)", "Feeding lane"), "Gewässer", T("Die Strömungsbahn, in der die Drift hereinkommt. Dort stehen die Fische.", "The current lane that brings the drift in. That’s where the fish hold.")],
  [T("Kehrwasser (Eddy)", "Eddy"), "Gewässer", T("Rückströmung hinter Hindernissen oder an Kurven. Sammelt Treibgut und Insekten.", "Reverse current behind obstacles or at bends. Collects drifting debris and insects.")],
  [T("Lie (Standplatz)", "Lie"), "Gewässer", T("Der Platz, an dem ein Fisch steht: Strömungsschutz, Deckung und Nahrung zugleich.", "The spot where a fish holds: shelter from the current, cover and food all at once.")],
  [T("Pocket Water (Taschenwasser)", "Pocket water"), "Gewässer", T("Wasser mit vielen Steinen und kleinen ruhigen Zonen dahinter.", "Water with many rocks and small calm zones behind them.")],
  [T("Pool (Kolk)", "Pool"), "Gewässer", T("Tiefe, langsam strömende Stelle.", "A deep, slow-flowing spot.")],
  ["Riffle", "Gewässer", T("Flache, schnelle Stelle über Steinen und Kies mit gekräuselter Oberfläche.", "A shallow, fast stretch over rocks and gravel with a rippled surface.")],
  ["Run", "Gewässer", T("Gleichmäßig strömende Zone mittlerer Tiefe.", "An evenly flowing zone of medium depth.")],
  [T("Seam (Strömungskante)", "Seam"), "Gewässer", T("Grenze zwischen schneller und langsamer Strömung. Bevorzugter Standplatz.", "The boundary between fast and slow current. A favorite holding spot.")],
  [T("Spring Creek (Quellfluss)", "Spring creek"), "Gewässer", T("Fluss mit gleichmäßiger Temperatur und Wasserführung, speist sich aus Quellen. Oft klar, krautreich und fischreich.", "A stream with steady temperature and flow, fed by springs. Often clear, weedy and full of fish.")],
  ["Tailout", "Gewässer", T("Der flache, glatte Auslauf eines Pools vor dem nächsten Riffle.", "The shallow, smooth tail of a pool before the next riffle.")],
  ["Tailwater", "Gewässer", T("Fluss unterhalb eines Stausees mit kaltem, gleichmäßigem Wasser. Unter Kraftwerken kann der Pegel täglich stark schwanken (Schwall und Sunk).", "A river below a reservoir with cold, steady water. Below hydropower plants the water level can fluctuate sharply every day (hydropeaking).")],
  ["Tippet", "Ausrüstung", T("Das dünne, letzte Stück des Vorfachs, an dem die Fliege hängt.", "The thin last section of the leader, to which the fly is tied.")],
  [T("X-Stärke", "X rating"), "Ausrüstung", T("Kennzeichnung des Tippet-Durchmessers: 0X ist dick, 8X ist sehr dünn.", "Designation of tippet diameter: 0X is thick, 8X is very thin.")],
  ["Sighter", "Ausrüstung", T("Auffällig gefärbtes Vorfachstück beim Euronymphing, das den Biss anzeigt.", "A brightly colored section of leader used in Euro nymphing that signals the take.")],
  [T("Vorfach", "Leader"), "Ausrüstung", T("Verjüngte Verbindung zwischen Fliegenschnur und Fliege.", "Tapered connection between fly line and fly.")],
  ["Catch & Release (C&R)", "Ausrüstung", T("Gefangene Fische werden schonend zurückgesetzt.", "Caught fish are released carefully.")],
  [T("Mindestmaß / Schonzeit", "Size limit / closed season"), "Ausrüstung", T("Regeln pro Gewässer: Ab welcher Größe oder in welchem Zeitraum Fische entnommen oder gefangen werden dürfen. Immer vor der Anreise prüfen.", "Rules for each water: from what size, or in which period, fish may be kept or caught. Always check before your trip.")]
];

(function wissenPages() {
  const E = esc;
  const pill = id => GROUP_BY_ID[id] ? `<button type="button" class="pill" data-open="${id}">${E(GROUP_BY_ID[id].de)}</button>` : "";
  const recPill = id => { const r = RECIPES.find(x => x.id === id); return r ? `<button type="button" class="pill" data-rec="${id}">${E(r.name)}</button>` : ""; };
  const openDelegate = el => el.addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); });

  /* ---------- Technik ---------- */
  let tStage = "nymph", tFlow = "run";
  function drawTech() {
    const t = TECH.find(x => x.k === tStage);
    $("#techStage").innerHTML = TECH.map(x => `<button type="button" role="tab" data-ts="${x.k}" aria-selected="${x.k === tStage}">${E(TLAB[x.k])}</button>`).join("");
    $("#techFlow").innerHTML = FLOWS.map(([k, l]) => `<button type="button" role="tab" data-tf="${k}" aria-selected="${k === tFlow}">${E(l)}</button>`).join("");
    $("#techCard").innerHTML = `<article class="stage-card"><div class="st-h"><h3>${E(t.t)}</h3><span class="chip">${E(t.sub)}</span></div>
      <h4>${T("Wann", "When")}</h4><p>${E(t.when)}</p>
      <h4>${T("Die Idee", "The idea")}</h4><p>${E(t.idea)}</p>
      <div class="flowhl"><b>${E(FLOWS.find(f => f[0] === tFlow)[1])}:</b> ${E(t.flow[tFlow])}</div>
      <div class="st-grid"><div><h4>${T("Ausrüstung", "Gear")}</h4><p>${E(t.gear)}</p><h4>${T("Biss erkennen", "Spotting the take")}</h4><p>${E(t.bite)}</p></div>
      <div class="st-fish"><h4>${T("Typische Fehler", "Common mistakes")}</h4><ul>${t.err.map(x => `<li>${E(x)}</li>`).join("")}</ul>${t.extra ? `<h4>${T("Gut zu wissen", "Good to know")}</h4><p>${E(t.extra)}</p>` : ""}</div></div>
      <h4>${T("Muster", "Patterns")}</h4><div class="pillrow">${t.flies.map(recPill).join("")}</div>
      <h4>${T("Typische Insekten", "Typical insects")}</h4><div class="pillrow">${t.groups.map(pill).join("")}</div></article>`;
  }
  $("#tab-tech").innerHTML = `<div class="page-head"><h2>${T("Technik nach Stadium", "Technique by stage")}</h2><p>${T("Wähle das Insektenstadium und die Strömung: Du siehst, wie du die Fliege anbietest, woran du den Biss erkennst und welche Fehler du vermeidest.", "Choose the insect stage and the current: you’ll see how to present the fly, how to spot the take and which mistakes to avoid.")}</p></div>
    <h3 class="sub">${T("Stadium", "Stage")}</h3><div class="stagebar" id="techStage" role="tablist"></div>
    <h3 class="sub">${T("Strömung", "Current")}</h3><div class="stagebar" id="techFlow" role="tablist"></div>
    <div id="techCard"></div>
    <h3 class="sub">${T("Steigende Fische lesen", "Reading rising fish")}</h3><p class="hint">${T("Die Ringform ist ein Hinweis, kein Beweis: Ein sanftes Schlürfen kann Dun, Spinner, Emerger, Zuckmücke oder Ameise sein. Schau, was tatsächlich treibt.", "The rise form is a clue, not proof: a gentle sip can be a dun, spinner, emerger, midge or ant. Look at what is actually drifting.")}</p>
    <div class="cal-wrap"><table class="cmp"><thead><tr><th>${T("Das siehst du", "What you see")}</th><th>${T("Das frisst der Fisch", "What the fish is eating")}</th><th>${T("Das bietest du an", "What you offer")}</th></tr></thead><tbody>${RISES.map(r => `<tr>${r.map(c => `<td>${E(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  $("#tab-tech").addEventListener("click", e => {
    const a = e.target.closest("[data-ts]"); if (a) { tStage = a.dataset.ts; drawTech(); return; }
    const b = e.target.closest("[data-tf]"); if (b) { tFlow = b.dataset.tf; drawTech(); }
  });
  openDelegate($("#tab-tech")); drawTech();

  /* ---------- Gewässer lesen ---------- */
  let hab = "riffle";
  const diagram = () => `<svg viewBox="0 0 720 250" class="river" role="img" aria-label="${T("Schema eines Flussabschnitts mit Riffle, Run, Pool, Tailout, Kehrwasser, Prallufer und Krautbank", "Diagram of a river section with riffle, run, pool, tailout, eddy, cut bank and weed bed")}">
    <rect width="720" height="250" fill="#E9EFE6"/>
    <path d="M0 60 H720 V210 H0Z" fill="#B9D6E0"/>
    <g data-hab="riffle" class="hz"><rect x="0" y="60" width="150" height="150" fill="#9CC7D6"/><path d="M12 85l14-6 14 6 14-6 14 6 14-6 14 6 14-6M12 125l14-6 14 6 14-6 14 6 14-6 14 6 14-6M12 165l14-6 14 6 14-6 14 6 14-6 14 6 14-6" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/><circle cx="50" cy="105" r="7" fill="#8A8F85"/><circle cx="100" cy="150" r="8" fill="#8A8F85"/><circle cx="60" cy="185" r="6" fill="#8A8F85"/><text x="75" y="55" text-anchor="middle">Riffle</text></g>
    <g data-hab="run" class="hz"><rect x="150" y="60" width="170" height="150" fill="#A9CFDC"/><path d="M165 105h140M165 135h140M165 165h140" stroke="#fff" stroke-width="1.5" opacity=".7" fill="none"/><text x="235" y="55" text-anchor="middle">Run</text></g>
    <g data-hab="seam" class="hz"><path d="M150 135 C230 135 280 135 330 135" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" fill="none"/><text x="235" y="130" text-anchor="middle" fill="#124357">Seam</text></g>
    <g data-hab="pool" class="hz"><rect x="320" y="60" width="190" height="150" fill="#5E9DB5"/><text x="415" y="55" text-anchor="middle">Pool</text></g>
    <g data-hab="tail" class="hz"><rect x="510" y="60" width="90" height="150" fill="#C3DDE6"/><text x="555" y="55" text-anchor="middle">Tailout</text></g>
    <g data-hab="pocket" class="hz"><rect x="600" y="60" width="120" height="150" fill="#9CC7D6"/><circle cx="640" cy="105" r="10" fill="#8A8F85"/><circle cx="685" cy="150" r="11" fill="#8A8F85"/><circle cx="635" cy="185" r="9" fill="#8A8F85"/><text x="660" y="55" text-anchor="middle">${T("Taschenwasser", "Pocket water")}</text></g>
    <g data-hab="cut" class="hz"><rect x="320" y="210" width="190" height="30" fill="#8B6B3E"/><path d="M330 215l10 20M360 215l10 20M390 215l10 20M420 215l10 20M450 215l10 20M480 215l10 20" stroke="#5E4724" stroke-width="2"/><text x="415" y="206" text-anchor="middle" fill="#fff" font-size="12">${T("Prallufer", "Cut bank")}</text></g>
    <g data-hab="eddy" class="hz"><ellipse cx="270" cy="190" rx="38" ry="14" fill="#7FB1C4"/><path d="M245 190a25 9 0 1 1 50 0" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><text x="270" y="194" text-anchor="middle" font-size="12">${T("Kehrwasser", "Eddy")}</text></g>
    <g data-hab="weed" class="hz"><path d="M530 195c4-14 8-14 10 0M545 195c4-18 9-18 11 0M562 195c4-12 8-12 10 0" fill="none" stroke="#3E7D3A" stroke-width="3"/><text x="555" y="238" text-anchor="middle" font-size="12">${T("Kraut", "Weeds")}</text></g>
    <text x="10" y="20" font-size="12" fill="#3B4A41">${T("Fließrichtung →", "Flow direction →")}</text><path d="M110 16h60" stroke="#3B4A41" stroke-width="2" marker-end="url(#ar)"/>
    <defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#3B4A41"/></marker></defs>
  </svg>`;
  function drawHab() {
    const h = HABS.find(x => x.k === hab);
    $$("#habSvg .hz").forEach(g => g.classList.toggle("on", g.dataset.hab === hab));
    $("#habBtns").innerHTML = HABS.map(x => `<button type="button" class="pill ${x.k === hab ? "on" : ""}" data-hab="${x.k}" aria-pressed="${x.k === hab}">${E(x.t.split(" (")[0])}</button>`).join("");
    $("#habCard").innerHTML = `<article class="stage-card"><div class="st-h"><h3>${E(h.t)}</h3></div><p class="lead2">${E(h.look)}</p>
      <h4>${T("Warum hier Futter ist", "Why there’s food here")}</h4><p>${E(h.role)}</p>
      <div class="st-grid"><div><h4>${T("Wo der Fisch steht", "Where the fish holds")}</h4><p>${E(h.fish)}</p></div><div class="st-fish"><h4>${T("So fischst du es", "How to fish it")}</h4><p>${E(h.how)}</p></div></div>
      ${h.groups.length ? `<h4>${T("Typische Insekten", "Typical insects")}</h4><div class="pillrow">${h.groups.map(pill).join("")}</div>` : ""}</article>`;
  }
  $("#tab-read").innerHTML = `<div class="page-head"><h2>${T("Gewässer lesen", "Reading water")}</h2><p>${T("Ein Fisch braucht drei Dinge: Nahrung, Deckung und Strömungsschutz. Tippe auf einen Bereich im Schema und sieh, welche Insekten dort leben, wo der Fisch steht und wie du fischst.", "A fish needs three things: food, cover and shelter from the current. Tap an area in the diagram to see which insects live there, where the fish holds and how to fish it.")}</p></div>
    <div class="riverbox" id="habSvg">${diagram()}</div><p class="hint">${T("Schema, nicht maßstäblich. Tippe auf einen Bereich oder wähle unten.", "Diagram, not to scale. Tap an area or choose below.")}</p>
    <div class="pillrow" id="habBtns"></div><div id="habCard"></div>
    <h3 class="sub">${T("Die drei Regeln für die Standplatz-Suche", "The three rules for finding a lie")}</h3>
    <ul class="mistakes"><li>${T("Nahrung: Fische stehen dort, wo die Drift hereinkommt (Futterspur, Kanten, Kehrwasserlinien).", "Food: fish hold where the drift comes in (feeding lanes, seams, eddy lines).")}</li><li>${T("Deckung: Steine, Wurzeln, Tiefe, Überhänge. Große Fische stehen fast immer mit Schutz im Rücken.", "Cover: rocks, roots, depth, overhangs. Big fish almost always hold with protection at their back.")}</li><li>${T("Energie: Sie suchen langsames Wasser direkt neben schnellem, damit sie wenig Kraft verbrauchen und viel Nahrung erreichen.", "Energy: they look for slow water right next to fast water, so they spend little energy and reach plenty of food.")}</li></ul>`;
  $("#tab-read").addEventListener("click", e => {
    const b = e.target.closest("[data-hab]"); if (b) { hab = b.dataset.hab; drawHab(); if (b.closest("svg")) $("#habCard").scrollIntoView({block: "nearest", behavior: "smooth"}); }
  });
  openDelegate($("#tab-read")); drawHab();

  /* ---------- Wiki (Techniken): Wasserart antippen, Tipp bekommen ---------- */
  const HAB_COL = {riffle: "#9CC7D6", run: "#A9CFDC", pool: "#5E9DB5", tail: "#C3DDE6", eddy: "#7FB1C4", seam: "linear-gradient(90deg,#5E9DB5 50%,#C3DDE6 50%)", cut: "#8B6B3E", weed: "#3E7D3A", pocket: "#9CC7D6"};
  let spot = null;
  function drawSpot() {
    $("#spotList").innerHTML = HABS.map(h => {
      const [name, sub] = h.t.replace(")", "").split(" ("), on = h.k === spot;
      return `<li class="spot ${on ? "on" : ""}"><button type="button" class="spot-b" data-spot="${h.k}" aria-expanded="${on}">
        <i class="spot-sw" style="background:${HAB_COL[h.k]}"></i><span><b>${E(name)}</b>${sub ? `<em>${E(sub)}</em>` : ""}<small>${E(h.look)}</small></span><svg class="spot-ch" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        ${on ? `<div class="spot-tip"><p class="spot-how"><b>${T("So fischst du es:", "How to fish it:")}</b> ${E(h.how)}</p><p><b>${T("Wo der Fisch steht:", "Where the fish holds:")}</b> ${E(h.fish)}</p>
          ${h.groups.length ? `<div class="pillrow">${h.groups.map(pill).join("")}</div>` : ""}
          <button type="button" class="linkbtn" data-spotwiki="${h.k}">${T("Warum hier Futter ist, mit Schema im Wiki →", "Why there’s food here, with diagram in the wiki →")}</button></div>` : ""}</li>`;
    }).join("");
    $$("#spotSvg .hz").forEach(g => g.classList.toggle("on", g.dataset.hab === spot));
  }
  $("#tab-spot").innerHTML = `<div class="page-head"><h2>${T("Welche Wasserart hast du vor dir?", "What type of water are you looking at?")}</h2><p>${T("Such sie im Schema oder in der Liste und tippe drauf: Du bekommst sofort den Tipp.", "Find it in the diagram or in the list and tap it: you’ll get the tip right away.")}</p></div>
    <div class="riverbox" id="spotSvg">${diagram()}</div><p class="hint">${T("Schema eines Flussabschnitts, nicht maßstäblich.", "Diagram of a river section, not to scale.")}<span class="mob-only">${T(" Seitlich wischen für den ganzen Abschnitt.", " Swipe sideways to see the whole section.")}</span></p>
    <ul class="spotlist" id="spotList"></ul>`;
  $("#tab-spot").addEventListener("click", e => {
    const w = e.target.closest("[data-spotwiki]"); if (w) { hab = w.dataset.spotwiki; drawHab(); showTab("read"); return; }
    const z = e.target.closest("#spotSvg [data-hab]"); if (z) { spot = z.dataset.hab; drawSpot(); $(`#spotList [data-spot="${spot}"]`).closest(".spot").scrollIntoView({block: "start", behavior: "smooth"}); return; }
    const b = e.target.closest("[data-spot]"); if (!b) return;
    spot = spot === b.dataset.spot ? null : b.dataset.spot; drawSpot();
    if (spot) $(`#spotList [data-spot="${spot}"]`).closest(".spot").scrollIntoView({block: "start", behavior: "smooth"});
  });
  openDelegate($("#tab-spot")); drawSpot();

  /* ---------- Glossar ---------- */
  let gc = "Alle", gq = "";
  const cats = ["Alle", ...Array.from(new Set(WORDS.map(x => x[1])))];
  const GCAT = {"Alle": T("Alle", "All"), "Insekt": T("Insekt", "Insect"), "Fliege & Binden": T("Fliege & Binden", "Flies & tying"), "Technik": T("Technik", "Technique"), "Gewässer": T("Gewässer", "Water"), "Ausrüstung": T("Ausrüstung", "Gear")};
  const catLabel = c => GCAT[c] || c;
  const fold = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function drawGloss() {
    $("#glCats").innerHTML = cats.map(c => `<button type="button" class="chip-btn ${c === gc ? "on" : ""}" data-gc="${E(c)}">${E(catLabel(c))}</button>`).join("");
    const q = fold(gq.trim());
    const list = WORDS.filter(x => (gc === "Alle" || x[1] === gc) && (!q || fold(x[0] + " " + x[2]).includes(q))).sort((a, b) => a[0].localeCompare(b[0], LANG));
    $("#glCount").textContent = T(list.length + " Begriffe", list.length + (list.length === 1 ? " term" : " terms"));
    $("#glList").innerHTML = list.map(x => `<details class="gl"${q && list.length <= 8 ? " open" : ""}><summary>${E(x[0])}<span class="chip">${E(catLabel(x[1]))}</span></summary><p>${E(x[2])}</p></details>`).join("") || `<p class="empty">${T("Kein Begriff gefunden.", "No term found.")}</p>`;
  }
  $("#tab-gloss").innerHTML = `<div class="page-head"><h2>${T("Glossar", "Glossary")}</h2><p>${T("Die wichtigsten Begriffe aus Entomologie, Fliegenbinden, Technik und Gewässerkunde, durchsuchbar.", "The key terms from entomology, fly tying, technique and water types, searchable.")}</p></div>
    <div class="filterbar"><div class="fb-row"><label class="sr" for="glQ">${T("Begriff suchen", "Search terms")}</label><input type="search" id="glQ" placeholder="${T("Begriff suchen …", "Search terms …")}"></div><div class="fb-row pillrow" id="glCats"></div></div>
    <p class="hint" id="glCount"></p><div class="glossary" id="glList"></div>`;
  $("#glQ").addEventListener("input", e => { gq = e.target.value; drawGloss(); });
  $("#glCats").addEventListener("click", e => { const b = e.target.closest("[data-gc]"); if (b) { gc = b.dataset.gc; drawGloss(); } });
  drawGloss();
})();
