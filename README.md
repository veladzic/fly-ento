# Fly Lexikon – The fly fishing reference / Nachschlagewerk für Fliegenfischer

Interaktive Website: Organigramm der Insekten und Beutetiere, Weltkarte der Verbreitung,
Schlupfkalender, Lebenszyklen, Bestimmungshilfe, Vorfach-Rechner, Wiki und „Fliegen bauen“: alle Muster mit Binderezept und 3D-Baukasten.
Sprache: Englisch (Standard) und Deutsch, umschaltbar oben im Menü und in der Fußzeile.

## Ordner

- `site/` – die Website (statisch, ohne Build-Schritt), wird bei jedem Push auf `main` veröffentlicht
  - `i18n.js` – Sprachwahl, `T(de, en)` und Übersetzung der festen Texte in `index.html` (`data-en`)
  - `*-en.js` – englische Texte für die Datendateien (`data.js`, `data_extra.js`, `builder-data.js`)
  - `knots.js` + `knot-art.js` – Knoten-Seite mit eigenen, animierten Schritt-Zeichnungen (SVG, eine Zeichnung pro Textschritt); `knot3d.js` macht daraus die 3D-Ansicht, `knot-tight.js` enthält das gerechnete Festziehen, `knoten/` die Vorschaubilder
  - `fly-model.js` + `fly-render.js` – Fliegen am Bindestock im Baukasten (WebGL 2)
  - `cast3d.js` – Wurf-Szene in 3D (three.js): Angler, Rute, Schnur und Fluss für Einhand- und Spey-Würfe und das Werf-Lexikon; Bewegung aus `cast-anim.js`, Oberflächen in `fotos/ufer_*.webp`
  - `castlex-data.js` – bewegte Bilder zu den Einträgen im Werf-Lexikon (Varianten, Wurfwinkel, Wind, Ziele), Texte in `castlex.js`
  - `river.js` – Fluss von oben in „Gewässer lesen“ (WebGL 2): Wasser, Schaum, Fische, treibendes Futter und der Angler je Stelle; Gelände und Strömung liegen vorgerechnet in `fotos/fluss*.webp`
  - `fliegen/` – fertige Bilder der Muster, nach Änderungen an Modell oder Mustern neu erzeugen
  - `fotos/` – Insekten-, Untergruppen- und Musterfotos, `lib/` – three.js für die 3D-Ansicht
- `build/` – Quellen und Skripte, die Dateien in `site/` erzeugen
  - `make_wiki_data.js`: `wiki-src.json` → `site/wiki-data.js`
  - `make_knots_data.js`: `knots.json` → `site/knots-data.js` (Knoten-Anleitungen)
  - `make_builder_data.js`: `builder-data.json` + `fly_overrides.js`, `extra_flies.js`, `fly_factcheck.js`, `fly_parts.js` (weitere Bauteile und Materialien), `cdc_flies.js` (CDC-Muster und Jig-Streamer), `streamer_flies.js` (Streamer mit zwei Haken, neuere Muster, Liste der entfernten Muster), `fly_era.js` (modern, traditionell, zeitlos) → `site/builder-data.js`; danach `make_builder_en.js` für das Englische
  - `fetch_subs.py`, `fetch_gbif.py`, `subfilter.py`, `gen_subphotos.py`: Untergruppen-Fotos → `site/subphotos.js` (`sheets.py` zeigt sie zur Kontrolle als Bildbogen)
  - `fliegen_bilder.html` mit `fliegen_speichern.js`: Bilder der Muster → `site/fliegen/`
  - `ufer.html` mit `fliegen_speichern.js`: Kies, Wiese, Bäume und Berge der Wurf-Szene → `site/fotos/ufer_*.webp`
  - `fluss.html` mit `fliegen_speichern.js`: Gelände und Strömung des Flusses → `site/fotos/fluss*.webp`
  - `knoten_ziehen.js` mit `knoten_plan.js`: rechnet das Festziehen der Knoten → `site/knot-tight.js`; `knoten_bilder.html`: Vorschaubilder → `site/knoten/`
  - `make_icons.py`: App-Symbole, `standalone.py`: alles in eine einzelne HTML-Datei
  - `wp_sources.json`, `fly_photo_sources.json`: Herkunft der Insekten- und Musterfotos
- `.github/workflows/pages.yml` – Syntaxprüfung und Deployment auf GitHub Pages

Generierte Dateien in `site/` nicht von Hand ändern, sondern die Quelle in `build/` und dann das Skript ausführen.
Vor jedem Hochladen `python -X utf8 build/version.py` laufen lassen: erhöht die Versionsnummer, setzt die Prüfsummen der Dateien (`?v=` in `index.html`, `FILES` in `sw.js`) und schreibt `site/bilder.json`. Skripte einer Seite stehen in `index.html` in `<template id="later">` und werden erst mit dieser Seite geladen.

Lokal testen: `python -m http.server --directory site 8000`

Bildnachweis: Insektenfotos Wikipedia/Wikimedia Commons, Untergruppen-Fotos teils GBIF/iNaturalist, Musterfotos Umpqua Feather Merchants, Karte Natural Earth.
