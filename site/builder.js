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
  const WEIGHTS = { light: "Leicht", med: "Mittel", heavy: "Schwer" };
  const STYLES = {
    hackle: { collar: "Kragen (Catskill)", palmered: "Gepalmert (über den Körper)", legs: "Gummibeine (abstehend)", bugs: "Käfer-/Ameisenbeine (gegliedert)", knot: "Heuschreckenbeine (geknotet)" },
    body: { normal: "Normal (verjüngt)", ant: "Ameise (zwei Segmente)", beetle: "Käfer (Rückenschild)", hump: "Buckel (Rehhaar, Humpy)", foam: "Schaumstoff-Körper (Chernobyl)", ball: "Kugel (Glo Bug)", worm: "Wurm (lang, ragt über den Bogen)", scud: "Flohkrebs (Rückenschild)", isopod: "Bachassel (oval, Rückenschild)" },
    hook: { blacknickel: "Black Nickel (dunkel, wie Fulling Mill)", bronze: "Bronze", nickel: "Vernickelt (hell)" },
    wing: { upright: "Aufrecht", tent: "Dachförmig (Köcherfliege)", spent: "Ausgebreitet (Spinner)", post: "Pfosten", parachute: "Parachute", streamer: "Streamer-Flügel", wound: "Kragen aus Flügelmaterial" },
  };
  const SHELLED = new Set(["beetle", "hump", "foam", "scud", "isopod"]);
  const LENS = { short: "Kurz", med: "Mittel", long: "Lang", xlong: "Sehr lang" };
  const TYPE_COL = { dry: ["#FBF0D9", "#7A4E12"], nymph: ["#E4EEF1", "#1E5F74"], streamer: ["#EDE9F6", "#4F3D86"] };
  const colorSet = type => type === "bead" ? ["gold", "silver", "copper", "black", "orange", "red"]
    : type === "rib" ? ["gold", "silver", "copper", "red", "black"]
    : type === "hackle" ? ["grizzly", "brown", "olive", "black", "gray", "cream", "white"]
    : (type === "thread" || type === "head") ? ["black", "white", "olive", "brown", "tan", "gray", "red", "orange"]
    : ["black", "olive", "brown", "tan", "cream", "white", "gray", "peacock", "red", "orange", "chartreuse", "yellow", "pink", "gold", "silver", "copper"];

  /* ---------- Zustand ---------- */
  let st = { view: "catalog", filter: "all", q: "", lim: 24, flyId: null, build: null, name: "", mode: "2d", step: 0, open: new Set(["body"]), shop: false, toast: "" };
  let saved = store.get("flyento.builds", []);
  const persistSaved = () => store.set("flyento.builds", saved.slice(0, 40));
  const persistScratch = () => { if (st.build && st.build.custom) store.set("flyento.scratch", { build: st.build, name: st.name }); };

  function defaultSlot(type, flyType) {
    const d = {
      bead: { material: "tungsten", color: "gold" }, hook: { material: flyType === "dry" ? "dry" : flyType === "streamer" ? "streamer" : "nymph", size: 14 },
      thread: { material: "8/0", color: "brown" }, weight: { material: "lead", weight: "med" }, tail: { material: "hacklefib", color: "brown" },
      body: { material: "dubbing_syn", color: "olive" }, rib: { material: "copperw", color: "copper" }, thorax: { material: "peacock", color: "peacock" },
      hackle: { material: "rooster", color: "brown", style: "collar", hackLen: "med", hackSweep: 18 }, wing: { material: "elk", color: "tan", style: "tent" },
      head: { material: "thread", color: "brown" },
    }[type];
    return { type, ...d };
  }
  function makeScratch() {
    const slots = FB.SLOT_ORDER.map(t => { const s = defaultSlot(t, "nymph"); if (FB.SLOT_DEFS[t].optional && !["tail", "head"].includes(t)) s.enabled = false; return s; });
    return { id: "scratch", custom: true, slots };
  }
  const slotOf = (b, t) => b.slots.find(s => s.type === t);
  const isOn = s => s && s.enabled !== false;
  const flyType = () => { const f = st.flyId && FLY(st.flyId); if (f) return f.type; const h = slotOf(st.build, "hook"); return h ? (h.material === "dry" ? "dry" : h.material === "streamer" ? "streamer" : "nymph") : "nymph"; };

  /* ---------- Hilfen ---------- */
  const beadMm = size => size >= 20 ? 1.5 : size === 18 ? 2.0 : size === 16 ? 2.3 : size === 14 ? 2.8 : size === 12 ? 3.3 : size === 10 ? 3.8 : size === 8 ? 4.0 : size === 6 ? 4.6 : 5.5;
  const wireMm = size => size >= 18 ? ".010″ (0,25 mm)" : size >= 12 ? ".015″ (0,38 mm)" : size >= 8 ? ".020″ (0,50 mm)" : ".025″ (0,65 mm)";
  const partText = s => {
    const def = FB.SLOT_DEFS[s.type], m = MAT(s.type, s.material), c = s.color && COLOR(s.color), a = [];
    if (m) a.push(m.n); if (def.color && c) a.push(c.n);
    if (def.size && s.size) a.push("#" + s.size);
    if (def.weight && s.weight) a.push(WEIGHTS[s.weight] || s.weight);
    if (s.style && !(s.type === "body" && s.style === "normal") && !(s.type === "hook" && s.style === "blacknickel")) a.push((STYLES[s.type] || {})[s.style] || s.style);
    if (s.type === "body" && s.shell && SHELLED.has(s.style)) { const sc = COLOR(s.shell); if (sc) a.push("Rücken: " + sc.n); }
    return a.join(" · ");
  };
  function warnings() {
    const b = st.build, w = [], get = t => slotOf(b, t), on = s => isOn(s);
    const ft = flyType(), bead = get("bead"), weight = get("weight"), hook = get("hook"), hackle = get("hackle"), thread = get("thread"), wing = get("wing");
    if (ft === "dry" && on(weight)) w.push("Beschwerung an einer Trockenfliege: Sie schwimmt dann nicht mehr.");
    if (ft === "dry" && on(bead)) w.push("Eine Perle zieht eine Trockenfliege unter Wasser.");
    if (on(bead) && hook && hook.size >= 18 && bead.material === "tungsten") w.push("Perle ist für Hakengröße #" + hook.size + " sehr groß; eher Perlen unter 2 mm verwenden.");
    if (on(hackle) && hackle.material === "cdc" && thread && thread.material === "140d") w.push("140-Denier-Faden zerdrückt empfindliches CDC. Feineren Faden wählen.");
    if (hook && hook.material === "dry" && (on(weight) && weight.material === "dumbbell" || (on(bead) && bead.material === "tungsten"))) w.push("Ein leichter Trockenhaken ist für Beschwerung zu schwach und kann sich aufbiegen.");
    if (hook && hook.material === "streamer" && hook.size >= 14) w.push("Streamerhaken in Größe #" + hook.size + " ist sehr klein; üblich sind #2 bis #10.");
    if (hook && hook.material === "dry" && hook.size <= 8 && !on(wing)) w.push("Große Trockenfliegen schwimmen besser mit Flügel oder Hechel aus Haar.");
    if (on(wing) && wing.style === "streamer" && ft !== "streamer") w.push("Der lange Streamer-Flügel passt eher zu Streamern.");
    if (ft === "streamer" && thread && thread.material === "8/0") w.push("8/0-Faden reißt bei Rehhaar und Streamern leicht. 6/0 oder 140 Denier ist stabiler.");
    return w;
  }
  const atlasFor = id => window.atlasRowFor ? atlasRowFor(id) : null;

  /* ---------- Katalog ---------- */
  function catalogHtml() {
    const q = st.q.trim().toLowerCase();
    const list = FB.FLIES.filter(f => (st.filter === "all" || f.type === st.filter) && (!q || (f.name + " " + f.tag).toLowerCase().includes(q)));
    const chips = [["all", "Alle"], ["dry", "Trockenfliegen"], ["nymph", "Nymphen"], ["streamer", "Streamer"]].map(([k, n]) => `<button type="button" class="chip-btn ${st.filter === k ? "on" : ""}" data-bf="${k}">${n}</button>`).join("");
    const cards = list.slice(0, st.lim).map(f => { const c = TYPE_COL[f.type]; return `<button type="button" class="bcard" data-fly="${f.id}"><span class="bthumb" data-thumb="${f.id}"></span><span class="bname">${E(f.name)}</span><span class="bmeta"><span class="btag" style="background:${c[0]};color:${c[1]}">${FB.TYPES[f.type]}</span><span class="bdiff">${FB.DIFF[f.diff]}</span></span><span class="bsub">${E(f.tag)}</span></button>`; }).join("");
    return `<div class="filterbar"><div class="fb-row"><label class="sr" for="bQ">Muster suchen</label><input type="search" id="bQ" placeholder="Muster suchen, zum Beispiel Adams oder Bugger …" value="${E(st.q)}"></div><div class="fb-row pillrow">${chips}</div></div>
      <p class="hint">${list.length} Muster. Tippe eins an, um es anzupassen, oder starte mit einer leeren Fliege.</p>
      <div class="bgrid"><button type="button" class="bcard bnew" data-new="1"><span class="bplus">+</span><span class="bname">Eigene Fliege bauen</span><span class="bsub">Starte bei null und setze Haken, Körper, Hechel und Flügel selbst zusammen.</span></button>${cards}</div>${list.length > st.lim ? `<button type="button" class="btn more-btn" data-bmore="1">Weitere ${Math.min(24, list.length - st.lim)} Muster anzeigen (${list.length - st.lim} übrig)</button>` : ""}`;
  }
  let thumbObs = null;
  function paintThumbs() {
    const els = host.querySelectorAll("[data-thumb]:not([data-done])"); if (!els.length) return;
    const draw = el => { const f = FLY(el.dataset.thumb); if (!f) return; el.dataset.done = "1"; el.innerHTML = FBDraw.render({ slots: f.slots }, { uid: "t" + f.id, q: 0.35 }); };
    if (!("IntersectionObserver" in window)) { els.forEach(draw); return; }
    if (thumbObs) thumbObs.disconnect();
    thumbObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { draw(e.target); thumbObs.unobserve(e.target); } }), { rootMargin: "300px" });
    els.forEach(el => thumbObs.observe(el));
  }

  /* ---------- Baukasten ---------- */
  function editorRow(t) {
    const def = FB.SLOT_DEFS[t], s = slotOf(st.build, t), open = st.open.has(t);
    if (!s) return `<div class="bslot off"><div class="bsum"><span class="bsw" style="background:#E3E8E2"></span><span class="bsl"><b>${def.n}</b><small>Nicht dabei</small></span><button type="button" class="btn sm2" data-add="${t}">Hinzufügen</button></div></div>`;
    const on = isOn(s), c = def.color && s.color ? COLOR(s.color) : null;
    const sw = c ? `<span class="bsw" style="background:${c.barred ? "repeating-linear-gradient(45deg,#d8d8d8 0 3px,#3a3a3a 3px 6px)" : c.hex}"></span>` : `<span class="bsw" style="background:#9aa1a8"></span>`;
    const toggle = def.optional ? `<label class="bsw-on" title="${on ? "Ausschalten" : "Einschalten"}"><input type="checkbox" data-on="${t}" ${on ? "checked" : ""}><span>${on ? "An" : "Aus"}</span></label>` : "";
    let body = "";
    if (on) {
      const mats = FB.MATERIALS[t] || [];
      body += `<label class="fld"><span>Material</span><select data-f="material" data-t="${t}">${mats.map(m => `<option value="${m.id}" ${m.id === s.material ? "selected" : ""}>${E(m.n)}</option>`).join("")}</select></label>`;
      if (def.color) body += `<div class="fld"><span>Farbe</span><div class="bsws">${colorSet(t).map(id => { const cc = COLOR(id); return `<button type="button" class="bsq ${s.color === id ? "on" : ""}" data-color="${id}" data-t="${t}" title="${E(cc.n)}" aria-label="${E(cc.n)}" style="background:${cc.barred ? "repeating-linear-gradient(45deg,#d8d8d8 0 3px,#3a3a3a 3px 6px)" : cc.hex}"></button>`; }).join("")}</div></div>`;
      if (def.size) body += `<label class="fld"><span>Hakengröße</span><select data-f="size" data-t="${t}">${FB.SIZES.map(z => `<option value="${z}" ${z === s.size ? "selected" : ""}>#${z}</option>`).join("")}</select></label>`;
      if (def.weight && s.material !== "dumbbell") body += `<label class="fld"><span>Menge</span><select data-f="weight" data-t="${t}">${Object.entries(WEIGHTS).map(([k, n]) => `<option value="${k}" ${k === s.weight ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
      if (def.style) body += `<label class="fld"><span>Stil</span><select data-f="style" data-t="${t}">${Object.entries(STYLES[t]).map(([k, n]) => `<option value="${k}" ${k === s.style ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
      if (t === "body" && SHELLED.has(s.style)) body += `<div class="fld"><span>Rückenfarbe</span><div class="bsws">${colorSet("body").map(id => { const cc = COLOR(id); return `<button type="button" class="bsq ${s.shell === id ? "on" : ""}" data-shell="${id}" title="${E(cc.n)}" aria-label="${E(cc.n)}" style="background:${cc.hex}"></button>`; }).join("")}</div></div>`;
      if (def.len) body += `<label class="fld"><span>Faserlänge</span><select data-f="hackLen" data-t="${t}">${Object.entries(LENS).map(([k, n]) => `<option value="${k}" ${k === (s.hackLen || "med") ? "selected" : ""}>${n}</option>`).join("")}</select></label>`;
      if (def.sweep) body += `<label class="fld"><span>Neigung nach hinten: <b data-sw>${s.hackSweep != null ? s.hackSweep : 18}°</b></span><input type="range" min="0" max="60" step="3" value="${s.hackSweep != null ? s.hackSweep : 18}" data-f="hackSweep" data-t="${t}"></label>`;
    } else body = `<p class="hint">Dieses Bauteil ist ausgeschaltet.</p>`;
    return `<details class="bslot ${on ? "" : "off"}" data-slot="${t}" ${open ? "open" : ""}><summary class="bsum">${sw}<span class="bsl"><b>${def.n}</b><small>${on ? E(partText(s)) : "Aus"}</small></span>${toggle}</summary><div class="bbody">${body}</div></details>`;
  }
  function stepsHtml() {
    const f = st.flyId && FLY(st.flyId); let steps, parts;
    if (f) { steps = f.steps; parts = f.stepParts; }
    else { const has = t => { const s = slotOf(st.build, t); return isOn(s); }; const g = []; let g1 = ["hook", "thread"]; if (has("bead")) g1.unshift("bead"); if (has("weight")) g1.push("weight"); g.push(g1); if (has("tail")) g.push(["tail"]); const g3 = ["body"]; if (has("rib")) g3.push("rib"); g.push(g3); const g4 = ["thorax", "hackle", "wing", "head"].filter(has); if (g4.length) g.push(g4); parts = g; steps = g.map(grp => grp.map(t => STEP_TXT[t]).join(", ")); steps = steps.map(x => x.charAt(0).toUpperCase() + x.slice(1) + "."); }
    // zusätzlich eingeschaltete Bauteile, die in den Schritten nicht vorkommen, am Ende ergänzen
    const covered = new Set(parts.flat()); const extra = st.build.slots.filter(s => isOn(s) && !covered.has(s.type)).map(s => s.type);
    if (extra.length) { parts = parts.concat([extra]); steps = steps.concat([extra.map(t => STEP_TXT[t]).join(", ").replace(/^./, c => c.toUpperCase()) + "."]); }
    const i = Math.min(st.step, steps.length - 1);
    return { steps, parts, i };
  }
  const STEP_TXT = { bead: "Perle aufziehen", hook: "Haken einspannen", thread: "Faden anlegen", weight: "Beschwerungsdraht wickeln", tail: "Schwanz einbinden", body: "Körper wickeln", rib: "Rippung gegenwickeln", thorax: "Brustkorb dubben", hackle: "Hechel wickeln", wing: "Flügel aufsetzen", head: "Kopf formen und abbinden" };

  function stepViewHtml() {
    const { steps, parts, i } = stepsHtml();
    const set = new Set(); for (let k = 0; k <= i; k++) (parts[k] || []).forEach(t => set.add(t));
    const last = i === steps.length - 1;
    const only = last ? null : set;
    const svg = FBDraw.render(st.build, { uid: "st", only, q: 0.7 });
    const newOnes = (parts[i] || []).map(t => { const s = slotOf(st.build, t); return s && isOn(s) ? `<li><b>${FB.SLOT_DEFS[t].n}:</b> ${E(partText(s))}</li>` : ""; }).join("");
    return `<div class="bstepview"><div class="bstage sm">${svg}</div><div class="bstepbody"><p class="bsno">Schritt ${i + 1} von ${steps.length}</p><p class="bstxt">${E(steps[i])}</p><ul class="bsmat">${newOnes}</ul>
      <div class="btnrow"><button type="button" class="btn sm2" data-step="-1" ${i === 0 ? "disabled" : ""}>Zurück</button><button type="button" class="btn sm2 pri2" data-step="1" ${last ? "disabled" : ""}>Weiter</button></div></div></div>
      <ol class="bstepslist">${steps.map((t, k) => `<li><button type="button" class="${k === i ? "on" : ""}" data-gostep="${k}">${E(t)}</button></li>`).join("")}</ol>`;
  }

  function atlasBlock() {
    const f = st.flyId && FLY(st.flyId), p = f && atlasFor(f.id); if (!p) return "";
    const pills = (p[5] || []).map(id => GROUP_BY_ID[id] ? `<button type="button" class="pill" data-open-grp="${id}">${E(GROUP_BY_ID[id].de)}</button>` : "").join("");
    return `<div class="bat"><h4>Was dieses Muster imitiert</h4><p>${E(p[2])}</p><p class="hint">Haken ${E(p[3])} · ${E(p[4])}</p><div class="pillrow">${pills}${p[6] ? `<button type="button" class="pill" data-rec="${p[6]}">Binderezept</button>` : ""}<button type="button" class="pill" data-atfind="${E(p[0])}">Im Muster-Atlas</button></div></div>`;
  }

  function buildHtml() {
    const f = st.flyId && FLY(st.flyId), type = flyType(), c = TYPE_COL[type];
    const hook = slotOf(st.build, "hook");
    const rows = FB.SLOT_ORDER.map(editorRow).join("");
    return `<div class="bhead"><button type="button" class="btn sm2" data-view="catalog">Alle Muster</button><div class="bnamewrap"><label class="sr" for="bName">Name</label><input id="bName" class="bnameinp" type="text" maxlength="40" value="${E(st.name)}"></div><span class="btag" style="background:${c[0]};color:${c[1]}">${FB.TYPES[type]}</span>${f ? `<span class="bdiff">${FB.DIFF[f.diff]}</span>` : ""}</div>
      ${f ? `<p class="hint">${E(f.tag)}</p>` : `<p class="hint">Eigene Fliege: Schalte Bauteile ein und aus und stelle Material und Farbe ein.</p>`}
      <div class="bgridmain">
        <div class="bleft"><div class="bprev">
          <div class="bprevbar"><div class="seg"><button type="button" class="${st.mode === "2d" ? "on" : ""}" data-mode="2d">2D</button><button type="button" class="${st.mode === "3d" ? "on" : ""}" data-mode="3d">3D drehbar</button></div><span class="bsize">${hook ? `${(MAT("hook", hook.material) || {}).n || ""} · #${hook.size}` : ""}</span></div>
          <div class="bstage" id="bStage"></div>
          <p class="hint" id="bHint"></p>
          <div id="bWarn"></div>
        </div>
        ${atlasBlock()}
        <div class="bactions"><button type="button" class="btn pri" data-act="save">Build speichern</button><button type="button" class="btn" data-act="shop">Einkaufsliste</button><button type="button" class="btn" data-act="yaml">YAML speichern</button><label class="btn bfile">YAML laden<input type="file" accept=".yaml,.yml,.txt" data-act="load" hidden></label><button type="button" class="btn" data-act="reset">${f ? "Zurücksetzen" : "Neu beginnen"}</button></div>
        <p class="hint bnote" id="bNote" role="status"></p>
        <div id="bShop"></div>
        </div>
        <div class="bright"><h3 class="bh3">Komponenten</h3><div id="bEdit">${rows}</div>
          <h3 class="bh3">Bindeanleitung</h3><div id="bSteps"></div></div>
      </div>`;
  }

  function shopText() {
    const b = st.build, L = [`Einkaufsliste: ${st.name}`, `${FB.TYPES[flyType()]}`, ""];
    const h = slotOf(b, "hook"); if (h) L.push(`Haken: ${(MAT("hook", h.material) || {}).n}, Größe #${h.size}`);
    FB.SLOT_ORDER.forEach(t => { const s = slotOf(b, t); if (!s || !isOn(s) || t === "hook") return; let line = `${FB.SLOT_DEFS[t].n}: ${partText(s)}`; if (t === "bead" && h) line += ` (Ø ca. ${beadMm(h.size)} mm)`; if (t === "weight" && h && s.material !== "dumbbell") line += ` (Draht ${wireMm(h.size)})`; L.push(line); });
    return L.join("\n");
  }
  function toYaml() {
    const b = st.build, L = ["# Fly Ento · Fliegen-Baukasten", `name: ${JSON.stringify(st.name)}`, `type: ${flyType()}`, `base: ${st.flyId || "eigene"}`, "slots:"];
    b.slots.forEach(s => { L.push(`  - type: ${s.type}`); Object.entries(s).forEach(([k, v]) => { if (k !== "type") L.push(`    ${k}: ${typeof v === "string" && /[:#]/.test(v) ? JSON.stringify(v) : v}`); }); });
    return L.join("\n") + "\n";
  }
  function fromYaml(text) {
    const slots = []; let cur = null, name = "Geladene Fliege", base = null;
    text.split(/\r?\n/).forEach(line => {
      if (!line.trim() || line.trim().startsWith("#")) return;
      let m;
      if ((m = line.match(/^name:\s*(.*)$/))) { try { name = JSON.parse(m[1]); } catch (e) { name = m[1].replace(/^"|"$/g, ""); } return; }
      if ((m = line.match(/^base:\s*(.*)$/))) { base = m[1].trim(); return; }
      if ((m = line.match(/^\s*-\s*type:\s*(\S+)/))) { cur = { type: m[1] }; slots.push(cur); return; }
      if (cur && (m = line.match(/^\s+(\w+):\s*(.*)$/))) { let v = m[2].trim(); if (v === "true") v = true; else if (v === "false") v = false; else if (/^-?\d+(\.\d+)?$/.test(v)) v = Number(v); else if (/^".*"$/.test(v)) { try { v = JSON.parse(v); } catch (e) {} } cur[m[1]] = v; }
    });
    const ok = slots.filter(s => FB.SLOT_DEFS[s.type]);
    if (!ok.length || !ok.find(s => s.type === "hook")) throw new Error("Keine gültige Fliege in der Datei.");
    return { name, base, slots: ok };
  }

  /* ---------- Zeichnen ---------- */
  function paintPreview() {
    const stage = $("#bStage"); if (!stage) return;
    const hint = $("#bHint");
    if (st.mode === "2d") { if (window.FB3D && FB3D.active()) FB3D.destroy(); stage.innerHTML = FBDraw.render(st.build, { uid: "pv", q: 1 }); if (hint) hint.textContent = "Seitenansicht mit Hakenöhr links. Die Größe der Fliege folgt der Hakengröße."; }
    else { stage.innerHTML = '<p class="hint bload">3D wird geladen …</p>'; if (hint) hint.textContent = "Ziehen zum Drehen, Mausrad oder zwei Finger zum Zoomen."; load3D().then(() => { if (st.mode !== "3d" || !$("#bStage")) return; $("#bStage").innerHTML = ""; FB3D.mount($("#bStage"), st.build); }).catch(() => { const s = $("#bStage"); if (s) s.innerHTML = '<p class="hint bload">Die 3D-Ansicht konnte nicht geladen werden. Du bist vermutlich offline und hast die Seite noch nicht gespeichert.</p>'; }); }
  }
  function paintSide() {
    const w = warnings(), el = $("#bWarn");
    if (el) el.innerHTML = w.length ? `<ul class="bwarn">${w.map(x => `<li>${E(x)}</li>`).join("")}</ul>` : `<p class="bok">Keine Unverträglichkeiten gefunden.</p>`;
    const sp = $("#bSteps"); if (sp) sp.innerHTML = stepViewHtml();
    const shop = $("#bShop"); if (shop) shop.innerHTML = st.shop ? `<div class="bshop"><h4>Einkaufsliste</h4><pre>${E(shopText())}</pre><div class="btnrow"><button type="button" class="btn sm2" data-act="copyshop">Kopieren</button><button type="button" class="btn sm2" data-act="dlshop">Als Datei</button></div></div>` : "";
  }
  function refresh() { if (st.mode === "3d" && window.FB3D && FB3D.active()) FB3D.update(st.build); else paintPreview(); paintSide(); }
  function note(t) { st.toast = t; const n = $("#bNote"); if (n) n.textContent = t; setTimeout(() => { if (st.toast === t) { st.toast = ""; const n2 = $("#bNote"); if (n2) n2.textContent = ""; } }, 3500); }

  function minehtml() {
    if (!saved.length) return `<div class="empty"><p><b>Noch keine Builds gespeichert.</b></p><p class="hint">Öffne ein Muster, passe es an und tippe auf „Build speichern“. Deine Builds bleiben auf diesem Gerät.</p><button type="button" class="btn pri" data-view="catalog">Muster ansehen</button></div>`;
    return `<p class="hint">${saved.length === 1 ? "1 gespeicherter Build" : saved.length + " gespeicherte Builds"}, nur auf diesem Gerät.</p><div class="bgrid">${saved.map(s => { const c = TYPE_COL[s.type] || TYPE_COL.nymph; return `<div class="bcard bsaved"><span class="bthumb" data-sthumb="${s.sid}"></span><span class="bname">${E(s.name)}</span><span class="bmeta"><span class="btag" style="background:${c[0]};color:${c[1]}">${FB.TYPES[s.type] || ""}</span><span class="bdiff">${new Date(s.t).toLocaleDateString("de-DE")}</span></span><span class="btnrow"><button type="button" class="btn sm2" data-oset="${s.sid}">Öffnen</button><button type="button" class="btn sm2 danger" data-del="${s.sid}">Löschen</button></span></div>`; }).join("")}</div>`;
  }

  function draw() {
    const seg = `<div class="seg lg" role="tablist" aria-label="Baukasten"><button type="button" class="${st.view === "catalog" ? "on" : ""}" data-view="catalog">Muster</button><button type="button" class="${st.view === "build" ? "on" : ""}" data-view="build">Baukasten</button><button type="button" class="${st.view === "mine" ? "on" : ""}" data-view="mine">Deine Builds${saved.length ? " (" + saved.length + ")" : ""}</button></div>`;
    const head = `<div class="page-head"><h2>Fliegen bauen</h2><p>Setze eine Fliege Bauteil für Bauteil zusammen: Haken, Körper, Hechel, Flügel. Du siehst sie sofort von der Seite oder in 3D, bekommst die Bindeanleitung und eine Einkaufsliste. Alles läuft auf deinem Gerät, auch offline.</p></div>`;
    let main;
    if (st.view === "catalog") main = catalogHtml();
    else if (st.view === "mine") main = minehtml();
    else { if (!st.build) { st.build = makeScratch(); st.flyId = null; st.name = "Meine Fliege"; } main = buildHtml(); }
    if (window.FB3D && FB3D.active() && st.view !== "build") FB3D.destroy();
    host.innerHTML = head + seg + `<div id="bMain">${main}</div>`;
    if (st.view === "catalog") paintThumbs();
    else if (st.view === "build") { paintPreview(); paintSide(); }
    else host.querySelectorAll("[data-sthumb]").forEach(el => { const s = saved.find(x => x.sid === el.dataset.sthumb); if (s) el.innerHTML = FBDraw.render({ slots: s.slots }, { uid: "s" + s.sid, q: 0.35 }); });
  }

  function openFly(id) {
    const f = FLY(id); if (!f) return false;
    st.flyId = f.id; st.build = { id: f.id, custom: false, slots: f.slots.map(s => ({ ...s })) }; st.name = f.name; st.step = 0; st.shop = false; st.view = "build";
    st.open = new Set(["body"]); draw(); return true;
  }
  function openScratch() {
    const sc = store.get("flyento.scratch", null);
    st.flyId = null; if (sc && sc.build && sc.build.slots) { st.build = clone(sc.build); st.build.custom = true; st.name = sc.name || "Meine Fliege"; } else { st.build = makeScratch(); st.name = "Meine Fliege"; }
    st.step = 0; st.shop = false; st.view = "build"; draw();
  }

  /* ---------- Änderungen ---------- */
  function setField(t, f, v) {
    const s = slotOf(st.build, t); if (!s) return;
    s[f] = (f === "size" || f === "hackSweep") ? parseInt(v, 10) : v;
    if (f === "material" && t === "hook") { /* Haken gewechselt: Größe bleibt */ }
    persistScratch();
  }
  function rerenderSlot(t) { const old = host.querySelector(`[data-slot="${t}"]`) || host.querySelector(`#bEdit > .bslot:nth-child(${FB.SLOT_ORDER.indexOf(t) + 1})`); const tmp = document.createElement("div"); tmp.innerHTML = editorRow(t); if (old && tmp.firstElementChild) old.replaceWith(tmp.firstElementChild); }
  function download(name, text, mime) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: mime || "text/plain" })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  const fileBase = () => (st.name || "fliege").replace(/[^a-z0-9äöüß]+/gi, "_").replace(/^_|_$/g, "") || "fliege";

  host.addEventListener("click", e => {
    const t = e.target;
    let b;
    if ((b = t.closest("[data-view]"))) { st.view = b.dataset.view; draw(); host.scrollIntoView({ block: "start" }); return; }
    if (t.closest("[data-bmore]")) { st.lim += 24; draw(); return; }
    if ((b = t.closest("[data-bf]"))) { st.filter = b.dataset.bf; st.lim = 24; draw(); return; }
    if ((b = t.closest("[data-fly]"))) { openFly(b.dataset.fly); host.scrollIntoView({ block: "start" }); return; }
    if (t.closest("[data-new]")) { openScratch(); host.scrollIntoView({ block: "start" }); return; }
    if ((b = t.closest("[data-oset]"))) { const s = saved.find(x => x.sid === b.dataset.oset); if (!s) return; st.flyId = s.flyId && FLY(s.flyId) ? s.flyId : null; st.build = { id: s.flyId || "scratch", custom: !!s.custom, slots: s.slots.map(x => ({ ...x })) }; st.name = s.name; st.step = 0; st.shop = false; st.view = "build"; draw(); return; }
    if ((b = t.closest("[data-del]"))) { saved = saved.filter(x => x.sid !== b.dataset.del); persistSaved(); draw(); return; }
    if ((b = t.closest("[data-mode]"))) { st.mode = b.dataset.mode; host.querySelectorAll("[data-mode]").forEach(x => x.classList.toggle("on", x === b)); paintPreview(); return; }
    if ((b = t.closest("[data-shell]"))) { const s = slotOf(st.build, "body"); if (!s) return; s.shell = b.dataset.shell; persistScratch(); rerenderSlot("body"); refresh(); return; }
    if ((b = t.closest("[data-color]"))) { const s = slotOf(st.build, b.dataset.t); if (!s) return; s.color = b.dataset.color; persistScratch(); rerenderSlot(b.dataset.t); refresh(); return; }
    if ((b = t.closest("[data-add]"))) { const ty = b.dataset.add; const s = defaultSlot(ty, flyType()); s.enabled = true; st.build.slots.push(s); st.build.slots.sort((x, y) => FB.SLOT_ORDER.indexOf(x.type) - FB.SLOT_ORDER.indexOf(y.type)); st.open.add(ty); persistScratch(); rerenderSlot(ty); refresh(); return; }
    if ((b = t.closest("[data-step]"))) { st.step = Math.max(0, st.step + parseInt(b.dataset.step, 10)); paintSide(); return; }
    if ((b = t.closest("[data-gostep]"))) { st.step = parseInt(b.dataset.gostep, 10); paintSide(); return; }
    if ((b = t.closest("[data-open-grp]"))) { if (typeof openGroup === "function") openGroup(b.dataset.openGrp); return; }
    if ((b = t.closest("[data-act]"))) {
      const a = b.dataset.act;
      if (a === "save") { const sid = "b" + Date.now(); const fly = st.flyId && FLY(st.flyId); saved = [{ sid, flyId: st.flyId, name: st.name || "Meine Fliege", type: flyType(), custom: !fly, slots: st.build.slots.map(s => ({ ...s })), t: Date.now() }, ...saved.filter(x => !(x.flyId && x.flyId === st.flyId && x.name === st.name))].slice(0, 40); persistSaved(); note("Gespeichert unter „Deine Builds“."); const seg = host.querySelector('[data-view="mine"]'); if (seg) seg.textContent = "Deine Builds (" + saved.length + ")"; }
      else if (a === "shop") { st.shop = !st.shop; paintSide(); }
      else if (a === "yaml") { download(fileBase() + ".yaml", toYaml(), "application/x-yaml"); note("YAML-Datei gespeichert."); }
      else if (a === "reset") { if (st.flyId) openFly(st.flyId); else { st.build = makeScratch(); st.name = "Meine Fliege"; persistScratch(); draw(); } }
      else if (a === "copyshop") { if (navigator.clipboard) navigator.clipboard.writeText(shopText()).then(() => note("Einkaufsliste kopiert."), () => note("Kopieren nicht möglich.")); }
      else if (a === "dlshop") { download(fileBase() + "_einkaufsliste.txt", shopText(), "text/plain"); }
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
    if (t.matches('input[data-act="load"]')) { const file = t.files && t.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => { try { const p = fromYaml(String(r.result)); st.flyId = p.base && FLY(p.base) ? p.base : null; st.build = { id: st.flyId || "scratch", custom: !st.flyId, slots: p.slots }; st.name = p.name; st.step = 0; persistScratch(); st.view = "build"; draw(); note("Fliege aus der Datei geladen."); } catch (err) { note(err.message || "Datei nicht lesbar."); } }; r.readAsText(file); t.value = ""; }
  });
  host.addEventListener("toggle", e => { const d = e.target; if (d.matches && d.matches("details.bslot")) { if (d.open) st.open.add(d.dataset.slot); else st.open.delete(d.dataset.slot); } }, true);

  /* ---------- 3D laden (nur bei Bedarf) ---------- */
  let p3d = null;
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function load3D() {
    if (window.FB3D && window.THREE && THREE.OrbitControls) return Promise.resolve();
    if (!p3d) p3d = loadScript("lib/three.min.js?v=" + BV).then(() => loadScript("lib/OrbitControls.js?v=" + BV)).then(() => loadScript("builder3d.js?v=" + BV)).catch(err => { p3d = null; throw err; });
    return p3d;
  }

  /* ---------- Einstiege von außen ---------- */
  window.openBuilder = function (id) { showTab("builder"); if (id && FLY(id)) { st.mode = st.mode; openFly(id); } else if (!host.dataset.ready) draw(); host.dataset.ready = "1"; };
  const prev = window.onTab;
  window.onTab = tab => { if (prev) prev(tab); if (tab === "builder" && !host.dataset.ready) { host.dataset.ready = "1"; draw(); } };
  document.addEventListener("visibilitychange", () => { if (document.hidden && window.FB3D && FB3D.active()) FB3D.pause && FB3D.pause(true); else if (window.FB3D && FB3D.active()) FB3D.pause && FB3D.pause(false); });
  if (location.hash === "#builder") { host.dataset.ready = "1"; draw(); }
})();

document.addEventListener("click", e => { const a = e.target.closest("[data-atfind]"); if (a && window.atlasFind) atlasFind(a.dataset.atfind); });
if (window.atlasRefresh) atlasRefresh();
