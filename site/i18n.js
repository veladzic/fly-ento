"use strict";
/* Sprache: Beim ersten Aufruf entscheidet die Sprache des Geräts: Deutsch auf deutschen Geräten, sonst Englisch.
   Wer selbst umschaltet, behält seine Wahl (localStorage); Umschalten lädt die Seite neu.
   T(de, en)        – Text im Code: gibt je nach Sprache den deutschen oder englischen Text zurück.
   applyEN(root, L) – Übersetzung für Datenobjekte: L = [[Pfad, deutscher Text, englischer Text], …].
                      Übernommen wird nur, wenn der deutsche Text noch genau passt; sonst bleibt Deutsch stehen.
   renameKeysEN(obj, [[de, en], …]) – Schlüssel eines Objekts umbenennen (Reihenfolge bleibt).
   Feste Texte in index.html: data-en="…" ersetzt den Text, data-en-placeholder / -aria-label / -title / -content die Attribute. */
const LANG = (() => {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "de" || q === "en") { try { localStorage.setItem("flyento-lang", q); } catch (e) {} return q; }
  try { const s = localStorage.getItem("flyento-lang"); if (s === "de" || s === "en") return s; } catch (e) {}
  const dev = (navigator.languages && navigator.languages[0]) || navigator.language || "";
  return /^de\b/i.test(dev) ? "de" : "en";
})();
const EN = LANG === "en";
const T = (de, en) => (EN && en != null ? en : de);
/* Zahl mit Dezimalzeichen der Sprache */
const decSep = s => (EN ? String(s) : String(s).replace(".", ","));
function setLang(l) {
  /* Gleiche Adresse mit #Anker lädt per location.replace nicht neu, daher reload(); ohne localStorage bleibt ?lang= in der Adresse */
  let stored = true;
  try { localStorage.setItem("flyento-lang", l); } catch (e) { stored = false; }
  const u = new URL(location.href);
  if (!stored) { u.searchParams.set("lang", l); location.replace(u.toString()); }
  else if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); location.replace(u.toString()); }
  else location.reload();
}
function applyEN(root, list) {
  if (!EN || !root) return 0;
  let n = 0;
  for (const [path, de, en] of list) {
    let o = root;
    for (let i = 0; i < path.length - 1 && o != null; i++) o = o[path[i]];
    const k = path[path.length - 1];
    if (o != null && o[k] === de) { o[k] = en; n++; }
  }
  return n;
}
function renameKeysEN(obj, pairs) {
  if (!EN || !obj) return;
  const map = new Map(pairs), entries = Object.entries(obj);
  entries.forEach(([k]) => delete obj[k]);
  entries.forEach(([k, v]) => { obj[map.has(k) ? map.get(k) : k] = v; });
}
(function i18nStatic() {
  document.documentElement.lang = LANG;
  if (EN) {
    document.querySelectorAll("[data-en]").forEach(el => { el.textContent = el.getAttribute("data-en"); });
    /* nur für feste, selbst geschriebene Texte mit Auszeichnung (fett, Links) */
    document.querySelectorAll("[data-en-html]").forEach(el => { el.innerHTML = el.getAttribute("data-en-html"); });
    ["placeholder", "aria-label", "title", "content", "alt"].forEach(a => document.querySelectorAll(`[data-en-${a}]`).forEach(el => el.setAttribute(a, el.getAttribute(`data-en-${a}`))));
  }
  document.querySelectorAll("[data-lang]").forEach(b => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === LANG));
    b.addEventListener("click", () => { if (b.dataset.lang !== LANG) setLang(b.dataset.lang); });
  });
})();
