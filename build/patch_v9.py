import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def rd(p): return open(os.path.join(R, p), encoding='utf8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf8').write(s)
def rep(s, a, b, cnt=1):
    assert a in s, 'fehlt: ' + a[:60]
    return s.replace(a, b, cnt)

# --- app.js: neue Tabs
a = rd('site/app.js')
a = rep(a, '["tech", "Technik"], ["read", "Gewässer lesen"], ["key", "Bestimmung"]]}', '["tech", "Technik"], ["read", "Gewässer lesen"], ["probe", "Probe & Wasserqualität"], ["prey", "Beute der Fische"], ["key", "Bestimmung"]]}')
a = rep(a, '["rec", "Binderezepte"], ', '["rec", "Binderezepte"], ["atlas", "Muster-Atlas"], ')
wr('site/app.js', a)

# --- index.html
h = rd('site/index.html')
h = rep(h, '<section class="panel-sec hidden" id="tab-read" role="tabpanel"></section>', '<section class="panel-sec hidden" id="tab-read" role="tabpanel"></section>\n<section class="panel-sec hidden" id="tab-probe" role="tabpanel"></section>\n<section class="panel-sec hidden" id="tab-prey" role="tabpanel"></section>\n<section class="panel-sec hidden" id="tab-atlas" role="tabpanel"></section>')
h = rep(h, '<script src="wissen.js?v=8"></script>', '<script src="wissen.js?v=8"></script>\n<script src="neu.js?v=8"></script>')
h = rep(h, '<link rel="stylesheet" href="style.css?v=8">', '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#1E5F74">\n<link rel="apple-touch-icon" href="icon-192.png">\n<link rel="stylesheet" href="style.css?v=8">')
h = h.replace('?v=8', '?v=9')
h = rep(h, 'Musterfotos: Umpqua Feather Merchants', 'Untergruppen-Fotos teils von GBIF / iNaturalist (CC0, CC BY, Urheber im vergrößerten Foto genannt) · Musterfotos: Umpqua Feather Merchants')
wr('site/index.html', h)

# --- standalone.py
s = rd('build/standalone.py')
s = rep(s, "open(S+'wissen.js',encoding='utf8').read()", "open(S+'wissen.js',encoding='utf8').read()+chr(10)+open(S+'neu.js',encoding='utf8').read()")
s = rep(s, r'<script src=\"wissen\.js\?v=7\"></script>', r'<script src=\"wissen\.js\?v=7\"></script>\s*<script src=\"neu\.js\?v=7\"></script>')
s = s.replace('?v=7', '?v=9')
wr('build/standalone.py', s)

# --- CI
w = rd('.github/workflows/pages.yml')
w = rep(w, 'node --check site/wissen.js', 'node --check site/wissen.js\n          node --check site/neu.js\n          node --check site/sw.js')
wr('.github/workflows/pages.yml', w)

# --- Faktencheck-Korrekturen in wissen.js
k = rd('site/wissen.js')
k = rep(k, 'Fische beurteilen jede Fliege in Ruhe.', 'Fische beurteilen jede Fliege in Ruhe.')
k = rep(k, 'Zeitfenster ist kurz, 20–60 Minuten, und oft spät.', 'Zeitfenster ist oft kurz, häufig nur Minuten bis etwa eine Stunde, und spät am Abend.')
k = rep(k, 'nicht gefettet an Körper.', 'Körper nicht fetten, die Flügel liegen flach.')
k = rep(k, 'Zu fein gefischt: Die Bisse sind hart.', 'Zu feines Tippet: Die Bisse können hart sein.')
k = rep(k, 'Zu weit vom Ufer entfernt. Die meisten Insekten fallen innerhalb 30–60 cm vom Ufer ins Wasser.', 'Zu weit vom Ufer entfernt: Landinsekten fallen vor allem entlang bewachsener Ufer ins Wasser, dort stehen die Fische.')
k = rep(k, 'Fliege 15–40 cm vom Ufer. Präzise, mit wenig Platz zum Werfen.', 'Fliege dicht ans Ufer legen, präzise und mit wenig Platz zum Werfen.')
k = rep(k, 'Fliege 10–30 Sekunden in jeder Tasche.', 'Fliege in jeder Tasche nur eine kurze Drift lang, dann die nächste.')
k = rep(k, 'Hier entsteht das meiste Futter: Strömungsliebende Larven sitzen', 'Hier lebt besonders viel Futter: Strömungsliebende Larven sitzen')
k = rep(k, 'Es häutet sich nach einigen Stunden zum Spinner.', 'Es häutet sich nach Stunden bis etwa einem Tag zum Spinner.')
k = rep(k, 'Er hat etwa 97° Öffnungswinkel;', 'Er hat etwa 96–97° Öffnungswinkel;')
k = rep(k, 'Die Form des Rings verrät, was der Fisch frisst.', 'Die Ringform ist ein Hinweis, kein Beweis: Ein sanftes Schlürfen kann Dun, Spinner, Emerger, Zuckmücke oder Ameise sein. Schau, was tatsächlich treibt.')
k = rep(k, '"Sanfter Ring ohne Blasen, Kopf und Rücken erscheinen kurz", "Insekten an der Oberfläche: Duns oder Spinner"', '"Sanfter Ring, Kopf, Rücken und Schwanz erscheinen nacheinander (Head and Tail)", "Meist Insekten an der Oberfläche: Duns oder Spinner, seltener Emerger"')
k = rep(k, '"Aktive Insekten: Köcherfliegen, Landinsekten, große Schlupfwelle"', '"Aktive Insekten (Köcherfliegen, Landinsekten) oder Verfolgung beim Spinnerfall"')
k = rep(k, '"Wölbung der Oberfläche, keine Schnauze sichtbar (Bulging)", "Emerger oder Nymphen kurz unter dem Film", "Emerger, Soft Hackle oder leicht beschwerte Nymphe im Film"', '"Wölbung der Oberfläche, meist nur der Rücken, keine Blasen (Bulging)", "Emerger oder Nymphen kurz unter dem Film", "Emerger oder Soft Hackle tief im Film; Dun-Imitationen werden dabei oft ignoriert"')
wr('site/wissen.js', k)

# --- Styles
c = rd('site/style.css')
c += '''
/* ---------- Atlas, Probe, Beute, Offline ---------- */
.steps{margin:0 0 12px;padding-left:22px;display:grid;gap:8px;font-size:14.5px}
.offline{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 14px}
#tab-atlas td .pillrow{margin-top:6px}
#tab-atlas td .pill{font-size:12px;min-height:28px;padding:0 10px}
'''
wr('site/style.css', c)
print('ok')
