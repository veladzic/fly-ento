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
 {id:"pheasant-tail", name:"Pheasant Tail Nymph", type:T("Nymphe", "Nymph"), groups:["baetidae","leptophlebiidae","ephemerellidae"], hook:T("Nymphenhaken #12–18", "Nymph hook #12–18"), thread:T("braun 8/0", "brown 8/0"),
  parts:[[T("Schwanz", "Tail"),T("4–6 Fasern vom Fasanen-Schwanzfeder", "4–6 fibers from a pheasant tail feather")],[T("Körper", "Body"),T("Fasanenfasern, vorwärts gewickelt", "Pheasant fibers, wrapped forward")],[T("Rippung", "Rib"),T("Kupferdraht (fein), gegenläufig in engen Spiralen", "Copper wire (fine), counter-wrapped in tight spirals")],["Thorax",T("Pfauenfeder-Herl", "Peacock herl")],[T("Flügelscheide & Beine", "Wing case & legs"),T("Fasanenfasern, über den Thorax nach vorn gelegt, Enden bleiben als Beine", "Pheasant fibers pulled forward over the thorax, the tips remain as legs")],["Optional",T("Goldkugel oder Wolfram-Kugel vor dem Haken-Öhr", "Gold bead or tungsten bead at the hook eye")]],
  steps:[T("Haken einspannen, Faden am Hakenbogen anlegen, Kupferdraht einbinden.", "Clamp the hook in the vise, start the thread at the hook bend, tie in the copper wire."),T("5 Fasanenfasern (Spitzen als Schwanz, etwa Hakenschenkel-Länge) einbinden.", "Tie in 5 pheasant fibers (tips as the tail, about one hook-shank length)."),T("Fasern zusammendrehen und bis zur Thorax-Position vorwickeln, festbinden.", "Twist the fibers together, wrap them forward to the thorax position and tie them down."),T("Draht gegenläufig in engen Spiralen vorwickeln und festbinden.", "Counter-wrap the wire forward in tight spirals and tie it down."),T("Pfauenherl für den Thorax einbinden, wickeln; 3–4 Fasanenfasern für die Flügelscheide einbinden.", "Tie in peacock herl for the thorax and wrap it; tie in 3–4 pheasant fibers for the wing case."),T("Fasern über den Thorax nach vorn legen, abbinden, Enden als Beine zurückstehen lassen; Kopf, Abschlussknoten, Lack.", "Pull the fibers forward over the thorax, tie them down, leave the tips sticking back as legs; head, whip finish, head cement.")],
  tip:T("Dieses Rezept ist die Variante mit Pfauen-Thorax (Al Troth). Frank Sawyers Original kommt ohne Faden und ohne Pfau aus: nur feiner Kupferdraht und Fasanenfasern. Eine Wolfram-Kugel bringt die Fliege schnell zum Grund.", "This recipe is the version with a peacock thorax (Al Troth). Frank Sawyer’s original uses no thread and no peacock: just fine copper wire and pheasant fibers. A tungsten bead gets the fly to the bottom quickly.")},
 {id:"hares-ear", name:"Gold Ribbed Hare’s Ear", type:T("Nymphe", "Nymph"), groups:["ephemerellidae","heptageniidae","limnephilidae"], hook:T("Nymphenhaken #10–16", "Nymph hook #10–16"), thread:T("braun oder oliv 8/0", "brown or olive 8/0"),
  parts:[[T("Schwanz", "Tail"),T("Grannenhaare vom Hasenohr", "Guard hairs from a hare’s ear")],[T("Körper", "Body"),T("Hasenohr-Dubbing (ruppig)", "Hare’s ear dubbing (scruffy)")],[T("Rippung", "Rib"),T("Goldenes Oval-Tinsel", "Gold oval tinsel")],[T("Flügelscheide", "Wing case"),T("Stück Truthahn-Schwanzfeder, gelackt", "Section of turkey tail feather, lacquered")],["Thorax",T("Dubbing, mit Dubbingnadel aufgerauht", "Dubbing, picked out with a dubbing needle")]],
  steps:[T("Faden anlegen; Schwanz aus Hasenohr-Grannen einbinden.", "Start the thread; tie in a tail of hare’s ear guard hairs."),T("Tinsel einbinden, Dubbing locker auf den Faden drehen.", "Tie in the tinsel, twist dubbing loosely onto the thread."),T("Körper bis zum Thorax wickeln, Tinsel gegenläufig spiralen.", "Wrap the body up to the thorax, counter-spiral the tinsel."),T("Truthahnfeder-Stück als Flügelscheide einbinden.", "Tie in the turkey feather section as the wing case."),T("Thorax dubben, Flügelscheide nach vorn legen und festbinden.", "Dub the thorax, pull the wing case forward and tie it down."),T("Thorax mit einer Nadel aufrauen: die „Beine“ machen die Fliege lebendig.", "Pick out the thorax with a needle: the “legs” bring the fly to life.")],
  tip:T("Die ruppige Silhouette imitiert sowohl Eintags- als auch Köcherfliegenlarven.", "The scruffy silhouette imitates both mayfly and caddisfly larvae.")},
 {id:"adams", name:"Adams", type:T("Trockenfliege", "Dry fly"), groups:["baetidae","ephemerellidae","leptophlebiidae"], hook:T("Trockenfliegenhaken #12–18", "Dry fly hook #12–18"), thread:T("grau 8/0", "gray 8/0"),
  parts:[[T("Schwanz", "Tail"),T("Hechelfasern, Grizzly und Braun gemischt", "Hackle fibers, grizzly and brown mixed")],[T("Flügel", "Wing"),T("Zwei Grizzly-Hechelspitzen, aufrecht", "Two grizzly hackle tips, upright")],[T("Körper", "Body"),T("Graues Dubbing (Bisamratte)", "Gray dubbing (muskrat)")],[T("Hechel", "Hackle"),T("Braun und Grizzly, zusammen gewickelt", "Brown and grizzly, wrapped together")]],
  steps:[T("Faden anlegen, Flügel-Hechelspitzen auf dem Schenkel einbinden und aufrichten.", "Start the thread, tie in the hackle-tip wings on the shank and stand them upright."),T("Schwanz aus gemischten Hechelfasern einbinden.", "Tie in a tail of mixed hackle fibers."),T("Zwei Hechelfedern (braun und grizzly) hinter dem Flügel einbinden.", "Tie in two hackle feathers (brown and grizzly) behind the wing."),T("Dubbing auf den Faden drehen und den Körper formen.", "Twist dubbing onto the thread and form the body."),T("Beide Hecheln gemeinsam vor und hinter dem Flügel wickeln, abbinden.", "Wrap both hackles together in front of and behind the wing, tie off."),T("Kopf formen und Abschlussknoten.", "Form the head and whip finish.")],
  tip:T("Der Klassiker unter den Allround-Trockenfliegen: imitiert Eintagsfliegen und Köcherfliegen in vielen Größen.", "The classic all-round dry fly: imitates mayflies and caddisflies in many sizes.")},
 {id:"elk-hair-caddis", name:"Elk Hair Caddis", type:T("Trockenfliege", "Dry fly"), groups:["limnephilidae","hydropsychidae","brachycentridae","sericostomatidae"], hook:T("Trockenfliegenhaken #10–18", "Dry fly hook #10–18"), thread:T("braun oder oliv 8/0", "brown or olive 8/0"),
  parts:[[T("Körper", "Body"),T("Hasenohr- oder Kunstdubbing (tan, oliv)", "Hare’s ear or synthetic dubbing (tan, olive)")],[T("Hechel", "Hackle"),T("Braun, durch den ganzen Körper palmiert", "Brown, palmered through the whole body")],[T("Rippung", "Rib"),T("Feiner Golddraht, durch die Hechel gewickelt", "Fine gold wire, wrapped through the hackle")],[T("Flügel", "Wing"),T("Elkhaar, natürliche Farbe, dachförmig", "Elk hair, natural color, tent-shaped")]],
  steps:[T("Faden anlegen, feinen Golddraht und Hechel am Hakenbogen einbinden.", "Start the thread, tie in fine gold wire and the hackle at the hook bend."),T("Körper dubben bis kurz hinter das Öhr.", "Dub the body to just behind the eye."),T("Hechel vorwärts palmieren und abbinden.", "Palmer the hackle forward and tie it off."),T("Draht gegenläufig durch die Hechel wickeln und abbinden.", "Counter-wrap the wire through the hackle and tie it off."),T("Elkhaar auslesen, Spitzen ausrichten und als Flügel über den Körper binden.", "Clean the elk hair, even the tips and tie it in over the body as the wing."),T("Überstehende Haare knapp hinter dem Öhr abschneiden, Kopf mit Lack.", "Trim the excess hair just behind the eye, cement the head.")],
  tip:T("Schwimmt auch im Wellengang hervorragend. Zupfen oder „Skaten“ löst oft aggressive Bisse aus.", "Floats very well even in choppy water. Twitching or “skating” it often triggers aggressive takes.")},
 {id:"zebra-midge", name:"Zebra Midge", type:T("Emerger / Puppe", "Emerger / Pupa"), groups:["midge_pupa","midge_larva"], hook:T("Gebogener Nymphenhaken #16–20", "Curved nymph hook #16–20"), thread:T("schwarz 8/0 oder 70 Den", "black 8/0 or 70 denier"),
  parts:[[T("Körper", "Body"),T("Fadenkörper, glatt und eng gewickelt", "Thread body, smooth and tightly wrapped")],[T("Rippung", "Rib"),T("Feiner Silberdraht", "Fine silver wire")],[T("Kopf", "Head"),T("Silber- oder Wolframkugel", "Silver or tungsten bead")]],
  steps:[T("Kugel auf den Haken schieben, Haken einspannen, Faden hinter der Kugel anlegen.", "Slide the bead onto the hook, clamp the hook, start the thread behind the bead."),T("Silberdraht am Hakenbogen einbinden.", "Tie in the silver wire at the hook bend."),T("Faden dünn und eng bis zum Bogen wickeln und glatt zurück.", "Wrap the thread thin and tight to the bend and smoothly back."),T("Silberdraht in engen Spiralen vorwärts wickeln, abbinden.", "Wrap the silver wire forward in tight spirals, tie it off."),T("Abschlussknoten, Lack auf den Körper.", "Whip finish, cement on the body.")],
  tip:T("Farben: schwarz, rot, olive. Im Stillwasser langsam einziehen oder hängend unter einer Pose.", "Colors: black, red, olive. In stillwater retrieve slowly or hang it under an indicator.")},
 {id:"griffiths-gnat", name:"Griffith’s Gnat", type:T("Trockenfliege", "Dry fly"), groups:["midge_adult"], hook:T("Trockenfliegenhaken #18–24", "Dry fly hook #18–24"), thread:T("schwarz 8/0", "black 8/0"),
  parts:[[T("Körper", "Body"),T("Pfauenfeder-Herl", "Peacock herl")],[T("Hechel", "Hackle"),T("Grizzly, palmiert und dicht gewickelt", "Grizzly, palmered and densely wrapped")]],
  steps:[T("Faden anlegen, Grizzly-Hechel am Hakenbogen einbinden.", "Start the thread, tie in the grizzly hackle at the hook bend."),T("Pfauenherl einbinden und zum Körper wickeln.", "Tie in the peacock herl and wrap it into a body."),T("Hechel vorwärts palmieren, abbinden, Rest abschneiden.", "Palmer the hackle forward, tie it off, trim the excess."),T("Kopf formen, Abschlussknoten.", "Form the head, whip finish.")],
  tip:T("Imitiert Mückenklumpen („Cluster“) – ideal bei steigenden Fischen, aber ohne erkennbaren Schlupf.", "Imitates clumps of midges (“clusters”) – ideal when fish are rising but there is no visible hatch.")},
 {id:"klinkhamer", name:"Klinkhamer Special", type:T("Emerger / Puppe", "Emerger / Pupa"), groups:["ephemerellidae","baetidae","ephemeridae"], hook:T("Gebogener Klinkhamer-Haken #10–18", "Curved Klinkhamer hook #10–18"), thread:T("hellbraun oder grau 8/0", "light brown or gray 8/0"),
  parts:[["Abdomen",T("Dubbing in Oliv, Tan oder Grau", "Dubbing in olive, tan or gray")],[T("Flügel / Aufbau", "Wing / post"),T("Polypropylen-Garn, aufrecht als „Post“", "Polypropylene yarn, upright as a “post”")],["Thorax",T("Pfauenherl", "Peacock herl")],[T("Hechel", "Hackle"),T("Grizzly oder Braun, um den Post gewickelt", "Grizzly or brown, wrapped around the post")]],
  steps:[T("Haken einspannen, Faden anlegen, Garn für den Post einbinden und aufrichten.", "Clamp the hook, start the thread, tie in the yarn for the post and stand it upright."),T("Faden am Post umwickeln, bis er senkrecht steht.", "Wrap thread around the post until it stands vertical."),T("Abdomen aus Dubbing formen und bis zum Post führen.", "Form the abdomen from dubbing and bring it up to the post."),T("Hechel am Post einbinden, Pfauenherl für den Thorax wickeln.", "Tie in the hackle at the post, wrap peacock herl for the thorax."),T("Hechel um den Post wickeln (Parachute), mit Faden abbinden.", "Wrap the hackle around the post (parachute), tie it off with thread.")],
  tip:T("Der Hinterleib hängt im Film, die Hechel trägt die Fliege – das macht den Klinkhamer zu einem sehr guten Emerger-Muster.", "The abdomen hangs in the film while the hackle carries the fly – that makes the Klinkhamer a very good emerger pattern.")},
 {id:"cdc-spinner", name:"CDC Spent Spinner", type:T("Trockenfliege", "Dry fly"), groups:["caenidae","leptohyphidae","baetidae"], hook:T("Trockenfliegenhaken #14–22", "Dry fly hook #14–22"), thread:T("braun oder grau 8/0", "brown or gray 8/0"),
  parts:[[T("Schwanz", "Tail"),T("Microfibbets oder Zelfasern, gespreizt", "Microfibbets or Zel fibers, split")],[T("Körper", "Body"),T("Faden oder feines Dubbing, rötlich-braun", "Thread or fine dubbing, reddish brown")],[T("Flügel", "Wing"),T("CDC-Federn, nach beiden Seiten gespreizt („spent“)", "CDC feathers, splayed out to both sides (“spent”)")],["Thorax",T("Feines Dubbing", "Fine dubbing")]],
  steps:[T("Faden anlegen, Schwanzfasern am Bogen einbinden (V-förmig spreizen).", "Start the thread, tie in the tail fibers at the bend (split them in a V)."),T("Körper aus Faden oder dünnem Dubbing wickeln.", "Wrap the body from thread or thin dubbing."),T("CDC-Federn quer über den Haken binden, sodass sie flach nach beiden Seiten abstehen.", "Tie the CDC feathers across the hook so they stick out flat to both sides."),T("Mit etwas Dubbing den Thorax formen und Kopf abbinden.", "Form the thorax with a little dubbing and tie off the head.")],
  tip:T("Imitiert den erschöpften Spinner im Film: ideal für den abendlichen Spinnerfall.", "Imitates the spent spinner in the film: ideal for the evening spinner fall.")},
 {id:"san-juan-worm", name:"San Juan Worm", type:T("Nymphe", "Nymph"), groups:["midge_larva"], hook:T("Nymphenhaken #10–14", "Nymph hook #10–14"), thread:T("rot oder rosa 6/0", "red or pink 6/0"),
  parts:[[T("Körper", "Body"),T("Chenille (Ultra Chenille) in Rot, Rosa, Fleisch oder Oliv", "Chenille (Ultra Chenille) in red, pink, flesh or olive")]],
  steps:[T("Haken einspannen, Faden anlegen.", "Clamp the hook, start the thread."),T("Chenille oben auf den Hakenschenkel legen und am Hakenbogen sowie hinter dem Öhr festbinden; beide Enden stehen über.", "Lay the chenille on top of the hook shank and tie it down at the bend and behind the eye; both ends stick out."),T("Enden der Chenille mit der Flamme anschmelzen oder kürzen.", "Singe the chenille ends with a flame or trim them.")],
  tip:T("Besonders nach Regen und Hochwasser, wenn Würmer ausgeschwemmt werden. Auch ein guter Dropper.", "Especially after rain and high water, when worms get washed out. Also a good dropper.")},
 {id:"woolly-bugger", name:"Woolly Bugger", type:"Streamer", groups:["anisoptera","leech","sialidae","dytiscidae"], hook:T("3xl Streamerhaken #6–10", "3xl streamer hook #6–10"), thread:T("schwarz 6/0", "black 6/0"),
  parts:[[T("Schwanz", "Tail"),T("Marabou, schwarz oder oliv", "Marabou, black or olive")],[T("Körper", "Body"),"Chenille"],[T("Hechel", "Hackle"),T("Sattelhechel, palmiert", "Saddle hackle, palmered")],[T("Rippung", "Rib"),T("Draht, durch die Hechel gewickelt", "Wire, wrapped through the hackle")],["Optional",T("Bleidraht oder Kugel für Gewicht", "Lead wire or bead for weight")]],
  steps:[T("Haken einspannen; Bleidraht oder Kugel optional anbringen.", "Clamp the hook; optionally add lead wire or a bead."),T("Marabou als Schwanz (etwa Hakenschenkel-Länge) einbinden.", "Tie in marabou as the tail (about one hook-shank length)."),T("Hechel und Draht einbinden, Chenille einbinden und vorwärts wickeln.", "Tie in hackle and wire, tie in the chenille and wrap it forward."),T("Hechel palmiert vorwickeln und mit Draht gegenläufig sichern.", "Palmer the hackle forward and secure it with counter-wrapped wire."),T("Kopf formen, Abschlussknoten.", "Form the head, whip finish.")],
  tip:T("Vielseitigstes Muster: Egel, Libellenlarve, Fischchen. Farben Schwarz, Oliv und Braun decken fast alles ab.", "The most versatile pattern: leech, dragonfly nymph, baitfish. Black, olive and brown cover almost everything.")},
 {id:"stimulator", name:"Stimulator", type:T("Trockenfliege", "Dry fly"), groups:["perlidae","pteronarcyidae","perlodidae"], hook:T("3xl Trockenfliegenhaken #6–12", "3xl dry fly hook #6–12"), thread:T("orange oder gelb 6/0", "orange or yellow 6/0"),
  parts:[[T("Schwanz", "Tail"),T("Elkhaar", "Elk hair")],[T("Körper", "Body"),T("Dubbing in Gelb oder Orange, mit Hechel palmiert", "Dubbing in yellow or orange, palmered with hackle")],[T("Rippung", "Rib"),T("Draht", "Wire")],[T("Flügel", "Wing"),T("Elkhaar", "Elk hair")],[T("Hechel", "Hackle"),T("Grizzly und Braun, vorn gewickelt", "Grizzly and brown, wrapped at the front")],["Thorax",T("Dubbing, orange oder amber", "Dubbing, orange or amber")]],
  steps:[T("Faden anlegen, Elkhaar als Schwanz einbinden.", "Start the thread, tie in elk hair as the tail."),T("Hechel und Draht einbinden, Körper dubben und die Hechel palmieren.", "Tie in hackle and wire, dub the body and palmer the hackle."),T("Elkhaar als Flügel einbinden.", "Tie in elk hair as the wing."),T("Zweite Hechel einbinden, Thorax dubben, Hechel wickeln.", "Tie in a second hackle, dub the thorax, wrap the hackle."),T("Kopf und Abschlussknoten.", "Head and whip finish.")],
  tip:T("Sehr gut sichtbar und schwimmt hoch: Basis für große Steinfliegen und als Indikator vor einer Nymphe.", "Very visible and floats high: a base pattern for large stoneflies and an indicator above a nymph.")},
 {id:"foam-ant", name:"Foam Ant", type:"Terrestrial", groups:["lasius","formica","camponotus","alate"], hook:T("Trockenfliegenhaken #14–18", "Dry fly hook #14–18"), thread:T("schwarz 8/0", "black 8/0"),
  parts:[[T("Hinterleib", "Abdomen"),T("Schaumstoff (2 mm), zwei Segmente", "Foam (2 mm), two segments")],[T("Hechel", "Hackle"),T("Schwarz, kurz, als Beine", "Black, short, as legs")],[T("Flügel", "Wing"),T("Optional: wenige weiße Fasern oder CDC", "Optional: a few white fibers or CDC")]],
  steps:[T("Haken einspannen, Schaumstoffstreifen am Hakenbogen einbinden.", "Clamp the hook, tie in a foam strip at the hook bend."),T("Faden bis zur Hakenmitte führen, Schaum über den Faden legen und für das erste Segment binden.", "Bring the thread to the middle of the hook, lay the foam over the thread and tie it down for the first segment."),T("Faden zum Thorax führen, Hechel einbinden und wickeln.", "Bring the thread to the thorax, tie in the hackle and wrap it."),T("Schaum nach vorn legen, abbinden, Rest abschneiden.", "Pull the foam forward, tie it down, trim the excess.")],
  tip:T("Eine Ameise sinkt im Film leicht ein: ein kleines Segment unter dem Film und den Rest darüber schwimmen lassen.", "An ant sits slightly down in the film: let one small segment ride under the film and the rest float above it.")},
 {id:"partridge-orange", name:"Partridge & Orange", type:T("Nass / Soft Hackle", "Wet / Soft Hackle"), groups:["leuctridae","baetidae","hydropsychidae"], hook:T("Nassfliegenhaken #12–16", "Wet fly hook #12–16"), thread:T("orange (Seidenfaden oder 8/0)", "orange (silk thread or 8/0)"),
  parts:[[T("Körper", "Body"),T("Orange Faden, ganz dünn", "Orange thread, very thin")],[T("Hechel", "Hackle"),T("Rebhuhn-Feder (Partridge), 1,5 Windungen", "Partridge feather, 1.5 turns")]],
  steps:[T("Faden anlegen, Körper aus Faden bis kurz hinter das Öhr wickeln.", "Start the thread, wrap a thread body to just behind the eye."),T("Rebhuhnfeder mit der Spitze nach vorn einbinden.", "Tie in the partridge feather with the tip pointing forward."),T("Feder 1–2 Mal wickeln, Fasern nach hinten streichen.", "Wrap the feather 1–2 times, stroke the fibers back."),T("Abbinden, Kopf formen und Abschlussknoten.", "Tie off, form the head and whip finish.")],
  tip:T("Als Dropper „schwingen“ lassen: imitiert aufsteigende Puppen und ertrunkene Insekten.", "Let it “swing” as a dropper: imitates rising pupae and drowned insects.")},
 {id:"sparkle-pupa", name:"Sparkle Pupa", type:T("Emerger / Puppe", "Emerger / Pupa"), groups:["hydropsychidae","limnephilidae","brachycentridae"], hook:T("Nymphen- oder Trockenfliegenhaken #12–16", "Nymph or dry fly hook #12–16"), thread:T("braun oder oliv 8/0", "brown or olive 8/0"),
  parts:[[T("Unterkörper", "Underbody"),T("Antron-Dubbing, oliv", "Antron dubbing, olive")],[T("Überkörper", "Overbody"),T("Antron-Garn, durchsichtig", "Antron yarn, translucent")],[T("Flügel", "Wing"),T("Hirschhaar oder Elkhaar, kurz", "Deer hair or elk hair, short")],[T("Kopf", "Head"),T("Dubbing, braun", "Dubbing, brown")]],
  steps:[T("Haken einspannen, Faden anlegen, Antron-Dubbing zu einem Unterkörper formen.", "Clamp the hook, start the thread, form an underbody from Antron dubbing."),T("Antron-Garn einbinden und als Hülle über den Körper legen.", "Tie in Antron yarn and pull it over the body as a sheath."),T("Kurze Hirschhaar-Flügel an der Oberseite einbinden.", "Tie in a short deer hair wing on top."),T("Kopf aus Dubbing, Abschlussknoten.", "Dubbed head, whip finish.")],
  tip:T("Gary LaFontaines Idee: die Luftbläschen am Körper der aufsteigenden Puppe werden durch das Antron nachgebildet.", "Gary LaFontaine’s idea: the Antron imitates the air bubbles on the body of the rising pupa.")}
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
  const tipLine = g => `<p class="tp">${esc(g.tip)}</p>`;
  const buttons = g => `<div class="btnrow"><button class="btn" type="button" data-open="${g.id}">${T("Details &amp; Untergruppen", "Details &amp; subgroups")}</button><button class="btn" type="button" data-tipcalc="${evenHook(g)}">${T("Tippet berechnen", "Calculate tippet")}</button>${(RECIPE_BY_GROUP[g.id] || []).slice(0, 2).map(r => `<button class="btn" type="button" data-rec="${r.id}">${T("Rezept", "Recipe")}: ${esc(r.name)}</button>`).join("")}</div>`;
  function render() {
    f.tv.textContent = f.temp.value + " °C";
    const res = ALL.map(score).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 8);
    const sum = $("#nowSum"), grid = $("#nowGrid");
    if (!res.length) { sum.innerHTML = `<div class="empty">${T("Keine passenden Gruppen – Filter lockern.", "No matching groups – loosen the filters.")}</div>`; grid.innerHTML = ""; return; }
    const top = res[0].g, max = res[0].s, mid = hookMid(top);
    sum.innerHTML = `<article class="reco"><div class="reco-k">${T("Beste Wahl", "Best pick")}</div>
      <h3>${esc(top.de)} <span class="mono">${esc(top.lat)}</span></h3>
      <div class="tiles"><div><b>${esc(hookTxt(top))}</b><span>${T("Hakengröße", "Hook size")}</span></div><div><b>${xFor(mid)}X</b><span>Tippet</span></div><div><b>${esc(top.flies[0])}</b><span>${T("Muster", "Pattern")}</span></div><div><b>${esc(top.day)}</b><span>${T("Beste Zeit", "Best time")}</span></div></div>
      <div class="chiprow">${res[0].why.map(w => `<span class="chip">${esc(w[0])}: ${esc(w[1])}</span>`).join("")}</div>
      ${tipLine(top)}${buttons(top)}</article>`;
    grid.innerHTML = `<h3 class="sub">${T("Weitere Kandidaten", "Other candidates")}</h3>` + res.slice(1).map((r, i) => { const g = r.g;
      return `<details class="rowc"><summary><span class="rk">${i + 2}</span><span class="rn"><b>${esc(g.de)}</b><i class="mono">${esc(g.lat)}</i></span><span class="rb"><i style="width:${Math.max(8, r.s / max * 100)}%"></i></span><span class="rh mono">${esc(hookTxt(g))}</span></summary>
      <div class="rowc-in"><div class="chiprow">${r.why.map(w => `<span class="chip">${esc(w[0])}: ${esc(w[1])}</span>`).join("")}</div>
      <p>Tippet ~${xFor(hookMid(g))}X · ${T("Muster", "Patterns")}: ${g.flies.map(esc).join(", ")}</p>${tipLine(g)}${buttons(g)}</div></details>`; }).join("");
  }
  $("#finder").addEventListener("input", render);
  $("#fReset").addEventListener("click", () => { ["fWater", "fTime", "fWeather"].forEach(id => setSeg(id, "")); f.temp.value = 10; monthOpts(f.m); f.h.value = "N"; f.r.value = ""; f.temp.dispatchEvent(new Event("input", {bubbles: true})); });
  $("#tab-now").addEventListener("click", e => {
    const b = e.target.closest("[data-open]"); if (b) return openGroup(b.dataset.open);
    const t = e.target.closest("[data-tipcalc]"); if (t) { $("#tcHook").value = t.dataset.tipcalc; $("#tcHook").dispatchEvent(new Event("input", {bubbles: true})); showTab("tip"); }
  });
  window._renderFinder = render; render();
})();

