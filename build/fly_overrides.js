/* Originalgetreue Formen: ergänzt Körperform (style), Rückenfarbe (shell), Beine und Köpfe je Muster.
   Wird von make_builder_data.js auf die Rohdaten angewendet. */
const set = (f, type, patch) => {
  let s = f.slots.find(x => x.type === type);
  if (!s) { s = { type }; f.slots.push(s); }
  Object.assign(s, patch);
  if (s.enabled === false) s.enabled = true;
};
const O = {
  flyingant: f => { set(f, "hook", { size: 14 }); set(f, "body", { material: "dubbing_syn", color: "black", style: "ant" }); set(f, "hackle", { material: "rooster", color: "black", style: "bugs", hackLen: "short", hackSweep: 18 }); set(f, "wing", { material: "hackletip", color: "gray", style: "spent" }); },
  chernobyl: f => { set(f, "hook", { size: 10 }); set(f, "body", { material: "foam", color: "black", style: "foam", shell: "yellow" }); set(f, "hackle", { material: "synthetic", color: "black", style: "legs", hackLen: "long", hackSweep: 18 }); set(f, "wing", { material: "calftail", color: "white", style: "post" }); },
  beetle: f => { set(f, "hook", { size: 14 }); set(f, "body", { material: "peacock", color: "peacock", style: "beetle", shell: "black" }); set(f, "hackle", { material: "rooster", color: "black", style: "bugs", hackLen: "short", hackSweep: 18 }); },
  humpy: f => { set(f, "body", { material: "floss", color: "yellow", style: "hump", shell: "tan" }); },
  daveshopper: f => { set(f, "body", { style: "normal" }); set(f, "hackle", { material: "rooster", color: "brown", style: "knot", hackLen: "long", hackSweep: 18 }); set(f, "head", { material: "deerhair", color: "tan" }); },
  scud: f => { set(f, "body", { style: "scud", shell: "tan" }); },
  sowbug: f => { set(f, "body", { style: "isopod", shell: "gray" }); },
  globug: f => { set(f, "hook", { material: "nymph", size: 12 }); set(f, "body", { material: "chenille", color: "orange", style: "ball" }); },
  sanjuan: f => { set(f, "hook", { material: "nymph", size: 10 }); set(f, "body", { material: "chenille", color: "red", style: "worm" }); },
  squirmy: f => { set(f, "body", { material: "rubber", color: "pink", style: "worm" }); },
  rubberlegs: f => { set(f, "hackle", { material: "synthetic", color: "brown", style: "legs", hackLen: "med", hackSweep: 18 }); },
  muddler: f => { set(f, "head", { material: "deerhair", color: "tan" }); },
  coneheadmuddler: f => { set(f, "head", { material: "deerhair", color: "tan" }); },
  maraboumuddler: f => { set(f, "head", { material: "deerhair", color: "tan" }); },
  dahlberg: f => { set(f, "head", { material: "deerhair", color: "tan" }); },
  sculpin: f => { set(f, "head", { material: "deerhair", color: "brown" }); },
  sexdungeon: f => { set(f, "head", { material: "deerhair", color: "olive" }); },
  minidungeon: f => { set(f, "head", { material: "deerhair", color: "olive" }); },
  adams: f => { set(f, "hackle", { material: "rooster", color: "brown", style: "collar", hackLen: "med", hackSweep: 18 }); set(f, "wing", { material: "calftail", color: "white", style: "parachute" }); },
  klinkhammer: f => { set(f, "hackle", { material: "rooster", color: "grizzly", style: "collar", hackLen: "med", hackSweep: 18 }); set(f, "wing", { material: "calftail", color: "white", style: "parachute" }); },
  rustyspinner: f => { set(f, "wing", { style: "spent" }); },
  trico: f => { set(f, "wing", { style: "spent" }); },
};
["frenchie", "perdigon", "rainbowwarrior", "jignymph", "duracell", "hotspotpt", "twobit", "squirmy", "sexywalts", "blowtorch"].forEach(id => { const prev = O[id]; O[id] = f => { if (prev) prev(f); set(f, "hook", { material: "jig" }); }; });
module.exports = { O };
