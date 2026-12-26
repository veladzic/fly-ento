"""Neue Version vorbereiten, vor jedem Hochladen einmal laufen lassen:  python -X utf8 build/version.py

Erhöht die Versionsnummer (sw.js, <html data-v> in index.html) und trägt für jede Datei eine Prüfsumme als ?v= ein. So lädt der Browser nach
einem Update nur, was sich geändert hat. Schreibt dazu site/bilder.json mit den Prüfsummen aller Bilder: daran erkennt der Service Worker,
welche gespeicherten Bilder er neu holen muss (GitHub Pages gibt bei jedem Hochladen allen Dateien ein neues Datum, danach geht es also nicht).
  --gleich   Versionsnummer nicht erhöhen (zum Ausprobieren)"""
import hashlib, json, os, re, sys

S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
P = lambda f: os.path.join(S, f)


def read(f):
    return open(P(f), encoding='utf8', newline='').read()


def write(f, s):
    open(P(f), 'w', encoding='utf8', newline='').write(s)


def text_sum(f):
    """Prüfsumme ohne Rücksicht auf Zeilenenden, die ändert git unter Windows"""
    return hashlib.sha1(open(P(f), 'rb').read().replace(b'\r\n', b'\n')).hexdigest()[:8]


def one(rx, new, s, where):
    s, n = re.subn(rx, lambda m: new, s, flags=re.S)
    if n != 1:
        sys.exit(f'{where}: Stelle {n}-mal statt einmal gefunden: {rx}')
    return s


html, sw = read('index.html'), read('sw.js')
v = int(re.search(r'const V = "(\d+)"', sw).group(1)) + (0 if '--gleich' in sys.argv else 1)

# Dateien aus index.html (auch im <template> und in document.write) und die mit loadScript nachgeladenen
page = re.findall(r'(?:src|href)="([\w./-]+\.(?:js|css))(?:\?v=\w+)?"', html)
lazy = sorted({m for f in page if f.endswith('.js') for m in re.findall(r'loadScript\("([^"?]+)\?v=', read(f))})
miss = [f for f in page + lazy if not os.path.exists(P(f))]
if miss or not page or not lazy or len(set(page)) != len(page):
    sys.exit('Dateien fehlen oder doppelt: ' + ', '.join(miss or page))
sums = {f: text_sum(f) for f in page + lazy}

html = re.sub(r'((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?v=\w+)?"', lambda m: f'{m[1]}{m[2]}?v={sums[m[2]]}"', html)
html = one(r'<html lang="de"[^>]*>', f'<html lang="de" data-v="{v}">', html, 'index.html')
html = one(r'const FV = \{[^}]*\};', 'const FV = ' + json.dumps({f: sums[f] for f in lazy}, separators=(',', ':')) + ';', html, 'index.html')
sw = one(r'const V = "\d+"', f'const V = "{v}"', sw, 'sw.js')
sw = one(r'const FILES = \{[^}]*\};', 'const FILES = ' + json.dumps(sums, separators=(',', ':')) + ';', sw, 'sw.js')
write('index.html', html)
write('sw.js', sw)

pics = {d + '/' + f: hashlib.sha1(open(P(d + '/' + f), 'rb').read()).hexdigest()[:8] for d in ('fotos', 'fliegen', 'knoten') for f in sorted(os.listdir(P(d))) if f.endswith(('.jpg', '.webp', '.png'))}
write('bilder.json', json.dumps(pics, separators=(',', ':')).replace('","', '",\n"') + '\n')
print(f'Version {v}: {len(page)} Dateien der Seite, {len(lazy)} nachgeladene, {len(pics)} Bilder')
