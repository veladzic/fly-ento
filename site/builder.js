"use strict";
/* Fliegen-Baukasten: Muster wählen, Komponenten anpassen, 2D-/3D-Vorschau, Bindeanleitung,
   Einkaufsliste, YAML und gespeicherte Builds. Läuft komplett lokal im Browser. */
(function flyBuilder() {
  const host = $("#tab-builder"); if (!host) return;
  const E = esc;
  const FLY = id => FB.FLIES.find(f => f.id === id);
  const COLOR = id => FB.COLORS.find(c => c.id === id);
  const MAT = (type, id) => (FB.MATERIALS[type] || []).find(m => m.id === id);
  const clone = b => ({ id: b.id, custom: !!b.custom, slots: b.slots.map(s => ({ ...s })) });
  const BV = ((document.currentScript && /[?&]v=([^&]+)/.exec(document.currentScript.src)) || [0, "0"])[1];
  const WEIGHTS = { light: T("Leicht", "Light"), med: T("Mittel", "Medium"), heavy: T("Schwer", "Heavy") };
  const STYLES = {
    tail: { bunch: T("Büschel", "Bunch"), split: T("Gespreizt (zwei Seiten)", "Split (two sides)"), three: T("Drei einzelne Fäden", "Three single tails"), fan: T("Fächer (Spinner)", "Fan (spinner)"), stub: T("Kurzer Stummel (Tag)", "Short stub (tag)") },
    hackle: { collar: T("Kragen (Catskill)", "Collar (Catskill)"), parachute: T("Parachute (waagrecht um den Pfosten)", "Parachute (horizontal, around the post)"), thorax: T("Thorax (unten gestutzt)", "Thorax (trimmed below)"), soft: T("Weicher Kragen, nach hinten gestrichen (Soft Hackle)", "Soft collar, stroked back (soft hackle)"), palmered: T("Gepalmert (über den ganzen Körper)", "Palmered (over the whole body)"), half: T("Halb gepalmert (vordere Hälfte)", "Half palmered (front half)"), beard: T("Bart (nur unten an der Kehle)", "Beard (only below, at the throat)"), spent: T("Oben und unten gestutzt (Spent)", "Trimmed above and below (spent)") },
    hackle2: { front: T("Vorn (vor der ersten Hechel)", "Front (ahead of the first hackle)"), rear: T("Hinten am Hakenbogen", "Rear, at the hook bend"), beard: T("Bart (nur unten an der Kehle)", "Beard (only below, at the throat)") },
    gills: { front: T("Büschel am Kopf (Zuckmücke)", "Tuft at the head (midge)"), body: T("Seitlich am Hinterleib (Maifliege)", "Along the sides of the abdomen (burrowing mayfly)") },
    flash: { sides: T("An den Seiten", "Along the sides"), top: T("Über dem Rücken", "Over the back"), tail: T("Im Schwanz", "In the tail") },
    legs: { legs: T("Abstehend", "Splayed"), bugs: T("Käfer/Ameise (gegliedert)", "Beetle/ant (jointed)"), knot: T("Heuschrecke (geknotet)", "Hopper (knotted)") },
    case: { fold: T("Glatt übergelegt", "Folded over"), pads: T("Zwei gekerbte Scheiden (Steinfliege)", "Two notched pads (stonefly)") },
    hotspot: { collar: T("Kragen vorn", "Collar at the front"), mid: T("Band hinter dem Brustkorb", "Band behind the thorax"), tag: T("Hinten am Körperende", "At the rear of the body") },
    bead: { normal: T("Kugel", "Ball"), cone: T("Konus", "Cone"), double: T("Zwei Perlen", "Two beads") },
    thorax: { normal: T("Normal", "Normal"), pick: T("Ausgebürstet", "Picked out") },
    head: { normal: T("Normal (Muddler)", "Normal (Muddler)"), diver: T("Taucher (mit Kragen)", "Diver (with collar)") },
    body: { normal: T("Normal (verjüngt)", "Normal (tapered)"), ant: T("Ameise (zwei Segmente)", "Ant (two segments)"), beetle: T("Käfer (Rückenschild)", "Beetle (shellback)"), hump: T("Buckel (Rehhaar, Humpy)", "Hump (deer hair, Humpy)"), foam: T("Schaumstoff-Körper (Chernobyl)", "Foam body (Chernobyl)"), ball: T("Kugel (Glo Bug)", "Ball (Glo Bug)"), worm: T("Wurm (lang, ragt über den Bogen)", "Worm (long, extends past the bend)"), scud: T("Flohkrebs (Rückenschild)", "Scud (shellback)"), isopod: T("Bachassel (oval, Rückenschild)", "Sowbug (oval, shellback)"), cigar: T("Zigarre (in der Mitte dicker)", "Cigar (thicker in the middle)"), slim: T("Schlank, zur Perle dicker (Perdigon)", "Slim, thicker toward the bead (Perdigon)") },
    hook: { blacknickel: T("Black Nickel (dunkel, wie Fulling Mill)", "Black nickel (dark, like Fulling Mill)"), bronze: "Bronze", nickel: T("Vernickelt (hell)", "Nickel-plated (bright)") },
    wing: { upright: T("Aufrecht (ein Büschel)", "Upright (one tuft)"), split: T("Aufrecht und geteilt", "Upright and divided"), fan: T("Fächer (Comparadun)", "Fan (Comparadun)"), post: T("Pfosten (Parachute, Sichthilfe)", "Post (parachute, sighter)"), loop: T("Schlaufe über dem Brustkorb (Loop Wing)", "Loop over the thorax (loop wing)"), bubble: T("Blase über dem Körper (Bubble Emerger)", "Bubble over the body (bubble emerger)"), forward: T("Nach vorn über das Öhr (Shuttlecock)", "Forward over the eye (shuttlecock)"), stub: T("Kurzes Büschel (Emerger)", "Short tuft (emerger)"), spent: T("Ausgebreitet (Spinner)", "Spent (spinner)"), delta: T("Halb gespreizt (Delta)", "Half spread (delta)"), tent: T("Dachförmig (Köcherfliege)", "Tent (caddisfly)"), flat: T("Flach auf dem Rücken (Steinfliege)", "Flat on the back (stonefly)"), wet: T("Schräg nach hinten (Nassfliege)", "Slanted back (wet fly)"), streamer: T("Streamer-Flügel", "Streamer wing"), wound: T("Kragen aus Flügelmaterial", "Collar of wing material") },
  };
  /* Stil, der gilt, wenn keiner gewählt ist; QUIET: steht nicht extra in der Zusammenfassung */
  const DEF_STYLE = { hackle: "collar", hackle2: "front", legs: "legs", case: "fold", hotspot: "collar", bead: "normal", thorax: "normal", head: "normal", body: "normal", wing: "tent" };
  const defStyle = s => s.type === "tail" ? (/^(microfib|biot|rubber)$/.test(s.material) ? "split" : "bunch") : DEF_STYLE[s.type];
  const QUIET = new Set(["tail", "body", "bead", "thorax", "head", "case", "legs"]);
  const SHELLED = new Set(["beetle", "hump", "foam", "scud", "isopod"]);
  /* manche Auswahl gibt es nur bei passendem Material */
  const hasStyle = s => FB.SLOT_DEFS[s.type].style && (s.type === "thorax" ? /^(dubbing|sealfur)/.test(s.material) : s.type === "head" ? /^(deerhair|foam)$/.test(s.material) : s.type === "tail" ? !/^(rabbit|marabou)$/.test(s.material) : true);
  const styleList = s => { let l = Object.entries(STYLES[s.type]); if (s.type === "wing") { const only = { foam: "post tent flat stub forward", rabbit: "tent flat streamer", squirrel: "tent flat streamer" }[s.material]; if (/^(biot|turkey|hackletip)$/.test(s.material)) l = l.filter(([k]) => k !== "bubble"); if (only) l = l.filter(([k]) => only.split(" ").includes(k)); }
    if (s.type === "head" && s.material === "foam") l = [["normal", T("Popper (flache Front)", "Popper (flat face)")], ["diver", T("Slider (spitz)", "Slider (pointed)")]]; return l; };
  const styleName = s => (styleList(s).find(([k]) => k === s.style) || [0, (STYLES[s.type] || {})[s.style] || s.style])[1];
  const hasColor = s => FB.SLOT_DEFS[s.type].color && (s.type !== "weight" || s.material === "dumbbell") && !(s.type === "eyes" && s.material === "jungle");
  const hasColor2 = s => { const m = s.material, t = s.type; return FB.SLOT_DEFS[t].color2 && (t === "body" || t === "thorax" ? !/^(foam|rubber)$/.test(m) && !(t === "body" && /^(beetle|hump|foam|scud|isopod|worm|ball)$/.test(s.style || "")) : !/^(rabbit|squirrel)$/.test(m) && !(t === "wing" && m === "foam")); };
  const hasLen = s => FB.SLOT_DEFS[s.type].len && !(s.type === "wing" && s.material === "foam" && s.style === "forward");
  const hasSweep = s => FB.SLOT_DEFS[s.type].sweep && !/^(parachute|spent)$/.test(s.style || "");
  /* Dichte: beim Körper die Dicke, bei der Rippung der Abstand, bei der Perle die Größe */
  const hasDens = s => FB.SLOT_DEFS[s.type].dens && !(s.type === "body" && /^(worm|ball|foam)$/.test(s.style || "")) && !(s.type === "thorax" && /^(brush|rabbit)$/.test(s.material)) && !(/^(tail|wing)$/.test(s.type) && /^(biot|hackletip)$/.test(s.material)) && !(s.type === "tail" && (s.material === "rubber" || s.style === "three")) && !(s.type === "wing" && s.material === "foam" && s.style !== "post");
  const DENS = { body: [T("Dicke", "Thickness"), T("Dünn", "Thin"), T("Dick", "Thick")], rib: [T("Abstand", "Spacing"), T("Weit", "Wide"), T("Eng", "Tight")], bead: [T("Größe", "Size"), T("Klein", "Small"), T("Groß", "Large")] };
  DENS.thorax = DENS.body; const densOf = t => DENS[t] || [T("Dichte", "Density"), T("Dünn", "Sparse"), T("Dicht", "Dense")];
  const LENS = { short: T("Kurz", "Short"), med: T("Mittel", "Medium"), long: T("Lang", "Long"), xlong: T("Sehr lang", "Extra long") };
  const TYPE_COL = { dry: ["#FBF0D9", "#7A4E12"], nymph: ["#E4EEF1", "#1E5F74"], streamer: ["#EDE9F6", "#4F3D86"] };
  const NATURAL = ["brown", "black", "olive", "tan", "ginger", "dun", "gray", "cream", "white", "yellow", "orange", "red", "chartreuse", "purple", "blue"], ALL = ["black", "olive", "brown", "tan", "ginger", "dun", "gray", "cream", "white", "peacock", "red", "orange", "chartreuse", "yellow", "pink", "purple", "blue", "gold", "silver", "copper"];
  const COLSETS = {
    bead: ["gold", "silver", "copper", "black", "orange", "red", "pink", "chartreuse", "white", "purple", "blue"], rib: ["gold", "silver", "copper", "red", "black", "white", "olive", "brown", "yellow", "orange", "blue"],
    weight: ["silver", "gold", "copper", "black", "red", "yellow", "orange", "white", "chartreuse"], eyes: ["yellow", "silver", "gold", "copper", "red", "orange", "white", "black", "chartreuse", "blue"], shuck: ["tan", "brown", "olive", "ginger", "cream", "dun", "gray", "black", "white", "orange"], gills: ["white", "cream", "gray", "dun", "tan", "brown", "olive", "black"], flash: ["silver", "gold", "copper", "peacock", "red", "orange", "pink", "purple", "blue", "chartreuse", "olive", "brown", "white", "black"],
    hackle: ["grizzly", ...NATURAL], hackle2: ["grizzly", ...NATURAL], tail: [...ALL, "grizzly"], wing: [...ALL, "grizzly"], legs: ["grizzly", ...NATURAL], antennae: NATURAL,
    thread: ["black", "white", "olive", "brown", "tan", "gray", "cream", "red", "orange", "yellow", "chartreuse", "pink", "purple"], case: [...NATURAL, "silver", "gold", "copper"], hotspot: ["orange", "red", "pink", "chartreuse", "yellow", "cream", "white", "olive", "brown", "black"],
  };
  const colorSet = type => COLSETS[type === "head" ? "thread" : type] || ALL;

  /* ---------- Zustand ---------- */
  let st = { view: "catalog", filter: "all", q: "", lim: 24, flyId: null, build: null, name: "", mode: "2d", step: 0, open: new Set(["body"]), shop: false, toast: "" };
  /* Gespeicherte Fliegen von früher: Beine steckten in der Hechel, Flügelscheide, zweite Hechel und andere Teile gab es nicht (vor v = 2);
     Parachute war ein Flügelstil, Schwanz und Flügel hatten keine eigenen Formen (vor v = 3). Einmal auf den heutigen Stand bringen */
  function upgrade(flyId, slots, v) {
    slots = slots.map(s => ({ ...s })); const f = flyId && FLY(flyId), old = f && FB.OLD[f.id], old2 = f && FB.OLD2[f.id], h = v >= 2 ? -1 : slots.findIndex(s => s.type === "hackle" && /^(legs|bugs|knot)$/.test(s.style || ""));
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
    return slots.sort((a, b) => FB.SLOT_ORDER.indexOf(a.type) - FB.SLOT_ORDER.indexOf(b.type));
  }
  let saved = store.get("flyento.builds", []).map(b => b && Array.isArray(b.slots) && !(b.v >= 3) ? { ...b, v: 3, slots: upgrade(b.flyId, b.slots, b.v) } : b);
  /* Schreiben kann scheitern (privater Modus, Speicher voll): dann nicht „Gespeichert“ melden, sondern warnen */
  const NOSAVE = () => T("Speichern auf diesem Gerät nicht möglich (Speicher voll oder gesperrt). Nach dem Neuladen ist es weg.", "Saving on this device is not possible (storage full or blocked). It will be gone after a reload.");
  const persistSaved = () => store.set("flyento.builds", saved.slice(0, 40));
  let scratchWarned = false;
  const persistScratch = () => { if (st.build && st.build.custom && !store.set("flyento.scratch", { v: 3, build: st.build, name: st.name }) && !scratchWarned) { scratchWarned = true; note(NOSAVE()); } };

  function defaultSlot(type, flyType) {
    const d = {
      bead: { material: "tungsten", color: "gold" }, hook: { material: flyType === "dry" ? "dry" : flyType === "streamer" ? "streamer" : "nymph", size: 14 },
      thread: { material: "8/0", color: "brown" }, weight: { material: "lead", weight: "med" }, tail: { material: "hacklefib", color: "brown" },
      body: { material: "dubbing_syn", color: "olive" }, rib: { material: "copperw", color: "copper" }, thorax: { material: "peacock", color: "peacock" },
      hackle: { material: "rooster", color: "brown", style: "collar", hackLen: "med", hackSweep: 18 }, wing: { material: "elk", color: "tan", style: "tent" },
      head: { material: "thread", color: "brown" }, coat: { material: "uv" }, case: { material: "pheasant", color: "brown", style: "fold" }, legs: { material: "pheasant", color: "brown", style: "legs", hackLen: "med" },
      hackle2: { material: "rooster", color: "grizzly", style: "front", hackLen: "med" }, hotspot: { material: "thread", color: "orange", style: "collar" }, antennae: { material: "rubber", color: "brown" },
      eyes: { material: "stick", color: "yellow" }, shuck: { material: "zelon", color: "tan" }, gills: { material: "zelon", color: "white", style: "front" }, flash: { material: "krystal", color: "silver", style: "sides" },
    }[type];
    return { type, ...d };
  }
  function makeScratch() {
    const slots = FB.SLOT_ORDER.map(t => { const s = defaultSlot(t, "nymph"); if (FB.SLOT_DEFS[t].optional && !["tail", "body", "head"].includes(t)) s.enabled = false; return s; });
    return { id: "scratch", custom: true, slots };
  }
  /* Bilder am Bindestock: unveränderte Muster als fertiges Bild (site/fliegen, erzeugt mit build/fliegen_bilder.html), alles andere zeichnet
     fly-render.js live. Ohne WebGL 2 springt die alte Zeichnung (builder2d.js, builder3d.js) ein */
  const flyPic = f => "fliegen/" + f;
  const plain = l => JSON.stringify(l.map(s => { const o = { ...s }; if (o.enabled === true) delete o.enabled; if (o.style && o.style === defStyle(o)) delete o.style; if (o.hackLen === "med") delete o.hackLen; return o; }));
  const isStock = (id, slots) => { const f = id && FLY(id); return !!f && plain(f.slots) === plain(slots); };
  let pFly = null, noGL = false;
  function loadFly() {
    if (!pFly) pFly = loadThree(BV).then(() => loadScript("fly-model.js?v=" + BV)).then(() => loadScript("fly-render.js?v=" + BV)).then(() => { if (!FlyRender.supported()) { noGL = true; throw new Error("WebGL 2 fehlt"); } }).catch(e => { if (!noGL) pFly = null; throw e; });
    return pFly;
  }
  /* Erst rechnen, wenn das Bild in die Nähe des Bildschirms kommt */
  const near = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; near.unobserve(e.target); const f = e.target._near; e.target._near = null; if (f) f(); }), { rootMargin: "200px" }) : null;
  const whenNear = (el, f) => { if (!near) { f(); return; } el._near = f; near.observe(el); };
  /* Die alte Zeichnung kennt nur die ursprünglichen Bauteile und Materialien: auf das Ähnlichste umlegen */
  const OLD_MAT = {
    hook: { emerger: "scud" }, tail: { rabbit: "marabou", yarn: "marabou", craftfur: "marabou", fox: "marabou", zelon: "krystal", flashabou: "krystal" }, body: { thread: "floss", wire: "tinsel", quill: "floss", pearl: "tinsel", deerhair: "dubbing_nat", brush: "dubbing_syn", crystal: "chenille", rabbit: "chenille", mop: "chenille", yarn: "chenille", biot: "floss", vinyl: "floss", icedub: "dubbing_syn", sealfur: "dubbing_nat", cdc: "dubbing_nat", ostrich: "peacock" },
    rib: { pearl: "goldt", krystal: "goldt", thread: "floss" }, hackle: { partridge: "hen", mallard: "hen", fur: "hen", marabou: "hen" }, head: { wool: "deerhair", foam: "deerhair", resin: "thread" }, thorax: { sealfur: "dubbing_nat", cdc: "dubbing_nat", ostrich: "peacock" },
    wing: { marabou: "bucktail", rabbit: "bucktail", squirrel: "bucktail", fox: "bucktail", craftfur: "bucktail", biot: "hackletip", turkey: "hackletip", woodduck: "calftail", mallard: "calftail", partridge: "calftail", poly: "calftail", snowshoe: "calftail", zelon: "calftail", foam: "calftail", deer: "elk", flashabou: "krystal" },
  };
  const OLD_KNOWN = { tail: ["hacklefib", "marabou", "pheasant", "krystal", "hackletip"], thorax: ["peacock", "dubbing_nat", "dubbing_syn"] }, OLD_REST = { tail: "hacklefib", thorax: "dubbing_syn" };
  const OLD_WING = { split: "upright", fan: "upright", forward: "upright", stub: "tent", loop: "tent", bubble: "tent", delta: "tent", flat: "tent", wet: "tent" };
  const oldBuild = b => { const o = clone(b), get = t => o.slots.find(s => s.type === t && s.enabled !== false), l = get("legs"), h = get("hackle"), sh = get("shuck"), para = h && h.style === "parachute";
    if (sh && !get("tail")) o.slots = o.slots.filter(s => s.type !== "tail").concat({ ...sh, type: "tail", material: "zelon" });
    o.slots = o.slots.filter(s => OLD_MAT[s.type] || ["bead", "thread", "weight"].includes(s.type)).map(s => { const m = OLD_MAT[s.type] && OLD_MAT[s.type][s.material], known = OLD_KNOWN[s.type]; if (m) s.material = m; else if (known && !known.includes(s.material)) s.material = OLD_REST[s.type];
      if (s.type === "wing") s.style = para && s.style === "post" ? "parachute" : OLD_WING[s.style] || s.style; else if (s.type === "hackle") { if (s.style === "half") s.style = "palmered"; else if (s.style !== "palmered") s.style = "collar"; } else if (s.type === "tail") delete s.style; else if (s.type === "body" && (s.style === "cigar" || s.style === "slim")) s.style = "normal"; return s; });
    if (l && !h) o.slots = o.slots.filter(s => s.type !== "hackle").concat({ type: "hackle", material: l.material === "rubber" ? "synthetic" : "rooster", color: l.color, style: l.style || "legs", hackLen: l.hackLen || "med", hackSweep: 18 }); return o; };
  const oldArt = (el, build, o) => { if (o.only && (o.only.has("legs") || o.only.has("shuck"))) o = { ...o, only: new Set([...o.only, ...(o.only.has("legs") ? ["hackle"] : []), ...(o.only.has("shuck") ? ["tail"] : [])]) }; el.classList.add("old"); el.innerHTML = FBDraw.render(oldBuild(build), o); };
  /* Bild oder Zeichnung in ein Feld: el, Muster-ID, Teile, o = {big, only, N, uid, q, label}. Bis das neue Bild da ist, bleibt das alte stehen */
  function paintFly(el, id, slots, o) {
    const build = { id: id || "scratch", slots }, live = window.FlyRender && FlyRender.views.find(v => v.host === el), job = el._job = {};
    const alt = () => { if (el._job === job) oldArt(el, build, { uid: o.uid, q: o.q, only: o.only }); };
    el.classList.remove("old");
    if (!o.only && isStock(id, slots)) {
      if (live) live.destroy();
      el.innerHTML = `<img src="${flyPic(id + (o.big ? "" : "_s") + ".webp")}" alt="${E(o.label || "")}" width="${o.big ? 1120 : 448}" height="${o.big ? 600 : 240}" decoding="async">`; el.firstChild.onerror = alt; return;
    }
    if (noGL) { alt(); return; }
    if (live) { live.update(build, o.only); live.cv.setAttribute("aria-label", o.label || ""); return; }
    whenNear(el, () => loadFly().then(() => {
      if (!el.isConnected || el._job !== job) return;
      const v = FlyRender.view(el, { build, only: o.only, N: o.N, label: o.label, onready: () => [...el.children].forEach(x => { if (x !== v.cv) x.remove(); }), onfail: () => { noGL = true; oldArt(el, build, { uid: o.uid, q: o.q, only: o.only }); } });
    }).catch(alt));
  }
  /* ohne eigene Wahl: Bogen- und Jighaken dunkel, alle anderen bronzefarben (wie FBDraw und FlyModel) */
  const styleOf = s => s.style || (s.type === "hook" ? (s.material === "scud" || s.material === "jig" ? "blacknickel" : "bronze") : defStyle(s));
  const slotOf = (b, t) => b.slots.find(s => s.type === t);
  const isOn = s => s && s.enabled !== false;
  const flyType = () => { const f = st.flyId && FLY(st.flyId); if (f) return f.type; const h = slotOf(st.build, "hook"); const w = slotOf(st.build, "wing"); return h ? (h.material === "dry" || h.material === "emerger" ? "dry" : h.material === "streamer" || h.material === "jig" && isOn(w) && w.style === "streamer" ? "streamer" : "nymph") : "nymph"; };

  /* ---------- Hilfen ---------- */
  const beadMm = size => size >= 20 ? 1.5 : size === 18 ? 2.0 : size === 16 ? 2.3 : size === 14 ? 2.8 : size === 12 ? 3.3 : size === 10 ? 3.8 : size === 8 ? 4.0 : size === 6 ? 4.6 : 5.5;
  const beadAt = (hook, bead) => hook.size + (bead.dens === "low" ? 2 : bead.dens === "high" ? -2 : 0);
  const wireMm = size => size >= 18 ? T(".010″ (0,25 mm)", ".010″ (0.25 mm)") : size >= 12 ? T(".015″ (0,38 mm)", ".015″ (0.38 mm)") : size >= 8 ? T(".020″ (0,50 mm)", ".020″ (0.50 mm)") : T(".025″ (0,65 mm)", ".025″ (0.65 mm)");
  const partText = s => {
    const def = FB.SLOT_DEFS[s.type], m = MAT(s.type, s.material), c = s.color && COLOR(s.color), a = [];
    if (m) a.push(m.n); if (hasColor(s) && c) { const c2 = s.color2 && s.color2 !== s.color && hasColor2(s) && COLOR(s.color2); a.push(c.n + (c2 ? " + " + c2.n : "")); }
    if (def.size && s.size) a.push("#" + s.size);
    if (def.weight && s.weight) a.push(WEIGHTS[s.weight] || s.weight);
    if (s.style && hasStyle(s) && !(QUIET.has(s.type) && s.style === defStyle(s)) && !(s.type === "hook" && s.style === styleOf({ type: "hook", material: s.material }))) a.push(styleName(s));
    if (s.type === "body" && s.shell && SHELLED.has(s.style)) { const sc = COLOR(s.shell); if (sc) a.push(T("Rücken: ", "Shellback: ") + sc.n); }
    if (hasLen(s) && s.hackLen && s.hackLen !== "med") a.push(LENS[s.hackLen].toLowerCase());
    if (hasDens(s) && s.dens) a.push(densOf(s.type)[s.dens === "low" ? 1 : 2].toLowerCase());
    return a.join(" · ");
  };
  function warnings() {
    const b = st.build, w = [], get = t => slotOf(b, t), on = s => isOn(s);
    const ft = flyType(), bead = get("bead"), weight = get("weight"), hook = get("hook"), hackle = get("hackle"), thread = get("thread"), wing = get("wing"), light = hook && (hook.material === "dry" || hook.material === "emerger");
    if (ft === "dry" && on(weight)) w.push(T("Beschwerung an einer Trockenfliege: Sie schwimmt dann nicht mehr.", "Weight on a dry fly: it will no longer float."));
    if (ft === "dry" && on(bead)) w.push(T("Eine Perle zieht eine Trockenfliege unter Wasser.", "A bead pulls a dry fly under water."));
    if (on(bead) && hook && hook.size >= 18 && bead.material === "tungsten") w.push(T("Perle ist für Hakengröße #" + hook.size + " sehr groß; eher Perlen unter 2 mm verwenden.", "The bead is very large for hook size #" + hook.size + "; better use beads under 2 mm."));
    if ((on(hackle) && hackle.material === "cdc" || on(wing) && wing.material === "cdc") && thread && thread.material === "140d") w.push(T("140-Denier-Faden zerdrückt empfindliches CDC. Feineren Faden wählen.", "140-denier thread crushes delicate CDC. Choose a finer thread."));
    if (on(hackle) && hackle.style === "parachute" && !(on(wing) && /^(post|upright|split|fan)$/.test(wing.style || ""))) w.push(T("Eine Parachute-Hechel braucht einen Pfosten: beim Flügel den Stil „Pfosten“ wählen.", "A parachute hackle needs a post: choose the style “Post” for the wing."));
    if (light && (on(weight) && weight.material === "dumbbell" || (on(bead) && bead.material === "tungsten"))) w.push(T("Ein leichter Trockenhaken ist für Beschwerung zu schwach und kann sich aufbiegen.", "A light dry-fly hook is too weak for weight and can bend open."));
    if (hook && hook.material === "streamer" && hook.size >= 14) w.push(T("Streamerhaken in Größe #" + hook.size + " ist sehr klein; üblich sind #2 bis #10.", "A streamer hook in size #" + hook.size + " is very small; #2 to #10 are usual."));
    if (hook && hook.material === "dry" && hook.size <= 8 && !on(wing) && !on(hackle)) w.push(T("Große Trockenfliegen schwimmen besser mit Flügel oder Hechel aus Haar.", "Large dry flies float better with a wing or hackle made of hair."));
    if (on(wing) && wing.style === "streamer" && ft !== "streamer") w.push(T("Der lange Streamer-Flügel passt eher zu Streamern.", "The long streamer wing suits streamers better."));
    if (ft === "streamer" && thread && thread.material === "8/0") w.push(T("8/0-Faden reißt bei Rehhaar und Streamern leicht. 6/0 oder 140 Denier ist stabiler.", "8/0 thread breaks easily with deer hair and streamers. 6/0 or 140 denier is stronger."));
    return w;
  }
  const atlasFor = id => window.atlasRowFor ? atlasRowFor(id) : null;

  /* ---------- Katalog ---------- */
  function catalogHtml() {
    const q = st.q.trim().toLowerCase();
    const list = FB.FLIES.filter(f => (st.filter === "all" || (st.filter === "cdc" ? f.slots.some(s => s.material === "cdc" && s.enabled !== false) : st.filter === "jig" ? f.slots.some(s => s.type === "hook" && s.material === "jig") : f.type === st.filter)) && (!q || (f.name + " " + f.tag).toLowerCase().includes(q)));
    const chips = [["all", T("Alle", "All")], ["dry", T("Trockenfliegen", "Dry flies")], ["nymph", T("Nymphen", "Nymphs")], ["streamer", T("Streamer", "Streamers")], ["cdc", T("Mit CDC", "With CDC")], ["jig", T("Jig-Haken", "Jig hook")]].map(([k, n]) => `<button type="button" class="chip-btn ${st.filter === k ? "on" : ""}" data-bf="${k}">${n}</button>`).join("");
    const cards = list.slice(0, st.lim).map(f => { const c = TYPE_COL[f.type]; return `<button type="button" class="bcard" data-fly="${f.id}"><span class="bthumb" data-thumb="${f.id}"></span><span class="bname">${E(f.name)}</span><span class="bmeta"><span class="btag" style="background:${c[0]};color:${c[1]}">${FB.TYPES[f.type]}</span><span class="bdiff">${FB.DIFF[f.diff]}</span></span><span class="bsub">${E(f.tag)}</span></button>`; }).join("");
    return `<div class="filterbar"><div class="fb-row"><label class="sr" for="bQ">${T("Muster suchen", "Search patterns")}</label><input type="search" id="bQ" placeholder="${T("Muster suchen, zum Beispiel Adams oder Bugger …", "Search patterns, for example Adams or Bugger …")}" value="${E(st.q)}"></div><div class="fb-row pillrow">${chips}</div></div>
      <p class="hint">${T(`${list.length} Muster. Tippe eins an, um es anzupassen, oder starte mit einer leeren Fliege.`, `${list.length} ${list.length === 1 ? "pattern" : "patterns"}. Tap one to customize it, or start with a blank fly.`)}</p>
      <div class="bgrid"><button type="button" class="bcard bnew" data-new="1"><span class="bplus">+</span><span class="bname">${T("Eigene Fliege bauen", "Build your own fly")}</span><span class="bsub">${T("Starte bei null und setze Haken, Körper, Hechel und Flügel selbst zusammen.", "Start from scratch and put together hook, body, hackle and wing yourself.")}</span></button>${cards}</div>${list.length > st.lim ? `<button type="button" class="btn more-btn" data-bmore="1">${T(`Weitere ${Math.min(24, list.length - st.lim)} Muster anzeigen (${list.length - st.lim} übrig)`, `Show ${Math.min(24, list.length - st.lim)} more patterns (${list.length - st.lim} left)`)}</button>` : ""}`;
  }
  let thumbObs = null;
  function paintThumbs() {
    const els = host.querySelectorAll("[data-thumb]:not([data-done])"); if (!els.length) return;
    const draw = el => { const f = FLY(el.dataset.thumb); if (!f) return; el.dataset.done = "1"; paintFly(el, f.id, f.slots, { uid: "t" + f.id, q: 0.35 }); };
    if (!("IntersectionObserver" in window)) { els.forEach(draw); return; }
    if (thumbObs) thumbObs.disconnect();
    thumbObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { draw(e.target); thumbObs.unobserve(e.target); } }), { rootMargin: "300px" });
    els.forEach(el => thumbObs.observe(el));
  }

  /* ---------- Baukasten ---------- */
  function editorRow(t) {
    const def = FB.SLOT_DEFS[t], s = slotOf(st.build, t), open = st.open.has(t);
    if (!s) return `<div class="bslot off"><div class="bsum"><span class="bsw" style="background:#E3E8E2"></span><span class="bsl"><b>${def.n}</b><small>${T("Nicht dabei", "Not included")}</small></span><button type="button" class="btn sm2" data-add="${t}">${T("Hinzufügen", "Add")}</button></div></div>`;
    const on = isOn(s), c = hasColor(s) && s.color ? COLOR(s.color) : null;
    const sw = c ? `<span class="bsw" style="background:${c.barred ? "repeating-linear-gradient(45deg,#d8d8d8 0 3px,#3a3a3a 3px 6px)" : c.hex}"></span>` : `<span class="bsw" style="background:#9aa1a8"></span>`;
    const toggle = def.optional ? `<label class="bsw-on" title="${on ? T("Ausschalten", "Turn off") : T("Einschalten", "Turn on")}"><input type="checkbox" data-on="${t}" ${on ? "checked" : ""}><span>${on ? T("An", "On") : T("Aus", "Off")}</span></label>` : "";
    let body = "";
    if (on) {
      const mats = FB.MATERIALS[t] || [];
      body += `<label class="fld"><span>Material</span><select data-f="material" data-t="${t}">${mats.map(m => `<option value="${m.id}" ${m.id === s.material ? "selected" : ""}>${E(m.n)}</option>`).join("")}</select></label>`;
      if (hasColor(s)) body += `<div class="fld"><span>${T("Farbe", "Color")}</span><div class="bsws">${colorSet(t).map(id => { const cc = COLOR(id); return `<button type="button" class="bsq ${s.color === id ? "on" : ""}" data-color="${id}" data-t="${t}" title="${E(cc.n)}" aria-label="${E(cc.n)}" style="background:${cc.barred ? "repeating-linear-gradient(45deg,#d8d8d8 0 3px,#3a3a3a 3px 6px)" : cc.hex}"></button>`; }).join("")}</div></div>`;
      if (hasColor2(s)) body += `<div class="fld"><span>${T("Zweite Farbe", "Second color")}</span><div class="bsws"><button type="button" class="bsq none ${s.color2 ? "" : "on"}" data-color2="" data-t="${t}" title="${T("Keine", "None")}" aria-label="${T("Keine zweite Farbe", "No second color")}"></button>${colorSet(t).map(id => { const cc = COLOR(id); return `<button type="button" class="bsq ${s.color2 === id ? "on" : ""}" data-color2="${id}" data-t="${t}" title="${E(cc.n)}" aria-label="${E(cc.n)}" style="background:${cc.barred ? "repeating-linear-gradient(45deg,#d8d8d8 0 3px,#3a3a3a 3px 6px)" : cc.hex}"></button>`; }).join("")}</div></div>`;
      if (def.size) body += `<label class="fld"><span>${T("Hakengröße", "Hook size")}</span><select data-f="size" data-t="${t}">${FB.SIZES.map(z => `<option value="${z}" ${z === s.size ? "selected" : ""}>#${z}</option>`).join("")}</select></label>`;
      if (def.weight && s.material !== "dumbbell") body += `<label class="fld"><span>${T("Menge", "Amount")}</span><select data-f="weight" data-t="${t}">${Object.entries(WEIGHTS).map(([k, n]) => `<option value="${k}" ${k === s.weight ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
      if (hasStyle(s)) body += `<label class="fld"><span>${T("Stil", "Style")}</span><select data-f="style" data-t="${t}">${styleList(s).map(([k, n]) => `<option value="${k}" ${k === styleOf(s) ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
      if (t === "body" && SHELLED.has(s.style)) body += `<div class="fld"><span>${T("Rückenfarbe", "Shellback color")}</span><div class="bsws">${colorSet("body").map(id => { const cc = COLOR(id); return `<button type="button" class="bsq ${s.shell === id ? "on" : ""}" data-shell="${id}" title="${E(cc.n)}" aria-label="${E(cc.n)}" style="background:${cc.hex}"></button>`; }).join("")}</div></div>`;
      if (hasLen(s)) body += `<label class="fld"><span>${t === "hackle" || t === "hackle2" ? T("Faserlänge", "Fiber length") : T("Länge", "Length")}</span><select data-f="hackLen" data-t="${t}">${Object.entries(LENS).map(([k, n]) => `<option value="${k}" ${k === (s.hackLen || "med") ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
      if (hasDens(s)) { const d = densOf(t); body += `<label class="fld"><span>${d[0]}</span><select data-f="dens" data-t="${t}">${[["low", d[1]], ["", T("Normal", "Normal")], ["high", d[2]]].filter(([k]) => !(k === "low" && t === "tail" && styleOf(s) === "split" && /^(microfib|moose|pheasant)$/.test(s.material))).map(([k, n]) => `<option value="${k}" ${k === (s.dens || "") ? "selected" : ""}>${n}</option>`).join("")}</select></label>`; }
      if (hasSweep(s)) body += `<label class="fld"><span>${T("Neigung nach hinten", "Sweep back")}: <b data-sw>${s.hackSweep != null ? s.hackSweep : 18}°</b></span><input type="range" min="0" max="60" step="3" value="${s.hackSweep != null ? s.hackSweep : 18}" data-f="hackSweep" data-t="${t}"></label>`;
    } else body = `<p class="hint">${T("Dieses Bauteil ist ausgeschaltet.", "This component is turned off.")}</p>`;
    return `<details class="bslot ${on ? "" : "off"}" data-slot="${t}" ${open ? "open" : ""}><summary class="bsum">${sw}<span class="bsl"><b>${def.n}</b><small>${on ? E(partText(s)) : T("Aus", "Off")}</small></span>${toggle}</summary><div class="bbody">${body}</div></details>`;
  }
  function stepsHtml() {
    const f = st.flyId && FLY(st.flyId); let steps, parts;
    if (f) { steps = f.steps; parts = f.stepParts; }
    else { const has = t => { const s = slotOf(st.build, t); return isOn(s); }; const g = []; let g1 = ["hook", "thread"]; if (has("bead")) g1.unshift("bead"); if (has("weight")) g1.push("weight"); g.push(g1); const ey = slotOf(st.build, "eyes"), early = has("eyes") && /^(chain|mono)$/.test(ey.material); if (early) g1.push("eyes"); const g2 = ["tail", "shuck"].filter(has); if (g2.length) g.push(g2); if (has("hackle2") && slotOf(st.build, "hackle2").style === "rear") g.push(["hackle2"]); const g3 = ["body", "rib", "coat", "gills"].filter(has), hs = (slotOf(st.build, "hackle") || {}).style; if (g3.length) g.push(g3); const done = g.flat(), g4 = ["thorax", "case", "legs", ...(hs === "parachute" ? ["wing", "hackle"] : ["hackle"]), "hackle2", ...(hs === "parachute" ? [] : ["wing"]), "flash", "hotspot", "antennae", "head", "eyes"].filter(t => has(t) && !done.includes(t)); if (g4.length) g.push(g4); parts = g; steps = g.map(grp => grp.map(t => STEP_TXT[t]).join(", ")); steps = steps.map(x => x.charAt(0).toUpperCase() + x.slice(1) + "."); }
    // zusätzlich eingeschaltete Bauteile, die in den Schritten nicht vorkommen: die Perle zuerst, alles andere vor dem Kopf
    const covered = new Set(parts.flat()), extra = st.build.slots.filter(s => isOn(s) && !covered.has(s.type)).map(s => s.type), add = (l, at) => { if (!l.length) return; parts = [...parts.slice(0, at), l, ...parts.slice(at)]; steps = [...steps.slice(0, at), l.map(t => STEP_TXT[t]).join(", ").replace(/^./, c => c.toUpperCase()) + ".", ...steps.slice(at)]; };
    const hd = parts.findIndex(p => p.includes("head")); add(extra.filter(t => t !== "bead"), hd < 0 ? parts.length : Math.max(1, hd)); add(extra.filter(t => t === "bead"), 0);
    const i = Math.min(st.step, steps.length - 1);
    return { steps, parts, i };
  }
  const STEP_TXT = { bead: T("Perle aufziehen", "slide on the bead"), hook: T("Haken einspannen", "clamp the hook in the vise"), thread: T("Faden anlegen", "start the thread"), weight: T("Beschwerungsdraht wickeln", "wrap the weighting wire"), tail: T("Schwanz einbinden", "tie in the tail"), body: T("Körper wickeln", "wrap the body"), rib: T("Rippung gegenwickeln", "counter-wrap the rib"), thorax: T("Brustkorb wickeln", "wrap the thorax"), coat: T("Körper dünn mit Harz überziehen", "coat the body thinly with resin"), case: T("Flügelscheide einbinden und nach vorn über den Brustkorb legen", "tie in the wing case and fold it forward over the thorax"), legs: T("Beine einbinden", "tie in the legs"), hackle2: T("zweite Hechel wickeln", "wrap the second hackle"), hotspot: T("Hotspot setzen", "add the hot spot"), eyes: T("Augen befestigen", "attach the eyes"), shuck: T("Schlupfhülle einbinden", "tie in the trailing shuck"), gills: T("Kiemen einbinden", "tie in the gills"), flash: T("Flash-Fäden einbinden", "tie in the flash strands"), antennae: T("Fühler einbinden", "tie in the antennae"), hackle: T("Hechel wickeln", "wrap the hackle"), wing: T("Flügel aufsetzen", "mount the wing"), head: T("Kopf formen und abbinden", "form the head and tie off") };

  function stepViewHtml() {
    const { steps, parts, i } = stepsHtml();
    const set = new Set(); for (let k = 0; k <= i; k++) (parts[k] || []).forEach(t => set.add(t));
    const last = i === steps.length - 1;
    const newOnes = (parts[i] || []).map(t => { const s = slotOf(st.build, t); return s && isOn(s) ? `<li><b>${FB.SLOT_DEFS[t].n}:</b> ${E(partText(s))}</li>` : ""; }).join("");
    return `<div class="bstepview"><div class="bstage sm" id="bStepStage"></div><div class="bstepbody"><p class="bsno">${T(`Schritt ${i + 1} von ${steps.length}`, `Step ${i + 1} of ${steps.length}`)}</p><p class="bstxt">${E(steps[i])}</p><ul class="bsmat">${newOnes}</ul>
      <div class="btnrow"><button type="button" class="btn sm2" data-step="-1" ${i === 0 ? "disabled" : ""}>${T("Zurück", "Back")}</button><button type="button" class="btn sm2 pri2" data-step="1" ${last ? "disabled" : ""}>${T("Weiter", "Next")}</button></div></div></div>
      <ol class="bstepslist">${steps.map((t, k) => `<li><button type="button" class="${k === i ? "on" : ""}" data-gostep="${k}">${E(t)}</button></li>`).join("")}</ol>`;
  }

  function paintStep() {
    const el = $("#bStepStage"); if (!el) return;
    const { steps, parts, i } = stepsHtml(), set = new Set(); for (let k = 0; k <= i; k++) (parts[k] || []).forEach(t => set.add(t));
    paintFly(el, st.flyId, st.build.slots.map(s => ({ ...s })), { only: i === steps.length - 1 ? null : set, big: true, N: 72, uid: "st", q: 0.7, label: steps[i] });
  }
  function atlasBlock() {
    const f = st.flyId && FLY(st.flyId), p = f && atlasFor(f.id); if (!p) return "";
    const pills = (p[5] || []).map(id => GROUP_BY_ID[id] ? `<button type="button" class="pill" data-open-grp="${id}">${E(GROUP_BY_ID[id].de)}</button>` : "").join("");
    return `<div class="bat"><h4>${T("Was dieses Muster imitiert", "What this pattern imitates")}</h4><p>${E(p[2])}</p><p class="hint">${T("Haken", "Hook")} ${E(p[3])} · ${E(p[4])}</p><div class="pillrow">${pills}${p[6] ? `<button type="button" class="pill" data-rec="${p[6]}">${T("Binderezept", "Tying recipe")}</button>` : ""}<button type="button" class="pill" data-atfind="${E(p[0])}">${T("Im Muster-Atlas", "In the pattern atlas")}</button></div></div>`;
  }

  function buildHtml() {
    const f = st.flyId && FLY(st.flyId), type = flyType(), c = TYPE_COL[type];
    const hook = slotOf(st.build, "hook");
    const rows = FB.SLOT_ORDER.map(editorRow).join("");
    return `<div class="bhead"><button type="button" class="btn sm2" data-view="catalog">${T("Alle Muster", "All patterns")}</button><div class="bnamewrap"><label class="sr" for="bName">Name</label><input id="bName" class="bnameinp" type="text" maxlength="40" value="${E(st.name)}"></div><span class="btag" style="background:${c[0]};color:${c[1]}">${FB.TYPES[type]}</span>${f ? `<span class="bdiff">${FB.DIFF[f.diff]}</span>` : ""}</div>
      ${f ? `<p class="hint">${E(f.tag)}</p>` : `<p class="hint">${T("Eigene Fliege: Schalte Bauteile ein und aus und stelle Material und Farbe ein.", "Your own fly: turn components on and off and set material and color.")}</p>`}
      <div class="bgridmain">
        <div class="bleft"><div class="bprev">
          <div class="bprevbar"><div class="seg"><button type="button" class="${st.mode === "2d" ? "on" : ""}" data-mode="2d">2D</button><button type="button" class="${st.mode === "3d" ? "on" : ""}" data-mode="3d">${T("3D drehbar", "3D, rotatable")}</button></div><span class="bsize">${hook ? `${(MAT("hook", hook.material) || {}).n || ""} · #${hook.size}` : ""}</span></div>
          <div class="bstage" id="bStage"></div>
          <p class="hint" id="bHint"></p>
          <div id="bWarn"></div>
        </div>
        ${atlasBlock()}
        <div class="bactions"><button type="button" class="btn pri" data-act="save">${T("Build speichern", "Save build")}</button><button type="button" class="btn" data-act="shop">${T("Einkaufsliste", "Shopping list")}</button><button type="button" class="btn" data-act="yaml">${T("YAML speichern", "Save YAML")}</button><label class="btn bfile">${T("YAML laden", "Load YAML")}<input type="file" accept=".yaml,.yml,.txt" data-act="load" hidden></label><button type="button" class="btn" data-act="reset">${f ? T("Zurücksetzen", "Reset") : T("Neu beginnen", "Start over")}</button></div>
        <p class="hint bnote" id="bNote" role="status"></p>
        <div id="bShop"></div>
        </div>
        <div class="bright"><h3 class="bh3">${T("Komponenten", "Components")}</h3><div id="bEdit">${rows}</div>
          <h3 class="bh3">${T("Bindeanleitung", "Tying steps")}</h3><div id="bSteps"></div></div>
      </div>`;
  }

  function shopText() {
    const b = st.build, L = [T(`Einkaufsliste: ${st.name}`, `Shopping list: ${st.name}`), `${FB.TYPES[flyType()]}`, ""];
    const h = slotOf(b, "hook"); if (h) L.push(T(`Haken: ${(MAT("hook", h.material) || {}).n}, Größe #${h.size}`, `Hook: ${(MAT("hook", h.material) || {}).n}, size #${h.size}`));
    FB.SLOT_ORDER.forEach(t => { const s = slotOf(b, t); if (!s || !isOn(s) || t === "hook") return; let line = `${FB.SLOT_DEFS[t].n}: ${partText(s)}`; if (t === "bead" && h) line += T(` (Ø ca. ${decSep(beadMm(beadAt(h, s)))} mm)`, ` (Ø approx. ${beadMm(beadAt(h, s))} mm)`); if (t === "weight" && h && s.material !== "dumbbell") line += T(` (Draht ${wireMm(h.size)})`, ` (wire ${wireMm(h.size)})`); L.push(line); });
    return L.join("\n");
  }
  function toYaml() {
    const b = st.build, L = [T("# Fly Lexikon · Fliegen-Baukasten", "# Fly Lexikon · Fly builder"), `name: ${JSON.stringify(st.name)}`, `type: ${flyType()}`, `base: ${st.flyId || T("eigene", "custom")}`, "version: 3", "slots:"];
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
    return { name, base, slots: ver >= 3 ? ok : upgrade(base, ok, ver) };
  }

  /* ---------- Zeichnen ---------- */
  let stageV = null; /* laufende Ansicht im Hauptbild: {el, mode, v} */
  function dropStage(keep) { if (window.FB3D && FB3D.active()) FB3D.destroy(); if (stageV && stageV.v) stageV.v.destroy(keep); stageV = null; }
  function paintPreview() {
    const stage = $("#bStage"); if (!stage) return;
    const hint = $("#bHint"), spin = st.mode === "3d", label = st.name + ", " + (spin ? T("drehbare 3D-Ansicht", "rotatable 3D view") : T("Seitenansicht", "side view"));
    if (hint) hint.textContent = spin ? T("Ziehen zum Drehen, Mausrad oder zwei Finger zum Zoomen.", "Drag to rotate, mouse wheel or two fingers to zoom.") : T("Seitenansicht, Hakenöhr links.", "Side view, hook eye on the left.");
    if (!spin && isStock(st.flyId, st.build.slots)) { dropStage(); paintFly(stage, st.flyId, st.build.slots, { big: true, uid: "pv", q: 1, label }); return; }
    if (noGL) { oldStage(); return; }
    if (stageV && stageV.el === stage && stageV.mode === st.mode) { if (stageV.v) stageV.v.update(st.build); return; }
    dropStage(true); const me = stageV = { el: stage, mode: st.mode, v: null }; stage.classList.remove("old");
    if (!stage.firstElementChild) stage.innerHTML = '<p class="hint bload">' + T("Ansicht wird geladen …", "Loading view …") + "</p>";
    loadFly().then(() => {
      if (stageV !== me || !stage.isConnected) return;
      me.v = FlyRender.view(stage, { build: st.build, spin, label, onready: () => { [...stage.children].forEach(x => { if (x !== me.v.cv) x.remove(); }); }, onfail: () => { noGL = true; if (stageV === me) stageV = null; if ($("#bStage") === stage) oldStage(); } }); sync3D();
    }).catch(() => { if (stageV === me) { stageV = null; oldStage(); } });
  }
  /* Ersatz ohne WebGL 2: die bisherige Zeichnung und das bisherige 3D-Modell */
  function oldStage() {
    const stage = $("#bStage"); if (!stage) return;
    if (st.mode === "2d") { if (window.FB3D && FB3D.active()) FB3D.destroy(); oldArt(stage, st.build, { uid: "pv", q: 1 }); return; }
    if (window.FB3D && FB3D.active()) { FB3D.update(oldBuild(st.build)); return; }
    stage.classList.add("old"); stage.innerHTML = '<p class="hint bload">' + T("3D wird geladen …", "Loading 3D …") + '</p>';
    load3D().then(() => { if (st.mode !== "3d" || !$("#bStage")) return; $("#bStage").innerHTML = ""; FB3D.mount($("#bStage"), oldBuild(st.build)); sync3D(); }).catch(() => { const s = $("#bStage"); if (s) s.innerHTML = '<p class="hint bload">' + T("Die 3D-Ansicht konnte nicht geladen werden. Du bist vermutlich offline und hast die Seite noch nicht gespeichert.", "The 3D view could not be loaded. You are probably offline and have not saved the page yet.") + '</p>'; });
  }
  function paintSide() {
    const w = warnings(), el = $("#bWarn");
    if (el) el.innerHTML = w.length ? `<ul class="bwarn">${w.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : `<p class="bok">${T("Keine Unverträglichkeiten gefunden.", "No conflicts found.")}</p>`;
    const sp = $("#bSteps"); if (sp) { const old = $("#bStepStage"); sp.innerHTML = stepViewHtml(); if (old) $("#bStepStage").replaceWith(old); paintStep(); }
    const shop = $("#bShop"); if (shop) shop.innerHTML = st.shop ? `<div class="bshop"><h4>${T("Einkaufsliste", "Shopping list")}</h4><pre>${E(shopText())}</pre><div class="btnrow"><button type="button" class="btn sm2" data-act="copyshop">${T("Kopieren", "Copy")}</button><button type="button" class="btn sm2" data-act="dlshop">${T("Als Datei", "As a file")}</button></div></div>` : "";
  }
  function refresh() { paintPreview(); paintSide(); }
  function note(t) { st.toast = t; const n = $("#bNote"); if (n) n.textContent = t; setTimeout(() => { if (st.toast === t) { st.toast = ""; const n2 = $("#bNote"); if (n2) n2.textContent = ""; } }, 3500); }

  function minehtml() {
    if (!saved.length) return `<div class="empty"><p><b>${T("Noch keine Builds gespeichert.", "No builds saved yet.")}</b></p><p class="hint">${T("Öffne ein Muster, passe es an und tippe auf „Build speichern“. Deine Builds bleiben auf diesem Gerät.", "Open a pattern, customize it and tap “Save build”. Your builds stay on this device.")}</p><button type="button" class="btn pri" data-view="catalog">${T("Muster ansehen", "Browse patterns")}</button></div>`;
    return `<p class="hint">${saved.length === 1 ? T("1 gespeicherter Build", "1 saved build") : saved.length + T(" gespeicherte Builds", " saved builds")}${T(", nur auf diesem Gerät.", ", only on this device.")}</p><div class="bgrid">${saved.map(s => { const c = TYPE_COL[s.type] || TYPE_COL.nymph; return `<div class="bcard bsaved"><span class="bthumb" data-sthumb="${s.sid}"></span><span class="bname">${E(s.name)}</span><span class="bmeta"><span class="btag" style="background:${c[0]};color:${c[1]}">${FB.TYPES[s.type] || ""}</span><span class="bdiff">${new Date(s.t).toLocaleDateString(T("de-DE", "en-US"))}</span></span><span class="btnrow"><button type="button" class="btn sm2" data-oset="${s.sid}">${T("Öffnen", "Open")}</button><button type="button" class="btn sm2 danger" data-del="${s.sid}">${T("Löschen", "Delete")}</button></span></div>`; }).join("")}</div>`;
  }

  function draw() {
    const seg = `<div class="seg lg" role="tablist" aria-label="${T("Baukasten", "Fly builder")}"><button type="button" class="${st.view === "catalog" ? "on" : ""}" data-view="catalog">${T("Muster", "Patterns")}</button><button type="button" class="${st.view === "build" ? "on" : ""}" data-view="build">${T("Baukasten", "Builder")}</button><button type="button" class="${st.view === "mine" ? "on" : ""}" data-view="mine">${T("Deine Builds", "Your builds")}${saved.length ? " (" + saved.length + ")" : ""}</button></div>`;
    const head = `<div class="page-head"><h2>${T("Fliegen bauen", "Build flies")}</h2><p>${T("Setze eine Fliege Bauteil für Bauteil zusammen: Haken, Körper, Flügelscheide, Beine, Hechel, Flügel. Du siehst sie sofort von der Seite oder in 3D, bekommst die Bindeanleitung und eine Einkaufsliste. Alles läuft auf deinem Gerät, auch offline.", "Put a fly together component by component: hook, body, wing case, legs, hackle, wing. You see it right away from the side or in 3D, and get the tying steps and a shopping list. Everything runs on your device, even offline.")}</p></div>`;
    let main;
    if (st.view === "catalog") main = catalogHtml();
    else if (st.view === "mine") main = minehtml();
    else { if (!st.build) { st.build = makeScratch(); st.flyId = null; st.name = T("Meine Fliege", "My fly"); } main = buildHtml(); }
    dropStage();
    host.innerHTML = head + seg + `<div id="bMain">${main}</div>`;
    if (st.view === "catalog") paintThumbs();
    else if (st.view === "build") { paintPreview(); paintSide(); }
    else host.querySelectorAll("[data-sthumb]").forEach(el => { const s = saved.find(x => x.sid === el.dataset.sthumb); if (s) paintFly(el, s.flyId, s.slots, { uid: "s" + s.sid, q: 0.35, N: 40 }); });
  }

  function openFly(id) {
    const f = FLY(id); if (!f) return false;
    st.flyId = f.id; st.build = { id: f.id, custom: false, slots: f.slots.map(s => ({ ...s })) }; st.name = f.name; st.step = 0; st.shop = false; st.view = "build";
    st.open = new Set(["body"]); draw(); return true;
  }
  function openScratch() {
    const sc = store.get("flyento.scratch", null);
    st.flyId = null; if (sc && sc.build && sc.build.slots) { st.build = clone(sc.build); if (!(sc.v >= 3)) st.build.slots = upgrade(null, st.build.slots, sc.v); st.build.custom = true; st.name = sc.name || T("Meine Fliege", "My fly"); } else { st.build = makeScratch(); st.name = T("Meine Fliege", "My fly"); }
    st.step = 0; st.shop = false; st.view = "build"; draw();
  }

  /* ---------- Änderungen ---------- */
  function setField(t, f, v) {
    const s = slotOf(st.build, t); if (!s) return;
    s[f] = (f === "size" || f === "hackSweep") ? parseInt(v, 10) : v;
    if (f === "dens" && !v) delete s.dens;
    /* Stil, den es beim neuen Material nicht gibt: den ersten passenden nehmen */
    if (f === "material" && s.style && t !== "hook" && hasStyle(s) && !styleList(s).some(([k]) => k === s.style)) s.style = styleList(s)[0][0];
    if (f === "material" && s.type === "tail" && s.style === undefined) delete s.style;
    if (t === "hackle" && f === "style" && v === "parachute") addPost();
    persistScratch();
  }
  /* Parachute wird um einen Pfosten gewickelt: fehlt einer, gleich mitliefern */
  function addPost() {
    let w = slotOf(st.build, "wing"); const say = t => { rerenderSlot("wing"); note(t); };
    if (!isOn(w)) { if (!w) { w = { type: "wing" }; st.build.slots.push(w); st.build.slots.sort((x, y) => FB.SLOT_ORDER.indexOf(x.type) - FB.SLOT_ORDER.indexOf(y.type)); } delete w.enabled; delete w.color2; delete w.hackLen; delete w.dens; Object.assign(w, { material: "calftail", color: "white", style: "post" }); say(T("Pfosten aus weißem Kälberhaar beim Flügel ergänzt: Die Hechel wird darum gewickelt.", "Added a white calf-tail post at the wing: the hackle is wrapped around it.")); }
    else if (/^(upright|split|fan|spent|wound|loop|bubble|forward|stub)$/.test(w.style || "")) { w.style = "post"; say(T("Flügel auf „Pfosten“ gestellt: Die Hechel wird darum gewickelt.", "Wing set to “Post”: the hackle is wrapped around it.")); }
  }
  function rerenderSlot(t) { const old = host.querySelector(`[data-slot="${t}"]`) || host.querySelector(`#bEdit > .bslot:nth-child(${FB.SLOT_ORDER.indexOf(t) + 1})`); const tmp = document.createElement("div"); tmp.innerHTML = editorRow(t); if (old && tmp.firstElementChild) old.replaceWith(tmp.firstElementChild); }
  function download(name, text, mime) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: mime || "text/plain" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  const fileBase = () => (st.name || T("fliege", "fly")).replace(/[^a-z0-9äöüß]+/gi, "_").replace(/^_|_$/g, "") || T("fliege", "fly");

  host.addEventListener("click", e => {
    const t = e.target;
    let b;
    if ((b = t.closest("[data-view]"))) { st.view = b.dataset.view; draw(); host.scrollIntoView({ block: "start" }); return; }
    if (t.closest("[data-bmore]")) { st.lim += 24; draw(); return; }
    if ((b = t.closest("[data-bf]"))) { st.filter = b.dataset.bf; st.lim = 24; draw(); return; }
    if ((b = t.closest("[data-fly]"))) { openFly(b.dataset.fly); host.scrollIntoView({ block: "start" }); return; }
    if (t.closest("[data-new]")) { openScratch(); host.scrollIntoView({ block: "start" }); return; }
    if ((b = t.closest("[data-oset]"))) { const s = saved.find(x => x.sid === b.dataset.oset); if (!s) return; st.flyId = s.flyId && FLY(s.flyId) ? s.flyId : null; st.build = { id: s.flyId || "scratch", custom: !!s.custom, slots: s.slots.map(x => ({ ...x })) }; st.name = s.name; st.step = 0; st.shop = false; st.view = "build"; draw(); return; }
    if ((b = t.closest("[data-del]"))) { saved = saved.filter(x => x.sid !== b.dataset.del); const ok = persistSaved(); draw(); if (!ok) note(NOSAVE()); return; }
    if ((b = t.closest("[data-mode]"))) { st.mode = b.dataset.mode; host.querySelectorAll("[data-mode]").forEach(x => x.classList.toggle("on", x === b)); paintPreview(); return; }
    if ((b = t.closest("[data-shell]"))) { const s = slotOf(st.build, "body"); if (!s) return; s.shell = b.dataset.shell; persistScratch(); rerenderSlot("body"); refresh(); return; }
    if ((b = t.closest("[data-color]"))) { const s = slotOf(st.build, b.dataset.t); if (!s) return; s.color = b.dataset.color; persistScratch(); rerenderSlot(b.dataset.t); refresh(); return; }
    if ((b = t.closest("[data-color2]"))) { const s = slotOf(st.build, b.dataset.t); if (!s) return; if (b.dataset.color2) s.color2 = b.dataset.color2; else delete s.color2; persistScratch(); rerenderSlot(b.dataset.t); refresh(); return; }
    if ((b = t.closest("[data-add]"))) { const ty = b.dataset.add; const s = defaultSlot(ty, flyType()); s.enabled = true; st.build.slots.push(s); st.build.slots.sort((x, y) => FB.SLOT_ORDER.indexOf(x.type) - FB.SLOT_ORDER.indexOf(y.type)); st.open.add(ty); persistScratch(); rerenderSlot(ty); refresh(); return; }
    if ((b = t.closest("[data-step]"))) { st.step = Math.max(0, st.step + parseInt(b.dataset.step, 10)); paintSide(); return; }
    if ((b = t.closest("[data-gostep]"))) { st.step = parseInt(b.dataset.gostep, 10); paintSide(); return; }
    if ((b = t.closest("[data-open-grp]"))) { if (typeof openGroup === "function") openGroup(b.dataset.openGrp); return; }
    if ((b = t.closest("[data-act]"))) {
      const a = b.dataset.act;
      if (a === "save") { const sid = "b" + Date.now(); const fly = st.flyId && FLY(st.flyId); saved = [{ sid, v: 3, flyId: st.flyId, name: st.name || T("Meine Fliege", "My fly"), type: flyType(), custom: !fly, slots: st.build.slots.map(s => ({ ...s })), t: Date.now() }, ...saved.filter(x => !(x.flyId && x.flyId === st.flyId && x.name === st.name))].slice(0, 40); note(persistSaved() ? T("Gespeichert unter „Deine Builds“.", "Saved under “Your builds”.") : NOSAVE()); const seg = host.querySelector('[data-view="mine"]'); if (seg) seg.textContent = T("Deine Builds", "Your builds") + " (" + saved.length + ")"; }
      else if (a === "shop") { st.shop = !st.shop; paintSide(); }
      else if (a === "yaml") { download(fileBase() + ".yaml", toYaml(), "application/x-yaml"); note(T("YAML-Datei gespeichert.", "YAML file saved.")); }
      else if (a === "reset") { if (st.flyId) openFly(st.flyId); else { st.build = makeScratch(); st.name = T("Meine Fliege", "My fly"); persistScratch(); draw(); } }
      else if (a === "copyshop") { if (navigator.clipboard) navigator.clipboard.writeText(shopText()).then(() => note(T("Einkaufsliste kopiert.", "Shopping list copied.")), () => note(T("Kopieren nicht möglich.", "Copying is not possible."))); }
      else if (a === "dlshop") { download(fileBase() + T("_einkaufsliste.txt", "_shopping_list.txt"), shopText(), "text/plain"); }
    }
  });
  host.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "bQ") { st.q = t.value; st.lim = 24; const pos = t.selectionStart; draw(); const q = $("#bQ"); if (q) { q.focus(); q.setSelectionRange(pos, pos); } return; }
    if (t.id === "bName") { st.name = t.value; persistScratch(); return; }
    if (t.matches('input[type="range"][data-f]')) { setField(t.dataset.t, t.dataset.f, t.value); const sw = t.closest(".fld").querySelector("[data-sw]"); if (sw) sw.textContent = t.value + "°"; refresh(); }
  });
  host.addEventListener("change", e => {
    const t = e.target;
    if (t.matches("select[data-f]")) { setField(t.dataset.t, t.dataset.f, t.value); rerenderSlot(t.dataset.t); refresh(); return; }
    if (t.matches("input[data-on]")) { const s = slotOf(st.build, t.dataset.on); if (!s) return; s.enabled = t.checked; if (t.checked) st.open.add(t.dataset.on); persistScratch(); rerenderSlot(t.dataset.on); refresh(); return; }
    if (t.matches('input[data-act="load"]')) { const file = t.files && t.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { try { const p = fromYaml(String(r.result)); st.flyId = p.base && FLY(p.base) ? p.base : null; st.build = { id: st.flyId || "scratch", custom: !st.flyId, slots: p.slots }; st.name = p.name; st.step = 0; persistScratch(); st.view = "build"; draw(); note(T("Fliege aus der Datei geladen.", "Fly loaded from the file.")); } catch (err) { note(err.message || T("Datei nicht lesbar.", "File not readable.")); } }; r.readAsText(file); t.value = ""; }
  });
  host.addEventListener("toggle", e => { const d = e.target; if (d.matches && d.matches("details.bslot")) { if (d.open) st.open.add(d.dataset.slot); else st.open.delete(d.dataset.slot); } }, true);

  /* ---------- 3D laden (nur bei Bedarf) ---------- */
  let p3d = null;
  function load3D() {
    if (window.FB3D && window.THREE && THREE.OrbitControls) return Promise.resolve();
    if (!p3d) p3d = loadThree(BV).then(() => loadScript("builder3d.js?v=" + BV)).catch(err => { p3d = null; throw err; });
    return p3d;
  }

  /* ---------- Einstiege von außen ---------- */
  window.openBuilder = function (id) { showTab("builder"); if (id && FLY(id)) { st.mode = st.mode; openFly(id); } else if (!host.dataset.ready) draw(); host.dataset.ready = "1"; };
  const prev = window.onTab;
  /* 3D nur rechnen, wenn man es sieht: ein anderer Reiter oder ein verstecktes Fenster pausiert die Zeichenschleife */
  let onBuilder = location.hash === "#builder";
  function sync3D() { const p = document.hidden || !onBuilder; if (window.FB3D && FB3D.active() && FB3D.pause) FB3D.pause(p); if (window.FlyRender) FlyRender.views.forEach(v => v.pause(p)); }
  window.onTab = tab => { if (prev) prev(tab); onBuilder = tab === "builder"; if (onBuilder && !host.dataset.ready) { host.dataset.ready = "1"; draw(); } sync3D(); };
  document.addEventListener("visibilitychange", sync3D);
  if (location.hash === "#builder") { host.dataset.ready = "1"; draw(); }
})();

document.addEventListener("click", e => { const a = e.target.closest("[data-atfind]"); if (a && window.atlasFind) atlasFind(a.dataset.atfind); });
if (window.atlasRefresh) atlasRefresh();
