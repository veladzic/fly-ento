# Fly Lexikon – The fly fishing reference / Nachschlagewerk für Fliegenfischer

Interaktive Website: Organigramm der Insekten und Beutetiere, Weltkarte der Verbreitung,
Schlupfkalender, Lebenszyklen, Bestimmungshilfe, Vorfach-Rechner, Binderezepte, Wiki und Fliegen-Baukasten.
Sprache: Englisch (Standard) und Deutsch, umschaltbar oben im Menü und in der Fußzeile.

## Ordner

- `site/` – die Website (statisch, ohne Build-Schritt), wird bei jedem Push auf `main` veröffentlicht
  - `i18n.js` – Sprachwahl, `T(de, en)` und Übersetzung der festen Texte in `index.html` (`data-en`)
  - `*-en.js` – englische Texte für die Datendateien (`data.js`, `data_extra.js`, `builder-data.js`)
  - `knots.js` + `knot-art.js` – Knoten-Seite mit eigenen, animierten Schritt-Zeichnungen (SVG, eine Zeichnung pro Textschritt)
  - `fly-model.js` + `fly-render.js` – Fliegen am Bindestock im Baukasten (WebGL 2), `builder2d.js` + `builder3d.js` – einfache Zeichnung als Ersatz
  - `fliegen/` – fertige Bilder der 152 Muster, nach Änderungen an Modell oder Mustern neu erzeugen
  - `fotos/` – Insekten-, Untergruppen- und Musterfotos, `lib/` – three.js für die 3D-Ansicht
- `build/` – Quellen und Skripte, die Dateien in `site/` erzeugen
  - `make_wiki_data.js`: `wiki-src.json` → `site/wiki-data.js`
  - `make_knots_data.js`: `knots.json` → `site/knots-data.js` (Knoten-Anleitungen)
  - `make_builder_data.js`: `builder-data.json` + `fly_overrides.js`, `extra_flies.js`, `fly_factcheck.js`, `fly_parts.js` (weitere Bauteile und Materialien), `cdc_flies.js` (CDC-Muster und Jig-Streamer) → `site/builder-data.js`; danach `make_builder_en.js` für das Englische
  - `fetch_subs.py`, `fetch_gbif.py`, `subfilter.py`, `gen_subphotos.py`: Untergruppen-Fotos → `site/subphotos.js` (`sheets.py` zeigt sie zur Kontrolle als Bildbogen)
  - `fliegen_bilder.html` mit `fliegen_speichern.js`: Bilder der Muster → `site/fliegen/`
  - `make_icons.py`: App-Symbole, `standalone.py`: alles in eine einzelne HTML-Datei
  - `wp_sources.json`, `fly_photo_sources.json`: Herkunft der Insekten- und Musterfotos
- `.github/workflows/pages.yml` – Syntaxprüfung und Deployment auf GitHub Pages

Generierte Dateien in `site/` nicht von Hand ändern, sondern die Quelle in `build/` und dann das Skript ausführen.
Nach jeder Änderung die Cache-Version (`?v=` in `index.html`, `VERSION` und `CORE` in `sw.js`) erhöhen.

Lokal testen: `python -m http.server --directory site 8000`

Bildnachweis: Insektenfotos Wikipedia/Wikimedia Commons, Untergruppen-Fotos teils GBIF/iNaturalist, Musterfotos Umpqua Feather Merchants, Karte Natural Earth.