/* ---------- Binderezepte ---------- */
(function recipes() {
  const types = ["Alle", ...new Set(RECIPES.map(r => r.type))];
  let cur = "Alle", q = "";
  const drawChips = () => $("#recFilter").innerHTML = types.map(t => `<button class="chip-btn${t === cur ? " on" : ""}" data-t="${esc(t)}">${esc(t === "Alle" ? T("Alle", "All") : t)}</button>`).join("");
  const card = r => `<details class="rec" id="r-${r.id}"><summary><span class="chip">${esc(r.type)}</span><b>${esc(r.name)}</b><span class="hint">${esc(r.hook)}</span><span class="imit">${T("für", "for")}: ${r.groups.map(id => esc(GROUP_BY_ID[id].de)).join(", ")}</span></summary>
   <div class="rec-in"><div><h4>${T("Material · Faden", "Materials · Thread")}: ${esc(r.thread)}</h4><dl class="parts">${r.parts.map(p => `<div><dt>${esc(p[0])}</dt><dd>${esc(p[1])}</dd></div>`).join("")}</dl></div>
   <div><h4>${T("Bindeschritte", "Tying steps")}</h4><ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>
   <p class="tp"><b>${T("Tipp", "Tip")}:</b> ${esc(r.tip)}</p>
   <div class="pillrow">${r.groups.map(id => `<button type="button" class="pill" data-open="${id}">${esc(GROUP_BY_ID[id].de)}</button>`).join("")}</div></div></details>`;
  const draw = () => { drawChips(); const list = RECIPES.filter(r => (cur === "Alle" || r.type === cur) && (!q || (r.name + r.type + r.groups.map(id => GROUP_BY_ID[id].de).join(" ")).toLowerCase().includes(q)));
    $("#recGrid").innerHTML = list.map(card).join("") || `<p class="empty">${T("Kein Rezept gefunden.", "No recipe found.")}</p>`; };
  $("#recFilter").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { cur = b.dataset.t; draw(); } });
  $("#recQ").addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); draw(); });
  $("#recGrid").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); });
  draw();
  const _og = openGroup;
  openGroup = function (id) {
    _og(id);
    const list = RECIPE_BY_GROUP[id]; if (!list) return;
    const acts = $("#dlgBody .actions"); if (!acts) return;
    acts.insertAdjacentHTML("beforebegin", `<h4>${T("Binderezepte", "Tying recipes")}</h4><div class="pillrow">${list.map(r => `<button type="button" class="pill" data-rec="${r.id}">${esc(r.name)}</button>`).join("")}</div>`);
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-rec]"); if (!b) return;
    if (!$("#dlg").classList.contains("hidden")) closeDlg();
    cur = "Alle"; q = ""; $("#recQ").value = ""; draw(); showTab("rec");
    const el = document.getElementById("r-" + b.dataset.rec); if (el) { el.open = true; el.scrollIntoView({block: "start"}); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1800); }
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
  const inch = mm => decSep("0.") + String(Math.round(mm / .0254)).padStart(3, "0") + "″";
  /* Tragkraft in lb: Orvis-Tabellenwert, sonst grob aus dem Durchmesser geschätzt (mit „ca.“) */
  const rowOf = mm => X.concat(THICK.map(([d, lb, hk]) => [null, d, lb, hk])).find(r => Math.abs(r[1] - mm) < .006);
  const lbOf = mm => { const r = rowOf(mm); if (r) return num(r[2]); const lb = 2.2046 * (mm <= .28 ? 97.8 * mm * mm : 7 * Math.pow(mm / .28, 1.6)); return T("ca. ", "approx. ") + (lb < 10 ? nf(lb, 1) : Math.round(lb)); };
  const dTxt = mm => `${nf(mm, mm < .1 ? 3 : 2)} mm`;
  const xlbP = p => (p.xTxt || xOf(p.d)) + (p.nolb ? "" : ` · ${p.lb || lbOf(p.d)} lb`);
  const ftS = f => (f % 1 ? nf(f, 1) : String(f)) + " ft";
  const lenS = p => p.unk ? T("variabel", "variable") : p.len >= 1 ? nf(p.len, 1) + " m" : cm(p.len) + " cm";
  const XT = THICK.map(([d, lb, hk]) => [xOf(d), d, lb, hk]).concat(X.map(([x, d, lb, hk]) => [x + "X", d, lb, hk]));
  $("#xTable").innerHTML = `<thead><tr><th>${T("Stärke", "Size")}</th><th>${T("Durchmesser", "Diameter")}</th><th>${T("Tragkraft Nylon", "Breaking strength (nylon)")}</th><th>${T("Fliegengrößen", "Fly sizes")}</th></tr></thead><tbody>${XT.map(([x, d, lb, hk]) => `<tr><td>${x}</td><td>${dTxt(d)}<br><small class="xlb">${inch(d)}</small></td><td>${num(lb)} lb<br><small class="xlb">${nf(lb / 2.2046, 1)} kg</small></td><td>${hk}</td></tr>`).join("")}</tbody><tfoot><tr><td colspan="4" class="hint">${T(`Durchmesser genormt: 0X = 0,011″, je X 0,001″ dünner. Tragkraft und Fliegengrößen aus der <a href="https://howtoflyfish.orvis.com/how-to-articles/tippet-chart/" target="_blank" rel="noopener">Orvis-Tippet-Tabelle</a> (SuperStrong-Nylon); andere Hersteller weichen ab, z. B. RIO Powerflex 4X 2,9 kg. Dicker als 0X nennt Orvis nur den Durchmesser; Cortland schreibt 01X = 0,012″, 02X = 0,013″, andere zählen anders.`, `Standardized diameters: 0X = 0.011″, each X 0.001″ thinner. Breaking strength and fly sizes from the <a href="https://howtoflyfish.orvis.com/how-to-articles/tippet-chart/" target="_blank" rel="noopener">Orvis tippet chart</a> (SuperStrong nylon); other manufacturers differ, e.g. RIO Powerflex 4X 2.9 kg. For sizes thicker than 0X, Orvis lists only the diameter; Cortland labels 01X = 0.012″, 02X = 0.013″, others count differently.`)}</td></tr></tfoot>`;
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
    olsenMicro: [T("Video: Mikro-Vorfach im Wettkampf (2025)", "Video: Micro leader in competition (2025)"),"https://www.youtube.com/watch?v=R5q7AQVf5bg"],
    tbIndy: ["Troutbitten: Your Indicator Is Too Big (2022)", "https://troutbitten.com/2022/11/11/your-indicator-is-too-big-2/"],
    rosen: [T("Tom Rosenbauer bei MidCurrent (2017)", "Tom Rosenbauer at MidCurrent (2017)"), "https://midcurrent.com/?p=28279"],
    orvisDepth: [T("Orvis: Indikator auf die richtige Tiefe", "Orvis: Setting your indicator to the correct depth"),"https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/4-indicators-and-dry-droppers/1401-10-how-to-set-your-indicator-to-the-correct-depth"],
    orvisStrike: [T("Orvis: Bisse erkennen", "Orvis: Detecting strikes"),"https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/325-detecting-strikes"]
  };

  /* Aufbau je Vorfach-Typ: Teile mit Länge in m, Durchmesser in mm */
  function spec(type, o) {
    const mmTip = o.row[1], parts = [], notes = [], note = (t, s) => notes.push([t, s]);
    const ring = {n: T("Tippetring", "Tippet ring"), kind: "ring", len: 0, d: 0, sz: "2 mm", mat: T("Tippetring 2 mm", "Tippet ring 2 mm")};
    const IN = .0254, tMat = x => o.mat === "fc" ? `${x}X Fluorocarbon` : T(`${x}X weiches Nylon`, `${x}X soft nylon`);
    /* Trockenfliege und Indikator: Formeln mit höchstens 4 Knoten aus LeaderCalc (Global FlyFisher). Längen in Zoll, Durchmesser in Zoll. */
    const sec = (lenIn, dIn, c, n, extra = {}) => ({n, len: lenIn * IN, d: dIn * 25.4, nolb: true, c, mat: T(`Monofil ${inch(dIn * 25.4)} (${nf(dIn * 25.4, 2)} mm)`, `Monofilament ${inch(dIn * 25.4)} (${nf(dIn * 25.4, 2)} mm)`), ...extra});
    const chain = ps => ps.map(p => `${inch(p.d)} ${p.len >= 1 ? nf(p.len, 2) + " m" : cm(p.len) + " cm"}`).join(" → ");
    const KNOT = ps => { const j = ps.slice(1).filter((p, i) => ps[i].d - p.d > .0021 * 25.4).length;
      return T(`${j === 1 ? "Ein Übergang ist" : j + " Übergänge sind"} größer als 0,002″ (0,05 mm). Dort den Chirurgenknoten nehmen: Er verbindet auch sehr unterschiedliche Durchmesser und ist stark und schnell gebunden, aber nicht so glatt. Der Blutknoten ist nur für Stücke gedacht, die höchstens 0,002″ auseinanderliegen.`,
        `${j === 1 ? "One step down is" : j + " steps down are"} larger than 0.002″ (0.05 mm). Use the surgeon’s knot there: it joins even very different diameters and is strong and quick to tie, but not as smooth. The blood knot is meant only for pieces no more than 0.002″ apart.`); };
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
      D.forEach((d, i) => parts.push(sec(L[i], d, i === 0 ? "base" : "mid", i === 0 ? T(`Basis ${inch(d * 25.4)}`, `Butt ${inch(d * 25.4)}`) : inch(d * 25.4))));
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
      note("aufbau", min ? T("Gedacht für die frei treibende Trockenfliege (Dead Drift). Bei 3X bis 5X sind es nur drei Teile; für 6X und 7X kommt ein Zwischenstück 0,007″ dazu.", "Designed for the free-drifting dry fly (dead drift). For 3X to 5X there are only three sections; for 6X and 7X an intermediate section of 0.007″ is added.")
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
      parts.push(sec(lb, .012, "base", T("Basis 0,012″", "Butt 0.012″")));
      parts.push(sec(lm, .011, "mid", T("Mittelteil 0,011″", "Midsection 0.011″"), {indOn: true, indAt: 1 - Math.min(mid, Math.max(0, pos)) / mid, indTxt: T("● Indikator", "● Indicator"), fly: n === 2 ? "drop" : undefined}));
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
      note("fliegen", n === 2 ? T("Zwei Fliegen: Den Knoten Mittelteil–Tippet als doppelten Chirurgenknoten binden und ein Ende als Seitenarm von 10–15 cm (4–6″) stehen lassen. So bleibt es bei zwei Knoten, und die Fliegen hängen gut 50 cm auseinander.",
          "Two flies: tie the midsection–tippet knot as a double surgeon’s knot and leave one end as a dropper tag of 10–15 cm (4–6″). That keeps it at two knots, and the flies hang a good 50 cm apart.")
        : T("Für eine zweite Fliege den Knoten Mittelteil–Tippet als doppelten Chirurgenknoten binden und ein Ende als Seitenarm von 10–15 cm stehen lassen; das kostet keinen zusätzlichen Knoten.",
          "For a second fly, tie the midsection–tippet knot as a double surgeon’s knot and leave one end as a dropper tag of 10–15 cm; this costs no extra knot."));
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
      note("aufbau", T("Aufbau: Hi-Viz-Monofil mit wenig Memory, z. B. Amnesia 10 lb (0,31 mm), dann klares oder grünes Maxima 0,25 mm, etwa 3 ft, das ist ungefähr Brustmitte bis ausgestreckte Hand, dann ein zweifarbiger Sighter 0,23 mm (8 lb, 0,009″), alles mit Blutknoten, dann ein Tippetring von etwa 2 mm.",
        "Setup: low-memory hi-viz monofilament, e.g. Amnesia 10 lb (0.31 mm), then clear or green Maxima 0.25 mm, about 3 ft, roughly from mid-chest to outstretched hand, then a two-tone sighter 0.23 mm (8 lb, 0.009″), all joined with blood knots, then a tippet ring of about 2 mm."));
      note("aufbau", T("Die Längen von Hi-Viz-Basis und Sighter sind variabel; in der Grafik sind beide gestrichelt.", "The lengths of the hi-viz butt and the sighter are variable; both are dashed in the diagram."));
      note("aufbau", T("Vorfach-Material nach Durchmesser in Millimeter vergleichen; die Tragkraft sagt darüber am wenigsten aus.", "Compare leader material by diameter in millimeters; breaking strength tells you the least about it."));
      note("tippet", T("Unterwegs geht statt Ring eine Perfection-Schlaufe. Das Tippet nie stärker als der Sighter: an einen 8-lb-Sighter höchstens 4X, und das nur beim schweren Jiggen. Überstehende Knotenenden abschneiden, sie wirken im Wind wie ein Segel.",
        "On the water a perfection loop works instead of a ring. Never use tippet stronger than the sighter: on an 8 lb sighter at most 4X, and only for heavy jigging. Trim protruding knot ends; in the wind they act like a sail."));
      note("tippet", T(`Tippet: meist 5X–6X, je nach Gewässer auch 4X oder 7X; Fluorocarbon wegen der Abriebfestigkeit. Hier ${xT}X nach der Regel Hakengröße ÷ 3 (#${o.hook}), begrenzt auf 4X–7X.`,
        `Tippet: usually 5X–6X, depending on the water also 4X or 7X; fluorocarbon for its abrasion resistance. Here ${xT}X by the rule hook size ÷ 3 (#${o.hook}), limited to 4X–7X.`));
      note("fliegen", T("Vom Ring bis zur ersten Fliege 4–6 ft, meist 5½ ft (1,7 m), dann 22–24″ (56–61 cm) zwischen den Fliegen, durchgehend in derselben Stärke. Für große Fische die Seitenarme an Tippetringe binden; ein doppelter Chirurgenknoten reißt deutlich öfter.",
        "From the ring to the first fly 4–6 ft, usually 5½ ft (1.7 m), then 22–24″ (56–61 cm) between flies, all in the same size. For big fish tie the dropper tags to tippet rings; a double surgeon’s knot breaks much more often."));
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
    const xT = Math.min(8, Math.max(6, o.x)), dT = X[xT][1], LEAD = 14 * 12 * IN, TIP = .9;
    parts.push({n: T("Hi-Viz 0,14 mm, ein Stück", "Hi-Viz 0.14 mm, one piece"), short: T("Hi-Viz 0,14 mm", "Hi-Viz 0.14 mm"), len: LEAD, d: .14, xTxt: T("ca. 5½X", "approx. 5½X"), nolb: true, c: "sight", mat: T("Hi-Viz-Monofil 0,14 mm (etwa 5½X), z. B. Pezon & Michel; gleich dick, zugleich Sighter. Etwa 4,3 m (14 ft), auch länger", "Hi-viz monofilament 0.14 mm (about 5½X), e.g. Pezon & Michel; level diameter, doubles as the sighter. About 4.3 m (14 ft), or longer")});
    if (n === 1) parts.push({n: T("Tippet bis Fliege", "Tippet to fly"), short: "Tippet", len: TIP, d: dT, c: "tip", fly: true, mat: T(`${tMat(xT)}, mit Blutknoten angeknotet, etwa 90 cm (knapp 3 ft)`, `${tMat(xT)}, attached with a blood knot, about 90 cm (just under 3 ft)`)});
    else parts.push({n: T("Bis Seitenarm", "To dropper tag"), short: T("1. Fliege", "Fly 1"), len: TIP, unk: true, d: dT, c: "tip", fly: "drop", mat: T(`${tMat(xT)}, mit Blutknoten angeknotet, Länge variabel`, `${tMat(xT)}, attached with a blood knot, length variable`)},
      {n: T("Bis Endfliege", "To point fly"), short: T("Endfliege", "Point fly"), len: .5, d: dT, c: "tip", fly: true, mat: T(`${tMat(xT)}, 50 cm (20″); Seitenarm 10–15 cm aus doppeltem Chirurgenknoten`, `${tMat(xT)}, 50 cm (20″); 10–15 cm dropper tag from a double surgeon’s knot`)});
    note("aufbau", T("Aufbau: ein gleich dickes Stück Hi-Viz-Monofil um 0,14 mm (etwa 5½X), ohne Verjüngung. Es ist zugleich der Sighter; bei Bedarf mit einem Stift markieren. Mit Blutknoten ans Tippet, eine Fliege etwa 2½–3 ft (gut 90 cm) darunter, je nach Wasser auch deutlich kürzer.",
      "Setup: a level piece of hi-viz monofilament of about 0.14 mm (about 5½X), with no taper. It doubles as the sighter; mark it with a pen if needed. Blood knot to the tippet, one fly about 2½–3 ft (a good 90 cm) below, or much shorter depending on the water."));
    note("laenge", T("Länge: etwa 4,3 m (14 ft) an einer kleinen Schlaufe in der Schnur. Man kann das dünne Stück auch an den Tippetring eines dickeren Vorfachs knoten und reichlich davon nehmen: Verheddert sich etwas, wird einfach zurückgeschnitten, statt das ganze Vorfach zu tauschen.",
      "Length: about 4.3 m (14 ft) on a small loop in the line. You can also tie the thin piece to the tippet ring of a thicker leader and use plenty of it: if something tangles, just cut it back instead of replacing the whole leader."));
    note("fischen", T("Nachteil: Im Drill hat man die dünne Schnur in der Hand; sie kann einschneiden und ist schwer zu greifen.", "Drawback: while playing a fish you have the thin line in your hand; it can cut in and is hard to grip."));
    note("aufbau", T("Leichter zu handhaben, gut für den Einstieg: Hi-Viz 0,20 mm (0,008″), dann etwa 46 cm (18″) zweifarbiger Sighter 0,18 mm (0,007″), z. B. Cortland Tricolor mit Schwarz in der Mitte, dann 6X oder 7X.",
      "Easier to handle, good for getting started: hi-viz 0.20 mm (0.008″), then about 46 cm (18″) of two-tone sighter 0.18 mm (0.007″), e.g. Cortland Tricolor with black in the middle, then 6X or 7X."));
    note("tippet", T(`Tippet: 6X bis 8X, hier ${xT}X nach der Regel Hakengröße ÷ 3 (#${o.hook}), begrenzt auf diesen Bereich. Mit so dünnem Tippet sanfter anschlagen als beim Long Line, sonst reißen die Fliegen ab. Dazu dünndrahtige Haken, teils Trockenfliegenhaken; biegen sie auf, ist das Tippet zu dick für den Draht.`,
      `Tippet: 6X to 8X, here ${xT}X by the rule hook size ÷ 3 (#${o.hook}), limited to this range. With tippet this thin, set the hook more gently than with Long Line, or the flies will break off. Use fine-wire hooks, some of them dry fly hooks; if they bend open, the tippet is too thick for the wire.`));
    note("fliegen", T("Fliegen etwa #14–22, Perlen meist 3 mm und leichter.", "Flies about #14–22, beads mostly 3 mm or lighter."));
    note("fliegen", T("Eine oder zwei Fliegen: Bei gleichmäßiger Strömung gehen zwei und man kann weiter weg präsentieren, bei verwirbelter Strömung besser eine Fliege auf engem Kontakt. Bei starkem Wind steht der Sighter mit längerem Tippet und zwei Fliegen ruhiger.",
      "One or two flies: in even current two work and you can present farther away; in turbulent current one fly in close contact is better. In strong wind the sighter holds steadier with a longer tippet and two flies.")
      + (n === 2 ? T(" Mit zwei Fliegen ist das Tippet bis zur oberen Fliege variabel; die beiden Fliegen hängen 50 cm (20″) auseinander, wie es im Wettkampf Regel ist. Die obere Fliege kommt an einen Seitenarm von 10–15 cm (4–6″), gebunden als doppelter Chirurgenknoten.",
        " With two flies the tippet to the upper fly is variable; the two flies hang 50 cm (20″) apart, as is the rule in competition. The upper fly goes on a 10–15 cm (4–6″) dropper tag, tied as a double surgeon’s knot.") : ""));
    note("laenge", T("Rute: meist Klasse 2 bis 3, mit schneller Erholung und genug Nachgiebigkeit, damit das dünne Tippet beim Anschlag hält.", "Rod: usually 2 to 3 weight, with fast recovery and enough give that the thin tippet holds on the hook set."));
    note("aufbau", T("4X-Material gilt als Allround-Micro, echtes Micro ist 5½X bis 6X. An 4X lässt sich noch 5X-Tippet fischen.", "4X material counts as all-round micro; true micro is 5½X to 6X. On 4X you can still fish 5X tippet."));
    note("fliegen", T("Anzahl erlaubter Fliegen und Beschwerung vorher in der Gewässerordnung prüfen.", "Check the local fishing regulations beforehand for how many flies and how much weight are allowed."));
    return {parts, flies: n, total: LEAD + TIP, tip: dT, tipLen: TIP, notes, title: T("Euronymphe Micro", "Euro nymph Micro"), line: T("Schnur, Micro-Schlaufe", "Line, micro loop"),
      t1: n === 1 ? [nf(LEAD + TIP, 1) + " m", T("Vorfach bis Fliege", "Leader to fly")] : [nf(LEAD, 1) + " m", T("Hi-Viz-Stück", "Hi-viz piece")],
      t3: n === 1 ? [cm(TIP) + " cm", T("Tippet bis Fliege", "Tippet to fly")] : ["50 cm", T("Abstand der Fliegen", "Fly spacing")], src: n === 1 ? [SRC.ctfMicro] : [SRC.ctfMicro, SRC.olsenMicro, SRC.tbTags]};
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
    const label = p => p.short || (p.n.length > 16 ? p.n.split(/[ ,]/)[0] : p.n);
    const drawn = sp.parts.filter(p => p.len > 0), total = drawn.reduce((s, p) => s + p.len, 0);
    /* Mit Rute: Vorfach und Rute im selben Maßstab, damit man sieht, wie lang das Vorfach im Vergleich ist. */
    const rodM = sp.rodFt ? sp.rodFt * .3048 : 0, span = Math.max(total, rodM), W = WF * total / span;
    const need = drawn.map(p => Math.max(label(p).length * 7.4, Math.max(lenS(p).length, dTxt(p.d).length, xlbP(p).length) * 7) + (p.fly === "drop" ? 30 : 18));
    const ws = fitW(drawn.map(p => p.len), need, W);
    let x = pad, i = 0, indX = null, h = "";
    sp.parts.forEach(p => {
      if (p.kind === "ring") { h += `<circle cx="${x}" cy="64" r="5" fill="#fff" stroke="#6B7570" stroke-width="2.5"/><text x="${x}" y="84" text-anchor="middle" class="lt2">Ring</text>`; return; }
      if (!(p.len > 0)) return;
      const w = ws[i++], y = 64;
      h += `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${COL[p.c]}" stroke-width="${Math.max(2, p.d * 12)}" stroke-linecap="round"${p.unk ? ' stroke-dasharray="10 8"' : ""}/>`;
      h += `<text x="${x + w / 2}" y="40" text-anchor="middle" class="lt">${esc(label(p))}</text><text x="${x + w / 2}" y="26" text-anchor="middle" class="lt2">${lenS(p)}</text><text x="${x + w / 2}" y="100" text-anchor="middle" class="lt2">${dTxt(p.d)}</text><text x="${x + w / 2}" y="114" text-anchor="middle" class="lt3">${xlbP(p)}</text>`;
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
      h += `<text x="${L + 22}" y="${m - 10}" class="lv">${esc(p.n)}</text><text x="${L + 22}" y="${m + 8}" class="lv2">${lenS(p)} · ${dTxt(p.d)}</text><text x="${L + 22}" y="${m + 26}" class="lv3">${xlbP(p)}</text>`;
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
    $("#leaderSvg").innerHTML = innerWidth < 700 ? svgV(sp) : svg(sp);
    const matches = ALL.filter(g => h >= Math.min(...g.hook) && h <= Math.max(...g.hook));
    /* Hinweise nach Thema; der Kasten bleibt beim Neuberechnen offen, wenn er offen war. */
    const TOPICS = [["aufbau", T("Aufbau", "Setup")], ["laenge", T("Länge und Rute", "Length and rod")], ["tippet", "Tippet"], ["knoten", T("Knoten", "Knots")], ["tiefe", T("Tiefe und Indikator", "Depth and indicator")], ["fliegen", T("Fliegen und Blei", "Flies and weight")], ["fischen", T("Beim Fischen", "While fishing")]];
    const notesOpen = $("#tcOut details.lnotes")?.open;
    const notesHtml = TOPICS.map(([k, t]) => { const ns = sp.notes.filter(n => n[0] === k); return ns.length ? `<h5>${t}</h5><ul class="mistakes">${ns.map(n => `<li>${esc(n[1])}</li>`).join("")}</ul>${k === "knoten" ? `<p class="knot-go"><button type="button" class="linkbtn" data-go="knot">${T("Knoten-Anleitungen →", "Knot instructions →")}</button></p>` : ""}` : ""; }).join("");
    $("#tcOut").innerHTML = `<h4>${T("Teile und Material", "Sections and materials")}</h4><div class="cal-wrap"><table class="cmp"><thead><tr><th>${T("Teil", "Section")}</th><th>${T("Länge", "Length")}</th><th>${T("Durchmesser · X · lb", "Diameter · X · lb")}</th><th>Material</th></tr></thead><tbody>${sp.parts.map(p => p.kind === "ring" ? `<tr><td>${T("Tippetring", "Tippet ring")}</td><td>–</td><td>${p.sz ? p.sz + T(" Ring", " ring") : "Ring"}</td><td>${esc(p.mat)}</td></tr>` : `<tr><td>${esc(p.n)}</td><td>${p.unk ? T("variabel", "variable") : p.len >= 1 ? nf(p.len, 2) + " m" : cm(p.len) + " cm"}</td><td>${dTxt(p.d)}<br><small class="xlb">${xlbP(p)}</small></td><td>${esc(p.mat)}</td></tr>`).join("")}</tbody></table></div>
      <details class="gl lnotes"${notesOpen ? " open" : ""}><summary>${T("Hinweise zu", "Notes on")} ${esc(sp.title)}<span class="chip">${sp.notes.length}</span></summary><div class="lnotes-in">${notesHtml}</div></details>${sp.src ? `<p class="hint src">${T("Quellen", "Sources")}: ${sp.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p>` : ""}
      <p class="hint">${T("Richtwerte, die je nach Rute, Gewässer und Hersteller abweichen.", "Guide values that vary with rod, water and manufacturer.")} ${mat === "fc" ? T("Fluorocarbon sinkt und ist fast unsichtbar: ideal für Nymphen.", "Fluorocarbon sinks and is almost invisible: ideal for nymphs.") : T("Nylon schwimmt: gut für Trockenfliegen.", "Nylon floats: good for dry flies.")} ${T("Faustregel: Hakengröße ÷ 3 = X-Stärke.", "Rule of thumb: hook size ÷ 3 = X size.")}</p>
      <h4>${T(`Passt zu ${matches.length} Gruppen in #${h}`, `Matches ${matches.length} groups in #${h}`)}</h4><div class="pillrow">${matches.slice(0, 14).map(g => `<button type="button" class="pill" data-open="${g.id}">${esc(g.de)}</button>`).join("")}${matches.length > 14 ? `<span class="hint">+ ${matches.length - 14} ${T("weitere", "more")}</span>` : ""}</div>`;
    $("#hookVis").innerHTML = Object.keys(HOOKS).map(Number).sort((a, b) => b - a).map(s => `<span class="hk${s === h ? " cur" : ""}" data-h="${s}"><svg width="${Math.max(12, 70 / (s * .45 + 1))}" viewBox="0 0 40 60" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M10 6v34c0 11 6 16 14 16 9 0 12-7 12-14v-6"/></svg>${s}</span>`).join("");
  }
  $("#tipCalc").addEventListener("input", calc);
  /* Neu zeichnen, wenn sich die Breite ändert, auch beim ersten Anzeigen des Reiters. */
  let lastW = 0, lastNarrow = innerWidth < 700, roT;
  new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(() => { const w = $("#leaderSvg").clientWidth, n = innerWidth < 700; if (w && (Math.abs(w - lastW) > 24 || n !== lastNarrow)) { lastW = w; lastNarrow = n; calc(); } }, 120); }).observe($("#leaderSvg"));
  $("#tab-tip").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); const k = e.target.closest(".hk"); if (k) { $("#tcHook").value = k.dataset.h; calc(); } });
  calc();
})();

