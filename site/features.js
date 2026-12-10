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
 {id:"pheasant-tail", name:"Pheasant Tail Nymph", type:"Nymphe", groups:["baetidae","leptophlebiidae","ephemerellidae"], hook:"Nymphenhaken #12–18", thread:"braun 8/0",
  parts:[["Schwanz","4–6 Fasern vom Fasanen-Schwanzfeder"],["Körper","Fasanenfasern, vorwärts gewickelt"],["Rippung","Kupferdraht (fein), gegenläufig in engen Spiralen"],["Thorax","Pfauenfeder-Herl"],["Flügelscheide & Beine","Fasanenfasern, über den Thorax nach vorn gelegt, Enden bleiben als Beine"],["Optional","Goldkugel oder Wolfram-Kugel vor dem Haken-Öhr"]],
  steps:["Haken einspannen, Faden am Hakenbogen anlegen, Kupferdraht einbinden.","5 Fasanenfasern (Spitzen als Schwanz, etwa Hakenschenkel-Länge) einbinden.","Fasern zusammendrehen und bis zur Thorax-Position vorwickeln, festbinden.","Draht gegenläufig in engen Spiralen vorwickeln und festbinden.","Pfauenherl für den Thorax einbinden, wickeln; 3–4 Fasanenfasern für die Flügelscheide einbinden.","Fasern über den Thorax nach vorn legen, abbinden, Enden als Beine zurückstehen lassen; Kopf, Abschlussknoten, Lack."],
  tip:"Dieses Rezept ist die Variante mit Pfauen-Thorax (Al Troth). Frank Sawyers Original kommt ohne Faden und ohne Pfau aus: nur feiner Kupferdraht und Fasanenfasern. Eine Wolfram-Kugel bringt die Fliege schnell zum Grund."},
 {id:"hares-ear", name:"Gold Ribbed Hare’s Ear", type:"Nymphe", groups:["ephemerellidae","heptageniidae","limnephilidae"], hook:"Nymphenhaken #10–16", thread:"braun oder oliv 8/0",
  parts:[["Schwanz","Grannenhaare vom Hasenohr"],["Körper","Hasenohr-Dubbing (ruppig)"],["Rippung","Goldenes Oval-Tinsel"],["Flügelscheide","Stück Truthahn-Schwanzfeder, gelackt"],["Thorax","Dubbing, mit Dubbingnadel aufgerauht"]],
  steps:["Faden anlegen; Schwanz aus Hasenohr-Grannen einbinden.","Tinsel einbinden, Dubbing locker auf den Faden drehen.","Körper bis zum Thorax wickeln, Tinsel gegenläufig spiralen.","Truthahnfeder-Stück als Flügelscheide einbinden.","Thorax dubben, Flügelscheide nach vorn legen und festbinden.","Thorax mit einer Nadel aufrauen: die „Beine“ machen die Fliege lebendig."],
  tip:"Die ruppige Silhouette imitiert sowohl Eintags- als auch Köcherfliegenlarven."},
 {id:"adams", name:"Adams", type:"Trockenfliege", groups:["baetidae","ephemerellidae","leptophlebiidae"], hook:"Trockenfliegenhaken #12–18", thread:"grau 8/0",
  parts:[["Schwanz","Hechelfasern, Grizzly und Braun gemischt"],["Flügel","Zwei Grizzly-Hechelspitzen, aufrecht"],["Körper","Graues Dubbing (Bisamratte)"],["Hechel","Braun und Grizzly, zusammen gewickelt"]],
  steps:["Faden anlegen, Flügel-Hechelspitzen auf dem Schenkel einbinden und aufrichten.","Schwanz aus gemischten Hechelfasern einbinden.","Zwei Hechelfedern (braun und grizzly) hinter dem Flügel einbinden.","Dubbing auf den Faden drehen und den Körper formen.","Beide Hecheln gemeinsam vor und hinter dem Flügel wickeln, abbinden.","Kopf formen und Abschlussknoten."],
  tip:"Der Klassiker unter den Allround-Trockenfliegen: imitiert Eintagsfliegen und Köcherfliegen in vielen Größen."},
 {id:"elk-hair-caddis", name:"Elk Hair Caddis", type:"Trockenfliege", groups:["limnephilidae","hydropsychidae","brachycentridae","sericostomatidae"], hook:"Trockenfliegenhaken #10–18", thread:"braun oder oliv 8/0",
  parts:[["Körper","Hasenohr- oder Kunstdubbing (tan, oliv)"],["Hechel","Braun, durch den ganzen Körper palmiert"],["Rippung","Feiner Golddraht, durch die Hechel gewickelt"],["Flügel","Elkhaar, natürliche Farbe, dachförmig"]],
  steps:["Faden anlegen, feinen Golddraht und Hechel am Hakenbogen einbinden.","Körper dubben bis kurz hinter das Öhr.","Hechel vorwärts palmieren und abbinden.","Draht gegenläufig durch die Hechel wickeln und abbinden.","Elkhaar auslesen, Spitzen ausrichten und als Flügel über den Körper binden.","Überstehende Haare knapp hinter dem Öhr abschneiden, Kopf mit Lack."],
  tip:"Schwimmt auch im Wellengang hervorragend. Zupfen oder „Skaten“ löst oft aggressive Bisse aus."},
 {id:"zebra-midge", name:"Zebra Midge", type:"Emerger / Puppe", groups:["midge_pupa","midge_larva"], hook:"Gebogener Nymphenhaken #16–20", thread:"schwarz 8/0 oder 70 Den",
  parts:[["Körper","Fadenkörper, glatt und eng gewickelt"],["Rippung","Feiner Silberdraht"],["Kopf","Silber- oder Wolframkugel"]],
  steps:["Kugel auf den Haken schieben, Haken einspannen, Faden hinter der Kugel anlegen.","Silberdraht am Hakenbogen einbinden.","Faden dünn und eng bis zum Bogen wickeln und glatt zurück.","Silberdraht in engen Spiralen vorwärts wickeln, abbinden.","Abschlussknoten, Lack auf den Körper."],
  tip:"Farben: schwarz, rot, olive. Im Stillwasser langsam einziehen oder hängend unter einer Pose."},
 {id:"griffiths-gnat", name:"Griffith’s Gnat", type:"Trockenfliege", groups:["midge_adult"], hook:"Trockenfliegenhaken #18–24", thread:"schwarz 8/0",
  parts:[["Körper","Pfauenfeder-Herl"],["Hechel","Grizzly, palmiert und dicht gewickelt"]],
  steps:["Faden anlegen, Grizzly-Hechel am Hakenbogen einbinden.","Pfauenherl einbinden und zum Körper wickeln.","Hechel vorwärts palmieren, abbinden, Rest abschneiden.","Kopf formen, Abschlussknoten."],
  tip:"Imitiert Mückenklumpen („Cluster“) – ideal bei steigenden Fischen, aber ohne erkennbaren Schlupf."},
 {id:"klinkhamer", name:"Klinkhamer Special", type:"Emerger / Puppe", groups:["ephemerellidae","baetidae","ephemeridae"], hook:"Gebogener Klinkhamer-Haken #10–18", thread:"hellbraun oder grau 8/0",
  parts:[["Abdomen","Dubbing in Oliv, Tan oder Grau"],["Flügel / Aufbau","Polypropylen-Garn, aufrecht als „Post“"],["Thorax","Pfauenherl"],["Hechel","Grizzly oder Braun, um den Post gewickelt"]],
  steps:["Haken einspannen, Faden anlegen, Garn für den Post einbinden und aufrichten.","Faden am Post umwickeln, bis er senkrecht steht.","Abdomen aus Dubbing formen und bis zum Post führen.","Hechel am Post einbinden, Pfauenherl für den Thorax wickeln.","Hechel um den Post wickeln (Parachute), mit Faden abbinden."],
  tip:"Der Hinterleib hängt im Film, die Hechel trägt die Fliege – das macht den Klinkhamer zu einem sehr guten Emerger-Muster."},
 {id:"cdc-spinner", name:"CDC Spent Spinner", type:"Trockenfliege", groups:["caenidae","leptohyphidae","baetidae"], hook:"Trockenfliegenhaken #14–22", thread:"braun oder grau 8/0",
  parts:[["Schwanz","Microfibbets oder Zelfasern, gespreizt"],["Körper","Faden oder feines Dubbing, rötlich-braun"],["Flügel","CDC-Federn, nach beiden Seiten gespreizt („spent“)"],["Thorax","Feines Dubbing"]],
  steps:["Faden anlegen, Schwanzfasern am Bogen einbinden (V-förmig spreizen).","Körper aus Faden oder dünnem Dubbing wickeln.","CDC-Federn quer über den Haken binden, sodass sie flach nach beiden Seiten abstehen.","Mit etwas Dubbing den Thorax formen und Kopf abbinden."],
  tip:"Imitiert den erschöpften Spinner im Film: ideal für den abendlichen Spinnerfall."},
 {id:"san-juan-worm", name:"San Juan Worm", type:"Nymphe", groups:["midge_larva"], hook:"Nymphenhaken #10–14", thread:"rot oder rosa 6/0",
  parts:[["Körper","Chenille (Ultra Chenille) in Rot, Rosa, Fleisch oder Oliv"]],
  steps:["Haken einspannen, Faden anlegen.","Chenille oben auf den Hakenschenkel legen und am Hakenbogen sowie hinter dem Öhr festbinden; beide Enden stehen über.","Enden der Chenille mit der Flamme anschmelzen oder kürzen."],
  tip:"Besonders nach Regen und Hochwasser, wenn Würmer ausgeschwemmt werden. Auch ein guter Dropper."},
 {id:"woolly-bugger", name:"Woolly Bugger", type:"Streamer", groups:["anisoptera","leech","sialidae","dytiscidae"], hook:"3xl Streamerhaken #6–10", thread:"schwarz 6/0",
  parts:[["Schwanz","Marabou, schwarz oder oliv"],["Körper","Chenille"],["Hechel","Sattelhechel, palmiert"],["Rippung","Draht, durch die Hechel gewickelt"],["Optional","Bleidraht oder Kugel für Gewicht"]],
  steps:["Haken einspannen; Bleidraht oder Kugel optional anbringen.","Marabou als Schwanz (etwa Hakenschenkel-Länge) einbinden.","Hechel und Draht einbinden, Chenille einbinden und vorwärts wickeln.","Hechel palmiert vorwickeln und mit Draht gegenläufig sichern.","Kopf formen, Abschlussknoten."],
  tip:"Vielseitigstes Muster: Egel, Libellenlarve, Fischchen. Farben Schwarz, Oliv und Braun decken fast alles ab."},
 {id:"stimulator", name:"Stimulator", type:"Trockenfliege", groups:["perlidae","pteronarcyidae","perlodidae"], hook:"3xl Trockenfliegenhaken #6–12", thread:"orange oder gelb 6/0",
  parts:[["Schwanz","Elkhaar"],["Körper","Dubbing in Gelb oder Orange, mit Hechel palmiert"],["Rippung","Draht"],["Flügel","Elkhaar"],["Hechel","Grizzly und Braun, vorn gewickelt"],["Thorax","Dubbing, orange oder amber"]],
  steps:["Faden anlegen, Elkhaar als Schwanz einbinden.","Hechel und Draht einbinden, Körper dubben und die Hechel palmieren.","Elkhaar als Flügel einbinden.","Zweite Hechel einbinden, Thorax dubben, Hechel wickeln.","Kopf und Abschlussknoten."],
  tip:"Sehr gut sichtbar und schwimmt hoch: Basis für große Steinfliegen und als Indikator vor einer Nymphe."},
 {id:"foam-ant", name:"Foam Ant", type:"Terrestrial", groups:["lasius","formica","camponotus","alate"], hook:"Trockenfliegenhaken #14–18", thread:"schwarz 8/0",
  parts:[["Hinterleib","Schaumstoff (2 mm), zwei Segmente"],["Hechel","Schwarz, kurz, als Beine"],["Flügel","Optional: wenige weiße Fasern oder CDC"]],
  steps:["Haken einspannen, Schaumstoffstreifen am Hakenbogen einbinden.","Faden bis zur Hakenmitte führen, Schaum über den Faden legen und für das erste Segment binden.","Faden zum Thorax führen, Hechel einbinden und wickeln.","Schaum nach vorn legen, abbinden, Rest abschneiden."],
  tip:"Eine Ameise sinkt im Film leicht ein: ein kleines Segment unter dem Film und den Rest darüber schwimmen lassen."},
 {id:"partridge-orange", name:"Partridge & Orange", type:"Nass / Soft Hackle", groups:["leuctridae","baetidae","hydropsychidae"], hook:"Nassfliegenhaken #12–16", thread:"orange (Seidenfaden oder 8/0)",
  parts:[["Körper","Orange Faden, ganz dünn"],["Hechel","Rebhuhn-Feder (Partridge), 1,5 Windungen"]],
  steps:["Faden anlegen, Körper aus Faden bis kurz hinter das Öhr wickeln.","Rebhuhnfeder mit der Spitze nach vorn einbinden.","Feder 1–2 Mal wickeln, Fasern nach hinten streichen.","Abbinden, Kopf formen und Abschlussknoten."],
  tip:"Als Dropper „schwingen“ lassen: imitiert aufsteigende Puppen und ertrunkene Insekten."},
 {id:"sparkle-pupa", name:"Sparkle Pupa", type:"Emerger / Puppe", groups:["hydropsychidae","limnephilidae","brachycentridae"], hook:"Nymphen- oder Trockenfliegenhaken #12–16", thread:"braun oder oliv 8/0",
  parts:[["Unterkörper","Antron-Dubbing, oliv"],["Überkörper","Antron-Garn, durchsichtig"],["Flügel","Hirschhaar oder Elkhaar, kurz"],["Kopf","Dubbing, braun"]],
  steps:["Haken einspannen, Faden anlegen, Antron-Dubbing zu einem Unterkörper formen.","Antron-Garn einbinden und als Hülle über den Körper legen.","Kurze Hirschhaar-Flügel an der Oberseite einbinden.","Kopf aus Dubbing, Abschlussknoten."],
  tip:"Gary LaFontaines Idee: die Luftbläschen am Körper der aufsteigenden Puppe werden durch das Antron nachgebildet."}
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
  f.r.innerHTML = `<option value="">Europa (Standard)</option>` + REGIONS.map(r => `<option value="${r.k}">${esc(r.short)}</option>`).join("");
  const TIME_RX = {morgen: /morgen|ganzt|tag(?!es)|vormittag/, mittag: /mittag|ganzt|tag(?!es)/, nachmittag: /nachmittag|mittag|ganzt|tag(?!es)/, abend: /abend|dämmerung|ganzt/, nacht: /nacht|dämmerung/};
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
    let s = season * 4; why.push(["Saison", ["", "möglich", "Hauptzeit", "Hochsaison"][season]]);
    if (f.w.value) { if (g.water === f.w.value || g.water === "beides") { s += 2; why.push(["Gewässer", "passt"]); } else s -= 6; }
    if (f.t.value) { if (dayHit(g, f.t.value)) { s += 3; why.push(["Tageszeit", "passt"]); } else s -= 2; }
    if (COLD.has(g.id)) { if (t <= 8) { s += 4; why.push(["Temperatur", "kaltes Wasser"]); } else if (t > 12) s -= 3; }
    if (g.id === "baetidae" && t >= 4 && t <= 14) { s += 2; why.push(["Temperatur", "ideal für Baetis"]); }
    if (o === "midge" && t < 8) { s += 2; why.push(["Temperatur", "Zuckmücken dominieren"]); }
    if (o === "caddis" && t < 7) s -= 2;
    if (o === "caddis" && t >= 10) s += 1;
    if (g.id === "ephemeridae" && t < 9) s -= 2;
    if (["caenidae", "leptohyphidae"].includes(g.id)) { if (t >= 14) s += 2; else if (t < 9) s -= 2; }
    if (g.id === "hydroptilidae" && t < 9) s -= 2;
    if (CORE.has(g.id) && season >= 2) s += 2;
    if (br === "land") { if (t < 8) s -= 5; else if (t < 12) s -= 2; else if (t >= 15) { s += 2; why.push(["Temperatur", "warm genug"]); } }
    if (WARM_LAND.has(g.id)) { if (t >= 16) s += 2; else if (t < 12) s -= 3; }
    if (o === "stone" && g.id !== "capniidae" && t > 16) s -= 2;
    const wx = f.wx.value;
    if (wx === "wind" && br === "land") { s += 3; why.push(["Wetter", "Wind bringt Landinsekten"]); }
    if (wx === "sonnig" && br === "land") s += 1;
    if (wx === "sonnig" && o === "odonata") s += 2;
    if (wx === "regen" && (g.id === "baetidae" || g.id === "midge_pupa")) { s += 3; why.push(["Wetter", "mag nasses Wetter"]); }
    if (wx === "regen" && br === "land" && g.id !== "midge_larva") s -= 1;
    if (wx === "bewoelkt" && o === "mayfly") { s += 2; why.push(["Wetter", "bedeckt = guter Schlupf"]); }
    const reg = f.r.value || "EU", geo = g.geo[reg];    /* ohne Auswahl gilt Europa */
    if (!geo) return null; s *= geo / 3; if (f.r.value && geo === 3) why.push(["Region", "Schwerpunkt"]);
    s *= REL[g.id] || 1;
    return s > 0 ? {g, s, why} : null;
  }
  const evenHook = g => { const m = hookMid(g); return m % 2 ? m + 1 : m; };
  const tipLine = g => `<p class="tp">${esc(g.tip)}</p>`;
  const buttons = g => `<div class="btnrow"><button class="btn" type="button" data-open="${g.id}">Details &amp; Untergruppen</button><button class="btn" type="button" data-tipcalc="${evenHook(g)}">Tippet berechnen</button>${(RECIPE_BY_GROUP[g.id] || []).slice(0, 2).map(r => `<button class="btn" type="button" data-rec="${r.id}">Rezept: ${esc(r.name)}</button>`).join("")}</div>`;
  function render() {
    f.tv.textContent = f.temp.value + " °C";
    const res = ALL.map(score).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 8);
    const sum = $("#nowSum"), grid = $("#nowGrid");
    if (!res.length) { sum.innerHTML = `<div class="empty">Keine passenden Gruppen – Filter lockern.</div>`; grid.innerHTML = ""; return; }
    const top = res[0].g, max = res[0].s, mid = hookMid(top);
    sum.innerHTML = `<article class="reco"><div class="reco-k">Beste Wahl</div>
      <h3>${esc(top.de)} <span class="mono">${esc(top.lat)}</span></h3>
      <div class="tiles"><div><b>${esc(hookTxt(top))}</b><span>Hakengröße</span></div><div><b>${xFor(mid)}X</b><span>Tippet</span></div><div><b>${esc(top.flies[0])}</b><span>Muster</span></div><div><b>${esc(top.day)}</b><span>Beste Zeit</span></div></div>
      <div class="chiprow">${res[0].why.map(w => `<span class="chip">${esc(w[0])}: ${esc(w[1])}</span>`).join("")}</div>
      ${tipLine(top)}${buttons(top)}</article>`;
    grid.innerHTML = `<h3 class="sub">Weitere Kandidaten</h3>` + res.slice(1).map((r, i) => { const g = r.g;
      return `<details class="rowc"><summary><span class="rk">${i + 2}</span><span class="rn"><b>${esc(g.de)}</b><i class="mono">${esc(g.lat)}</i></span><span class="rb"><i style="width:${Math.max(8, r.s / max * 100)}%"></i></span><span class="rh mono">${esc(hookTxt(g))}</span></summary>
      <div class="rowc-in"><div class="chiprow">${r.why.map(w => `<span class="chip">${esc(w[0])}: ${esc(w[1])}</span>`).join("")}</div>
      <p>Tippet ~${xFor(hookMid(g))}X · Muster: ${g.flies.map(esc).join(", ")}</p>${tipLine(g)}${buttons(g)}</div></details>`; }).join("");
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
  const drawChips = () => $("#recFilter").innerHTML = types.map(t => `<button class="chip-btn${t === cur ? " on" : ""}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
  const card = r => `<details class="rec" id="r-${r.id}"><summary><span class="chip">${esc(r.type)}</span><b>${esc(r.name)}</b><span class="hint">${esc(r.hook)}</span><span class="imit">für: ${r.groups.map(id => esc(GROUP_BY_ID[id].de)).join(", ")}</span></summary>
   <div class="rec-in"><div><h4>Material · Faden: ${esc(r.thread)}</h4><dl class="parts">${r.parts.map(p => `<div><dt>${esc(p[0])}</dt><dd>${esc(p[1])}</dd></div>`).join("")}</dl></div>
   <div><h4>Bindeschritte</h4><ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>
   <p class="tp"><b>Tipp:</b> ${esc(r.tip)}</p>
   <div class="pillrow">${r.groups.map(id => `<button type="button" class="pill" data-open="${id}">${esc(GROUP_BY_ID[id].de)}</button>`).join("")}</div></div></details>`;
  const draw = () => { drawChips(); const list = RECIPES.filter(r => (cur === "Alle" || r.type === cur) && (!q || (r.name + r.type + r.groups.map(id => GROUP_BY_ID[id].de).join(" ")).toLowerCase().includes(q)));
    $("#recGrid").innerHTML = list.map(card).join("") || `<p class="empty">Kein Rezept gefunden.</p>`; };
  $("#recFilter").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { cur = b.dataset.t; draw(); } });
  $("#recQ").addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); draw(); });
  $("#recGrid").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); });
  draw();
  const _og = openGroup;
  openGroup = function (id) {
    _og(id);
    const list = RECIPE_BY_GROUP[id]; if (!list) return;
    const acts = $("#dlgBody .actions"); if (!acts) return;
    acts.insertAdjacentHTML("beforebegin", `<h4>Binderezepte</h4><div class="pillrow">${list.map(r => `<button type="button" class="pill" data-rec="${r.id}">${esc(r.name)}</button>`).join("")}</div>`);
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
  const nf = (n, d = 1) => n.toFixed(d).replace(".", ",");
  const num = n => String(n).replace(".", ",");
  /* X-Zahl aus dem Durchmesser: 0X = 0,011 Zoll, je X 0,001 Zoll dünner; dicker als 0X heißt 01X, 02X … (wie bei Cortland) */
  const xOf = mm => { const x = Math.round(11 - mm / .0254); return x >= 0 ? x + "X" : "0" + -x + "X"; };
  const inch = mm => "0," + String(Math.round(mm / .0254)).padStart(3, "0") + "″";
  /* Tragkraft in lb: Orvis-Tabellenwert, sonst grob aus dem Durchmesser geschätzt (mit „ca.“) */
  const rowOf = mm => X.concat(THICK.map(([d, lb, hk]) => [null, d, lb, hk])).find(r => Math.abs(r[1] - mm) < .006);
  const lbOf = mm => { const r = rowOf(mm); if (r) return num(r[2]); const lb = 2.2046 * (mm <= .28 ? 97.8 * mm * mm : 7 * Math.pow(mm / .28, 1.6)); return "ca. " + (lb < 10 ? nf(lb, 1) : Math.round(lb)); };
  const dTxt = mm => `${nf(mm, mm < .1 ? 3 : 2)} mm`;
  const xlbP = p => `${xOf(p.d)} · ${p.lb || lbOf(p.d)} lb`;
  const XT = THICK.map(([d, lb, hk]) => [xOf(d), d, lb, hk]).concat(X.map(([x, d, lb, hk]) => [x + "X", d, lb, hk]));
  $("#xTable").innerHTML = `<thead><tr><th>Stärke</th><th>Durchmesser</th><th>Tragkraft Nylon</th><th>Fliegengrößen</th></tr></thead><tbody>${XT.map(([x, d, lb, hk]) => `<tr><td>${x}</td><td>${dTxt(d)}<br><small class="xlb">${inch(d)}</small></td><td>${num(lb)} lb<br><small class="xlb">${nf(lb / 2.2046, 1)} kg</small></td><td>${hk}</td></tr>`).join("")}</tbody><tfoot><tr><td colspan="4" class="hint">Durchmesser genormt: 0X = 0,011″, je X 0,001″ dünner. Tragkraft und Fliegengrößen aus der <a href="https://howtoflyfish.orvis.com/how-to-articles/tippet-chart/" target="_blank" rel="noopener">Orvis-Tippet-Tabelle</a> (SuperStrong-Nylon); andere Hersteller weichen ab, z. B. RIO Powerflex 4X 2,9 kg. Dicker als 0X nennt Orvis nur den Durchmesser; Cortland schreibt 01X = 0,012″, 02X = 0,013″, andere zählen anders.</td></tr></tfoot>`;
  const cm = m => Math.round(m * 100);
  const COL = {base: "var(--ink)", mid: "var(--water)", tip: "#B8791B", ind: "#D9542B", sight: "#C9A227", hv: "#5FA82B"};

  const SRC = {
    egan25: ["Lance Egan, Fly Fish Food Skill Builder #19 (Januar 2025)", "https://www.youtube.com/watch?v=qD2J3RXQ_9k"],
    egan24: ["Lance Egan, Umpqua Euro Leader Setup (Januar 2024)", "https://www.youtube.com/watch?v=Lv43oa5xv5k"],
    reds: ["Red's Fly Shop, Egan's Euro Leaders (Januar 2026)", "https://www.youtube.com/watch?v=W6kHSi1BAi4"],
    olsen: ["Devin Olsen bei Tim Cammisa (Juni 2025)", "https://www.youtube.com/watch?v=R5q7AQVf5bg"],
    umpqua: ["Umpqua Hi-Viz Euro Butt, Datenblatt", "https://www.tridentflyfishing.com/products/umpqua-hi-viz-euro-butt-material"],
    harvey: ["Troutbitten: The George Harvey Leader Design (2019)", "https://troutbitten.com/2019/07/21/dry-fly-fishing-the-george-harvey-leader-design/"],
    orvisTip: ["Orvis: Tippet Chart", "https://howtoflyfish.orvis.com/how-to-articles/tippet-chart/"],
    orvisLen: ["Orvis: Vorfachlänge wählen", "https://howtoflyfish.orvis.com/choosing-equipment/equipment-articles/473-how-to-choose-the-right-leader-length"],
    orvisBlood: ["Orvis: Blutknoten", "https://howtoflyfish.orvis.com/fly-fishing-knots/blood-knot-animation"],
    kesel: ["G. Kesel, Fly Fisherman (2016)", "https://www.flyfisherman.com/editorial/modify-your-fly-leader/151707"],
    tbInd: ["Troutbitten: Three Parts of an Ideal Indicator Leader (2018)", "https://troutbitten.com/2018/04/25/three-parts-of-an-ideal-indicator-leader/"],
    tbShot: ["Troutbitten: Split Shot vs Weighted Flies (2017)", "https://troutbitten.com/2017/01/26/split-shot-vs-weighted-flies/"],
    tbTwo: ["Troutbitten: Fish Two Flies (2018)", "https://troutbitten.com/2018/02/25/fifty-fly-fishing-tips-31-fish-two-flies/"],
    tbTags: ["Troutbitten: Tags and Trailers (2016)", "https://troutbitten.com/2016/03/18/tags-and-trailers/"],
    tbIndy: ["Troutbitten: Your Indicator Is Too Big (2022)", "https://troutbitten.com/2022/11/11/your-indicator-is-too-big-2/"],
    rosen: ["Tom Rosenbauer bei MidCurrent (2017)", "https://midcurrent.com/?p=28279"],
    orvisDepth: ["Orvis: Indikator auf die richtige Tiefe", "https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/4-indicators-and-dry-droppers/1401-10-how-to-set-your-indicator-to-the-correct-depth"],
    orvisStrike: ["Orvis: Bisse erkennen", "https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/325-detecting-strikes"]
  };

  /* Aufbau je Vorfach-Typ: Teile mit Länge in m, Durchmesser in mm */
  function spec(type, o) {
    const mmTip = o.row[1], parts = [], notes = [];
    /* Maxima Chameleon: Durchmesser laut Händler-Tabellen (Zoll → mm), Hersteller nennt keine Tabelle */
    const MAX = {20: .432, 15: .381, 12: .330, 10: .305, 8: .254, 6: .229};
    const maxi = (lb, n, len, c) => ({n, len, d: MAX[lb], lb, c, mat: `Maxima Chameleon ${lb} lb (${inch(MAX[lb])}, ca. ${nf(MAX[lb], 2)} mm)`});
    const ring = {n: "Tippetring", kind: "ring", len: 0, d: 0, sz: "2 mm", mat: "Tippetring 2 mm"};
    const tipFly = (n, len, d, mat, last = .5) => n === 1 ? [{n: "Tippet", len, d, c: "tip", mat, fly: true}]
      : [{n: n === 2 ? "Tippet bis Seitenarm" : "Tippet mit 2 Seitenarmen", len: Math.max(.4, len - last), d, c: "tip", mat, fly: "drop", drops: n - 1}, {n: "Bis zur Endfliege", short: "Endfliege", len: last, d, c: "tip", mat, fly: true}];
    const IN = .0254, tMat = x => o.mat === "fc" ? `${x}X Fluorocarbon` : `${x}X weiches Nylon`;
    if (type === "dry") {
      /* Trockenfliege: veröffentlichte, geknotete Formeln (George Harvey, Troutbitten) */
      const soft = (x, lenIn, c, extra = "") => ({n: `${x}X`, len: lenIn * IN, d: X[x][1], c, mat: `${x}X weiches Nylon${extra}`});
      const xRule = o.x;
      let tl, dT, src;
      if (o.dry === "tb") {
        dT = X[Math.min(6, Math.max(4, xRule))][1]; tl = Math.min(1.22, Math.max(.51, o.len));
        parts.push(maxi(15, "Basis 15 lb", 20 * IN, "base"), maxi(12, "12 lb", 20 * IN, "base"), maxi(10, "10 lb", 10 * IN, "mid"), maxi(8, "8 lb", 10 * IN, "mid"));
        parts.push(soft(2, 12, "mid", " (oder Gold Stren 8 lb)"), soft(3, 12, "mid"), soft(4, 14, "mid"));
        parts.push({n: "Tippet", len: tl, d: dT, c: "tip", mat: tMat(xOf(dT).replace("X", "")), fly: true});
        notes.push("Domenick Swentoskys Lieblingsvariante des Harvey-Vorfachs (Troutbitten, 2019): Maxima Chameleon 15 lb und 12 lb je 51 cm (20″), 10 lb und 8 lb je 25 cm (10″), dann weiches Nylon: 2X 30 cm (oder Gold Stren 8 lb), 3X 30 cm, 4X 36 cm (14″) und 51–122 cm (20–48″) Tippet in 4X, 5X oder 6X, passend zu Fliege und Bedingungen.");
        notes.push("Eine 20-lb-Basis aus seiner früheren Formel hat Dom weggelassen: Mit 15 lb als Basis landen mehr S-Kurven auf dem Wasser.");
        if (xRule < 4 || xRule > 6) notes.push(`Für #${o.hook} ergibt die Orvis-Regel ${xRule}X; die Formel geht nur von 4X bis 6X, deshalb hier ${xOf(dT)}.`);
        if (Math.abs(tl - o.len) > .01) notes.push(`Die Formel sieht 51–122 cm Tippet vor, deshalb ${cm(tl)} cm.`);
        src = [SRC.harvey];
      } else {
        dT = X[5][1]; tl = Math.min(.76, Math.max(.56, o.len));
        parts.push({n: "Basis 0,015″", len: 20 * IN, d: .015 * 25.4, lb: 15, c: "base", mat: "0,015″ hartes Nylon, z. B. Maxima Chameleon 15 lb"});
        parts.push({n: "0,013″", len: 20 * IN, d: .013 * 25.4, lb: 12, c: "base", mat: "0,013″, z. B. Maxima Chameleon 12 lb"});
        parts.push({n: "0,011″", len: 20 * IN, d: .011 * 25.4, lb: 10, c: "mid", mat: "0,011″; Maxima Chameleon 10 lb kommt dem am nächsten"});
        parts.push({n: "0,009″", len: 12 * IN, d: .009 * 25.4, lb: 6, c: "mid", mat: "0,009″, z. B. Maxima Chameleon 6 lb"});
        parts.push(soft(3, 12, "mid"), soft(4, 18, "mid"));
        parts.push({n: "Tippet 5X", len: tl, d: dT, c: "tip", mat: tMat(5), fly: true});
        notes.push("George Harveys Original-Vorfach für die Trockenfliege, aus seinem Buch „Techniques for Fly Fishing and Fly Tying“, aufgelistet bei Troutbitten (2019): je 51 cm (20″) 0,015″, 0,013″ und 0,011″, 30 cm (12″) 0,009″ hartes Nylon, dann weiches Nylon: 30 cm 3X, 46 cm (18″) 4X und 56–76 cm (22–30″) 5X.");
        notes.push("Für sein späteres „neues“ Vorfach nahm Harvey das weichste Material, das er kaufen konnte (Fly Fisherman, 2000).");
        if (xRule !== 5) notes.push(`Harvey gibt die Formel nur mit 5X an. Für #${o.hook} ergibt die Orvis-Regel ${xRule}X; für 4X oder 6X nimm die Troutbitten-Variante.`);
        if (Math.abs(tl - o.len) > .01) notes.push(`Harvey sieht 56–76 cm Tippet vor, deshalb ${cm(tl)} cm.`);
        src = [SRC.harvey];
      }
      notes.push("Das Vorfach soll in S-Kurven landen, damit die Fliege dragfrei treibt. Dafür den Vorwärtswurf hart stoppen und die Rutenspitze danach Richtung Wasser sinken lassen (Troutbitten).");
      notes.push(`Tippet nach der Orvis-Regel: Hakengröße ÷ 3 = X (#${o.hook} → ${xRule}X). Eine Stufe dicker bei voluminösen Schaumstoff-Fliegen, damit sich das Vorfach nicht verdreht; feiner bei sehr klarem oder langsamem Wasser (Orvis).`);
      notes.push("Die 60/20/20-Formel stammt von Charles Ritz: 60 % Basis, 20 % Mittelteil, der schnell dünner wird, 20 % Tippet (Fly Fisherman, 2016). Das sind nur Anteile; der Mittelteil braucht mehrere Stufen, denn der Blutknoten ist nur für Stücke gedacht, die höchstens 0,002″ (0,05 mm) auseinanderliegen (Orvis).");
      notes.push("Länger fischen, wenn das Wasser flach, niedrig oder sehr klar ist: Orvis nennt dafür 3,7 m (12 ft), für scheue Forellen in extrem klarem Wasser 4,6 m (15 ft).");
      notes.push("Jeder Fliegenwechsel kostet etwa 10 cm (4″) Tippet; nach 5–6 Wechseln ist das Tippet aufgebraucht und wird mit Chirurgen- oder Blutknoten neu angesetzt (Fly Fisherman, 2016).");
      if (o.mat === "fc") notes.push("Beide Formeln nehmen für die dünnen Teile weiches Nylon. Fluorocarbon ist dichter und sinkt schneller.");
      return {parts, flies: 1, total: parts.reduce((s, p) => s + p.len, 0), tip: dT, tipLen: tl, notes, title: o.dry === "tb" ? "Trockenfliege · Troutbitten" : "Trockenfliege · Harvey Original", src: src.concat([SRC.orvisTip, SRC.orvisBlood, SRC.orvisLen, SRC.kesel])};
    }
    if (type === "ind") {
      /* Indikator-Vorfach von Domenick Swentosky (Troutbitten, 2018), Durchmesser laut Formel in Zoll */
      const D = o.depth * 1.5, n = o.flies, dT = Math.min(.178, Math.max(.152, mmTip));
      const tl = Math.min(1.22, Math.max(.61, D - .3)), pos = Math.min(.61, Math.max(0, D - tl));
      parts.push(maxi(20, "Basis 0,017″", .91, "base"), maxi(15, "0,015″", .46, "mid"), maxi(12, "0,013″", .46, "mid"));
      parts.push({n: "Sighter Gold Stren", len: .30, d: .30, lb: 10, c: "sight", mat: "Gold Stren 10 lb (ca. 0,30 mm), gut sichtbar"});
      parts.push(ring, {n: "Indikator-Stück 3X", len: .61, d: X[3][1], c: "tip", indOn: true, mat: "Fluorocarbon 3X, 61 cm (24″): hier sitzt der Indikator, verschiebbar"});
      parts.push(...tipFly(n, tl, dT, `Fluorocarbon ${xOf(dT)}`));
      notes.push("Indikator-Vorfach von Domenick Swentosky (Troutbitten, 2018): 61–122 cm (24–48″) 0,017″ Maxima Chameleon, hier 91 cm; je 46 cm (18″) 0,015″ und 0,013″; 30 cm (12″) Gold Stren 10 lb als Sighter; Tippetring 2 mm; 61 cm (24″) Fluorocarbon 3X für den Indikator; dann 61–122 cm Fluorocarbon 4X oder 5X zu den Nymphen.");
      notes.push("Die Basis ans Gewässer anpassen: Dom kürzt sie oft auf unter 60 cm und verlängert sie an anderen Tagen auf 120 cm.");
      notes.push("Der Indikator sitzt auf dem 3X-Stück unter dem Ring, nicht auf dem konischen Teil, und wird dort für die Tiefe verschoben. Doms Gründe: Unter Wasser soll möglichst nur ein Durchmesser liegen, und Fluorocarbon nimmt durch den verschobenen Indikator weniger Schaden. Das Indikator-Stück nie dünner als 4X. Reißt eine Fliege am Hänger ab, bleibt der Indikator dran.");
      notes.push(`Abstand Indikator – untere Fliege: Startwert 1,5 × Wassertiefe (Tom Rosenbauer, Orvis), hier ${nf(D, 2)} m. In schneller Strömung mehr (Orvis: bis 2 ×), in sehr langsamem Wasser weniger (etwa 1 × bis 1,25 ×). Solche Regeln sind nur ein Startpunkt (Troutbitten).`);
      notes.push(D > tl + .61 + .01
        ? `Für diese Tiefe reicht die Formel nicht ganz: Auch mit dem Indikator ganz oben auf dem 3X-Stück sind es nur ${nf(tl + .61, 2)} m. Das ${xOf(dT)}-Stück entsprechend verlängern.`
        : D < tl - .01 ? `Kürzer als ${cm(tl)} cm geht es mit dieser Formel nicht: Indikator ganz unten auf das 3X-Stück, direkt über den Knoten 3X–${xOf(dT)}.`
        : pos < .03 ? `Dafür den Indikator ganz unten auf das 3X-Stück schieben, direkt über den Knoten 3X–${xOf(dT)}.`
        : `Dafür den Indikator ${cm(pos)} cm über den Knoten 3X–${xOf(dT)} schieben.`);
      notes.push("Blei, wenn die Fliegen nicht schwer genug sind: Dom setzt ein einzelnes kleines Schrot etwa 10–13 cm (4–5″) über die Endfliege und will das Gewicht an einer Stelle. Orvis verteilt dagegen zwei Bleie, Rosenbauer nennt etwa 20 cm (8″) über der ersten Fliege.");
      notes.push(n === 2 ? "Zwei Fliegen: Seitenarm (Tag) aus 10–15 cm (4–6″) Tippet mit doppeltem Chirurgenknoten; Abstand zur Endfliege etwa 50 cm (Troutbitten: meist 45–60 cm)." : "Dom fischt meist zwei Fliegen: Seitenarm aus 10–15 cm Tippet, etwa 50 cm über der Endfliege.");
      notes.push("Biss: Der Indikator soll so schnell treiben wie Schaum und Blasen. Stockt er, taucht er ab oder zieht er seitlich weg, anschlagen; es kann auch der Grund sein (Orvis).");
      notes.push("Indikator so klein wie möglich wählen: gerade groß genug, dass er Fliegen und Blei trägt (Troutbitten).");
      return {parts, flies: n, total: parts.reduce((s, p) => s + p.len, 0), ind: Math.max(D, tl), tip: dT, tipLen: tl, notes, title: "Indikator-Nymphe · Troutbitten", line: "Fliegenschnur", src: [SRC.tbInd, SRC.rosen, SRC.orvisDepth, SRC.tbShot, SRC.tbTwo, SRC.tbTags, SRC.orvisStrike, SRC.tbIndy]};
    }
    /* Euronymphe, Stand 2024–2026: Gesamtstrecke ab Euro-Line bis Endfliege ≈ 2 × Rutenlänge, das Tippet füllt auf */
    const n = o.flies, rod = o.rod, goal = 2 * rod, lineTxt = "Euro-Line 0,56 mm (0,022″)";
    const rodTxt = o.rodTxt;
    if (o.euro === "sighter") {
      /* Mikro-Vorfach nach Devin Olsen (Tim Cammisa, 18.06.2025): 15 ft Sighter-Material am Stück → Ring → Tippet */
      const dT = Math.min(.13, Math.max(.10, mmTip)), LEAD = 4.57, tipLen = Math.max(goal - LEAD, o.depth + .45);
      parts.push({n: "Sighter 4X, ein Stück", len: LEAD, d: .178, c: "sight", mat: "Sighter-Material 4X oder dünner (0,18 mm), 4,6 m (15 ft) am Stück, ohne Knoten"});
      parts.push({...ring, sz: "", mat: "Tippetring oder Achterknoten (Größe nennt Olsen nicht)"});
      parts.push(...tipFly(n, tipLen, dT, `Fluorocarbon ${xOf(dT)}`, .5));
      notes.push("Olsens Vorfach (Video 2:01–2:35): 15 ft (4,6 m) Sighter-Material, egal welches, solange es 4X oder dünner ist. Alles mit einem Teil von 4X oder dünner nennt er Mikro-Vorfach. Dann Tippetring oder Achterknoten, dann so viel Tippet, dass es zusammen 2 × Rutenlänge ergibt.");
      notes.push(`Rute ${rodTxt}: gesamt ${nf(goal, 1)} m, davon Tippet ${nf(tipLen, 1)} m. Im Wettkampf ist 2 × Rute die Höchstlänge (Video 5:14).${tipLen > goal - LEAD + .01 ? " Für diese Wassertiefe ist das Tippet länger als die Regel." : ""}`);
      notes.push("Keine Knoten im Mikro-Vorfach (Video 21:39–23:48): Olsen hat sein früheres Vorfach aus dem Buch (Chameleon-Teil plus Sighter am Ende) aufgegeben, weil genau dieser Übergang im Wettkampf mehrmals gerissen ist. Ein Stück dehnt sich gleichmäßig und fängt Schläge besser ab.");
      notes.push("Tippet 1–2 Stärken dünner als der Sighter (Video 8:44–9:08), sonst reißt der Sighter vor dem Tippet. Meist 6X oder 7X Fluorocarbon, 5X nur bei 4X-Sighter für Jig-Streamer oder große Fische (Video 15:53–16:09).");
      notes.push("Zwei Fliegen hängen 50 cm (20″) auseinander, das ist die Wettkampfregel (Video 2:42–3:03). Zweiter Marker: Sakura-Stift auf dem Tippet bei 1,5–2 × Wassertiefe, mit Handdesinfektion abwischbar und verschiebbar (Video 3:34–4:34).");
      notes.push("Schwimmen lassen kannst du diesen Sighter nicht: dafür braucht es 0,011–0,012″ (0,28–0,30 mm), sagt Olsen (Video 14:26–14:50).");
      notes.push("Anzahl erlaubter Fliegen und Beschwerung vorher in der Gewässerordnung prüfen.");
      return {parts, flies: n, total: parts.reduce((s, p) => s + p.len, 0), tip: dT, tipLen, notes, title: "Euronymphe Mikro · Olsen (nur Sighter)", line: lineTxt, src: [SRC.olsen]};
    }
    /* Mikro 4X nach Lance Egan: Euro-Line → Hi-Viz 4X → Sighter → Ring → Tippet (fertig als Umpqua Egan's Euro Leader Micro, 14 ft) */
    const dT = Math.min(.15, Math.max(.10, mmTip)), LEAD = 4.27, SIG = .30, tipLen = Math.max(goal - LEAD, o.depth + .45);
    parts.push({n: "Hi-Viz 4X, gleich dick", len: LEAD - SIG, d: .178, lb: 6, c: "hv", mat: "Umpqua Hi-Viz Euro Butt 4X (0,18 mm / 0,007″, 6 lb), leuchtgrün, ohne Verjüngung"});
    parts.push({n: "Sighter 4X", len: SIG, d: .178, c: "sight", mat: "Zweifarbiger Sighter 4X, Blutknoten, Enden als Marker lang lassen"});
    parts.push({...ring, mat: "Mikro-Tippetring, ca. 2 mm"});
    parts.push(...tipFly(n, tipLen, dT, `Fluorocarbon ${xOf(dT)}`, .6));
    notes.push("Egans Mikro-Vorfach: 4X, also 0,007″ (0,18 mm), gleich dick ohne Verjüngung, mit eingebautem Sighter und Tippetring. „4X ist für mich der beste Mittelweg“ (Video Jan. 2024, 2:35 und 3:46). Fertig heißt es Umpqua Egan's Euro Leader Micro, 14 ft (4,3 m), Basis leuchtgrün; die Enden am Sighter-Blutknoten bleiben als Marker lang (4:24–4:46).");
    notes.push(`Länge: Euro-Line bis Endfliege etwa 2 × Rutenlänge, bei ihm 18–24 ft (5,5–7,3 m). Er passt nur die Tippet-Länge an, das Vorfach bleibt gleich (Video Jan. 2025, 18:21–19:10). Rute ${rodTxt}: gesamt ${nf(goal, 1)} m, davon Tippet ${nf(tipLen, 1)} m.`);
    notes.push("Tippet: Fluorocarbon, meist 5X oder 6X, Spanne 3X–7X (Video Jan. 2025, 17:55–18:12). Vom Ring 1,2–1,8 m (4–6 ft) Tippet, dreifacher Chirurgenknoten, Ende als Seitenarm stehen lassen, dann gut 60 cm (2 ft) bis zur Endfliege (18:46–19:01).");
    notes.push("Euro-Line und Vorfach ohne Schlaufe verbinden, weil eine Schlaufe schlecht durch die Ringe läuft: Mikro-Schlaufe in der Schnur, Nagel- oder Nadel-Nagelknoten oder mit Sekundenkleber gespleißt (Video Jan. 2024, 3:55–4:24).");
    notes.push("Formeln aus Büchern von vor 15 Jahren hält Egan für überholt (Video Jan. 2025, 11:48). Zum Umsteigen rät er zu dickerem, gleich dickem Material und dann schrittweise dünner: 12 lb, dann 8 lb (0,010″, etwa 1X), dann 6 lb, dann 4X (13:55–14:43). Dasselbe Vorfach gibt es dicker als Medium (pink) und Heavy (orange).");
    notes.push("Nicht sicher belegt: die Sighter-Länge von ca. 30 cm stammt aus einer Händler-Vorführung, der Ring mit 2 mm aus der Ausrüstungsliste von Fly Fish Food. Umpqua nennt beides nicht.");
    notes.push("Anzahl erlaubter Fliegen und Beschwerung vorher in der Gewässerordnung prüfen.");
    return {parts, flies: n, total: parts.reduce((s, p) => s + p.len, 0), tip: dT, tipLen, notes, title: "Euronymphe Mikro 4X", line: lineTxt, src: [SRC.egan25, SRC.egan24, SRC.reds, SRC.umpqua]};
  }

  function svg(sp) {
    const W = 600, pad = 14, drawn = sp.parts.filter(p => p.len > 0), total = drawn.reduce((s, p) => s + Math.max(p.len, .25), 0);
    let x = pad, h = `<svg viewBox="0 0 ${W + 2 * pad} 140" role="img" aria-label="Vorfachaufbau ${esc(sp.title)}" class="leader">`;
    sp.parts.forEach(p => {
      if (p.kind === "ring") { h += `<circle cx="${x}" cy="64" r="5" fill="#fff" stroke="#6B7570" stroke-width="2.5"/><text x="${x}" y="84" text-anchor="middle" class="lt2">Ring</text>`; return; }
      const w = Math.max(p.len, .25) / total * W, y = 64;
      h += `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${COL[p.c]}" stroke-width="${Math.max(2, p.d * 12)}" stroke-linecap="round"/>`;
      h += `<text x="${x + w / 2}" y="40" text-anchor="middle" class="lt">${esc(p.short || (p.n.length > 16 ? p.n.split(/[ ,]/)[0] : p.n))}</text><text x="${x + w / 2}" y="26" text-anchor="middle" class="lt2">${p.len >= 1 ? nf(p.len, 1) + " m" : cm(p.len) + " cm"}</text><text x="${x + w / 2}" y="100" text-anchor="middle" class="lt2">${dTxt(p.d)}</text><text x="${x + w / 2}" y="114" text-anchor="middle" class="lt3">${xlbP(p)}</text>`;
      if (p.indOn) h += `<circle cx="${x + w * .4}" cy="64" r="9" fill="${COL.ind}" stroke="#fff" stroke-width="2"/><text x="${x + w * .4}" y="12" text-anchor="middle" class="lt" style="fill:${COL.ind}">Indikator</text>`;
      if (p.fly === "drop") { const dx = x + w - 4; h += `<path d="M${dx} 64v28" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${dx - 4} 92v8c0 6 8 6 8 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`; }
      if (p.drops && p.drops > 1) { const dx = x + w * .5; h += `<path d="M${dx} 64v28" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${dx - 4} 92v8c0 6 8 6 8 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`; }
      x += w;
    });
    h += `<path d="M${x + 4} 54v26c0 9 6 12 11 12 6 0 9-4 9-10v-4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><text x="${x + 14}" y="132" text-anchor="middle" class="lt2">Fliege</text></svg>`;
    return h;
  }

  /* Hochkant fürs Handy: Schnur oben, Fliege unten, Beschriftung groß daneben. */
  function svgV(sp) {
    const L = 30, T = 4, drawn = sp.parts.filter(p => p.len > 0), total = drawn.reduce((s, p) => s + p.len, 0);
    const hook = (x, y) => `<path d="M${x} ${y}l-14 10" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${x - 14} ${y + 10}v8c0 7-9 7-9 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    let y = 30, h = `<text x="${L + 22}" y="${T + 14}" class="lv2">↑ ${esc(sp.line || "Fliegenschnur")}</text><line x1="${L}" y1="${T}" x2="${L}" y2="${y}" stroke="#C9CFC6" stroke-width="5" stroke-linecap="round"/>`;
    sp.parts.forEach(p => {
      if (p.kind === "ring") { h += `<circle cx="${L}" cy="${y + 10}" r="6" fill="#fff" stroke="#6B7570" stroke-width="2.5"/><text x="${L + 22}" y="${y + 15}" class="lv2">Tippetring${p.sz ? " " + p.sz : ""}</text>`; y += 22; return; }
      const sh = Math.max((p.indOn ? 84 : 60) + (p.drops || 0) * 30, p.len / total * 170), m = y + sh / 2;
      h += `<line x1="${L}" y1="${y}" x2="${L}" y2="${y + sh}" stroke="${COL[p.c]}" stroke-width="${Math.max(2.5, p.d * 14)}" stroke-linecap="round"/>`;
      h += `<text x="${L + 22}" y="${m - 10}" class="lv">${esc(p.n)}</text><text x="${L + 22}" y="${m + 8}" class="lv2">${p.len >= 1 ? nf(p.len, 1) + " m" : cm(p.len) + " cm"} · ${dTxt(p.d)}</text><text x="${L + 22}" y="${m + 26}" class="lv3">${xlbP(p)}</text>`;
      if (p.indOn) h += `<circle cx="${L}" cy="${y + 16}" r="10" fill="${COL.ind}" stroke="#fff" stroke-width="2"/><text x="${L + 22}" y="${y + 14}" class="lv" style="fill:${COL.ind}">● Indikator, verschiebbar</text>`;
      if (p.drops && p.drops > 1) h += hook(L, y + sh * .3);
      if (p.fly === "drop") h += hook(L, y + sh - 12);
      y += sh;
    });
    h += `<path d="M${L} ${y}v18c0 11 7 15 13 15 8 0 11-6 11-12v-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><text x="${L + 34}" y="${y + 26}" class="lv">Fliege</text>`;
    return `<svg viewBox="0 0 320 ${y + 42}" role="img" aria-label="Vorfachaufbau ${esc(sp.title)}" class="leader v">${h}</svg>`;
  }

  function calc() {
    const h = +$("#tcHook").value, mat = $("#tcMat").value, type = $("#leaderType").value, x = xFor(h), row = X[x];
    const depth = +$("#tcDepth").value, len = +$("#tcLen").value, flies = +$("#tcFlies").value || 1, euro = $("#euroKind").value, dry = $("#dryKind").value;
    const rodFt = +$("#rodLen").value, rod = rodFt * .3048, rodTxt = `${String(rodFt).replace(".5", "′6″").replace(/^(\d+)$/, "$1 ft")} (${nf(rod, 2)} m)`;
    $("#hookVal").textContent = "#" + h;  $("#tcDepthV").textContent = nf(depth) + " m";
    $("#fldLen").classList.toggle("hidden", type !== "dry"); $("#fldDry").classList.toggle("hidden", type !== "dry"); $("#fldDepth").classList.toggle("hidden", type === "dry"); $("#fldFlies").classList.toggle("hidden", type === "dry"); $("#fldEuro").classList.toggle("hidden", type !== "euro"); $("#fldRod").classList.toggle("hidden", type !== "euro");
    $$("#tcFlies button").forEach(b => { b.disabled = type === "ind" && b.dataset.v === "3"; });
    let nflies = flies; if (type === "ind" && nflies > 2) { nflies = 2; setSeg("tcFlies", "2"); }
    const sp = spec(type, {row, len, depth, flies: nflies, mat, euro, rod, rodTxt, dry, x, hook: h});
    $("#tcLenV").textContent = cm(sp.tipLen || len) + " cm";
    const third = type === "dry" ? [cm(sp.tipLen) + " cm", "Tippet-Länge"] : type === "ind" ? [nf(sp.ind, 2) + " m", "Indikator–Fliege"] : [nf(sp.tipLen, 1) + " m", "Tippet-Länge"];
    $("#tcTiles").innerHTML = `<div><b>${nf(sp.total, 1)} m</b><span>${type === "euro" ? "Euro-Line bis Endfliege (2 × Rute)" : "Gesamtlänge Vorfach"}</span></div><div><b>${xOf(sp.tip || row[1])} · ${nf(sp.tip || row[1], 2)} mm</b><span>Tippet-Stärke · ca. ${lbOf(sp.tip || row[1])} lb</span></div><div><b>${esc(third[0])}</b><span>${esc(third[1])}</span></div><div><b>${sp.flies}</b><span>${sp.flies === 1 ? "Fliege" : "Fliegen"}</span></div>`;
    $("#leaderSvg").innerHTML = innerWidth < 700 ? svgV(sp) : svg(sp);
    const matches = ALL.filter(g => h >= Math.min(...g.hook) && h <= Math.max(...g.hook));
    $("#tcOut").innerHTML = `<h4>Teile und Material</h4><div class="cal-wrap"><table class="cmp"><thead><tr><th>Teil</th><th>Länge</th><th>Durchmesser · X · lb</th><th>Material</th></tr></thead><tbody>${sp.parts.map(p => p.kind === "ring" ? `<tr><td>Tippetring</td><td>–</td><td>${p.sz ? p.sz + " Ring" : "Ring"}</td><td>${esc(p.mat)}</td></tr>` : `<tr><td>${esc(p.n)}</td><td>${p.len >= 1 ? nf(p.len, 2) + " m" : cm(p.len) + " cm"}</td><td>${dTxt(p.d)}<br><small class="xlb">${xlbP(p)}</small></td><td>${esc(p.mat)}</td></tr>`).join("")}</tbody></table></div>
      <h4>Hinweise zu ${esc(sp.title)}</h4><ul class="mistakes">${sp.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>${sp.src ? `<p class="hint src">Quellen: ${sp.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p>` : ""}
      <p class="hint">Richtwerte, die je nach Rute, Gewässer und Hersteller abweichen. ${mat === "fc" ? "Fluorocarbon sinkt und ist fast unsichtbar: ideal für Nymphen." : "Nylon schwimmt: gut für Trockenfliegen."} Faustregel: Hakengröße ÷ 3 = X-Stärke.</p>
      <h4>Passt zu ${matches.length} Gruppen in #${h}</h4><div class="pillrow">${matches.slice(0, 14).map(g => `<button type="button" class="pill" data-open="${g.id}">${esc(g.de)}</button>`).join("")}${matches.length > 14 ? `<span class="hint">+ ${matches.length - 14} weitere</span>` : ""}</div>`;
    $("#hookVis").innerHTML = Object.keys(HOOKS).map(Number).sort((a, b) => b - a).map(s => `<span class="hk${s === h ? " cur" : ""}" data-h="${s}"><svg width="${Math.max(12, 70 / (s * .45 + 1))}" viewBox="0 0 40 60" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M10 6v34c0 11 6 16 14 16 9 0 12-7 12-14v-6"/></svg>${s}</span>`).join("");
  }
  $("#tipCalc").addEventListener("input", calc);
  let wasNarrow = innerWidth < 700; addEventListener("resize", () => { const n = innerWidth < 700; if (n !== wasNarrow) { wasNarrow = n; calc(); } });
  $("#tab-tip").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openGroup(b.dataset.open); const k = e.target.closest(".hk"); if (k) { $("#tcHook").value = k.dataset.h; calc(); } });
  calc();
})();

