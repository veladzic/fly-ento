"use strict";
/* Fliegen-Baukasten: Muster wählen, Komponenten anpassen, 2D-/3D-Vorschau, Bindeanleitung,
   Einkaufsliste, YAML und gespeicherte Builds. Läuft komplett lokal im Browser. */
(function flyBuilder() {
  const host = $("#tab-builder"); if (!host) return;
  const E = esc;
  const FLY = id => FB.FLIES.find(f => f.id === id);
  /* Farbe: eine der festen (Schlüssel) oder frei gewählt (#rrggbb). Freie Farben bekommen einen einfachen Namen aus Farbton, Sättigung und Helligkeit */
  const HEXC = /^#[0-9a-f]{6}$/i, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toHsv = h => { const [r, g, b] = rgb(h).map(v => v / 255), x = Math.max(r, g, b), d = x - Math.min(r, g, b); let q = 0; if (d) q = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [q * 60, x ? d / x : 0, x]; };
  const HUES = [[14, "rot", "red"], [38, "orange", "orange"], [66, "gelb", "yellow"], [100, "gelbgrün", "yellow-green"], [155, "grün", "green"], [188, "türkis", "turquoise"], [250, "blau", "blue"], [310, "violett", "purple"], [342, "pink", "pink"], [361, "rot", "red"]];
  function hexName(hex) {
    const [h, s, v] = toHsv(hex), tone = (de, en, lo, hi) => v < lo ? T("dunkel" + de, "dark " + en) : v > hi ? T("hell" + de, "light " + en) : T(de, en); let n;
    if (v < 0.13) n = T("schwarz", "black"); else if (s < (h > 180 && h < 270 ? 0.18 : 0.1)) n = v > 0.89 ? T("weiß", "white") : tone("grau", "gray", 0.4, 0.7);
    else if (h >= 14 && h < 66 && s < 0.42 && v > 0.62) n = v > 0.88 ? T("creme", "cream") : T("beige", "beige");
    else if ((h < 45 || h >= 350) && v < (h < 14 || h >= 350 ? 0.42 : 0.78) && !(h < 14 && s > 0.75)) n = tone("braun", "brown", 0.35, 0.6);
    else if (h >= 45 && h < 90 && v < 0.62) n = tone("oliv", "olive", 0.35, 0.55);
    else { const c = HUES.find(x => h < x[0]); n = s < 0.45 && v > 0.8 && c[1] === "rot" ? T("rosa", "light pink") : tone(c[1], c[2], 0.58, s < 0.55 ? 0.7 : 2); }
    return n[0].toUpperCase() + n.slice(1);
  }
  const COLOR = id => FB.COLORS.find(c => c.id === id) || (HEXC.test(id || "") ? { id, hex: id, own: true, n: hexName(id) + " (" + id.toUpperCase() + ")" } : undefined);
  const MAT = (type, id) => (FB.MATERIALS[type] || []).find(m => m.id === id);
  const clone = b => ({ id: b.id, custom: !!b.custom, slots: b.slots.map(s => ({ ...s })) });
  const BV = ((document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src)) || [0, "0"])[1];
  const WEIGHTS = { light: T("Leicht", "Light"), med: T("Mittel", "Medium"), heavy: T("Schwer", "Heavy") };
  const STYLES = {
    tail: { bunch: T("Büschel", "Bunch"), split: T("Gespreizt (zwei Seiten)", "Split (two sides)"), three: T("Drei einzelne Fäden", "Three single tails"), fan: T("Fächer (Spinner)", "Fan (spinner)"), stub: T("Kurzer Stummel (Tag)", "Short stub (tag)") },
    hackle: { collar: T("Kragen (Catskill)", "Collar (Catskill)"), parachute: T("Parachute (waagrecht um den Pfosten)", "Parachute (horizontal, around the post)"), stacker: T("Hackle Stacker (über den Brustkorb gezogen)", "Hackle stacker (pulled over the thorax)"), thorax: T("Thorax (unten gestutzt)", "Thorax (trimmed below)"), vee: T("Aufrecht und geteilt, links und rechts vom Pfosten", "Upright and divided, left and right of the post"), soft: T("Weicher Kragen, nach hinten gestrichen (Soft Hackle)", "Soft collar, stroked back (soft hackle)"), palmered: T("Gepalmert (über den ganzen Körper)", "Palmered (over the whole body)"), half: T("Halb gepalmert (vordere Hälfte)", "Half palmered (front half)"), beard: T("Bart (nur unten an der Kehle)", "Beard (only below, at the throat)"), spent: T("Oben und unten gestutzt (Spent)", "Trimmed above and below (spent)") },
    hackle2: { front: T("Vorn (vor der ersten Hechel)", "Front (ahead of the first hackle)"), rear: T("Hinten am Hakenbogen", "Rear, at the hook bend"), beard: T("Bart (nur unten an der Kehle)", "Beard (only below, at the throat)") },
    gills: { front: T("Büschel am Kopf (Zuckmücke)", "Tuft at the head (midge)"), body: T("Seitlich am Hinterleib (Maifliege)", "Along the sides of the abdomen (burrowing mayfly)") },
    flash: { sides: T("An den Seiten", "Along the sides"), top: T("Über dem Rücken", "Over the back"), tail: T("Im Schwanz", "In the tail") },
    legs: { legs: T("Abstehend", "Splayed"), bugs: T("Käfer/Ameise (gegliedert)", "Beetle/ant (jointed)"), knot: T("Heuschrecke (geknotet)", "Hopper (knotted)"), crane: T("Schnake (sechs lange, geknotete Beine)", "Crane fly (six long, knotted legs)"), oars: T("Ruderbeine (Wasserwanze)", "Paddles (water boatman)") },
    case: { fold: T("Glatt übergelegt", "Folded over"), pads: T("Zwei gekerbte Scheiden (Steinfliege)", "Two notched pads (stonefly)") },
    hotspot: { collar: T("Kragen vorn", "Collar at the front"), mid: T("Band hinter dem Brustkorb", "Band behind the thorax"), tag: T("Butt (hinten am Körperende)", "Butt (at the rear of the body)"), both: T("Kragen vorn und Butt hinten", "Collar in front and butt at the rear") },
    rear: { full: T("Wie vorn gebunden", "Tied like the front"), nolegs: T("Ohne Beine", "Without legs"), plain: T("Nur Schwanz und Körper", "Tail and body only"), bare: T("Nur Haken (Stinger)", "Hook only (stinger)") },
    bead: { normal: T("Kugel", "Ball"), cone: T("Konus", "Cone"), double: T("Zwei Perlen", "Two beads") },
    thorax: { normal: T("Normal", "Normal"), pick: T("Ausgebürstet", "Picked out") },
    head: { normal: T("Normal (Muddler)", "Normal (Muddler)"), diver: T("Taucher (mit Kragen)", "Diver (with collar)") },
    body: { normal: T("Normal (verjüngt)", "Normal (tapered)"), ant: T("Ameise (zwei Segmente)", "Ant (two segments)"), beetle: T("Käfer (Rückenschild)", "Beetle (shellback)"), hump: T("Buckel (Rehhaar, Humpy)", "Hump (deer hair, Humpy)"), foam: T("Schaumstoff-Körper (Chernobyl)", "Foam body (Chernobyl)"), ball: T("Kugel (Glo Bug)", "Ball (Glo Bug)"), worm: T("Wurm (lang, ragt über den Bogen)", "Worm (long, extends past the bend)"), scud: T("Flohkrebs (Rückenschild)", "Scud (shellback)"), isopod: T("Bachassel (oval, Rückenschild)", "Sowbug (oval, shellback)"), cigar: T("Zigarre (in der Mitte dicker)", "Cigar (thicker in the middle)"), slim: T("Schlank, zur Perle dicker (Perdigon)", "Slim, thicker toward the bead (Perdigon)"), boat: T("Wasserwanze (oval, Rücken aus Fasern)", "Water boatman (oval, fiber back)"), sedge: T("Köcherfliege (aus Rehhaar geschnitten)", "Caddisfly (trimmed from deer hair)"), bands: T("Gestreift, zwei Farben (Wespe, Biene)", "Banded, two colors (wasp, bee)"), ext: T("Verlängert über den Haken hinaus (Libelle)", "Extended past the hook (damselfly)") },
    wing: { upright: T("Aufrecht (ein Büschel)", "Upright (one tuft)"), split: T("Aufrecht und geteilt", "Upright and divided"), fan: T("Fächer, durchgehend aufrecht (Comparadun)", "Fan, one upright wing (Comparadun)"), post: T("Pfosten (Parachute, Sichthilfe)", "Post (parachute, sighter)"), loop: T("Schlaufe über dem Brustkorb (Loop Wing)", "Loop over the thorax (loop wing)"), bubble: T("Blase über dem Körper (Bubble Emerger)", "Bubble over the body (bubble emerger)"), forward: T("Nach vorn über das Öhr (Shuttlecock)", "Forward over the eye (shuttlecock)"), stub: T("Kurzes Büschel (Emerger)", "Short tuft (emerger)"), spent: T("Ausgebreitet (Spinner)", "Spent (spinner)"), delta: T("Halb gespreizt (Delta)", "Half spread (delta)"), tent: T("Dachförmig (Köcherfliege)", "Tent (caddisfly)"), twin: T("Zwei gestutzte Büschel, vorn und hinten (Chubby)", "Two trimmed tufts, front and rear (Chubby)"), flat: T("Flach auf dem Rücken (Steinfliege)", "Flat on the back (stonefly)"), wet: T("Schräg nach hinten (Nassfliege)", "Slanted back (wet fly)"), sweep: T("Steiler Fächer nach hinten (CDC)", "Steep fan pointing back (CDC)"), streamer: T("Streamer-Flügel", "Streamer wing"), hollow: T("Rundum, rückwärts eingebunden (Hollow Fleye)", "All around, tied in reversed (hollow fleye)"), profile: T("In Fischform geschnitten (Baitfish)", "Trimmed to a fish shape (baitfish)"), wound: T("Kragen aus Flügelmaterial", "Collar of wing material") },
  };
  /* Stil, der gilt, wenn keiner gewählt ist; QUIET: steht nicht extra in der Zusammenfassung */
  const DEF_STYLE = { hackle: "collar", hackle2: "front", legs: "legs", case: "fold", hotspot: "collar", bead: "normal", thorax: "normal", head: "normal", body: "normal", wing: "tent", rear: "full" };
  const defStyle = s => s.type === "tail" ? (/^(microfib|biot|rubber)$/.test(s.material) ? "split" : "bunch") : DEF_STYLE[s.type];
  const QUIET = new Set(["tail", "body", "bead", "thorax", "head", "case", "legs", "rear"]);
  const SHELLED = new Set(["beetle", "hump", "foam", "scud", "isopod", "boat"]);
  /* manche Auswahl gibt es nur bei passendem Material */
  const hasStyle = s => FB.SLOT_DEFS[s.type].style && (s.type === "thorax" ? /^(dubbing|sealfur)/.test(s.material) : s.type === "head" ? /^(deerhair|foam)$/.test(s.material) : s.type === "tail" ? !/^(rabbit|marabou)$/.test(s.material) : true);
  /* Haare und Kunstfasern, aus denen sich ein Fischkörper binden lässt */
  const HAIRY = /^(bucktail|ep|nayat|craftfur|fox|calftail|poly)$/;
  const styleList = s => { let l = Object.entries(STYLES[s.type]); if (s.type === "wing") { const only = { foam: "post tent flat stub forward", rabbit: "tent flat streamer", squirrel: "tent flat streamer" }[s.material]; if (/^(biot|turkey|hackletip)$/.test(s.material)) l = l.filter(([k]) => k !== "bubble"); if (only) l = l.filter(([k]) => only.split(" ").includes(k)); if (!HAIRY.test(s.material)) l = l.filter(([k]) => !/^(hollow|profile)$/.test(k)); }
    if (s.type === "head" && s.material === "foam") l = [["normal", T("Popper (flache Front)", "Popper (flat face)")], ["diver", T("Slider (spitz)", "Slider (pointed)")]]; return l; };
  const styleName = s => (styleList(s).find(([k]) => k === s.style) || [0, (STYLES[s.type] || {})[s.style] || s.style])[1];
  const hasColor = s => FB.SLOT_DEFS[s.type].color && (s.type !== "weight" || s.material === "dumbbell") && !(s.type === "eyes" && s.material === "jungle") && !(s.type === "rear" && s.material === "wire");
  const hasColor2 = s => { const m = s.material, t = s.type; return FB.SLOT_DEFS[t].color2 && (t !== "head" || /^(brush|reversed)$/.test(m)) && (t === "body" && /^(beetle|bands)$/.test(s.style || "") || (t === "body" || t === "thorax" ? !/^(foam|rubber)$/.test(m) && !(t === "body" && /^(beetle|hump|foam|scud|isopod|boat|worm|ball)$/.test(s.style || "")) : !/^(rabbit|squirrel)$/.test(m) && !(t === "wing" && m === "foam"))); };
  /* dritte Farbe: Bucktail-Streamer mit drei Lagen, unten, Mitte, oben */
  const hasColor3 = s => s.type === "wing" && s.style === "streamer" && HAIRY.test(s.material) && !!s.color2;
  const hasLen = s => FB.SLOT_DEFS[s.type].len && !(s.type === "wing" && s.material === "foam" && s.style === "forward");
  const hasSweep = s => FB.SLOT_DEFS[s.type].sweep && !/^(parachute|vee|spent|stacker)$/.test(s.style || "");
  /* Dichte: beim Körper die Dicke, bei der Rippung der Abstand, bei der Perle die Größe */
  const hasDens = s => FB.SLOT_DEFS[s.type].dens && !(s.type === "body" && /^(worm|ball|foam)$/.test(s.style || "")) && !(s.type === "thorax" && /^(brush|rabbit)$/.test(s.material)) && !(/^(tail|wing)$/.test(s.type) && /^(biot|hackletip)$/.test(s.material)) && !(s.type === "tail" && (s.material === "rubber" || s.style === "three")) && !(s.type === "wing" && s.material === "foam" && s.style !== "post");
  const DENS = { body: [T("Dicke", "Thickness"), T("Dünn", "Thin"), T("Dick", "Thick")], rib: [T("Abstand", "Spacing"), T("Weit", "Wide"), T("Eng", "Tight")], bead: [T("Größe", "Size"), T("Klein", "Small"), T("Groß", "Large")] };
  DENS.thorax = DENS.body; const densOf = t => DENS[t] || [T("Dichte", "Density"), T("Dünn", "Sparse"), T("Dicht", "Dense")];
  const LENS = { short: T("Kurz", "Short"), med: T("Mittel", "Medium"), long: T("Lang", "Long"), xlong: T("Sehr lang", "Extra long") };
  const TYPE_COL = { dry: ["#FBF0D9", "#7A4E12"], nymph: ["#E4EEF1", "#1E5F74"], streamer: ["#EDE9F6", "#4F3D86"] };
  const NATURAL = ["brown", "black", "olive", "tan", "ginger", "dun", "gray", "cream", "white", "yellow", "orange", "red", "chartreuse", "green", "claret", "purple", "blue"], ALL = ["black", "olive", "brown", "tan", "ginger", "dun", "gray", "cream", "white", "peacock", "red", "orange", "chartreuse", "green", "yellow", "pink", "claret", "purple", "blue", "gold", "silver", "copper"];
  const COLSETS = {
    bead: ["gold", "silver", "copper", "black", "orange", "red", "pink", "chartreuse", "white", "purple", "blue"], rib: ["gold", "silver", "copper", "red", "black", "white", "olive", "brown", "yellow", "orange", "blue"],
    rear: ["black", "red", "orange", "yellow", "olive", "brown", "white", "chartreuse", "blue", "silver", "gold", "copper"], weight: ["silver", "gold", "copper", "black", "red", "yellow", "orange", "white", "chartreuse"], eyes: ["yellow", "silver", "gold", "copper", "red", "orange", "white", "black", "chartreuse", "blue"], shuck: ["tan", "brown", "olive", "ginger", "cream", "dun", "gray", "black", "white", "orange"], gills: ["white", "cream", "gray", "dun", "tan", "brown", "olive", "black"], flash: ["silver", "gold", "copper", "peacock", "red", "orange", "pink", "purple", "blue", "chartreuse", "olive", "brown", "white", "black"],
    hackle: ["grizzly", ...NATURAL], hackle2: ["grizzly", ...NATURAL], tail: [...ALL, "grizzly"], wing: [...ALL, "grizzly"], legs: ["grizzly", ...NATURAL], antennae: NATURAL,
    thread: ["black", "white", "olive", "brown", "tan", "gray", "cream", "red", "orange", "yellow", "chartreuse", "pink", "purple", "blue", "claret"], case: [...NATURAL, "silver", "gold", "copper"], hotspot: ["orange", "red", "pink", "chartreuse", "yellow", "cream", "white", "olive", "brown", "black", "uvbrown"], body: [...ALL, "uvbrown"], thorax: [...ALL, "uvbrown"],
  };
  /* Hakengrößen: -1 = 1/0 bis -6 = 6/0. Große Größen gibt es nur bei Streamerhaken */
  const hz = z => "#" + (z < 0 ? -z + "/0" : z);
  const sizesOf = s => { const m = s.type === "rear" ? "streamer" : s.material, ok = m === "streamer" ? z => z <= 12 : m === "jiglong" ? z => z >= -3 && z <= 14 : m === "heavy" || m === "allround" ? z => z >= 1 && z <= 18 : z => z > 1; return FB.SIZES.filter(z => ok(z) || z === s.size); };
  /* einen zweiten Haken gibt es nur bei Streamern */
  const mayRear = () => { const h = slotOf(st.build, "hook"); return flyType() === "streamer" || !!h && /^(streamer|jiglong|heavy|allround)$/.test(h.material); };
  const colorSet = type => COLSETS[type === "head" ? "thread" : type] || ALL;

  /* ---------- Zustand ---------- */
  /* Wie viele Muster auf einmal: am Handy volle Dreierreihen, die erste Kachel ist „Eigene Fliege bauen“ */
  const MEHR = 24, LIM = matchMedia("(max-width:700px)").matches ? 23 : MEHR;
  let st = { view: "catalog", f: { type: [], era: [], kind: [], diff: [] }, grp: "", q: "", menu: false, lim: LIM, y: 0, flyId: null, build: null, name: "", step: 0, sel: "body", cf: "color", tab: "about", undo: [], redo: [], toast: "", water: false, wcam: "side", wmove: "" };
  const bySlot = (a, b) => FB.SLOT_ORDER.indexOf(a.type) - FB.SLOT_ORDER.indexOf(b.type);
  /* Teile zum Vergleichen: ohne Angaben, die nur den Normalfall wiederholen */
  const plain = l => JSON.stringify(l.map(s => { const o = { ...s }; if (o.enabled === true) delete o.enabled; if (o.style && o.style === defStyle(o)) delete o.style; if (o.hackLen === "med") delete o.hackLen; return o; }));
  /* Gespeicherte Fliegen von früher: Beine steckten in der Hechel, Flügelscheide, zweite Hechel und andere Teile gab es nicht (vor v = 2);
     Parachute war ein Flügelstil, Schwanz und Flügel hatten keine eigenen Formen (vor v = 3). Einmal auf den heutigen Stand bringen */
  function upgrade(flyId, slots, v) {
    slots = slots.map(s => ({ ...s })); const f0 = flyId && FLY(flyId), f = f0 && (FB.OLD4[f0.id] ? { id: f0.id, slots: FB.OLD4[f0.id] } : f0), old = f && FB.OLD[f.id], old2 = f && FB.OLD2[f.id], h = v >= 2 ? -1 : slots.findIndex(s => s.type === "hackle" && /^(legs|bugs|knot)$/.test(s.style || ""));
    if (h >= 0 && !slots.some(s => s.type === "legs")) { const o = slots[h], l = { type: "legs", material: o.material === "synthetic" ? "rubber" : o.style === "knot" ? "pheasant" : "hacklefib", color: o.color, style: o.style, hackLen: o.hackLen || "med" }; if (o.enabled === false) l.enabled = false; slots[h] = l; }
    /* was seither aus einem Muster verschwunden ist, erst einmal im Stand von v = 2 anlegen */
    const at2 = t => { const o = f.slots.find(s => s.type === t); if (o) return o; const [material, color, color2, style, hackLen] = (old2 && old2[t] || "").split("/"), n = { type: t, material, color }; if (color2) n.color2 = color2; if (style) n.style = style; if (hackLen) n.hackLen = hackLen; return n; };
    if (old && !(v >= 2)) Object.keys(old).forEach(t => {
      const i = slots.findIndex(s => s.type === t);
      if (!old[t]) { const th = slots.find(s => s.type === "thorax"); if (i < 0 && !((t === "case" || t === "legs") && th && th.enabled === false)) slots.push({ ...at2(t) }); }
      else if (i >= 0 && ["material", "color", "color2", "style"].map(k => slots[i][k] || "").join("/") === old[t]) { const e = slots[i].enabled; slots[i] = { ...at2(t) }; if (e === false) slots[i].enabled = false; }
    });
    const find = t => slots.find(s => s.type === t), sig = s => ["material", "color", "color2", "style", "hackLen"].map(k => s[k] || "").join("/"), fresh = new Set(), up = s => s && s.enabled !== false, wing0 = up(find("wing")), para = wing0 && find("wing").style === "parachute", shuck = old2 && old2.shuck === 0 && find("tail") && sig(find("tail")) === old2.tail;
    if (old2) Object.keys(old2).forEach(t => {
      const now = f.slots.find(s => s.type === t), i = slots.findIndex(s => s.type === t);
      if (old2[t] === 0) { if (i < 0 && shuck) { const n = { ...now }; if (!up(find("tail"))) n.enabled = false; slots.push(n); slots = slots.filter(s => s.type !== "tail"); } return; }
      if (!now || i < 0 || sig(slots[i]) !== old2[t] || (t === "hackle" && now.style === "parachute" && !wing0)) return;
      const n = { ...now }; if (!up(slots[i])) n.enabled = false; slots[i] = n; fresh.add(n);
    });
    const w = find("wing"), hk = find("hackle"), tl = find("tail"), collar = up(hk) && (!hk.style || hk.style === "collar");
    if (para && hk && !fresh.has(hk) && hk.style !== "palmered") hk.style = "parachute";
    if (w && !fresh.has(w)) {
      if (w.style === "parachute") w.style = "post";
      else if (w.style === "post") { if (!w.hackLen) w.hackLen = "short"; }
      else if (w.style === "upright" && w.material !== "cdc" && up(w)) { if (collar) w.style = "split"; else if (w.material === "elk") w.style = "fan"; }
    }
    if (tl && !fresh.has(tl) && !tl.style && tl.material === "hacklefib" && w && w.style === "spent" && up(w)) tl.style = "fan";
    return upHook(flyId, slots.sort(bySlot));
  }
  /* vor v = 4: Haken hatten eine Farbe (heute sind alle dunkel), und manche Muster saßen auf einer allgemeineren Hakenform */
  function upHook(flyId, slots) {
    return slots.map(s => { if (s.type !== "hook") return s; const h = { ...s }, f = flyId && FLY(flyId); delete h.style; if (f && FB.OLD3[f.id] === h.material) h.material = (FB.OLD4[f.id] || f.slots).find(x => x.type === "hook").material; return h; });
  }
  /* unverändert gespeicherte Muster, die inzwischen neu gebunden sind (zwei Haken): auf die neue Fassung heben */
  const upRedo = (flyId, slots) => { const o = flyId && FB.OLD4[flyId]; return o && plain([...slots].sort(bySlot)) === plain([...o].sort(bySlot)) ? FLY(flyId).slots.map(s => ({ ...s })) : slots; };
  /* vor v = 5: Euro-Nymphen saßen auf längeren Haken, Bubble Emerger auf dem Klinkhamer-Haken */
  const upShort = (flyId, slots) => { const f = flyId && FLY(flyId), o = f && FB.OLD5[flyId]; return o ? slots.map(s => s.type === "hook" && s.material === o ? { ...s, material: f.slots.find(x => x.type === "hook").material } : s) : slots; };
  /* auf den heutigen Stand (v = 5) bringen */
  const VER = 5, current = (flyId, slots, v) => v >= VER ? slots : upShort(flyId, v >= 4 ? slots : upRedo(flyId, v >= 3 ? upHook(flyId, slots) : upgrade(flyId, slots, v)));
  let saved = store.get("flyento.builds", []).map(b => b && Array.isArray(b.slots) && !(b.v >= VER) ? { ...b, v: VER, slots: current(b.flyId, b.slots, b.v) } : b);
  /* Schreiben kann scheitern (privater Modus, Speicher voll): dann nicht „Gespeichert“ melden, sondern warnen */
  const NOSAVE = () => T("Speichern auf diesem Gerät nicht möglich (Speicher voll oder gesperrt). Nach dem Neuladen ist es weg.", "Saving on this device is not possible (storage full or blocked). It will be gone after a reload.");
  const persistSaved = () => store.set("flyento.builds", saved.slice(0, 40));
  let scratchWarned = false;
  const persistScratch = () => { if (st.build && st.build.custom && !store.set("flyento.scratch", { v: VER, build: st.build, name: st.name }) && !scratchWarned) { scratchWarned = true; note(NOSAVE()); } };

  function defaultSlot(type, flyType) {
    const d = {
      bead: { material: "tungsten", color: "gold" }, hook: { material: flyType === "dry" ? "dry" : flyType === "streamer" ? "streamer" : "nymph", size: 14 },
      thread: { material: "8/0", color: "brown" }, weight: { material: "lead", weight: "med" }, tail: { material: "hacklefib", color: "brown" },
      body: { material: "dubbing_syn", color: "olive" }, rib: { material: "copperw", color: "copper" }, thorax: { material: "peacock", color: "peacock" },
      hackle: { material: "rooster", color: "brown", style: "collar", hackLen: "med", hackSweep: 18 }, wing: { material: "elk", color: "tan", style: "tent" },
      head: { material: "thread", color: "brown" }, coat: { material: "uv" }, case: { material: "pheasant", color: "brown", style: "fold" }, legs: { material: "pheasant", color: "brown", style: "legs", hackLen: "med" },
      hackle2: { material: "rooster", color: "grizzly", style: "front", hackLen: "med" }, hotspot: { material: "thread", color: "orange", style: "collar" }, antennae: { material: "rubber", color: "brown" },
      eyes: { material: "stick", color: "yellow" }, shuck: { material: "zelon", color: "tan" }, gills: { material: "zelon", color: "white", style: "front" }, flash: { material: "krystal", color: "silver", style: "sides" }, rear: { material: "glass", color: "black", size: 8, style: "full" },
    }[type];
    return { type, ...d };
  }
  function makeScratch() {
    const slots = FB.SLOT_ORDER.map(t => { const s = defaultSlot(t, "nymph"); if (FB.SLOT_DEFS[t].optional && !["tail", "body", "head"].includes(t)) s.enabled = false; return s; });
    return { id: "scratch", custom: true, slots };
  }
  /* Bilder am Bindestock: unveränderte Muster als fertiges Bild (site/fliegen, erzeugt mit build/fliegen_bilder.html), alles andere zeichnet
     fly-render.js live. Kann ein Gerät das nicht (kein WebGL 2), bleibt das fertige Bild des Musters stehen */
  const flyPic = flySrc;
  const isStock = (id, slots) => { const f = id && FLY(id); return !!f && plain(f.slots) === plain(slots); };
  /* Hintergründe der 3D-Ansicht (gezeichnet in fly-render.js); die kleinen Bilder sind verkleinerte Aufnahmen davon */
  const SCENES = [["bench", T("Bindetisch", "Tying bench"), "/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5Ojf/2wBDAQoKCg0MDRoPDxo3JR8lNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzf/wAARCABaAJADASIAAhEBAxEB/8QAGgAAAwEBAQEAAAAAAAAAAAAAAQIDAAQFB//EACgQAAICAQQBAwMFAAAAAAAAAAABAhEDBBIhMUETM1EFInIyYXGBkf/EABcBAQEBAQAAAAAAAAAAAAAAAAABAgP/xAAZEQEBAQEBAQAAAAAAAAAAAAAAARECMQP/2gAMAwEAAhEDEQA/APmqQ6R34sGP04rYna7fk5JxUZySdpOkYnWulmFSGSMkMkEChqMkGgBQaDQaGqWjUNRqASjUNRqCDp8SyZUn0uWdr44XCObSyUMvPTVHXJUc+vXTnxOcFki4yPLnGm0/DPWk1CLlLhI8ub3Sb+XZrhO0mhGj1vp+lg8frZIqVuop9HVkxY8kds8ca/joX6SXEnGzXjwy5Ix2xm0jIVDI0yZDIVDIiihgIIBMYIVgBMAAFcWP1G74S7ZaOnxydcolshjk2t9Jjxz5YKr/ANRWacZOL8E8i3RfyhuniOXLPJ+p3+xJjMVmoj0Pp2oh6XozajJP7b8nVklDFHdkkkkeGxJGL89utTvIZDommOmbYOhkImMmRToIiYUwpzC2GwGACzWQdOmktso+ey0XUrOC2na4C8s2qcnRLFldOeSlkbi7RDJJRi15ZGwNlxLQYrC2KzSAxGM2IwjJjpkkxkwKphTJpjJkVRMNk0wpgUsNk7DYU9gsWzWA1gsWwWEM2K2BsDYBbFbA2K2VBbEbM2K2UBMZMkmMmBVMaySkFMgrYbJWGwK2aydmsKpZrJ2awKWCxLBYDtgbEbA2EM2K2BsVso9TS4sfoRk4Rk5cttWcOthHHnahwmrr4Ex6nLijthKl8NWRnNyk5Sdt9tmZzZdatlhUwpihNMHTCpCBQDplFCdXtYmn91HX5Jasctm3Daj3P6JAPuNuEMUPuBuFAB2abDGUd+Trwi08GGSpR2v5Rsfs4/xQxrHK2683LF45uMu0I2dGu95ficzMuk8BgYQMD//Z"], ["stream", T("Bergbach", "Mountain stream"), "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"], ["dusk", T("Abendsprung", "Evening rise"), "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"], ["under", T("Unter Wasser", "Underwater"), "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"], ["aurora", T("Polarlicht", "Northern lights"), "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"], ["sketch", T("Skizzenbuch", "Sketchbook"), "/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5Ojf/2wBDAQoKCg0MDRoPDxo3JR8lNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzf/wAARCABaAJADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAECAwQG/8QAKRAAAgIBAwQCAQQDAAAAAAAAAAECESEDMUESUWFxBJEiEzKB8CNScv/EABcBAQEBAQAAAAAAAAAAAAAAAAABAwL/xAAaEQEBAQEBAQEAAAAAAAAAAAAAARECIRIT/9oADAMBAAIRAxEAPwD00UaRRMUaJGDQ6wWkTwzRACKQIpAJIpIMBl7Y9gFZCg6c22w6VfP2wE0KinHlMTxv9gS0S9jTD2MPlJ/pYdK8+iW5NCUottKSbXCYmjn0lJ6q6Hzl+DL5km9eSfBn+nm4645+rjqkjN09nZCcpfEtSba3ZzwTU0083sa8+zXPXlx3xRaJikWkuwFVhlomlTwXS7ANIrZCSXYdW6pUgBK8y/hFoEl2ClewA6tBeeR0rWApWAhNFOK7EtLsBLXTtsJq0W0uxmlVqlS2AiMIwvpil6RM9KE3copvu0aUuxLS7EyErPpUUkkklwjLojF/jFJ+EbNeDOSXYocTREItWBdYLRGaLQFJDit35FmsBDqrLW/YCxpEtSrdfQ6l3X0A+UHIVK1lfQvyvdfQDFJYBp9wafcBcESw4+cFJYWWRNO40+e3gBEsqsbslryBDM5FyXlmcl5YB1xj+5pFR19N7SRnDTiqxfsqWjpTVShEg6ItSTpplxOFfGnpPq0Zuv8AWTOrQ1etU1UluhpjdBHdr+RIbtO+xRdWCBByAchyF5XAXkAZMtqG2JgDIf7vSKbohWsvkBcEsrghgTIzkWzOQExl7+jRMyizSLA1TJn+Mo6i32Y0wm/8eQN0yk/BEXhFJgO+l7Oir8E3kOcOgG3nYSq/2i6ne30HVnZgVfgTdJicm3hfYvbtgCfVmnXCFY2ybAV4IbHZLYEyZnKXsqTM5MCYs0TMYmkdgNosy1puWpp6Uf8ApmkTD4ufkajfclWO6LxQ0st9T9EopFRX8jwSgQD5Qf3cOUJgD/uRP2DF3AT9smnd9T9FMlgKyWx8EMCZMzkymZyA/9k="]];
  let scene = store.get("flyento.bg", "bench"); if (!SCENES.some(x => x[0] === scene)) scene = "bench";
  const sceneHtml = () => `<details class="wb-menu wb-bg"><summary>${ICON.pic}<span>${T("Hintergrund", "Background")}</span></summary><div role="group" aria-label="${T("Hintergrund", "Background")}">${SCENES.map(([id, n, d]) => `<button type="button" class="${id === scene ? "on" : ""}" aria-pressed="${id === scene}" data-bg="${id}"><img src="data:image/jpeg;base64,${d}" alt="" width="72" height="45"><span>${n}</span></button>`).join("")}</div></details>`;
  let pFly = null, noGL = false;
  function loadFly() {
    if (!pFly) pFly = loadThree(BV).then(() => typeof FlyModel === "undefined" ? loadScript("fly-model.js?v=" + BV) : 0).then(() => window.FlyRender ? 0 : loadScript("fly-render.js?v=" + BV)).then(() => { if (!FlyRender.supported()) { noGL = true; throw new Error("WebGL 2 fehlt"); } FlyRender.scene(scene); }).catch(e => { if (!noGL) pFly = null; throw e; });
    return pFly;
  }
  /* Erst rechnen, wenn das Bild in die Nähe des Bildschirms kommt */
  const near = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; near.unobserve(e.target); const f = e.target._near; e.target._near = null; if (f) f(); }), { rootMargin: "200px" }) : null;
  const whenNear = (el, f) => { if (!near) { f(); return; } el._near = f; near.observe(el); };
  const picHtml = (id, big, label) => `<img src="${flyPic(id + (big ? "" : "_s") + ".webp")}" alt="${E(label || "")}" width="${big ? 1120 : 448}" height="${big ? 600 : 240}" decoding="async">`;
  /* Bild in ein Feld: el, Muster-ID, Teile, o = {big, only, N, label}. Bis das neue Bild da ist, bleibt das alte stehen */
  function paintFly(el, id, slots, o) {
    const build = { id: id || "scratch", slots }, live = window.FlyRender && FlyRender.views.find(v => v.host === el), job = el._job = {};
    /* ohne Zeichner: das fertige Bild des Grundmusters, bei Bindeschritten und eigenen Fliegen gar keins */
    const alt = () => { if (el._job !== job) return; const base = id && FLY(id) && !o.only; el.innerHTML = base ? picHtml(id, o.big, o.label) : ""; el.classList.toggle("empty", !base); };
    el.classList.remove("empty");
    if (!o.only && isStock(id, slots)) {
      if (live) live.destroy();
      el.innerHTML = picHtml(id, o.big, o.label); el.firstChild.onerror = () => { el.innerHTML = ""; live3d(); }; return;
    }
    if (noGL) { alt(); return; }
    if (live) { live.update(build, o.only); live.cv.setAttribute("aria-label", o.label || ""); return; }
    live3d();
    function live3d() { whenNear(el, () => loadFly().then(() => {
      if (!el.isConnected || el._job !== job) return;
      const v = FlyRender.view(el, { build, only: o.only, N: o.N, label: o.label, onready: () => [...el.children].forEach(x => { if (x !== v.cv) x.remove(); }), onfail: () => { noGL = true; alt(); } });
    }).catch(alt)); }
  }
  const styleOf = s => s.style || defStyle(s);
  const slotOf = (b, t) => b.slots.find(s => s.type === t);
  const isOn = s => s && s.enabled !== false;
  /* Haken nach Art: leichte Trockenhaken und alle Jig-Formen */
  const DRY_HOOK = /^(dry|drywide|drylong|emerger)$/, JIG_HOOK = /^jig/;
  const flyType = () => { const f = st.flyId && FLY(st.flyId); if (f) return f.type; const h = slotOf(st.build, "hook"); const w = slotOf(st.build, "wing"); return h ? (DRY_HOOK.test(h.material) ? "dry" : h.material === "streamer" || JIG_HOOK.test(h.material) && isOn(w) && w.style === "streamer" ? "streamer" : "nymph") : "nymph"; };

  /* ---------- Hilfen ---------- */
  const beadMm = size => size >= 20 ? 1.5 : size === 18 ? 2.0 : size === 16 ? 2.3 : size === 14 ? 2.8 : size === 12 ? 3.3 : size === 10 ? 3.8 : size === 8 ? 4.0 : size === 6 ? 4.6 : 5.5;
  const beadAt = (hook, bead) => hook.size + (bead.dens === "low" ? 2 : bead.dens === "high" ? -2 : 0);
  const wireMm = size => size >= 18 ? T(".010″ (0,25 mm)", ".010″ (0.25 mm)") : size >= 12 ? T(".015″ (0,38 mm)", ".015″ (0.38 mm)") : size >= 8 ? T(".020″ (0,50 mm)", ".020″ (0.50 mm)") : T(".025″ (0,65 mm)", ".025″ (0.65 mm)");
  const partText = s => {
    const def = FB.SLOT_DEFS[s.type], m = MAT(s.type, s.material), c = s.color && COLOR(s.color), a = [];
    if (m) a.push(m.n); if (hasColor(s) && c) { const c2 = s.color2 && s.color2 !== s.color && hasColor2(s) && COLOR(s.color2); const c3 = s.color3 && hasColor3(s) && COLOR(s.color3); a.push(c.n + (c2 ? " + " + c2.n : "") + (c3 ? " + " + c3.n : "")); }
    if (def.size && s.size) a.push(hz(s.size));
    if (def.weight && s.weight) a.push(WEIGHTS[s.weight] || s.weight);
    if (s.style && hasStyle(s) && !(QUIET.has(s.type) && s.style === defStyle(s))) a.push(styleName(s));
    if (s.type === "body" && s.shell && SHELLED.has(s.style)) { const sc = COLOR(s.shell); if (sc) a.push(T("Rücken: ", "Shellback: ") + sc.n); }
    if (hasLen(s) && s.hackLen && s.hackLen !== "med") a.push(LENS[s.hackLen].toLowerCase());
    if (hasDens(s) && s.dens) a.push(densOf(s.type)[s.dens === "low" ? 1 : 2].toLowerCase());
    return a.join(" · ");
  };
  function warnings() {
    const b = st.build, w = [], get = t => slotOf(b, t), on = s => isOn(s);
    const ft = flyType(), bead = get("bead"), weight = get("weight"), hook = get("hook"), hackle = get("hackle"), thread = get("thread"), wing = get("wing"), light = hook && DRY_HOOK.test(hook.material);
    if (ft === "dry" && on(weight)) w.push(T("Beschwerung an einer Trockenfliege: Sie schwimmt dann nicht mehr.", "Weight on a dry fly: it will no longer float."));
    if (ft === "dry" && on(bead)) w.push(T("Eine Perle zieht eine Trockenfliege unter Wasser.", "A bead pulls a dry fly under water."));
    if (on(bead) && hook && hook.size >= 18 && bead.material === "tungsten") w.push(T("Perle ist für Hakengröße " + hz(hook.size) + " sehr groß; eher Perlen unter 2 mm verwenden.", "The bead is very large for hook size " + hz(hook.size) + "; better use beads under 2 mm."));
    if ((on(hackle) && hackle.material === "cdc" || on(wing) && wing.material === "cdc") && thread && thread.material === "140d") w.push(T("140-Denier-Faden zerdrückt empfindliches CDC. Feineren Faden wählen.", "140-denier thread crushes delicate CDC. Choose a finer thread."));
    if (on(hackle) && /^(parachute|vee)$/.test(hackle.style) && !(on(wing) && /^(post|upright|split|fan)$/.test(wing.style || ""))) w.push(T("Diese Hechel braucht einen Pfosten: beim Flügel die Form „Pfosten“ wählen.", "This hackle needs a post: choose the shape “Post” for the wing."));
    if (on(hackle) && hackle.style === "stacker" && !on(get("thorax"))) w.push(T("Beim Hackle Stacker liegt die Hechel über dem Brustkorb: Dafür einen Brustkorb ergänzen.", "On a hackle stacker the hackle lies over the thorax: add a thorax for it."));
    if (light && (on(weight) && weight.material === "dumbbell" || (on(bead) && bead.material === "tungsten"))) w.push(T("Ein leichter Trockenhaken ist für Beschwerung zu schwach und kann sich aufbiegen.", "A light dry-fly hook is too weak for weight and can bend open."));
    if (hook && hook.material === "streamer" && hook.size >= 14) w.push(T("Streamerhaken in Größe " + hz(hook.size) + " ist sehr klein; üblich sind #2 bis #10.", "A streamer hook in size " + hz(hook.size) + " is very small; #2 to #10 are usual."));
    if (hook && hook.material === "midge" && hook.size < 18) w.push(T("Midge-Haken gibt es nur klein, üblich sind #18 bis #26. Für größere Fliegen passt der Larvenhaken.", "Midge hooks only come small, #18 to #26 are usual. For bigger flies take the larva hook."));
    if (hook && /^dry/.test(hook.material) && hook.size <= 8 && !on(wing) && !on(hackle)) w.push(T("Große Trockenfliegen schwimmen besser mit Flügel oder Hechel aus Haar.", "Large dry flies float better with a wing or hackle made of hair."));
    if (on(wing) && wing.style === "streamer" && ft !== "streamer") w.push(T("Der lange Streamer-Flügel passt eher zu Streamern.", "The long streamer wing suits streamers better."));
    if (ft === "streamer" && thread && thread.material === "8/0") w.push(T("8/0-Faden reißt bei Rehhaar und Streamern leicht. 6/0 oder 140 Denier ist stabiler.", "8/0 thread breaks easily with deer hair and streamers. 6/0 or 140 denier is stronger."));
    if (on(get("rear")) && !mayRear()) w.push(T("Ein zweiter Haken passt nur zu Streamern. Dafür einen Streamerhaken wählen.", "A second hook only suits streamers. Choose a streamer hook for it."));
    return w;
  }
  /* Zeitstil: Einordnung nach Alter und Bindeweise (build/fly_era.js) */
  const ERA = { m: T("Modern", "Modern"), t: T("Traditionell", "Traditional"), z: T("Zeitlos", "Timeless") };
  const ERA_TXT = { m: T("Neueres Muster oder neuere Materialien: Jighaken, Tungsten, CDC-Wicklungen, Kunstfasern, Gelenk", "Newer pattern or newer materials: jig hooks, tungsten, CDC wraps, synthetics, joints"), t: T("Klassisches Muster in alter Bindeweise", "Classic pattern tied the old way"), z: T("Seit Jahrzehnten bewährt und bis heute in vielen Dosen", "Proven for decades and still in many fly boxes") };
  /* Zu jedem Muster die Angaben aus neu.js: p = [Name, Typ, Imitiert, Haken, Einsatz, Gruppen, Rezept, Muster-ID, alter Name] */
  let ROWS = null;
  const rows = () => ROWS || (ROWS = FB.FLIES.map(f => { const p = (window.atlasRowFor && atlasRowFor(f.id)) || [f.name, FB.TYPES[f.type], f.tag, "", "", [], "", f.id]; return { f, p, x: fold((window.atlasText ? atlasText(p) : p.join(" ")) + " " + f.tag + " " + ERA[f.era]) }; }));
  const rowOf = id => rows().find(r => r.f.id === id);
  const fold = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const recipeOf = r => r.p[6] && typeof RECIPES !== "undefined" ? RECIPES.find(x => x.id === r.p[6]) : null;
  const grpPills = l => l.map(id => GROUP_BY_ID[id] ? `<button type="button" class="pill" data-open="${id}">${E(GROUP_BY_ID[id].de)}</button>` : "").join("");

  /* ---------- Katalog: alle Muster mit Vorbild, Haken, Einsatz und Binderezept ---------- */
  const KINDS = { rear: r => r.f.slots.some(s => s.type === "rear" && s.enabled !== false), cdc: r => r.f.slots.some(s => s.material === "cdc" && s.enabled !== false), jig: r => r.f.slots.some(s => s.type === "hook" && JIG_HOOK.test(s.material)), starter: r => !!recipeOf(r) };
  /* Filter: Art, Zeitstil und Schwierigkeit gelten als „oder“, Besonderheiten als „und“; skip lässt eine Gruppe für die Zahlen im Menü weg */
  const NOF = () => ({ type: [], era: [], kind: [], diff: [] });
  const filtered = () => st.f.type.length + st.f.era.length + st.f.kind.length + st.f.diff.length + (st.grp ? 1 : 0);
  const hits = skip => { const q = fold(st.q.trim()), F = st.f; return rows().filter(r => (skip === "type" || !F.type.length || F.type.includes(r.p[1])) && (skip === "era" || !F.era.length || F.era.includes(r.f.era)) && (skip === "diff" || !F.diff.length || F.diff.includes(String(r.f.diff))) && F.kind.every(k => KINDS[k](r)) && (skip === "grp" || !st.grp || r.p[5].includes(st.grp)) && (!q || r.x.includes(q))); };
  let SECT = null;
  const sect = () => { if (SECT) return SECT;
    const ORDER = [T("Trockenfliege", "Dry fly"), "Emerger", "Spinner", T("Nymphe", "Nymph"), T("Nassfliege", "Wet fly"), "Terrestrial", T("Attraktor", "Attractor"), "Streamer"], at = t => { const i = ORDER.indexOf(t); return i < 0 ? 99 : i; };
    return SECT = [["type", T("Art", "Type"), [...new Set(rows().map(r => r.p[1]))].sort((a, b) => at(a) - at(b) || a.localeCompare(b, LANG)).map(t => [t, t])],
      ["era", T("Zeitstil", "Era"), ["m", "z", "t"].map(k => [k, ERA[k], ERA_TXT[k]])],
      ["kind", T("Besonderheit", "Feature"), [["cdc", T("Mit CDC", "With CDC")], ["jig", T("Jig-Haken", "Jig hook")], ["rear", T("Zwei Haken (Gelenk)", "Two hooks (articulated)")], ["starter", T("In der Starter-Box", "In the starter box")]]],
      ["diff", T("Schwierigkeit", "Difficulty"), Object.keys(FB.DIFF).map(d => [d, FB.DIFF[d]])]]; };
  const nPat = n => T(`${n} Muster`, `${n} ${n === 1 ? "pattern" : "patterns"}`);
  /* Filtermenü: am Desktop eine Spalte links neben den Mustern, am Handy eine Schublade */
  function filterHtml() {
    const grps = [...new Set(rows().flatMap(r => r.p[5]))].filter(id => GROUP_BY_ID[id]).sort((a, b) => GROUP_BY_ID[a].de.localeCompare(GROUP_BY_ID[b].de, LANG));
    return `<div class="bf-h"><b id="bfT">Filter</b><button type="button" class="bf-x" data-bmenu="0" aria-label="${T("Filter schließen", "Close filters")}">${ICON.x}</button></div>
      <div class="bf-b"><label class="bf-g"><span class="bf-l">${T("Imitiert", "Imitates")}</span><select id="bGrp"><option value="">${T("alle Insekten", "all insects")}</option>${grps.map(id => `<option value="${id}">${E(GROUP_BY_ID[id].de)}</option>`).join("")}</select></label>
      ${sect().map(([k, n, l]) => `<fieldset class="bf-g"><legend class="bf-l">${n}</legend>${l.map(([v, t, h]) => `<label class="bf-o"><input type="checkbox" data-ff="${k}" value="${E(v)}"><span>${E(t)}${h ? `<small>${E(h)}</small>` : ""}</span><i></i></label>`).join("")}</fieldset>`).join("")}</div>
      <div class="bf-e"><button type="button" class="btn" data-breset="1">${T("Zurücksetzen", "Reset")}</button><button type="button" class="btn pri" data-bmenu="0" id="bfN"></button></div>`;
  }
  /* Liste und Zahlen neu, ohne Suchfeld und Menü neu aufzubauen: Fokus und Rollstand bleiben */
  function paintCat() {
    const l = $("#bList"); if (!l) return; l.innerHTML = listHtml(); paintThumbs();
    const n = filtered(), b = $("#bMenu"); b.classList.toggle("has", !!n); b.querySelector("i").textContent = n || ""; b.setAttribute("aria-label", "Filter" + (n ? T(`, ${n} aktiv`, `, ${n} active`) : ""));
    $("#bGrp").value = st.grp; $("#bfN").textContent = T(`${nPat(hits().length)} zeigen`, `Show ${nPat(hits().length)}`);
    host.querySelectorAll("[data-ff]").forEach(x => { const k = x.dataset.ff, on = st.f[k].includes(x.value), m = hits(k).filter(r => k === "type" ? r.p[1] === x.value : k === "era" ? r.f.era === x.value : k === "diff" ? String(r.f.diff) === x.value : KINDS[x.value](r)).length; x.checked = on; x.disabled = !m && !on; x.parentNode.classList.toggle("off", !m && !on); x.parentNode.lastElementChild.textContent = m; });
  }
  const narrow = () => !!window.matchMedia && matchMedia("(max-width:900px)").matches;
  function menu(open, focus) {
    st.menu = open; const c = $("#bCat"), b = $("#bMenu"); if (!c) return; c.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
    const f = $("#bFil"); if (narrow()) { f.setAttribute("role", "dialog"); f.setAttribute("aria-modal", "true"); } else { f.removeAttribute("role"); f.removeAttribute("aria-modal"); }
    if (focus) (open ? f.querySelector(".bf-x") : b).focus({ preventScroll: true });
  }
  const catalogHtml = () => `<div id="bCat" class="bcat ${st.menu ? "open" : ""}"><div class="bbar"><button type="button" id="bMenu" class="bf-btn" data-bmenu="1" aria-expanded="${!!st.menu}" aria-controls="bFil">${ICON.menu}<span>Filter</span><i></i></button><label class="sr" for="bQ">${T("Muster suchen", "Search patterns")}</label><input type="search" id="bQ" placeholder="${T("Muster, Insekt oder Einsatz suchen …", "Search pattern, insect or use …")}" value="${E(st.q)}"></div><div class="bf-bg" data-bmenu="0"></div><aside id="bFil" class="bfil" aria-labelledby="bfT">${filterHtml()}</aside><div id="bList"></div></div>`;
  function listHtml() {
    const list = hits(), tag = (k, v, n) => `<button type="button" class="bf-tag" data-fx="${k}" data-v="${E(v)}" aria-label="${T(`Filter ${E(n)} entfernen`, `Remove filter ${E(n)}`)}">${E(n)}${ICON.x}</button>`;
    const act = (st.grp ? tag("grp", st.grp, GROUP_BY_ID[st.grp].de) : "") + sect().map(([k, , l]) => l.filter(o => st.f[k].includes(o[0])).map(o => tag(k, o[0], o[1])).join("")).join("");
    const cards = list.slice(0, st.lim).map(r => { const { f, p } = r, c = TYPE_COL[f.type]; return `<article class="bcard"><button type="button" class="bc-main" data-fly="${f.id}"><span class="bthumb" data-thumb="${f.id}"></span><span class="bname">${E(f.name)}</span><span class="bmeta"><span class="btag" style="--tb:${c[0]};--tc:${c[1]}">${E(p[1])}</span><span class="btag era" title="${E(ERA_TXT[f.era])}">${ERA[f.era]}</span><span class="bdiff">${E(p[3])}</span></span><span class="bsub">${E(p[2])}</span></button>
      <span class="bc-foot"><button type="button" data-sheet="${f.id}" aria-label="${T("Binderezept: ", "Recipe: ")}${E(f.name)}">${T("Binderezept", "Recipe")}</button><button type="button" data-fly="${f.id}">${T("Bauen", "Build")}</button></span></article>`; }).join("");
    return `<div class="bf-act"><span class="hint" role="status">${list.length ? nPat(list.length) : T("Kein Muster passt dazu.", "No pattern matches.")}</span>${act}${act || st.q ? `<button type="button" class="linkbtn" data-breset="1">${T("Alle zeigen", "Show all")}</button>` : ""}</div>
      <div class="bgrid bmus"><button type="button" class="bcard bnew" data-new="1"><span class="bplus">+</span><span class="bname">${T("Eigene Fliege bauen", "Build your own fly")}</span><span class="bsub">${T("Starte bei null und setze Haken, Körper, Hechel und Flügel selbst zusammen.", "Start from scratch and put together hook, body, hackle and wing yourself.")}</span></button>${cards}</div>${list.length > st.lim ? `<button type="button" class="btn more-btn" data-bmore="1">${T(`Weitere ${Math.min(MEHR, list.length - st.lim)} Muster anzeigen (${list.length - st.lim} übrig)`, `Show ${Math.min(MEHR, list.length - st.lim)} more patterns (${list.length - st.lim} left)`)}</button>` : ""}
      <p class="hint">${T("Hakengrößen sind Richtwerte. Als Orientierung: Größe und Silhouette zuerst, Farbe danach.", "Hook sizes are guidelines. As a rule of thumb: size and silhouette first, color second.")}</p>`;
  }

  /* ---------- Rezeptblatt: alles zu einem Muster auf einen Blick, im Dialog über der Seite ---------- */
  const factsHtml = r => { const p = r.p; return `<dl class="fs-facts"><div><dt>${T("Imitiert", "Imitates")}</dt><dd>${E(p[2])}</dd></div>${p[3] ? `<div><dt>${T("Haken", "Hook")}</dt><dd>${E(p[3])}</dd></div>` : ""}${p[4] ? `<div><dt>${T("Einsatz", "Use")}</dt><dd>${E(p[4])}</dd></div>` : ""}</dl>${p[5].length ? `<div class="pillrow">${grpPills(p[5])}</div>` : ""}`; };
  /* Rezept der Starter-Box, sonst Material und Schritte des Baukasten-Musters */
  const recipeHtml = r => { const c = recipeOf(r), f = r.f; if (c) return `<div class="fs-rec">${recBody(c)}</div>`;
    return `<div class="fs-rec"><div><h4>Material</h4><dl class="parts">${f.slots.filter(isOn).map(s => `<div><dt>${E(short(FB.SLOT_DEFS[s.type].n))}</dt><dd>${E(partText(s))}</dd></div>`).join("")}</dl></div><div><h4>${T("Bindeschritte", "Tying steps")}</h4><ol>${f.steps.map(x => `<li>${E(x)}</li>`).join("")}</ol></div></div>`; };
  /* Rollstand der Seite, auch während der Dialog sie festhält */
  const pageY = () => document.body.style.position === "fixed" ? -parseFloat(document.body.style.top) || 0 : scrollY;
  function openSheet(id) {
    const r = rowOf(id); if (!r) return false; const { f, p } = r, c = recipeOf(r), dlg = $("#dlg");
    $("#dlgBody").innerHTML = `<div class="fs"><div class="dh"><div class="eb mono">${E(p[1])} · ${ERA[f.era]} · ${FB.DIFF[f.diff]}</div><h2 id="dlgTitle">${E(f.name)}</h2><div class="s">${E(f.tag)}</div></div>
      <div class="db"><div><div class="${c && c.fm ? "fs-two" : ""}"><figure class="fs-pic"><span class="bthumb">${picHtml(f.id, true, f.name)}</span></figure>${c ? recPhoto(c) : ""}</div>${factsHtml(r)}</div>
      <div>${recipeHtml(r)}<div class="actions"><button type="button" class="btn pri" data-bopen="${f.id}">${T("Im Baukasten öffnen", "Open in the builder")}</button><button type="button" class="btn" data-bopen="${f.id}" data-to="bench">${T("Bindeanleitung", "Tying guide")}</button><button type="button" class="btn" data-bopen="${f.id}" data-to="water">${T("Im Wasser ansehen", "See it in the water")}</button></div></div></div></div>`;
    dlg.classList.remove("hidden"); lockBody(); dlg.scrollTop = 0; $("#dlgX").focus({ preventScroll: true }); return true;
  }
  let thumbObs = null;
  function paintThumbs() {
    const els = host.querySelectorAll("[data-thumb]:not([data-done])"); if (!els.length) return;
    const draw = el => { const f = FLY(el.dataset.thumb); if (!f) return; el.dataset.done = "1"; paintFly(el, f.id, f.slots, {}); };
    if (!("IntersectionObserver" in window)) { els.forEach(draw); return; }
    if (thumbObs) thumbObs.disconnect();
    thumbObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { draw(e.target); thumbObs.unobserve(e.target); } }), { rootMargin: "300px" });
    els.forEach(el => thumbObs.observe(el));
  }

  /* ---------- Baukasten ---------- */
  const I = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = { rule: I('<path d="M3 15.5L15.5 3 21 8.5 8.5 21z"/><path d="M7 11.5l2 2M10 8.5l3 3M13 5.5l2 2"/>'), menu: I('<path d="M4 6h16M4 12h16M4 18h16"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'), back: I('<path d="M15 5l-7 7 7 7"/>'), undo: I('<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 6 6"/>'), redo: I('<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 0 0-6 6"/>'), more: I('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'), trash: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), pic: I('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 3 3.5-4 4.5 5"/>'), home: I('<path d="M4 4v6h6"/><path d="M5 10a8 8 0 1 1-1 5"/>'), plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'), drop: I('<path d="M14 6l4 4M12 4l8 8M16 8l-9 9-4 1 1-4 9-9"/>') };
  const short = n => n.replace(/\s*\([^()]*\)\s*$/, ""); const inner = n => (n.match(/\(([^()]*)\)\s*$/) || [])[1] || "";
  const swBg = c => c.barred ? "repeating-linear-gradient(45deg,#d8d8d8 0 3px,#3a3a3a 3px 6px)" : c.hex;
  const dotBg = s => { const c = hasColor(s) && s.color && COLOR(s.color), c2 = c && hasColor2(s) && s.color2 && s.color2 !== s.color && COLOR(s.color2); return c ? (c2 && !c.barred && !c2.barred ? `linear-gradient(135deg,${c.hex} 50%,${c2.hex} 50%)` : swBg(c)) : s.type === "hook" ? "#34383D" : "#8D949B"; };
  /* Leiste unter dem Bild: alle Teile, die an der Fliege sind */
  function partsHtml() {
    return FB.SLOT_ORDER.map(t => slotOf(st.build, t)).filter(isOn).map(s => `<button type="button" class="wb-part ${st.sel === s.type ? "on" : ""}" aria-pressed="${st.sel === s.type}" data-part="${s.type}"><i style="background:${dotBg(s)}"></i>${E(short(FB.SLOT_DEFS[s.type].n))}</button>`).join("")
      + `<button type="button" class="wb-part add ${st.sel === "+" ? "on" : ""}" aria-pressed="${st.sel === "+"}" data-part="+">${ICON.plus}${T("Teil hinzufügen", "Add a part")}</button>`;
  }
  const colorFields = s => { const l = []; if (hasColor(s)) l.push(["color", T("Farbe", "Color")]); if (hasColor2(s)) l.push(["color2", T("Zweite Farbe", "Second color")]); if (hasColor3(s)) l.push(["color3", T("Dritte Farbe", "Third color")]); if (s.type === "body" && SHELLED.has(s.style)) l.push(["shell", T("Rücken", "Shellback")]); return l; };
  const curField = s => { const l = colorFields(s); return l.some(x => x[0] === st.cf) ? st.cf : l.length ? l[0][0] : null; };
  const segHtml = (s, f, label, opts, val) => `<div class="wi-f"><span class="wi-l" id="wl-${f}">${label}</span><div class="wi-seg" role="group" aria-labelledby="wl-${f}">${opts.map(([k, n]) => `<button type="button" class="${String(k) === String(val) ? "on" : ""}" aria-pressed="${String(k) === String(val)}" data-set="${f}" data-v="${k}">${n}</button>`).join("")}</div></div>`;
  /* Auswahl aus vielen Möglichkeiten: immer als Dropdown */
  const selHtml = (t, f, label, opts, val) => `<label class="wi-f"><span class="wi-l">${label}</span><select data-f="${f}" data-t="${t}">${opts.map(([k, n]) => `<option value="${k}" ${String(k) === String(val) ? "selected" : ""}>${E(n)}</option>`).join("")}</select></label>`;
  /* Hakenauswahl: Umriss und Name, nach Art gruppiert; die kurze Hilfe steht beim gewählten Haken */
  const HOOK_SETS = [
    [T("Trocken", "Dry"), [["dry", "Standard"], ["drywide", T("Weiter Bogen", "Wide gape")], ["drylong", T("Lang", "Long")], ["emerger", "Klinkhamer"], ["emshort", T("Emerger kurz", "Short emerger")]]],
    [T("Gebogen", "Curved"), [["midge", "Midge"], ["scud", "Scud"], ["czech", T("Larve", "Larva")], ["bigbug", T("Extralang", "Extra-long")]]],
    [T("Nymphe und Allround", "Nymph and all-round"), [["nymph", T("Nymphe", "Nymph")], ["allround", T("Allround", "All-round")], ["heavy", T("Kräftig", "Heavy")], ["shorty", T("Kurz", "Short")]]],
    [T("Jig und Streamer", "Jig and streamer"), [["jig", "Jig"], ["jigshort", T("Jig kurz", "Short jig")], ["jiglong", T("Jig lang", "Long jig")], ["streamer", "Streamer"]]]];
  const hookSvg = id => { const h = FB.HOOKS[id]; return h ? `<svg viewBox="-20 -21 176 94" aria-hidden="true"><path d="${h.d}" stroke-width="${(h.w * 1.9).toFixed(1)}"/></svg>` : ""; };
  const hookHtml = s => `<div class="wi-f"><span class="wi-l">${T("Hakenform", "Hook shape")} <em>${T("ohne Widerhaken, dunkel", "barbless, dark")}</em></span>${HOOK_SETS.map(([g, l]) => `<div class="wi-hooks" role="group" aria-label="${g}"><span>${g}</span>${l.map(([id, n]) => `<button type="button" class="${id === s.material ? "on" : ""}" aria-pressed="${id === s.material}" title="${E(MAT("hook", id).n)}" data-set="material" data-v="${id}">${hookSvg(id)}<small>${n}</small></button>`).join("")}</div>`).join("")}${FB.HOOKS[s.material] ? `<p class="wi-use"><b>${E(MAT("hook", s.material).n)}</b>${E(FB.HOOKS[s.material].use)}</p>` : ""}</div>`;
  /* Einstellungen zum gewählten Teil */
  function inspHtml() {
    if (st.sel === "+") {
      const off = FB.SLOT_ORDER.filter(t => !isOn(slotOf(st.build, t)) && (t !== "rear" || mayRear()));
      return `<div class="wi-h"><div class="wi-t"><b>${T("Teil hinzufügen", "Add a part")}</b><small>${T("Was soll noch an die Fliege?", "What else goes on the fly?")}</small></div></div><div class="wi-add">${off.map(t => `<button type="button" data-add="${t}">${ICON.plus}<span><b>${E(short(FB.SLOT_DEFS[t].n))}</b>${inner(FB.SLOT_DEFS[t].n) ? `<small>${E(inner(FB.SLOT_DEFS[t].n))}</small>` : ""}</span></button>`).join("") || `<p class="hint">${T("Alle Teile sind schon dabei.", "All parts are already on the fly.")}</p>`}</div>`;
    }
    const t = st.sel, def = FB.SLOT_DEFS[t], s = slotOf(st.build, t); if (!s) return "";
    const mats = FB.MATERIALS[t] || [], f = []; let c = "";
    if (t !== "hook" && mats.length > 1) f.push(selHtml(t, "material", "Material", mats.map(m => [m.id, m.n]), s.material));
    if (def.size) f.push(selHtml(t, "size", T("Hakengröße", "Hook size"), sizesOf(s).map(z => [z, hz(z)]), s.size));
    if (t === "hook") f.push(hookHtml(s));
    if (hasStyle(s)) { f.push(selHtml(t, "style", T("Form", "Shape"), styleList(s), styleOf(s))); }
    const k0 = t === "hook" ? 1 : f.length; /* Material und Form stehen über der Farbe */
    if (colorFields(s).length) c = pickerHtml(s);
    if (def.weight && s.material !== "dumbbell") f.push(segHtml(s, "weight", T("Menge", "Amount"), Object.entries(WEIGHTS), s.weight));
    if (hasLen(s)) f.push(segHtml(s, "hackLen", t === "hackle" || t === "hackle2" ? T("Faserlänge", "Fiber length") : T("Länge", "Length"), Object.entries(LENS), s.hackLen || "med"));
    if (hasDens(s)) { const d = densOf(t); f.push(segHtml(s, "dens", d[0], [["low", d[1]], ["", "Normal"], ["high", d[2]]].filter(([k]) => !(k === "low" && t === "tail" && styleOf(s) === "split" && /^(microfib|moose|pheasant)$/.test(s.material))), s.dens || "")); }
    if (hasSweep(s)) { const w = s.hackSweep != null ? s.hackSweep : 18; f.push(`<label class="wi-f"><span class="wi-l">${T("Neigung nach hinten", "Sweep back")} <em data-sw>${w}°</em></span><input type="range" min="0" max="78" step="3" value="${w}" data-f="hackSweep" data-t="${t}"></label>`); }
    return `<div class="wi-h"><i class="wi-dot" style="background:${dotBg(s)}"></i><div class="wi-t"><b>${E(short(def.n))}</b><small id="wiSum">${E(partText(s))}</small></div>${def.optional ? `<button type="button" class="wb-ib" data-off="${t}" title="${T("Teil entfernen", "Remove part")}" aria-label="${T("Teil entfernen", "Remove part")}">${ICON.trash}</button>` : ""}</div>${f.slice(0, k0).join("")}${c}${f.slice(k0).join("")}${t === "rear" ? `<p class="hint">${T("Schwanz, Körper und die übrigen Teile gelten für beide Haken. Prüfe vorher, ob an deinem Gewässer zwei Haken erlaubt sind.", "Tail, body and the other parts apply to both hooks. Check first whether two hooks are allowed on your water.")}</p>` : ""}`;
  }

  /* ---------- Farbwähler: Feld für Sättigung und Helligkeit, Regler für den Farbton, Farbwert, Pipette, Materialtöne ---------- */
  const toHex = (h, s, v) => "#" + [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, "0"); }).join("");
  let hsv = [0, 0, 0];
  const fieldHex = (s, cf) => { const c = COLOR(s[cf]) || COLOR(s.color); return c ? c.hex : "#888888"; };
  function setHsv(hex) { const n = toHsv(hex); if (toHex(...hsv) === hex.toLowerCase()) return; if (n[1] < 0.01 || n[2] < 0.01) n[0] = hsv[0]; if (n[2] < 0.01) n[1] = hsv[1]; hsv = n; }
  function pickerHtml(s) {
    const l = colorFields(s), cf = curField(s), val = s[cf], none = cf !== "color"; setHsv(fieldHex(s, cf)); const hex = toHex(...hsv);
    const used = [...new Set(st.build.slots.filter(isOn).flatMap(x => [x.color, x.color2, x.color3, x.shell]).filter(v => HEXC.test(v || "")))].slice(0, 8);
    const sw = (id, c) => `<button type="button" class="cp-s ${val === id ? "on" : ""}" data-col="${id}" title="${E(c.n)}" aria-label="${E(c.n)}" aria-pressed="${val === id}" style="background:${swBg(c)}"></button>`;
    return `<div class="cp" data-cp="${cf}">${l.length > 1 ? `<div class="cp-tabs" role="group">${l.map(([k, n]) => { const c = s[k] && COLOR(s[k]); return `<button type="button" class="${k === cf ? "on" : ""}" aria-pressed="${k === cf}" data-cf="${k}"><i style="background:${c ? swBg(c) : "transparent"}" class="${c ? "" : "none"}"></i>${n}</button>`; }).join("")}</div>` : `<span class="wi-l">${l[0][1]}</span>`}
      <div class="cp-sv" data-drag="sv" tabindex="0" role="slider" aria-label="${T("Sättigung und Helligkeit", "Saturation and brightness")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(hsv[1] * 100)}" aria-valuetext="${hex}" style="--h:${hsv[0].toFixed(1)}"><i style="left:${hsv[1] * 100}%;top:${100 - hsv[2] * 100}%;background:${hex}"></i></div>
      <div class="cp-row"><div class="cp-hue" data-drag="hue" tabindex="0" role="slider" aria-label="${T("Farbton", "Hue")}" aria-valuemin="0" aria-valuemax="360" aria-valuenow="${Math.round(hsv[0])}"><i style="left:${hsv[0] / 3.6}%;background:hsl(${hsv[0].toFixed(1)} 100% 50%)"></i></div>
        <input class="cp-hex" type="text" maxlength="7" spellcheck="false" autocomplete="off" value="${hex}" aria-label="${T("Farbwert", "Color value")}">${window.EyeDropper ? `<button type="button" class="wb-ib" data-drop="1" title="${T("Farbe vom Bildschirm nehmen", "Pick a color from the screen")}" aria-label="${T("Farbe vom Bildschirm nehmen", "Pick a color from the screen")}">${ICON.drop}</button>` : ""}</div>
      <div class="cp-sws" role="group" aria-label="${T("Übliche Materialfarben", "Common material colors")}">${none ? `<button type="button" class="cp-s none ${val ? "" : "on"}" data-col="" title="${T("Keine", "None")}" aria-label="${T("Keine", "None")}" aria-pressed="${!val}"></button>` : ""}${colorSet(s.type).map(id => sw(id, COLOR(id))).join("")}${used.map(id => sw(id, COLOR(id))).join("")}</div></div>`;
  }
  /* nur die Anzeige des Farbwählers nachführen, ohne ihn neu zu bauen (beim Ziehen) */
  function paintPicker() {
    const el = host.querySelector(".cp"); if (!el) return; const hex = toHex(...hsv), sv = el.querySelector(".cp-sv"), hu = el.querySelector(".cp-hue"), a = sv.firstElementChild, b = hu.firstElementChild, i = el.querySelector(".cp-hex");
    sv.style.setProperty("--h", hsv[0].toFixed(1)); a.style.left = hsv[1] * 100 + "%"; a.style.top = 100 - hsv[2] * 100 + "%"; a.style.background = hex; sv.setAttribute("aria-valuenow", Math.round(hsv[1] * 100)); sv.setAttribute("aria-valuetext", hex);
    b.style.left = hsv[0] / 3.6 + "%"; b.style.background = `hsl(${hsv[0].toFixed(1)} 100% 50%)`; hu.setAttribute("aria-valuenow", Math.round(hsv[0])); if (document.activeElement !== i) i.value = hex;
    const s = slotOf(st.build, st.sel); if (!s) return; const bg = dotBg(s), d = host.querySelector(".wi-dot"), p = host.querySelector(`.wb-part[data-part="${st.sel}"] i`), sum = $("#wiSum"), tb = el.querySelector(".cp-tabs .on i"); if (d) d.style.background = bg; if (p) p.style.background = bg; if (sum) sum.textContent = partText(s); if (tb) { tb.className = ""; tb.style.background = hex; }
    el.querySelectorAll(".cp-s.on").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
  }
  /* Farbe aus dem Wähler übernehmen; live = noch beim Ziehen, nur das Bild folgt */
  function putColor(live) { const s = slotOf(st.build, st.sel), cf = s && curField(s); if (!cf) return; s[cf] = toHex(...hsv); paintPicker(); if (live) paintPreview(); else { persistScratch(); renderUI(true); refresh(); } }

  function stepsHtml() {
    const f = st.flyId && FLY(st.flyId), has = t => isOn(slotOf(st.build, t)), re = has("rear") && slotOf(st.build, "rear"), bare = !!re && styleOf(re) === "bare", hs = (slotOf(st.build, "hackle") || {}).style, txt = t => STEP_TXT[t === "hackle" && hs === "stacker" ? "hackle.over" : t], cap = l => l.map(txt).join(", ").replace(/^./, c => c.toUpperCase()) + "."; let steps, parts;
    /* Schritte des Musters nur, solange die Zahl der Haken zu ihnen passt */
    const fr = f && f.slots.find(s => s.type === "rear"), fits = f && !!fr === !!re && (!re || (styleOf(fr) === "bare") === bare);
    if (fits) { steps = f.steps; parts = f.stepParts; }
    else {
      const g = [], g1 = ["hook", "thread"]; if (has("bead")) g1.unshift("bead"); if (has("weight")) g1.push("weight");
      const ey = slotOf(st.build, "eyes"); if (has("eyes") && /^(chain|mono)$/.test(ey.material)) g1.push("eyes");
      const hinten = re && !bare ? FlyParts(styleOf(re)).filter(has) : []; if (hinten.length) g.push(["r.hook", "r.thread", ...hinten.map(t => "r." + t)]);
      g.push(g1); if (re) g.push(["rear"]);
      const g2 = ["tail", "shuck"].filter(t => has(t) && !(t === "tail" && hinten.includes(t))); if (g2.length) g.push(g2); if (has("hackle2") && slotOf(st.build, "hackle2").style === "rear") g.push(["hackle2"]);
      const g3 = ["body", "rib", "coat", "gills"].filter(has); if (g3.length) g.push(g3); if (has("hackle") && hs === "stacker") g.push(["hackle.up"]);
      const done = g.flat(), g4 = ["thorax", "case", "legs", ...(/^(parachute|vee)$/.test(hs) ? ["wing", "hackle"] : ["hackle"]), "hackle2", ...(/^(parachute|vee)$/.test(hs) ? [] : ["wing"]), "flash", "hotspot", "antennae", "head", "eyes"].filter(t => has(t) && !done.includes(t)); if (g4.length) g.push(g4);
      parts = g; steps = g.map(l => l[0] === "r.hook" ? T("Hinteren Haken zuerst fertig binden: ", "Tie the rear hook first: ") + hinten.map(txt).join(", ") + "." : cap(l));
    }
    // zusätzlich eingeschaltete Bauteile, die in den Schritten nicht vorkommen: die Perle zuerst, alles andere vor dem Kopf
    const covered = new Set(parts.flat().map(slotName)), extra = st.build.slots.filter(s => isOn(s) && !covered.has(s.type)).map(s => s.type), add = (l, at) => { if (!l.length) return; parts = [...parts.slice(0, at), l, ...parts.slice(at)]; steps = [...steps.slice(0, at), cap(l), ...steps.slice(at)]; };
    const hd = parts.findIndex(p => p.includes("head")); add(extra.filter(t => t !== "bead"), hd < 0 ? parts.length : Math.max(1, hd)); add(extra.filter(t => t === "bead"), 0);
    const i = Math.min(st.step, steps.length - 1);
    return { steps, parts, i };
  }
  /* welche Teile am hinteren Haken sitzen, wie in fly-model.js (REAR) */
  const FlyParts = style => ({ full: "tail body rib coat hackle legs wing flash", nolegs: "tail body rib coat hackle wing flash", plain: "tail body rib coat", bare: "" })[style].split(" ").filter(Boolean);
  /* Bauteil zu einer Angabe in den Bindeschritten: "r.tail" = Schwanz am hinteren Haken, "hackle.up" = Hechel, die noch an der Schlaufe steht */
  const slotName = t => t.replace(/^r\.|\.up$/g, "");
  const STEP_TXT = { "hackle.up": T("Fadenschlaufe als Pfosten binden und die Hechel daran hinauf und wieder herunter wickeln", "form a thread loop as a post and wind the hackle up it and back down"), "hackle.over": T("Schlaufe mit der Hechel nach vorn über den Brustkorb ziehen und am Öhr abbinden", "pull the loop with the hackle forward over the thorax and tie it off at the eye"), rear: T("hinteren Haken mit der Drahtschlaufe einhängen", "attach the rear hook with the wire loop"), bead: T("Perle aufziehen", "slide on the bead"), hook: T("Haken einspannen", "clamp the hook in the vise"), thread: T("Faden anlegen", "start the thread"), weight: T("Beschwerungsdraht wickeln", "wrap the weighting wire"), tail: T("Schwanz einbinden", "tie in the tail"), body: T("Körper wickeln", "wrap the body"), rib: T("Rippung gegenwickeln", "counter-wrap the rib"), thorax: T("Brustkorb wickeln", "wrap the thorax"), coat: T("Körper dünn mit Harz überziehen", "coat the body thinly with resin"), case: T("Flügelscheide einbinden und nach vorn über den Brustkorb legen", "tie in the wing case and fold it forward over the thorax"), legs: T("Beine einbinden", "tie in the legs"), hackle2: T("zweite Hechel wickeln", "wrap the second hackle"), hotspot: T("Hotspot setzen", "add the hot spot"), eyes: T("Augen befestigen", "attach the eyes"), shuck: T("Schlupfhülle einbinden", "tie in the trailing shuck"), gills: T("Kiemen einbinden", "tie in the gills"), flash: T("Flash-Fäden einbinden", "tie in the flash strands"), antennae: T("Fühler einbinden", "tie in the antennae"), hackle: T("Hechel wickeln", "wrap the hackle"), wing: T("Flügel aufsetzen", "mount the wing"), head: T("Kopf formen und abbinden", "form the head and tie off") };

  /* der hintere Haken als eigener Eintrag für Material und Einkaufsliste */
  const backHook = () => { const r = slotOf(st.build, "rear"); return isOn(r) ? { type: "hook", material: "streamer", size: r.size } : null; };
  function aboutHtml() {
    const r = st.flyId && rowOf(st.flyId); if (!r) return ""; const c = recipeOf(r);
    return `<div class="wb-about"><div>${c ? recPhoto(c) : ""}<p><b>${E(r.f.name)}</b> · ${ERA[r.f.era]} · ${FB.DIFF[r.f.diff]}. ${E(r.f.tag)}</p>${factsHtml(r)}</div>${recipeHtml(r)}</div>`;
  }
  const tabsOf = () => (st.flyId && FLY(st.flyId) ? [["about", T("Muster und Rezept", "Pattern and recipe")]] : []).concat([["shop", T("Einkaufsliste", "Shopping list")]]);

  function buildHtml() {
    const type = flyType(), c = TYPE_COL[type], own = !(st.flyId && FLY(st.flyId)), ib = (act, icon, n, x) => `<button type="button" class="wb-ib" data-act="${act}" title="${n}" aria-label="${n}" ${x || ""}>${icon}</button>`;
    return `<div class="wb">
      <div class="wb-top"><button type="button" class="wb-ib" data-view="catalog" title="${T("Alle Muster", "All patterns")}" aria-label="${T("Alle Muster", "All patterns")}">${ICON.back}</button>
        <label class="sr" for="bName">Name</label><input id="bName" class="wb-name" type="text" maxlength="40" value="${E(st.name)}"><span class="btag" id="bType" style="--tb:${c[0]};--tc:${c[1]}">${FB.TYPES[type]}</span><span class="wb-gap"></span>
        ${ib("undo", ICON.undo, T("Rückgängig", "Undo"), st.undo.length ? "" : "disabled")}${ib("redo", ICON.redo, T("Wiederholen", "Redo"), st.redo.length ? "" : "disabled")}
        <button type="button" class="btn pri" data-act="save">${T("Speichern", "Save")}</button>
        <details class="wb-menu"><summary class="wb-ib" title="${T("Mehr", "More")}" aria-label="${T("Mehr", "More")}">${ICON.more}</summary><div><button type="button" data-act="reset">${own ? T("Neu beginnen", "Start over") : T("Muster zurücksetzen", "Reset pattern")}</button><button type="button" data-act="yaml">${T("Als Datei speichern (YAML)", "Save as a file (YAML)")}</button><label>${T("Aus Datei laden (YAML)", "Load from a file (YAML)")}<input type="file" accept=".yaml,.yml,.txt" data-act="load" class="sr"></label></div></details></div>
      <button type="button" class="wb-guide" data-bench="1"><i>${CASTKIT.ICO.play}</i><span><b>${T("Bindeanleitung", "Tying guide")}</b><small>${T("Jeder Handgriff an der echten Fliege", "Every move on the actual fly")}</small></span>${ICON.back}</button>
      <div class="wb-main"><div class="wb-left">
          <div class="wb-view${scene === "sketch" ? " light" : ""}${st.water ? " water" : ""}" id="bView"><div class="bstage" id="bStage"></div><div class="bstage" id="bWater" ${st.water ? "" : "hidden"}></div><canvas id="bRule" aria-hidden="true"></canvas><canvas id="bMask" aria-hidden="true"></canvas><span class="wb-tip" id="bTip" hidden></span><p class="wb-hint" id="bHint"></p>
            <div class="wv-to" role="group" aria-label="${T("Ansicht", "View")}">${[["0", T("Bindestock", "Vise")], ["1", T("Im Wasser", "In the water")]].map(([k, n]) => `<button type="button" class="${!!st.water === (k === "1") ? "on" : ""}" aria-pressed="${!!st.water === (k === "1")}" data-water="${k}">${n}</button>`).join("")}</div><div class="wv-ui" id="bWui">${waterUi()}</div>
            <div class="wb-tools" id="bTools">${ib("wplay", CASTKIT.ICO.pause, T("Pause", "Pause"))}${ib("prop", ICON.rule, T("Proportionen: Hilfslinien zeigen", "Proportions: show guide lines"), `aria-pressed="${!!st.prop}"`)}${ib("zoomin", ICON.plus, T("Vergrößern", "Zoom in"))}${ib("zoomout", ICON.minus, T("Verkleinern", "Zoom out"))}${ib("home", ICON.home, T("Seitenansicht", "Side view"))}</div>${sceneHtml()}<p class="wb-toast" id="bNote" role="status"></p></div>
          <div class="wb-parts" id="bParts" role="group" aria-label="${T("Teile der Fliege", "Parts of the fly")}">${partsHtml()}</div></div>
        <aside class="wb-insp" id="bInsp" aria-label="${T("Einstellungen zum Teil", "Settings for the part")}">${topHtml()}${inspHtml()}</aside></div>
      <div id="bWarn"></div></div>
      <div class="wb-tabs" role="group">${tabsOf().map(([k, n]) => `<button type="button" class="${st.tab === k ? "on" : ""}" aria-pressed="${st.tab === k}" data-tab="${k}">${n}</button>`).join("")}</div><div class="wb-tab" id="bTab"></div>`;
  }

  /* ---------- Bindeanleitung: ein Handgriff nach dem anderen, groß über den ganzen Bildschirm, das Display bleibt an ----------
     Am Haken wächst die Fliege des Musters selbst (bench3d.js auf der Bühne von tie3d.js); der Knopf oben rechts zeigt dieselbe Technik ganz nah, wie auf der Seite „Bindetechniken“ */
  let bench = null; /* {el, tv Ansicht, list Handgriffe, q Angaben für BENCH3D, m Nummer, swap Technik nah, ks Technikschritte zum Text, wl, t} */
  const TECH = k => (typeof TYING === "object" ? TYING.tech : []).find(x => x.k === k), L2 = a => T(a[0], a[1]), bold = x => E(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  function benchMoves() {
    const { steps, parts } = stepsHtml(), hs = (slotOf(st.build, "hackle") || {}).style, on = t => { const s = slotOf(st.build, t); return isOn(s) ? s : null; };
    const M = MOVES({ parts, slot: on, hex: id => (COLOR(id) || {}).hex || "#8D949B", bar: id => !!(COLOR(id) || {}).barred, style: styleOf, txt: t => STEP_TXT[t === "hackle" && hs === "stacker" ? "hackle.over" : t] || short(FB.SLOT_DEFS[slotName(t)].n), fly: st.flyId }), list = [];
    M.forEach((l, i) => l.forEach((m, j) => list.push(Object.assign(m, { i, j, of: l.length, step: steps[i] }))));
    return { steps, list };
  }
  /* der laufende Technikschritt bleibt im Blick, bis jemand den Text selbst verschiebt */
  const nearP = b => { const p = $("#bbP"), q = p.getBoundingClientRect(), r = b.getBoundingClientRect(), top = q.top + 40, d = r.bottom > q.bottom - 8 ? r.bottom - q.bottom + 8 : r.top < top ? r.top - top : 0; if (d) p.scrollBy({ top: d, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  function openBench() {
    if (bench || !st.build) return; const el = document.createElement("div"), me = bench = { el, tv: null, list: benchMoves().list, m: 0, swap: false, ks: [], wl: null, t: 0 };
    me.m = Math.max(0, me.list.findIndex(x => x.i === st.step));
    el.className = "bb"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "bbT");
    el.innerHTML = `<header class="bb-h"><button type="button" class="bb-i" data-bb="x" aria-label="${T("Bindeanleitung schließen", "Close tying guide")}">${ICON.x}</button><div><b id="bbT">${E(st.name)}</b><span class="bb-w" id="bbW" role="status"></span></div></header>
      <div class="bb-s"><div class="bb-v" id="bbV"><p class="bb-l">${T("Ansicht wird geladen …", "Loading view …")}</p></div><p class="bb-hint" id="bbH"></p>
        <button type="button" class="bb-in" data-bb="swap" id="bbI" hidden><img alt="" id="bbSt"><b></b></button><div class="bb-tl" id="bbL" hidden><button type="button" class="bb-pl" data-bb="play" id="bbPl"></button><div class="cs-time"><input type="range" class="spy-range" id="bbR" min="0" max="1" step="0.001" value="0" aria-label="${T("Zeitleiste", "Timeline")}"></div></div></div>
      <div class="bb-p" id="bbP"><div class="bb-bar" id="bbB"></div><div id="bbX" aria-live="polite"></div></div>
      <div class="bb-n"><button type="button" data-bb="-1" id="bbPrev">${ICON.back}<span>${T("Zurück", "Back")}</span></button><button type="button" class="go" data-bb="1" id="bbNext"><span></span>${ICON.back}</button></div>`;
    /* eigener Eintrag im Verlauf: die Zurück-Taste am Handy schließt die Anleitung und verlässt nicht die Seite */
    history.pushState({ bench: 1 }, ""); lockBody(); document.body.appendChild(el); benchStep(); $("#bbNext").focus({ preventScroll: true }); sync3D(); wakeOn();
    el.addEventListener("click", e => {
      const b = e.target.closest("[data-bb]"); if (!b) return; const a = b.dataset.bb;
      if (a === "x") closeBench(); else if (a === "go") { me.m = Math.max(0, me.list.findIndex(x => x.i === +b.dataset.k)); me.swap = false; benchStep(); } else if (a === "swap") { me.swap = !me.swap; benchStage(); } else if (a === "play") { if (me.tv) me.tv.play(!me.tv.playing); } else if (a === "k") { if (me.tv) me.tv.go(me.near ? me.ks[+b.dataset.k] : +b.dataset.k); } else turnBench(+a);
    });
    const rg = $("#bbR"); rg.addEventListener("input", () => { if (me.tv) { me.tv.seek(+rg.value); rg.style.setProperty("--p", rg.value); } });
    /* wischen auf dem Text blättert, auf dem Bild dreht es die Ansicht */
    const p = $("#bbP"); let sx = 0, sy = 0; ["wheel", "touchmove"].forEach(n => p.addEventListener(n, () => { me.own = true; }, { passive: true })); p.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; }); p.addEventListener("pointerup", e => { const x = e.clientX - sx, y = e.clientY - sy; if (Math.abs(x) > 50 && Math.abs(x) > 1.6 * Math.abs(y)) turnBench(x < 0 ? 1 : -1, true); });
    if (noGL) return;
    loadFly().then(() => window.TIE3D ? 0 : loadScript("tie3d.js?v=" + BV)).then(() => window.BENCH3D ? 0 : loadScript("bench3d.js?v=" + BV)).then(() => { if (bench !== me) return; me.ready = true; $("#bbV").replaceChildren(); benchStage(); }).catch(() => { noGL = true; if (bench === me) benchFlat(); });
  }
  /* ohne 3D: Standbild der Technik, sonst die fertige Fliege */
  function benchFlat() {
    const v = $("#bbV"), m = bench.list[bench.m], f = st.flyId && FLY(st.flyId), t = m.tech && TECH(m.tech); $("#bbI").hidden = $("#bbL").hidden = true;
    v.innerHTML = t ? `<img src="${flySrc("bt_" + m.tech + ".webp")}" alt="${E(L2(t.n))}">` : f ? picHtml(f.id, true, f.name) : `<p class="bb-l">${T("Die 3D-Ansicht läuft auf diesem Gerät gerade nicht. Die Schritte kannst du trotzdem lesen.", "The 3D view is not running on this device right now. You can still read the steps.")}</p>`; $("#bbH").textContent = t ? T("Standbild, die 3D-Ansicht läuft hier gerade nicht", "Still image, the 3D view is not running here right now") : f ? T("Fertige Fliege, die 3D-Ansicht läuft hier gerade nicht", "Finished fly, the 3D view is not running here right now") : "";
  }
  const benchFail = () => { noGL = true; const me = bench; if (!me) return; if (me.tv) me.tv.destroy(); me.tv = null; benchFlat(); };
  const benchOn = k => { const me = bench, i = me.near ? me.ks.indexOf(k) : k; me.el.querySelectorAll("#bbX [data-bb=k]").forEach(b => { const x = +b.dataset.k === i; b.classList.toggle("on", x); x ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); if (x && !me.own && !me.first) nearP(b); }); me.first = false; };
  function benchStage() {
    const me = bench; if (!me) return; if (noGL) { benchFlat(); return; } if (!me.ready) return; const m = me.list[me.m], pl = $("#bbPl"), rg = $("#bbR"), inn = $("#bbI"), only = BENCH3D.kindOf(m) === "stack", tech = m.tech && TECH(m.tech), was = me.near;
    clearTimeout(me.t); me.near = !!tech && (only || me.swap); $("#bbL").hidden = false; inn.hidden = !tech || only; $("#bbSt").hidden = me.near; if (!inn.hidden && !me.near) $("#bbSt").src = flySrc("bt_" + m.tech + ".webp"); inn.classList.toggle("txt", me.near);
    inn.querySelector("b").textContent = me.near ? T("Zur Fliege", "To the fly") : T("Technik nah", "Close-up"); inn.setAttribute("aria-label", me.near ? T("Die Fliege am Haken zeigen", "Show the fly on the hook") : T("Technik ganz nah zeigen", "Show the technique close up")); $("#bbH").textContent = me.m ? "" : T("Wischen dreht, zwei Finger vergrößern", "Swipe to rotate, pinch to zoom");
    /* erst den neuen Text zeigen, dann die Szene bauen */
    me.t = setTimeout(() => {
      if (bench !== me) return;
      try {
        if (!me.tv) me.tv = TIE3D.view($("#bbV"), { onstep: k => { if (bench === me) benchOn(k); }, ontime: u => { rg.value = u; rg.style.setProperty("--p", u); }, onplay: v => { const t = v ? T("Pause", "Pause") : T("Abspielen", "Play"); pl.innerHTML = v ? CASTKIT.ICO.pause : CASTKIT.ICO.play; pl.title = t; pl.setAttribute("aria-label", t); }, onfail: benchFail });
        if (me.near) me.tv.show(m.tech, m.n, { segs: m.segs, o: m.o, end: 1.2 }); else { me.q = me.q || { build: st.build, hex: id => id ? (COLOR(id) || {}).hex || null : null, bar: id => !!(COLOR(id) || {}).barred }; const s = BENCH3D.stage({ ...me.q, list: me.list, i: me.m }); me.tv.show(s, m.n, { o: s.o, keep: was === false, end: 2.4 }); }
      } catch (e) { benchFail(); }
    }, 30);
  }
  function benchStep() {
    const me = bench; if (!me) return; const { steps } = benchMoves(), list = me.list, m = list[me.m], last = me.m === list.length - 1, r = st.flyId && rowOf(st.flyId), c = r && recipeOf(r), t = m.tech && TECH(m.tech); st.step = m.i;
    const t0 = m.t, s0 = t0 === "r.hook" ? backHook() : t0 && slotOf(st.build, slotName(t0)), s = m.cover ? { ...s0, material: m.cover, hackLen: "short" } : s0, extra = m.t2 && slotOf(st.build, m.t2), li = (s, n) => s && isOn(s) ? `<li><i style="background:${dotBg(s)}"></i><span><b>${E(n || short(FB.SLOT_DEFS[s.type].n))}</b> ${E(partText(s))}</span></li>` : "", mats = li(s, t0 === "r.hook" ? T("Haken hinten", "Rear hook") : m.cover ? T("Büschel", "Bunch") : "") + (extra && extra !== s ? li(extra) : "");
    $("#bbB").innerHTML = steps.map((x, k) => { const l = list.filter(y => y.i === k); return `<button type="button" data-bb="go" data-k="${k}" style="--n:${l.length}" aria-label="${T(`Schritt ${k + 1}`, `Step ${k + 1}`)}"${k === m.i ? ' aria-current="step"' : ""}>${l.map(y => `<i class="${k < m.i || k === m.i && y.j < m.j ? "done" : k === m.i && y.j === m.j ? "on" : ""}"></i>`).join("")}</button>`; }).join("");
    /* Text der Technik: nur die Schritte, die hier vorkommen; die Nummer passt zum Abschnitt der Animation */
    const ks = me.ks = m.segs ? [...new Set(m.segs.map(x => x[0]))] : [], tl = t ? ks.map((k, a) => [a, m.txt ? m.txt[a] : m.swap && m.swap[k] || t.steps[k]]).filter(x => x[1]) : [];
    $("#bbX").innerHTML = `<small>${T(`Schritt ${m.i + 1} von ${steps.length}`, `Step ${m.i + 1} of ${steps.length}`)}${m.of > 1 ? T(` · Handgriff ${m.j + 1} von ${m.of}`, ` · move ${m.j + 1} of ${m.of}`) : ""}</small><p>${E(m.n)}</p>${mats ? `<ul>${mats}</ul>` : ""}<div class="bb-r"><b>${T("Im Rezept", "In the recipe")}:</b> ${E(m.step)}</div>
      ${tl.length ? `<h3>${m.own ? T("So geht es", "How to do it") : E(L2(t.n))}</h3><ol>${tl.map(([k, x]) => `<li><button type="button" data-bb="k" data-k="${k}"><span>${bold(L2(x))}</span></button></li>`).join("")}</ol>` : ""}${t && !m.own ? [["tip", T("Darauf achten", "Watch for")], ["err", T("Typischer Fehler", "Typical mistake")]].map(([k, n]) => t[k] ? `<div class="bb-tip"><b>${n}:</b> ${bold(L2(t[k]))}</div>` : "").join("") : ""}${last && c && c.tip ? `<div class="bb-tip"><b>${T("Tipp zum Muster", "Tip for this pattern")}:</b> ${E(c.tip)}</div>` : ""}`;
    me.own = false; me.first = true; $("#bbP").scrollTop = 0; $("#bbPrev").disabled = !me.m; $("#bbNext").classList.toggle("end", last); $("#bbNext span").textContent = last ? T("Fertig", "Done") : T("Weiter", "Next");
    const l = $("#bbB [aria-current]"); if (l) $("#bbB").scrollLeft = l.offsetLeft - 60; benchStage();
  }
  function turnBench(d, swipe) { const me = bench, n = me.list.length; if (d > 0 && me.m >= n - 1) { if (!swipe) closeBench(); return; } me.m = Math.max(0, me.m + d); me.swap = false; benchStep(); }
  function closeBench() { if (history.state && history.state.bench) history.back(); else shutBench(); }
  function shutBench() {
    const me = bench; if (!me) return; clearTimeout(me.t); if (me.tv) me.tv.destroy(); if (me.wl) me.wl.release().catch(() => {}); if (me.m === me.list.length - 1) st.step = 0; bench = null; me.el.remove(); unlockBody(); sync3D();
    const b = host.querySelector("[data-bench]"); if (b) b.focus({ preventScroll: true });
  }
  addEventListener("popstate", shutBench);
  /* Display wach halten; das Gerät hebt die Sperre auf, sobald die Seite im Hintergrund ist, danach neu anfordern */
  async function wakeOn() {
    const me = bench; if (!me || me.wl || document.hidden) return; let ok = false;
    try { const l = await navigator.wakeLock.request("screen"); if (bench !== me) { l.release(); return; } me.wl = l; ok = true; l.addEventListener("release", () => { if (me.wl === l) me.wl = null; }); } catch (e) { /* zu alt oder Akkusparmodus: unten steht, dass es ausgehen kann */ }
    const w = $("#bbW"); if (bench === me && w) { w.textContent = ok ? T("Display bleibt an", "Screen stays on") : T("Display kann ausgehen", "Screen may turn off"); w.classList.toggle("off", !ok); }
  }
  document.addEventListener("keydown", e => {
    if (!bench) return; const k = e.key, d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[k];
    if (k === "Escape") { e.stopPropagation(); closeBench(); return; }
    if (d && !e.ctrlKey && !e.altKey && !e.metaKey && !(e.target.matches && e.target.matches("input,canvas") && /^Arrow/.test(k))) { e.preventDefault(); e.stopPropagation(); turnBench(d, true); return; }
    if (k === "Tab") { const l = [...bench.el.querySelectorAll("button:not(:disabled),input,canvas[tabindex]")].filter(x => x.offsetParent), a = l[0], z = l[l.length - 1], out = !bench.el.contains(document.activeElement); if (out || (e.shiftKey ? document.activeElement === a : document.activeElement === z)) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } }
  }, true);

  function shopText() {
    const b = st.build, L = [T(`Einkaufsliste: ${st.name}`, `Shopping list: ${st.name}`), `${FB.TYPES[flyType()]}`, ""];
    const h = slotOf(b, "hook"), bh = backHook(), hookLine = (n, x) => L.push(`${n}: ${(MAT("hook", x.material) || {}).n}, ${T("ohne Widerhaken, Größe", "barbless, size")} ${hz(x.size)}`); if (h) hookLine(bh ? T("Haken vorn", "Front hook") : T("Haken", "Hook"), h); if (bh) hookLine(T("Haken hinten", "Rear hook"), bh);
    FB.SLOT_ORDER.forEach(t => { const s = slotOf(b, t); if (!s || !isOn(s) || t === "hook") return; let line = t === "rear" ? `${T("Gelenk", "Joint")}: ${partText({ ...s, size: 0, style: "" })}` : `${FB.SLOT_DEFS[t].n}: ${partText(s)}`; if (t === "bead" && h) line += T(` (Ø ca. ${decSep(beadMm(beadAt(h, s)))} mm)`, ` (Ø approx. ${beadMm(beadAt(h, s))} mm)`); if (t === "weight" && h && s.material !== "dumbbell") line += T(` (Draht ${wireMm(h.size)})`, ` (wire ${wireMm(h.size)})`); L.push(line); });
    return L.join("\n");
  }
  function toYaml() {
    const b = st.build, L = [T("# Fly Lexikon · Fliegen-Baukasten", "# Fly Lexikon · Fly builder"), `name: ${JSON.stringify(st.name)}`, `type: ${flyType()}`, `base: ${st.flyId || T("eigene", "custom")}`, "version: 4", "slots:"];
    b.slots.forEach(s => { L.push(`  - type: ${s.type}`); Object.entries(s).forEach(([k, v]) => { if (k !== "type") L.push(`    ${k}: ${typeof v === "string" && /[:#]/.test(v) ? JSON.stringify(v) : v}`); }); });
    return L.join("\n") + "\n";
  }
  function fromYaml(text) {
    const slots = []; let cur = null, name = T("Geladene Fliege", "Loaded fly"), base = null, ver = 1;
    text.split(/\r?\n/).forEach(line => {
      if (!line.trim() || line.trim().startsWith("#")) return;
      let m;
      if ((m = line.match(/^name:\s*(.*)$/))) { try { name = JSON.parse(m[1]); } catch (e) { name = m[1].replace(/^"|"$/g, ""); } return; }
      if ((m = line.match(/^version:\s*(\d+)/))) { ver = +m[1]; return; }
      if ((m = line.match(/^base:\s*(.*)$/))) { base = m[1].trim(); return; }
      if ((m = line.match(/^\s*-\s*type:\s*(\S+)/))) { cur = { type: m[1] }; slots.push(cur); return; }
      if (cur && (m = line.match(/^\s+(\w+):\s*(.*)$/))) { let v = m[2].trim(); if (v === "true") v = true; else if (v === "false") v = false; else if (/^-?\d+(\.\d+)?$/.test(v)) v = Number(v); else if (/^".*"$/.test(v)) { try { v = JSON.parse(v); } catch (e) {} } cur[m[1]] = v; }
    });
    const ok = slots.filter(s => FB.SLOT_DEFS[s.type]);
    if (!ok.length || !ok.find(s => s.type === "hook")) throw new Error(T("Keine gültige Fliege in der Datei.", "No valid fly in the file."));
    return { name, base, slots: current(base, ok, ver) };
  }

  /* ---------- Zeichnen ---------- */
  let stageV = null; /* laufende Ansicht im Hauptbild: {el, v} */
  function dropStage(keep) { if (stageV && stageV.v) stageV.v.destroy(keep); stageV = null; dropWater(); }
  /* Hauptbild: immer die drehbare Ansicht, sie startet von der Seite. Bis sie bereit ist, steht bei unveränderten Mustern das fertige Bild da */
  const coarse = !!window.matchMedia && window.matchMedia("(pointer:coarse)").matches;
  function paintPreview() {
    const stage = $("#bStage"); if (!stage) return; if (st.water && !noGL) { paintWater(); return; }
    const hint = $("#bHint"), label = st.name + ", " + T("drehbare 3D-Ansicht", "rotatable 3D view");
    if (hint) hint.textContent = noGL || st.picked || st.prop ? "" : coarse ? T("Teil antippen zum Bearbeiten, wischen dreht", "Tap a part to edit it, swipe to rotate") : T("Teil anklicken zum Bearbeiten, ziehen dreht", "Click a part to edit it, drag to rotate");
    if (noGL) { failStage("gl"); return; }
    hideMask();
    if (stageV && stageV.el === stage) { if (stageV.v) stageV.v.update(st.build); return; }
    dropStage(true); const me = stageV = { el: stage, v: null };
    if (!stage.firstElementChild) stage.innerHTML = isStock(st.flyId, st.build.slots) ? picHtml(st.flyId, true, label) : '<p class="hint bload">' + T("Ansicht wird geladen …", "Loading view …") + "</p>";
    loadFly().then(() => {
      if (stageV !== me || !stage.isConnected) return;
      me.v = FlyRender.view(stage, { build: st.build, spin: true, side: true, label, onready: () => { [...stage.children].forEach(x => { if (x !== me.v.cv) x.remove(); }); }, onpick: pickPart, onmove: () => { hideMask(); drawProp(); }, onfly: () => { if (st.prop) setTimeout(measureProp); }, onfail: () => { noGL = true; if (stageV === me) stageV = null; if ($("#bStage") === stage) paintPreview(); } }); if (st.prop) me.v.zoom = 0.8; sync3D();
    }).catch(() => { if (stageV === me) { stageV = null; failStage(noGL ? "gl" : "net"); } });
  }

  /* ---------- Im Wasser: dieselbe Fliege am Vorfach statt am Bindestock (flywater.js) ---------- */
  let waterV = null; /* {el, v} */
  function dropWater() { if (waterV && waterV.v) waterV.v.destroy(); waterV = null; }
  function waterUi() {
    const v = waterV && waterV.v, seg = (l, on, a, n) => `<div class="wv-seg ${a}" role="group" aria-label="${n}">${l.map(([k, x]) => `<button type="button" class="${k === on ? "on" : ""}" aria-pressed="${k === on}" data-${a}="${k}">${x}</button>`).join("")}</div>`;
    return seg([["side", T("Seite", "Side")], ["fish", T("Fischblick", "Fish’s view")]], st.wcam, "wcam", T("Blick", "Viewpoint")) + `<p class="wv-say" id="bSay" aria-hidden="true"></p>` + (v && v.moves ? seg(v.moves, v.move, "wmove", T("Bewegung", "Movement")) : "");
  }
  /* Knöpfe an die Fliege anpassen: Trockenfliegen treiben und zupfen, Streamer strippen, Nymphen hüpfen */
  function tuneWater() { const u = $("#bWui"), x = $("#bSay"); if (!u) return; const say = x ? x.textContent : ""; u.innerHTML = waterUi(); $("#bSay").textContent = say; const w = $("#bWet"); if (w) w.outerHTML = waterHtml(); playWater(); }
  function playWater() { const b = host.querySelector('[data-act="wplay"]'), p = !waterV || !waterV.v || waterV.v.play, n = p ? T("Pause", "Pause") : T("Abspielen", "Play"); if (!b) return; b.innerHTML = p ? CASTKIT.ICO.pause : CASTKIT.ICO.play; b.title = n; b.setAttribute("aria-label", n); }
  function paintWater() {
    const el = $("#bWater"); if (!el) return; const hint = $("#bHint"); if (hint) hint.textContent = ""; hideMask();
    if (waterV && waterV.el === el) { if (waterV.v) waterV.v.update(st.build, flyType()); return; }
    dropWater(); const me = waterV = { el, v: null }; el.innerHTML = '<p class="hint bload">' + T("Ab ins Wasser …", "Into the water …") + "</p>";
    const back = t => { if (waterV !== me) return; toWater(false); note(t); };
    loadFly().then(() => window.FLYWATER ? 0 : loadScript("flywater.js?v=" + BV)).then(() => {
      if (waterV !== me || !el.isConnected) return;
      me.v = FLYWATER.view(el, { build: st.build, kind: flyType(), move: st.wmove, cam: st.wcam, label: st.name + ", " + T("bewegte Ansicht im Wasser", "moving view in the water"), onready: () => { [...el.children].forEach(x => { if (x !== me.v.cv) x.remove(); }); }, onstep: t => { const p = $("#bSay"); if (p) p.textContent = t; }, ontune: v => { me.v = v; tuneWater(); }, onfail: () => back(T("Die Ansicht im Wasser läuft auf diesem Gerät gerade nicht.", "The view in the water is not running on this device right now.")) }); playWater(); sync3D();
    }).catch(() => { if (noGL) { st.water = false; paintPreview(); } back(T("Die Ansicht im Wasser konnte nicht geladen werden.", "The view in the water could not be loaded.")); });
  }
  function toWater(on) {
    if (on && noGL) { note(T("Dafür braucht es die 3D-Ansicht.", "This needs the 3D view.")); return; }
    st.water = on; const v = $("#bView"); if (!v) return; v.classList.toggle("water", on); $("#bWater").hidden = !on; v.querySelectorAll("[data-water]").forEach(b => { const x = (b.dataset.water === "1") === on; b.classList.toggle("on", x); b.setAttribute("aria-pressed", x); });
    if (on && st.prop) { st.prop = false; const b = host.querySelector('[data-act="prop"]'); if (b) b.setAttribute("aria-pressed", "false"); drawProp(); if (stageV && stageV.v) stageV.v.reset(); }
    if (!on) { dropWater(); $("#bWater").innerHTML = ""; } renderUI(true); paintPreview(); sync3D();
  }
  /* Einstellungen: was man gerade sieht, und wie stark sich die Teile bewegen */
  function waterHtml() {
    const a = waterV && waterV.v && waterV.v.about, S = window.FLYWATER && FLYWATER.SOFT; if (!a || !S) return `<section class="wb-prop wb-wet" id="bWet"><h3>${T("Im Wasser", "In the water")}</h3><p>${T("Wird geladen …", "Loading …")}</p></section>`;
    const fish = st.wcam === "fish", film = a.kind === "film", l = film ? [] : st.build.slots.filter(s => isOn(s) && s.material && /^(tail|wing|hackle|hackle2|legs|gills|shuck|antennae|flash)$/.test(s.type) || isOn(s) && s.type === "body" && /^(rabbit|mop|rubber)$/.test(s.material)).map(s => [s.type, S[s.material] || 0]).sort((x, y) => y[1] - x[1]).slice(0, 5);
    const txt = film ? fish ? T("Der Fisch sieht die Luft nur durch ein rundes Fenster über sich. Rundherum spiegelt die Oberfläche den Grund. Dort erkennt er zuerst nur, was durch den Film ins Wasser ragt. Am Rand des Fensters kommen die Flügelspitzen dazu, dahinter wachsen Flügel und Körper zusammen.", "The fish only sees the air through a round window above it. All around it the surface mirrors the bottom. There it first makes out only what pokes through the film into the water. At the edge of the window the wing tips appear, and further in wing and body grow together.")
      : a.stand ? T("Die aufrechte Hechel steht auf den Spitzen und drückt kleine Dellen in den Film. Der Körper bleibt über dem Wasser.", "The upright hackle stands on its tips and presses small dents into the film. The body stays above the water.")
      : a.hang ? T("Flügel und Hechel halten die Fliege im Film, der Hinterleib hängt darunter. So sieht eine Fliege aus, die gerade schlüpft.", "Wing and hackle hold the fly in the film, the abdomen hangs below. That is what a hatching insect looks like.")
      : T("Der Körper liegt flach im Film, nur Flügel oder Rücken schauen heraus.", "The body lies flat in the film, only the wing or back shows above it.")
      : a.kind === "streamer" ? T("Weiches Material arbeitet auch in der Pause weiter und legt sich beim Zug an. Steifes Haar behält seine Form, dort kommt die Bewegung von der Schnurhand.", "Soft material keeps working during the pause and folds back on the strip. Stiff hair keeps its shape; there the movement comes from your line hand.") + (a.jig ? " " + T("Das Gewicht oben am Kopf dreht die Hakenspitze nach oben.", "The weight on top of the head turns the hook point up.") : "")
      : a.jig ? T("Der Jighaken schwimmt mit der Spitze nach oben. Deshalb hängt er am Grund seltener als ein normaler Haken.", "The jig hook rides point up. That is why it snags on the bottom less often than a standard hook.") : a.bead ? T("Die Perle zieht den Kopf nach unten, die Hakenspitze zeigt zum Grund.", "The bead pulls the head down, the hook point faces the bottom.") : T("Ohne Perle treibt die Fliege flach und sinkt langsam.", "Without a bead the fly drifts level and sinks slowly.");
    const word = [T("kaum", "hardly"), T("etwas", "a little"), T("stark", "a lot")];
    return `<section class="wb-prop wb-wet" id="bWet" aria-label="${T("Im Wasser", "In the water")}"><h3>${film && fish ? T("So sieht der Fisch die Fliege", "What the fish sees") : T("Im Wasser", "In the water")}</h3><p>${txt}</p>${l.length ? `<ul class="wet-l">${l.map(([t, f]) => { const k = f >= .6 ? 2 : f >= .28 ? 1 : 0; return `<li><button type="button" data-part="${t}"><b>${E(NAME_P(t))}</b><span class="wet-b" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i <= k ? "on" : ""}"></i>`).join("")}</span><small>${T("bewegt sich ", "moves ")}${word[k]}</small></button></li>`; }).join("")}</ul>` : ""}<p class="wet-h">${film && fish ? T("Zieh die Fliege selbst durch den Spiegel ins Fenster.", "Drag the fly through the mirror into the window yourself.") : T("Ziehen dreht die Ansicht. Änderungen am Muster siehst du sofort im Wasser.", "Drag to rotate the view. Changes to the pattern show up in the water right away.")}</p></section>`;
  }
  const topHtml = () => st.water ? waterHtml() : propHtml();

  /* ---------- Teile in der Ansicht: zeigen, hervorheben, auswählen ---------- */
  let maskT = 0, hover = "", last = null;
  function hideMask() { clearTimeout(maskT); hover = ""; const m = $("#bMask"), t = $("#bTip"); if (m) m.classList.remove("on"); if (t) t.hidden = true; }
  /* Umriss und leichter Schein über dem Teil; x, y = Mauszeiger, sonst sitzt der Name über dem Teil */
  function showMask(t, x, y) {
    const cv = $("#bMask"), tip = $("#bTip"), v = stageV && stageV.v, g = v && v.drawn && !st.water ? v.parts() : null, n = g ? g.names.indexOf(t) : -1; clearTimeout(maskT); if (n < 0) { hideMask(); return; }
    const W = g.gw, H = g.gh, c = drawMask(cv, W, H, k => g.all[k] >>> n & 1); if (!c) { hideMask(); return; }
    cv.classList.add("on");
    tip.textContent = short(FB.SLOT_DEFS[t].n); tip.hidden = false; const px = x == null ? c[0] / W * g.w : x, py = x == null ? c[1] / H * g.h - 8 : y - 14; tip.style.left = Math.max(50, Math.min(g.w - 50, px)) + "px"; tip.style.top = Math.max(26, py) + "px";
  }
  /* Umriss und Schein aller Felder, für die on(k) gilt; liefert Mitte und oberen Rand */
  function drawMask(cv, W, H, on) {
    const inn = new Uint8Array(W * H), grow = (a, r, want) => { const o = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let hit = want ? 0 : 1; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) { const u = i + p, w = j + q, k = u < 0 || w < 0 || u >= W || w >= H ? 0 : a[w * W + u]; if (want ? k : !k) { hit = want ? 1 : 0; q = p = 9; } } o[j * W + i] = hit; } return o; };
    let sx = 0, sy = H, m = 0; for (let k = 0; k < inn.length; k++) if (on(k)) { inn[k] = 1; m++; sx += k % W; sy = Math.min(sy, k / W | 0); }
    if (!m) return null;
    const full = grow(grow(inn, 2, true), 1, false), core = grow(full, 1, false); cv.width = W; cv.height = H; const cx = cv.getContext("2d"), im = cx.createImageData(W, H);
    for (let k = 0; k < full.length; k++) if (full[k]) { im.data[k * 4] = 190; im.data[k * 4 + 1] = 232; im.data[k * 4 + 2] = 246; im.data[k * 4 + 3] = core[k] ? 46 : 225; }
    cx.putImageData(im, 0, 0); return [sx / m, sy];
  }
  /* ---------- Proportionen: Maßstäbe über der Fliege, dazu die Liste mit gemessenen Werten (prop3d.js) ---------- */
  const NAME_P = t => short(FB.SLOT_DEFS[t].n);
  function showProp(first) {
    if (noGL) { st.prop = false; note(T("Dafür braucht es die 3D-Ansicht.", "This needs the 3D view.")); return; }
    loadFly().then(() => window.PROP3D ? 0 : loadScript("prop3d.js?v=" + BV)).then(() => { if (!st.prop) return; if (first) homeView(); const h = $("#bHint"); if (h) h.textContent = ""; measureProp(); }).catch(() => { st.prop = false; const b = host.querySelector('[data-act="prop"]'); if (b) b.setAttribute("aria-pressed", "false"); });
  }
  /* mit Maßstäben etwas mehr Rand, damit auch der obere Richtwert ins Bild passt */
  const homeView = () => { const v = stageV && stageV.v; if (!v) return; v.reset(); if (st.prop) v.zoomBy(0.8); };
  function measureProp() {
    if (!st.prop) return; if (!window.PROP3D) { showProp(); return; } const sp = stageV && stageV.v && stageV.v.space(); if (!sp) return; sp.type = flyType();
    const f = st.flyId && FLY(st.flyId), LN = { short: 0.66, med: 1, long: 1.35, xlong: 1.75 };
    st.meas = PROP3D.measure(sp); st.meas.forEach(m => { const s = slotOf(st.build, m.t), o = f && slotOf(f, m.t); if (!m.ok || !s) return; m.as = !!o && plain([s]) === plain([o]); if (!hasLen(s)) return;
      /* andere Länge, die näher am Richtwert liegt */
      const c = s.hackLen || "med", off = k => { const v = m.v * LN[k] / LN[c]; return v < m.lo ? m.lo - v : v > m.hi ? v - m.hi : 0; }, b = Object.keys(LN).sort((x, y) => off(x) - off(y) || Math.abs(LN[x] - 1) - Math.abs(LN[y] - 1))[0]; if (b !== c && off(b) < off(c) * 0.8) m.fit = b; });
    drawProp(); const el = $("#bProp"); if (el) el.outerHTML = propHtml(); else { const i = $("#bInsp"); if (i) i.insertAdjacentHTML("afterbegin", propHtml()); }
  }
  function drawProp() {
    const cv = $("#bRule"); if (!cv) return; const sp = st.prop && window.PROP3D && st.meas && stageV && stageV.v && stageV.v.space(); cv.classList.toggle("on", !!sp); if (!sp) return;
    /* Knöpfe im Bild bleiben frei */
    const b = cv.getBoundingClientRect(), keep = [...host.querySelectorAll("#bView .wb-bg>summary,#bView .wv-to,#bTools")].map(x => { const q = x.getBoundingClientRect(); return [q.left - b.left, q.top - b.top, q.width, q.height]; }); PROP3D.draw(cv, sp, st.meas, keep);
  }
  function propHtml() {
    if (!st.prop) return ""; const l = st.meas || [], P = window.PROP3D;
    return `<section class="wb-prop" id="bProp" aria-label="${T("Proportionen", "Proportions")}"><h3>${T("Proportionen", "Proportions")}</h3>${!P || !st.meas ? `<p>${T("Wird gemessen …", "Measuring …")}</p>` : (l.length ? `<ul>${l.map(m => `<li class="${m.ok ? m.as ? "as" : "off" : "ok"}"><button type="button" data-part="${m.t}"><i></i><b>${E(NAME_P(m.t))}</b><span>${P.mul(m)}</span><small>${T("Richtwert: ", "Guideline: ")}${m.txt}</small></button><em>${!m.ok ? T("passt", "fits") : (m.ok > 0 ? m.as ? T("länger als üblich, so im Rezept", "longer than usual, as in the recipe") : T("zu lang", "too long") : m.as ? T("kürzer als üblich, so im Rezept", "shorter than usual, as in the recipe") : T("zu kurz", "too short"))}</em>${m.fit && !m.as ? `<button type="button" class="btn sm2" data-fit="${m.t}">${T("Anpassen", "Adjust")}</button>` : ""}</li>`).join("")}</ul>` : `<p>${T("Für die Teile dieser Fliege gibt es keinen festen Richtwert. Schenkel und Öffnung sind trotzdem eingezeichnet.", "There is no fixed guideline for the parts of this fly. Shank and gap are drawn in anyway.")}</p>`)
      + `<p>${T("Der Haken ist das Lineal. Grün ist der übliche Bereich, der blaue Streifen bleibt für den Kopf frei.", "The hook is the ruler. Green is the usual range; keep the blue strip free for the head.")} <button type="button" class="linklike" data-ptab="1">${T("Zur Tabelle", "To the table")}</button></p>`}</section>`;
  }
  const near2 = (x, y) => { const v = stageV && stageV.v; return v && v.drawn ? v.pickAt(x, y).filter(t => isOn(slotOf(st.build, t))) : []; };
  /* zweiter Klick auf dieselbe Stelle: das Teil darunter */
  function pickPart(x, y) {
    const l = near2(x, y); if (!l.length) return; const same = last && Math.hypot(x - last[0], y - last[1]) < 8 && l.includes(st.sel); last = [x, y]; st.picked = true;
    select(same ? l[(l.indexOf(st.sel) + 1) % l.length] : l[0]);
  }
  function select(t, quiet) {
    st.sel = t; st.cf = "color"; renderUI();
    /* schmaler Bildschirm: die Einstellungen liegen unter dem festgehaltenen Bild, also zu ihrem Anfang rollen */
    const l = host.querySelector(".wb-left"), i = $("#bInsp"); if (l && i && getComputedStyle(l).position === "sticky") { const d = i.getBoundingClientRect().top - l.getBoundingClientRect().bottom; if (d < -4) scrollBy({ top: d, behavior: "instant" }); }
    const hint = $("#bHint"); if (hint && st.picked) hint.textContent = "";
    if (t !== "+" && !quiet) { showMask(t); maskT = setTimeout(hideMask, 1300); } else hideMask();
  }
  host.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || e.buttons || !e.target.closest) return; const box = e.target.closest("#bView"); if (!box || !e.target.closest("#bStage")) { if (hover) hideMask(); return; }
    if (box._raf) return; const x = e.clientX, y = e.clientY; box._raf = requestAnimationFrame(() => { box._raf = 0; if (!box.isConnected) return; const t = near2(x, y)[0] || "", cv = stageV && stageV.v && stageV.v.cv; if (cv) cv.style.cursor = t ? "pointer" : ""; if (!t) { if (hover) hideMask(); return; } const b = box.getBoundingClientRect(), tip = $("#bTip"); if (t !== hover) { showMask(t, x - b.left, y - b.top); hover = t; } else { tip.style.left = Math.max(50, Math.min(b.width - 50, x - b.left)) + "px"; tip.style.top = Math.max(26, y - b.top - 14) + "px"; } });
  });
  host.addEventListener("pointerout", e => { if (e.target.closest && e.target.closest("#bStage") && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("#bStage"))) hideMask(); });

  /* Keine drehbare Ansicht möglich: Grundmuster als Bild, dazu der Grund und ein neuer Versuch */
  function failStage(why) {
    const stage = $("#bStage"), hint = $("#bHint"); if (!stage) return; if (hint) hint.textContent = "";
    stage.innerHTML = (st.flyId && FLY(st.flyId) ? picHtml(st.flyId, true, FLY(st.flyId).name) : "") + `<div class="wb-fail"><p>${why === "net" ? T("Die 3D-Ansicht konnte nicht geladen werden, vermutlich fehlt die Verbindung.", "The 3D view could not be loaded, probably because there is no connection.") : T("Die 3D-Ansicht läuft auf diesem Gerät gerade nicht.", "The 3D view is not running on this device right now.")}${st.flyId && !isStock(st.flyId, st.build.slots) ? " " + T("Das Bild zeigt das Grundmuster ohne deine Änderungen.", "The picture shows the base pattern without your changes.") : ""}</p><button type="button" class="btn sm2" data-act="retry">${T("Nochmal versuchen", "Try again")}</button></div>`;
  }
  function paintSide() {
    const w = warnings(), el = $("#bWarn"), tab = $("#bTab"), ty = $("#bType"), type = flyType(), l = tabsOf();
    if (el) el.innerHTML = w.length ? `<ul class="bwarn">${w.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : "";
    if (ty) { ty.textContent = FB.TYPES[type]; ty.style.setProperty("--tb", TYPE_COL[type][0]); ty.style.setProperty("--tc", TYPE_COL[type][1]); }
    if (!l.some(x => x[0] === st.tab)) st.tab = l[0][0]; if (!tab) return;
    if (st.tab === "shop") tab.innerHTML = `<div class="bshop"><pre>${E(shopText())}</pre><div class="btnrow"><button type="button" class="btn sm2" data-act="copyshop">${T("Kopieren", "Copy")}</button><button type="button" class="btn sm2" data-act="dlshop">${T("Als Datei", "As a file")}</button></div></div>`;
    else tab.innerHTML = aboutHtml();
  }
  /* Teile-Leiste und Einstellungen neu aufbauen; der Fokus bleibt auf demselben Bedienelement */
  function renderUI(keep) {
    const p = $("#bParts"), i = $("#bInsp"); if (!p || !i) return; const a = document.activeElement, k = a && host.contains(a) ? ["part", "set", "v", "col", "cf", "drag", "f"].filter(x => a.dataset[x] != null).map(x => `[data-${x}="${CSS.escape(a.dataset[x])}"]`).join("") : "", x = p.scrollLeft, y = i.scrollTop;
    p.innerHTML = partsHtml(); p.scrollLeft = x; i.innerHTML = topHtml() + inspHtml(); if (keep) i.scrollTop = y; else i.scrollTop = 0;
    if (k) { const n = host.querySelector((a.closest("#bParts") ? "#bParts " : "#bInsp ") + k); if (n) n.focus({ preventScroll: true }); }
    const on = p.querySelector(".on"); if (on && (on.offsetLeft < p.scrollLeft || on.offsetLeft + on.offsetWidth > p.scrollLeft + p.clientWidth)) p.scrollLeft = on.offsetLeft - 40;
    for (const [n, l2] of [["undo", st.undo], ["redo", st.redo]]) { const b = host.querySelector(`[data-act="${n}"]`); if (b) b.disabled = !l2.length; }
  }
  /* Rückgängig: vor jeder Änderung den Stand der Teile merken */
  function snap() { const j = JSON.stringify(st.build.slots); if (st.undo[st.undo.length - 1] !== j) st.undo.push(j); if (st.undo.length > 60) st.undo.shift(); st.redo = []; }
  function travel(from, to) { if (!from.length) return; to.push(JSON.stringify(st.build.slots)); st.build.slots = JSON.parse(from.pop()); if (st.sel !== "+" && !isOn(slotOf(st.build, st.sel))) st.sel = "hook"; persistScratch(); renderUI(true); refresh(); }
  function edit(fn) { snap(); fn(); persistScratch(); renderUI(true); refresh(); }
  function fresh() { st.meas = null; st.undo = []; st.redo = []; st.step = 0; st.cf = "color"; st.sel = isOn(slotOf(st.build, "body")) ? "body" : "hook"; }
  function refresh() { paintPreview(); paintSide(); }
  function note(t) { st.toast = t; const n = $("#bNote"); if (n) n.textContent = t; clearTimeout(note.t); note.t = setTimeout(() => { if (st.toast === t) { st.toast = ""; const n2 = $("#bNote"); if (n2) n2.textContent = ""; } }, 3500); }

  function minehtml() {
    if (!saved.length) return `<div class="empty"><p><b>${T("Noch keine Builds gespeichert.", "No builds saved yet.")}</b></p><p class="hint">${T("Öffne ein Muster, passe es an und tippe auf „Speichern“. Deine Builds bleiben auf diesem Gerät.", "Open a pattern, customize it and tap “Save”. Your builds stay on this device.")}</p><button type="button" class="btn pri" data-view="catalog">${T("Muster ansehen", "Browse patterns")}</button></div>`;
    return `<p class="hint">${saved.length === 1 ? T("1 gespeicherter Build", "1 saved build") : saved.length + T(" gespeicherte Builds", " saved builds")}${T(", nur auf diesem Gerät.", ", only on this device.")}</p><div class="bgrid">${saved.map(s => { const c = TYPE_COL[s.type] || TYPE_COL.nymph; return `<div class="bcard bsaved"><span class="bthumb" data-sthumb="${s.sid}"></span><span class="bname">${E(s.name)}</span><span class="bmeta"><span class="btag" style="--tb:${c[0]};--tc:${c[1]}">${FB.TYPES[s.type] || ""}</span><span class="bdiff">${new Date(s.t).toLocaleDateString(T("de-DE", "en-US"))}</span></span><span class="btnrow"><button type="button" class="btn sm2" data-oset="${s.sid}">${T("Öffnen", "Open")}</button><button type="button" class="btn sm2 danger" data-del="${s.sid}">${T("Löschen", "Delete")}</button></span></div>`; }).join("")}</div>`;
  }

  function draw() {
    const seg = `<div class="seg lg" role="tablist" aria-label="${T("Baukasten", "Fly builder")}"><button type="button" class="${st.view === "catalog" ? "on" : ""}" data-view="catalog">${T("Muster", "Patterns")}</button><button type="button" class="${st.view === "build" ? "on" : ""}" data-view="build">${T("Baukasten", "Builder")}</button><button type="button" class="${st.view === "mine" ? "on" : ""}" data-view="mine">${T("Deine Builds", "Your builds")}${saved.length ? " (" + saved.length + ")" : ""}</button></div>`;
    const head = `<div class="page-head wb-head"><h2 class="sr">${T("Fliegen bauen", "Build flies")}</h2>${seg}</div>` + (st.view !== "catalog" ? "" : `<p class="wb-lead">${T("Alle Muster mit Vorbild, Hakengröße, Einsatz und Binderezept. Jedes lässt sich in 3D umbauen, die Bindeanleitung zeigt jeden Handgriff an der echten Fliege, dazu gibt es die Einkaufsliste. Alles läuft auf deinem Gerät, auch offline.", "All patterns with what they imitate, hook size, use and tying recipe. Each one can be customized in 3D, the tying guide shows every move on the actual fly, and there is a shopping list. Everything runs on your device, even offline.")}</p>`);
    let main;
    if (st.view === "catalog") main = catalogHtml();
    else if (st.view === "mine") main = minehtml();
    else { if (!st.build) { st.build = makeScratch(); st.flyId = null; st.name = T("Meine Fliege", "My fly"); fresh(); } main = buildHtml(); }
    dropStage();
    /* eigenes Feld, damit die Umschaltleiste darüber und „Siehe auch“ darunter stehen bleiben */
    let root = $("#bRoot"); if (!root) { root = document.createElement("div"); root.id = "bRoot"; host.insertBefore(root, host.querySelector(":scope > .see")); }
    root.innerHTML = head + `<div id="bMain">${main}</div>`;
    if (st.view === "catalog") { menu(!!st.menu && !narrow()); paintCat(); }
    else if (st.view === "build") { paintPreview(); paintSide(); }
    else host.querySelectorAll("[data-sthumb]").forEach(el => { const s = saved.find(x => x.sid === el.dataset.sthumb); if (s) paintFly(el, s.flyId, s.slots, { N: 40 }); });
  }

  function openFly(id) {
    const f = FLY(id); if (!f) return false;
    st.flyId = f.id; st.build = { id: f.id, custom: false, slots: f.slots.map(s => ({ ...s })) }; st.name = f.name; st.view = "build"; fresh(); draw(); return true;
  }
  function openScratch() {
    const sc = store.get("flyento.scratch", null);
    st.flyId = null; if (sc && sc.build && sc.build.slots) { st.build = clone(sc.build); st.build.slots = current(null, st.build.slots, sc.v); st.build.custom = true; st.name = sc.name || T("Meine Fliege", "My fly"); } else { st.build = makeScratch(); st.name = T("Meine Fliege", "My fly"); }
    st.view = "build"; fresh(); draw();
  }

  /* ---------- Änderungen ---------- */
  function setField(t, f, v) {
    const s = slotOf(st.build, t); if (!s) return;
    /* vordere Hakengröße: der hintere Haken geht im selben Abstand mit */
    if (t === "hook" && f === "size") { const r = slotOf(st.build, "rear"), l = FB.SIZES; if (r) r.size = l[Math.max(0, Math.min(l.length - 1, l.indexOf(r.size) + l.indexOf(parseInt(v, 10)) - l.indexOf(s.size)))]; }
    s[f] = (f === "size" || f === "hackSweep") ? parseInt(v, 10) : v;
    if (f === "dens" && !v) delete s.dens;
    /* Stil, den es beim neuen Material nicht gibt: den ersten passenden nehmen */
    if (f === "material" && s.style && t !== "hook" && hasStyle(s) && !styleList(s).some(([k]) => k === s.style)) s.style = styleList(s)[0][0];
    if (f === "material" && s.type === "tail" && s.style === undefined) delete s.style;
    if (t === "hackle" && f === "style" && /^(parachute|vee)$/.test(v)) addPost();
  }
  /* Parachute wird um einen Pfosten gewickelt: fehlt einer, gleich mitliefern */
  function addPost() {
    let w = slotOf(st.build, "wing"); const say = note;
    if (!isOn(w)) { if (!w) { w = { type: "wing" }; st.build.slots.push(w); st.build.slots.sort(bySlot); } delete w.enabled; delete w.color2; delete w.color3; delete w.hackLen; delete w.dens; Object.assign(w, { material: "calftail", color: "white", style: "post" }); say(T("Pfosten aus weißem Kälberhaar beim Flügel ergänzt: Die Hechel wird darum gewickelt.", "Added a white calf-tail post at the wing: the hackle is wrapped around it.")); }
    else if (/^(upright|split|fan|spent|wound|loop|bubble|forward|stub)$/.test(w.style || "")) { w.style = "post"; say(T("Flügel auf „Pfosten“ gestellt: Die Hechel wird darum gewickelt.", "Wing set to “Post”: the hackle is wrapped around it.")); }
  }
  function download(name, text, mime) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: mime || "text/plain" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  const fileBase = () => (st.name || T("fliege", "fly")).replace(/[^a-z0-9äöüß]+/gi, "_").replace(/^_|_$/g, "") || T("fliege", "fly");

  host.addEventListener("click", e => {
    const t = e.target;
    let b;
    if ((b = t.closest("[data-view]"))) { const back = b.dataset.view === "catalog" && st.view === "build"; st.view = b.dataset.view; draw(); scrollTo({ top: back ? st.y : 0, behavior: "instant" }); return; }
    if ((b = t.closest("[data-bmenu]"))) { menu(b.dataset.bmenu === "1" && !st.menu, true); return; }
    if (t.closest("[data-breset]")) { Object.assign(st, { q: "", grp: "", f: NOF(), lim: LIM }); $("#bQ").value = ""; paintCat(); return; }
    if ((b = t.closest("[data-fx]"))) { const k = b.dataset.fx; if (k === "grp") st.grp = ""; else st.f[k] = st.f[k].filter(v => v !== b.dataset.v); st.lim = LIM; paintCat(); $("#bMenu").focus({ preventScroll: true }); return; }
    if (t.closest("[data-bmore]")) { st.lim += MEHR; paintCat(); return; }
    if ((b = t.closest("[data-fly]"))) { st.y = scrollY; st.water = false; openFly(b.dataset.fly); scrollTo({ top: 0, behavior: "instant" }); return; }
    if (t.closest("[data-new]")) { st.water = false; openScratch(); host.scrollIntoView({ block: "start" }); return; }
    if ((b = t.closest("[data-oset]"))) { const s = saved.find(x => x.sid === b.dataset.oset); if (!s) return; st.water = false; st.flyId = s.flyId && FLY(s.flyId) ? s.flyId : null; st.build = { id: s.flyId || "scratch", custom: !!s.custom, slots: s.slots.map(x => ({ ...x })) }; st.name = s.name; st.view = "build"; fresh(); draw(); return; }
    if ((b = t.closest("[data-del]"))) { saved = saved.filter(x => x.sid !== b.dataset.del); const ok = persistSaved(); draw(); if (!ok) note(NOSAVE()); return; }
    host.querySelectorAll(".wb-menu[open]").forEach(d => { if (!d.contains(t)) d.open = false; });
    if ((b = t.closest("[data-part]"))) { select(b.dataset.part); return; }
    if ((b = t.closest("[data-water]"))) { const on = b.dataset.water === "1"; if (on !== !!st.water) toWater(on); return; }
    if ((b = t.closest("[data-wcam]"))) { st.wcam = b.dataset.wcam; if (waterV && waterV.v) waterV.v.setCam(st.wcam); tuneWater(); $("#bWui [data-wcam='" + st.wcam + "']").focus({ preventScroll: true }); return; }
    if ((b = t.closest("[data-wmove]"))) { st.wmove = b.dataset.wmove; if (waterV && waterV.v) waterV.v.setMove(st.wmove); tuneWater(); $("#bWui [data-wmove='" + st.wmove + "']").focus({ preventScroll: true }); return; }
    if ((b = t.closest("[data-bg]"))) { scene = b.dataset.bg; store.set("flyento.bg", scene); b.parentElement.querySelectorAll("[data-bg]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); $("#bView").classList.toggle("light", scene === "sketch"); if (window.FlyRender) FlyRender.scene(scene); return; }
    if ((b = t.closest("[data-set]"))) { const f = b.dataset.set, v = b.dataset.v; edit(() => setField(st.sel, f, v)); return; }
    if ((b = t.closest("[data-cf]"))) { st.cf = b.dataset.cf; renderUI(true); return; }
    if ((b = t.closest("[data-col]"))) { const s = slotOf(st.build, st.sel), cf = s && curField(s); if (!cf) return; edit(() => { if (b.dataset.col) s[cf] = b.dataset.col; else delete s[cf]; }); return; }
    if (t.closest("[data-drop]")) { new EyeDropper().open().then(r => { const m = /^#[0-9a-f]{6}/i.exec(r.sRGBHex); if (!m) return; snap(); setHsv(m[0].toLowerCase()); putColor(); }).catch(() => {}); return; }
    if ((b = t.closest("[data-off]"))) { const s = slotOf(st.build, b.dataset.off); if (!s) return; edit(() => { s.enabled = false; st.sel = isOn(slotOf(st.build, "body")) ? "body" : "hook"; }); note(T("Entfernt: ", "Removed: ") + short(FB.SLOT_DEFS[s.type].n)); return; }
    if ((b = t.closest("[data-add]"))) { const ty = b.dataset.add; edit(() => { let s = slotOf(st.build, ty); if (s) delete s.enabled; else { s = defaultSlot(ty, flyType()); st.build.slots.push(s); st.build.slots.sort(bySlot); } if (ty === "rear") { const l = FB.SIZES, h = slotOf(st.build, "hook"); s.size = l[Math.min(l.length - 1, l.indexOf(h.size) + 1)]; } st.sel = ty; st.cf = "color"; if (ty === "hackle" && /^(parachute|vee)$/.test(s.style)) addPost(); }); $("#bInsp").scrollTop = 0; return; }
    if ((b = t.closest("[data-tab]"))) { st.tab = b.dataset.tab; host.querySelectorAll("[data-tab]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); const m = $("#bTab"); if (m) m.innerHTML = ""; paintSide(); return; }
    if (t.closest("[data-ptab]")) { showTab("tying"); const h = $("#ty-prop"), d = h && h.closest("details"); if (d) d.open = true; if (h) requestAnimationFrame(() => h.scrollIntoView({ block: "start", behavior: "instant" })); return; }
    if ((b = t.closest("[data-fit]"))) { const m = st.prop && st.meas && st.meas.find(x => x.t === b.dataset.fit); if (m) { edit(() => { slotOf(st.build, m.t).hackLen = m.fit; st.sel = m.t; }); note(NAME_P(m.t) + ": " + LENS[m.fit]); } return; }
    if (t.closest("[data-bench]")) { openBench(); return; }
    if ((b = t.closest("[data-open]"))) { openGroup(b.dataset.open); return; }
    if ((b = t.closest("[data-act]"))) {
      const a = b.dataset.act; if (b.closest(".wb-menu") && a !== "load") b.closest(".wb-menu").open = false;
      if (a === "save") { const sid = "b" + Date.now(); const fly = st.flyId && FLY(st.flyId); saved = [{ sid, v: VER, flyId: st.flyId, name: st.name || T("Meine Fliege", "My fly"), type: flyType(), custom: !fly, slots: st.build.slots.map(s => ({ ...s })), t: Date.now() }, ...saved.filter(x => !(x.flyId && x.flyId === st.flyId && x.name === st.name))].slice(0, 40); note(persistSaved() ? T("Gespeichert unter „Deine Builds“.", "Saved under “Your builds”.") : NOSAVE()); const seg = host.querySelector('[data-view="mine"]'); if (seg) seg.textContent = T("Deine Builds", "Your builds") + " (" + saved.length + ")"; }
      else if (a === "retry") { noGL = false; if (window.FlyRender) FlyRender.revive(); pFly = null; const s = $("#bStage"); if (s) s.innerHTML = ""; paintPreview(); }
      else if (a === "undo") travel(st.undo, st.redo);
      else if (a === "redo") travel(st.redo, st.undo);
      else if (a === "prop") { st.prop = !st.prop; b.setAttribute("aria-pressed", st.prop); if (st.prop) showProp(true); else { drawProp(); renderUI(true); homeView(); paintPreview(); } }
      else if (a === "wplay") { if (waterV && waterV.v) { waterV.v.toggle(); playWater(); } }
      else if (a === "home" || a === "zoomin" || a === "zoomout") { const v = st.water ? waterV && waterV.v : stageV && stageV.v; if (v) { if (a === "home") st.water ? v.reset() : homeView(); else v.zoomBy(a === "zoomin" ? 1.3 : 1 / 1.3); } }
      else if (a === "yaml") { download(fileBase() + ".yaml", toYaml(), "application/x-yaml"); note(T("YAML-Datei gespeichert.", "YAML file saved.")); }
      else if (a === "reset") { if (st.flyId) openFly(st.flyId); else { st.build = makeScratch(); st.name = T("Meine Fliege", "My fly"); fresh(); persistScratch(); draw(); } }
      else if (a === "copyshop") { if (navigator.clipboard) navigator.clipboard.writeText(shopText()).then(() => note(T("Einkaufsliste kopiert.", "Shopping list copied.")), () => note(T("Kopieren nicht möglich.", "Copying is not possible."))); }
      else if (a === "dlshop") { download(fileBase() + T("_einkaufsliste.txt", "_shopping_list.txt"), shopText(), "text/plain"); }
    }
  });
  host.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "bQ") { st.q = t.value; st.lim = LIM; paintCat(); return; }
    if (t.id === "bName") { st.name = t.value; persistScratch(); return; }
    if (t.matches(".cp-hex")) { const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(t.value.trim()); t.classList.toggle("bad", !m); if (!m) return; const h = "#" + (m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]).toLowerCase(); snap(); setHsv(h); const s = slotOf(st.build, st.sel), cf = s && curField(s); if (cf) { s[cf] = h; paintPicker(); persistScratch(); refresh(); } return; }
    if (t.matches('input[type="range"][data-f]')) { if (!t._snap) { t._snap = 1; snap(); } setField(t.dataset.t, t.dataset.f, t.value); persistScratch(); const sw = t.closest(".wi-f").querySelector("[data-sw]"); if (sw) sw.textContent = t.value + "°"; refresh(); }
  });
  host.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "bGrp") { st.grp = t.value; st.lim = LIM; paintCat(); return; }
    if (t.dataset.ff) { const k = t.dataset.ff; st.f[k] = st.f[k].filter(v => v !== t.value).concat(t.checked ? [t.value] : []); st.lim = LIM; paintCat(); return; }
    if (t.matches("select[data-f]")) { edit(() => setField(t.dataset.t, t.dataset.f, t.value)); return; }
    if (t.matches(".cp-hex") || t.matches('input[type="range"][data-f]')) { t._snap = 0; renderUI(true); return; }
    if (t.matches('input[data-act="load"]')) { const file = t.files && t.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { try { const p = fromYaml(String(r.result)); st.flyId = p.base && FLY(p.base) ? p.base : null; st.build = { id: st.flyId || "scratch", custom: !st.flyId, slots: p.slots }; st.name = p.name; fresh(); persistScratch(); st.view = "build"; draw(); note(T("Fliege aus der Datei geladen.", "Fly loaded from the file.")); } catch (err) { note(err.message || T("Datei nicht lesbar.", "File not readable.")); } }; r.readAsText(file); t.value = ""; }
  });
  /* Ziehen im Farbwähler, mit Maus, Finger oder Pfeiltasten */
  let drag = null;
  const dragTo = e => { const r = drag.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); if (drag.dataset.drag === "hue") hsv[0] = Math.min(359.9, x * 360); else { hsv[1] = x; hsv[2] = 1 - y; } putColor(true); };
  host.addEventListener("pointerdown", e => { const d = e.target.closest && e.target.closest("[data-drag]"); if (!d || e.button) return; e.preventDefault(); d.focus({ preventScroll: true }); snap(); drag = d; d.setPointerCapture(e.pointerId); dragTo(e); });
  host.addEventListener("pointermove", e => { if (drag) dragTo(e); });
  const drop = () => { if (!drag) return; drag = null; putColor(); };
  host.addEventListener("pointerup", drop); host.addEventListener("pointercancel", drop);
  host.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && st.view === "build" && st.build && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && /^[zy]$/i.test(e.key)) { e.preventDefault(); if (e.key.toLowerCase() === "y" || e.shiftKey) travel(st.redo, st.undo); else travel(st.undo, st.redo); return; }
    if (st.view === "catalog" && st.menu && e.key === "Escape" && e.target.id !== "bQ") { menu(false, true); return; }
    if (st.view === "catalog" && st.menu && e.key === "Tab" && narrow()) { const l = [...$("#bFil").querySelectorAll("button,select,input:not(:disabled)")], a = l[0], z = l[l.length - 1]; if (e.shiftKey ? e.target === a : e.target === z) { e.preventDefault(); (e.shiftKey ? z : a).focus(); } return; }
    if (e.key === "Escape") { const m = host.querySelector(".wb-menu[open]"); if (m) { m.open = false; m.firstElementChild.focus(); } }
    const d = e.target.closest && e.target.closest("[data-drag]"), k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d || !k) return; e.preventDefault(); snap();
    if (d.dataset.drag === "hue") hsv[0] = (hsv[0] + (k[0] + k[1]) * (e.shiftKey ? 15 : 3) + 360) % 360; else { const q = e.shiftKey ? 0.1 : 0.02; hsv[1] = Math.min(1, Math.max(0, hsv[1] + k[0] * q)); hsv[2] = Math.min(1, Math.max(0, hsv[2] + k[1] * q)); } putColor();
  });

  /* ---------- Einstiege von außen ---------- */
  window.openBuilder = function (id) { showTab("builder"); if (id && FLY(id)) { openFly(id); } else if (!host.dataset.ready) draw(); host.dataset.ready = "1"; };
  /* zur ganzen Musterliste (Reiter „Fliegen“, Verweise von anderen Seiten) */
  window.showCatalog = () => { Object.assign(st, { view: "catalog", q: "", grp: "", f: NOF(), lim: LIM, y: 0 }); if (host.dataset.ready) draw(); };
  /* Muster nach Namen: Liste danach filtern, bei genauem Namen gleich das Rezeptblatt dazu */
  window.atlasFind = name => { st.q = name || ""; st.f = NOF(); st.grp = ""; st.lim = LIM; st.view = "catalog"; showTab("builder"); host.dataset.ready = "1"; draw(); const q = fold(st.q.trim()), r = q && rows().find(r => fold(r.f.name) === q || r.p[8] && fold(r.p[8]) === q); if (r) openSheet(r.f.id); };
  /* im Wasser öffnen, von der Suche aus */
  const openWater = (id, cam) => { st.water = true; st.wcam = cam; st.wmove = ""; openBuilder(id); };
  (window.SX_LISTS = window.SX_LISTS || []).push({ tab: "builder", skip: "#tab-builder", items: () => [
    { t: T("Fliege im Wasser ansehen", "See a fly in the water"), sub: T("Baukasten", "Builder"), text: T("Im Fluss, unter Wasser, Strippen, Jiggen, Schwingen, Hüpfen am Grund, Marabou, Hasenfell, Bewegung", "In the river, underwater, strip, jig, swing, hop along the bottom, marabou, rabbit, movement"), show: () => openWater("woolly", "side") },
    { t: T("Trockenfliege im Oberflächenfilm", "Dry fly in the surface film"), sub: T("Baukasten", "Builder"), text: T("Steht auf den Hechelspitzen, Körper im Film, Hinterleib hängt, Zupfen", "Stands on the hackle tips, body in the film, abdomen hanging, twitch"), show: () => openWater("adams", "side") },
    { t: T("Fischblick: Fenster und Spiegel", "Fish’s view: window and mirror"), sub: T("Baukasten", "Builder"), text: T("So sieht der Fisch die Fliege von unten, Snellius-Fenster", "How the fish sees the fly from below, Snell’s window"), show: () => openWater("adams", "fish") }] });
  window.recipeSheet = rec => { const r = rows().find(r => r.p[6] === rec); return !!r && openSheet(r.f.id); };
  document.addEventListener("click", e => {
    let b = e.target.closest("[data-sheet]"); if (b) { openSheet(b.dataset.sheet); return; }
    b = e.target.closest("[data-bopen]"); if (!b) return; if (onBuilder && st.view === "catalog") st.y = pageY(); st.water = b.dataset.to === "water"; if (b.dataset.cam) st.wcam = b.dataset.cam; if (st.water) st.wmove = b.dataset.move || ""; openBuilder(b.dataset.bopen);
    if (b.dataset.to === "bench") { openBench(); return; }
    if (b.dataset.to === "water") { scrollTo({ top: 0, behavior: "instant" }); return; }
    if (b.dataset.to) { st.tab = b.dataset.to; draw(); const n = host.querySelector(".wb-tabs"); if (n) scrollTo({ top: n.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pmt")) || 60) - 8, behavior: "instant" }); }
  });
  const prev = window.onTab;
  /* 3D nur rechnen, wenn man es sieht: ein anderer Reiter oder ein verstecktes Fenster pausiert die Zeichenschleife */
  let onBuilder = location.hash === "#builder";
  function sync3D() { const p = document.hidden || !onBuilder; if (window.FlyRender) FlyRender.views.forEach(v => v.pause(p || !!bench || !!st.water && !!stageV && v === stageV.v)); if (waterV && waterV.v) waterV.v.pause(p || !!bench); if (!p) wakeOn(); }
  window.onTab = (tab, first) => { if (prev) prev(tab, first); onBuilder = tab === "builder"; if (onBuilder && !host.dataset.ready) { host.dataset.ready = "1"; draw(); } sync3D(); };
  document.addEventListener("visibilitychange", sync3D);
  if (location.hash === "#builder") { host.dataset.ready = "1"; draw(); }
})();

document.addEventListener("click", e => { const a = e.target.closest("[data-atfind]"); if (a && window.atlasFind) atlasFind(a.dataset.atfind); });
