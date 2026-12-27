"use strict";
/* Einstellungen (Zahnrad): Sprache, Darstellung, Seite für unterwegs speichern. Gehört zu den Grundskripten, damit die Kopfleiste gleich vollständig ist. */
(function settings() {
  /* ---------- Offline-Modus ---------- */
  /* Offline-Stand: welche Version gespeichert ist. Seiten legt der Service Worker als Cache „flyento-v<Nr>“ an,
     die Fotos speichert der Knopf; Version, Datum und Anzahl merkt sich das Gerät unter „flyento.offline“ */
  const OFF_KEY = "flyento.offline";
  const CUR_V = document.documentElement.dataset.v || "";
  async function offStatus() {
    const el = document.getElementById("offVer"); if (!el) return;
    let rec = null; try { rec = JSON.parse(localStorage.getItem(OFF_KEY) || "null"); } catch (e) {}
    let pages = 0; try { (await caches.keys()).forEach(k => { const m = k.match(/^flyento-v(\d+)$/); if (m) pages = Math.max(pages, +m[1]); }); } catch (e) {}
    const day = t => new Date(t).toLocaleDateString(LANG === "de" ? "de-DE" : "en-GB", {day: "numeric", month: "long", year: "numeric"});
    let txt;
    const part = rec && rec.of && rec.n < rec.of;
    if (rec && rec.v) txt = part ? T(`Gespeichert: Version ${rec.v} vom ${day(rec.at)}, nur ${rec.n} von ${rec.of} Bildern.`, `Saved: version ${rec.v} from ${day(rec.at)}, only ${rec.n} of ${rec.of} pictures.`)
      : T(`Gespeichert: Version ${rec.v} vom ${day(rec.at)}, ${rec.n} Bilder.`, `Saved: version ${rec.v} from ${day(rec.at)}, ${rec.n} pictures.`);
    else if (pages) txt = T(`Seiten von Version ${pages} sind gespeichert, die Bilder noch nicht.`, `Pages of version ${pages} are saved, the pictures not yet.`);
    else txt = T("Noch nichts offline gespeichert.", "Nothing saved offline yet.");
    const old = rec && rec.v && CUR_V && +rec.v < +CUR_V, redo = old || part;
    /* Belegter Speicher dieser Seite auf dem Gerät (Seiten, Fotos, Einstellungen), wie der Browser ihn schätzt */
    let mb = "";
    try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e && e.usage != null) mb = (e.usage / 1048576).toLocaleString(LANG === "de" ? "de-DE" : "en-GB", {maximumFractionDigits: 1, minimumFractionDigits: 1}) + " MB"; } } catch (e) {}
    el.innerHTML = `${esc(txt)}${old ? ` <b>${esc(T(`Neu ist Version ${CUR_V}: noch einmal speichern.`, `Version ${CUR_V} is new: save again.`))}</b>` : part ? ` <b>${esc(T("Noch einmal speichern, damit alle Bilder da sind.", "Save again to get all pictures."))}</b>` : ""}${mb ? `<br><b class="cfg-mb">${esc(T("Belegt auf diesem Gerät", "Used on this device"))}: ${esc(mb)}</b>` : ""}<br><span>${esc(T("Aktuelle Version", "Current version"))}: ${esc(CUR_V)}</span>`;
    el.classList.toggle("old", !!redo);
  }
  /* Einstellungen: Zahnrad rechts oben, darin die Sprache und „Offline speichern“ */
  const langBox = document.querySelector(".top-in .lang");
  const canOffline = /^https?:$/.test(location.protocol) && "serviceWorker" in navigator;
  if (langBox) {
    const cfgL = T("Einstellungen", "Settings");
    const wrap = document.createElement("div"); wrap.className = "cfg";
    wrap.innerHTML = `<button type="button" class="cfg-btn" aria-label="${esc(cfgL)}" aria-expanded="false" aria-haspopup="dialog" title="${esc(cfgL)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M21.5 12h-2.6M5.1 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1L5.3 5.3"/><circle cx="12" cy="12" r="6.6"/></svg></button>
      <div class="cfg-pop" role="dialog" aria-label="${esc(cfgL)}" hidden><h3>${esc(cfgL)}</h3>
        <div class="cfg-row"><span class="cfg-l">Sprache / Language</span><span class="cfg-lang"></span></div>
        <div class="cfg-row"><span class="cfg-l">${T("Darstellung", "Appearance")}</span><div class="lang cfg-theme" role="group" aria-label="${T("Darstellung", "Appearance")}">${[["auto", T("Automatisch", "Automatic")], ["light", T("Hell", "Light")], ["dark", T("Dunkel", "Dark")]].map(([k, t]) => `<button type="button" data-theme-set="${k}">${t}</button>`).join("")}</div></div>
        <div class="cfg-row"><span class="cfg-l">Info</span><button type="button" class="linkbtn" data-go="wiki">${T("Ressourcen und Bildnachweis", "Resources and image credits")} →</button></div>
        ${canOffline ? `<div class="cfg-row cfg-off"><span class="cfg-l">${T("Offline", "Offline")}</span><div class="offline"><button type="button" class="btn" id="offBtn">${T("Offline speichern", "Save offline")}</button><span class="hint" id="offMsg">${T("Lädt alle Seiten und Bilder auf dieses Gerät, damit die Seite auch ohne Empfang läuft.", "Downloads all pages and pictures to this device so the site also works without a signal.")}</span><p class="cfg-ver" id="offVer" aria-live="polite"></p></div></div>` : ""}</div>`;
    langBox.after(wrap);
    /* Der vorhandene Sprachschalter zieht ins Popup um und behält seine Klick-Funktion */
    wrap.querySelector(".cfg-lang").append(langBox);
    const cb = wrap.querySelector(".cfg-btn"), pop = wrap.querySelector(".cfg-pop");
    const setOpen = o => { pop.hidden = !o; cb.setAttribute("aria-expanded", o); if (o) offStatus(); };
    cb.addEventListener("click", () => setOpen(pop.hidden));
    pop.addEventListener("click", e => { if (e.target.closest("[data-go]")) setOpen(false); });
    const thm = v => { const now = window.setTheme ? setTheme(v) : "auto"; pop.querySelectorAll("[data-theme-set]").forEach(b => b.setAttribute("aria-pressed", b.dataset.themeSet === now)); };
    pop.addEventListener("click", e => { const b = e.target.closest("[data-theme-set]"); if (b) thm(b.dataset.themeSet); }); thm();
    document.addEventListener("click", e => { if (!pop.hidden && !wrap.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !pop.hidden) { setOpen(false); cb.focus(); } });
  }
  /* Erst anmelden, wenn die Seite fertig geladen ist: das Speichern für unterwegs soll den ersten Aufbau nicht bremsen.
     Danach prüft der Service Worker nach einem Update die gespeicherten Bilder, und wer alles offline gespeichert hat, bekommt die neuen von selbst dazu */
  if (canOffline) LAZY.onAll(() => setTimeout(async () => {
    try { await navigator.serviceWorker.register("sw.js"); } catch (e) { return; }
    const tell = () => { const c = navigator.serviceWorker.controller; if (c) c.postMessage("bilder"); };
    navigator.serviceWorker.addEventListener("controllerchange", tell); tell();
    let rec = null; try { rec = JSON.parse(localStorage.getItem(OFF_KEY) || "null"); } catch (e) {}
    if (rec && rec.of && rec.n >= rec.of && rec.v !== CUR_V && !(navigator.connection && navigator.connection.saveData)) setTimeout(() => saveAll(() => {}).then(offStatus, () => {}), 15000);
  }, 1500));
  /* Alle Bilder der Seite speichern: [gespeichert, insgesamt]. Was schon da ist und laut bilder.json noch stimmt, wird nicht noch einmal geladen */
  async function saveAll(step) {
    await LAZY.all(); /* die Bilderlisten der Seiten stehen in deren Skripten */
    const names = new Set();
    ALL.forEach(g => [g.img, g.fly].forEach(f => f && names.add(f))); /* Insekt und Fliegenmuster; beide stehen erst im geöffneten Fenster auf der Seite */
    Object.values(SUBPHOTO).forEach(v => names.add(v.f));
    LAZY.paintAll(); document.querySelectorAll('img[src^="fotos/"]').forEach(i => names.add(i.getAttribute("src").replace(/^fotos\//, "")));
    ["fluss.webp", "fluss_a.webp", "fluss_b.webp", "fluss_k.webp"].forEach(f => names.add(f)); /* Fluss in „Gewässer lesen“ */
    ["ufer_kies.webp", "ufer_gras.webp", "ufer_baum.webp", "ufer_berge.webp"].forEach(f => names.add(f)); /* Wurf-Szene */
    PREY.forEach(p => names.add(p.img.f)); /* Fischarten */
    Object.keys(window.UWKIN || {}).forEach(k => names.add("uw_haut_" + k + ".webp")); /* Fische der Unterwasser-Bühne */
    Object.values({...window.INSECTS3D, ...window.HATCH3D}).forEach(d => names.add(d.pic)); /* Insekten in 3D: auf der Seite steht nur das gewählte */
    Object.values(DEEP).forEach(d => d.stages.forEach(x => x.pics.forEach(f => names.add(f)))); /* Stadien der Insektenseiten, erst beim Antippen zu sehen */
    const urls = [...new Set([...names].map(photo).concat(FB.FLIES.flatMap(f => ["fliegen/" + f.id + ".webp", "fliegen/" + f.id + "_s.webp"]), (window.uwPics || []).map(k => "fliegen/uw_" + k + ".webp"), window.tyPics || [], window.gearPics || [], window.wikiPics || [], window.wordPics || [], window.knotPics || []))];
    const sums = await fetch("bilder.json?v=" + CUR_V).then(r => r.json()).catch(() => ({})), cache = await caches.open("flyento-photos-v1"), sub = window.crypto && crypto.subtle;
    const good = async u => { if (!sums[u] || !sub) return false; const h = await cache.match(u); if (!h) return false;
      return [...new Uint8Array(await sub.digest("SHA-1", await h.arrayBuffer())).slice(0, 4)].map(b => b.toString(16).padStart(2, "0")).join("") === sums[u]; };
    /* Klappt das Laden nicht, zählt eine schon gespeicherte Kopie. Gezählt wird nur, was wirklich da ist */
    const one = async u => { try { if (!await good(u)) await cache.add(new Request(u, {cache: "reload"})); return true; } catch (e) { return !!await cache.match(u); } };
    let ok = 0;
    for (let i = 0; i < urls.length; i += 8) { ok += (await Promise.all(urls.slice(i, i + 8).map(one))).filter(Boolean).length; step(Math.min(urls.length, i + 8), urls.length); }
    try { localStorage.setItem(OFF_KEY, JSON.stringify({v: CUR_V, at: Date.now(), n: ok, of: urls.length})); } catch (e) {}
    return [ok, urls.length];
  }
  if (canOffline && $("#offBtn")) {
    $("#offBtn").addEventListener("click", async () => {
      const msg = $("#offMsg"), btn = $("#offBtn"); btn.disabled = true;
      try {
        const [ok, of] = await saveAll((n, of) => { msg.textContent = T("Speichere … " + n + " von " + of, "Saving … " + n + " of " + of); }), miss = of - ok;
        msg.textContent = !miss ? T(`Fertig: Version ${CUR_V} mit ${ok} Bildern gespeichert. Die Seite läuft jetzt auch ohne Empfang.`, `Done: version ${CUR_V} with ${ok} pictures saved. The site now works without a signal too.`)
          : T(`Nur ${ok} von ${of} Bildern gespeichert, ${miss} ließen sich nicht laden. Mit gutem Empfang noch einmal speichern.`, `Only ${ok} of ${of} pictures saved, ${miss} could not be loaded. Save again with a good signal.`);
        offStatus();
      } catch (e) { msg.textContent = T("Speichern nicht möglich (Speicher voll oder gesperrt).", "Saving not possible (storage full or blocked)."); }
      btn.disabled = false;
    });
  }
})();
