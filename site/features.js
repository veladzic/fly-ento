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
  const xlbP = p => (p.xTxt || xOf(p.d)) + (p.nolb ? "" : ` · ${p.lb || lbOf(p.d)} lb`);
  const ftS = f => (f % 1 ? nf(f, 1) : String(f)) + " ft";
  const lenS = p => p.unk ? "variabel" : p.len >= 1 ? nf(p.len, 1) + " m" : cm(p.len) + " cm";
  const XT = THICK.map(([d, lb, hk]) => [xOf(d), d, lb, hk]).concat(X.map(([x, d, lb, hk]) => [x + "X", d, lb, hk]));
  $("#xTable").innerHTML = `<thead><tr><th>Stärke</th><th>Durchmesser</th><th>Tragkraft Nylon</th><th>Fliegengrößen</th></tr></thead><tbody>${XT.map(([x, d, lb, hk]) => `<tr><td>${x}</td><td>${dTxt(d)}<br><small class="xlb">${inch(d)}</small></td><td>${num(lb)} lb<br><small class="xlb">${nf(lb / 2.2046, 1)} kg</small></td><td>${hk}</td></tr>`).join("")}</tbody><tfoot><tr><td colspan="4" class="hint">Durchmesser genormt: 0X = 0,011″, je X 0,001″ dünner. Tragkraft und Fliegengrößen aus der <a href="https://howtoflyfish.orvis.com/how-to-articles/tippet-chart/" target="_blank" rel="noopener">Orvis-Tippet-Tabelle</a> (SuperStrong-Nylon); andere Hersteller weichen ab, z. B. RIO Powerflex 4X 2,9 kg. Dicker als 0X nennt Orvis nur den Durchmesser; Cortland schreibt 01X = 0,012″, 02X = 0,013″, andere zählen anders.</td></tr></tfoot>`;
  const cm = m => Math.round(m * 100);
  const COL = {base: "var(--ink)", mid: "var(--water)", tip: "#B8791B", ind: "#D9542B", sight: "#C9A227", hv: "#5FA82B"};

  const SRC = {
    ctfMicro: ["Video: Micro Euro Nymphing (2026)", "https://www.youtube.com/watch?v=pvc_lJNaFN0"],
    ctfLong: ["Video: Euro Nymphing Long Line (2025)", "https://www.youtube.com/watch?v=ed6PqqY-y-Q"],
    harvey: ["Troutbitten: The George Harvey Leader Design (2019)", "https://troutbitten.com/2019/07/21/dry-fly-fishing-the-george-harvey-leader-design/"],
    orvisTip: ["Orvis: Tippet Chart", "https://howtoflyfish.orvis.com/how-to-articles/tippet-chart/"],
    orvisLen: ["Orvis: Vorfachlänge wählen", "https://howtoflyfish.orvis.com/choosing-equipment/equipment-articles/473-how-to-choose-the-right-leader-length"],
    orvisBlood: ["Orvis: Blutknoten", "https://howtoflyfish.orvis.com/fly-fishing-knots/blood-knot-animation"],
    orvisSurg: ["Orvis: Chirurgenknoten", "https://howtoflyfish.orvis.com/fly-fishing-knots/surgeon-s-knot-animation"],
    lcDry: ["LeaderCalc: Dead-Drift Dry", "https://globalflyfisher.com/leadercalc/leader/borger_dead_drift_dry"],
    lcAll: ["LeaderCalc: 4-Segment All-Purpose", "https://globalflyfisher.com/leadercalc/leader/schweitzer_4_segment_all_purpose"],
    lcInd: ["LeaderCalc: Simple Indicator", "https://globalflyfisher.com/leadercalc/leader/simple_indicator"],
    gffDesign: ["Global FlyFisher: Leader Design Principles", "https://globalflyfisher.com/fish-better/leader-design-principles"],
    kesel: ["G. Kesel, Fly Fisherman (2016)", "https://www.flyfisherman.com/editorial/modify-your-fly-leader/151707"],
    tbShot: ["Troutbitten: Split Shot vs Weighted Flies (2017)", "https://troutbitten.com/2017/01/26/split-shot-vs-weighted-flies/"],
    tbTwo: ["Troutbitten: Fish Two Flies (2018)", "https://troutbitten.com/2018/02/25/fifty-fly-fishing-tips-31-fish-two-flies/"],
    tbTags: ["Troutbitten: Tags and Trailers (2016)", "https://troutbitten.com/2016/03/18/tags-and-trailers/"],
    olsenMicro: ["Video: Mikro-Vorfach im Wettkampf (2025)", "https://www.youtube.com/watch?v=R5q7AQVf5bg"],
    tbIndy: ["Troutbitten: Your Indicator Is Too Big (2022)", "https://troutbitten.com/2022/11/11/your-indicator-is-too-big-2/"],
    rosen: ["Tom Rosenbauer bei MidCurrent (2017)", "https://midcurrent.com/?p=28279"],
    orvisDepth: ["Orvis: Indikator auf die richtige Tiefe", "https://howtoflyfish.orvis.com/video-lessons/advanced-intermediate-fly-fishing-lessons/4-indicators-and-dry-droppers/1401-10-how-to-set-your-indicator-to-the-correct-depth"],
    orvisStrike: ["Orvis: Bisse erkennen", "https://howtoflyfish.orvis.com/video-lessons/the-basics-of-fly-fishing/325-detecting-strikes"]
  };

  /* Aufbau je Vorfach-Typ: Teile mit Länge in m, Durchmesser in mm */
  function spec(type, o) {
    const mmTip = o.row[1], parts = [], notes = [], note = (t, s) => notes.push([t, s]);
    const ring = {n: "Tippetring", kind: "ring", len: 0, d: 0, sz: "2 mm", mat: "Tippetring 2 mm"};
    const IN = .0254, tMat = x => o.mat === "fc" ? `${x}X Fluorocarbon` : `${x}X weiches Nylon`;
    /* Trockenfliege und Indikator: Formeln mit höchstens 4 Knoten aus LeaderCalc (Global FlyFisher). Längen in Zoll, Durchmesser in Zoll. */
    const sec = (lenIn, dIn, c, n, extra = {}) => ({n, len: lenIn * IN, d: dIn * 25.4, nolb: true, c, mat: `Monofil ${inch(dIn * 25.4)} (${nf(dIn * 25.4, 2)} mm)`, ...extra});
    const chain = ps => ps.map(p => `${inch(p.d)} ${p.len >= 1 ? nf(p.len, 2) + " m" : cm(p.len) + " cm"}`).join(" → ");
    const KNOT = ps => { const j = ps.slice(1).filter((p, i) => ps[i].d - p.d > .0021 * 25.4).length;
      return `${j === 1 ? "Ein Übergang ist" : j + " Übergänge sind"} größer als 0,002″ (0,05 mm). Dort den Chirurgenknoten nehmen: Er verbindet auch sehr unterschiedliche Durchmesser und ist stark und schnell gebunden, aber nicht so glatt. Der Blutknoten ist nur für Stücke gedacht, die höchstens 0,002″ auseinanderliegen.`; };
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
      D.forEach((d, i) => parts.push(sec(L[i], d, i === 0 ? "base" : "mid", i === 0 ? `Basis ${inch(d * 25.4)}` : inch(d * 25.4))));
      const tl = L[L.length - 1] * IN;
      parts.push({n: `Tippet ${xT}X`, len: tl, d: dT, c: "tip", mat: tMat(xT), fly: true});
      const k = parts.length - 1;
      note("aufbau", `Aufbau ${ftS(ft)} (${nf(ft * .3048, 2)} m) für Schnurklasse ${WT[0]}–${WT[1]}: ${chain(parts)}. ${parts.length} Teile, ${k} Knoten.`);
      note("laenge", long ? `Lang: Als extrem lang gilt ein Vorfach von 1,5 × Rutenlänge, bei ${ftS(o.rodFt)} Rute also ${ftS(want)} (${nf(want * .3048, 2)} m).${ft < want - .01 ? ` Die Formel geht nur bis ${FMAX} ft, deshalb ${ftS(ft)}.` : ""} Lang fischen, wenn das Wasser flach, niedrig oder sehr klar ist.`
        : `Faustregel: Vorfach so lang wie die Rute, hier ${ftS(o.rodFt)}.${Math.abs(ft - want) > .01 ? ` Die Formel gibt es nur von ${FMIN} bis ${FMAX} ft, deshalb ${ftS(ft)}.` : ""} Bei flachem, niedrigem oder sehr klarem Wasser „Lang“ wählen.`);
      if (o.wt < WT[0] || o.wt > WT[1]) note("laenge", `Die Formel ist für Schnurklasse ${WT[0]}–${WT[1]} angegeben, nicht für Klasse ${o.wt}.`);
      else if (o.wt <= 3 || o.wt >= 6) note("laenge", `Für Klasse ${o.wt} passt nur ${min ? "Minimal" : "Allround"}: Minimal ist für Schnurklasse 1–5 angegeben, Allround für 4–7.`);
      note("aufbau", min ? "Gedacht für die frei treibende Trockenfliege (Dead Drift). Bei 3X bis 5X sind es nur drei Teile; für 6X und 7X kommt ein Zwischenstück 0,007″ dazu." : "Schnell gebunden und für fast jede Situation geeignet; laut Formel ein gutes Vorfach, um das Binden zu lernen.");
      note("knoten", KNOT(parts));
      if (xT !== o.x) note("tippet", `Für #${o.hook} ergibt die Regel ${o.x}X; die Formel geht von ${lo}X bis ${hi}X, deshalb ${xT}X.`);
      note("fischen", "Das Vorfach soll in S-Kurven landen, damit die Fliege dragfrei treibt. Dafür den Vorwärtswurf hart stoppen und die Rutenspitze danach Richtung Wasser sinken lassen.");
      note("tippet", `Tippet nach der Regel Hakengröße ÷ 3 = X (#${o.hook} → ${o.x}X). Eine Stufe dicker bei voluminösen Schaumstoff-Fliegen, damit sich das Vorfach nicht verdreht; feiner bei sehr klarem oder langsamem Wasser.`);
      note("laenge", "Eine andere Faustregel richtet die Länge nach dem Wasser statt nach der Rute: 3,7 m (12 ft) bei flachem, niedrigem oder sehr klarem Wasser, für scheue Forellen in extrem klarem Wasser 4,6 m (15 ft).");
      note("tippet", "Jeder Fliegenwechsel kostet etwa 10 cm (4″) Tippet. Ist es deutlich kürzer als in der Tabelle, ein neues Stück gleicher Stärke ansetzen.");
      if (o.mat === "fc") note("tippet", "Die Formel nimmt normales Monofil. Fluorocarbon ist dichter und sinkt schneller.");
      return {parts, flies: 1, knots: k, total: parts.reduce((s, p) => s + p.len, 0), tip: dT, tipLen: tl, notes, title: `Trockenfliege · ${min ? "Minimal" : "Allround"}`, rodFt: o.rodFt, wt: o.wt, line: `Fliegenschnur Klasse ${o.wt}`,
        t3: [cm(tl) + " cm", "Tippet-Länge"], src: [min ? SRC.lcDry : SRC.lcAll, SRC.gffDesign, SRC.orvisSurg, SRC.orvisBlood, SRC.orvisTip, SRC.orvisLen, SRC.harvey, SRC.kesel]};
    }
    if (type === "ind") {
      /* Simple indicator: 12 bis 14 ft, Längen in Zoll. Die kürzeste Länge, deren Mittelteil bis zur Tiefe reicht, höchstens 1,5 × Rutenlänge. */
      const IND = {12: [21, 103, 21], 12.5: [21, 107, 21], 13: [22, 111, 22], 13.5: [23, 116, 23], 14: [24, 120, 24]};
      const n = o.flies, D = o.depth * 1.5, maxFt = o.rodFt * 1.5, xT = 5;
      const reach = f => (IND[f][1] + IND[f][2]) * IN;
      const fit = [12, 12.5, 13, 13.5, 14].find(f => reach(f) >= D) || 14, cap = Math.max(12, Math.min(14, Math.floor(maxFt * 2 + 1e-9) / 2)), ft = Math.min(fit, cap);
      const [lb, lm, lt] = IND[ft], tip = lt * IN, mid = lm * IN, pos = D - tip;
      parts.push(sec(lb, .012, "base", "Basis 0,012″"));
      parts.push(sec(lm, .011, "mid", "Mittelteil 0,011″", {indOn: true, indAt: 1 - Math.min(mid, Math.max(0, pos)) / mid, indTxt: "● Indikator", fly: n === 2 ? "drop" : undefined}));
      parts.push({n: n === 2 ? "Tippet bis Endfliege" : "Tippet 5X", len: tip, d: X[5][1], c: "tip", mat: "5X Fluorocarbon", fly: true});
      const dist = Math.min(tip + mid, Math.max(tip, D));
      note("aufbau", `Aufbau ${ftS(ft)} (${nf(ft * .3048, 2)} m) für Schwimmschnur Klasse 5–6: ${chain(parts)} (Fluorocarbon). 3 Teile, 2 Knoten.`);
      note("laenge", fit > cap ? `Für diese Tiefe bräuchte es die ${ftS(fit).replace(" ", "-")}-Variante. Als extrem lang gilt aber schon ein Vorfach von 1,5 × Rutenlänge, bei ${ftS(o.rodFt)} Rute also ${ftS(maxFt)}; deshalb ${ftS(ft)}${maxFt < 12 ? ", die kürzeste Variante der Formel" : ""}.`
        : `Länge ${ftS(ft)}: die kürzeste Variante der Formel (12 bis 14 ft), die für diese Tiefe reicht. Als extrem lang gilt ein Vorfach von 1,5 × Rutenlänge, bei ${ftS(o.rodFt)} Rute also ${ftS(maxFt)}${maxFt < ft ? "; die Formel ist schon in der kürzesten Variante länger" : ""}.`);
      if (o.wt < 5 || o.wt > 6) note("laenge", `Die Formel ist für Schnurklasse 5–6 angegeben, nicht für Klasse ${o.wt}.`);
      note("tiefe", "Der Indikator sitzt irgendwo auf dem langen Mittelteil und wird für die Tiefe verschoben. Mit Tippetring oder Wirbel und einem Gummistopper darüber findet man nach einem Fang dieselbe Tiefe schnell wieder; dann sind es drei Knoten.");
      note("aufbau", "Die Formel wird besonders für schwebend angebotene Zuckmücken-, Egel- und Fischchenmuster empfohlen. Sie gibt nur 5X Fluorocarbon an" + (o.x !== 5 ? `; für #${o.hook} ergäbe die Regel ${o.x}X.` : "."));
      note("tiefe", `Abstand Indikator – untere Fliege: Startwert 1,5 × Wassertiefe, hier ${nf(D, 2)} m. In schneller Strömung mehr (bis 2 ×), in sehr langsamem Wasser weniger (etwa 1 × bis 1,25 ×). Solche Regeln sind nur ein Startpunkt.`);
      note("tiefe", pos < .03 ? `Flacher geht es mit dieser Formel nicht: Indikator ganz unten auf den Mittelteil, direkt über den Knoten zum Tippet (${cm(tip)} cm über der Fliege).`
        : pos > mid ? `So tief reicht es nicht: Mit dem Indikator ganz oben auf dem Mittelteil sind es ${nf(tip + mid, 2)} m. Dafür ein längeres Tippet ansetzen.`
        : `Dafür den Indikator ${cm(pos)} cm über den Knoten Mittelteil–Tippet schieben.`);
      note("fliegen", n === 2 ? "Zwei Fliegen: Den Knoten Mittelteil–Tippet als doppelten Chirurgenknoten binden und ein Ende als Seitenarm von 10–15 cm (4–6″) stehen lassen. So bleibt es bei zwei Knoten, und die Fliegen hängen gut 50 cm auseinander."
        : "Für eine zweite Fliege den Knoten Mittelteil–Tippet als doppelten Chirurgenknoten binden und ein Ende als Seitenarm von 10–15 cm stehen lassen; das kostet keinen zusätzlichen Knoten.");
      note("knoten", KNOT(parts));
      note("fliegen", "Blei, wenn die Fliegen nicht schwer genug sind: ein einzelnes kleines Schrot etwa 10–13 cm (4–5″) über der Endfliege, oder zwei verteilte Bleie, etwa 20 cm (8″) über der ersten Fliege.");
      note("fischen", "Biss: Der Indikator soll so schnell treiben wie Schaum und Blasen. Stockt er, taucht er ab oder zieht er seitlich weg, anschlagen; es kann auch der Grund sein.");
      note("tiefe", "Indikator so klein wie möglich wählen: gerade groß genug, dass er Fliegen und Blei trägt.");
      return {parts, flies: n, knots: parts.length - 1, total: parts.reduce((s, p) => s + p.len, 0), ind: dist, tip: X[xT][1], tipLen: tip, notes,
        title: "Indikator-Nymphe", line: `Fliegenschnur Klasse ${o.wt}`, rodFt: o.rodFt, wt: o.wt,
        src: [SRC.lcInd, SRC.gffDesign, SRC.orvisSurg, SRC.rosen, SRC.orvisDepth, SRC.tbShot, SRC.tbTwo, SRC.tbTags, SRC.orvisStrike, SRC.tbIndy]};
    }
    /* Euronymphe: Micro und Long Line. Belege: zwei Lehrvideos (SRC.ctfMicro, SRC.ctfLong), Texte bewusst ohne Namen und Zeitmarken. */
    const n = o.flies;
    if (o.euro === "long") {
      /* Long Line: Hi-Viz 0,31 mm → Maxima 0,25 mm (ca. 3 ft) → Sighter 0,23 mm → Tippetring 2 mm → Tippet */
      const xT = Math.min(7, Math.max(4, o.x)), dT = X[xT][1], FIRST = 66 * IN, GAP = 23 * IN, tipLen = FIRST + (n - 1) * GAP;
      parts.push({n: "Hi-Viz 0,31 mm", len: 1.5, unk: true, d: .31, lb: 10, c: "hv", mat: "Hi-Viz-Monofil mit wenig Memory, z. B. Amnesia 10 lb (0,31 mm)"});
      parts.push({n: "Maxima 0,25 mm", len: 36 * IN, d: .25, nolb: true, c: "mid", mat: "Maxima klar oder grün, 0,25 mm, etwa 3 ft (91 cm)"});
      parts.push({n: "Sighter 0,23 mm", len: .6, unk: true, d: .23, lb: 8, c: "sight", mat: "Zweifarbiger Sighter 0,23 mm (0,009″, 8 lb), z. B. Cortland Tricolor"});
      parts.push({...ring, mat: "Tippetring ca. 2 mm, je kleiner, desto besser; unterwegs geht auch eine Perfection-Schlaufe"});
      for (let i = 1; i <= n; i++) parts.push({
        n: n === 1 ? "Tippet bis Fliege" : i === 1 ? "Bis 1. Fliege" : i === n ? "Bis Endfliege" : `Bis ${i}. Fliege`,
        short: n === 1 ? "Tippet" : i === n ? "Endfliege" : `${i}. Fliege`,
        len: i === 1 ? FIRST : GAP, d: dT, c: "tip", fly: i === n ? true : "drop",
        mat: i === 1 ? `${tMat(xT)}, 1,7 m (5½ ft)` : `${tMat(xT)}, 56–61 cm (22–24″), Seitenarm am Tippetring`});
      note("aufbau", "Aufbau: Hi-Viz-Monofil mit wenig Memory, z. B. Amnesia 10 lb (0,31 mm), dann klares oder grünes Maxima 0,25 mm, etwa 3 ft, das ist ungefähr Brustmitte bis ausgestreckte Hand, dann ein zweifarbiger Sighter 0,23 mm (8 lb, 0,009″), alles mit Blutknoten, dann ein Tippetring von etwa 2 mm.");
      note("aufbau", "Die Längen von Hi-Viz-Basis und Sighter sind variabel; in der Grafik sind beide gestrichelt.");
      note("aufbau", "Vorfach-Material nach Durchmesser in Millimeter vergleichen; die Tragkraft sagt darüber am wenigsten aus.");
      note("tippet", "Unterwegs geht statt Ring eine Perfection-Schlaufe. Das Tippet nie stärker als der Sighter: an einen 8-lb-Sighter höchstens 4X, und das nur beim schweren Jiggen. Überstehende Knotenenden abschneiden, sie wirken im Wind wie ein Segel.");
      note("tippet", `Tippet: meist 5X–6X, je nach Gewässer auch 4X oder 7X; Fluorocarbon wegen der Abriebfestigkeit. Hier ${xT}X nach der Regel Hakengröße ÷ 3 (#${o.hook}), begrenzt auf 4X–7X.`);
      note("fliegen", "Vom Ring bis zur ersten Fliege 4–6 ft, meist 5½ ft (1,7 m), dann 22–24″ (56–61 cm) zwischen den Fliegen, durchgehend in derselben Stärke. Für große Fische die Seitenarme an Tippetringe binden; ein doppelter Chirurgenknoten reißt deutlich öfter.");
      note("fliegen", "Zwei oder drei Fliegen: Mit drei verteilt sich das Gewicht, mehrere Wassertiefen werden abgefischt und der Sighter steht auf Distanz ruhiger. Oft haben alle drei ähnliche Perlen um 3 mm; fressen die Fische höher, kommt die schwerste nach unten und die leichteste nach oben.");
      note("fischen", "Einsatz: zwei bis drei Fliegen auf Distanz, oft drei Rutenlängen weit, mit dem belgischen Wurf (Ovalwurf) bis etwa 35 ft (gut 10 m). Dasselbe Vorfach taugt auch zum Jiggen, für die Trockenfliege und am Indikator.");
      note("laenge", "Rute: 10′8″ bis 11′2″, mit genug Kraft für 30–35 ft und schneller Erholung. Mit 5X darf der Anschlag kräftiger sein als mit 6X oder 7X.");
      note("fliegen", "Anzahl erlaubter Fliegen und Beschwerung vorher in der Gewässerordnung prüfen.");
      return {parts, flies: n, total: tipLen, tip: dT, tipLen, notes, title: "Euronymphe Long Line", line: "Schnur",
        t1: [nf(tipLen, 1) + " m", "Ring bis Endfliege"], t3: [nf(FIRST, 1) + " m", n === 1 ? "Ring bis Fliege" : "Ring bis 1. Fliege"], src: [SRC.ctfLong]};
    }
    /* Micro: ein Stück Hi-Viz 0,14 mm (zugleich Sighter) → Blutknoten → 6X–8X Tippet → eine Fliege */
    const xT = Math.min(8, Math.max(6, o.x)), dT = X[xT][1], LEAD = 14 * 12 * IN, TIP = .9;
    parts.push({n: "Hi-Viz 0,14 mm, ein Stück", short: "Hi-Viz 0,14 mm", len: LEAD, d: .14, xTxt: "ca. 5½X", nolb: true, c: "sight", mat: "Hi-Viz-Monofil 0,14 mm (etwa 5½X), z. B. Pezon & Michel; gleich dick, zugleich Sighter. Etwa 4,3 m (14 ft), auch länger"});
    if (n === 1) parts.push({n: "Tippet bis Fliege", short: "Tippet", len: TIP, d: dT, c: "tip", fly: true, mat: `${tMat(xT)}, mit Blutknoten angeknotet, etwa 90 cm (knapp 3 ft)`});
    else parts.push({n: "Bis Seitenarm", short: "1. Fliege", len: TIP, unk: true, d: dT, c: "tip", fly: "drop", mat: `${tMat(xT)}, mit Blutknoten angeknotet, Länge variabel`},
      {n: "Bis Endfliege", short: "Endfliege", len: .5, d: dT, c: "tip", fly: true, mat: `${tMat(xT)}, 50 cm (20″); Seitenarm 10–15 cm aus doppeltem Chirurgenknoten`});
    note("aufbau", "Aufbau: ein gleich dickes Stück Hi-Viz-Monofil um 0,14 mm (etwa 5½X), ohne Verjüngung. Es ist zugleich der Sighter; bei Bedarf mit einem Stift markieren. Mit Blutknoten ans Tippet, eine Fliege etwa 2½–3 ft (gut 90 cm) darunter, je nach Wasser auch deutlich kürzer.");
    note("laenge", "Länge: etwa 4,3 m (14 ft) an einer kleinen Schlaufe in der Schnur. Man kann das dünne Stück auch an den Tippetring eines dickeren Vorfachs knoten und reichlich davon nehmen: Verheddert sich etwas, wird einfach zurückgeschnitten, statt das ganze Vorfach zu tauschen.");
    note("fischen", "Nachteil: Im Drill hat man die dünne Schnur in der Hand; sie kann einschneiden und ist schwer zu greifen.");
    note("aufbau", "Leichter zu handhaben, gut für den Einstieg: Hi-Viz 0,20 mm (0,008″), dann etwa 46 cm (18″) zweifarbiger Sighter 0,18 mm (0,007″), z. B. Cortland Tricolor mit Schwarz in der Mitte, dann 6X oder 7X.");
    note("tippet", `Tippet: 6X bis 8X, hier ${xT}X nach der Regel Hakengröße ÷ 3 (#${o.hook}), begrenzt auf diesen Bereich. Mit so dünnem Tippet sanfter anschlagen als beim Long Line, sonst reißen die Fliegen ab. Dazu dünndrahtige Haken, teils Trockenfliegenhaken; biegen sie auf, ist das Tippet zu dick für den Draht.`);
    note("fliegen", "Fliegen etwa #14–22, Perlen meist 3 mm und leichter.");
    note("fliegen", "Eine oder zwei Fliegen: Bei gleichmäßiger Strömung gehen zwei und man kann weiter weg präsentieren, bei verwirbelter Strömung besser eine Fliege auf engem Kontakt. Bei starkem Wind steht der Sighter mit längerem Tippet und zwei Fliegen ruhiger." + (n === 2 ? " Mit zwei Fliegen ist das Tippet bis zur oberen Fliege variabel; die beiden Fliegen hängen 50 cm (20″) auseinander, wie es im Wettkampf Regel ist. Die obere Fliege kommt an einen Seitenarm von 10–15 cm (4–6″), gebunden als doppelter Chirurgenknoten." : ""));
    note("laenge", "Rute: meist Klasse 2 bis 3, mit schneller Erholung und genug Nachgiebigkeit, damit das dünne Tippet beim Anschlag hält.");
    note("aufbau", "4X-Material gilt als Allround-Micro, echtes Micro ist 5½X bis 6X. An 4X lässt sich noch 5X-Tippet fischen.");
    note("fliegen", "Anzahl erlaubter Fliegen und Beschwerung vorher in der Gewässerordnung prüfen.");
    return {parts, flies: n, total: LEAD + TIP, tip: dT, tipLen: TIP, notes, title: "Euronymphe Micro", line: "Schnur, Micro-Schlaufe",
      t1: n === 1 ? [nf(LEAD + TIP, 1) + " m", "Vorfach bis Fliege"] : [nf(LEAD, 1) + " m", "Hi-Viz-Stück"],
      t3: n === 1 ? [cm(TIP) + " cm", "Tippet bis Fliege"] : ["50 cm", "Abstand der Fliegen"], src: n === 1 ? [SRC.ctfMicro] : [SRC.ctfMicro, SRC.olsenMicro, SRC.tbTags]};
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
      if (p.indOn) { indX = x + w * Math.min(.96, Math.max(.04, p.indAt ?? .4)); h += `<circle cx="${indX}" cy="64" r="9" fill="${COL.ind}" stroke="#fff" stroke-width="2"/><text x="${indX}" y="12" text-anchor="middle" class="lt" style="fill:${COL.ind}">Indikator</text>`; }
      if (p.fly === "drop") { const dx = x + w - 4; h += `<path d="M${dx} 64v28" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${dx - 4} 92v8c0 6 8 6 8 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`; }
      if (p.drops && p.drops > 1) { const dx = x + w * .5; h += `<path d="M${dx} 64v28" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${dx - 4} 92v8c0 6 8 6 8 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`; }
      x += w;
    });
    h += `<path d="M${x + 4} 54v26c0 9 6 12 11 12 6 0 9-4 9-10v-4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><text x="${x + 14}" y="132" text-anchor="middle" class="lt2">Fliege</text>`;
    let Y = 140;
    if (indX != null && sp.ind) {
      const fx = x + 15, a = Math.min(indX, fx), b = Math.max(indX, fx);
      h += `<path d="M${indX} ${Y}v14M${fx} ${Y}v14M${a} ${Y + 7}H${b}" stroke="${COL.ind}" stroke-width="1.5" fill="none"/><text x="${(a + b) / 2}" y="${Y + 26}" text-anchor="middle" class="lt" style="fill:${COL.ind}">${nf(sp.ind, 2)} m Indikator bis ${sp.flies === 2 ? "Endfliege" : "Fliege"}</text>`;
      Y += 36;
    }
    if (rodM) {
      const rw = rodM / span * WF;
      h += `<line x1="${pad}" y1="${Y + 8}" x2="${pad + rw}" y2="${Y + 8}" stroke="#8A948E" stroke-width="5" stroke-linecap="round"/><text x="${pad}" y="${Y + 28}" class="lt2">Rute ${ftS(sp.rodFt)} (${nf(rodM, 2)} m) · Schnurklasse ${sp.wt} · Vorfach ${nf(total, 2)} m</text>`;
      Y += 36;
    }
    return `<svg viewBox="0 0 ${VW} ${Y}" role="img" aria-label="Vorfachaufbau ${esc(sp.title)}" class="leader">${h}</svg>`;
  }

  /* Hochkant fürs Handy: Schnur oben, Fliege unten, Beschriftung groß daneben. */
  function svgV(sp) {
    const L = 30, T = 4, drawn = sp.parts.filter(p => p.len > 0), total = drawn.reduce((s, p) => s + p.len, 0);
    const hook = (x, y) => `<path d="M${x} ${y}l-14 10" stroke="${COL.tip}" stroke-width="2" fill="none"/><path d="M${x - 14} ${y + 10}v8c0 7-9 7-9 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    let y = 30, h = `<text x="${L + 22}" y="${T + 14}" class="lv2">↑ ${esc(sp.line || "Fliegenschnur")}</text><line x1="${L}" y1="${T}" x2="${L}" y2="${y}" stroke="#C9CFC6" stroke-width="5" stroke-linecap="round"/>`;
    sp.parts.forEach(p => {
      if (p.kind === "ring") { h += `<circle cx="${L}" cy="${y + 10}" r="6" fill="#fff" stroke="#6B7570" stroke-width="2.5"/><text x="${L + 22}" y="${y + 15}" class="lv2">Tippetring${p.sz ? " " + p.sz : ""}</text>`; y += 22; return; }
      const sh = Math.max((p.indOn ? 130 : 60) + (p.drops || 0) * 30, p.len / total * 170), fr = Math.min(1, Math.max(0, p.indAt ?? 0)), m = p.indOn ? (fr <= .5 ? y + sh - 40 : y + 30) : y + sh / 2;
      h += `<line x1="${L}" y1="${y}" x2="${L}" y2="${y + sh}" stroke="${COL[p.c]}" stroke-width="${Math.max(2.5, p.d * 14)}" stroke-linecap="round"${p.unk ? ' stroke-dasharray="10 8"' : ""}/>`;
      h += `<text x="${L + 22}" y="${m - 10}" class="lv">${esc(p.n)}</text><text x="${L + 22}" y="${m + 8}" class="lv2">${lenS(p)} · ${dTxt(p.d)}</text><text x="${L + 22}" y="${m + 26}" class="lv3">${xlbP(p)}</text>`;
      if (p.indOn) { const cy = y + 14 + (sh - 28) * fr; h += `<circle cx="${L}" cy="${cy}" r="10" fill="${COL.ind}" stroke="#fff" stroke-width="2"/><text x="${L + 22}" y="${cy + 5}" class="lv" style="fill:${COL.ind}">${p.indTxt || "● Indikator"}${sp.ind ? ` · ${nf(sp.ind, 2)} m bis ${sp.flies === 2 ? "Endfliege" : "Fliege"}` : ""}</text>`; }
      if (p.drops && p.drops > 1) h += hook(L, y + sh * .3);
      if (p.fly === "drop") h += hook(L, y + sh - 12);
      y += sh;
    });
    h += `<path d="M${L} ${y}v18c0 11 7 15 13 15 8 0 11-6 11-12v-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><text x="${L + 34}" y="${y + 26}" class="lv">Fliege</text>`;
    let Y = y + 42;
    if (sp.rodFt) {
      /* Vorfach und Rute als Balken im selben Maßstab */
      const rodM = sp.rodFt * .3048, k = 292 / Math.max(total, rodM);
      h += `<text x="10" y="${Y + 14}" class="lv2">Vorfach ${nf(total, 2)} m</text><line x1="12" y1="${Y + 26}" x2="${12 + total * k}" y2="${Y + 26}" stroke="${COL.mid}" stroke-width="5" stroke-linecap="round"/>`;
      h += `<text x="10" y="${Y + 52}" class="lv2">Rute ${ftS(sp.rodFt)} (${nf(rodM, 2)} m) · Klasse ${sp.wt}</text><line x1="12" y1="${Y + 64}" x2="${12 + rodM * k}" y2="${Y + 64}" stroke="#8A948E" stroke-width="5" stroke-linecap="round"/>`;
      Y += 78;
    }
    return `<svg viewBox="0 0 320 ${Y}" role="img" aria-label="Vorfachaufbau ${esc(sp.title)}" class="leader v">${h}</svg>`;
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
    const third = sp.t3 || (type === "dry" ? [cm(sp.tipLen) + " cm", "Tippet-Länge"] : [nf(sp.ind, 2) + " m", sp.flies === 2 ? "Indikator bis Endfliege" : "Indikator bis Fliege"]), tipD = sp.tip || row[1];
    $("#tcTiles").innerHTML = `<div><b>${xOf(tipD)} · ${nf(tipD, 2)} mm</b><span>Tippet</span></div><div><b>${esc(third[0])}</b><span>${esc(third[1])}</span></div>`;
    $("#leaderSvg").innerHTML = innerWidth < 700 ? svgV(sp) : svg(sp);
    const matches = ALL.filter(g => h >= Math.min(...g.hook) && h <= Math.max(...g.hook));
    /* Hinweise nach Thema; der Kasten bleibt beim Neuberechnen offen, wenn er offen war. */
    const TOPICS = [["aufbau", "Aufbau"], ["laenge", "Länge und Rute"], ["tippet", "Tippet"], ["knoten", "Knoten"], ["tiefe", "Tiefe und Indikator"], ["fliegen", "Fliegen und Blei"], ["fischen", "Beim Fischen"]];
    const notesOpen = $("#tcOut details.lnotes")?.open;
    const notesHtml = TOPICS.map(([k, t]) => { const ns = sp.notes.filter(n => n[0] === k); return ns.length ? `<h5>${t}</h5><ul class="mistakes">${ns.map(n => `<li>${esc(n[1])}</li>`).join("")}</ul>` : ""; }).join("");
    $("#tcOut").innerHTML = `<h4>Teile und Material</h4><div class="cal-wrap"><table class="cmp"><thead><tr><th>Teil</th><th>Länge</th><th>Durchmesser · X · lb</th><th>Material</th></tr></thead><tbody>${sp.parts.map(p => p.kind === "ring" ? `<tr><td>Tippetring</td><td>–</td><td>${p.sz ? p.sz + " Ring" : "Ring"}</td><td>${esc(p.mat)}</td></tr>` : `<tr><td>${esc(p.n)}</td><td>${p.unk ? "variabel" : p.len >= 1 ? nf(p.len, 2) + " m" : cm(p.len) + " cm"}</td><td>${dTxt(p.d)}<br><small class="xlb">${xlbP(p)}</small></td><td>${esc(p.mat)}</td></tr>`).join("")}</tbody></table></div>
      <details class="gl lnotes"${notesOpen ? " open" : ""}><summary>Hinweise zu ${esc(sp.title)}<span class="chip">${sp.notes.length}</span></summary><div class="lnotes-in">${notesHtml}</div></details>${sp.src ? `<p class="hint src">Quellen: ${sp.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p>` : ""}
      <p class="hint">Richtwerte, die je nach Rute, Gewässer und Hersteller abweichen. ${mat === "fc" ? "Fluorocarbon sinkt und ist fast unsichtbar: ideal für Nymphen." : "Nylon schwimmt: gut für Trockenfliegen."} Faustregel: Hakengröße ÷ 3 = X-Stärke.</p>
      <h4>Passt zu ${matches.length} Gruppen in #${h}</h4><div class="pillrow">${matches.slice(0, 14).map(g => `<button type="button" class="pill" data-open="${g.id}">${esc(g.de)}</button>`).join("")}${matches.length > 14 ? `<span class="hint">+ ${matches.length - 14} weitere</span>` : ""}</div>`;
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
