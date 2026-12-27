/* Zeitstil je Muster für die Kennzeichnung und den Filter in „Fliegen bauen“.
   t = traditionell: klassisches Muster in alter Bindeweise
   z = zeitlos: seit Jahrzehnten bewährt und bis heute in vielen Dosen
   m = modern: neuere Muster und Materialien (Jighaken, Tungsten, CDC-Wicklungen, Kunstfasern, Gelenk)
   Die Einteilung richtet sich nach Alter und Bindeweise und ist eine Einordnung, kein fester Stichtag. */
const l = s => s.trim().split(/\s+/);
const ERA = {
  t: l(`adams_std wulff bwo pmd cahill coachman marchbrown quillgordon hendrickson greywulff irresistible renegade blackgnat mosquito hawthorn
    partridgeorange woolyworm mickeyfinn blackghost grayghost blacknosedace littlebrooktrout thundercreek`),
  z: l(`woolly adams caddis ptn hares clouser griffith prince stimulator humpy comparadun sparkledun klinkhammer goddard xcaddis rustyspinner trico beetle
    daveshopper flyingant foamant yellowsally greendrake wd40 rs2 brassie kaufmannstone goldenstone scud sowbug damsel caddislarva sanjuan globug
    ptsofthackle waltsworm birdsnest caddispupa serendipity muddler maraboumuddler zonker eggleech bunnyleech dahlberg deceiver barrsemerger ffly`),
  m: l(`cdcdun zebra chernobyl copperjohn flashpt frenchie perdigon rainbowwarrior rubberlegs flashhares czech jignymph mopfly squirmy hotspotpt twobit duracell
    discomidge blowtorch sexywalts sexdungeon sparkleminnow kreelex circuspeanut cdcspent stimiduo cdcemerger cdcloop cdcbubble cdcbubblemidge cdcbubblecaddis
    bubbleback shuttlecock cdcquillemerger cdcptemerger cdcsquirrel cdccripple captivedun cdccaddisem transmidge cdcelk cdccomparadun cdcbiotdun cdcbiotpara
    cdcpara cdcolivedun ped iobohumpy cdcant cdcmidge graylingmagnet cdcorangetag cdcgams cdcdrakeem cdcstone cdcpt cdcpinktail cdcnatur peepingcaddis
    cdcgammarus gammarusbead biotnymph cdcjigstreamer gulpsculp jigpin jiggyfat crayjig flashgrab hacklestacker stackeradams drunkdisorderly huchenaesche
    huchennase huchenforelle huchenkanin huchenschwarzgelb dubsculpin epbaitfish nayatbaitfish hollowfleye brightbutt cdcltolive cdcblackant`),
};
module.exports = flies => {
  const of = {}; for (const k in ERA) ERA[k].forEach(id => { if (of[id]) throw new Error("Zeitstil doppelt: " + id); of[id] = k; });
  require("./insect_flies.js").NEW2.forEach(f => { of[f.id] = f.era0; });
  flies.forEach(f => { if (!of[f.id]) throw new Error("Zeitstil fehlt: " + f.id); f.era = of[f.id]; });
  Object.keys(of).forEach(id => { if (!flies.some(f => f.id === id)) throw new Error("Zeitstil ohne Muster: " + id); });
};
