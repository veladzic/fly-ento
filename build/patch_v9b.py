import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def rd(p): return open(os.path.join(R, p), encoding='utf8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf8').write(s)
def rep(s, a, b):
    assert a in s, 'fehlt: ' + a[:70]
    return s.replace(a, b, 1)

s = rd('build/standalone.py')
s = rep(s, "open(S+'wissen.js',encoding='utf8').read()", "open(S+'wissen.js',encoding='utf8').read()+chr(10)+open(S+'neu.js',encoding='utf8').read()")
s = rep(s, 'deep\\.js\\?v=8"></script>', 'deep\\.js\\?v=9"></script>\\s*<script src="wissen\\.js\\?v=9"></script>\\s*<script src="neu\\.js\\?v=9"></script>')
for n in ('data', 'data_extra', 'subphotos', 'mapdata', 'app', 'features'):
    s = s.replace(n + '\\.js\\?v=8', n + '\\.js\\?v=9')
wr('build/standalone.py', s)

w = rd('.github/workflows/pages.yml')
w = rep(w, 'node --check site/wissen.js', 'node --check site/wissen.js\n          node --check site/neu.js\n          node --check site/sw.js')
wr('.github/workflows/pages.yml', w)

k = rd('site/wissen.js')
for a, b in [
    ('Zeitfenster ist kurz, 20–60 Minuten, und oft spät.', 'Zeitfenster ist oft kurz, häufig nur Minuten bis etwa eine Stunde, und spät am Abend.'),
    ('nicht gefettet an Körper.', 'Körper nicht fetten, die Flügel liegen flach.'),
    ('Zu fein gefischt: Die Bisse sind hart.', 'Zu feines Tippet: Die Bisse können hart sein.'),
    ('Zu weit vom Ufer entfernt. Die meisten Insekten fallen innerhalb 30–60 cm vom Ufer ins Wasser.', 'Zu weit vom Ufer entfernt: Landinsekten fallen vor allem entlang bewachsener Ufer ins Wasser, dort stehen die Fische.'),
    ('Fliege 15–40 cm vom Ufer. Präzise, mit wenig Platz zum Werfen.', 'Fliege dicht ans Ufer legen, präzise und mit wenig Platz zum Werfen.'),
    ('Fliege 10–30 Sekunden in jeder Tasche.', 'Fliege in jeder Tasche nur eine kurze Drift lang, dann die nächste.'),
    ('Hier entsteht das meiste Futter: Strömungsliebende Larven sitzen', 'Hier lebt besonders viel Futter: Strömungsliebende Larven sitzen'),
    ('Es häutet sich nach einigen Stunden zum Spinner.', 'Es häutet sich nach Stunden bis etwa einem Tag zum Spinner.'),
    ('Er hat etwa 97° Öffnungswinkel;', 'Er hat etwa 96–97° Öffnungswinkel;'),
    ('Die Form des Rings verrät, was der Fisch frisst.', 'Die Ringform ist ein Hinweis, kein Beweis: Ein sanftes Schlürfen kann Dun, Spinner, Emerger, Zuckmücke oder Ameise sein. Schau, was tatsächlich treibt.'),
    ('"Sanfter Ring ohne Blasen, Kopf und Rücken erscheinen kurz", "Insekten an der Oberfläche: Duns oder Spinner"', '"Sanfter Ring, Kopf, Rücken und Schwanz erscheinen nacheinander (Head and Tail)", "Meist Insekten an der Oberfläche: Duns oder Spinner, seltener Emerger"'),
    ('"Aktive Insekten: Köcherfliegen, Landinsekten, große Schlupfwelle"', '"Aktive Insekten (Köcherfliegen, Landinsekten) oder Verfolgung beim Spinnerfall"'),
    ('"Wölbung der Oberfläche, keine Schnauze sichtbar (Bulging)", "Emerger oder Nymphen kurz unter dem Film", "Emerger, Soft Hackle oder leicht beschwerte Nymphe im Film"', '"Wölbung der Oberfläche, meist nur der Rücken, keine Blasen (Bulging)", "Emerger oder Nymphen kurz unter dem Film", "Emerger oder Soft Hackle tief im Film; Dun-Imitationen werden dabei oft ignoriert"'),
]:
    k = rep(k, a, b)
wr('site/wissen.js', k)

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