/* ---------- Bedingungen ---------- */
(function cond() {
  const TI = $("#cdTemp");
  function act(t) {
    if (t < 4) return [T("träge", "sluggish"), T("Sehr kalt: der Stoffwechsel ist stark gedrosselt, die Fische fressen kaum. Nur in der Tagesmitte, tiefe ruhige Gumpen, kleine Nymphen und Zuckmücken, sehr langsam.", "Very cold: metabolism is strongly slowed and fish barely feed. Only in the middle of the day: deep, slow pools, small nymphs and midges, fished very slowly."), "bad"];
    if (t < 10) return [T("gedrosselt", "slowed"), T("Kühl: Fische stehen tief und fressen verhalten. Nymphen und Zuckmücken-Muster nahe am Grund, besonders in der warmen Tagesmitte.", "Cool: fish hold deep and feed cautiously. Nymphs and midge patterns near the bottom, especially during the warm middle of the day."), "warn"];
    if (t < 18) return [T("optimal", "optimal"), T("Bester Bereich (etwa 10–18 °C): Fische sind aktiv und fressen am Grund und an der Oberfläche. Alle Methoden sind möglich.", "Best range (about 10–18 °C): fish are active and feed both on the bottom and at the surface. All methods work."), "good"];
    if (t < 20) return [T("warm", "warm"), T("Grenzbereich: früh am Morgen fischen, schnelles, sauerstoffreiches Wasser suchen, Fische kurz drillen und schonend zurücksetzen. Äschen sind empfindlicher als Forellen, bei ihnen schon ab etwa 18 °C vorsichtig sein.", "Borderline: fish early in the morning, look for fast, oxygen-rich water, keep fights short and release fish gently. Grayling are more sensitive than trout; with them, be careful from about 18 °C."), "warn"];
    return [T("Angeln einstellen", "Stop fishing"), T("Zu warm: ab etwa 20 °C stehen Forellen unter Stress, der Sauerstoff wird knapp und die Sterblichkeit nach dem Drill steigt. Besser pausieren oder auf andere Arten ausweichen.", "Too warm: from about 20 °C trout are stressed, oxygen runs short and mortality after the fight rises. Better take a break or switch to other species."), "bad"];
  }
  const INS = [[T("Winter-Steinfliegen, Nemouridae", "Winter stoneflies, Nemouridae"), 0, 8], [T("Zuckmücken", "Midges"), 0, 26], ["Baetidae", 4, 16], ["Heptageniidae / Ephemerellidae", 10, 18], [T("Grabende (Ephemera)", "Burrowers (Ephemera)"), 9, 16], [T("Köcherfliegen", "Caddisflies"), 10, 24], [T("Ameisen, Käfer", "Ants, beetles"), 12, 26], ["Caenidae / Tricos", 14, 26], [T("Heuschrecken, Zikaden", "Grasshoppers, cicadas"), 16, 26]];
  function render() {
    const t = +TI.value; $("#cdTempV").textContent = t + " °C"; $("#cdMk").style.left = (t / 26 * 100) + "%";
    const [lbl, txt, cls] = act(t), color = $("#cdColor").value, wx = $("#cdWx").value;
    const colTxt = {klar: T("Feines Vorfach (0,12–0,14 mm), natürliche Farben und kleinere Muster, vorsichtig anschleichen.", "Fine leader (0.12–0.14 mm), natural colors and smaller patterns; approach carefully."), leicht: T("Etwas größere Muster oder Beadheads, Standardvorfach. Gute Bedingungen für Nymphen.", "Slightly larger patterns or beadheads, standard leader. Good conditions for nymphs."), trueb: T("Große, dunkle oder kontrastreiche Muster (Woolly Bugger, San Juan Worm), ruhige Ufernähe, kräftigeres Tippet (ab 0,20 mm). Vorsicht beim Waten.", "Large, dark or high-contrast patterns (Woolly Bugger, San Juan Worm), calm water near the bank, stronger tippet (0.20 mm and up). Be careful when wading.")}[color];
    const wxTxt = {sonne: T("Früh und spät fischen, Schatten nutzen, lange feine Vorfächer; mittags Terrestrials und Tiefwasser-Nymphen.", "Fish early and late, use the shade, long fine leaders; at midday terrestrials and deep-water nymphs."), bedeckt: T("Gute Schlupfbedingungen – Eintagsfliegen (besonders Baetis) steigen oft. Trockenfliegen und Emerger probieren.", "Good hatch conditions – mayflies (especially Baetis) often hatch. Try dry flies and emergers."), regen: T("Baetis-Schlupf wahrscheinlich; Würmer werden ausgeschwemmt, Wurmmuster funktionieren oft.", "Baetis hatch likely; worms get washed in, worm patterns often work."), wind: T("Landinsekten wie Ameisen, Käfer und Hopper am Windufer anbieten; kürzeres, kräftigeres Vorfach.", "Fish terrestrials such as ants, beetles and hoppers along the wind-blown bank; shorter, stronger leader.")}[wx];
    const ins = INS.filter(([, a, b]) => t >= a && t <= b).map(([n]) => `<span class="chip">${esc(n)}</span>`).join(" ");
    $("#cdOut").innerHTML = `<article class="card-st ${cls}"><div class="reco-k">${T("Forellenaktivität", "Trout activity")}</div><h3>${esc(lbl)}</h3><p>${esc(txt)}</p></article>
      <div class="cards2"><article class="card-s"><h4>${T(`Aktive Insekten bei ${t} °C`, `Active insects at ${t} °C`)}</h4><div class="chiprow">${ins}</div><button class="btn" type="button" data-go="now">${T("Passende Gruppen anzeigen →", "Show matching groups →")}</button></article>
      <article class="card-s"><h4>${T("Wasserfarbe", "Water color")}</h4><p>${esc(colTxt)}</p></article>
      ${wxTxt ? `<article class="card-s"><h4>${T("Wetter", "Weather")}</h4><p>${esc(wxTxt)}</p></article>` : ""}</div>
      <p class="hint">${T("Richtwerte für Bach- und Regenbogenforelle; einzelne Gewässer und Arten weichen ab. Die Insekten-Spannen sind grobe Erfahrungswerte, entscheidend ist der Schlupf am Wasser.", "Guide values for brown and rainbow trout; individual waters and species vary. The insect ranges are rough rules of thumb; what matters is the actual hatch on the water.")}</p>`;
  }
  $("#condCalc").addEventListener("input", render); render();
  const FT = $("#fTemp");
  TI.addEventListener("input", () => { if (FT.value !== TI.value) { FT.value = TI.value; FT.dispatchEvent(new Event("input", {bubbles: true})); } });
  FT.addEventListener("input", () => { if (TI.value !== FT.value) { TI.value = FT.value; render(); } });
  $("#tab-cond").addEventListener("click", e => { if (e.target.closest("[data-go]")) return; });
})();

/* ---------- Tab-Hook ---------- */
window.onTab = id => { if (id === "now" && window._renderFinder) _renderFinder(); };

document.addEventListener("click", e => { const b = e.target.closest("[data-scroll]"); if (b) { const el = document.getElementById(b.dataset.scroll); if (el) el.scrollIntoView({behavior: "smooth", block: "start"}); } });