/* ---------- Bedingungen ---------- */
(function cond() {
  const T = $("#cdTemp");
  function act(t) {
    if (t < 4) return ["träge", "Sehr kalt: der Stoffwechsel ist stark gedrosselt, die Fische fressen kaum. Nur in der Tagesmitte, tiefe ruhige Gumpen, kleine Nymphen und Zuckmücken, sehr langsam.", "bad"];
    if (t < 10) return ["gedrosselt", "Kühl: Fische stehen tief und fressen verhalten. Nymphen und Zuckmücken-Muster nahe am Grund, besonders in der warmen Tagesmitte.", "warn"];
    if (t < 18) return ["optimal", "Bester Bereich (etwa 10–18 °C): Fische sind aktiv und fressen am Grund und an der Oberfläche. Alle Methoden sind möglich.", "good"];
    if (t < 20) return ["warm", "Grenzbereich: früh am Morgen fischen, schnelles, sauerstoffreiches Wasser suchen, Fische kurz drillen und schonend zurücksetzen. Äschen sind empfindlicher als Forellen, bei ihnen schon ab etwa 18 °C vorsichtig sein.", "warn"];
    return ["Angeln einstellen", "Zu warm: ab etwa 20 °C stehen Forellen unter Stress, der Sauerstoff wird knapp und die Sterblichkeit nach dem Drill steigt. Besser pausieren oder auf andere Arten ausweichen.", "bad"];
  }
  const INS = [["Winter-Steinfliegen, Nemouridae", 0, 8], ["Zuckmücken", 0, 26], ["Baetidae", 4, 16], ["Heptageniidae / Ephemerellidae", 10, 18], ["Grabende (Ephemera)", 9, 16], ["Köcherfliegen", 10, 24], ["Ameisen, Käfer", 12, 26], ["Caenidae / Tricos", 14, 26], ["Heuschrecken, Zikaden", 16, 26]];
  function render() {
    const t = +T.value; $("#cdTempV").textContent = t + " °C"; $("#cdMk").style.left = (t / 26 * 100) + "%";
    const [lbl, txt, cls] = act(t), color = $("#cdColor").value, wx = $("#cdWx").value;
    const colTxt = {klar: "Feines Vorfach (0,12–0,14 mm), natürliche Farben und kleinere Muster, vorsichtig anschleichen.", leicht: "Etwas größere Muster oder Beadheads, Standardvorfach. Gute Bedingungen für Nymphen.", trueb: "Große, dunkle oder kontrastreiche Muster (Woolly Bugger, San Juan Worm), ruhige Ufernähe, kräftigeres Tippet (ab 0,20 mm). Vorsicht beim Waten."}[color];
    const wxTxt = {sonne: "Früh und spät fischen, Schatten nutzen, lange feine Vorfächer; mittags Terrestrials und Tiefwasser-Nymphen.", bedeckt: "Gute Schlupfbedingungen – Eintagsfliegen (besonders Baetis) steigen oft. Trockenfliegen und Emerger probieren.", regen: "Baetis-Schlupf wahrscheinlich; Würmer werden ausgeschwemmt, Wurmmuster funktionieren oft.", wind: "Landinsekten wie Ameisen, Käfer und Hopper am Windufer anbieten; kürzeres, kräftigeres Vorfach."}[wx];
    const ins = INS.filter(([, a, b]) => t >= a && t <= b).map(([n]) => `<span class="chip">${esc(n)}</span>`).join(" ");
    $("#cdOut").innerHTML = `<article class="card-st ${cls}"><div class="reco-k">Forellenaktivität</div><h3>${esc(lbl)}</h3><p>${esc(txt)}</p></article>
      <div class="cards2"><article class="card-s"><h4>Aktive Insekten bei ${t} °C</h4><div class="chiprow">${ins}</div><button class="btn" type="button" data-go="now">Passende Gruppen anzeigen →</button></article>
      <article class="card-s"><h4>Wasserfarbe</h4><p>${esc(colTxt)}</p></article>
      ${wxTxt ? `<article class="card-s"><h4>Wetter</h4><p>${esc(wxTxt)}</p></article>` : ""}</div>
      <p class="hint">Richtwerte für Bach- und Regenbogenforelle; einzelne Gewässer und Arten weichen ab. Die Insekten-Spannen sind grobe Erfahrungswerte, entscheidend ist der Schlupf am Wasser.</p>`;
  }
  $("#condCalc").addEventListener("input", render); render();
  const FT = $("#fTemp");
  T.addEventListener("input", () => { if (FT.value !== T.value) { FT.value = T.value; FT.dispatchEvent(new Event("input", {bubbles: true})); } });
  FT.addEventListener("input", () => { if (T.value !== FT.value) { T.value = FT.value; render(); } });
  $("#tab-cond").addEventListener("click", e => { if (e.target.closest("[data-go]")) return; });
})();

/* ---------- Tab-Hook ---------- */
window.onTab = id => { if (id === "now" && window._renderFinder) _renderFinder(); };

document.addEventListener("click", e => { const b = e.target.closest("[data-scroll]"); if (b) { const el = document.getElementById(b.dataset.scroll); if (el) el.scrollIntoView({behavior: "smooth", block: "start"}); } });
